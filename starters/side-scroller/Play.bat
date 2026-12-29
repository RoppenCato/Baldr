@echo off
rem A double click starts the game: the idea is laid ready, then the page opens in the browser.
cd /d "%~dp0"
node tools\lay.mjs
if errorlevel 1 pause
start "" "%~dp0index.html"
