@echo off
chcp 65001 >nul
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0ferramentas\criar-atalho.ps1"
echo.
pause
