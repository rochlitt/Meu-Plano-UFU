# Cria atalhos do Meu Plano UFU na Área de Trabalho e no menu Iniciar.
# O atalho abre o app numa janela própria do Microsoft Edge (sem barra de endereço).
$ErrorActionPreference = 'Stop'
$raiz = Split-Path -Parent $PSScriptRoot
$app  = Join-Path $raiz 'index.html'
$icone = Join-Path $raiz 'img\flor.ico'
$uri  = ([System.Uri]$app).AbsoluteUri

$edge = $null
try { $edge = (Get-ItemProperty 'HKLM:\SOFTWARE\Microsoft\Windows\CurrentVersion\App Paths\msedge.exe' -ErrorAction Stop).'(default)' } catch {}
if (-not $edge -or -not (Test-Path $edge)) {
  foreach ($c in @("${env:ProgramFiles(x86)}\Microsoft\Edge\Application\msedge.exe", "$env:ProgramFiles\Microsoft\Edge\Application\msedge.exe", "$env:LocalAppData\Microsoft\Edge\Application\msedge.exe")) {
    if (Test-Path $c) { $edge = $c; break }
  }
}

$ws = New-Object -ComObject WScript.Shell
$destinos = @([Environment]::GetFolderPath('Desktop'), [Environment]::GetFolderPath('Programs'))
foreach ($pasta in $destinos) {
  $lnk = $ws.CreateShortcut((Join-Path $pasta 'Meu Plano UFU.lnk'))
  # janela retangular (16:10) na primeira abertura; o app também corrige se ela abrir quase quadrada
  if ($edge) { $lnk.TargetPath = $edge; $lnk.Arguments = "--app=`"$uri`" --window-size=1280,800" }
  else { $lnk.TargetPath = $app }
  $lnk.WorkingDirectory = $raiz
  $lnk.IconLocation = $icone
  $lnk.Description = 'Meu Plano UFU - painel de estudos'
  $lnk.Save()
}
Write-Host ''
Write-Host 'Pronto! O atalho "Meu Plano UFU" foi criado na Area de Trabalho e no menu Iniciar.' -ForegroundColor Magenta
if (-not $edge) { Write-Host 'Nao encontrei o Microsoft Edge; o atalho abre no seu navegador padrao.' }
