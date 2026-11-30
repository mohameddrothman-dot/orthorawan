@echo off
start "" http://localhost:8081
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0serve.ps1"
