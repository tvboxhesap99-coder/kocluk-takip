// Koçluk Takip · 5–8. Sınıf Türkçe Akıllı Konu Arama (73 Konu · 350+ İçerik)
(function () {
  "use strict";
  const INDEKS = [{"s":5,"sl":"noktalama-isaretleri","ad":"Noktalama İşaretleri","kat":"Yazım & Noktalama","oz":"Duygu ve düşünceleri açık, anlaşılır ve doğru tonlamayla aktarmak için noktalama işaretlerini kurallarına uygun kullanırız.","v":1,"sv":"sunu-noktalama-isaretleri.html","pe":1,"pt":1},{"s":5,"sl":"yazim-kurallari","ad":"Yazım Kuralları","kat":"Yazım & Noktalama","oz":"Sözcükleri güncel TDK Yazım Kılavuzu'na uygun yazarak Türkçeyi doğru, özenli ve kurallı kullanırız.","v":1,"sv":"sunu-yazim-kurallari.html","pe":1,"pt":1},{"s":5,"sl":"metinde-anlam","ad":"Metinde Anlam","kat":"Metin & Şiir","oz":"Bir metnin konusunu, ana fikrini, hikâye unsurlarını ve bölümlerini belirleyerek okuduklarımızı derinlemesine anlarız.","v":1,"sv":"sunu-metinde-anlam.html","pe":1,"pt":1},{"s":5,"sl":"soz-sanatlari","ad":"Söz Sanatları","kat":"Metin & Şiir","oz":"Anlatımı güçlendirmek ve renklendirmek için benzetme, kişileştirme ve konuşturma sanatlarından yararlanırız.","v":1,"sv":"sunu-soz-sanatlari.html","pe":1,"pt":1},{"s":5,"sl":"isimler","ad":"İsimler","kat":"Dil Bilgisi","oz":"Canlı ve cansız tüm varlıkları, duyguları ve kavramları karşılayan sözcüklere isim (ad) denir.","v":0,"sv":"","pe":0,"pt":0},{"s":5,"sl":"ismi-niteleyen-ve-belirten-sozcukler","ad":"İsmi Niteleyen ve Belirten Sözcükler","kat":"Dil Bilgisi","oz":"İsimlerden önce gelerek onların rengini, durumunu, biçimini niteleyen ya da işaret, sayı, belgisizlik ve soru yönüyle belirten sözcükler anlamı somutlaştırır.","v":0,"sv":"","pe":0,"pt":0},{"s":5,"sl":"ismin-yerini-tutan-sozcukler","ad":"İsmin Yerini Tutan Sözcükler","kat":"Dil Bilgisi","oz":"Konuşma ve yazıda aynı isimleri tekrarlamak yerine kişi, işaret, belgisizlik ve soru yoluyla ismin yerini tutan sözcükleri kullanırız.","v":0,"sv":"","pe":0,"pt":0},{"s":5,"sl":"islev-temelli-dil-yapilari","ad":"İşlev Temelli Dil Yapıları","kat":"Dil Bilgisi","oz":"Sözcükler ve cümleler arasında karşılaştırma, benzerlik, amaç ve neden işlevi kuran dil yapıları anlatıma açık bir mantık ilişkisi kazandırır.","v":0,"sv":"","pe":0,"pt":0},{"s":5,"sl":"sozcukte-anlam","ad":"Sözcükte Anlam","kat":"Anlam Bilgisi","oz":"Sözcüklerin gerçek, mecaz ve terim anlamlarını bağlamdan hareketle ayırt etmeyi ve çok anlamlılığı kavramayı sağlar.","v":0,"sv":"","pe":0,"pt":0},{"s":5,"sl":"sozcukler-arasi-anlam-iliskileri","ad":"Sözcükler Arası Anlam İlişkileri","kat":"Anlam Bilgisi","oz":"Eş anlamlı, zıt anlamlı, eş sesli (sesteş) ile somut ve soyut anlamlı sözcükler arasındaki ilişkileri tanımayı öğretir.","v":0,"sv":"","pe":0,"pt":0},{"s":5,"sl":"soz-gruplari","ad":"Söz Grupları","kat":"Anlam Bilgisi","oz":"Deyim, atasözü, özdeyiş ve ikilemelerin anlam özelliklerini ve anlatıma kattığı zenginliği kavramayı amaçlar.","v":0,"sv":"","pe":0,"pt":0},{"s":5,"sl":"cumlede-anlam","ad":"Cümlede Anlam","kat":"Anlam Bilgisi","oz":"Öznel-nesnel yargıları, neden-amaç-koşul ilişkilerini, karşılaştırmaları ve cümlenin taşıdığı duyguları ayırt etmeyi öğretir.","v":0,"sv":"","pe":0,"pt":0},{"s":5,"sl":"gecis-ve-baglanti-ifadeleri","ad":"Geçiş ve Bağlantı İfadeleri","kat":"Anlam Bilgisi","oz":"Düşüncenin yönünü değiştiren, destekleyici-açıklayıcı ve özetleyen-sonuç bildiren ifadelerin metne katkısını kavramayı sağlar.","v":0,"sv":"","pe":0,"pt":0},{"s":5,"sl":"metin-yapisi","ad":"Metin Yapısı","kat":"Metin & Şiir","oz":"Bilgilendirici metin, öyküleyici metin (serim-düğüm-çözüm) ve şiiri ayırt eder; giriş, gelişme ve sonuç bölümlerini tanır.","v":0,"sv":"","pe":0,"pt":0},{"s":5,"sl":"sozel-mantik-ve-muhakeme","ad":"Sözel Mantık ve Muhakeme","kat":"Mantık & Görsel","oz":"Verilen ipuçlarından hareketle sıralama, eşleştirme ve tablo kurma yoluyla kesin yargılara ulaşma becerisini geliştirir.","v":0,"sv":"","pe":0,"pt":0},{"s":5,"sl":"gorsel-okuma-grafik-ve-tablo","ad":"Görsel Okuma, Grafik ve Tablo Yorumlama","kat":"Mantık & Görsel","oz":"Tablo, grafik, kroki, sembol ve afişlerdeki verileri doğru okuyarak karşılaştırma ve çıkarım yapmayı kazandırır.","v":0,"sv":"","pe":0,"pt":0},{"s":6,"sl":"noktalama-isaretleri","ad":"Noktalama İşaretleri","kat":"Yazım & Noktalama","oz":"Yazılı anlatımda duygu, düşünce ve durakları doğru aktarmak için noktalama işaretlerinin güncel TDK kurallarına göre işlevsel kullanımını kapsar.","v":1,"sv":"sunu-noktalama-isaretleri.html","pe":1,"pt":1},{"s":6,"sl":"yazim-kurallari","ad":"Yazım Kuralları","kat":"Yazım & Noktalama","oz":"2023-2026 güncel TDK Yazım Kılavuzu'na göre büyük harfler, de/ki/mi, sayılar, kısaltmalar ve birleşik sözcüklerin doğru yazımını öğretir.","v":1,"sv":"sunu-yazim-kurallari.html","pe":1,"pt":1},{"s":6,"sl":"ses-olaylari","ad":"Ses Olayları","kat":"Dil Bilgisi","oz":"Sözcüklere ek getirilirken veya sözcükler birleşirken meydana gelen ünlü ve ünsüz değişikliklerini ayırt etmeyi amaçlar.","v":1,"sv":"sunu-ses-olaylari.html","pe":1,"pt":1},{"s":6,"sl":"soz-sanatlari","ad":"Söz Sanatları","kat":"Metin & Şiir","oz":"Şiir ve düzyazıda anlatıma güç, derinlik ve estetik katan benzetme, kişileştirme, konuşturma, karşıtlık ve abartma sanatlarını incelemeyi sağlar.","v":1,"sv":"sunu-soz-sanatlari.html","pe":1,"pt":1},{"s":6,"sl":"ek-ve-kok-bilgisi","ad":"Ek ve Kök Bilgisi","kat":"Dil Bilgisi","oz":"Sözcüklerin anlamlı en küçük parçası olan kök türlerini, yapım ve çekim eklerinin işlevlerini ve sözcük yapısını kavratır.","v":0,"sv":"","pe":0,"pt":0},{"s":6,"sl":"islev-temelli-dil-yapilari","ad":"İşlev Temelli Dil Yapıları","kat":"Dil Bilgisi","oz":"Dil yapılarının cümle ve metin içinde sebep, amaç, şart, zıtlık, olumsuzluk, karşılaştırma ve benzerlik işlevlerini nasıl kurduğunu kavratır.","v":0,"sv":"","pe":0,"pt":0},{"s":6,"sl":"sozcukte-anlam","ad":"Sözcükte Anlam","kat":"Anlam Bilgisi","oz":"Sözcüklerin bağlam içindeki gerçek, mecaz, terim anlamlarını ve eş, zıt, eş sesli, somut-soyut, nicel-nitel anlam ilişkilerini kavratır.","v":0,"sv":"","pe":0,"pt":0},{"s":6,"sl":"sozcukler-arasi-anlam-iliskileri","ad":"Sözcükler Arası Anlam İlişkileri","kat":"Anlam Bilgisi","oz":"Sözcüklerin eş anlam, zıt anlam, eş seslilik, yakın anlam, genel-özel, somut-soyut ve nicel-nitel yönlerden birbirleriyle kurduğu anlam bağlarını kavrar.","v":0,"sv":"","pe":0,"pt":0},{"s":6,"sl":"soz-gruplari","ad":"Söz Grupları","kat":"Anlam Bilgisi","oz":"Deyim, atasözü, özdeyiş, ikileme ve kalıplaşmış söz öbeklerinin metne kattığı anlam zenginliğini ve kullanım özelliklerini ayırt eder.","v":0,"sv":"","pe":0,"pt":0},{"s":6,"sl":"cumlede-anlam","ad":"Cümlede Anlam","kat":"Anlam Bilgisi","oz":"Cümleler arasındaki neden-sonuç, amaç-sonuç, koşul-sonuç ilişkilerini; öznel-nesnel yargıları, örtülü anlamı ve duygu bildiren ifadeleri ayırt eder.","v":0,"sv":"","pe":0,"pt":0},{"s":6,"sl":"gecis-ve-baglanti-ifadeleri","ad":"Geçiş ve Bağlantı İfadeleri","kat":"Anlam Bilgisi","oz":"Düşüncenin yönünü değiştiren, destekleyici-açıklayıcı ve özetleyici geçiş ve bağlantı ifadelerinin metin bütünlüğündeki işlevini kavrar.","v":0,"sv":"","pe":0,"pt":0},{"s":6,"sl":"metinde-anlam","ad":"Metinde Anlam","kat":"Metin & Şiir","oz":"Metnin konusunu, ana fikrini, ana duygusunu, yardımcı düşüncelerini ve başlığını belirleyerek metinler arası karşılaştırmalar yapar.","v":0,"sv":"","pe":0,"pt":0},{"s":6,"sl":"metin-yapisi","ad":"Metin Yapısı","kat":"Metin & Şiir","oz":"Metnin giriş-gelişme-sonuç bölümlerini, paragraf oluşturma ve tamamlama ilkelerini, akışı bozan cümleyi ve hikâye unsurlarını çözümler.","v":0,"sv":"","pe":0,"pt":0},{"s":6,"sl":"sozel-mantik-ve-muhakeme","ad":"Sözel Mantık ve Muhakeme","kat":"Mantık & Görsel","oz":"Verilen öncüllerden hareketle sıralama, eşleştirme, yön-konum ve tablo oluşturma yoluyla kesin ve tutarlı mantıksal çıkarımlar yapar.","v":0,"sv":"","pe":0,"pt":0},{"s":6,"sl":"gorsel-okuma-grafik-ve-tablo","ad":"Görsel Okuma, Grafik ve Tablo","kat":"Mantık & Görsel","oz":"Tablo, sütun-çizgi-daire grafikleri, kroki, afiş, infografik ve günlük yaşam sembollerindeki bilgileri doğru okuyup yorumlar.","v":0,"sv":"","pe":0,"pt":0},{"s":7,"sl":"sozcukte-anlam","ad":"Sözcükte Anlam","kat":"Anlam Bilgisi","oz":"Sözcüklerin bağlam içinde kazandığı gerçek, mecaz, terim, somut, soyut, nicel ve nitel anlam özelliklerini inceler.","v":1,"sv":"","pe":1,"pt":1},{"s":7,"sl":"sozcukler-arasi-anlam-iliskileri","ad":"Sözcükler Arası Anlam İlişkileri","kat":"Anlam Bilgisi","oz":"Sözcükler arasındaki eş anlam, zıt anlam, eş seslilik, yakın anlam, genel-özel ilişkisi ve yansıma özelliklerini kapsar.","v":0,"sv":"","pe":0,"pt":0},{"s":7,"sl":"soz-gruplari","ad":"Söz Grupları","kat":"Anlam Bilgisi","oz":"Deyimler, atasözleri, özdeyişler ve kalıp sözlerin anlam özelliklerini, farklarını ve metne kattığı gücü öğretir.","v":0,"sv":"","pe":0,"pt":0},{"s":7,"sl":"ikilemeler","ad":"İkilemeler","kat":"Anlam Bilgisi","oz":"Anlatımı güçlendirmek için kullanılan ikilemelerin oluşum yollarını, cümleye kattığı anlamları ve yazım kurallarını inceler.","v":0,"sv":"","pe":0,"pt":0},{"s":7,"sl":"cumlede-anlam","ad":"Cümlede Anlam","kat":"Anlam Bilgisi","oz":"Neden-sonuç, amaç-sonuç, koşul-sonuç, öznel-nesnel yargılar, örtülü anlam ve cümleye hâkim duyguları kavratır.","v":0,"sv":"","pe":0,"pt":0},{"s":7,"sl":"gecis-ve-baglanti-ifadeleri","ad":"Geçiş ve Bağlantı İfadeleri","kat":"Anlam Bilgisi","oz":"Metinde düşüncenin yönünü değiştiren, destekleyen, açıklayan ve özetleyen geçiş-bağlantı ifadelerinin işlevlerini öğretir.","v":0,"sv":"","pe":0,"pt":0},{"s":7,"sl":"isim-cekim-ekleri","ad":"İsim Çekim Ekleri","kat":"Dil Bilgisi","oz":"İsim soylu sözcüklerin cümle içinde diğer sözcüklerle anlam ve görev ilgisi kurmasını sağlayan çokluk, durum, iyelik ve ilgi eklerini kavrar.","v":0,"sv":"","pe":0,"pt":0},{"s":7,"sl":"fiil-cekim-ekleri","ad":"Fiil Çekim Ekleri","kat":"Dil Bilgisi","oz":"Fiillerin dört işlevsel zaman boyutu, gereklilik-dilek-istek-emir kipleri, kişi ve soru ekleriyle cümlede nasıl çekimlendiğini kavrar.","v":0,"sv":"","pe":0,"pt":0},{"s":7,"sl":"zarflar","ad":"Zarflar","kat":"Dil Bilgisi","oz":"Fiilleri, fiilimsileri, sıfatları veya kendi türünden sözcükleri durum, zaman, yer-yön, miktar ve soru yönlerinden belirten zarfları kavrar.","v":0,"sv":"","pe":0,"pt":0},{"s":7,"sl":"ozne-yuklem-uyumu","ad":"Özne-Yüklem Uyumu","kat":"Dil Bilgisi","oz":"Cümlede özne ile yüklem arasındaki kişi, tekillik-çoğulluk ve olumluluk-olumsuzluk uyum kurallarını doğru uygulamayı öğretir.","v":0,"sv":"","pe":0,"pt":0},{"s":7,"sl":"islev-temelli-dil-yapilari","ad":"İşlev Temelli Dil Yapıları","kat":"Dil Bilgisi","oz":"Metinde zıtlık, sınırlama, istek, olumsuzluk ile zaman yönüyle başlangıç ve bitiş ilişkileri kuran dil yapılarını bağlamsal işlevleriyle kavrar.","v":0,"sv":"","pe":0,"pt":0},{"s":7,"sl":"anlamca-celisen-sozcukler","ad":"Anlamca Çelişen Sözcükler","kat":"Dil Bilgisi","oz":"Aynı cümlede kesinlik bildiren ifadelerle olasılık veya yaklaşıklık bildiren ifadelerin bir arada kullanılmasından doğan anlatım bozukluklarını belirler ve düzeltir.","v":0,"sv":"","pe":0,"pt":0},{"s":7,"sl":"metinde-anlam","ad":"Metinde Anlam","kat":"Metin & Şiir","oz":"Metnin konusunu, ana düşüncesini, yardımcı düşüncelerini, başlığını, yapısını ve anlatıcısını belirleme becerilerini kapsar.","v":1,"sv":"sunu-metinde-anlam.html","pe":1,"pt":1},{"s":7,"sl":"soz-sanatlari","ad":"Söz Sanatları","kat":"Metin & Şiir","oz":"Benzetme, kişileştirme, konuşturma, abartma ve karşıtlık (tezat) sanatlarını metinlerde tanıma ve yorumlama becerilerini kapsar.","v":0,"sv":"sunu-soz-sanatlari.html","pe":0,"pt":0},{"s":7,"sl":"dusunceyi-gelistirme-yollari","ad":"Düşünceyi Geliştirme Yolları","kat":"Metin & Şiir","oz":"Tanımlama, örnekleme, karşılaştırma, tanık gösterme, sayısal verilerden yararlanma ve benzetme yollarını metinlerde ayırt etmeyi kapsar.","v":0,"sv":"","pe":0,"pt":0},{"s":7,"sl":"ikna-teknikleri","ad":"İkna Teknikleri","kat":"Metin & Şiir","oz":"Yazarın veya konuşmacının okuru/dinleyiciyi etkilemek için kullandığı kanıt sunma, uzman görüşü, duygulara seslenme ve benzeri ikna yollarını tanımayı kapsar.","v":0,"sv":"","pe":0,"pt":0},{"s":7,"sl":"metin-turleri","ad":"Metin Türleri","kat":"Metin & Şiir","oz":"Hikâye, masal, fabl, anı, günlük, biyografi, otobiyografi, gezi yazısı, söyleşi, deneme ve makale gibi metin türlerini ayırt etmeyi kapsar.","v":0,"sv":"","pe":0,"pt":0},{"s":7,"sl":"metin-yapilari","ad":"Metin Yapıları","kat":"Metin & Şiir","oz":"Bilgilendirici metinlerdeki kronolojik sıralama, neden-sonuç, karşılaştırma, sorun-çözüm, betimleme yapıları ile öyküleyici metinlerdeki olay örgüsünü kavramayı kapsar.","v":0,"sv":"","pe":0,"pt":0},{"s":7,"sl":"siir-bilgisi","ad":"Şiir Bilgisi","kat":"Metin & Şiir","oz":"Dize, kıta (dörtlük), nakarat, hece ölçüsü, kafiye (uyak), redif ile şiirde duygu ve tema unsurlarını incelemeyi kapsar.","v":0,"sv":"","pe":0,"pt":0},{"s":7,"sl":"noktalama-isaretleri","ad":"Noktalama İşaretleri","kat":"Yazım & Noktalama","oz":"Nokta, virgül, noktalı virgül, iki nokta, kesme işareti ve diğer noktalama işaretlerinin güncel TDK kurallarına uygun işlevlerini kavratır.","v":1,"sv":"sunu-noktalama-isaretleri.html","pe":1,"pt":1},{"s":7,"sl":"yazim-kurallari","ad":"Yazım Kuralları","kat":"Yazım & Noktalama","oz":"2023-2026 güncel TDK Yazım Kılavuzu değişikliklerini, de/ki/mi yazımını, büyük harfleri ve birleşik sözcükleri öğretir.","v":1,"sv":"sunu-yazim-kurallari.html","pe":1,"pt":1},{"s":7,"sl":"sozel-mantik-ve-muhakeme","ad":"Sözel Mantık ve Muhakeme","kat":"Mantık & Görsel","oz":"Verilen öncüllerden tablo kurarak sıralama, eşleştirme, yön-konum ve kesinlik/olasılık çıkarımları yapma becerisini geliştirir.","v":0,"sv":"","pe":0,"pt":0},{"s":7,"sl":"tablo-grafik-ve-gorsel-okuma","ad":"Tablo, Grafik ve Görsel Okuma","kat":"Mantık & Görsel","oz":"Sütun, çizgi ve daire grafikleri ile tablo ve afiş verilerini doğru okuma, karşılaştırma ve çıkarım yapma becerisini kazandırır.","v":0,"sv":"","pe":0,"pt":0},{"s":8,"sl":"fiilimsiler","ad":"Fiilimsiler","kat":"Dil Bilgisi","oz":"Fiil kök veya gövdelerine belirli ekler getirilerek cümlede isim, sıfat ve zarf görevinde kullanılan sözcükleri tanır ve ayırt eder.","v":1,"sv":"sunu-fiilimsiler.html","pe":1,"pt":1},{"s":8,"sl":"cumlenin-ogeleri","ad":"Cümlenin Ögeleri","kat":"Dil Bilgisi","oz":"Cümlenin temel ve yardımcı ögelerini doğru sorularla, söz öbeklerini parçalamadan tespit eder.","v":1,"sv":"sunu-cumlenin-ogeleri.html","pe":1,"pt":1},{"s":8,"sl":"fiilde-cati","ad":"Fiilde Çatı","kat":"Dil Bilgisi","oz":"Fiilleri öznesine göre (etken-edilgen) ve nesnesine göre (geçişli-geçişsiz) inceler; isim cümlelerinde çatı aranmayacağını bilir.","v":0,"sv":"","pe":0,"pt":0},{"s":8,"sl":"cumlede-vurgu","ad":"Cümlede Vurgu","kat":"Dil Bilgisi","oz":"Fiil ve isim cümlelerinde, soru cümlelerinde ve 'mi, de' kullanımlarında vurgulanan ögeyi doğru belirler.","v":0,"sv":"","pe":0,"pt":0},{"s":8,"sl":"cumle-turleri","ad":"Cümle Türleri","kat":"Dil Bilgisi","oz":"Cümleleri yüklemin türüne, ögelerin dizilişine, anlamına ve yapısına göre inceler.","v":0,"sv":"","pe":0,"pt":0},{"s":8,"sl":"yapisal-anlatim-bozukluklari","ad":"Yapısal Anlatım Bozuklukları","kat":"Dil Bilgisi","oz":"Özne-yüklem uyumsuzluğu, öge eksikliği, tamlama, ek ve çatı uyuşmazlığı gibi dil bilgisine dayalı anlatım bozukluklarını tespit eder ve düzeltir.","v":0,"sv":"","pe":0,"pt":0},{"s":8,"sl":"anlamsal-anlatim-bozukluklari","ad":"Anlamsal Anlatım Bozuklukları","kat":"Dil Bilgisi","oz":"Gereksiz, çelişen, yanlış anlamda ve yanlış yerde kullanılan sözcüklerden doğan anlatım bozukluklarını bulur ve düzeltir.","v":0,"sv":"","pe":0,"pt":0},{"s":8,"sl":"sozcukte-anlam","ad":"Sözcükte Anlam","kat":"Anlam Bilgisi","oz":"Sözcüklerin bağlam içinde kazandığı gerçek, yan, mecaz, terim anlamları ile çok anlamlılık ve söz öbeklerini inceler.","v":0,"sv":"","pe":0,"pt":0},{"s":8,"sl":"sozcukler-arasi-anlam-iliskileri","ad":"Sözcükler Arası Anlam İlişkileri","kat":"Anlam Bilgisi","oz":"Sözcükler arasındaki eş, yakın, zıt, eş sesli, somut-soyut, genel-özel ve nicel-nitel anlam ilişkilerini kavratır.","v":0,"sv":"","pe":0,"pt":0},{"s":8,"sl":"deyimler-atasozleri-ve-ozdeyisler","ad":"Deyimler, Atasözleri ve Özdeyişler","kat":"Anlam Bilgisi","oz":"Kalıplaşmış söz gruplarından deyim, atasözü ve özdeyişlerin anlam özelliklerini, farklarını ve bağlama uygun kullanımlarını öğretir.","v":0,"sv":"","pe":0,"pt":0},{"s":8,"sl":"cumlede-anlam","ad":"Cümlede Anlam","kat":"Anlam Bilgisi","oz":"Neden-sonuç, amaç-sonuç, koşul, öznel-nesnel anlatım, karşılaştırma, örtülü anlam ve duygu bildiren cümleleri çözümler.","v":0,"sv":"","pe":0,"pt":0},{"s":8,"sl":"gecis-ve-baglanti-ifadeleri","ad":"Geçiş ve Bağlantı İfadeleri","kat":"Anlam Bilgisi","oz":"Metinde düşüncenin yönünü değiştiren, destekleyen, açıklayan, özetleyen ve önem belirten geçiş ifadelerinin işlevlerini öğretir.","v":0,"sv":"","pe":0,"pt":0},{"s":8,"sl":"parcada-anlam","ad":"Parçada Anlam","kat":"Metin & Şiir","oz":"Paragrafta konu, ana düşünce, yardımcı düşünceler, metin yapısı, anlatım biçimleri ve düşünceyi geliştirme yollarını kavratır.","v":0,"sv":"","pe":0,"pt":0},{"s":8,"sl":"noktalama-isaretleri","ad":"Noktalama İşaretleri","kat":"Yazım & Noktalama","oz":"Noktalama işaretlerinin cümledeki görevlerini kavrar, anlam karışıklığını önleyen doğru kullanımı seçer.","v":1,"sv":"sunu-noktalama-isaretleri.html","pe":1,"pt":1},{"s":8,"sl":"yazim-kurallari","ad":"Yazım Kuralları","kat":"Yazım & Noktalama","oz":"2023-2026 güncel TDK Yazım Kılavuzu'na göre büyük harf, birleşik sözcük, ek ve bağlaç yazımlarını doğru uygular.","v":1,"sv":"sunu-yazim-kurallari.html","pe":1,"pt":1},{"s":8,"sl":"metin-turleri","ad":"Metin Türleri","kat":"Metin & Şiir","oz":"Düşünce, olay ve yaşam merkezli metin türlerini ayırıcı özelliklerine göre tanır ve karşılaştırır.","v":0,"sv":"","pe":0,"pt":0},{"s":8,"sl":"soz-sanatlari","ad":"Söz Sanatları","kat":"Metin & Şiir","oz":"Benzetme, kişileştirme, konuşturma, abartma ve karşıtlık sanatlarını dizelerde ve cümlelerde doğru belirler.","v":0,"sv":"","pe":0,"pt":0},{"s":8,"sl":"sozel-mantik-ve-muhakeme","ad":"Sözel Mantık ve Muhakeme","kat":"Mantık & Görsel","oz":"Verilen öncüllerden tablo ve şema kurarak sıralama, eşleştirme ve kesin çıkarım sorularını çözer.","v":0,"sv":"","pe":0,"pt":0},{"s":8,"sl":"tablo-grafik-ve-gorsel-okuma","ad":"Tablo, Grafik ve Görsel Okuma","kat":"Mantık & Görsel","oz":"Tablo, sütun-çizgi-daire grafiği ve infografik verilerini doğru yorumlayarak sayısal ve sözel çıkarımlar yapar.","v":0,"sv":"","pe":0,"pt":0}];

  function norm(s) {
    return String(s || '')
      .replace(/İ/g, 'i').replace(/I/g, 'i').replace(/ı/g, 'i')
      .replace(/Ş/g, 's').replace(/ş/g, 's')
      .replace(/Ğ/g, 'g').replace(/ğ/g, 'g')
      .replace(/Ü/g, 'u').replace(/ü/g, 'u')
      .replace(/Ö/g, 'o').replace(/ö/g, 'o')
      .replace(/Ç/g, 'c').replace(/ç/g, 'c')
      .replace(/Â/g, 'a').replace(/â/g, 'a')
      .replace(/Î/g, 'i').replace(/î/g, 'i')
      .replace(/Û/g, 'u').replace(/û/g, 'u')
      .toLowerCase();
  }

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function aktifSinifBul() {
    const m = location.pathname.match(/turkce-([5678])\//);
    return m ? +m[1] : 0;
  }

  function stilEkle() {
    if (document.getElementById('ktAramaStil')) return;
    const st = document.createElement('style');
    st.id = 'ktAramaStil';
    st.textContent = `
      .kta-wrap{margin:0 0 16px;background:var(--surface,#fff);border:1px solid var(--border,#e2e8f0);border-radius:14px;padding:12px 14px;box-shadow:var(--shadow,0 5px 18px rgba(15,23,42,.05))}
      .kta-ust{display:flex;flex-wrap:wrap;align-items:center;gap:8px}
      .kta-giris-kap{position:relative;flex:1 1 280px;display:flex;align-items:center}
      .kta-ikon{position:absolute;left:12px;font-size:.95rem;pointer-events:none;opacity:.72}
      .kta-input{width:100%;min-height:42px;padding:8px 38px 8px 36px;border-radius:11px;border:1.5px solid var(--border,#cbd5e1);background:var(--surface-2,#f8fafc);color:var(--text,#0f172a);font-size:.89rem;font-weight:600;font-family:inherit;outline:none;transition:border-color .13s,box-shadow .13s}
      .kta-input::placeholder{color:var(--muted,#64748b);font-weight:500}
      .kta-input:focus{border-color:var(--primary,#0f766e);box-shadow:0 0 0 3px var(--primary-soft,rgba(15,118,110,.14))}
      .kta-temizle{position:absolute;right:8px;width:28px;height:28px;border:0;border-radius:8px;background:transparent;color:var(--muted,#64748b);font-weight:800;cursor:pointer;display:none;align-items:center;justify-content:center}
      .kta-temizle.goster{display:inline-flex}
      .kta-temizle:hover{background:var(--border,#e2e8f0);color:var(--text,#0f172a)}
      .kta-siniflar{display:flex;flex-wrap:wrap;gap:6px}
      .kta-hap{border:1px solid var(--border,#cbd5e1);background:var(--surface-2,#f8fafc);color:var(--muted,#475569);border-radius:999px;padding:5px 11px;min-height:34px;font-size:.78rem;font-weight:700;cursor:pointer;font-family:inherit}
      .kta-hap:hover{border-color:var(--primary,#0f766e);color:var(--text,#0f172a)}
      .kta-hap[aria-pressed="true"]{background:var(--primary,#0f766e);border-color:var(--primary,#0f766e);color:#fff}
      .kta-sonuc{margin-top:12px;padding-top:12px;border-top:1px solid var(--border,#e2e8f0);display:none}
      .kta-sonuc.acik{display:block}
      .kta-bilgi{display:flex;justify-content:space-between;align-items:center;gap:8px;font-size:.8rem;color:var(--muted,#475569);margin-bottom:10px;flex-wrap:wrap}
      .kta-liste{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;max-height:460px;overflow-y:auto;padding-right:2px}
      .kta-kart{background:var(--surface-2,#f8fafc);border:1px solid var(--border,#e2e8f0);border-radius:12px;padding:11px 13px;display:flex;flex-direction:column;gap:6px}
      .kta-kart.vitrin{border-color:rgba(15,118,110,.45)}
      .kta-k-ust{display:flex;flex-wrap:wrap;align-items:center;gap:6px}
      .kta-roz{font-size:.7rem;font-weight:800;padding:2px 8px;border-radius:999px;background:var(--primary,#0f766e);color:#fff}
      .kta-roz.lgs{background:#b45309}
      .kta-kat{font-size:.7rem;font-weight:700;padding:2px 8px;border-radius:999px;background:var(--primary-soft,#f0fdfa);color:var(--primary,#0f766e)}
      .kta-dur{font-size:.7rem;font-weight:700;padding:2px 8px;border-radius:999px;margin-left:auto}
      .kta-dur.ok{background:var(--ok-soft,#ecfdf5);color:var(--ok,#059669)}
      .kta-dur.kilit{background:var(--lock-soft,#f1f5f9);color:var(--lock,#64748b)}
      .kta-kart h4{margin:0;font-size:.94rem;line-height:1.25;color:var(--text,#0f172a)}
      .kta-kart p{margin:0;font-size:.78rem;color:var(--muted,#475569)}
      .kta-aks{display:flex;flex-wrap:wrap;gap:6px;margin-top:4px}
      .kta-btn{display:inline-flex;align-items:center;gap:4px;padding:5px 9px;min-height:32px;border-radius:8px;border:1px solid var(--border,#cbd5e1);background:var(--surface,#fff);color:var(--text,#0f172a);font-size:.76rem;font-weight:700;text-decoration:none;white-space:nowrap}
      .kta-btn:hover{border-color:var(--primary,#0f766e)}
      .kta-btn.ana{background:var(--primary,#0f766e);border-color:var(--primary,#0f766e);color:#fff}
      .kta-bos{padding:14px;text-align:center;font-size:.86rem;color:var(--muted,#475569)}
      @media (max-width:780px){.kta-liste{grid-template-columns:1fr}}
      @media (max-width:520px){.kta-wrap{padding:10px 11px}.kta-siniflar{width:100%}}
    `;
    document.head.appendChild(st);
  }

  function baslat() {
    const hedef = document.querySelector('.module-bar') || document.querySelector('.grade-bar');
    if (!hedef || document.getElementById('ktAramaKutusu')) return;
    stilEkle();

    const aktifSinif = aktifSinifBul();
    let secSinif = 0; // 0 = Tümü

    const kapsayici = document.createElement('section');
    kapsayici.id = 'ktAramaKutusu';
    kapsayici.className = 'kta-wrap';
    kapsayici.setAttribute('aria-label', '5–8. sınıf Türkçe akıllı konu arama');
    kapsayici.innerHTML = `
      <div class="kta-ust">
        <div class="kta-giris-kap">
          <span class="kta-ikon" aria-hidden="true">🔍</span>
          <input type="search" id="ktaInput" class="kta-input" placeholder="5–8. sınıf tüm konularda ara… (ör. fiilimsiler, kesme işareti, zarflar, ses olayları)" autocomplete="off" aria-label="Konu ara" />
          <button type="button" id="ktaTemizle" class="kta-temizle" aria-label="Aramayı temizle">✕</button>
        </div>
        <div class="kta-siniflar" role="group" aria-label="Arama sınıf filtresi">
          <button type="button" class="kta-hap" data-kta-sf="0" aria-pressed="true">Tümü (${INDEKS.length})</button>
          <button type="button" class="kta-hap" data-kta-sf="5" aria-pressed="false">5. Sınıf</button>
          <button type="button" class="kta-hap" data-kta-sf="6" aria-pressed="false">6. Sınıf</button>
          <button type="button" class="kta-hap" data-kta-sf="7" aria-pressed="false">7. Sınıf</button>
          <button type="button" class="kta-hap" data-kta-sf="8" aria-pressed="false">8. Sınıf LGS</button>
        </div>
      </div>
      <div class="kta-sonuc" id="ktaSonuc" aria-live="polite"></div>
    `;
    hedef.insertAdjacentElement('afterend', kapsayici);

    const inp = document.getElementById('ktaInput');
    const clr = document.getElementById('ktaTemizle');
    const out = document.getElementById('ktaSonuc');

    const hazir = INDEKS.map(k => ({
      ...k,
      _ara: norm(k.ad + ' ' + k.kat + ' ' + k.oz + ' ' + k.s + '. sinif')
    }));

    function ciz() {
      const ham = inp.value.trim();
      clr.classList.toggle('goster', ham.length > 0);
      if (!ham && secSinif === 0) {
        out.classList.remove('acik');
        out.innerHTML = '';
        return;
      }
      const kelimeler = norm(ham).split(/\s+/).filter(Boolean);
      const sonuclar = hazir.filter(k => {
        if (secSinif && k.s !== secSinif) return false;
        return kelimeler.every(w => k._ara.indexOf(w) !== -1);
      }).sort((a, b) => {
        // Aktif sinif once, sonra vitrin, sonra sinif sirasi
        const aAkt = a.s === aktifSinif ? 0 : 1;
        const bAkt = b.s === aktifSinif ? 0 : 1;
        if (aAkt !== bAkt) return aAkt - bAkt;
        if (b.v !== a.v) return b.v - a.v;
        return a.s - b.s;
      });

      out.classList.add('acik');
      if (!sonuclar.length) {
        out.innerHTML = '<div class="kta-bos">“<b>' + esc(ham) + '</b>” için eşleşen konu bulunamadı. Başka bir anahtar sözcük deneyin (ör. <i>noktalama, zarflar, fiilimsiler, anlam</i>).</div>';
        return;
      }

      const kartlar = sonuclar.slice(0, 24).map(k => {
        const kok = '../turkce-' + k.s + '/';
        let aks = '';
        if (k.v) {
          aks += '<a class="kta-btn" href="' + kok + (k.sv ? k.sv : 'sunular.html') + '">📽️ Sunu</a>';
          aks += '<a class="kta-btn ana" href="' + kok + 'cevrimici-etkinlikler/' + k.sl + '.html">🧩 Etkinlik</a>';
          if (k.pe) {
            aks += '<a class="kta-btn" href="' + kok + 'pdf-etkinlikler/pdf/' + k.sl + '-cevapsiz.pdf" download>📄 PDF</a>';
            aks += '<a class="kta-btn" href="' + kok + 'pdf-etkinlikler/pdf/' + k.sl + '-cevapli.pdf" download>✓ Cevaplı</a>';
          }
          if (k.pt) {
            aks += '<a class="kta-btn" href="' + kok + 'pdf-testler/pdf/' + k.sl + '-test-1.pdf" download>📝 PDF Test</a>';
          }
          aks += '<a class="kta-btn" href="' + kok + 'interaktif-testler/' + k.sl + '.html">✅ İnteraktif Test</a>';
        } else {
          aks += '<a class="kta-btn ana" href="../index.html#giris">🔒 Öğrenci Panelinde Aç →</a>';
          aks += '<a class="kta-btn" href="' + kok + 'etkinlik-ve-testler.html">Sınıf Merkezi</a>';
          aks += '<a class="kta-btn" href="' + kok + 'sunular.html">Sunular</a>';
        }
        return '<article class="kta-kart' + (k.v ? ' vitrin' : '') + '">' +
          '<div class="kta-k-ust">' +
            '<span class="kta-roz' + (k.s === 8 ? ' lgs' : '') + '">' + (k.s === 8 ? '8. Sınıf LGS' : k.s + '. Sınıf') + '</span>' +
            '<span class="kta-kat">' + esc(k.kat) + '</span>' +
            '<span class="kta-dur ' + (k.v ? 'ok' : 'kilit') + '">' + (k.v ? '✓ Ücretsiz Açık' : '🔒 Panelde') + '</span>' +
          '</div>' +
          '<h4>' + esc(k.ad) + '</h4>' +
          '<p>' + esc(k.oz) + '</p>' +
          '<div class="kta-aks">' + aks + '</div>' +
        '</article>';
      }).join('');

      const fazlaNot = sonuclar.length > 24 ? ' (ilk 24 sonuç gösteriliyor; aramayı daraltabilirsiniz)' : '';
      out.innerHTML = '<div class="kta-bilgi"><span><b>' + sonuclar.length + '</b> konu bulundu' + fazlaNot + '</span><span>İpucu: Kısayol <b>/</b> ile ara, <b>Esc</b> ile kapat</span></div><div class="kta-liste">' + kartlar + '</div>';
    }

    inp.addEventListener('input', ciz);
    clr.addEventListener('click', function () { inp.value = ''; secSinif = 0; kapsayici.querySelectorAll('[data-kta-sf]').forEach(b => b.setAttribute('aria-pressed', b.dataset.ktaSf === '0' ? 'true' : 'false')); ciz(); inp.focus(); });
    kapsayici.addEventListener('click', function (e) {
      const b = e.target.closest('[data-kta-sf]');
      if (!b) return;
      secSinif = +b.dataset.ktaSf;
      kapsayici.querySelectorAll('[data-kta-sf]').forEach(x => x.setAttribute('aria-pressed', x === b ? 'true' : 'false'));
      ciz();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === '/' && document.activeElement !== inp && !/INPUT|TEXTAREA|SELECT/.test((document.activeElement || {}).tagName || '')) {
        e.preventDefault(); inp.focus();
      } else if (e.key === 'Escape' && (document.activeElement === inp || out.classList.contains('acik'))) {
        inp.value = ''; secSinif = 0;
        kapsayici.querySelectorAll('[data-kta-sf]').forEach(b => b.setAttribute('aria-pressed', b.dataset.ktaSf === '0' ? 'true' : 'false'));
        ciz(); inp.blur();
      }
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', baslat);
  else baslat();
})();
