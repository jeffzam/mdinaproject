@echo off
setlocal
if not exist "%~dp0index.html" (
    echo Extract the full Mdina Time Machine ZIP and keep this launcher next to index.html.
    pause
    exit /b 1
)
start "" "%~dp0index.html"
