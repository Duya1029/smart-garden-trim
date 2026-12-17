$ErrorActionPreference = 'SilentlyContinue'
$url = $args[0]
if (-not $url) { exit 0 }
$tplPath = Join-Path $PSScriptRoot 'url-file-template.txt'
$desktop = [Environment]::GetFolderPath('Desktop')
$outPath = Join-Path $desktop '绿叶平台-公网链接.txt'
$txt = [System.IO.File]::ReadAllText($tplPath, [Text.Encoding]::UTF8)
$txt = $txt.Replace('__URL__', $url)
[System.IO.File]::WriteAllText($outPath, $txt, (New-Object Text.UTF8Encoding($false)))
Write-Output "URL_FILE_WRITTEN: $outPath"
