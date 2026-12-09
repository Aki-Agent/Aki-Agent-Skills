# Windows built-in OCR (Windows.Media.Ocr): offline, nothing to install, Windows 10/11 only.
# Prints one JSON object per image: {file, width, height, lines:[{text, x, y, w, h}]}, boxes in percent of the image.
# Usage: powershell -NoProfile -ExecutionPolicy Bypass -File ocr-text.ps1 <image.png> [<image.png> ...]
# Called by blur-boxes.cjs; run it directly to read what is on a frame or a still.
param([Parameter(ValueFromRemainingArguments = $true)][string[]]$Files)
$ErrorActionPreference = 'Stop'
if (-not $Files) { throw 'Usage: ocr-text.ps1 <image.png> [<image.png> ...]' }
Add-Type -AssemblyName System.Runtime.WindowsRuntime
$null = [Windows.Storage.StorageFile, Windows.Storage, ContentType = WindowsRuntime]
$null = [Windows.Media.Ocr.OcrEngine, Windows.Foundation, ContentType = WindowsRuntime]
$null = [Windows.Graphics.Imaging.BitmapDecoder, Windows.Foundation, ContentType = WindowsRuntime]
$asTask = ([System.WindowsRuntimeSystemExtensions].GetMethods() | Where-Object {
  $_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation`1' })[0]
function Await($op, [Type]$type) { $t = $asTask.MakeGenericMethod($type).Invoke($null, @($op)); $t.Wait(-1) | Out-Null; $t.Result }
$engine = [Windows.Media.Ocr.OcrEngine]::TryCreateFromUserProfileLanguages()
if (-not $engine) { throw 'Windows OCR has no language pack for the user profile languages (Settings > Time & language > Language).' }
foreach ($f in $Files) {
  $path = (Resolve-Path $f).Path
  $file = Await ([Windows.Storage.StorageFile]::GetFileFromPathAsync($path)) ([Windows.Storage.StorageFile])
  $stream = Await ($file.OpenAsync([Windows.Storage.FileAccessMode]::Read)) ([Windows.Storage.Streams.IRandomAccessStream])
  try {
    $dec = Await ([Windows.Graphics.Imaging.BitmapDecoder]::CreateAsync($stream)) ([Windows.Graphics.Imaging.BitmapDecoder])
    $bmp = Await ($dec.GetSoftwareBitmapAsync()) ([Windows.Graphics.Imaging.SoftwareBitmap])
    $res = Await ($engine.RecognizeAsync($bmp)) ([Windows.Media.Ocr.OcrResult])
    $W = [double]$bmp.PixelWidth; $H = [double]$bmp.PixelHeight
    $lines = @(foreach ($l in $res.Lines) {
      $r = @($l.Words | ForEach-Object { $_.BoundingRect })
      if (-not $r) { continue }
      $x0 = ($r | Measure-Object X -Minimum).Minimum; $y0 = ($r | Measure-Object Y -Minimum).Minimum
      $x1 = ($r | ForEach-Object { $_.X + $_.Width } | Measure-Object -Maximum).Maximum
      $y1 = ($r | ForEach-Object { $_.Y + $_.Height } | Measure-Object -Maximum).Maximum
      [ordered]@{ text = $l.Text; x = [math]::Round($x0 / $W * 100, 2); y = [math]::Round($y0 / $H * 100, 2)
        w = [math]::Round(($x1 - $x0) / $W * 100, 2); h = [math]::Round(($y1 - $y0) / $H * 100, 2) }
    })
    [ordered]@{ file = $path; width = $W; height = $H; lines = $lines } | ConvertTo-Json -Compress -Depth 4
  } finally { $stream.Dispose() }
}
