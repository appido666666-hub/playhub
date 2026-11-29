@echo off
chcp 65001 >nul
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js is not installed. Install it from nodejs.org and try again.
  pause
  exit /b
)
node build.js
echo.
echo You can close this window.
pause
