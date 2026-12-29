@echo off
rem A double click starts the game: the idea is laid ready, then the page opens in the browser. Nothing to install.
cd /d "%~dp0"
call npm start
if errorlevel 1 pause
