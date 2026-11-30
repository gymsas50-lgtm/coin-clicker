@echo off
setlocal
cd /d "%~dp0"
title Kiker - Auto Update
powershell.exe -NoLogo -NoProfile -ExecutionPolicy Bypass -File "%~dp0update-and-run.ps1"
echo.
pause
