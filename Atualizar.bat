@echo off
chcp 65001 >nul
rem a linha de baixo roda inteira mesmo se este arquivo for trocado pela versao nova
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0ferramentas\atualizar.ps1" & echo. & pause & exit /b
