# Koçluk Takip — Salt-Okunur Site Sağlık ve Bütünlük Denetim Betiği
# Proje klasöründe hiçbir dosya oluşturmaz, değiştirmez veya silmez.
param([switch]$OzTest)

$ErrorActionPreference = "Stop"
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8

$Motor = Join-Path $PSScriptRoot "site-saglik-denetimi.js"
if (-not (Test-Path $Motor)) {
    Write-Error "Denetim motoru bulunamadı: $Motor"
    exit 1
}

$arglar = @($Motor)
if ($OzTest) { $arglar += "--oz-test" }

& node @arglar
exit $LASTEXITCODE
