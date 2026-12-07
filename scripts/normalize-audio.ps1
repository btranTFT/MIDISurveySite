$sourceRoot = (Resolve-Path "public/audio/Tracks4Survey").Path
$outputRoot = Join-Path (Get-Location) "public/audio/Tracks4Survey-normalized"

Get-ChildItem -Path $sourceRoot -Recurse -File -Filter *.mp3 | ForEach-Object {
    $relativePath = $_.FullName.Substring($sourceRoot.Length).TrimStart('\')
    $outputPath = Join-Path $outputRoot $relativePath
    $outputDirectory = Split-Path $outputPath -Parent

    New-Item -ItemType Directory -Force -Path $outputDirectory | Out-Null

    Write-Host "Normalizing $relativePath"

    & ffmpeg-normalize `
        $_.FullName `
        -o $outputPath `
        -nt ebu `
        -t -16 `
        -tp -1 `
        -c:a libmp3lame `
        -b:a 256k `
        -f

    if ($LASTEXITCODE -ne 0) {
        throw "Normalization failed for $($_.FullName)"
    }
}