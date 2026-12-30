param(
  [string]$Root = "c:\Users\DELL\Downloads\kitap\kocluk-takip"
)

$ErrorActionPreference = "Stop"
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8

$hatalar = New-Object System.Collections.Generic.List[string]
$uyarilar = New-Object System.Collections.Generic.List[string]

function Hata-Ekle([string]$mesaj) {
  $hatalar.Add($mesaj)
  Write-Host "[HATA] $mesaj" -ForegroundColor Red
}

function Tamam-Yaz([string]$mesaj) {
  Write-Host "[OK]   $mesaj" -ForegroundColor Green
}

Write-Host "=== Koçluk Takip Mini Rehberlik Doğrulama ===" -ForegroundColor Cyan
Write-Host "Klasör: $Root"

if (-not (Test-Path $Root)) {
  throw "Proje klasörü bulunamadı: $Root"
}

$rehberDosyalari = Get-ChildItem -Path $Root -Filter "rehber-*.html" -File | Sort-Object Name
if ($rehberDosyalari.Count -eq 0) {
  Hata-Ekle "Hiç rehber-*.html dosyası bulunamadı."
} else {
  Tamam-Yaz "Toplam $($rehberDosyalari.Count) adet rehber-*.html dosyası bulundu."
}

$hedefHtml = @()
$hedefHtml += $rehberDosyalari
foreach ($ek in @("rehberlik.html", "index.html")) {
  $yol = Join-Path $Root $ek
  if (Test-Path $yol) {
    $hedefHtml += Get-Item $yol
  } else {
    Hata-Ekle "Zorunlu dosya eksik: $ek"
  }
}

# 1. UTF-8 Mojibake, JSON-LD ve Satır İçi JS (node --check) Kontrolü
$tempJs = Join-Path ([System.IO.Path]::GetTempPath()) ("kocluk_check_" + [Guid]::NewGuid().ToString("N") + ".js")
$jsSayac = 0
$jsonLdSayac = 0
$mojibakeDesen = 'Ã§|Ã¶|Ã¼|Ä±|ÄŸ|ÅŸ|Ã‡|Ã–|Ãœ|Ä°|Äž|Åž|â€™|â€œ|â€'

try {
  foreach ($dosya in $hedefHtml) {
    $icerik = [System.IO.File]::ReadAllText($dosya.FullName, [System.Text.Encoding]::UTF8)

    if ($icerik -match $mojibakeDesen) {
      Hata-Ekle "UTF-8 bozulması (mojibake) şüphesi: $($dosya.Name)"
    }

    # JSON-LD kontrolü
    $jsonMatches = [regex]::Matches($icerik, '<script\s+type="application/ld\+json"[^>]*>([\s\S]*?)</script>', 'IgnoreCase')
    foreach ($m in $jsonMatches) {
      $jsonMetin = $m.Groups[1].Value.Trim()
      try {
        $null = $jsonMetin | ConvertFrom-Json
        $jsonLdSayac++
      } catch {
        Hata-Ekle "Geçersiz JSON-LD ($($dosya.Name)): $($_.Exception.Message)"
      }
    }

    # Satır içi JS blokları (src ve application/ld+json hariç)
    $scriptMatches = [regex]::Matches($icerik, '<script(?![^>]*\bsrc=)(?![^>]*application/ld\+json)[^>]*>([\s\S]*?)</script>', 'IgnoreCase')
    foreach ($m in $scriptMatches) {
      $kod = $m.Groups[1].Value.Trim()
      if ([string]::IsNullOrWhiteSpace($kod)) { continue }
      [System.IO.File]::WriteAllText($tempJs, $kod, (New-Object System.Text.UTF8Encoding($false)))
      $cikti = & node --check $tempJs 2>&1
      if ($LASTEXITCODE -ne 0) {
        Hata-Ekle "JS sözdizimi hatası ($($dosya.Name)): $($cikti -join ' ')"
      } else {
        $jsSayac++
      }
    }

    # İç rehber-*.html bağlantı kontrolü
    $linkMatches = [regex]::Matches($icerik, 'href="(rehber-[a-z0-9-]+\.html)"', 'IgnoreCase')
    foreach ($lm in $linkMatches) {
      $hedef = $lm.Groups[1].Value
      if (-not (Test-Path (Join-Path $Root $hedef))) {
        Hata-Ekle "Kırık iç bağlantı ($($dosya.Name)): $hedef bulunamadı"
      }
    }
  }
} finally {
  if (Test-Path $tempJs) { Remove-Item $tempJs -Force -ErrorAction SilentlyContinue }
}

