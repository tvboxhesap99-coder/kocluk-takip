---
name: bakim-temizligi
description: >-
  Obsidian AjanHafiza altındaki son site bakım raporlarını (Flash ve Pro) okur,
  gerçek açık bulguları kapatır ve tekrar etmesini önlemek için sağlık betiğine
  kalıcı regresyon kuralı ekler.
---

# Koçluk Takip — Bakım Temizliği ve Hata → Kalıcı Kural Akışı (`bakim-temizligi`)

## 1. Son Raporları ve Gerçek Kodu Karşılaştır
- `C:\Users\DELL\Documents\AjanHafiza\60-Bakim-Raporlari\` klasöründeki en güncel `*-bakim-pro.md` ve `*-bakim-flash.md` raporlarını oku.
- Her bulguyu güncel kaynak dosyada `read_file` ile doğrula; önceden kapanmış olanları ele, gerçekten açık olanları önceliklendir (Kritik → Orta → Düşük).

## 2. Toplu Düzeltme + Kalıcı Kurala Terfi
- Açık bulguları doğrudan dahili araçlarla (`edit_file`) topluca kapat.
- Tekrar etme riski taşıyan her yeni hata sınıfını `site-saglik-denetimi.js` içine yeni bir `KURAL-XX` olarak ekle ve `--oz-test` listesine sentetik yakalama testini yaz.
- `site-bakim-denetim/SKILL.md` kural listesini güncelle.

## 3. Kanıt ve Kayıt
- `site-saglik-denetimi.ps1 -OzTest` çalıştırarak `Kritik=0`, `Regresyon Kalkanı=0 ihlal` ve `Öz-Test` tam geçişini kanıtla.
- Yapılan düzeltmeleri ve yeni kuralları `C:\Users\DELL\Documents\AjanHafiza\40-Oturumlar\` altına kaydet.
