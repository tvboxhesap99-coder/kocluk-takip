---
name: mini-rehberlik-yayin
description: >-
  Koçluk Takip (kocluktakip.com.tr) web sitesinin Mini Rehberlik bölümü için
  yeni bir rehberlik yazısı oluşturmak, rehberlik.html, index.html ve sitemap.xml
  dosyalarını senkron güncellemek, uçtan uca teknik/görsel doğrulama yapmak ve
  Git ile yayına almak için kullanılır.
---

# Mini Rehberlik Yayın Akışı (Koçluk Takip)

Bu skill yalnızca `c:\Users\DELL\Downloads\kitap\kocluk-takip` projesine özeldir.
Her çalıştırmada aşağıdaki 8 adımı sırasıyla ve eksiksiz uygula.

## 1. Konu Seçimi ve Marka Kuralı
- Proje klasöründeki tüm mevcut `rehber-*.html` dosyalarını listele ve başlıklarını kontrol et.
- Daha önce işlenmemiş; **5, 6, 7. sınıf ve LGS öğrencileri veya velileri** için kısa (2-3 dakika okuma), somut ve hemen uygulanabilir yeni bir konu belirle.
- **Kesin marka kuralı:** Hiçbir yerde şahıs adı yazma; her yerde yalnızca **"Koçluk Takip"** marka adını kullan.

## 2. Yeni Rehber Sayfasını Oluştur (`rehber-<slug>.html`)
- Mevcut en güncel `rehber-*.html` dosyasını (ör. `rehber-paragraf-hizi.html`) şablon olarak referans al ve birebir aynı HTML/CSS yapısını koru:
  - Açık/koyu tema desteği (`localStorage.getItem("kocluk_tema")` ve `html[data-theme="dark"]`)
  - Üst menüde `href="rehberlik.html"` bağlantısı
  - OpenGraph (`og:*`), Twitter card ve canonical URL (`https://kocluktakip.com.tr/rehber-<slug>.html`)
  - Geçerli JSON-LD (`Article` + `BreadcrumbList`, bugünün `YYYY-MM-DD` tarihiyle `datePublished` ve `dateModified`)
  - İçerik içinde `.uyari`, `.cta` kutuları ve sayfa altında 2 mevcut rehbere bağlanan `.diger` bölümü
- Dosyayı UTF-8 kodlamasıyla `c:\Users\DELL\Downloads\kitap\kocluk-takip\rehber-<slug>.html` olarak kaydet.

## 3. Arşiv Sayfasını Güncelle (`rehberlik.html`)
- `#rehberListe` bölümünün en üstüne yeni yazının kartını `.kart.yeni` sınıfı ve `Yeni Baskı` / `<gün> <Ay> · Taze` rozetiyle ekle.
- Önceki en üst karttaki `.yeni` sınıfını ve `Yeni Baskı` / `Taze` rozetini kaldır (sayfada **yalnızca tek** `.kart.yeni` bulunmalıdır).
- Gerekiyorsa yeni kategori çipini ekle ve toplam rehber sayısını gösteren sayaç metnini gerçek kart sayısıyla birebir eşitle.

## 4. Ana Sayfayı Senkron Güncelle (`index.html`)
- `<meta name="surum">` değerini bugünün tarihine göre güncelle.
- `<section class="lp-rehber" id="rehberler">` bölümünü **hem statik kopyada (`lp-statik`) hem de `girisEkrani()` fonksiyonunda birebir senkron** olarak güncelle:
  - Yeni yazıyı 1. karta `yeni` rozetiyle (`Yeni Baskı` / `<gün> <Ay> · Taze`) yerleştir.
  - Diğer iki kartta önceki en güncel iki rehber kalsın (toplam 3 kart).

## 5. Site Haritasını Güncelle (`sitemap.xml`)
- Yeni `https://kocluktakip.com.tr/rehber-<slug>.html` URL'sini bugünün `lastmod` (`YYYY-MM-DD`) tarihiyle ekle.
- Ana sayfa (`https://kocluktakip.com.tr/`) ve `https://kocluktakip.com.tr/rehberlik.html` girişlerinin `lastmod` tarihlerini bugünün tarihine güncelle.

## 6. Teknik ve Uç Durum Doğrulaması
Aşağıdaki doğrulama betiğini tek seferde çalıştır ve 0 hata ile geçtiğini teyit et:

```powershell
powershell -ExecutionPolicy Bypass -File "c:\Users\DELL\Downloads\kitap\kocluk-takip\.agents\skills\mini-rehberlik-yayin\scripts\dogrula.ps1"
```

Betik şunları otomatik denetler:
- Yeni rehber, `rehberlik.html` ve `index.html` satır içi JS bloklarının `node --check` kontrolü
- Tüm JSON-LD bloklarının geçerli JSON olması
- `sitemap.xml` XML geçerliliği ve tüm `rehber-*.html` dosyalarının haritada yer alması
- `rehberlik.html` içinde yalnızca 1 adet `.kart.yeni` bulunması ve sayaç uyumu
- `index.html` içinde `lp-statik` ile `girisEkrani()` rehber kart linklerinin birebir senkron (3 kart) olması
- Kırık `rehber-*.html` iç bağlantısı ve UTF-8 bozulması (mojibake) kontrolü

Hata çıkarsa tüm sorunları giderip betiği tekrar çalıştır.

## 7. Görsel Doğrulama (`/browser`)
- Yeni rehber sayfasını (`rehber-<slug>.html`), `rehberlik.html` ve `index.html` sayfalarını `browser` alt ajanı ile incele:
  - Masaüstü ve mobil genişliklerde
  - Açık ve koyu temada (`kocluk_tema`)
- Konsol hatası, yatay taşma (`overflow`), hizalama/yerleşim bozukluğu, kırık kart/rozet veya kontrast sorunu tespit edilirse düzelt ve yeniden doğrula.

## 8. Yayına Alma (Git) ve Türkçe Rapor
- Tüm teknik ve görsel kontroller hatasız geçtikten sonra **yalnızca** şu 4 dosyayı ekle ve yayına al (`.agents/` ve `AGENTS.md` dosyalarını ekleme):
  ```powershell
  git add "rehber-<slug>.html" rehberlik.html index.html sitemap.xml
  git commit -m "Mini Rehberlik: <kısa başlık>"
  git fetch origin
  git pull --rebase origin main
  git push origin main
  ```
- Son olarak Türkçe kısa rapor sun:
  - Oluşturulan dosya adı, başlık ve kısa özet
  - Güncellenen dosyalar
  - Teknik, uç durum ve görsel doğrulama sonuçları (varsa yakalanıp düzeltilen hatalar)
  - Canlı URL: `https://kocluktakip.com.tr/rehber-<slug>.html`
