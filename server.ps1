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
$listener.Prefixes.Add("http://+:$port/")
$players = @{}
try { $listener.Start() } catch {
    Write-Host "Cannot listen on localhost:$port. Port may be in use or Windows permissions may block it. $($_.Exception.Message)" -ForegroundColor Red
    exit 1
}
Write-Host 'LAN: friends open http://YOUR-PC-IP:8080 in their browser. Allow PRIVATE networks in Windows Firewall.'
Get-NetIPAddress -AddressFamily IPv4 -ErrorAction SilentlyContinue | Where-Object { $_.IPAddress -notlike '127.*' -and $_.IPAddress -notlike '169.254.*' } | ForEach-Object { Write-Host ("LAN URL: http://" + $_.IPAddress + ":$port/") }
Write-Host "Site: http://localhost:$port/ | Updates: GitHub/$repo | Close this window to stop."
if ($env:SITE_STARTED -ne '1') { Start-Process "http://localhost:$port/" }
$nextUpdate = [DateTime]::MinValue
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
                if ($route -eq '/__presence') {
                    $id = [string]$context.Request.QueryString['id']
                    if ($players.ContainsKey($id)) {
                        if ($context.Request.QueryString['leave'] -eq '1') { $players.Remove($id) }
                        else { $players[$id]['away'] = ($context.Request.QueryString['away'] -eq '1'); $players[$id]['seen'] = [DateTime]::UtcNow }
                    }
                    $body = [Text.Encoding]::UTF8.GetBytes('{}')
                    $context.Response.ContentType = 'application/json'
                } elseif ($route -eq '/__players') {
                    $q = $context.Request.QueryString
                    $id = [string]$q['id']
                    if ($id -notmatch '^[a-zA-Z0-9-]{8,64}$') { throw 'Invalid player ID' }
                    $values = @{}
                    foreach ($key in @('x','y','z','yaw')) {
                        $v = 0.0
                        if (![double]::TryParse($q[$key], [Globalization.NumberStyles]::Float, [Globalization.CultureInfo]::InvariantCulture, [ref]$v) -or [double]::IsNaN($v) -or [double]::IsInfinity($v) -or [Math]::Abs($v) -gt 10000) { throw 'Invalid position' }
                        $values[$key] = $v
                    }
                    foreach ($key in @('t','phase','speed','air','pitch','crouch')) {
                        $v = 0.0
                        if ([double]::TryParse($q[$key], [Globalization.NumberStyles]::Float, [Globalization.CultureInfo]::InvariantCulture, [ref]$v) -and ![double]::IsNaN($v) -and ![double]::IsInfinity($v)) { $values[$key]=$v }
                    }
                    $values['away'] = ($q['away'] -eq '1')
                    $values['id'] = $id
                    $values['seen'] = [DateTime]::UtcNow
                    $players[$id] = $values
                    foreach ($old in @($players.Keys)) { if (([DateTime]::UtcNow - $players[$old].seen).TotalSeconds -gt $(if ($players[$old].away) { 86400 } else { 60 })) { $players.Remove($old) } }
                    $others = @($players.Values | Where-Object { $_.id -ne $id } | ForEach-Object { @{ id=$_.id; x=$_.x; y=$_.y; z=$_.z; yaw=$_.yaw; pitch=$_.pitch; t=$_.t; phase=$_.phase; speed=$_.speed; air=$_.air; crouch=$_.crouch } })
                    $json = ConvertTo-Json -InputObject @{ players=$others } -Compress -Depth 4
                    $body = [Text.Encoding]::UTF8.GetBytes($json)
                    $context.Response.ContentType = 'application/json; charset=utf-8'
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
