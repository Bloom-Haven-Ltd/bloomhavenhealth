# Generates public/og-image.jpg (1200x630) from the brand colours and the
# existing horizontal logo lockup (public/web-trans.png). Re-run after a logo
# or tagline change:
#   powershell.exe -NoProfile -ExecutionPolicy Bypass -File scripts/generate-og.ps1
Add-Type -AssemblyName System.Drawing

$root = Split-Path -Parent $PSScriptRoot
$logoPath = Join-Path $root "public\web-trans.png"
$outPath = Join-Path $root "public\og-image.jpg"

$w = 1200
$h = 630
$bmp = New-Object System.Drawing.Bitmap($w, $h)
$g = [System.Drawing.Graphics]::FromImage($bmp)
$g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
$g.TextRenderingHint = [System.Drawing.Text.TextRenderingHint]::AntiAliasGridFit

# Background
$g.Clear([System.Drawing.Color]::FromArgb(248, 250, 249))

# Accent shapes in brand colours (#008080 primary, #FDA521 secondary)
$primary = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(0, 128, 128))
$secondary = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(253, 165, 33))
$g.FillRectangle($primary, 0, 0, 16, $h)
$g.FillEllipse($secondary, 900, -140, 420, 420)
$g.FillEllipse($primary, 1040, 400, 260, 260)

# Logo lockup
if (Test-Path $logoPath) {
  $logo = [System.Drawing.Image]::FromFile($logoPath)
  $logoH = 96
  $logoW = [int]($logo.Width * $logoH / $logo.Height)
  $g.DrawImage($logo, 72, 70, $logoW, $logoH)
  $logo.Dispose()
}

# Headline
$ink = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(15, 40, 40))
$fontH = New-Object System.Drawing.Font("Segoe UI", 54, [System.Drawing.FontStyle]::Bold, [System.Drawing.GraphicsUnit]::Pixel)
$fontS = New-Object System.Drawing.Font("Segoe UI", 30, [System.Drawing.FontStyle]::Regular, [System.Drawing.GraphicsUnit]::Pixel)
$fontU = New-Object System.Drawing.Font("Segoe UI", 26, [System.Drawing.FontStyle]::Bold, [System.Drawing.GraphicsUnit]::Pixel)

$g.DrawString("Your safe space for sexual", $fontH, $primary, 72, 230)
$g.DrawString("and mental wellness.", $fontH, $ink, 72, 305)
$g.DrawString("Sexual, reproductive and mental wellness", $fontS, $ink, 72, 410)
$g.DrawString("bloomhavenhealth.com", $fontU, $primary, 72, 520)

$g.Dispose()

$encoder = [System.Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | Where-Object { $_.MimeType -eq "image/jpeg" }
$params = New-Object System.Drawing.Imaging.EncoderParameters(1)
$params.Param[0] = New-Object System.Drawing.Imaging.EncoderParameter([System.Drawing.Imaging.Encoder]::Quality, [long]90)
$bmp.Save($outPath, $encoder, $params)
$bmp.Dispose()

Write-Output "Wrote $outPath"
