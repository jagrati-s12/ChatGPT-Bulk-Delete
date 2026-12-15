$ErrorActionPreference = "Stop"

$manifest = Get-Content -Raw "manifest.json" | ConvertFrom-Json
$version = $manifest.version

$distDir = Join-Path $PSScriptRoot "dist"
$stagingDir = Join-Path $distDir "staging"
$zipPath = Join-Path $distDir "chatgpt-bulk-delete-v$version.zip"

if (Test-Path $stagingDir) {
    Remove-Item -Recurse -Force $stagingDir
}
if (Test-Path $zipPath) {
    Remove-Item -Force $zipPath
}

New-Item -ItemType Directory -Force -Path $stagingDir | Out-Null

$filesToInclude = @(
    "manifest.json",
    "background.js",
    "content.js",
    "styles.css"
)

foreach ($file in $filesToInclude) {
    Copy-Item (Join-Path $PSScriptRoot $file) -Destination $stagingDir
}

Copy-Item (Join-Path $PSScriptRoot "icons") -Destination (Join-Path $stagingDir "icons") -Recurse

Compress-Archive -Path (Join-Path $stagingDir "*") -DestinationPath $zipPath
Remove-Item -Recurse -Force $stagingDir

Write-Host "Created deployable package: $zipPath"
