; Instalador do Gaveta Cam (Inno Setup 6). Gerado por empacotar.ps1.
#define Nome "Gaveta Cam"
; a versão vem do GavetaCam.csproj (empacotar.ps1 passa /DVersao)

[Setup]
AppId={{9C0E6E1B-6B7A-4C53-9E0B-3C2C8F4B7D21}
AppName={#Nome}
AppVersion={#Versao}
AppPublisher=Jhonatas Correa
AppPublisherURL=https://gaveta-cam.vercel.app
DefaultDirName={autopf}\{#Nome}
DisableProgramGroupPage=yes
DisableDirPage=yes
; registrar a camera vale para a maquina inteira, e a DLL fica onde so administrador altera
PrivilegesRequired=admin
ArchitecturesAllowed=x64compatible
ArchitecturesInstallIn64BitMode=x64compatible
MinVersion=10.0
AppMutex=GavetaCamApp
SetupIconFile=gaveta.ico
UninstallDisplayIcon={app}\GavetaCam.exe
LicenseFile=..\LICENSE
OutputDir=..\dist
OutputBaseFilename=GavetaCam-Setup
Compression=lzma2
SolidCompression=yes
WizardStyle=modern
; apaga restos da instalacao antiga (zip), que ficava na pasta do usuario
UsedUserAreasWarning=no

[Languages]
Name: "pt"; MessagesFile: "compiler:Languages\BrazilianPortuguese.isl"
Name: "en"; MessagesFile: "compiler:Default.isl"

[Files]
Source: "..\dist\GavetaCam\*"; DestDir: "{app}"; Flags: recursesubdirs ignoreversion
; a DLL nao muda e pode estar em uso por um navegador: nao sobrescreve numa atualizacao
Source: "..\dist\UnityCaptureFilter64.dll"; DestDir: "{app}\camera"; Flags: onlyifdoesntexist uninsrestartdelete

[InstallDelete]
Type: files; Name: "{userdesktop}\{#Nome}.lnk"
Type: files; Name: "{userprograms}\{#Nome}.lnk"
Type: filesandordirs; Name: "{localappdata}\gaveta-cam\app"
Type: files; Name: "{localappdata}\gaveta-cam\UnityCaptureFilter64.dll"

[Icons]
Name: "{autoprograms}\{#Nome}"; Filename: "{app}\GavetaCam.exe"
Name: "{autodesktop}\{#Nome}"; Filename: "{app}\GavetaCam.exe"

[Run]
Filename: "{app}\GavetaCam.exe"; Description: "{cm:LaunchProgram,{#Nome}}"; Flags: nowait postinstall skipifsilent runasoriginaluser

[UninstallRun]
Filename: "{sys}\regsvr32.exe"; Parameters: "/s /u ""{app}\camera\UnityCaptureFilter64.dll"""; Flags: runhidden; RunOnceId: "camera"

[UninstallDelete]
Type: filesandordirs; Name: "{localappdata}\gaveta-cam"

[CustomMessages]
pt.FalhaCamera=Não consegui registrar a câmera virtual. Feche navegadores e apps de chamada e instale de novo.
en.FalhaCamera=Could not register the virtual camera. Close browsers and call apps and install again.
pt.SemWebView=O Gaveta Cam precisa do Microsoft Edge WebView2, que não está neste PC. Abrir a página de download?
en.SemWebView=Gaveta Cam needs the Microsoft Edge WebView2 Runtime, which is not on this PC. Open the download page?

[Code]
const
  Chave = 'Microsoft\EdgeUpdate\Clients\{F3017226-FE2A-4295-8BDF-00C3A9A7E4C5}';

function TemWebView2: Boolean;
var Versao: String;
begin
  Result :=
    (RegQueryStringValue(HKLM32, 'SOFTWARE\' + Chave, 'pv', Versao) or
     RegQueryStringValue(HKCU, 'Software\' + Chave, 'pv', Versao)) and (Versao <> '') and (Versao <> '0.0.0.0');
end;

procedure CurStepChanged(CurStep: TSetupStep);
var Codigo: Integer;
begin
  if CurStep <> ssPostInstall then exit;
  if not Exec(ExpandConstant('{sys}\regsvr32.exe'),
    ExpandConstant('/s "{app}\camera\UnityCaptureFilter64.dll" "/i:UnityCaptureName=Gaveta Cam"'),
    '', SW_HIDE, ewWaitUntilTerminated, Codigo) or (Codigo <> 0) then
    SuppressibleMsgBox(CustomMessage('FalhaCamera'), mbError, MB_OK, IDOK);
  if not TemWebView2 then
    if SuppressibleMsgBox(CustomMessage('SemWebView'), mbConfirmation, MB_YESNO, IDNO) = IDYES then
      ShellExec('open', 'https://developer.microsoft.com/microsoft-edge/webview2/', '', '', SW_SHOWNORMAL, ewNoWait, Codigo);
end;
