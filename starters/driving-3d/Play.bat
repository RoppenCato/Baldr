@echo off
rem A double click starts the game: the first time its parts are fetched (npm install), then the page opens in the browser. Close this window to stop it.
cd /d "%~dp0"
if not exist node_modules call npm install
if errorlevel 1 goto wrong
call npx vite --open
if not errorlevel 1 exit /b 0
:wrong
echo.
echo It did not start: the lines above say why.
pause
