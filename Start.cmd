@echo off
cd /d "%~dp0"
echo GitMetro - Leave this window open. Press Ctrl+C to stop.
node serve.mjs --open
pause
