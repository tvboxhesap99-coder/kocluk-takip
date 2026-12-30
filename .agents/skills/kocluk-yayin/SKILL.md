---
name: kocluk-yayin
description: >-
  Koçluk Takip (kocluktakip.com.tr) için tek onaylı, sıfır unutulan adımlı canlı
  yayın oyun kitabı: sürüm eşitleme, otomatik sağlık kalkanı, görsel doğrulama ve
  git yayın akışı.
---

# Koçluk Takip — Canlı Yayın Oyun Kitabı (`kocluk-yayin`)

## 1. Yayın Öncesi Hazırlık
- Değişen CSS/JS dosyaları varsa `index.html` ve ortak sayfalar (`yayinlar.html`, `sonuclar.html` vb.) arasındaki `?v=` sürüm parametrelerini ve `<meta name="surum">` etiketini eşitle.
- Sabit doğrulama listesini kontrol et: `.agents/dogrulama-matrisi.md`.

## 2. Otomatik Sağlık, Regresyon Kalkanı ve Tarayıcı Doğrulaması
Aşağıdaki tek komutu çalıştır ve **Kritik=0, Orta=0, Regresyon Kalkanı=0 ihlal, Öz-Test=6/6** ile **15/15 tarayıcı kontrolü** sonucunu doğrula:
```powershell
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass -Force; & "c:\Users\DELL\Downloads\kitap\kocluk-takip\.agents\skills\site-bakim-denetim\scripts\site-saglik-denetimi.ps1" -OzTest; node "c:\Users\DELL\Downloads\kitap\kocluk-takip\.agents\scripts\tarayici-dogrula.js"
```

## 3. Görsel Kanıt ("Kanıt Yoksa Yayın Yok")
- Görsel veya yerleşim değişikliği varsa etkilenen sayfayı tarayıcıda masaüstü (`1280×800`), mobil (`390×844`) ve açık/koyu temada doğrulayıp ekran görüntülerini kullanıcıya göster.

## 4. Yayın ve Hafıza Kaydı
- Kullanıcı onayından sonra `git pull --rebase` (gerekirse) → `git add` → `git commit` → `git push origin main` adımlarını tek toplu komutla tamamla.
- `C:\Users\DELL\Documents\AjanHafiza\40-Oturumlar\` altına tarihli oturum kaydını ekle.
