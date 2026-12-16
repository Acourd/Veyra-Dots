# Builds showcase/teaser-v2-assets.js (base64 JPEG/PNG) from real Nothing & Glass screenshots/icons/wallpapers.
$ErrorActionPreference = "Stop"
Add-Type -AssemblyName System.Drawing

$repo = Split-Path -Parent $PSScriptRoot
$showcase = Join-Path $repo "showcase"

function Convert-ToDataUri([string]$path, [int]$maxW = 1440, [long]$quality = 84) {
  if (-not $path -or -not (Test-Path -LiteralPath $path)) { return $null }
  $bmp = [System.Drawing.Bitmap]::FromFile($path)
  try {
    $w = $bmp.Width; $h = $bmp.Height
    if ($w -gt $maxW) {
      $scale = $maxW / [double]$w
      $nw = $maxW; $nh = [int][Math]::Round($h * $scale)
    } else {
      $nw = $w; $nh = $h
    }
    $res = New-Object System.Drawing.Bitmap($nw, $nh)
    $g = [System.Drawing.Graphics]::FromImage($res)
    $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
    $g.DrawImage($bmp, 0, 0, $nw, $nh)
    $g.Dispose()

    $ms = New-Object System.IO.MemoryStream
    $enc = [System.Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | Where-Object { $_.MimeType -eq 'image/jpeg' } | Select-Object -First 1
    $ep = New-Object System.Drawing.Imaging.EncoderParameters(1)
    $ep.Param[0] = New-Object System.Drawing.Imaging.EncoderParameter([System.Drawing.Imaging.Encoder]::Quality, $quality)
    $res.Save($ms, $enc, $ep)
    $res.Dispose()
    $b64 = [Convert]::ToBase64String($ms.ToArray())
    $ms.Dispose()
    return "data:image/jpeg;base64,$b64"
  } finally {
    $bmp.Dispose()
  }
}

function Find-FirstExisting([string[]]$candidates) {
  foreach ($c in $candidates) {
    if ($c -and (Test-Path -LiteralPath $c)) { return $c }
  }
  return $null
}

$nothingDarkWall = Get-ChildItem -LiteralPath "$repo\themes\nothing\wallpapers" -Recurse -File | Where-Object { $_.Extension -in '.jpg','.png' -and $_.FullName -notmatch 'claro|chalk' } | Select-Object -First 1 -ExpandProperty FullName
$nothingLightWall = Get-ChildItem -LiteralPath "$repo\themes\nothing\wallpapers" -Recurse -File | Where-Object { $_.Extension -in '.jpg','.png' -and $_.FullName -match 'claro|chalk' } | Select-Object -First 1 -ExpandProperty FullName
$glassSmokedWall = Get-ChildItem -LiteralPath "$repo\themes\glass\wallpapers" -Recurse -File | Where-Object { $_.Name -match 'Smoked.*Desktop' } | Select-Object -First 1 -ExpandProperty FullName
$glassCrystalWall = Get-ChildItem -LiteralPath "$repo\themes\glass\wallpapers" -Recurse -File | Where-Object { $_.Name -match 'Crystal.*Desktop' } | Select-Object -First 1 -ExpandProperty FullName
$glassIceWall = Get-ChildItem -LiteralPath "$repo\themes\glass\wallpapers" -Recurse -File | Where-Object { $_.Name -match 'Ice.*Desktop' } | Select-Object -First 1 -ExpandProperty FullName

$map = [ordered]@{
  nothingOled      = Find-FirstExisting @("$showcase\nothing-oled.png", "$showcase\nothing-oled.jpg", $nothingDarkWall)
  nothingChalk     = Find-FirstExisting @("$showcase\nothing-chalk.png", "$showcase\nothing-chalk.jpg", $nothingLightWall)
  nothingIconsDark = "$repo\themes\nothing\icons\preview.png"
  nothingIconsLight= "$repo\themes\nothing\icons\preview-chalk.png"
  glassSmoked      = Find-FirstExisting @("$showcase\glass-smoked.png", "$showcase\glass-smoked.jpg", $glassSmokedWall)
  glassCrystal     = Find-FirstExisting @("$showcase\glass-crystal.png", "$showcase\glass-crystal.jpg", $glassCrystalWall)
  glassIce         = Find-FirstExisting @("$showcase\glass-ice.png", "$showcase\glass-ice.jpg", $glassIceWall)
  glassIconsDark   = "$repo\themes\glass\icons\preview.png"
  glassIconsLight  = "$repo\themes\glass\icons\preview-light.png"
}

$outObj = [ordered]@{}
foreach ($k in $map.Keys) {
  $p = $map[$k]
  $uri = Convert-ToDataUri $p 1440 84
  if ($uri) {
    $outObj[$k] = $uri
    Write-Host ("Bundled {0,-18} <- {1}" -f $k, (Split-Path -Leaf $p))
  }
}

$json = $outObj | ConvertTo-Json -Compress
$jsPath = Join-Path $showcase "teaser-v2-assets.js"
[System.IO.File]::WriteAllText($jsPath, "window.VEYRA_V2_ASSETS = $json;`n", [System.Text.Encoding]::UTF8)
Write-Host "Wrote $jsPath ($([Math]::Round((Get-Item $jsPath).Length / 1KB, 1)) KB)"
