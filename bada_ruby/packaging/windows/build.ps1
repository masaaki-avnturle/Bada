param(
  [string]$Version = "0.1.0",
  [string]$RubyVersion = "3.3.6-1"
)
# Assemble the self-contained Windows 10/11 package for Bada 9W: a portable
# Ruby + the app + .cmd launchers, zipped. Runs on a windows GitHub runner.
#
#   packaging/windows/build.ps1 -Version 1.0.0
#
# Output: <repo>/bada_ruby/dist/bada9w-<Version>-windows-x64.zip
$ErrorActionPreference = "Stop"
$here   = Split-Path -Parent $MyInvocation.MyCommand.Path
$root   = (Resolve-Path (Join-Path $here "..\..")).Path    # bada_ruby gem root
$common = Join-Path $root "packaging\common"
$dist   = Join-Path $root "dist"
New-Item -ItemType Directory -Force -Path $dist | Out-Null

$work = Join-Path $env:RUNNER_TEMP ("bada9w-win-" + [guid]::NewGuid())
$pkg  = Join-Path $work "Bada 9W"
New-Item -ItemType Directory -Force -Path $pkg | Out-Null

Write-Host "==> Downloading portable Ruby $RubyVersion"
$rbUrl = "https://github.com/oneclick/rubyinstaller2/releases/download/RubyInstaller-$RubyVersion/rubyinstaller-$RubyVersion-x64.7z"
$rb7z  = Join-Path $work "ruby.7z"
Invoke-WebRequest -Uri $rbUrl -OutFile $rb7z
& 7z x $rb7z "-o$work" | Out-Null
$rbDir = Get-ChildItem -Path $work -Directory -Filter "rubyinstaller-*" | Select-Object -First 1
Move-Item $rbDir.FullName (Join-Path $pkg "ruby")

Write-Host "==> Copying application payload"
$app = Join-Path $pkg "app"
New-Item -ItemType Directory -Force -Path (Join-Path $app "lib") | Out-Null
New-Item -ItemType Directory -Force -Path (Join-Path $app "bin") | Out-Null
Copy-Item -Recurse -Force (Join-Path $root "lib\*") (Join-Path $app "lib")
Copy-Item -Force (Join-Path $root "bin\bada")        (Join-Path $app "bin\bada")
Copy-Item -Force (Join-Path $common "launch.rb")     (Join-Path $app "launch.rb")
Copy-Item -Force (Join-Path $common "README.txt")    (Join-Path $app "README.txt")

Write-Host "==> Adding launchers"
Copy-Item -Force (Join-Path $here "Bada 9W.cmd")     (Join-Path $pkg "Bada 9W.cmd")
Copy-Item -Force (Join-Path $here "Bada 9W CLI.cmd") (Join-Path $pkg "Bada 9W CLI.cmd")
Copy-Item -Force (Join-Path $common "README.txt")    (Join-Path $pkg "README.txt")
Copy-Item -Force (Join-Path $common "bada9w.svg")    (Join-Path $pkg "bada9w.svg")

Write-Host "==> Zipping"
$zip = Join-Path $dist "bada9w-$Version-windows-x64.zip"
if (Test-Path $zip) { Remove-Item $zip }
Compress-Archive -Path (Join-Path $pkg "*") -DestinationPath $zip
Write-Host "==> built $zip"
Get-Item $zip | Format-List Name, Length
