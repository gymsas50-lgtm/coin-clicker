$ErrorActionPreference = 'Stop'
Set-Location $PSScriptRoot
[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
$next = Join-Path $PSScriptRoot '.next-launch.ps1'
$launcher = Join-Path $PSScriptRoot 'update-and-run.ps1'
try {
    Write-Host 'Updating launcher from GitHub...'
    Invoke-WebRequest -UseBasicParsing -Uri ('https://raw.githubusercontent.com/gymsas50-lgtm/coin-clicker/main/update-and-run.ps1?t=' + [DateTimeOffset]::UtcNow.ToUnixTimeSeconds()) -OutFile $next -TimeoutSec 20
    $parseErrors = $null
    $tokens = $null
    [System.Management.Automation.Language.Parser]::ParseFile($next, [ref]$tokens, [ref]$parseErrors) | Out-Null
    if ($parseErrors.Count -gt 0) { throw 'Downloaded launcher has syntax errors.' }
    $launcher = $next
} catch {
    Write-Warning ('Launcher update unavailable. Using local launcher. ' + $_.Exception.Message)
}
try {
    if (-not (Test-Path -LiteralPath $launcher)) { throw 'Launcher missing. Extract the complete Kiker archive.' }
    & $launcher
} finally {
    if (Test-Path -LiteralPath $next) { Remove-Item -LiteralPath $next -Force }
}
