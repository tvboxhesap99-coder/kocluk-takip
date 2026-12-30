---
name: ders-modulu-uret
description: >-
  Koçluk Takip için yeni etkileşimli ders, yazılıya hazırlık, çalışma kâğıdı veya
  oyun modülü üretirken prototip-onay, kalıcı kural uyumu ve görsel kanıt akışını
  yürütür.
---

# Koçluk Takip — Ders / Modül Üretim Oyun Kitabı (`ders-modulu-uret`)

## 1. Önce Tek Örnek (Prototip)
- Tüm seri/üniteyi tek seferde üretme; önce tasarım, etkileşim ve veri yapısını gösteren **1 adet örnek dosya** oluştur.
- Kod yazarken `site-saglik-denetimi.js` içindeki 6 kalıcı kurala baştan uy:
  - Tarihlerde UTC yerine `Europe/Istanbul` kullan (`KURAL-01`).
  - `localStorage` / `sessionStorage` çağrılarını mutlaka `try/catch` içine al (`KURAL-03`).
  - Koyu temada sabit koyu metin veya sabit açık arka plan kullanma; CSS değişkeni veya `light-dark(...)` kullan (`KURAL-06`).
  - Tüm `<img>` etiketlerine `width`/`height` ver; UTF-8 Türkçe karakterleri koru.

## 2. Uçtan Uca ve Görsel Doğrulama
- `site-saglik-denetimi.ps1 -OzTest` ile sözdizimi, kırık link ve kural kontrolünü geçir.
- Masaüstü, mobil ve açık/koyu tema ekran görüntülerini (sitede nereye yerleştirildiğiyle birlikte) kullanıcıya sun.

## 3. Onay Sonrası Tam Üretim
- Kullanıcı onay verdiğinde veya düzeltme istediğinde revizyonları tek seferde uygulayıp kalan modülleri aynı standartla üret.
