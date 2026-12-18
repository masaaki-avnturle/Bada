@echo off
rem Bada 9W — quantum OS simulator desktop launcher (Windows 10/11).
rem Starts the bundled portable Ruby, which boots the control panel and opens
rem your browser. Close this window to shut the simulator down.
setlocal
cd /d "%~dp0"
title Bada 9W
echo Starting Bada 9W quantum operating-system simulator...
echo A browser window will open at http://127.0.0.1:9000
echo Close this window to quit.
echo.
"ruby\bin\ruby.exe" "app\launch.rb" %*
