param([string]$Root = $PSScriptRoot)
$ErrorActionPreference = 'Stop'
$configPath = Join-Path $Root 'local-settings.json'
$cache = Join-Path $Root '.mod-cache'
$jar = Join-Path $cache 'kiker-bridge.jar'
if (-not (Test-Path -LiteralPath $jar)) { Write-Host 'No cached bridge update. Keeping installed mod.'; return }
if (Test-Path -LiteralPath $configPath) {
    $settings = Get-Content -LiteralPath $configPath -Raw | ConvertFrom-Json
} else {
    Write-Host ''
    Write-Host 'ONE-TIME SETUP: enter the mods folder of your Fabric 1.21.1 profile.' -ForegroundColor Cyan
    Write-Host 'TLauncher profiles may use a custom game folder. Check the launcher settings.'
    Write-Host 'Example: C:\Users\YourName\AppData\Roaming\.minecraft\mods'
    $folder = (Read-Host 'Full mods folder path (blank = skip for now)').Trim().Trim('"')
    if (-not $folder) { Write-Host 'Mod setup skipped. You can retry next launch.'; return }
    if (-not (Test-Path -LiteralPath $folder -PathType Container)) { Write-Warning 'Folder does not exist. No files changed.'; return }
    if ((Split-Path $folder -Leaf) -ne 'mods') { Write-Warning 'Please select the mods folder itself. No files changed.'; return }
    $settings = @{ modsPath = (Resolve-Path -LiteralPath $folder).Path }
    $settings | ConvertTo-Json | Set-Content -LiteralPath $configPath -Encoding UTF8
}
$mods = $settings.modsPath
if (-not $mods -or -not (Test-Path -LiteralPath $mods -PathType Container)) { Write-Warning 'Saved mods folder is missing. Edit local-settings.json.'; return }
Add-Type -AssemblyName System.IO.Compression.FileSystem
function Is-KikerJar([string]$Path) {
    $archive = $null; $reader = $null
    try {
        $archive = [IO.Compression.ZipFile]::OpenRead($Path)
        $entry = $archive.GetEntry('fabric.mod.json')
        if (-not $entry) { return $false }
        $reader = New-Object IO.StreamReader($entry.Open())
        $metadata = $reader.ReadToEnd() | ConvertFrom-Json
        return $metadata.id -eq 'kiker_bridge'
    } catch { return $false } finally {
        if ($reader) { $reader.Dispose() }
        if ($archive) { $archive.Dispose() }
    }
}
if (-not (Is-KikerJar $jar)) { throw 'Cached mod is not a valid Kiker Bridge. Installation cancelled.' }
$existing = @(Get-ChildItem -LiteralPath $mods -Filter '*.jar' -File | Where-Object { Is-KikerJar $_.FullName })
$desiredHash = (Get-FileHash -LiteralPath $jar -Algorithm SHA256).Hash
if ($existing.Count -eq 1 -and (Get-FileHash -LiteralPath $existing[0].FullName -Algorithm SHA256).Hash -eq $desiredHash) {
    Write-Host 'Kiker Bridge is up to date.' -ForegroundColor Green; return
}
# Conservatively defer even if another Java application is running.
$java = @(Get-Process -Name java,javaw -ErrorAction SilentlyContinue)
if ($java.Count -gt 0) {
    Write-Host 'BRIDGE UPDATE READY: close Minecraft, run START.bat once to install, then reopen Minecraft.' -ForegroundColor Yellow
    Write-Host 'A running Java application was detected; no installed mods were changed.'
    return
}
$backup = Join-Path $Root '.mod-backups'
New-Item -ItemType Directory -Path $backup -Force | Out-Null
foreach ($old in $existing) {
    $oldHash = (Get-FileHash -LiteralPath $old.FullName -Algorithm SHA256).Hash.Substring(0, 12)
    Copy-Item -LiteralPath $old.FullName -Destination (Join-Path $backup ($oldHash + '-' + $old.Name)) -Force
}
$destination = Join-Path $mods 'kiker-bridge-auto.jar'
if ((Test-Path -LiteralPath $destination) -and -not (Is-KikerJar $destination)) { throw 'Destination is occupied by an unknown mod. Nothing replaced.' }
$staged = Join-Path $mods 'kiker-bridge-auto.jar.pending'
Copy-Item -LiteralPath $jar -Destination $staged -Force
if ((Get-FileHash -LiteralPath $staged -Algorithm SHA256).Hash -ne $desiredHash) { Remove-Item -LiteralPath $staged; throw 'Bridge copy hash mismatch.' }
foreach ($old in $existing) { Remove-Item -LiteralPath $old.FullName -Force }
Move-Item -LiteralPath $staged -Destination $destination -Force
Write-Host 'Kiker Bridge installed/updated. You can now start Minecraft.' -ForegroundColor Green
