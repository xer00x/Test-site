$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing

# File names are matched by their leading digit so this script stays ASCII-only
# (Windows PowerShell 5.1 reads BOM-less UTF-8 scripts as ANSI).
$map = [ordered]@{
  '2' = 'plov.jpg'
  '0' = 'manty.jpg'
  '4' = 'shashlik.jpg'
  '5' = 'shurpa.jpg'
  '3' = 'samsa.jpg'
  '1' = 'pakhlava.jpg'
}

$maxWidth = 900
$quality = 82

$encoder = [System.Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() |
  Where-Object { $_.MimeType -eq 'image/jpeg' }

$root = Split-Path -Parent $PSScriptRoot
$outDir = Join-Path $root 'images'

$sources = @{}
Get-ChildItem -LiteralPath $root -File -Filter '*.jpg' | ForEach-Object {
  $sources[$_.Name.Substring(0, 1)] = $_.FullName
}

foreach ($key in $map.Keys) {
  if (-not $sources.ContainsKey($key)) {
    Write-Warning "Source file starting with '$key' was not found"
    continue
  }

  $srcPath = $sources[$key]
  $dstPath = Join-Path $outDir $map[$key]

  $src = [System.Drawing.Image]::FromFile($srcPath)

  # Apply EXIF orientation so photos are not rotated after re-saving.
  $orientation = 1
  try {
    if ($src.PropertyIdList -contains 0x0112) {
      $orientation = [int]$src.GetPropertyItem(0x0112).Value[0]
    }
  } catch { }

  $working = New-Object System.Drawing.Bitmap($src)
  switch ($orientation) {
    2 { [void]$working.RotateFlip([System.Drawing.RotateFlipType]::RotateNoneFlipX) }
    3 { [void]$working.RotateFlip([System.Drawing.RotateFlipType]::Rotate180FlipNone) }
    4 { [void]$working.RotateFlip([System.Drawing.RotateFlipType]::Rotate180FlipX) }
    5 { [void]$working.RotateFlip([System.Drawing.RotateFlipType]::Rotate90FlipX) }
    6 { [void]$working.RotateFlip([System.Drawing.RotateFlipType]::Rotate90FlipNone) }
    7 { [void]$working.RotateFlip([System.Drawing.RotateFlipType]::Rotate270FlipX) }
    8 { [void]$working.RotateFlip([System.Drawing.RotateFlipType]::Rotate270FlipNone) }
  }

  $scale = [Math]::Min([double]1, [double]$maxWidth / [double]$working.Width)
  $newW = [int][Math]::Round($working.Width * $scale)
  $newH = [int][Math]::Round($working.Height * $scale)

  $bmp = New-Object System.Drawing.Bitmap($newW, $newH)
  $g = [System.Drawing.Graphics]::FromImage($bmp)
  $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
  $g.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
  $g.DrawImage($working, 0, 0, $newW, $newH)

  $params = New-Object System.Drawing.Imaging.EncoderParameters(1)
  $params.Param[0] = New-Object System.Drawing.Imaging.EncoderParameter(
    [System.Drawing.Imaging.Encoder]::Quality, [long]$quality)

  $bmp.Save($dstPath, $encoder, $params)

  $g.Dispose()
  $bmp.Dispose()
  $working.Dispose()
  $src.Dispose()

  $info = Get-Item -LiteralPath $dstPath
  Write-Host ("{0} -> {1} ({2}x{3}, {4:N0} KB)" -f $srcPath, $map[$key], $newW, $newH, ($info.Length / 1KB))
}
