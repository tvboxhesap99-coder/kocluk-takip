# Koçluk Takip — Büyük Dosya Mimari Haritası (`poteto/how` Yaklaşımı)

Büyük dosyalarda değişiklik yapmadan önce hangi bölümün nerede olduğunu ve yan etki sınırlarını hızlıca görmek için başvuru haritasıdır.

---

## 1. `index.html` (~2.845 satır)
Tek sayfalık ana uygulama + herkese açık açılış (landing) sayfası.

| Satır Aralığı (Yaklaşık) | Bölüm / Sorumluluk | Kritik Bağımlılık & Dikkat Noktası |
| :--- | :--- | :--- |
| `1–40` | `<head>`, `surum`, SEO/JSON-LD, erken tema (`kocluk_tema`), `stil.css?v=` | `stil.css?v=` değiştiğinde `yayinlar.html` ve `oyun-alani.html` ile eşitlenmeli (`KURAL-04`). |
| `41–115` | Durağan ilk ekran (`.lp-statik`), üst menü, açılır `Etkileşimli Dersler` cebi | `girisEkrani()` (`~1575–1650`) içindeki dinamik açılış menüsü ve kartlarla birebir senkron olmalı. |
| `130–200` | Çekirdek yardımcılar (`esc`, `net`, `f1`, `trTarih`, `bugun`, `S` durumu) | `bugun` daima `Europe/Istanbul` kullanır (`KURAL-01`); `localStorage` daima `try/catch` içinde (`KURAL-03`). |
| `670–740` | `netTrendi()`, `soruAnalizi()`, `haftaBas`, `halka()`, grafik yardımcıları | SVG `<text>` renkleri daima `var(--ink)` / `var(--mute)` olmalı (`KURAL-06`). |
| `800–865` | `koclukPlan()` haftalık soru grafiği ve plan tablosu | Yüzde hesaplarında `x.c > 0` sıfıra bölme koruması şarttır. |
| `1250–1310` | `ciz()` ana yönlendirici ve `ResizeObserver` (`requestAnimationFrame` korumalı) | `!o && S.rol !== 'ogretmen'` kontrolü öğretmen ekranı sızıntısını engeller. |
| `1575–1660` | `girisEkrani()` dinamik açılış ekranı ve mobil menü | `.lp-statik` ile menü öğeleri, 4 sınıflı `Etkileşimli Dersler` cebi ve `Yazılıya Hazırlık` bağlantısı eşleşmeli. |
| `2130–2175` | Otomatik sürüm kontrolü (`sessionStorage` kilitli) ve `#lpSorForm` | `localStorage` erişimleri `try/catch` içinde olmalı. |
| `2310–2360` | Kazanım testi çözücü (`cozCiz`, `cozSonucCiz`, `cozBitir`) | `window.KT_Yanlis && KT_Yanlis.nedensiz(...)` şeklinde korumalı çağrılmalı (`KURAL-05`). |
| `2580–2620` | Günlük ziyaretçi ve huni sayaçları (`zGun`, `ziyaretSay`, `huniSay`) | Tarih daima `Europe/Istanbul`; `localStorage` daima `try/catch` içinde. |
| `2810–2844` | Başlatma (`KT_Bildirim`, `KT_Yanlis`, `KT_Kutuphane`, `KT_Sunular`, `KT_Etki`, `KT_Hata`) ve `fbYukle()` | Her modül `if (window.KT_*)` ile başlatılır (`KURAL-05`). |

---

## 2. `kutuphane.js` (~1.362 satır)
Soru bankası, kütüphane testleri ve 8. sınıf LGS çalışma modülleri.

| Satır Aralığı (Yaklaşık) | Bölüm / Sorumluluk | Kritik Bağımlılık & Dikkat Noktası |
| :--- | :--- | :--- |
| `1–95` | Durum (`K`), `bankYukle()`, `anahtarAl()` önbellek ve yeniden deneme | `anahtarAl()` `.catch()` içinde mutlaka `istenen.delete(t.id)` yapar (ağ kopması sonrası kilitlenmeyi önler). |
| `95–200` | Zengin metin biçimlendirme (`fmtZengin`: kesir, altı çizili, kök vb.) | Önce `C.esc()` çalışır, sonra yalnızca izinli biçimler açılır (XSS koruması). |
| `1015–1075` | `LGS8_MODULLER`, `sekizinciSinifMi(o)` ve `lgs8ModullerKart(o)` | 8. sınıf izolasyonu (`8`, `8A`, `8/A`, `8-C` → `true`; `80`, `7A` → `false`). |
| `1075–1362` | `sayfa(o)`, test çözücü, tuval çizimi ve dışa aktarım (`window.KT_Kutuphane`) | Kütüphane ve kazanım testi modal geçişlerinde `testKapat` geri çağrısı kullanılır. |

---

## 3. Diğer Çekirdek Modüller (Hızlı Referans)
- **`sunular.js`:** Sınıf bazlı etkileşimli ders sunuları ve `iframe` ↔ `postMessage` (`e.source === frame.contentWindow` doğrulamalı) ilerleme kaydı.
- **`yanlis.js`:** Aralıklı tekrar (3 gün, 1 hafta, 1 ay) yanlış defteri; `window.KT_Kutuphane` korumalı çağrılar.
- **`koc.js`:** Aylık koçluk raporu ve baskıya hazır A4 PDF (`zirveLogo(d, { oran: 1, hareket: false })` — `KURAL-02`).
- **`sonuclar.html`:** Haftalık deneme sonuçları, sınıf kodu ekranı, yıldız gösterisi ve `sessionStorage` kilitli sürüm kontrolü.
- **`stil.css`:** Açık/koyu tema renkleri (`light-dark(...)` + CSS değişkenleri — `KURAL-06`).
