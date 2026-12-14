# Gera dist\GavetaCam-Setup.exe para anexar no GitHub Releases.
# Precisa de "npm ci" (arquivos do desfoque), do .NET 10 SDK e do Inno Setup 6 (winget install JRSoftware.InnoSetup).
$ErrorActionPreference = 'Stop'
$dist = Join-Path (Split-Path $PSScriptRoot) 'dist'
$pasta = Join-Path $dist 'GavetaCam'
if (Test-Path $pasta) { Remove-Item -Recurse -Force $pasta }
dotnet publish $PSScriptRoot -c Release -r win-x64 --self-contained -p:DebugType=none -o $pasta -v q
if ($LASTEXITCODE -ne 0) { throw 'A compilacao falhou.' }

# camera virtual: filtro do UnityCapture (MIT), de um commit fixo e conferido por hash
$dll = Join-Path $dist 'UnityCaptureFilter64.dll'
curl.exe -sfL -o $dll https://raw.githubusercontent.com/schellingb/UnityCapture/3ed54c325e0ad71afcf4f246c07e5e17b3d7f2d2/Install/UnityCaptureFilter64.dll
if ((Get-FileHash $dll).Hash -ne '72812F5363D8ECB45632253F8C8C888844B1B62E27616F3C8CC21064CCDE25E5') { throw 'A DLL baixada nao confere com o hash esperado.' }

$iscc = "$env:LOCALAPPDATA\Programs\Inno Setup 6\ISCC.exe", "${env:ProgramFiles(x86)}\Inno Setup 6\ISCC.exe" | Where-Object { Test-Path $_ } | Select-Object -First 1
if (-not $iscc) { throw 'Inno Setup 6 nao encontrado.' }
$versao = ([xml](Get-Content "$PSScriptRoot\GavetaCam.csproj")).Project.PropertyGroup.Version
& $iscc /Qp "/DVersao=$versao" "$PSScriptRoot\instalador.iss"
if ($LASTEXITCODE -ne 0) { throw 'O Inno Setup falhou.' }
Get-Item "$dist\GavetaCam-Setup.exe" | Select-Object FullName, Length
