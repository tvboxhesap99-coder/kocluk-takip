# Koçluk Takip — Sabit Doğrulama Matrisi ("Kanıt Yoksa Yayın Yok")

Bu belge, `kocluk-takip` projesinde canlı yayına (`origin/main` → `kocluktakip.com.tr`) çıkmadan önce doğrulanması gereken **olmazsa olmaz teknik ve görsel kanıtları** tanımlar.

## 1. Otomatik Teknik Kalkan (Zorunlu)
Tek komutla çalıştırılır:
```powershell
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass -Force; & "c:\Users\DELL\Downloads\kitap\kocluk-takip\.agents\skills\site-bakim-denetim\scripts\site-saglik-denetimi.ps1" -OzTest; node "c:\Users\DELL\Downloads\kitap\kocluk-takip\.agents\scripts\tarayici-dogrula.js"
```
**Geçiş Kriterleri:**
- [ ] `Kritik = 0` ve `Orta = 0`
- [ ] `Kırık Yerel Link = 0`
- [ ] `CLS Eksik <img> = 0`
- [ ] `UTF-8 Mojibake = 0`
- [ ] `Regresyon Kalkanı = 0 ihlal` (`KURAL-01`..`KURAL-06`)
- [ ] `Öz-Test Sonucu = 6 / 6`
- [ ] `tarayici-dogrula.js`: 5 ana sayfa × 3 görünüm (`15/15` GEÇTİ, `0` yatay taşma, `0` konsol hatası)

## 2. Kritik Kullanıcı Akışları (Görsel + İşlevsel Kanıt)

| # | Sayfa / Akış | Masaüstü (`1280×800`) | Mobil (`390×844`) | Tema & Uç Durum |
| :--- | :--- | :--- | :--- | :--- |
| 1 | **Ana Sayfa (`index.html`)** | 7 ana menü öğesi tek satırda; `Etkileşimli Dersler` fareyle üzerine gelince 4 sınıfı açar; `Yazılıya Hazırlık` bağımsız öğedir; 0 yatay taşma | Hamburger menü ve akordeon cep açılır; `Yazılıya Hazırlık` bağımsız satırdır; 0 yatay taşma | Açık & koyu tema okunaklı; `0` konsol hatası |
| 2 | **Yazılıya Hazırlık (`turkce-7/01-turkce-7-takip-ve-gelisim.html`)** | HTTP 200 açılır; ders, prova ve kart sekmeleri çalışır | Taşma veya kesilen düğme yok | `kocluk_tema` uyumlu, `localStorage` kapalıyken çökmez |
| 3 | **Yayınlarımız (`yayinlar.html`)** | Kitaplık rafı, 3D önizleme ve büyütme penceresi düzgün | Yatay taşma yok | `stil.css?v=` sürümü `index.html` ile eşit |
| 4 | **Sonuçlar (`sonuclar.html`)** | Sayaç / sınıf kodu kutusu / cevap anahtarı düzgün | Mobil menü açılır ve `Escape` ile kapanır | Sürüm kontrolü `sessionStorage` kilitli |
| 5 | **Mini Rehberlik (`rehberlik.html`)** | Yalnızca 1 adet `.kart.yeni` rozeti; `index.html` ile senkron | Kartlar tek sütunda düzgün | JSON-LD geçerli, UTF-8 temiz |

## 3. Kesin Güvenlik Sınırları
- **Giriş / yetkilendirme / Firestore kuralları** değişiklikleri mutlaka insan onayından geçer.
- **Canlı yayın (`git push`)** hiçbir otomasyon tarafından gözetimsiz yapılmaz; önce kanıt (betik çıktısı + etkilenen ekranların görüntüsü) sunulur.
- Yeni bir hata sınıfı yakalandığında yalnızca düzeltilip bırakılmaz; `site-saglik-denetimi.js` içine **kalıcı kural** olarak eklenir.
