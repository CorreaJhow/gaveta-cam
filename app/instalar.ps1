# Instala o app Gaveta Cam para este usuario. -Remover desfaz.
# No zip do Releases o app ja vem compilado; num clone, precisa do .NET 10 SDK.
# Sem acentos: o PowerShell 5.1 le este arquivo como ANSI.
param([switch]$Remover)
$ErrorActionPreference = 'Stop'

$base = "$env:LOCALAPPDATA\gaveta-cam"
$app = "$base\app"
$dll = "$base\UnityCaptureFilter64.dll"
$atalhos = 'Desktop', 'Programs' | ForEach-Object { Join-Path ([Environment]::GetFolderPath($_)) 'Gaveta Cam.lnk' }
$cameras = 'HKLM:\SOFTWARE\Classes\CLSID\{860BB310-5D01-11d0-BD3B-00A0C911CE86}\Instance'

# Registrar ou remover a camera mexe na maquina inteira: o Windows pede confirmacao (UAC)
function Invoke-Regsvr([string]$argumentos) {
    $p = Start-Process regsvr32 -Verb RunAs -Wait -PassThru -ArgumentList $argumentos
    if ($p.ExitCode -ne 0) { throw "regsvr32 falhou (codigo $($p.ExitCode))" }
}
function Test-Camera { @(Get-ChildItem $cameras | Where-Object { $_.GetValue('FriendlyName') -eq 'Gaveta Cam' }).Count -gt 0 }

if ($Remover) {
    if (Test-Camera) { Invoke-Regsvr "/s /u `"$dll`"" }
    $atalhos | Where-Object { Test-Path $_ } | Remove-Item
    if (Test-Path $base) { Remove-Item -Recurse -Force $base }
    'Gaveta Cam removido.'
    return
}

if (-not (Test-Camera)) {
    New-Item -ItemType Directory -Force $base | Out-Null
    curl.exe -sfL -o $dll https://raw.githubusercontent.com/schellingb/UnityCapture/3ed54c325e0ad71afcf4f246c07e5e17b3d7f2d2/Install/UnityCaptureFilter64.dll
    if ((Get-FileHash $dll).Hash -ne '72812F5363D8ECB45632253F8C8C888844B1B62E27616F3C8CC21064CCDE25E5') { throw 'A DLL baixada nao confere com o hash esperado.' }
    Invoke-Regsvr "/s `"$dll`" `"/i:UnityCaptureName=Gaveta Cam`""
}

if (Get-Process GavetaCam -ErrorAction SilentlyContinue) { throw 'Feche o Gaveta Cam antes de instalar.' }
if (Test-Path "$PSScriptRoot\GavetaCam.exe") {
    New-Item -ItemType Directory -Force $app | Out-Null
    Copy-Item "$PSScriptRoot\*" $app -Recurse -Force
} else {
    dotnet publish $PSScriptRoot -c Release -o $app -v q
    if ($LASTEXITCODE -ne 0) { throw 'A compilacao falhou.' }
}

$shell = New-Object -ComObject WScript.Shell
foreach ($caminho in $atalhos) {
    $atalho = $shell.CreateShortcut($caminho)
    $atalho.TargetPath = "$app\GavetaCam.exe"
    $atalho.Save()
}
'Pronto: abra o "Gaveta Cam" pela area de trabalho.'