Tamam-Yaz "$jsSayac satır içi JS bloğu (node --check) ve $jsonLdSayac JSON-LD bloğu doğrulandı."

# 2. sitemap.xml Kontrolü
$sitemapYol = Join-Path $Root "sitemap.xml"
if (-not (Test-Path $sitemapYol)) {
  Hata-Ekle "sitemap.xml bulunamadı."
} else {
  try {
    [xml]$sitemapXml = [System.IO.File]::ReadAllText($sitemapYol, [System.Text.Encoding]::UTF8)
    $locs = @($sitemapXml.urlset.url | ForEach-Object { $_.loc })
    foreach ($r in $rehberDosyalari) {
      $beklenenUrl = "https://kocluktakip.com.tr/$($r.Name)"
      if ($locs -notcontains $beklenenUrl) {
        Hata-Ekle "sitemap.xml eksik URL: $beklenenUrl"
      }
    }
    Tamam-Yaz "sitemap.xml geçerli XML ve tüm rehber sayfaları kayıtlı ($($locs.Count) URL)."
  } catch {
    Hata-Ekle "sitemap.xml geçersiz XML: $($_.Exception.Message)"
  }
}

# 3. rehberlik.html Tek .yeni Kart ve Sayaç Kontrolü
$rehberlikYol = Join-Path $Root "rehberlik.html"
if (Test-Path $rehberlikYol) {
  $rehberlikIcerik = [System.IO.File]::ReadAllText($rehberlikYol, [System.Text.Encoding]::UTF8)
  $yeniKartlar = [regex]::Matches($rehberlikIcerik, 'class="[^"]*\bkart\b[^"]*\byeni\b[^"]*"')
  if ($yeniKartlar.Count -ne 1) {
    Hata-Ekle "rehberlik.html içinde tam 1 adet .kart.yeni olmalı; bulunan: $($yeniKartlar.Count)"
  } else {
    Tamam-Yaz "rehberlik.html içinde tek .kart.yeni doğrulandı."
  }

  $tumKartlar = [regex]::Matches($rehberlikIcerik, 'class="kart(?:\s+yeni)?"')
  if ($tumKartlar.Count -ne $rehberDosyalari.Count) {
    Hata-Ekle "rehberlik.html kart sayısı ($($tumKartlar.Count)) ile rehber-*.html dosya sayısı ($($rehberDosyalari.Count)) uyuşmuyor."
  } else {
    Tamam-Yaz "rehberlik.html kart sayısı dosya sayısıyla uyumlu ($($tumKartlar.Count))."
  }
}

# 4. index.html lp-statik ve girisEkrani() Senkron Kontrolü
$indexYol = Join-Path $Root "index.html"
if (Test-Path $indexYol) {
  $indexIcerik = [System.IO.File]::ReadAllText($indexYol, [System.Text.Encoding]::UTF8)
  $bolumler = [regex]::Matches($indexIcerik, '<section class="lp-rehber" id="rehberler">([\s\S]*?)</section>')
  if ($bolumler.Count -lt 2) {
    Hata-Ekle "index.html içinde lp-rehber bölümü hem statik hem girisEkrani() için en az 2 kez bulunmalı; bulunan: $($bolumler.Count)"
  } else {
    $link1 = @([regex]::Matches($bolumler[0].Groups[1].Value, 'href="(rehber-[a-z0-9-]+\.html)"') | ForEach-Object { $_.Groups[1].Value })
    $link2 = @([regex]::Matches($bolumler[1].Groups[1].Value, 'href="(rehber-[a-z0-9-]+\.html)"') | ForEach-Object { $_.Groups[1].Value })
    if ($link1.Count -ne 3 -or $link2.Count -ne 3) {
      Hata-Ekle "index.html lp-rehber kart sayısı 3 olmalı (statik: $($link1.Count), dinamik: $($link2.Count))."
    } elseif (($link1 -join "|") -ne ($link2 -join "|")) {
      Hata-Ekle "index.html lp-statik ($($link1 -join ', ')) ile girisEkrani() ($($link2 -join ', ')) senkron değil!"
    } else {
      Tamam-Yaz "index.html lp-statik ve girisEkrani() 3 rehber kartı birebir senkron: $($link1 -join ', ')"
    }
  }
}

Write-Host ""
if ($hatalar.Count -gt 0) {
  Write-Host "SONUÇ: BAŞARISIZ ($($hatalar.Count) hata)" -ForegroundColor Red
  exit 1
} else {
  Write-Host "SONUÇ: TÜM KONTROLLER GEÇTİ (0 hata)" -ForegroundColor Green
  exit 0
}
