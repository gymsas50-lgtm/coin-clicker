$ErrorActionPreference = 'Stop'
Set-Location $PSScriptRoot
$root = $PSScriptRoot
$repo = 'gymsas50-lgtm/coin-clicker'
$branch = 'main'

if (-not (Get-Command node -ErrorAction SilentlyContinue)) {
    throw 'Install Node.js 22 or newer from https://nodejs.org/ and reopen START.bat.'
}
& node -e "if(Number(process.versions.node.split('.')[0])<22){console.error('Node.js 22 or newer is required.');process.exit(1)}"
if ($LASTEXITCODE -ne 0) { throw 'Unsupported Node.js version.' }
if (-not (Get-Command npm.cmd -ErrorAction SilentlyContinue)) { throw 'npm.cmd not found. Reinstall Node.js with npm.' }

[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
$temp = Join-Path ([IO.Path]::GetTempPath()) ('kiker-' + [guid]::NewGuid().ToString('N'))
try {
    New-Item -ItemType Directory -Path $temp | Out-Null
    Write-Host 'Checking GitHub for updates...'
    $zip = Join-Path $temp 'update.zip'
    $url = "https://codeload.github.com/$repo/zip/refs/heads/$branch"
    Invoke-WebRequest -UseBasicParsing -Uri $url -OutFile $zip -TimeoutSec 30 -Headers @{ 'Cache-Control' = 'no-cache' }
    $unpacked = Join-Path $temp 'unpacked'
    Expand-Archive -LiteralPath $zip -DestinationPath $unpacked
    $source = Join-Path $unpacked 'coin-clicker-main'
    $files = @('bot.js', 'vision.js', 'package.json', 'package-lock.json', 'update-and-run.ps1')
    foreach ($file in $files) {
        if (-not (Test-Path -LiteralPath (Join-Path $source $file) -PathType Leaf)) { throw "Repository does not contain Kiker yet (missing $file)." }
    }
    $package = Get-Content -LiteralPath (Join-Path $source 'package.json') -Raw | ConvertFrom-Json
    if ($package.name -ne 'kiker-minecraft-bot') { throw 'Repository is not a Kiker release. Keeping local version.' }
    & node --check (Join-Path $source 'bot.js')
    if ($LASTEXITCODE -ne 0) { throw 'Downloaded bot failed JavaScript syntax check.' }
    # Discover release code files so future modules arrive automatically.
    $releaseFiles = Get-ChildItem -LiteralPath $source -File | Where-Object {
        $_.Name -match '^[A-Za-z0-9][A-Za-z0-9._-]*\.(js|json|ps1)$'
    }
    foreach ($item in $releaseFiles) {
        if ($item.Extension -eq '.js') {
            & node --check $item.FullName
            if ($LASTEXITCODE -ne 0) { throw ('Invalid release JavaScript: ' + $item.Name) }
        }
    }
    foreach ($item in $releaseFiles) { Copy-Item -LiteralPath $item.FullName -Destination (Join-Path $root $item.Name) -Force }
    $bridgeJar = Join-Path $source 'downloads/kiker-bridge-1.0.0.jar'
    if (Test-Path -LiteralPath $bridgeJar) {
        $modCache = Join-Path $root '.mod-cache'
        New-Item -ItemType Directory -Path $modCache -Force | Out-Null
        Copy-Item -LiteralPath $bridgeJar -Destination (Join-Path $modCache 'kiker-bridge.jar') -Force
    }
    Write-Host "Kiker $($package.version) ready." -ForegroundColor Green
} catch {
    Write-Warning ('Update unavailable: ' + $_.Exception.Message)
    Write-Host 'Using the local copy. If this is the first setup, upload the release files to GitHub.'
} finally {
    if (Test-Path -LiteralPath $temp) { Remove-Item -LiteralPath $temp -Recurse -Force }
}

$modUpdater = Join-Path $root 'mod-update.ps1'
if (Test-Path -LiteralPath $modUpdater) {
    try { & $modUpdater -Root $root } catch { Write-Warning ('Mod update failed; no automatic game restart: ' + $_.Exception.Message) }
}

if (-not (Test-Path (Join-Path $root 'bot.js'))) { throw 'No local bot.js. Extract the entire Kiker archive.' }
$lock = Join-Path $root 'package-lock.json'
$marker = Join-Path $root '.installed-lock'
$hash = (Get-FileHash -LiteralPath $lock -Algorithm SHA256).Hash
$installed = if (Test-Path -LiteralPath $marker) { (Get-Content -LiteralPath $marker -Raw).Trim() } else { '' }
if ($hash -ne $installed -or -not (Test-Path (Join-Path $root 'node_modules/mineflayer/package.json'))) {
    Write-Host 'Installing dependencies...'
    & npm.cmd ci --no-audit --no-fund
    if ($LASTEXITCODE -ne 0) { throw 'Dependency installation failed. Check internet connection and retry.' }
    Set-Content -LiteralPath $marker -Value $hash -Encoding ASCII
}
Write-Host ''
& node (Join-Path $root 'bot.js')
if ($LASTEXITCODE -ne 0) { throw 'Kiker stopped with an error. See the message above.' }
