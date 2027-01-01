// Koçluk Takip · 5, 6, 7 ve 8. Sınıf Türkçe 70 Etkileşimli Ders Sunusu & Öğrenci İlerleme Takibi
// Sunular içindeki kt-ders / kt-ders-bas postMessage protokolüyle her öğrencinin
// kaldığı slayt, soru cevapları ve etkinlik hata sayıları Firestore'a (sunuIlerleme) kaydedilir.
(function () {
  let C = null;
  let sinifSec = null; // 5, 6, 7 veya 8 (ilk açılışta öğrencinin sınıfına göre otomatik belirlenir)
  let sonOgrId = null;
  let filtre = 'tumu';
  let turSec = 'sunular'; // 'sunular' | 'cevrimici' | 'pdf-etkinlik' | 'pdf-test' | 'interaktif-test'
  let acik = null; // { sunu, ogrenciId, saltOkunur, veri, zamanlayici, kirli }

  const TURLER = [
    { id: 'sunular', ad: '📽️ Ders Sunuları' },
    { id: 'cevrimici', ad: '🧩 Çevrim İçi Etkinlikler' },
    { id: 'pdf-etkinlik', ad: '📄 PDF Etkinlikler' },
    { id: 'pdf-test', ad: '📝 PDF Testler' },
    { id: 'interaktif-test', ad: '✅ İnteraktif Testler' }
  ];

  const SLUG_MAP = {
    '5-noktalama': 'noktalama-isaretleri', '5-yazim': 'yazim-kurallari', '5-metinde-anlam': 'metinde-anlam', '5-soz-sanatlari': 'soz-sanatlari',
    '5-sozcukte-anlam': 'sozcukte-anlam', '5-sozcukler-arasi': 'sozcukler-arasi-anlam-iliskileri', '5-soz-gruplari': 'soz-gruplari',
    '5-cumlede-anlam': 'cumlede-anlam', '5-gecis-baglanti': 'gecis-ve-baglanti-ifadeleri', '5-metin-yapisi': 'metin-yapisi',
    '5-isimler': 'isimler', '5-sifatlar': 'ismi-niteleyen-ve-belirten-sozcukler', '5-zamirler': 'ismin-yerini-tutan-sozcukler',
    '5-islev-temelli': 'islev-temelli-dil-yapilari', '5-sozel-mantik': 'sozel-mantik-ve-muhakeme', '5-gorsel-okuma': 'gorsel-okuma-grafik-ve-tablo',
    '6-noktalama': 'noktalama-isaretleri', '6-yazim': 'yazim-kurallari', '6-ses-olaylari': 'ses-olaylari', '6-soz-sanatlari': 'soz-sanatlari',
    '6-sozcukte-anlam': 'sozcukte-anlam', '6-sozcukler-arasi': 'sozcukler-arasi-anlam-iliskileri', '6-soz-gruplari': 'soz-gruplari',
    '6-cumlede-anlam': 'cumlede-anlam', '6-gecis-baglanti': 'gecis-ve-baglanti-ifadeleri', '6-metinde-anlam': 'metinde-anlam',
    '6-metin-yapisi': 'metin-yapisi', '6-ek-kok': 'ek-ve-kok-bilgisi', '6-ozne-yuklem': 'ozne-yuklem-uyumu',
    '6-islev-temelli': 'islev-temelli-dil-yapilari', '6-sozel-mantik': 'sozel-mantik-ve-muhakeme', '6-gorsel-okuma': 'gorsel-okuma-grafik-ve-tablo',
    'noktalama': 'noktalama-isaretleri', 'yazim': 'yazim-kurallari', 'metinde-anlam': 'metinde-anlam', 'soz-sanatlari': 'soz-sanatlari',
    'sozcukte-anlam': 'sozcukte-anlam', 'sozcukler-arasi': 'sozcukler-arasi-anlam-iliskileri', 'soz-gruplari': 'soz-gruplari',
    'ikilemeler': 'ikilemeler', 'cumlede-anlam': 'cumlede-anlam', 'gecis-baglanti': 'gecis-ve-baglanti-ifadeleri',
    'dusunceyi-gelistirme': 'dusunceyi-gelistirme-yollari', 'ikna-teknikleri': 'ikna-teknikleri', 'metin-turleri': 'metin-turleri',
    'metin-yapilari': 'metin-yapilari', 'siir-bilgisi': 'siir-bilgisi', 'isim-cekim': 'isim-cekim-ekleri', 'fiil-cekim': 'fiil-cekim-ekleri',
    'zarflar': 'zarflar', 'islev-temelli': 'islev-temelli-dil-yapilari', 'sozel-mantik': 'sozel-mantik-ve-muhakeme', 'tablo-grafik': 'tablo-grafik-ve-gorsel-okuma',
    '8-fiilimsiler': 'fiilimsiler', '8-cumlenin-ogeleri': 'cumlenin-ogeleri', '8-noktalama': 'noktalama-isaretleri', '8-yazim': 'yazim-kurallari',
    '8-fiilde-cati': 'fiilde-cati', '8-cumlede-vurgu': 'cumlede-vurgu', '8-anlatim-bozukluklari': 'yapisal-anlatim-bozukluklari',
    '8-sozcukte-anlam': 'sozcukte-anlam', '8-sozcukler-arasi': 'sozcukler-arasi-anlam-iliskileri', '8-deyim-atasozu': 'deyimler-atasozleri-ve-ozdeyisler',
    '8-cumlede-anlam': 'cumlede-anlam', '8-gecis-baglanti': 'gecis-ve-baglanti-ifadeleri', '8-parcada-anlam': 'parcada-anlam',
    '8-metin-turleri': 'metin-turleri', '8-soz-sanatlari': 'soz-sanatlari', '8-sozel-mantik': 'sozel-mantik-ve-muhakeme', '8-tablo-grafik': 'tablo-grafik-ve-gorsel-okuma'
  };

  const EKSTRA_KONULAR = [
    { id: '7-anlamca-celisen', slug: 'anlamca-celisen-sozcukler', sinif: 7, ad: 'Anlamca Çelişen Sözcükler', kat: 'Dil Bilgisi', ozet: 'Kesinlik ile olasılık/yaklaşıklık bildiren sözcüklerin aynı cümlede çelişmesi (2026–2027 TYMM).' },
    { id: '8-cumle-turleri', slug: 'cumle-turleri', sinif: 8, ad: 'Cümle Türleri', kat: 'Dil Bilgisi', ozet: 'Yüklemin türüne, ögelerin dizilişine, anlamına ve yapısına göre cümleler.' },
    { id: '8-anlamsal-bozukluk', slug: 'anlamsal-anlatim-bozukluklari', sinif: 8, ad: 'Anlamsal Anlatım Bozuklukları', kat: 'Dil Bilgisi', ozet: 'Gereksiz, çelişen, yanlış anlamda ve yanlış yerde kullanılan sözcükler.' }
  ];

  const SINIFLAR = [
    { id: 5, ad: '5. Sınıf', baslik: '5. Sınıf Türkçe · Etkileşimli Ders Sunuları', ozet: '523 Slayt · 393 Soru · 118 Etkinlik' },
    { id: 6, ad: '6. Sınıf', baslik: '6. Sınıf Türkçe · Etkileşimli Ders Sunuları', ozet: '618 Slayt · 460 Soru · 124 Etkinlik' },
    { id: 7, ad: '7. Sınıf', baslik: '7. Sınıf Türkçe · Etkileşimli Ders Sunuları', ozet: '1.500+ Slayt · 1.280+ Soru · 240+ Etkinlik' },
    { id: 8, ad: '8. Sınıf (LGS)', baslik: '8. Sınıf LGS Türkçe · Etkileşimli Ders Sunuları', ozet: '800 Slayt · 599 Soru · 144 Etkinlik' }
  ];

  const KATEGORI_LIST = [
    'Yazım & Noktalama',
    'Anlam Bilgisi',
    'Metin & Şiir',
    'Dil Bilgisi',
    'Mantık & Görsel'
  ];

  const SUNULAR = [
    // ================= 5. SINIF (16 SUNU) =================
    { id: '5-noktalama', sinif: 5, ad: 'Noktalama İşaretleri', kat: 'Yazım & Noktalama', dosya: 'turkce-5/sunular/Noktalama_Isaretleri_Sunusu.html', slayt: 38, soru: 34, etkinlik: 10, acik: true, ozet: 'Nokta, virgül, soru, ünlem, üç nokta, iki nokta, kesme, uzun ve kısa çizgi kuralları ve etkinlikleri.' },
    { id: '5-yazim', sinif: 5, ad: 'Yazım Kuralları', kat: 'Yazım & Noktalama', dosya: 'turkce-5/sunular/Yazim_Kurallari_Sunusu.html', slayt: 36, soru: 19, etkinlik: 6, acik: true, ozet: 'Büyük harflerin, özel adların, tarihlerin, yönlerin ve sayıların güncel TDK yazım kuralları.' },
    { id: '5-metinde-anlam', sinif: 5, ad: 'Metinde Anlam', kat: 'Metin & Şiir', dosya: 'turkce-5/sunular/Metinde_Anlam_Sunusu.html', slayt: 64, soru: 37, etkinlik: 8, acik: true, ozet: 'Konu, başlık, ana fikir, yardımcı fikir, paragraf yapısı, hikâye unsurları ve metin yorumlama.' },
    { id: '5-soz-sanatlari', sinif: 5, ad: 'Söz Sanatları', kat: 'Metin & Şiir', dosya: 'turkce-5/sunular/Soz_Sanatlari_Sunusu.html', slayt: 21, soru: 20, etkinlik: 5, acik: true, ozet: 'Benzetme, kişileştirme ve konuşturma (intak) sanatları; ayırt edici örnekler ve etkinlikler.' },
    { id: '5-sozcukte-anlam', sinif: 5, ad: 'Sözcükte Anlam', kat: 'Anlam Bilgisi', dosya: 'turkce-5/sunular/Sozcukte_Anlam_Sunusu.html', slayt: 42, soru: 33, etkinlik: 14, acik: false, ozet: 'Gerçek, mecaz, yan ve terim anlam; çok anlamlılık, ikileme, pekiştirme ve Türkçesi varken.' },
    { id: '5-sozcukler-arasi', sinif: 5, ad: 'Sözcükler Arası Anlam İlişkileri', kat: 'Anlam Bilgisi', dosya: 'turkce-5/sunular/Sozcukler_Arasi_Anlam_Iliskileri_Sunusu.html', slayt: 27, soru: 25, etkinlik: 7, acik: false, ozet: 'Eş anlam, zıt anlam, eş sesli (sesteş) ve yakın anlamlı sözcükler; ayırt edici örnekler.' },
    { id: '5-soz-gruplari', sinif: 5, ad: 'Söz Grupları', kat: 'Anlam Bilgisi', dosya: 'turkce-5/sunular/Soz_Gruplari_Sunusu.html', slayt: 30, soru: 18, etkinlik: 7, acik: false, ozet: 'Deyimler, atasözleri ve özdeyişlerin özellikleri, gerçek-mecaz anlamları ve eşleştirme etkinlikleri.' },
    { id: '5-cumlede-anlam', sinif: 5, ad: 'Cümlede Anlam', kat: 'Anlam Bilgisi', dosya: 'turkce-5/sunular/Cumlede_Anlam_Sunusu.html', slayt: 45, soru: 38, etkinlik: 10, acik: false, ozet: 'Öznel-nesnel, neden-sonuç, amaç-sonuç, koşul, karşılaştırma, cümle oluşturma ve birleştirme.' },
    { id: '5-gecis-baglanti', sinif: 5, ad: 'Geçiş ve Bağlantı İfadeleri', kat: 'Anlam Bilgisi', dosya: 'turkce-5/sunular/Gecis_ve_Baglanti_Ifadeleri_Sunusu.html', slayt: 22, soru: 13, etkinlik: 6, acik: false, ozet: 'Ekleme, zıtlık, sonuç, örnekleme ve özetleme bildiren geçiş ve bağlantı ifadeleri.' },
    { id: '5-metin-yapisi', sinif: 5, ad: 'Metin Yapısı', kat: 'Metin & Şiir', dosya: 'turkce-5/sunular/Metin_Yapisi_Sunusu.html', slayt: 21, soru: 13, etkinlik: 4, acik: false, ozet: 'Bilgilendirici metin, öyküleyici metin (serim-düğüm-çözüm) ve şiir metin çeşitleri.' },
    { id: '5-isimler', sinif: 5, ad: 'İsimler', kat: 'Dil Bilgisi', dosya: 'turkce-5/sunular/Isimler_Sunusu.html', slayt: 37, soru: 33, etkinlik: 10, acik: false, ozet: 'İsim-fiil ayrımı, özel-cins, tekil-çoğul-topluluk ve somut-soyut isimler.' },
    { id: '5-sifatlar', sinif: 5, ad: 'İsmi Niteleyen ve Belirten Sözcükler', kat: 'Dil Bilgisi', dosya: 'turkce-5/sunular/Ismi_Niteleyen_ve_Belirten_Sozcukler_Sunusu.html', slayt: 36, soru: 35, etkinlik: 10, acik: false, ozet: 'Niteleme sıfatları ve işaret, sayı, belgisiz, soru yoluyla ismi belirten sözcükler.' },
    { id: '5-zamirler', sinif: 5, ad: 'İsmin Yerini Tutan Sözcükler', kat: 'Dil Bilgisi', dosya: 'turkce-5/sunular/Ismin_Yerini_Tutan_Sozcukler_Sunusu.html', slayt: 29, soru: 29, etkinlik: 9, acik: false, ozet: 'Kişi, işaret, belgisiz ve soru yoluyla ismin yerini tutan sözcükler ve ayrımları.' },
    { id: '5-islev-temelli', sinif: 5, ad: 'İşlev Temelli Dil Yapıları', kat: 'Dil Bilgisi', dosya: 'turkce-5/sunular/Islev_Temelli_Dil_Yapilari_Sunusu.html', slayt: 18, soru: 15, etkinlik: 4, acik: false, ozet: 'Karşılaştırma, benzerlik, amaç ve neden işlevi kuran dil yapılarının cümledeki görevleri.' },
    { id: '5-sozel-mantik', sinif: 5, ad: 'Sözel Mantık ve Muhakeme', kat: 'Mantık & Görsel', dosya: 'turkce-5/sunular/Sozel_Mantik_ve_Muhakeme_Sunusu.html', slayt: 32, soru: 20, etkinlik: 5, acik: false, ozet: 'Kesin-olası bilgi ayrımı, tablo kurma, sıralama ve yer-yön mantık stratejileri.' },
    { id: '5-gorsel-okuma', sinif: 5, ad: 'Görsel Okuma, Grafik ve Tablo Yorumlama', kat: 'Mantık & Görsel', dosya: 'turkce-5/sunular/Gorsel_Okuma_Grafik_ve_Tablo_Yorumlama_Sunusu.html', slayt: 25, soru: 11, etkinlik: 3, acik: false, ozet: 'Fotoğraf, afiş, tablo, sütun-çizgi-daire grafikleri ve kroki yorumlama etkinlikleri.' },

    // ================= 6. SINIF (15 SUNU) =================
    { id: '6-noktalama', sinif: 6, ad: 'Noktalama İşaretleri', kat: 'Yazım & Noktalama', dosya: 'turkce-6/sunular/6_Sinif_Noktalama_Isaretleri_Sunusu.html', slayt: 83, soru: 37, etkinlik: 11, acik: true, ozet: '14 noktalama işareti, güncel TDK kuralları, karıştırılan noktalar ve dokunmatik etkinlikler.' },
    { id: '6-yazim', sinif: 6, ad: 'Yazım Kuralları', kat: 'Yazım & Noktalama', dosya: 'turkce-6/sunular/6_Sinif_Yazim_Kurallari_Sunusu.html', slayt: 56, soru: 35, etkinlik: 10, acik: true, ozet: 'Büyük harfler, sayıların, kısaltmaların ve de/ki/mi eklerinin güncel TDK yazımı.' },
    { id: '6-ses-olaylari', sinif: 6, ad: 'Ses Olayları', kat: 'Dil Bilgisi', dosya: 'turkce-6/sunular/6_Sinif_Ses_Olaylari_Sunusu.html', slayt: 42, soru: 37, etkinlik: 12, acik: true, ozet: 'Ünlü düşmesi, daralması, türemesi; ünsüz yumuşaması, benzeşmesi, türemesi ve yardımcı sesler.' },
    { id: '6-soz-sanatlari', sinif: 6, ad: 'Söz Sanatları', kat: 'Metin & Şiir', dosya: 'turkce-6/sunular/6_Sinif_Soz_Sanatlari_Sunusu.html', slayt: 29, soru: 27, etkinlik: 7, acik: true, ozet: 'Benzetme, karşıtlık, kişileştirme, konuşturma ve abartma sanatları; ayırt edici örnekler.' },
    { id: '6-sozcukte-anlam', sinif: 6, ad: 'Sözcükte Anlam', kat: 'Anlam Bilgisi', dosya: 'turkce-6/sunular/6_Sinif_Sozcukte_Anlam_Sunusu.html', slayt: 52, soru: 50, etkinlik: 16, acik: false, ozet: 'Gerçek, mecaz, yan, terim anlam; somut-soyut, çok anlamlılık, ikilemeler, pekiştirme ve yansıma.' },
    { id: '6-sozcukler-arasi', sinif: 6, ad: 'Sözcükler Arası Anlam İlişkileri', kat: 'Anlam Bilgisi', dosya: 'turkce-6/sunular/6_Sinif_Sozcukler_Arasi_Anlam_Iliskileri_Sunusu.html', slayt: 27, soru: 26, etkinlik: 6, acik: false, ozet: 'Eş anlamlı, zıt anlamlı, eş sesli ve yakın anlamlı sözcükler; ayırt edici testler.' },
    { id: '6-soz-gruplari', sinif: 6, ad: 'Söz Grupları', kat: 'Anlam Bilgisi', dosya: 'turkce-6/sunular/6_Sinif_Soz_Gruplari_Sunusu.html', slayt: 34, soru: 20, etkinlik: 7, acik: false, ozet: 'Söz gruplarında anlam, kalıp sözler, deyimler, atasözleri ve özdeyişler.' },
    { id: '6-cumlede-anlam', sinif: 6, ad: 'Cümlede Anlam', kat: 'Anlam Bilgisi', dosya: 'turkce-6/sunular/6_Sinif_Cumlede_Anlam_Sunusu.html', slayt: 58, soru: 59, etkinlik: 12, acik: false, ozet: 'Öznel-nesnel, sebep-amaç-koşul, karşılaştırma, örtük anlam, kesin yargı, gerçek-hayal ve duygular.' },
    { id: '6-gecis-baglanti', sinif: 6, ad: 'Geçiş ve Bağlantı İfadeleri', kat: 'Anlam Bilgisi', dosya: 'turkce-6/sunular/6_Sinif_Gecis_ve_Baglanti_Ifadeleri_Sunusu.html', slayt: 30, soru: 27, etkinlik: 9, acik: false, ozet: 'Seçenek, ekleme, zıtlık, sonuç, örnekleme, özetleme ve vurgulama bildiren bağlantı sözleri.' },
    { id: '6-metinde-anlam', sinif: 6, ad: 'Metinde Anlam', kat: 'Metin & Şiir', dosya: 'turkce-6/sunular/6_Sinif_Metinde_Anlam_Sunusu.html', slayt: 64, soru: 40, etkinlik: 8, acik: false, ozet: 'Konu, başlık, ana fikir, yardımcı fikir, yüzey/derin anlam, paragraf yapısı ve hikâye unsurları.' },
    { id: '6-metin-yapisi', sinif: 6, ad: 'Metin Yapısı', kat: 'Metin & Şiir', dosya: 'turkce-6/sunular/6_Sinif_Metin_Yapisi_Sunusu.html', slayt: 24, soru: 18, etkinlik: 5, acik: false, ozet: 'Bilgilendirici metin, öyküleyici metin (serim-düğüm-çözüm) ve şiirde hece/ahenk.' },
    { id: '6-ek-kok', sinif: 6, ad: 'Ek ve Kök Bilgisi', kat: 'Dil Bilgisi', dosya: 'turkce-6/sunular/6_Sinif_Ek_ve_Kok_Bilgisi_Sunusu.html', slayt: 28, soru: 19, etkinlik: 6, acik: false, ozet: 'İsim ve fiil kökü, yapım ekleri ve isme/fiile gelen çekim eklerinin işlevleri.' },
    { id: '6-islev-temelli', sinif: 6, ad: 'İşlev Temelli Dil Yapıları', kat: 'Dil Bilgisi', dosya: 'turkce-6/sunular/6_Sinif_Islev_Temelli_Dil_Yapilari_Sunusu.html', slayt: 31, soru: 34, etkinlik: 8, acik: false, ozet: 'Sebep, amaç, şart, zıtlık, olumsuzluk, karşılaştırma ve benzerlik bildiren dil yapıları.' },
    { id: '6-sozel-mantik', sinif: 6, ad: 'Sözel Mantık ve Muhakeme', kat: 'Mantık & Görsel', dosya: 'turkce-6/sunular/6_Sinif_Sozel_Mantik_ve_Muhakeme_Sunusu.html', slayt: 34, soru: 19, etkinlik: 4, acik: false, ozet: 'Tablo kurma, sıralama, yer-yön bulma ve şifreleme stratejileriyle adım adım mantık soruları.' },
    { id: '6-gorsel-okuma', sinif: 6, ad: 'Görsel Okuma, Grafik ve Tablo', kat: 'Mantık & Görsel', dosya: 'turkce-6/sunular/6_Sinif_Gorsel_Okuma_Grafik_ve_Tablo_Yorumlama_Sunusu.html', slayt: 26, soru: 12, etkinlik: 3, acik: false, ozet: 'Görsel okuma, sütun-çizgi-pasta grafikleri, kroki ve tablo yorumlama etkinlikleri.' },

    // ================= 7. SINIF (22 SUNU — MEVCUT ID'LER KORUNDU) =================
    { id: 'noktalama', sinif: 7, ad: 'Noktalama İşaretleri', kat: 'Yazım & Noktalama', dosya: 'turkce-7/sunular/Noktalama_Isaretleri_Sunusu.html', slayt: 159, soru: 137, etkinlik: 35, acik: true, ozet: '14 noktalama işareti, karıştırılan kurallar, örnek metinler ve 35 etkileşimli etkinlik.' },
    { id: 'yazim', sinif: 7, ad: 'Yazım Kuralları', kat: 'Yazım & Noktalama', dosya: 'turkce-7/sunular/Yazim_Kurallari_Sunusu.html', slayt: 114, soru: 92, etkinlik: 19, acik: true, ozet: 'Büyük harfler, sayıların, kısaltmaların, de/ki/mi ve birleşik sözcüklerin güncel TDK yazımı.' },
    { id: 'metinde-anlam', sinif: 7, ad: 'Metinde Anlam', kat: 'Metin & Şiir', dosya: 'turkce-7/sunular/Metinde_Anlam_Sunusu.html', slayt: 110, soru: 76, etkinlik: 5, acik: true, ozet: 'Konu, başlık, ana fikir, yardımcı fikir, paragraf yapısı, akışı bozan cümle ve derin anlam.' },
    { id: 'soz-sanatlari', sinif: 7, ad: 'Söz Sanatları', kat: 'Metin & Şiir', dosya: 'turkce-7/sunular/Soz_Sanatlari_Sunusu.html', slayt: 63, soru: 61, etkinlik: 7, acik: true, ozet: 'Benzetme, kişileştirme, konuşturma, karşıtlık ve abartma sanatları; ayırt edici örnekler.' },
    { id: 'sozcukte-anlam', sinif: 7, ad: 'Sözcükte Anlam', kat: 'Anlam Bilgisi', dosya: 'turkce-7/sunular/Sozcukte_Anlam_Sunusu.html', slayt: 67, soru: 54, etkinlik: 12, acik: false, ozet: 'Gerçek, yan, mecaz, terim anlam; somut-soyut ve nicel-nitel anlam ayrımları.' },
    { id: 'sozcukler-arasi', sinif: 7, ad: 'Sözcükler Arası Anlam İlişkileri', kat: 'Anlam Bilgisi', dosya: 'turkce-7/sunular/Sozcukler_Arasi_Anlam_Iliskileri_Sunusu.html', slayt: 46, soru: 38, etkinlik: 8, acik: false, ozet: 'Eş anlam, yakın anlam, zıt anlam, eş sesli sözcükler ve genel-özel anlam ilişkileri.' },
    { id: 'soz-gruplari', sinif: 7, ad: 'Söz Grupları', kat: 'Anlam Bilgisi', dosya: 'turkce-7/sunular/Soz_Gruplari_Sunusu.html', slayt: 69, soru: 58, etkinlik: 12, acik: false, ozet: 'Kalıp sözler, nezaket ifadeleri, deyimler, atasözleri ve özdeyişler.' },
    { id: 'ikilemeler', sinif: 7, ad: 'İkilemeler', kat: 'Anlam Bilgisi', dosya: 'turkce-7/sunular/Ikilemeler_Sunusu.html', slayt: 38, soru: 41, etkinlik: 9, acik: false, ozet: 'İkilemelerin oluşum yolları, cümleye kattığı anlamlar ve yazım/noktalama kuralları.' },
    { id: 'cumlede-anlam', sinif: 7, ad: 'Cümlede Anlam', kat: 'Anlam Bilgisi', dosya: 'turkce-7/sunular/Cumlede_Anlam_Sunusu.html', slayt: 108, soru: 98, etkinlik: 14, acik: false, ozet: 'Öznel-nesnel, neden-sonuç, amaç-sonuç, koşul, karşılaştırma ve cümlede duygu.' },
    { id: 'gecis-baglanti', sinif: 7, ad: 'Geçiş ve Bağlantı İfadeleri', kat: 'Anlam Bilgisi', dosya: 'turkce-7/sunular/Gecis_ve_Baglanti_Ifadeleri_Sunusu.html', slayt: 59, soru: 54, etkinlik: 6, acik: false, ozet: 'Düşüncenin yönünü değiştiren, destekleyen, özetleyen ve sıralayan ifadeler.' },
    { id: 'dusunceyi-gelistirme', sinif: 7, ad: 'Düşünceyi Geliştirme Yolları', kat: 'Metin & Şiir', dosya: 'turkce-7/sunular/Dusunceyi_Gelistirme_Yollari_Sunusu.html', slayt: 54, soru: 52, etkinlik: 8, acik: false, ozet: 'Tanımlama, karşılaştırma, örneklendirme, tanık gösterme, sayısal veri ve benzetme.' },
    { id: 'ikna-teknikleri', sinif: 7, ad: 'İkna Teknikleri', kat: 'Metin & Şiir', dosya: 'turkce-7/sunular/Ikna_Teknikleri_Sunusu.html', slayt: 51, soru: 48, etkinlik: 17, acik: false, ozet: 'Toplumsal kanıt, otorite, kıtlık, karşılıkta bulunma ve etkileşimli ikna sahneleri.' },
    { id: 'metin-turleri', sinif: 7, ad: 'Metin Türleri', kat: 'Metin & Şiir', dosya: 'turkce-7/sunular/Metin_Turleri_Sunusu.html', slayt: 116, soru: 79, etkinlik: 13, acik: false, ozet: 'Söyleşi, deneme, hikâye, roman, masal, fabl, destan, anı, günlük, gezi, mektup, biyografi, tiyatro ve haber.' },
    { id: 'metin-yapilari', sinif: 7, ad: 'Metin Yapıları', kat: 'Metin & Şiir', dosya: 'turkce-7/sunular/Metin_Yapilari_Sunusu.html', slayt: 69, soru: 51, etkinlik: 9, acik: false, ozet: 'Zaman sırası, neden-sonuç, sorun-çözüm, karşılaştırma ve betimleme metin yapıları.' },
    { id: 'siir-bilgisi', sinif: 7, ad: 'Şiir Bilgisi', kat: 'Metin & Şiir', dosya: 'turkce-7/sunular/Siir_Bilgisi_Sunusu.html', slayt: 76, soru: 68, etkinlik: 11, acik: false, ozet: 'Dize, kıta, nakarat, hece ölçüsü, ses benzerliği (kafiye/redif), duygu ve tema çözümlemesi.' },
    { id: 'isim-cekim', sinif: 7, ad: 'İsim Çekim Ekleri', kat: 'Dil Bilgisi', dosya: 'turkce-7/sunular/Isim_Cekim_Ekleri_Sunusu.html', slayt: 62, soru: 51, etkinlik: 11, acik: false, ozet: 'Çoğul, hâl (durum), iyelik ve ilgi ekleri; karıştırılan ek ayrımları.' },
    { id: 'fiil-cekim', sinif: 7, ad: 'Fiil Çekim Ekleri', kat: 'Dil Bilgisi', dosya: 'turkce-7/sunular/Fiil_Cekim_Ekleri_Sunusu.html', slayt: 85, soru: 98, etkinlik: 22, acik: false, ozet: 'TYMM 4 işlevsel zaman boyutu (gerçekleşme anı, öncesi, sonrası, süreklilik), dilek-istek-gereklilik-emir, kişi ve soru eki.' },
    { id: 'zarflar', sinif: 7, ad: 'Zarflar', kat: 'Dil Bilgisi', dosya: 'turkce-7/sunular/Zarflar_Sunusu.html', slayt: 59, soru: 56, etkinlik: 11, acik: false, ozet: 'Fiilleri durum, zaman, yer-yön, miktar ve soru yönünden belirten söz varlığı ile zaman-durum işlevli yapılar.' },
    { id: '6-ozne-yuklem', sinif: 7, ad: 'Özne-Yüklem Uyumu', kat: 'Dil Bilgisi', dosya: 'turkce-7/sunular/Ozne_Yuklem_Uyumu_Sunusu.html', slayt: 26, soru: 16, etkinlik: 6, acik: false, ozet: 'Yüklem ve özne bulma, kişi ve tekillik-çoğulluk bakımından özne-yüklem uyumu.' },
    { id: 'islev-temelli', sinif: 7, ad: 'İşlev Temelli Dil Yapıları', kat: 'Dil Bilgisi', dosya: 'turkce-7/sunular/Islev_Temelli_Dil_Yapilari_Sunusu.html', slayt: 44, soru: 38, etkinlik: 6, acik: false, ozet: 'Zıtlık, sınırlama, istek, olumsuzluk ve zaman yönüyle başlangıç-bitiş bildiren işlevsel dil yapıları.' },
    { id: 'sozel-mantik', sinif: 7, ad: 'Sözel Mantık ve Muhakeme', kat: 'Mantık & Görsel', dosya: 'turkce-7/sunular/Sozel_Mantik_ve_Muhakeme_Sunusu.html', slayt: 44, soru: 30, etkinlik: 5, acik: false, ozet: 'Sıralama, eşleştirme, tablo kurma, şifreleme ve çoklu olasılık stratejileri.' },
    { id: 'tablo-grafik', sinif: 7, ad: 'Tablo, Grafik ve Görsel Okuma', kat: 'Mantık & Görsel', dosya: 'turkce-7/sunular/Tablo_Grafik_ve_Gorsel_Okuma_Sunusu.html', slayt: 35, soru: 28, etkinlik: 7, acik: false, ozet: 'Sütun, çizgi, daire grafikleri, infografik ve karikatür yorumlama.' },

    // ================= 8. SINIF LGS (17 SUNU) =================
    { id: '8-fiilimsiler', sinif: 8, ad: 'Fiilimsiler', kat: 'Dil Bilgisi', dosya: 'turkce-8/sunular/8_Sinif_Fiilimsiler_Sunusu.html', slayt: 55, soru: 51, etkinlik: 14, acik: true, ozet: 'İsim-fiil, sıfat-fiil, zarf-fiil; kalıcı isim, adlaşmış sıfat-fiil ve çekimli fiil ayrımları.' },
    { id: '8-cumlenin-ogeleri', sinif: 8, ad: 'Cümlenin Ögeleri', kat: 'Dil Bilgisi', dosya: 'turkce-8/sunular/8_Sinif_Cumlenin_Ogeleri_Sunusu.html', slayt: 51, soru: 44, etkinlik: 10, acik: true, ozet: 'Yüklem, özne türleri, nesne, yer ve zarf tamlayıcısı, ara söz ve cümle dışı unsurlar.' },
    { id: '8-noktalama', sinif: 8, ad: 'Noktalama İşaretleri', kat: 'Yazım & Noktalama', dosya: 'turkce-8/sunular/8_Sinif_Noktalama_Isaretleri_Sunusu.html', slayt: 96, soru: 36, etkinlik: 10, acik: true, ozet: '14 noktalama işareti, LGS odaklı kurallar, noktalama avı ve pekiştirme testleri.' },
    { id: '8-yazim', sinif: 8, ad: 'Yazım Kuralları', kat: 'Yazım & Noktalama', dosya: 'turkce-8/sunular/8_Sinif_Yazim_Kurallari_Sunusu.html', slayt: 69, soru: 44, etkinlik: 12, acik: true, ozet: 'Büyük harfler, pekiştirme, ikileme, kısaltmalar, sayılar, de/ki/mi ve birleşik sözcükler.' },
    { id: '8-fiilde-cati', sinif: 8, ad: 'Fiilde Çatı', kat: 'Dil Bilgisi', dosya: 'turkce-8/sunular/8_Sinif_Fiilde_Cati_Sunusu.html', slayt: 41, soru: 40, etkinlik: 10, acik: false, ozet: 'Öznesine göre etken-edilgen, nesnesine göre geçişli-geçişsiz fiiller ve isim cümlesi uyarısı.' },
    { id: '8-cumlede-vurgu', sinif: 8, ad: 'Cümlede Vurgu', kat: 'Dil Bilgisi', dosya: 'turkce-8/sunular/8_Sinif_Cumlede_Vurgu_Sunusu.html', slayt: 31, soru: 34, etkinlik: 8, acik: false, ozet: 'Fiil, isim, koşul ve soru cümlelerinde vurgu; mi ve de’nin vurguya etkisi.' },
    { id: '8-anlatim-bozukluklari', sinif: 8, ad: 'Yapısal Anlatım Bozuklukları', kat: 'Dil Bilgisi', dosya: 'turkce-8/sunular/8_Sinif_Yapisal_Anlatim_Bozukluklari_Sunusu.html', slayt: 43, soru: 36, etkinlik: 10, acik: false, ozet: 'Özne-yüklem uyumsuzluğu, öge eksikliği, çatı uyuşmazlığı, tamlama, ek ve bağlaç yanlışları.' },
    { id: '8-sozcukte-anlam', sinif: 8, ad: 'Sözcükte Anlam', kat: 'Anlam Bilgisi', dosya: 'turkce-8/sunular/8_Sinif_Sozcukte_Anlam_Sunusu.html', slayt: 34, soru: 35, etkinlik: 9, acik: false, ozet: 'Gerçek, mecaz, terim, somut-soyut anlam ve çok anlamlılıkta LGS soru kalıpları.' },
    { id: '8-sozcukler-arasi', sinif: 8, ad: 'Sözcükler Arası Anlam İlişkileri', kat: 'Anlam Bilgisi', dosya: 'turkce-8/sunular/8_Sinif_Sozcukler_Arasi_Anlam_Iliskileri_Sunusu.html', slayt: 47, soru: 36, etkinlik: 10, acik: false, ozet: 'Eş/zıt/eş sesli sözcükler, genel-özel, nitel-nicel anlam, yansıma, pekiştirme ve ikilemeler.' },
    { id: '8-deyim-atasozu', sinif: 8, ad: 'Deyimler, Atasözleri ve Özdeyişler', kat: 'Anlam Bilgisi', dosya: 'turkce-8/sunular/8_Sinif_Deyim_Atasozu_ve_Ozdeyisler_Sunusu.html', slayt: 37, soru: 34, etkinlik: 9, acik: false, ozet: 'Deyim, atasözü ve özdeyişlerin özellikleri, ayırt edici farkları ve anlam eşleştirmeleri.' },
    { id: '8-cumlede-anlam', sinif: 8, ad: 'Cümlede Anlam', kat: 'Anlam Bilgisi', dosya: 'turkce-8/sunular/8_Sinif_Cumlede_Anlam_Sunusu.html', slayt: 56, soru: 45, etkinlik: 9, acik: false, ozet: 'Öznel-nesnel, doğrudan-dolaylı anlatım, sebep-amaç-koşul, duygu/anlam özellikleri ve örtülü anlam.' },
    { id: '8-gecis-baglanti', sinif: 8, ad: 'Geçiş ve Bağlantı İfadeleri', kat: 'Anlam Bilgisi', dosya: 'turkce-8/sunular/8_Sinif_Gecis_ve_Baglanti_Ifadeleri_Sunusu.html', slayt: 24, soru: 21, etkinlik: 4, acik: false, ozet: 'Düşüncenin yönünü değiştiren, destekleyen, açıklayan ve özetleyen bağlantı ifadeleri.' },
    { id: '8-parcada-anlam', sinif: 8, ad: 'Parçada Anlam', kat: 'Metin & Şiir', dosya: 'turkce-8/sunular/8_Sinif_Parcada_Anlam_Sunusu.html', slayt: 54, soru: 43, etkinlik: 8, acik: false, ozet: 'Başlık, konu, ana fikir, metnin yapısı, anlatım biçimleri, düşünceyi geliştirme ve anlatıcı.' },
    { id: '8-metin-turleri', sinif: 8, ad: 'Metin Türleri', kat: 'Metin & Şiir', dosya: 'turkce-8/sunular/8_Sinif_Metin_Turleri_Sunusu.html', slayt: 62, soru: 30, etkinlik: 6, acik: false, ozet: 'Deneme, makale, fıkra, söyleşi, eleştiri, nutuk, hikâye, roman, masal, fabl, anı, günlük, biyografi.' },
    { id: '8-soz-sanatlari', sinif: 8, ad: 'Söz Sanatları', kat: 'Metin & Şiir', dosya: 'turkce-8/sunular/8_Sinif_Soz_Sanatlari_Sunusu.html', slayt: 31, soru: 32, etkinlik: 8, acik: false, ozet: 'Benzetme, kişileştirme, konuşturma, abartma ve karşıtlık sanatlarında LGS soru örnekleri.' },
    { id: '8-sozel-mantik', sinif: 8, ad: 'Sözel Mantık ve Muhakeme', kat: 'Mantık & Görsel', dosya: 'turkce-8/sunular/8_Sinif_Sozel_Mantik_ve_Muhakeme_Sunusu.html', slayt: 39, soru: 22, etkinlik: 4, acik: false, ozet: 'Tablo, sıralama, yer-yön, gruplama ve şifreleme stratejileriyle LGS sözel mantık çözümleri.' },
    { id: '8-tablo-grafik', sinif: 8, ad: 'Tablo, Grafik ve Görsel Okuma', kat: 'Mantık & Görsel', dosya: 'turkce-8/sunular/8_Sinif_Tablo_Grafik_ve_Gorsel_Okuma_Sunusu.html', slayt: 30, soru: 16, etkinlik: 3, acik: false, ozet: 'Tablo, sütun-çizgi-pasta grafikleri, infografik, görsel okuma ve kroki yorumlama.' }
  ];

  function stilEkle() {
    if (document.getElementById('ktSunuStil')) return;
    const s = document.createElement('style');
    s.id = 'ktSunuStil';
    s.textContent = `
      .kts-siniflar{display:flex;flex-wrap:wrap;gap:8px;margin-top:14px;padding-bottom:10px;border-bottom:1px solid var(--line,#e2e8f0)}
      .kts-siniflar button{border:1.5px solid var(--line,#cbd5e1);background:var(--bg,#f8fafc);color:var(--ink,#0f172a);border-radius:10px;padding:7px 14px;font-size:13.5px;font-weight:700;cursor:pointer;min-height:36px;display:inline-flex;align-items:center;gap:6px}
      .kts-siniflar button:hover{border-color:var(--teal,#0f766e)}
      .kts-siniflar button[aria-pressed="true"]{background:#0d1b2f;border-color:#0d1b2f;color:#fff}
      .kts-siniflar button span{font-size:11.5px;font-weight:700;padding:1px 7px;border-radius:999px;background:rgba(15,118,110,.12);color:var(--teal,#0f766e)}
      .kts-siniflar button[aria-pressed="true"] span{background:rgba(127,224,208,.22);color:#7fe0d0}
      .kts-filtre{display:flex;flex-wrap:wrap;gap:6px;margin-top:12px}
      .kts-filtre button{border:1px solid var(--line,#dbe3ec);background:var(--bg,#f8fafc);color:var(--ink,#0f172a);border-radius:999px;padding:5px 12px;font-size:12.5px;font-weight:600;cursor:pointer;min-height:32px}
      .kts-filtre button[aria-pressed="true"]{background:var(--teal,#0f766e);border-color:var(--teal,#0f766e);color:#fff}
      .kts-bar{height:7px;border-radius:999px;background:var(--line,#e2e8f0);overflow:hidden;margin:8px 0 6px}
      .kts-bar i{display:block;height:100%;background:linear-gradient(90deg,#0f766e,#14b8a6);border-radius:999px;transition:width .25s}
      .kts-meta{display:flex;flex-wrap:wrap;gap:6px 10px;font-size:12px;color:var(--mute,#64748b);margin:4px 0 0}
      .kts-meta b{color:var(--ink,#0f172a)}
      .kts-modal{position:fixed;inset:0;z-index:1200;background:rgba(9,16,30,.86);display:flex;flex-direction:column;backdrop-filter:blur(4px)}
      .kts-ust{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:10px 16px;background:#0d1b2f;color:#fff;border-bottom:1px solid rgba(255,255,255,.12);flex-wrap:wrap}
      .kts-ust-sol{display:flex;align-items:center;gap:10px;min-width:0}
      .kts-ust-sol b{font-size:15px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
      .kts-roz{font-size:12px;padding:3px 9px;border-radius:999px;background:rgba(127,224,208,.16);color:#7fe0d0;font-weight:700;white-space:nowrap}
      .kts-roz.uyari{background:rgba(244,162,97,.2);color:#ffd2a6}
      .kts-ust-sag{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
      .kts-durum{font-size:12.5px;color:#cbd5e1}
      .kts-kapat{background:#ef4444;color:#fff;border:0;border-radius:9px;padding:7px 14px;font-size:13px;font-weight:700;cursor:pointer}
      .kts-kapat:hover{background:#dc2626}
      .kts-cerceve{flex:1;width:100%;border:0;background:#0d1b2f}
      @media (max-width:640px){.kts-ust{padding:8px 10px}.kts-ust-sol b{font-size:13.5px}.kts-durum{font-size:11.5px}}
    `;
    document.head.appendChild(s);
  }

  function kayitBul(ogrId, sunuId) {
    const L = (C && C.S && C.S.dSunu) || [];
    return L.find(x => x.id === ogrId + '_' + sunuId || (x.ogrenci === ogrId && x.sunu === sunuId)) || null;
  }

  function etkinlikOzet(et) {
    const vals = Object.values(et || {});
    let tamam = vals.length, hata = 0, goster = 0;
    for (const v of vals) {
      if (v && typeof v === 'object') {
        hata += +v.h || 0;
        if (v.t === 2) goster++;
      }
    }
    return { tamam, hata, goster };
  }

  function durumGuncelle() {
    const el = document.getElementById('ktsDurumYazi');
    if (!el || !acik) return;
    const v = acik.veri;
    const top = v.toplam || acik.sunu.slayt;
    const slaytNo = Math.min((v.son || 0) + 1, top);
    const cvpSay = Object.keys(v.cevap || {}).length;
    const et = etkinlikOzet(v.etkinlik);
    el.textContent = `Slayt ${slaytNo}/${top} · ${cvpSay} cevap · ${et.tamam} etkinlik${et.hata ? ' (' + et.hata + ' hata)' : ''}${acik.saltOkunur ? ' · Önizleme' : ''}`;
  }

  async function kaydetSimdi() {
    if (!acik || acik.saltOkunur || !acik.kirli || !C || !C.fs()) return;
    clearTimeout(acik.zamanlayici);
    acik.zamanlayici = null;
    acik.kirli = false;
    const v = acik.veri;
    const docId = acik.ogrenciId + '_' + acik.sunu.id;
    const payload = {
      ogrenci: acik.ogrenciId,
      sunu: acik.sunu.id,
      son: Math.max(0, Math.floor(+v.son || 0)),
      enIleri: Math.max(0, Math.floor(+v.enIleri || 0)),
      toplam: Math.max(1, Math.floor(+v.toplam || acik.sunu.slayt)),
      cevap: v.cevap || {},
      etkinlik: v.etkinlik || {},
      guncelleme: firebase.firestore.FieldValue.serverTimestamp()
    };
    try {
      await C.fs().doc('sunuIlerleme/' + docId).set(payload, { merge: true });
    } catch (err) {
      if (window.KT_Hata) KT_Hata.ekle('Sunu ilerleme kaydı başarısız: ' + (err && err.code || err), 'sunu');
    }
  }

  function kayitPlanla() {
    if (!acik || acik.saltOkunur) return;
    acik.kirli = true;
    clearTimeout(acik.zamanlayici);
    acik.zamanlayici = setTimeout(kaydetSimdi, 1200);
  }

  function sunuAc(sunuId, o) {
    if (!o) return;
    const sunu = SUNULAR.find(x => x.id === sunuId);
    if (!sunu) return;
    stilEkle();
    const rol = C.S.rol;
    const saltOkunur = rol !== 'ogrenci';
    const mevcut = kayitBul(o.id, sunu.id);
    const veri = {
      son: mevcut ? (+mevcut.son || 0) : 0,
      enIleri: mevcut ? (+mevcut.enIleri || +mevcut.son || 0) : 0,
      toplam: mevcut && mevcut.toplam ? +mevcut.toplam : sunu.slayt,
      cevap: mevcut && mevcut.cevap ? JSON.parse(JSON.stringify(mevcut.cevap)) : {},
      etkinlik: mevcut && mevcut.etkinlik ? JSON.parse(JSON.stringify(mevcut.etkinlik)) : {}
    };
    acik = { sunu, ogrenciId: o.id, saltOkunur, veri, zamanlayici: null, kirli: false };

    let modal = document.getElementById('ktsModal');
    if (modal) modal.remove();
    modal = document.createElement('div');
    modal.id = 'ktsModal';
    modal.className = 'kts-modal';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.setAttribute('aria-label', `${sunu.sinif}. Sınıf · ${sunu.ad}`);
    modal.innerHTML = `
      <div class="kts-ust">
        <div class="kts-ust-sol">
          <b>${sunu.sinif}. Sınıf · ${C.esc(sunu.ad)}</b>
          <span class="kts-roz${saltOkunur ? ' uyari' : ''}">${saltOkunur ? 'Önizleme (kaydedilmez)' : 'Otomatik Takip Açık'}</span>
        </div>
        <div class="kts-ust-sag">
          <span class="kts-durum" id="ktsDurumYazi">Yükleniyor…</span>
          <button type="button" class="kts-kapat" data-kts-kapat>✕ Kapat</button>
        </div>
      </div>
      <iframe class="kts-cerceve" id="ktsFrame" src="${C.esc(sunu.dosya)}" title="${C.esc(sunu.ad)}" allow="fullscreen"></iframe>
    `;
    document.body.appendChild(modal);
    document.documentElement.style.overflow = 'hidden';
    durumGuncelle();
  }

  function sunuKapat() {
    if (!acik) return;
    if (acik.kirli) kaydetSimdi();
    clearTimeout(acik.zamanlayici);
    acik = null;
    const modal = document.getElementById('ktsModal');
    if (modal) modal.remove();
    document.documentElement.style.overflow = '';
    if (C && C.ciz) C.ciz();
  }

  function mesajDinle(e) {
    if (!acik || !e.data || e.data.tur !== 'kt-ders') return;
    const frame = document.getElementById('ktsFrame');
    if (!frame || e.source !== frame.contentWindow) return;
    const d = e.data;
    const v = acik.veri;

    if (d.olay === 'hazir') {
      if (d.toplam) v.toplam = +d.toplam;
      const targetOrigin = location.origin === 'null' ? '*' : location.origin;
      try {
        frame.contentWindow.postMessage({
          tur: 'kt-ders-bas',
          son: acik.saltOkunur ? 0 : (v.son || 0),
          cevap: acik.saltOkunur ? {} : (v.cevap || {})
        }, targetOrigin);
      } catch (err) {}
      durumGuncelle();
      return;
    }

    if (d.olay === 'slayt') {
      const n = Math.max(0, +d.n || 0);
      v.son = n;
      if (n > (v.enIleri || 0)) v.enIleri = n;
      durumGuncelle();
      kayitPlanla();
    } else if (d.olay === 'cevap' && d.k) {
      v.cevap[String(d.k)] = +d.v;
      durumGuncelle();
      kayitPlanla();
    } else if (d.olay === 'etkinlik' && d.k) {
      v.etkinlik[String(d.k)] = { t: +d.t || 1, h: Math.max(0, +d.h || 0) };
      durumGuncelle();
      kayitPlanla();
    }
  }

  function varsayilanSinif(o) {
    const ham = o && o.sinif != null ? String(o.sinif) : '';
    const m = ham.match(/\b([5678])\b/) || ham.match(/([5678])/);
    const s = m ? +m[1] : +ham;
    if (s === 5 || s === 6 || s === 7 || s === 8) return s;
    return 7;
  }

  function kart(o) {
    if (!C || !o) return '';
    stilEkle();
    if (sonOgrId !== o.id) {
      sonOgrId = o.id;
      sinifSec = varsayilanSinif(o);
      filtre = 'tumu';
    }
    if (!sinifSec) sinifSec = varsayilanSinif(o);

    const rol = C.S.rol;
    const ogrMi = rol === 'ogrenci';
    const sinifBilgi = SINIFLAR.find(x => x.id === sinifSec) || SINIFLAR[1];
    const sinifSunular = SUNULAR.filter(s => s.sinif === sinifSec);

    let baslanan = 0, biten = 0, topCevap = 0, topEtkinlik = 0, topHata = 0;
    for (const s of sinifSunular) {
      const k = kayitBul(o.id, s.id);
      if (!k) continue;
      baslanan++;
      const top = k.toplam || s.slayt;
      const il = Math.max(+k.enIleri || 0, +k.son || 0) + 1;
      if (il >= top) biten++;
      topCevap += Object.keys(k.cevap || {}).length;
      const et = etkinlikOzet(k.etkinlik);
      topEtkinlik += et.tamam;
      topHata += et.hata;
    }

    const kategoriler = [{ id: 'tumu', ad: `Tümü (${sinifSunular.length})` }].concat(
      KATEGORI_LIST.filter(k => sinifSunular.some(s => s.kat === k)).map(k => ({ id: k, ad: k }))
    );
    if (filtre !== 'tumu' && !kategoriler.some(k => k.id === filtre)) filtre = 'tumu';

    const liste = filtre === 'tumu' ? sinifSunular : sinifSunular.filter(s => s.kat === filtre);

    const kartlarHtml = liste.map(s => {
      const k = kayitBul(o.id, s.id);
      const top = (k && k.toplam) ? k.toplam : s.slayt;
      const son = k ? (+k.son || 0) : -1;
      const enIleri = k ? Math.max(+k.enIleri || 0, son) : -1;
      const yuzde = k ? Math.min(100, Math.round(((enIleri + 1) / top) * 100)) : 0;
      const tamam = k && (enIleri + 1 >= top);
      const cvpSay = k ? Object.keys(k.cevap || {}).length : 0;
      const et = k ? etkinlikOzet(k.etkinlik) : { tamam: 0, hata: 0, goster: 0 };
      const gunMs = k ? C.msOf(k.guncelleme) : 0;
      const tarihYazi = gunMs ? new Date(gunMs).toLocaleDateString('tr-TR', { day: 'numeric', month: 'short' }) : '';

      const durumEtiket = !k
        ? '<span class="tag t-gray">Başlanmadı</span>'
        : tamam
          ? '<span class="tag t-ok">✓ Tamamlandı</span>'
          : `<span class="tag t-mid">%${yuzde} · ${son + 1}/${top}</span>`;

      const dugmeYazi = ogrMi
        ? (k ? (tamam ? 'Tekrar İncele' : 'Kaldığın Yerden Devam Et') : 'Sunuya Başla')
        : 'Sunuyu Önizle';

      return `<div class="kt-tkart${tamam ? ' bitti' : (k ? ' devam' : '')}">
        <div class="row" style="justify-content:space-between;gap:6px;align-items:center">
          <span class="tag t-teal">${C.esc(s.kat)}</span>
          ${durumEtiket}
        </div>
        <h3 class="kt-tbas">${C.esc(s.ad)}</h3>
        <p class="small kt-tkonu">${C.esc(s.ozet)}</p>
        <div class="kts-bar" aria-label="İlerleme %${yuzde}"><i style="width:${yuzde}%"></i></div>
        <div class="kts-meta">
          <span><b>${s.slayt}</b> slayt</span>
          <span><b>${cvpSay}/${s.soru}</b> soru</span>
          <span><b>${et.tamam}/${s.etkinlik}</b> etkinlik${et.hata ? ` (${et.hata} hata)` : ''}${et.goster && !ogrMi ? ` · ${et.goster} gösterildi` : ''}</span>
          ${tarihYazi ? `<span>Son: ${C.esc(tarihYazi)}</span>` : ''}
        </div>
        <div class="row" style="gap:8px;margin-top:auto;padding-top:10px;align-items:center">
          <button type="button" class="btn-teal" data-kts-ac="${C.esc(s.id)}">${dugmeYazi}</button>
          ${s.acik ? '<span class="small" style="color:var(--teal);font-weight:600">Vitrin</span>' : ''}
        </div>
      </div>`;
    }).join('');

    return `<section class="card" id="ktSunularBolum">
      <div class="row" style="justify-content:space-between;gap:10px;flex-wrap:wrap;align-items:flex-start">
        <div>
          <div class="row" style="gap:8px;align-items:center;flex-wrap:wrap">
            <h2 style="margin:0">${C.esc(sinifBilgi.baslik)}</h2>
            <span class="tag t-teal">${sinifSunular.length} Sunu · Takipli</span>
            <span class="tag t-gray">${C.esc(sinifBilgi.ozet)}</span>
          </div>
          <p class="small" style="margin:6px 0 0">${ogrMi
            ? `Tüm ${sinifSunular.length} konu sunusuna buradan ulaşabilirsin. Kaldığın slayt, verdiğin cevaplar ve etkinliklerin hesabına otomatik kaydedilir.`
            : `${C.esc(o.ad)} için ${sinifBilgi.ad} Türkçe sunularındaki slayt ilerlemesi, çözülen sorular ve etkinlik hata sayıları anlık takip edilir.`}</p>
        </div>
      </div>
      <div class="kts-siniflar" role="group" aria-label="Sınıf düzeyi seçimi">
        ${SINIFLAR.map(sf => {
          const adet = SUNULAR.filter(x => x.sinif === sf.id).length;
          return `<button type="button" data-kts-sinif="${sf.id}" aria-pressed="${sinifSec === sf.id}">${C.esc(sf.ad)} <span>${adet}</span></button>`;
        }).join('')}
      </div>
      <div class="kts-filtre" role="group" aria-label="İçerik türü seçimi" style="margin-top:10px">
        ${TURLER.map(t => `<button type="button" data-kts-tur="${t.id}" aria-pressed="${turSec === t.id}">${t.ad}</button>`).join('')}
      </div>
      ${turSec === 'sunular' ? `
      <div class="kt-kpi">
        <div><b>${baslanan} / ${sinifSunular.length}</b><span>Başlanan Sunu</span></div>
        <div><b>${biten}</b><span>Tamamlanan</span></div>
        <div><b>${topCevap}</b><span>Cevaplanan Soru</span></div>
        <div><b>${topEtkinlik}${topHata ? ' · ' + topHata + 'H' : ''}</b><span>Etkinlik</span></div>
      </div>
      <div class="kts-filtre" role="group" aria-label="Sunu kategorileri">
        ${kategoriler.map(kt => `<button type="button" data-kts-kat="${C.esc(kt.id)}" aria-pressed="${filtre === kt.id}">${C.esc(kt.ad)}</button>`).join('')}
      </div>
      <div class="kt-grid" style="margin-top:14px">${kartlarHtml}</div>` : (() => {
        const klasor = 'turkce-' + sinifSec;
        const tumKonular = sinifSunular.map(s => ({ id: s.id, slug: SLUG_MAP[s.id] || s.id, ad: s.ad, kat: s.kat, ozet: s.ozet, acik: s.acik }))
          .concat(EKSTRA_KONULAR.filter(x => x.sinif === sinifSec));
        const kats2 = [{ id: 'tumu', ad: `Tümü (${tumKonular.length})` }].concat(
          KATEGORI_LIST.filter(k => tumKonular.some(x => x.kat === k)).map(k => ({ id: k, ad: k }))
        );
        const fListe = filtre === 'tumu' ? tumKonular : tumKonular.filter(x => x.kat === filtre);
        const kHtml = fListe.map(k => {
          let acts = '';
          const kl = k.acik ? '' : ' data-kt-kilitli'; // kilitli PDF şifreli durur, tıklanınca çözülüp indirilir
          if (turSec === 'cevrimici') {
            acts = `<a class="btn-teal" href="${klasor}/cevrimici-etkinlikler/${C.esc(k.slug)}.html" target="_blank" rel="noopener">Etkinliğe Başla →</a>`;
          } else if (turSec === 'pdf-etkinlik') {
            acts = `<a class="btn-teal" href="${klasor}/pdf-etkinlikler/pdf/${C.esc(k.slug)}-cevapsiz.pdf" download${kl}>⬇ Cevapsız PDF</a>` +
                   `<a class="btn-ghost" href="${klasor}/pdf-etkinlikler/pdf/${C.esc(k.slug)}-cevapli.pdf" download${kl}>✓ Cevaplı PDF</a>`;
          } else if (turSec === 'pdf-test') {
            acts = `<a class="btn-teal" href="${klasor}/pdf-testler/pdf/${C.esc(k.slug)}-test-1.pdf" download${kl}>⬇ PDF İndir</a>` +
                   `<a class="btn-ghost" href="${klasor}/interaktif-testler/${C.esc(k.slug)}.html" target="_blank" rel="noopener">▶ Çevrim İçi Çöz</a>`;
          } else {
            acts = `<a class="btn-teal" href="${klasor}/interaktif-testler/${C.esc(k.slug)}.html" target="_blank" rel="noopener">İnteraktif Testi Başlat →</a>`;
          }
          return `<div class="kt-tkart">
            <div class="row" style="justify-content:space-between;gap:6px;align-items:center">
              <span class="tag t-teal">${C.esc(k.kat)}</span>
              <span class="tag t-ok">✓ Açık</span>
            </div>
            <h3 class="kt-tbas">${C.esc(k.ad)}</h3>
            <p class="small kt-tkonu">${C.esc(k.ozet)}</p>
            <div class="row" style="gap:8px;margin-top:auto;padding-top:10px;flex-wrap:wrap">${acts}</div>
          </div>`;
        }).join('');
        return `<div class="kts-filtre" role="group" aria-label="Konu kategorileri">
          ${kats2.map(kt => `<button type="button" data-kts-kat="${C.esc(kt.id)}" aria-pressed="${filtre === kt.id}">${C.esc(kt.ad)}</button>`).join('')}
        </div>
        <div class="kt-grid" style="margin-top:14px">${kHtml}</div>`;
      })()}
    </section>`;
  }

  function olaylariBagla() {
    window.addEventListener('message', mesajDinle);
    window.addEventListener('beforeunload', () => { if (acik && acik.kirli) kaydetSimdi(); });
    document.addEventListener('click', e => {
      const sf = e.target.closest('[data-kts-sinif]');
      if (sf) { sinifSec = +sf.dataset.ktsSinif; filtre = 'tumu'; if (C && C.ciz) C.ciz(); return; }
      const tr = e.target.closest('[data-kts-tur]');
      if (tr) { turSec = tr.dataset.ktsTur; filtre = 'tumu'; if (C && C.ciz) C.ciz(); return; }
      const kat = e.target.closest('[data-kts-kat]');
      if (kat) { filtre = kat.dataset.ktsKat; if (C && C.ciz) C.ciz(); return; }
      const acBtn = e.target.closest('[data-kts-ac]');
      if (acBtn && C) { sunuAc(acBtn.dataset.ktsAc, C.ogrenci()); return; }
      const kp = e.target.closest('[data-kt-kilitli]');
      if (kp) {
        e.preventDefault();
        if (kp.dataset.mesgul) return;
        const yazi = kp.textContent; kp.dataset.mesgul = '1'; kp.textContent = 'Hazırlanıyor…';
        KT_Kilit.pdf(kp.getAttribute('href')).catch(err => {
          alert(err.kod === 'giris' ? 'Dosya açılamadı. Çıkış yapıp yeniden giriş yapın.' : 'Dosya indirilemedi. Bağlantınızı kontrol edip yeniden deneyin.');
        }).finally(() => { kp.textContent = yazi; delete kp.dataset.mesgul; });
        return;
      }
      if (e.target.closest('[data-kts-kapat]')) { sunuKapat(); return; }
    });
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && acik) { e.preventDefault(); sunuKapat(); }
    });
  }

  window.KT_Sunular = {
    init(ctx) {
      C = ctx;
      olaylariBagla();
    },
    kart,
    sayfa: kart,
    kapat: sunuKapat,
    liste: SUNULAR
  };
})();
