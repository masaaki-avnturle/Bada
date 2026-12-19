param(
  [string]$Version = "0.1.0"
)
# Assemble the self-contained Windows 10/11 package for Bada 9W: a portable
# Ruby + the app + .cmd launchers, zipped. Runs on a windows GitHub runner and
# bundles the runner's own (relocatable RubyInstaller) Ruby, so the package
# needs nothing installed on the end user's machine and the build needs no
# external downloads.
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

Write-Host "==> Bundling Ruby from the runner"
$rubyExe = (Get-Command ruby).Source                 # ...\Ruby\x.y.z\x64\bin\ruby.exe
$rubyRoot = Split-Path (Split-Path $rubyExe)         # ...\Ruby\x.y.z\x64
Write-Host "    ruby: $rubyExe"
& ruby --version
Copy-Item -Recurse -Force $rubyRoot (Join-Path $pkg "ruby")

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

Write-Host "==> Smoke-testing the bundled Ruby against the app"
& (Join-Path $pkg "ruby\bin\ruby.exe") -I (Join-Path $app "lib") -e "require 'bada'; print Bada::OS::System::RELEASE"
Write-Host ""

Write-Host "==> Zipping"
$zip = Join-Path $dist "bada9w-$Version-windows-x64.zip"
if (Test-Path $zip) { Remove-Item $zip }
Compress-Archive -Path (Join-Path $pkg "*") -DestinationPath $zip
Write-Host "==> built $zip"
Get-Item $zip | Format-List Name, Length
