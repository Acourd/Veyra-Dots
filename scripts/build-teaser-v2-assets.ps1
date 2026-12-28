# Builds showcase/teaser-v2-assets.js with:
# - 60 real transparent 160x160 PNG icons (12 flagship apps x 5 themes)
# - Real Nothing & Glass desktop captures (or 4K wallpapers fallback)
$ErrorActionPreference = "Stop"
Add-Type -AssemblyName System.Drawing

$repo = Split-Path -Parent $PSScriptRoot
$showcase = Join-Path $repo "showcase"

function Convert-ToJpegUri([string]$path, [int]$maxW = 1440, [long]$quality = 84) {
  if (-not $path -or -not (Test-Path -LiteralPath $path)) { return $null }
  $bmp = [System.Drawing.Bitmap]::FromFile($path)
  try {
    $w = $bmp.Width; $h = $bmp.Height
    if ($w -gt $maxW) { $s = $maxW / [double]$w; $nw = $maxW; $nh = [int][Math]::Round($h * $s) }
    else { $nw = $w; $nh = $h }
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
  } finally { $bmp.Dispose() }
}

function Convert-ToPngUri([string]$path, [int]$size = 160) {
  if (-not $path -or -not (Test-Path -LiteralPath $path)) { return $null }
  $bmp = [System.Drawing.Bitmap]::FromFile($path)
  try {
    $res = New-Object System.Drawing.Bitmap($size, $size, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
    $g = [System.Drawing.Graphics]::FromImage($res)
    $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
    $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
    $g.Clear([System.Drawing.Color]::Transparent)
    $g.DrawImage($bmp, 0, 0, $size, $size)
    $g.Dispose()
    $ms = New-Object System.IO.MemoryStream
    $res.Save($ms, [System.Drawing.Imaging.ImageFormat]::Png)
    $res.Dispose()
    $b64 = [Convert]::ToBase64String($ms.ToArray())
    $ms.Dispose()
    return "data:image/png;base64,$b64"
  } finally { $bmp.Dispose() }
}

function Find-FirstExisting([string[]]$candidates) {
  foreach ($c in $candidates) { if ($c -and (Test-Path -LiteralPath $c)) { return $c } }
  return $null
}

$nothingDarkWall = Get-ChildItem -LiteralPath "$repo\themes\nothing\wallpapers" -Recurse -File | Where-Object { $_.Extension -in '.jpg','.png' -and $_.FullName -notmatch 'claro|chalk' } | Select-Object -First 1 -ExpandProperty FullName
$nothingLightWall = Get-ChildItem -LiteralPath "$repo\themes\nothing\wallpapers" -Recurse -File | Where-Object { $_.Extension -in '.jpg','.png' -and $_.FullName -match 'claro|chalk' } | Select-Object -First 1 -ExpandProperty FullName
$glassCrystalWall = Get-ChildItem -LiteralPath "$repo\themes\glass\wallpapers" -Recurse -File | Where-Object { $_.Name -match 'Crystal.*Desktop' } | Select-Object -First 1 -ExpandProperty FullName
$glassIceWall = Get-ChildItem -LiteralPath "$repo\themes\glass\wallpapers" -Recurse -File | Where-Object { $_.Name -match 'Ice.*Desktop' } | Select-Object -First 1 -ExpandProperty FullName

$outObj = [ordered]@{
  nothingOled  = Convert-ToJpegUri (Find-FirstExisting @("$showcase\nothing-oled.png", "$showcase\nothing-oled.jpg", $nothingDarkWall)) 1440 82
  nothingChalk = Convert-ToJpegUri (Find-FirstExisting @("$showcase\nothing-chalk.png", "$showcase\nothing-chalk.jpg", $nothingLightWall)) 1440 82
  glassCrystal = Convert-ToJpegUri (Find-FirstExisting @("$showcase\glass-crystal.png", "$showcase\glass-crystal.jpg", $glassCrystalWall)) 1440 82
  glassIce     = Convert-ToJpegUri (Find-FirstExisting @("$showcase\glass-ice.png", "$showcase\glass-ice.jpg", $glassIceWall)) 1440 82
  icons        = [ordered]@{}
}

$apps = @('chrome','spotify','youtube','chatgpt','gemini','claude','vscode','github','discord','figma','steam','notion')
$packs = [ordered]@{
  m3      = "$repo\themes\material-you\icons\m3-pastel\png"
  oneui   = "$repo\themes\one-ui\icons\oneui-vibrant\png"
  macos   = "$repo\themes\macos\icons\macos-sequoia\png"
  nothing = "$repo\themes\nothing\icons\nothing-mono\png"
  glass   = "$repo\themes\glass\icons\glass-frosted\png"
}

$iconCount = 0
foreach ($pk in $packs.Keys) {
  $outObj.icons[$pk] = [ordered]@{}
  foreach ($app in $apps) {
    $uri = Convert-ToPngUri (Join-Path $packs[$pk] "$app.png") 256
    if ($uri) {
      $outObj.icons[$pk][$app] = $uri
      $iconCount++
    }
  }
}

# Also add whatsapp & gmail in oneui for the One UI v1->v2 QuickApps comparison!
foreach ($extra in @('whatsapp','gmail')) {
  $u = Convert-ToPngUri (Join-Path $packs.oneui "$extra.png") 256
  if ($u) { $outObj.icons.oneui[$extra] = $u; $iconCount++ }
}

$json = $outObj | ConvertTo-Json -Depth 5 -Compress
$jsPath = Join-Path $showcase "teaser-v2-assets.js"
[System.IO.File]::WriteAllText($jsPath, "window.VEYRA_V2_ASSETS = $json;`n", [System.Text.Encoding]::UTF8)
Write-Host "Bundled $iconCount real transparent PNG icons + 4 backdrops -> $jsPath ($([Math]::Round((Get-Item $jsPath).Length / 1KB, 1)) KB)"
