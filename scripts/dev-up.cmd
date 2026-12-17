@echo off
REM miworks local dev up (see scripts\dev-up.ps1)
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0dev-up.ps1" %*
if errorlevel 1 pause
