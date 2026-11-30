@echo off
cd /d "%~dp0"
net session >nul 2>&1
if errorlevel 1 (
 powershell.exe -NoProfile -Command "Start-Process -FilePath '%~f0' -Verb RunAs"
 exit /b
)
:run
powershell.exe -NoLogo -NoProfile -ExecutionPolicy Bypass -File "%~dp0server.ps1"
if "%errorlevel%"=="42" (
 if not exist "%~dp0server.next.ps1" goto failed
 copy /y "%~dp0server.ps1" "%~dp0server.previous.ps1" >nul
 move /y "%~dp0server.next.ps1" "%~dp0server.ps1" >nul
 if errorlevel 1 goto failed
 set SITE_STARTED=1
 goto run
)
:failed
pause
