# Koçluk Takip · çalışma kuralları

Bu depo kocluktakip.com.tr sitesidir. `main` dalına gönderilen her değişiklik birkaç dakika içinde yayına girer. Siteyi birden fazla yapay zekâ aracı güncelliyor (Gemini, Claude). Kullanıcıyla Türkçe konuş.

## Her işe başlarken

1. `git status` ve `git fetch origin` çalıştır.
2. Klasör temizse `git pull --ff-only origin main` ile son sürümü al.
3. Klasörde kaydedilmemiş değişiklik varsa `git diff --stat origin/main` çalıştır:
   - Çıktı boşsa dosyalar zaten günceldir. `git reset origin/main` ile yalnızca git kaydını eşitle.
   - Çıktı boş değilse dur ve kullanıcıya sor. Değişikliklerin üzerine yazma, silme.
4. Dosyayı düzenlemeden önce diskteki güncel hâlini yeniden oku. Önceki konuşmadan ya da bellekten kalan kopyayı kullanma.

## Düzenlerken

- Yalnızca gereken satırları değiştir. `index.html`, `stil.css` ve diğer dosyaları baştan yazma, eski bir kopyayla değiştirme.
- Birleştirme ya da `git stash pop` çakışma verirse bir tarafı toptan seçme. İki tarafın değişikliğini de koru; emin değilsen kullanıcıya sor.
- `index.html` içinde şunlar kalmalı: `hata.js` bağlantısı, `baglantiYok` ve `fbYukle` işlevleri. Firebase dosyaları `fb/` klasöründen yüklenir, `gstatic.com` adresine geri döndürme.
- Ana sayfanın üst kısmı `index.html` içinde iki yerde durur: durağan kopya ve `girisEkrani()` şablonu. Birini değiştirince ötekini de değiştir.
- `stil.css` değişince `index.html` içindeki `stil.css?v=` numarasını, her yayında `surum` etiketini yenile.
- Gerçek öğrenci bilgisi, şifre, gizli anahtar ve cevaplı soru dosyası (`kutuphane-7.json`) depoya girmez.

## Kilitli içerik

- Öğrenci panelindeki (vitrin dışı) testler, etkinlikler, PDF'ler ve sunular depoda şifreli `.enc` dosyası olarak durur. Aynı addaki `.html` yalnızca kısa bir açılış sayfasıdır; içerik oraya yazılmaz.
- Düzenlemek için: `python araclar/kilit.py ac`, `acik/` içindeki dosyayı değiştir, sonra `python araclar/kilit.py kilitle`. Anahtar `kilit-anahtari.txt` dosyasındadır.
- `acik/` klasörü, `kilit-anahtari.txt` ve kilitli konuların cevap anahtarı (`ca`) depoya girmez.

## Yayından önce

1. `python testler/calistir.py` çalıştır (kurulum: `pip install playwright` ve `playwright install chromium`). Hata varsa yayınlama. Kontrolü geçirmek için testi silme ya da gevşetme.
2. `git diff origin/main` çıktısını oku. Senin yapmadığın bir silme görünüyorsa eski kopyayla çalışıyorsundur; dur ve düzelt.
3. `git fetch origin` ile yeniden bak, sonra `git push origin main`. Gönderim reddedilirse son sürümü alıp birleştir ve kontrolü yeniden çalıştır. `--force` kullanma.
4. Yayından sonra GitHub'daki "Site kontrolü" sonucuna bak. Kırmızıysa kullanıcıya söyle ve düzelt.
