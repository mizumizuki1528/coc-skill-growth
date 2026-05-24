# Build script - Inline CSS/JS into a single HTML file
$srcDir = "$PSScriptRoot\src"
$distDir = "$PSScriptRoot\dist"

# Create dist directory
if (!(Test-Path $distDir)) {
    New-Item -ItemType Directory -Path $distDir | Out-Null
}

# Read source files
$html = Get-Content "$srcDir\index.html" -Raw -Encoding UTF8
$css = Get-Content "$srcDir\style.css" -Raw -Encoding UTF8
$parserJs = Get-Content "$srcDir\growth-parser.js" -Raw -Encoding UTF8
$i18nJs = Get-Content "$srcDir\i18n.js" -Raw -Encoding UTF8
$appJs = Get-Content "$srcDir\app.js" -Raw -Encoding UTF8

# Escape </script> in JS content
$parserJs = $parserJs -replace '</script>', '<\/script>'
$i18nJs = $i18nJs -replace '</script>', '<\/script>'
$appJs = $appJs -replace '</script>', '<\/script>'

# Replace external CSS link with inline style
$html = $html -replace '<link rel="stylesheet" href="style.css">', "<style>`n$css`n</style>"

# Replace external JS scripts with inline scripts
$html = $html -replace '<script src="growth-parser.js"></script>', "<script>`n$parserJs`n</script>"
$html = $html -replace '<script src="i18n.js"></script>', "<script>`n$i18nJs`n</script>"
$html = $html -replace '<script src="app.js"></script>', "<script>`n$appJs`n</script>"

# Write output with BOM for UTF-8
$outputPath = "$distDir\coc_skill_growth.html"
$utf8Bom = New-Object System.Text.UTF8Encoding $true
[System.IO.File]::WriteAllText($outputPath, $html, $utf8Bom)

$fileSize = (Get-Item $outputPath).Length / 1KB
Write-Host "Build complete: $outputPath ($([math]::Round($fileSize, 1)) KB)"
