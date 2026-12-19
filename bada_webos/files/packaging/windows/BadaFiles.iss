; Inno Setup script for Bada Files (built by ..\build_windows.py).
; Installs per user (no administrator rights needed), adds a Start-menu entry,
; an optional desktop icon and an uninstaller.

#ifndef AppVersion
  #define AppVersion "1.0.0"
#endif
#ifndef SourceDir
  #define SourceDir "..\..\..\..\build\badafiles-win\dist\BadaFiles"
#endif
#ifndef OutDir
  #define OutDir "..\..\..\..\dist"
#endif

[Setup]
AppId={{8E1B6C0A-5B1E-4E7B-9C55-BADAF11E5001}
AppName=Bada Files
AppVersion={#AppVersion}
AppPublisher=Bada
AppPublisherURL=https://github.com/masaaki-avnturle/Bada
DefaultDirName={autopf}\BadaFiles
DefaultGroupName=Bada Files
DisableProgramGroupPage=yes
PrivilegesRequired=lowest
PrivilegesRequiredOverridesAllowed=dialog
OutputDir={#OutDir}
OutputBaseFilename=BadaFiles-Setup
#ifdef IconFile
SetupIconFile={#IconFile}
#endif
UninstallDisplayIcon={app}\BadaFiles.exe
Compression=lzma2
SolidCompression=yes
WizardStyle=modern

[Languages]
Name: "english"; MessagesFile: "compiler:Default.isl"
Name: "japanese"; MessagesFile: "compiler:Languages\Japanese.isl"

[Tasks]
Name: "desktopicon"; Description: "{cm:CreateDesktopIcon}"; GroupDescription: "{cm:AdditionalIcons}"

[Files]
Source: "{#SourceDir}\*"; DestDir: "{app}"; Flags: recursesubdirs createallsubdirs ignoreversion

[Icons]
Name: "{autoprograms}\Bada Files"; Filename: "{app}\BadaFiles.exe"
Name: "{autodesktop}\Bada Files"; Filename: "{app}\BadaFiles.exe"; Tasks: desktopicon

[Run]
Filename: "{app}\BadaFiles.exe"; Description: "{cm:LaunchProgram,Bada Files}"; Flags: nowait postinstall skipifsilent
