@echo off
cd /d "%~dp0"
echo Open http://127.0.0.1:15147/gallery.html for the animations.
echo Open http://127.0.0.1:15147/ to play. Keep this window open.
node server.mjs
pause
