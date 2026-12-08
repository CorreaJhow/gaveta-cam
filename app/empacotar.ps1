# Gera dist\GavetaCam-win-x64.zip (nao precisa de .NET para instalar) para anexar no GitHub Releases.
$ErrorActionPreference = 'Stop'
$dist = Join-Path (Split-Path $PSScriptRoot) 'dist'
$pasta = Join-Path $dist 'GavetaCam'
if (Test-Path $pasta) { Remove-Item -Recurse -Force $pasta }
dotnet publish $PSScriptRoot -c Release -r win-x64 --self-contained -p:DebugType=none -o $pasta -v q
if ($LASTEXITCODE -ne 0) { throw 'A compilacao falhou.' }
Copy-Item "$PSScriptRoot\instalar.ps1", "$PSScriptRoot\instalar.cmd", "$PSScriptRoot\remover.cmd", "$PSScriptRoot\..\LICENSE" $pasta
Compress-Archive "$pasta\*" "$dist\GavetaCam-win-x64.zip" -Force
Get-Item "$dist\GavetaCam-win-x64.zip" | Select-Object FullName, Length
