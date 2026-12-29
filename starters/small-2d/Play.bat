@echo off
rem A double click starts the game: everything is laid into one page, and that page opens in the browser.
cd /d "%~dp0"
node tools\lay.mjs
if errorlevel 1 pause
start "" "%~dp0play.html"
