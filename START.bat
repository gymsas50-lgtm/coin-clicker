@echo off
setlocal
cd /d "%~dp0"
title Kiker - Auto Update
powershell.exe -NoLogo -NoProfile -ExecutionPolicy Bypass -File "%~dp0bootstrap.ps1"
echo.
pause
