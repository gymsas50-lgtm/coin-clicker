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
$listener = New-Object Net.HttpListener
# Register literal LAN hosts as well as the wildcard for HTTP.sys routing.
$lanAddresses = @(Get-NetIPAddress -AddressFamily IPv4 -ErrorAction SilentlyContinue | Where-Object { $_.IPAddress -notlike '127.*' -and $_.IPAddress -notlike '169.254.*' } | Select-Object -ExpandProperty IPAddress -Unique)
$listener.Prefixes.Add("http://+:$port/")
$listener.Prefixes.Add("http://localhost:$port/")
$listener.Prefixes.Add("http://127.0.0.1:$port/")
foreach ($address in $lanAddresses) { $listener.Prefixes.Add("http://${address}:$port/") }
try { $listener.Start() } catch {
    Write-Host "Cannot listen on localhost:$port. Port may be in use or Windows permissions may block it. $($_.Exception.Message)" -ForegroundColor Red
    exit 1
}
Write-Host 'LAN server ready (explicit IP bindings enabled).'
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
