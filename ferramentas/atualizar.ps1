# Atualiza o Meu Plano UFU com a versão mais nova do GitHub, por cima desta pasta.
# Os dados ficam no Edge, não nos arquivos, então nada se perde.
$ErrorActionPreference = 'Stop'
$ProgressPreference = 'SilentlyContinue'
[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
$raiz = Split-Path -Parent $PSScriptRoot
$repo = 'rochlitt/ufu-estudos'
$tmp = Join-Path $env:TEMP ('meu-plano-ufu-' + [Guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Path $tmp | Out-Null
try {
  Write-Host ''
  Write-Host 'Baixando a versao mais nova do Meu Plano UFU...' -ForegroundColor Magenta
  $zip = Join-Path $tmp 'app.zip'
  Invoke-WebRequest -UseBasicParsing -Uri "https://codeload.github.com/$repo/zip/refs/heads/main" -OutFile $zip
  Expand-Archive -Path $zip -DestinationPath $tmp -Force
  $nova = Get-ChildItem -Path $tmp -Directory | Select-Object -First 1
  if (-not $nova -or -not (Test-Path (Join-Path $nova.FullName 'index.html'))) { throw 'O arquivo baixado nao tem o app.' }
  # copia por cima; nada desta pasta é apagado (um backup salvo aqui dentro continua)
  $r = Start-Process -FilePath robocopy -ArgumentList @("`"$($nova.FullName)`"", "`"$raiz`"", '/E', '/R:2', '/W:1', '/NFL', '/NDL', '/NJH', '/NJS', '/NP') -NoNewWindow -Wait -PassThru
  if ($r.ExitCode -ge 8) { throw "A copia dos arquivos falhou (codigo $($r.ExitCode)). Feche o app e tente de novo." }
  $ultima = ''
  try {
    $c = Invoke-RestMethod -UseBasicParsing -Uri "https://api.github.com/repos/$repo/commits/main" -Headers @{ 'User-Agent' = 'meu-plano-ufu' }
    $quando = ([DateTime]$c.commit.committer.date).ToLocalTime().ToString('dd/MM/yyyy HH:mm')
    $ultima = $quando + ' - ' + ($c.commit.message -split "`n")[0]
  } catch {}
  Write-Host ''
  Write-Host 'Pronto! O app foi atualizado.' -ForegroundColor Green
  if ($ultima) { Write-Host ('Ultima mudanca: ' + $ultima) }
  Write-Host 'Se o app estiver aberto, aperte F5 nele (ou feche e abra de novo).'
} catch {
  Write-Host ''
  Write-Host ('Nao foi possivel atualizar: ' + $_.Exception.Message) -ForegroundColor Red
  Write-Host 'Confira a internet e tente de novo. Seus dados nao foram mexidos.'
} finally {
  Remove-Item -Recurse -Force $tmp -ErrorAction SilentlyContinue
}
