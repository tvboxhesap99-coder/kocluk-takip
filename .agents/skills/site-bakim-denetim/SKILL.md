---
name: site-bakim-denetim
description: >-
  Koçluk Takip (kocluktakip.com.tr) web sitesi için tamamen salt-okunur teknik
  sağlık, performans, bütünlük ve uç durum denetimi yapar; kaynak kodlara hiç
  dokunmadan Obsidian hafıza kasasına tarihli bakım raporu yazar.
---

# Koçluk Takip — Salt-Okunur Site Bakım ve Çapraz Denetim Akışı

Bu skill yalnızca `c:\Users\DELL\Downloads\kitap\kocluk-takip` projesinin
periyodik bakım denetimi için kullanılır.

## Kesin Kurallar
1. **%100 Salt-Okunur:** `c:\Users\DELL\Downloads\kitap\kocluk-takip` içindeki
   hiçbir kaynak dosyayı (HTML, CSS, JS, XML, JSON, görsel vb.) değiştirme,
   silme veya yeni dosya ekleme. `git commit` veya `git push` çalıştırma.
2. **Bağımsız Kör Denetim:** Bu denetim iki farklı ajan (`flash` ve `pro`)
   tarafından aynı gün bağımsız olarak yürütülür. Kendi raporunu yazmadan önce
   `C:\Users\DELL\Documents\AjanHafiza\60-Bakim-Raporlari\` klasöründeki diğer
   ajanın aynı güne ait raporunu **ASLA okuma**.
3. **Dil:** Tüm rapor, başlıklar ve özetler kesinlikle **Türkçe** yazılır.

## 1. Otomatik Sağlık, Regresyon Kalkanı ve Tarayıcı Doğrulamasını Çalıştır
Aşağıdaki salt-okunur toplu komutu tek seferde çalıştır ve tüm çıktıyı incele:

```powershell
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass -Force; & "c:\Users\DELL\Downloads\kitap\kocluk-takip\.agents\skills\site-bakim-denetim\scripts\site-saglik-denetimi.ps1" -OzTest; node "c:\Users\DELL\Downloads\kitap\kocluk-takip\.agents\scripts\tarayici-dogrula.js"
```

Bu toplu çalıştırma şunları otomatik ölçer:
- Proje dosya sayısı, toplam boyut (MB), en büyük 10 dosya ve 250 KB üzeri sıkıştırılmamış `.jpg`/`.png` adayları
- Tüm `.js` dosyaları ile tüm `.html` dosyalarındaki satır içi `<script>` bloklarının sözdizimi ve `<script type="importmap">` JSON kontrolü
- 5 ana sayfanın (`index.html`, `turkce-7/01-turkce-7-takip-ve-gelisim.html`, `yayinlar.html`, `sonuclar.html`, `rehberlik.html`) masaüstü açık, masaüstü koyu ve mobil açık görünümlerinde (`15` kontrol) yatay taşma ve konsol hatası taraması (`tarayici-dogrula.js`)
- Tüm JSON-LD (`application/ld+json`) bloklarının geçerliliği
- `sitemap.xml` XML geçerliliği ve tüm `rehber-*.html` dosyalarının haritada yer alması
- Kırık yerel `src` / `href` dosya bağlantıları
- `<img>` etiketlerinde eksik `width` / `height` (CLS düzen kayması riski)
- UTF-8 kodlama / mojibake (bozuk Türkçe karakter) taraması
- `rehberlik.html` tek `.kart.yeni` kontrolü ve `index.html` `lp-statik` ↔ `girisEkrani()` rehber kart senkronu
- **7 Kalıcı Regresyon Kuralı (Hata → Kalıcı Kural Kalkanı):**
  - `KURAL-01`: Doğrudan UTC bugünün tarihini alma yasağı (`Europe/Istanbul` zorunlu)
  - `KURAL-02`: Geçersiz `zirveLogo({ sabit: true })` parametresi yasağı (`hareket: false` zorunlu)
  - `KURAL-03`: `try/catch` dışında korumasız `localStorage` / `sessionStorage` erişimi kontrolü
  - `KURAL-04`: Sayfalar arası yerel JS/CSS önbellek sürümü (`?v=...`) tutarlılık kontrolü
  - `KURAL-05`: `window.KT_*` kontrolü olmadan global modül çağrısı tespiti
  - `KURAL-06`: Koyu temada kaybolan sabit koyu SVG `<text>` rengi ve sabit açık kart arka planı kontrolü
  - `KURAL-07`: İstemci kaynak kodunda düz metin `OGRETMEN_ONAY_KODU` tanımı yasağı
- `git status` (yerelde gönderilmemiş değişiklik kontrolü)

## 2. Bağımsız Derin İnceleme (Ajan Gözü)
Betik çıktısına ek olarak, doğrudan proje dosyalarını (`index.html`, `kutuphane.js`,
`sw.js`, `stil.css`, `rehberlik.html`, `turkce-8/*.html` vb.) hedefli biçimde
okuyarak şu açılardan bağımsız bulgu ara:
- **Uç Durumlar & Hata Dayanıklılığı:** Boş/bozuk `localStorage` verisi, `null`/`undefined` erişim riski, kademe izolasyonu (ör. 7. sınıf ↔ 8. sınıf ayrımı), mobil/masaüstü taşma riski.
- **Performans & Ölü Kod:** Gereksiz yük, yinelenen fonksiyon veya artık kullanılmayan varlık/stil adayları, önbellek sürüm (`?v=...`) tutarlılığı.
- **SEO & Erişilebilirlik:** Eksik `alt` metni, başlık hiyerarşisi, canonical/meta tutarlılığı, açık/koyu tema kontrast riskleri.

## 3. Tarihli Bakım Raporunu Yaz
Raporu yalnızca aşağıdaki yola UTF-8 Markdown olarak kaydet (`<ajan>` parametresi
promptta verilir: `flash` veya `pro`; `<tarih>` bugünün `YYYY-MM-DD` tarihidir):

`C:\Users\DELL\Documents\AjanHafiza\60-Bakim-Raporlari\<tarih>-bakim-<ajan>.md`

Rapor mutlaka aşağıdaki standart şablonu kullanmalıdır (iki ajanın raporunu yan yana
karşılaştırabilmek için):

```markdown
---
tarih: YYYY-MM-DD
tip: bakim-raporu
ajan: <flash|pro>
durum: aktif
etiketler: [kocluk-takip, bakim, denetim, <flash|pro>]
---

# Koçluk Takip Site Bakım Raporu — YYYY-MM-DD (<Flash|Pro>)

## 1. Genel Sağlık Özeti
- **Genel Durum:** Sağlıklı / Dikkat Gerekli / Kritik Sorun Var
- **Bulgu Dağılımı:** Kritik: X | Orta: Y | Düşük/Bilgi: Z
- **Proje Boyutu:** X,XX MB (Y dosya)

## 2. Otomatik Sağlık Betiği Sonuçları
(Betikten gelen sayısal sonuçları kısa madde listesi veya tablo halinde özetle.)

## 3. Bağımsız Derin İnceleme Bulguları
Her bulgu için dosya adı, önem derecesi (Kritik / Orta / Düşük) ve kısa teknik açıklama yaz.

## 4. Öncelikli Aksiyon Önerileri (En Fazla 5 Madde)
Kullanıcının onayına sunulacak somut, kısa ve öncelik sırasına dizilmiş öneriler.
```

Raporu kaydettikten sonra sohbet çıktısında da 5-8 satırlık kısa bir Türkçe özet ver.
