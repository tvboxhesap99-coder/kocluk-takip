/* Belgelerin görünümü. Her işlev, soru penceresinin üst bölümüne konan HTML'i verir. */
const soz = (k, ...p) => `<figure class="b-soz"><img src="gorsel/${k}.webp" alt=""><blockquote>${p.map(x => `<p>${x}</p>`).join('')}</blockquote><figcaption>${KISI[k].ad}, ${KISI[k].rol}</figcaption></figure>`;

const BELGE = {
  kayit: () => `<div class="b-form"><h4>Kapı kayıt defteri</h4><p>17 Nisan Cuma</p>
    <table><tr><th>Saat</th><th>Kayıt</th></tr>
    <tr><td>15.05</td><td>Ziyaretçi girişi: Nejat Tunç (gezi otobüsü)</td></tr>
    <tr><td>15.10</td><td>Son ders bitti</td></tr>
    <tr class="cizik"><td>15.20</td><td>Ziyaretçi girişi: K. V. (televizyon)</td></tr>
    <tr class="cizik"><td>15.35</td><td>Ziyaretçi çıkışı: K. V.</td></tr>
    <tr><td>15.42</td><td>Çıkış: Burak Hoca</td></tr>
    <tr><td>16.28</td><td>Ziyaretçi çıkışı: Nejat Tunç</td></tr></table></div>`,

  ses: () => `<div class="b-telefon"><div class="t-ust"><img src="gorsel/burak.webp" alt=""><div><b>7-B Proje Grubu</b><small>Burak Hoca, dün 18.58</small></div></div>
    <button type="button" class="t-ses" data-ses="kayit"><span class="t-oynat" aria-hidden="true"></span><span class="t-dalga" aria-hidden="true">${Array.from({ length: 34 }, (_, i) => `<i style="height:${18 + Math.abs(Math.sin(i * 1.7) * 52 + Math.sin(i * .6) * 26) | 0}%"></i>`).join('')}</span><span class="t-sure">0.19</span><span class="gizle">Ses kaydını dinle</span></button>
    <details><summary>Yazılı hâlini oku</summary><p>${SESMETNI}</p></details></div>`,

  zarf: q => `<div class="b-zarf"><div class="z-kart"><div class="z-ust"><span>Şehri Okumak</span><b>Zarf ${q.zarf}</b></div>
    <p>${({ 4: 'Sevgili 7-B, şehir de bir metindir; okumasını bilene çok şey anlatır. Dokuz zarfın her birinde bir soru var. Doğru seçeneğin yanındaki harfi saklayın. Dokuz harf birleşince son dersimizin yeri ortaya çıkacak.',
      7: 'Eski defterdeki dizeler yüz yılı aşkın süre önce yazıldı. Raycı Halil, köprülerle ve ırmaklarla konuşur gibi yazardı.',
      2: 'Saat bize şimdiyi gösterir. Bir işin ne zaman başladığını, ne zaman bittiğini ise sözcükler söyler.',
      9: 'Köprüde durun, iki yakaya da bakın. Bir düşünceyi anlatmanın da birden çok yolu vardır.',
      5: 'Bu han bir zamanlar kervanları ağırlardı, şimdi hikâyeleri ağırlıyor.',
      1: 'Irmağın kıyısında biraz oturun. Her hikâye bir yerde, bir zamanda, birinin başından geçer.',
      8: 'Taşlar yanlış dizilirse kale yıkılır, harfler yanlış dizilirse anlam.',
      3: 'Bir sözün kime ve hangi zamana ait olduğunu, sonundaki küçük ekler söyler.',
      6: 'Bir sözcüğün birden çok yüzü olabilir. Hangi yüzüyle baktığını cümle gösterir.' })[q.zarf]}</p></div></div>`,

  tutanak: () => `<div class="b-form daktilo"><h4>İfade tutanağı</h4><p>18 Nisan Cumartesi, 09.50, Konakoğlu Mahallesi</p><p>“Ben alt katta otururum. Dün ikindi ezanından hemen sonra yukarıdan gürültü geldi. Pencereye çıktım.”</p></div>`,
  not: () => `<p class="b-ustnot">Kapının altından atılmış, imzasız bir not. Bilgisayarda yazılıp basılmış.</p>`,

  gunluk: () => `<div class="b-defter el"><p>16 Nisan Perşembe</p><p>Bugün o adam yine aradı. Sesi tatlı, niyeti acı. Defteri istiyor; ben ise onu ait olduğu yere vereceğim. Raycı Halil’in yüz yıllık sesi bir vitrinin arkasında, tek kişinin evinde susmamalı.</p><p>Korkmuyorum desem yalan olur. Yine de kararımı verdim: Defteri pazartesi günü 7-B ile birlikte müzeye teslim edeceğiz. Son dersimiz bu olacak.</p></div>`,

  riza: () => soz('riza', 'Niyetim kötü değildi. Dükkâna gelen kibar bir adam anlattıkça anlattı, ben de dalgınlıkla cönkten söz ediverdim. Keşke dilimi tutsaydım.'),
  hesap: () => `<div class="b-hesap el2"><table><tr><th>Tarih</th><th>Açıklama</th><th>Tutar</th></tr><tr><td>9 Nisan</td><td>Eski harita, 2 adet</td><td>450 TL</td></tr><tr class="vurgu"><td>12 Nisan</td><td>K. V., “çekim kirası”</td><td>20.000 TL</td></tr><tr><td>14 Nisan</td><td>Kira borcu ödendi</td><td>−18.500 TL</td></tr></table></div>`,

  hasan: () => soz('hasan', 'Bakır ısındı mı beklemeyeceksin, soğuyunca çekiç işlemez.'),
  siparis: () => `<p class="b-ustnot">Burak Hoca’nın kırmızı kalemle yazdığı not. Hasan Usta’nın çayı üstüne dökülmüş.</p>`,

  cemal: () => soz('cemal', 'İnce uzun, bakır bir kutu vardı elinde. Bir de anahtar. Anahtarı kıyıdaki taşın üstüne koydu. Düşürmedi, bıraktı.'),
  levha: () => `<div class="b-levha"><h4>Demir Köprü</h4><p>Demir Köprü, Ceyhan Nehri’nin iki yakasını birbirine bağlar. Yapımına 1937’de başlanmış, köprü 1942’de hizmete açılmıştır. Yaklaşık 140 metre uzunluğundadır; taşıyıcı bölümleri çeliktendir.</p><p>Irmağın iki yakasında büyüyen birkaç kuşak bu köprüden geçmiştir. Demir Köprü bugün şehrin simgelerinden biri sayılır.</p></div>`,

  rapor: () => `<div class="b-form"><h4>Yazma eser inceleme raporu</h4><p>Hazırlayan: Dr. Selin Karaca. 6 Nisan.</p><p>Eser: Raycı Halil cönkü. Durumu iyi. Aşağıdaki cümleler raporun değerlendirme bölümünden alınmıştır.</p></div>`,
  pano: () => `<div class="b-pano"><h4>Cönk</h4><p>Cönk, âşıkların ve meraklıların şiir, türkü, mâni ve dua yazdığı, uzunlamasına açılan deri kaplı bir defterdir. Biçimi yüzünden halk arasında “sığır dili” diye de anılır. Çoğunun sahibi bilinmez.</p><p>Ne var ki bu küçük defterler olmasaydı yüzlerce türkü, onu söyleyenle birlikte unutulup gidecekti.</p></div>`,

  mektup: () => `<div class="b-mektup"><p>Sayın Burak Bey,</p><p>Raycı Halil’in cönkünü satın almak isterim. Defterin değerini hâlâ bilmeyenler var, ben onlardan değilim. Fiyatı, koşulları, her şeyi konuşabiliriz. Er geç anlaşacağımıza inanıyorum; bu işler sabır ister.</p><p>Cevabınızı bekler, saygılar sunarım.</p><p class="imza">Haluk Erdem</p></div>`,
  tutanak2: () => `<div class="b-form daktilo"><h4>İfade tutanağı</h4><p>Haluk Erdem, 18 Nisan Cumartesi</p><p>Alya Duru ifadeyi telefonuna hızla yazmış, bazı noktalama işaretleri eksik kalmış.</p><p>İmza: <span class="bos-imza"></span></p></div>`,

  fis: () => `<div class="b-cift"><div class="b-fis"><b>IRMAK ÇAY BAHÇESİ</b><span>17.04 Cuma &nbsp; 17.52</span><span>Masa: 6</span><hr><span class="ara"><i>Çay x 2</i><i>60,00</i></span><span class="ara"><i>TOPLAM</i><i>60,00 TL</i></span><hr><span>Yine bekleriz</span></div>
    <blockquote class="b-garson"><p>“Televizyoncu bey dün buradaydı. Karşısında gözlüklü, lacivert kazaklı biri vardı. O bey çayını içmeden kalktı, yanında ince uzun bir kutu taşıyordu.”</p><footer>Garson</footer></blockquote></div>`,
  dilizi: () => `<div class="b-not kucuk"><p>Defter <em>hala</em> sende, biliyorum. Polise gidersen <em>ergeç</em> öğrenirim, <em>herşey</em> biter.</p></div>`,

  kural: () => `<div class="b-kural"><h4>Emanet dolapları kullanım kuralları</h4><ol><li>Dolaplar en çok yetmiş iki saatliğine kiralanır.</li><li>Anahtarı kaybolan dolap, görevli eşliğinde açılır.</li><li>Kilidin şifresini yalnızca kiralayan kişi belirler.</li><li>Emniyet görevlileri, gişeye bilgi vererek dolabı açtırabilir.</li></ol></div>`,
  etiket: () => `<div class="b-etiket"><b>G-27</b><p class="el">Gara geldim, dolabı kiraladım, çantamı bıraktım. Pazartesi döneceğim, kapağı 7-B’yle açacağım.</p><p class="el kirmizi">Geçmişi say, geleceği say. Önce geçmiş!</p></div>`,
  kart: () => `<div class="b-kart"><img src="gorsel/kartpostal.webp" alt="Irmağın üzerinde çok gözlü bir taş köprüyü gösteren eski bir gravür"><div class="arka"><p class="el">Defteri demir yolunun sustuğu yere bıraktım. Orada saat hep aynı vakti gösterir, vagon hiç yol almaz; ama çocuklar her gün oradan dünyaya gider.</p><p class="el imza">B.</p></div></div>`,

  zaman: () => `<p class="b-ustnot">Alya Duru, tanıkların sözlerini kartlara yazmış. Sıraları karışmış.</p>`,
  veda: () => `<div class="b-defter el"><p>Sevgili 7-B,</p><p><b>(I)</b> Okumak, yalnızca harfleri seslendirmek değildir. <b>(II)</b> İyi bir okur, satırların arasındaki sessizliği de duyar. <b>(III)</b> Kaleleri gezerken surlardaki taşların arasına bakın. <b>(IV)</b> Sözcükler bazen söylediklerinden çok daha fazlasını anlatır. <b>(V)</b> Bu yüzden bir metni bitirince hemen kapatmayın, bir kez daha düşünün.</p></div>`,

  dondu: () => soz('dondu', 'Güler yüzüne kandık. Meğer her sakallıyı dedemiz sanmışız.'),
  turku: () => `<div class="b-turku"><p>Bahar geldi, yeşerdi Çukurova<br>Kale bekçi gibi durur tepede<br>Ceyhan küsmüş bana, hiç konuşmuyor<br>Bir damla gözyaşım ovayı sular</p><small>Âşık Veli</small></div>`,
  yusuf: () => soz('yusuf', 'Adam telefonda şöyle diyordu: “Dünyada bir eşi daha yok. Bu gece karar vermezseniz bir daha bulamazsınız.”'),
  ismail: () => soz('ismail', 'Gördüm. Saat sekizi geçiyordu. Gerisini komşudan duydum.'),
  varda: () => `<div class="b-levha"><h4>Misis Köprüsü</h4><p>Misis Köprüsü, Ceyhan Nehri’nin üzerindeki dokuz gözlü taş köprüdür. Roma Dönemi’nde, 4. yüzyılda yapıldığı kabul edilir. Sonraki yüzyıllarda birçok kez onarılmıştır.</p><p>Bir efsaneye göre Lokman Hekim, ölümsüzlük ilacının tarifini bu köprüde yitirmiştir. Halk köprüyü bu yüzden “Lokman Hekim Köprüsü” diye de anar.</p></div><p class="b-uyari el">Çok köprünün kenarına yaklaşmayınız.</p>`,
  km: () => `<div class="b-form"><h4>Araç takip kaydı: siyah cip, kiralayan KV Yapım</h4><table><tr><th>Gün</th><th>Yapılan yol</th></tr><tr><td>16 Nisan Perşembe</td><td>88 km</td></tr><tr><td>17 Nisan Cuma, gündüz</td><td>9 km</td></tr><tr class="vurgu"><td>17 Nisan Cuma, 19.30’dan sonra</td><td>39 km</td></tr><tr><td>18 Nisan Cumartesi</td><td>26 km</td></tr></table>
    <table class="uzak"><tr><th>Yol</th><th>Uzaklık</th></tr><tr><td>Ceyhan – Misis</td><td>25 km</td></tr><tr><td>Misis – Sirkeli</td><td>14 km</td></tr><tr><td>Misis – Adana</td><td>30 km</td></tr><tr><td>Misis – Dumlu</td><td>36 km</td></tr><tr><td>Misis – Yumurtalık</td><td>59 km</td></tr></table></div>`,
  kapi: () => `<div class="b-kapi"><button type="button" class="t-ses" data-ses="kapi"><span class="t-oynat" aria-hidden="true"></span><span class="t-dalga" aria-hidden="true">${Array.from({ length: 26 }, (_, i) => `<i style="height:${18 + Math.abs(Math.sin(i * 1.3) * 50 + Math.sin(i * .5) * 28) | 0}%"></i>`).join('')}</span><span class="t-sure">0.14</span><span class="gizle">Kapının ardındaki sesi dinle</span></button><p>“Kim o? Daha önce de biri ‘Polisiz.’ dedi. Kapının altından bir not attı, notta üç yazım yanlışı vardı. Bu kez üç sorum var. Doğru cevap verene açarım.”</p></div>`
};
