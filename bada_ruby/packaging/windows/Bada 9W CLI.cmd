@echo off
rem Bada 9W — command-line shell (Windows 10/11). With no arguments this opens
rem the interactive Bada 9W shell; otherwise it runs a single `bada` command.
rem   "Bada 9W CLI.cmd" os bell
rem   "Bada 9W CLI.cmd" os web 9000
setlocal
cd /d "%~dp0"
title Bada 9W CLI
if "%~1"=="" (
  "ruby\bin\ruby.exe" "app\bin\bada" os
) else (
  "ruby\bin\ruby.exe" "app\bin\bada" %*
)
