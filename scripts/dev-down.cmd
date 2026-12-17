@echo off
REM miworks local dev down (see scripts\dev-down.ps1)
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0dev-down.ps1" %*
