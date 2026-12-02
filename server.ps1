$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.IO.Compression.FileSystem
$repo = 'gymsas50-lgtm/coin-clicker'
$branch = 'main'
$port = 8080
$root = $PSScriptRoot
$live = Join-Path $root 'site'
$revision = 'bundled'
$headers = @{ 'User-Agent' = 'Local-Site-Updater'; 'Accept' = 'application/vnd.github+json' }
[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
$revisionFile = Join-Path $root 'revision.txt'
if (Test-Path $revisionFile) { $revision = (Get-Content $revisionFile -Raw).Trim() }
function Update-Site {
    $stage = Join-Path $root ('.stage-' + [Guid]::NewGuid().ToString('N'))
    try {
        # Public Atom feed avoids the unauthenticated REST API's hourly quota.
        $feedResponse = Invoke-WebRequest -UseBasicParsing -Uri ("https://github.com/$repo/commits/$branch.atom?t=" + [DateTimeOffset]::UtcNow.ToUnixTimeSeconds()) -Headers @{ 'User-Agent' = 'Local-Site-Updater'; 'Cache-Control' = 'no-cache' } -TimeoutSec 10
        [xml]$feed = $feedResponse.Content
        $ns = New-Object Xml.XmlNamespaceManager($feed.NameTable)
        $ns.AddNamespace('a', 'http://www.w3.org/2005/Atom')
        $entry = $feed.SelectSingleNode('/a:feed/a:entry/a:id', $ns)
        if (!$entry) { throw 'No commit in update feed' }
        $sha = ($entry.InnerText -split '/')[-1]
        if ($sha -notmatch '^[a-f0-9]{40}$') { throw 'Invalid revision' }
        if ($sha -eq $script:revision) { return }
        New-Item -ItemType Directory -Path $stage | Out-Null
        $zip = Join-Path $stage 'source.zip'
        Invoke-WebRequest -UseBasicParsing -Uri "https://codeload.github.com/$repo/zip/$sha" -OutFile $zip -TimeoutSec 45
        $unpack = Join-Path $stage 'unpacked'
        [IO.Compression.ZipFile]::ExtractToDirectory($zip, $unpack)
        $source = (Get-ChildItem -Directory $unpack | Select-Object -First 1).FullName
        $candidate = Join-Path $source 'site'
        if (!(Test-Path (Join-Path $candidate 'index.html'))) { throw 'Repository must contain site/index.html; keeping current site.' }
        $backup = Join-Path $root '.previous-site'
        if (Test-Path $backup) { Remove-Item -Recurse -Force $backup }
        if (Test-Path $live) { Move-Item $live $backup }
        try { Move-Item $candidate $live } catch {
            if (Test-Path $backup) { Move-Item $backup $live }
            throw
        }
        $newServer = Join-Path $source 'server.ps1'
        if ((Test-Path $newServer) -and ((Get-FileHash $newServer).Hash -ne (Get-FileHash $PSCommandPath).Hash)) {
            Copy-Item $newServer (Join-Path $root 'server.next.ps1') -Force
            $script:restartRequested = $true
        }
        $script:revision = $sha
        Set-Content -Path $revisionFile -Value $sha -Encoding ASCII
        Write-Host ('Updated site: ' + $sha.Substring(0, 8)) -ForegroundColor Green
    } catch { Write-Host ('Update skipped: ' + $_.Exception.Message) -ForegroundColor Yellow }
    finally { if (Test-Path $stage) { Remove-Item -Recurse -Force $stage -ErrorAction SilentlyContinue } }
}
# Direct TCP HTTP transport: no HTTP.sys hostname bindings or URL reservations.
Add-Type -TypeDefinition @'
using System;
using System.IO;
using System.Net;
using System.Net.Sockets;
using System.Text;
using System.Collections.Specialized;
using System.Threading.Tasks;
public sealed class LanRequest {
 public Uri Url; public string HttpMethod; public long ContentLength64;
 public NameValueCollection Headers = new NameValueCollection(); public Stream InputStream;
}
public sealed class LanResponse {
 readonly TcpClient client;
 public int StatusCode = 200; public string ContentType = "text/plain; charset=utf-8";
 public long ContentLength64; public NameValueCollection Headers = new NameValueCollection();
 public MemoryStream OutputStream = new MemoryStream();
 public LanResponse(TcpClient c) { client=c; }
 public void Close() {
  try {
   byte[] body=OutputStream.ToArray();
   var text=new StringBuilder("HTTP/1.1 "+StatusCode+" "+(StatusCode==200?"OK":StatusCode==404?"Not Found":"Bad Request")+"\r\n");
   text.Append("Content-Type: "+ContentType+"\r\nContent-Length: "+body.Length+"\r\nConnection: close\r\n");
   foreach(string key in Headers.AllKeys) text.Append(key+": "+Headers[key]+"\r\n");
   text.Append("\r\n"); byte[] head=Encoding.ASCII.GetBytes(text.ToString());
   var stream=client.GetStream();stream.Write(head,0,head.Length);stream.Write(body,0,body.Length);
  } catch(IOException) {} catch(SocketException) {} finally {client.Close();OutputStream.Dispose();}
 }
}
public sealed class LanContext { public LanRequest Request; public LanResponse Response; }
public sealed class LanListener {
 readonly TcpListener listener; public bool IsListening {get;private set;}
 public LanListener(int port){listener=new TcpListener(IPAddress.Any,port);}
 public void Start(){listener.Start(64);IsListening=true;}
 public void Stop(){IsListening=false;listener.Stop();} public void Close(){Stop();}
 public async Task<LanContext> GetContextAsync(){
  while(IsListening){
   TcpClient client=await listener.AcceptTcpClientAsync().ConfigureAwait(false);
   try {
    client.ReceiveTimeout=4000;client.SendTimeout=4000;
    var stream=client.GetStream();var bytes=new MemoryStream();int state=0;
    while(state<4){int b=stream.ReadByte();if(b<0||bytes.Length>=16384)throw new IOException("Invalid headers");bytes.WriteByte((byte)b);state=(state==0&&b==13)?1:(state==1&&b==10)?2:(state==2&&b==13)?3:(state==3&&b==10)?4:(b==13?1:0);}
    string[] lines=Encoding.ASCII.GetString(bytes.ToArray()).Split(new[]{"\r\n"},StringSplitOptions.None);
    string[] first=lines[0].Split(' ');if(first.Length!=3||!first[1].StartsWith("/")||first[1].StartsWith("//"))throw new IOException("Invalid request");
    var request=new LanRequest();request.HttpMethod=first[0];
    for(int i=1;i<lines.Length;i++){int colon=lines[i].IndexOf(':');if(colon>0)request.Headers.Add(lines[i].Substring(0,colon),lines[i].Substring(colon+1).Trim());}
    string host=request.Headers["Host"];if(String.IsNullOrEmpty(host))throw new IOException("Host required");
    request.Url=new Uri("http://"+host+first[1]);
    long length=0;string size=request.Headers["Content-Length"];
    if(size!=null&&(!Int64.TryParse(size,out length)||length<0||length>2048))throw new IOException("Invalid body length");
    if(request.Headers["Transfer-Encoding"]!=null)throw new IOException("Unsupported encoding");
    byte[] body=new byte[(int)length];int offset=0;while(offset<body.Length){int count=stream.Read(body,offset,body.Length-offset);if(count==0)throw new IOException("Incomplete body");offset+=count;}
    request.ContentLength64=length;request.InputStream=new MemoryStream(body);
    return new LanContext {Request=request,Response=new LanResponse(client)};
   } catch {client.Close();}
  }
  throw new IOException("Listener stopped");
 }
}
'@
$listener = New-Object LanListener($port)
try { $listener.Start() } catch {
    Write-Host "Cannot listen on localhost:$port. Port may be in use or Windows permissions may block it. $($_.Exception.Message)" -ForegroundColor Red
    exit 1
}
Write-Host 'LAN server ready (direct TCP, no HTTP.sys).'
Get-NetIPAddress -AddressFamily IPv4 -ErrorAction SilentlyContinue | Where-Object { $_.IPAddress -notlike '127.*' -and $_.IPAddress -notlike '169.254.*' } | ForEach-Object { Write-Host ("LAN URL: http://" + $_.IPAddress + ":$port/") }
Write-Host "Site: http://localhost:$port/ | Updates: GitHub/$repo | Close this window to stop."
if ($env:SITE_STARTED -ne '1') { Start-Process "http://localhost:$port/" }
$nextUpdate = [DateTime]::MinValue
$players = @{}
$palette = @('#759ccc','#cf8a87','#a29bd0','#80b49c','#d6b164','#b79c81')
$nextPlayer = 0
$pending = $listener.GetContextAsync()
try {
    while ($listener.IsListening) {
        # Finish an outstanding browser request before downloading an update.
        if ($pending.Wait(100)) {
            $context = $pending.Result
            try {
                $route = [Uri]::UnescapeDataString($context.Request.Url.AbsolutePath)
                $context.Response.Headers['Cache-Control'] = 'no-store'
                $context.Response.Headers['X-Content-Type-Options'] = 'nosniff'
                if ($route -eq '/__multiplayer' -or $route -eq '/__multiplayer/leave') {
                    $context.Response.ContentType = 'application/json; charset=utf-8'
                    try {
                        if ($context.Request.HttpMethod -ne 'POST') { throw 'POST required' }
                        if ($context.Request.ContentLength64 -lt 1 -or $context.Request.ContentLength64 -gt 2048) { throw 'Invalid request size' }
                        # Disallow browser requests from other sites while allowing LAN host names.
                        $origin = $context.Request.Headers['Origin']
                        if ($origin -and ([Uri]$origin).Authority -ne $context.Request.Url.Authority) { throw 'Invalid origin' }
                        $reader = New-Object IO.StreamReader($context.Request.InputStream, [Text.Encoding]::UTF8)
                        $data = ($reader.ReadToEnd() | ConvertFrom-Json)
                        $now = [DateTime]::UtcNow
                        foreach ($key in @($players.Keys)) { if (($now - $players[$key].seen).TotalSeconds -gt 30) { $players.Remove($key) } }
                        $token = [string]$data.token
                        if ($route -eq '/__multiplayer/leave') {
                            if ($players.ContainsKey($token)) { $players.Remove($token) }
                            $body = [Text.Encoding]::UTF8.GetBytes('{"ok":true}')
                        } else {
                            foreach ($field in @('x','y','z','yaw')) {
                                if ($null -eq $data.$field) { throw 'Missing position' }
                                $n = [double]$data.$field
                                if ([double]::IsNaN($n) -or [double]::IsInfinity($n) -or [Math]::Abs($n) -gt 100000) { throw 'Invalid position' }
                            }
                            if ($data.world -ne 'surface' -and $data.world -ne 'diving') { throw 'Invalid world' }
                            if (!$token -or !$players.ContainsKey($token)) {
                                if ($players.Count -ge 24) { throw 'Server is full' }
                                $token = [Guid]::NewGuid().ToString('N') + [Guid]::NewGuid().ToString('N')
                                $script:nextPlayer++
                                $players[$token] = @{ id = [Guid]::NewGuid().ToString('N'); name = ('Gardener ' + $nextPlayer); color = $palette[($nextPlayer-1) % $palette.Count]; seen = $now }
                            }
                            $p = $players[$token]
                            $p.x=[double]$data.x; $p.y=[double]$data.y; $p.z=[double]$data.z; $p.yaw=[double]$data.yaw; $p.world=[string]$data.world; $p.seen=$now
                            $public = @($players.Values | ForEach-Object { @{id=$_.id;name=$_.name;color=$_.color;x=$_.x;y=$_.y;z=$_.z;yaw=$_.yaw;world=$_.world} })
                            $json = @{ token=$token;id=$p.id;name=$p.name;players=$public } | ConvertTo-Json -Depth 5 -Compress
                            $body = [Text.Encoding]::UTF8.GetBytes($json)
                        }
                    } catch {
                        $context.Response.StatusCode = 400
                        $body = [Text.Encoding]::UTF8.GetBytes('{"error":"Invalid multiplayer request or server full"}')
                    }
                } elseif ($route -eq '/__version') {
                    $body = [Text.Encoding]::UTF8.GetBytes('{"revision":"' + $revision + '"}')
                    $context.Response.ContentType = 'application/json; charset=utf-8'
                } else {
                    if ($route -eq '/') { $route = '/index.html' }
                    $base = [IO.Path]::GetFullPath($live) + [IO.Path]::DirectorySeparatorChar
                    $file = [IO.Path]::GetFullPath((Join-Path $live $route.TrimStart('/')))
                    if (!$file.StartsWith($base, [StringComparison]::OrdinalIgnoreCase) -or !(Test-Path -LiteralPath $file -PathType Leaf)) {
                        $context.Response.StatusCode = 404
                        $body = [Text.Encoding]::UTF8.GetBytes('Not found')
                    } else {
                        $types = @{ '.html'='text/html; charset=utf-8'; '.js'='application/javascript; charset=utf-8'; '.css'='text/css; charset=utf-8'; '.json'='application/json'; '.png'='image/png'; '.jpg'='image/jpeg'; '.svg'='image/svg+xml'; '.mp3'='audio/mpeg'; '.wasm'='application/wasm' }
                        $type = $types[[IO.Path]::GetExtension($file).ToLowerInvariant()]
                        if (!$type) { $type = 'application/octet-stream' }
                        $context.Response.ContentType = $type
                        $body = [IO.File]::ReadAllBytes($file)
                        if ($file.EndsWith('.html', [StringComparison]::OrdinalIgnoreCase)) {
                            $html = [Text.Encoding]::UTF8.GetString($body)
                            # Embedded by server so every future HTML page gets live updates.
                            $watcher = '<script>(()=>{let v=null;setInterval(async()=>{try{let r=await fetch("/__version",{cache:"no-store"});if(!r.ok)return;let n=(await r.json()).revision;if(v!==null&&v!==n)location.reload();v=n}catch{}},1000)})();</script>'
                            $body = [Text.Encoding]::UTF8.GetBytes($html + $watcher.Replace('let v=null', ('let v=' + [char]34 + $revision + [char]34)))
                        }
                    }
                }
                $context.Response.ContentLength64 = $body.Length
                $context.Response.OutputStream.Write($body, 0, $body.Length)
            } catch { Write-Host ('Request error: ' + $_.Exception.Message) }
            finally { $context.Response.Close() }
            $pending = $listener.GetContextAsync()
        }
        if ([DateTime]::UtcNow -ge $nextUpdate) {
            Update-Site
            if ($script:restartRequested) { break }
            $nextUpdate = [DateTime]::UtcNow.AddSeconds(5)
        }
    }
} finally { $listener.Stop(); $listener.Close() }

if ($script:restartRequested) { exit 42 }
