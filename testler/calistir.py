"""Koçluk Takip · yayın öncesi kontrol.
Siteyi bilgisayarda açar; ziyaretçi, öğrenci, veli ve öğretmen ekranlarını örnek veriyle gezer.
Gerçek Firebase'e ve gerçek öğrenci kayıtlarına hiç bağlanmaz.

Çalıştırma:  pip install playwright && playwright install chromium
             python testler/calistir.py
"""
import functools, http.server, os, pathlib, re, sys, threading
from playwright.sync_api import sync_playwright

KOK = pathlib.Path(__file__).resolve().parent.parent
SAHTE = (KOK / 'testler/sahte-firebase.js').read_text(encoding='utf-8')
CIKTI = os.environ.get('EKRAN')  # verilirse ekran görüntüleri bu klasöre kaydedilir
hatalar, sayi = [], 0


def kontrol(ad, sart, ek=''):
    global sayi
    sayi += 1
    print(('  tamam  ' if sart else '  HATA   ') + ad + ('' if sart else f'  → {ek}'))
    if not sart:
        hatalar.append(f'{ad} {ek}')


class Sunucu(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass


srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Sunucu, directory=str(KOK)))
threading.Thread(target=srv.serve_forever, daemon=True).start()
ADRES = f'http://127.0.0.1:{srv.server_port}/'
TEL, PC = {'width': 390, 'height': 844}, {'width': 1280, 'height': 860}


class Ekran:
    def __init__(self, tarayici, boy, rol=None, kopuk=False):
        self.kopuk, self.js = kopuk, []
        self.c = tarayici.new_context(viewport=boy, is_mobile=boy is TEL, has_touch=boy is TEL, locale='tr-TR',
                                      timezone_id='Europe/Istanbul', reduced_motion='reduce', service_workers='block')
        if rol:
            self.c.add_init_script(f"localStorage.setItem('sahte_rol','{rol}');localStorage.setItem('kt_oturum','1')")
        self.c.add_init_script('window.print=()=>{}')
        self.p = self.c.new_page(); self.p.set_default_timeout(10000)
        self.p.on('pageerror', lambda e: self.js.append(str(e)[:200]))
        self.c.route('**/*', self.yol)

    def yol(self, r):
        u = r.request.url
        if '/fb/firebase-' in u:
            if self.kopuk:
                return r.abort()
            return r.fulfill(content_type='text/javascript', body=SAHTE if '-app-' in u else '')
        return r.continue_() if u.startswith(ADRES) else r.abort()

    def git(self, yol=''):
        self.p.goto(ADRES + yol, wait_until='domcontentloaded')

    def tasma(self):
        return self.p.evaluate('document.documentElement.scrollWidth-innerWidth')

    def pencereKapat(self):
        for _ in range(4):
            d = self.p.locator('.rz-kutlama button, .n80-kutlama button').filter(has_text=re.compile('Kapat|Devam|Tamam|Harika'))
            if not d.count() or not d.first.is_visible():
                break
            d.first.click(); self.p.wait_for_timeout(400)
        d = self.p.get_by_role('button', name='Daha sonra')
        if d.count() and d.first.is_visible():
            d.first.click(); self.p.wait_for_timeout(400)

    def cek(self, ad):
        if CIKTI:
            os.makedirs(CIKTI, exist_ok=True)
            self.p.screenshot(path=f'{CIKTI}/{ad}.png')


with sync_playwright() as pw:
    chrome = '/usr/bin/google-chrome'
    b = pw.chromium.launch(executable_path=chrome if os.path.exists(chrome) else None)

    print('Dosyalar')
    sayfalar = sorted(x.name for x in KOK.glob('*.html') if not x.name.startswith('google'))
    for s in sayfalar:
        m = re.sub(r'<script(?![^>]*src=)[\s\S]*?</script>', '', (KOK / s).read_text(encoding='utf-8'))
        yok = {y for y in re.findall(r'(?:href|src)="(?!https?:|mailto:|tel:|data:|#|\$)([^"#?]+)', m) if not (KOK / y.lstrip('/')).exists() and y != '/'}
        kontrol(f'{s}: bağlantılar var', not yok, str(yok))
    kontrol('cevaplı soru dosyası depoda yok', not (KOK / 'kutuphane-7.json').exists())

    print('Açık sayfalar')
    for boy, ad in ((TEL, 'telefon'), (PC, 'bilgisayar')):
        for s in sayfalar:
            e = Ekran(b, boy); e.git(s); e.p.wait_for_timeout(700)
            kontrol(f'{s} ({ad})', not e.js and e.tasma() <= 0, f'hata={e.js} taşma={e.tasma()}')
            e.c.close()

    print('Ziyaretçi')
    e = Ekran(b, TEL); e.git(); e.p.wait_for_timeout(900)
    kontrol('ana sayfa eksiksiz', e.p.locator('#sor').count() == 1 and e.p.locator('#raporlar').count() == 1)
    e.p.locator('.lp-demo-hero').click(); e.p.wait_for_timeout(700)
    kontrol('örnek panel açılıyor', not e.js, str(e.js)); e.c.close()

    print('Tanıtım filmi')
    kim = re.findall(r'data-film="([^"]*)"', (KOK / 'index.html').read_text(encoding='utf-8'))
    kontrol('film kimliği iki kopyada da aynı ve geçerli', len(kim) == 2 and kim[0] == kim[1] and re.fullmatch(r'[\w-]{11}', kim[0]), str(kim))
    for boy, ad in ((TEL, 'telefon'), (PC, 'bilgisayar')):
        e = Ekran(b, boy); yt = []; e.p.on('request', lambda r: yt.append(r.url) if 'youtube' in r.url or 'ytimg' in r.url else None)
        e.git(); e.p.wait_for_timeout(900); e.p.locator('#film').scroll_into_view_if_needed(); e.p.wait_for_timeout(500)
        kontrol(f'basılmadan YouTube yüklenmiyor ({ad})', not yt and e.p.locator('.film-kapak img').evaluate('i=>i.complete&&i.naturalWidth>0') and e.tasma() <= 0, str(yt)); e.cek('8-film-' + ad)
        e.p.locator('.film-kapak').click(); e.p.wait_for_timeout(300)
        kontrol(f'basınca oynatıcı açılıyor ({ad})', any('youtube-nocookie.com/embed/' + kim[0] in u for u in yt) and e.p.locator('.film-cerceve').is_visible() and not e.js, str(yt)); e.c.close()

    print('Bağlantı kopuk')
    e = Ekran(b, TEL, kopuk=True); e.git(); e.p.wait_for_timeout(6500)
    kontrol('ana sayfa yerinde kalıyor', e.p.locator('#sor').count() == 1 and 'Firebase' not in e.p.locator('#sayfa').inner_text())
    e.p.locator('.lp-giris').click(); e.p.wait_for_timeout(400)
    kontrol('girişte uyarı ve yeniden dene', e.p.locator('.gk-baglanti').is_visible()); e.cek('1-giris-baglanti-yok')
    e.kopuk = False; e.p.locator('.gk-baglanti button').click(); e.p.wait_for_timeout(900)
    kontrol('bağlantı gelince uyarı kalkıyor', not e.p.locator('.gk-baglanti').is_visible() and not e.js, str(e.js)); e.c.close()
    e = Ekran(b, TEL, rol='ogrenci', kopuk=True); e.git(); e.p.wait_for_timeout(6500)
    kontrol('oturumu açık kişiye bağlantı ekranı', e.p.locator('.gk-kopuk').is_visible()); e.cek('2-oturum-acik-baglanti-yok')
    e.kopuk = False; e.p.locator('.gk-kopuk button').click(); e.p.wait_for_timeout(1500)
    kontrol('yeniden deneyince panel açılıyor', 'Deniz' in e.p.locator('body').inner_text() and not e.js, str(e.js)); e.c.close()

    for rol, kad, sekme in (('ogrenci', 'deniz', 'ogrenci'), ('veli', 'velideniz', 'veli'), ('ogretmen', 'burak', 'ogretmen')):
        print('Rol:', rol)
        e = Ekran(b, TEL); e.git(); e.p.wait_for_timeout(700)
        e.p.locator('.lp-giris').click(); e.p.locator(f'[data-gtur={sekme}]').first.click(); e.p.wait_for_timeout(300)
        e.p.fill('#gKad', kad); e.p.fill('#gSifre', 'yanlis-sifre'); e.p.locator('#girisForm button[type=submit]').click(); e.p.wait_for_timeout(500)
        kontrol('yanlış şifre reddediliyor', 'yanlış' in e.p.locator('#girisDurum').inner_text())
        e.p.fill('#gSifre', 'ornek-sifre'); e.p.locator('#girisForm button[type=submit]').click(); e.p.wait_for_timeout(1500)
        kontrol('giriş yapılıyor', e.p.locator('.giris.lp').count() == 0 and not e.js, str(e.js)); e.c.close()
        for boy, ad in ((TEL, 'telefon'), (PC, 'bilgisayar')):
            e = Ekran(b, boy, rol=rol); e.git(); e.p.wait_for_timeout(1500); e.pencereKapat()
            L = e.p.evaluate("[...document.querySelectorAll('#tabs a[href^=\"#\"]')].filter(a=>!a.hidden).map(a=>a.getAttribute('href'))")
            kontrol(f'menü dolu ({ad}, {len(L)} sayfa)', len(L) >= 5)
            for h in L:
                e.js.clear(); e.p.evaluate('h=>{location.hash=h}', h); e.p.wait_for_timeout(350)
                n = len(e.p.locator('#sayfa').inner_text().strip())
                kontrol(f'{h} ({ad})', not e.js and n > 30 and e.tasma() <= 0, f'hata={e.js} yazı={n} taşma={e.tasma()}')
            if rol != 'ogretmen':
                for h in ('#hesaplar', '#ogrenciler', '#banka', '#sorular'):
                    e.p.evaluate('h=>{location.hash=h}', h); e.p.wait_for_timeout(250)
                    kontrol(f'{h} öğretmene özel ({ad})', 'Ece' not in e.p.locator('#sayfa').inner_text() and h not in L)
            e.c.close()

    print('İşe yaradı mı?')
    for boy, ad in ((PC, 'bilgisayar'), (TEL, 'telefon')):
        e = Ekran(b, boy, rol='ogretmen'); e.git('#konular'); e.p.wait_for_timeout(3500); e.pencereKapat()
        t = e.p.locator('.ek-kart').inner_text() if e.p.locator('.ek-kart').count() else ''
        # Elle hesap: Paragrafta Anlam önce 9/16, sonra 13/16; Rasyonel Sayılar önce 4/10, sonra 4/10
        kontrol(f'artan ve değişmeyen konu doğru ({ad})', all(x in t for x in ('%56', '9/16', '%81', '13/16', 'Arttı', '4/10', 'Belirgin değişim yok', '70 soru')) and not e.js, t[:500] + str(e.js))
        if e.p.locator('.ek-kart').count():
            e.p.locator('.ek-kart').scroll_into_view_if_needed(); e.p.evaluate("document.querySelector('.ek-kart').scrollIntoView({block:'start'});scrollBy(0,-90)"); e.p.wait_for_timeout(300); e.cek('4-ise-yaradi-mi-' + ad)
        e.c.close()
    e = Ekran(b, TEL, rol='veli'); e.git('#konular'); e.p.wait_for_timeout(1500)
    kontrol('veli bu kartı görmüyor', e.p.locator('.ek-kart').count() == 0); e.c.close()

    print('Koç araçları')
    e = Ekran(b, TEL, rol='ogrenci'); e.git(); e.p.wait_for_timeout(1500)
    kontrol('öğrenci koç araçlarını indirmiyor', e.p.evaluate("!window.KT_Koc&&!document.querySelector('script[src^=\"koc.js\"]')")); e.c.close()
    # Pazar 27 Aralık 2026, 20.00: hafta neredeyse bitti
    HAZIRLA = """async()=>{const f=firebase.firestore(),h='2026-12-21',P=[['MATEMATİK güncel konu'],['MATEMATİK eksik konu: Oran Orantı'],['FEN güncel konu'],['TÜRKÇE paket: Söz Sanatları, konu anlatımı'],['MATEMATİK eksik konu: Üslü İfadeler'],['DENEME (kursta 08.30)'],['TÜRKÇE paket: Test 1 + Test 2']].map((x,g)=>({e:x.map(a=>({a})),p:true,k:10,kt:true,...(g===1?{n:'Etüt 18.30 itibarıyla'}:{})}));
      for(const k of Object.keys(__VERI))if(/^(cizelgeHafta|cizelgeGun|calismalar)\//.test(k))delete __VERI[k];
      await f.doc('cizelgeHafta/o1_'+h).set({ogrenci:'o1',hafta:h,program:P,hedefler:[{m:'Her gün paragraf',t:false}]});
      const D=['tam','tam','tam','tam','yarim','tam','tam'];for(let g=0;g<7;g++)await f.doc('cizelgeGun/o1_'+h+'_'+g).set({ogrenci:'o1',hafta:h,gun:g,program:P[g],giris:{e:{0:{d:D[g],s:g===5?null:20}},p:{v:true,s:10},k:true,kt:{v:true,sy:15,dk:20},z:g===2?'Basınç':''},...(g<5?{onay:{durum:'onayli',kim:'veli'}}:{})});
      await f.doc('sinifListe/s1').set({ad:'7/B',ogrenciler:[{no:'12',ad:'Deniz ÖRNEK',kod:'AAAAA'},{no:'15',ad:'Can HAYALİ',kod:'BBBBB'}]});
      await f.doc('sonucKodAyar/aktif').set({kod:'ESKIKOD2',hafta:'2026-12-14'});await f.doc('sonucKod/ESKIKOD2').set({hafta:'2026-12-14',denemeler:[]});}"""
    for boy, ad in ((PC, 'bilgisayar'), (TEL, 'telefon')):
        e = Ekran(b, boy, rol='ogretmen'); e.c.clock.install(time='2026-12-27T17:00:00Z'); e.git('#bugun'); e.p.wait_for_timeout(1500); e.p.evaluate(HAZIRLA); e.p.wait_for_timeout(900); e.pencereKapat()
        t = e.p.locator('#sayfa').inner_text()
        kontrol(f'Bugün: taslak, mesaj ve bekleyen günler ({ad})', all(x in t for x in ('28 Aralık – 3 Ocak plan taslağı', 'haftalık veli mesajı hazır', '2 gün veli onayı bekliyor')) and e.tasma() <= 0, t[:600]); e.cek('5-bugun-' + ad)
        e.pencereKapat(); e.p.locator('summary', has_text='Mesajı gör').click(); e.p.evaluate("()=>{window.__kutu=document.querySelector('[data-kc-mesaj]');dispatchEvent(new HashChangeEvent('hashchange'))}"); e.p.wait_for_timeout(300)
        kontrol(f'kutu açmak sayfayı baştan çizmiyor ({ad})', e.p.evaluate("window.__kutu.isConnected&&window.__kutu.closest('details').open"))
        e.p.evaluate("document.querySelector('[data-kc-mesaj]').scrollIntoView({block:'center'})"); e.cek('5b-mesaj-' + ad); m = e.p.locator('[data-kc-mesaj]').input_value()
        # Elle hesap: 6 tam + 1 yarım = 6,5 / 7; onaylı 5 günde 100 etüt sorusu, 50 paragraf, 75 sayfa
        kontrol(f'veli mesajı sayıları doğru ({ad})', all(x in m for x in ('21–27 Aralık', '7 etütten 6,5', '100 etüt sorusu ve 50 paragraf', '75 sayfa', '5 gün çalıştı', '2 günün çizelgesi')), m)
        e.p.locator('[data-kc-mesaj]').fill('Kendi metnim'); kontrol(f'düzenlenen metin WhatsApp bağlantısına geçiyor ({ad})', 'Kendi%20metnim' in e.p.locator('[data-kc-wa]').get_attribute('href'))
        e.p.locator('#baslik').click() if e.p.locator('#baslik').is_visible() else None
        e.p.evaluate("document.activeElement.blur()"); e.p.locator('details summary', has_text='Pazar').click(); e.p.locator('details[open] [data-kc-gun]').click(); e.p.wait_for_timeout(400)
        kontrol(f'gün Bugün sayfasından onaylanıyor ({ad})', e.p.evaluate("(__VERI['cizelgeGun/o1_2026-12-21_6'].onay||{}).kim") == 'ogretmen')
        e.p.evaluate("location.hash='#plan'"); e.p.wait_for_timeout(500); e.p.locator('#kcTaslak summary').click(); e.p.wait_for_timeout(200)
        g = [e.p.locator(f'[data-kct=e{i}]').input_value() for i in range(7)]
        kontrol(f'biten konu ve paket yenileniyor, yarım kalan duruyor ({ad})', g[0] == 'MATEMATİK güncel konu' and g[1] == 'MATEMATİK eksik konu: Rasyonel Sayılar' and g[4] == 'MATEMATİK eksik konu: Üslü İfadeler' and g[3] == 'TÜRKÇE paket: Paragrafta Anlam, konu anlatımı + klasik sorular' and g[6] == 'TÜRKÇE paket: Paragrafta Anlam, Test 1 + Test 2' and g[5].startswith('DENEME'), str(g))
        kontrol(f'zorlandığı konu ve gün notu taslakta ({ad})', 'Basınç' in e.p.locator('.kc-neden').inner_text() and '18.30' in e.p.locator('[data-kct=n1]').input_value() and e.tasma() <= 0, str(e.tasma())); e.pencereKapat(); e.p.evaluate("document.querySelector('#kcTaslak').scrollIntoView();scrollBy(0,-90)"); e.p.wait_for_timeout(200); e.cek('6-taslak-' + ad)
        e.p.locator('[data-kct=e2]').fill('FEN güncel konu\nFEN test'); e.p.evaluate("document.activeElement.blur()"); e.p.evaluate("dispatchEvent(new HashChangeEvent('hashchange'))"); e.p.wait_for_timeout(200)
        kontrol(f'elle yapılan değişiklik kaybolmuyor ({ad})', 'FEN test' in e.p.locator('[data-kct=e2]').input_value())
        e.pencereKapat(); e.p.locator('[data-kc-onay]').click(); e.p.wait_for_timeout(500); w = e.p.evaluate("__VERI['cizelgeHafta/o1_2026-12-28']")
        kontrol(f'onay haftaya işliyor ({ad})', w and len(w['program'][2]['e']) == 2 and len(w['hedefler']) == 3 and w['program'][1]['n'] and e.p.evaluate("!!__VERI['soruTakip/o1_2026-12-28']") and not e.js, str(w) + str(e.js))
        # Optik Analiz'den aktarma: açan pencere yerel adreste, veri pencereler arasında geçer
        with e.c.expect_page() as y:
            e.p.evaluate("""()=>{window.__al=[];const w=window.open('/?aktar=1#sinifsonuc','kt');addEventListener('message',x=>{if(x.source!==w)return;__al.push(x.data);if(x.data.tur==='kt-aktar-hazir')w.postMessage({tur:'kt-aktar-veri',veri:{id:'optik-1',ad:'Türkçe Deneme (optik)',tarih:'2026-12-25',soru:4,anahtar:'ABCD',konular:['Ek','Ek','Kök','Kök'],uyarilar:[],siniflar:[{ad:'7-B',satirlar:[{no:'12',ad:'Deniz Örnek',c:'ABC-'},{no:'15',ad:'Can Hayali',c:'AACD'},{no:'99',ad:'<img src=x onerror=alert(1)>',c:'ABCD'}]},{ad:'7-A',satirlar:[{no:'1',ad:'X',c:'ABCD'}]}]}},location.origin)})}""")
        s2 = y.value; js2 = []; s2.on('pageerror', lambda x: js2.append(str(x))); s2.wait_for_timeout(1500); s2.evaluate(HAZIRLA); s2.wait_for_selector('#kcAktar'); s2.wait_for_timeout(500); t = s2.locator('#kcAktar').inner_text()
        kontrol(f'gelen deneme önizleniyor, yayınlanmıyor ({ad})', '7/B 2 öğrenci' in t and '7-A (1 öğrenci)' in t and '99' in t and s2.locator('#kcAktar img').count() == 0 and not s2.evaluate("Object.keys(__VERI).some(k=>k.startsWith('sinifDeneme/'))") and s2.evaluate('document.documentElement.scrollWidth-innerWidth') <= 0, t)
        kontrol(f'adres çubuğunda veri yok ({ad})', s2.url.endswith('/#sinifsonuc'), s2.url)
        if CIKTI: s2.screenshot(path=f'{CIKTI}/7-aktar-{ad}.png')
        [x.click() for x in s2.get_by_role('button', name='Daha sonra').all() if x.is_visible()]; s2.locator('#kcKoc').check(); s2.locator('[data-kc-yayinla]').click(); s2.wait_for_timeout(900)
        r = s2.evaluate("""()=>{const a=__VERI['sonucKodAyar/aktif'],k=__VERI['sonucKod/'+a.kod]||{},d=Object.entries(__VERI).filter(([k])=>k.startsWith('sinifDeneme/'));return{hafta:a.hafta,kod:a.kod,eski:'sonucKod/ESKIKOD2' in __VERI,den:(k.denemeler||[]).map(x=>[x.ad,x.liste.length]),say:d.length,yay:d[0]&&d[0][1].yayinda,acik:(__VERI['sonucAcik/aktif']||{}).anahtar,sure:((__VERI['sonucAcik/aktif']||{}).acilis||{seconds:0}).seconds-Date.now()/1000,koc:__VERI['denemeler/optik_optik-1_o1']}}""")
        kontrol(f'yayın: yeni hafta kodu, anahtar ve 24 saat ({ad})', r['hafta'] == '2026-12-21' and len(r['kod']) == 8 and not r['eski'] and r['den'] == [['Türkçe Deneme', 2]] and r['say'] == 1 and r['yay'] and r['acik'] == 'ABCD' and 86000 < r['sure'] <= 86400 and not js2, str(r) + str(js2) + s2.locator('#sayfa').inner_text()[:200])
        kontrol(f'koçluk denemesi konularıyla ekleniyor ({ad})', r['koc'] and r['koc']['dersler']['turkce'] == {'soru': 4, 'd': 3, 'y': 0, 'b': 1} and [(k['konu'], k['d'], k['b']) for k in r['koc']['konular']] == [('Ek', 2, 0), ('Kök', 1, 1)], str(r['koc']))
        e.c.close()

    print('Başvuru, aylık rapor, telafi testi')
    for boy, ad in ((TEL, 'telefon'), (PC, 'bilgisayar')):
        e = Ekran(b, boy); e.git(); e.p.wait_for_timeout(900); f = lambda: e.p.evaluate("Object.entries(__VERI).filter(([k])=>k.startsWith('sorular/')).map(x=>x[1])")
        e.p.fill('#lsAd', 'Ayla ÖRNEK'); e.p.fill('#lsIletisim', '0555 000 00 00'); e.p.select_option('#lsSinif', '8. sınıf (LGS)'); e.p.fill('#lsHedef', 'Fen lisesi'); e.p.select_option('#lsZaman', 'Hafta sonu'); e.p.check('#lsKvkk')
        e.p.locator('#lpSorForm').scroll_into_view_if_needed(); e.cek('9-form-' + ad); e.p.locator('#lpSorForm button').click(); e.p.wait_for_timeout(500); L = f()
        kontrol(f'ön görüşme mesajsız gönderiliyor ({ad})', len(L) == 1 and L[0]['soru'] == '[8. sınıf (LGS)] [Ön görüşme] Hedef: Fen lisesi · Uygun zaman: Hafta sonu' and set(L[0]) == {'ad', 'rol', 'iletisim', 'soru', 'durum', 'olusturma'} and 'Ön görüşme isteğiniz' in e.p.locator('#sor').inner_text() and e.tasma() <= 0, str(L)); e.c.close()
        e = Ekran(b, boy); e.git(); e.p.wait_for_timeout(900); e.p.select_option('#lsTur', 'soru')
        kontrol(f'soru seçilince görüşme alanları gizli ve mesaj zorunlu ({ad})', not e.p.locator('#lsHedef').is_visible() and e.p.locator('#lsSoru').evaluate('x=>x.required')); e.c.close()

        e = Ekran(b, boy, rol='ogretmen'); e.c.clock.install(time='2026-12-27T17:00:00Z'); e.git('#sorular'); e.p.wait_for_timeout(1500); e.p.evaluate(HAZIRLA)
        e.p.evaluate("""()=>{const f=firebase.firestore();f.doc('sorular/g1').set({ad:'Ayla ÖRNEK',rol:'veli',iletisim:'0555 000 00 00',soru:'[8. sınıf (LGS)] [Ön görüşme] Hedef: Fen lisesi · Uygun zaman: Hafta sonu',durum:'yeni'});f.doc('sorular/g2').set({ad:'<b>Can</b>',rol:'diger',iletisim:'can@ornek.com',soru:'Merhaba',durum:'yeni'})}"""); e.p.wait_for_timeout(500); e.pencereKapat()
        for x in e.p.locator('summary', has_text='Hazır cevabı').all(): x.click()
        e.p.wait_for_timeout(200); m = e.p.locator('[data-kc-cevap=g1]').input_value(); h1 = e.p.locator('[data-kc-cy=g1]').get_attribute('href'); h2 = e.p.locator('[data-kc-cy=g2]').get_attribute('href')
        kontrol(f'hazır cevap başvuruya göre yazılıyor ({ad})', all(x in m for x in ('Merhaba Ayla', '8. sınıf (LGS) öğrenciniz', 'Fen lisesi', 'Hafta sonu uygun')) and h1.startswith('https://wa.me/905550000000?') and h2.startswith('mailto:can@ornek.com?') and e.tasma() <= 0 and not e.js, m + h1 + h2 + str(e.js)); e.cek('10-cevap-' + ad)

        e.p.evaluate("location.hash='#veli'"); e.p.wait_for_timeout(700); e.pencereKapat(); t = e.p.locator('#kcAylik').inner_text()
        # Elle hesap: 17 Aralık 25,33 net; 27 Kasım 20,67 net; onaylı 5 günde 4 tam + 1 yarım
        kontrol(f'aylık rapor özeti doğru ({ad})', all(x in t for x in ('25,33 net (40 soru)', '+4,67', '7 etütten 4,5', '2 etüt onay bekliyor', 'Ocak 2027 hedefleri')) and e.tasma() <= 0, t)
        e.p.locator('#kcAylik').scroll_into_view_if_needed(); e.cek('11-aylik-' + ad); e.p.fill('[data-kcay=not]', 'Bu ay düzenli çalıştı.\n' * 6)
        with e.c.expect_page() as y: e.p.locator('[data-kc-aypdf]').click()
        w = y.value; w.wait_for_timeout(900); t = w.locator('body').inner_text(); kontrol(f'raporda logo görünüyor ({ad})', w.locator('.lg svg').count() == 1 and w.locator('.lg svg').bounding_box()['height'] > 15); pdf = w.pdf(prefer_css_page_size=True, print_background=True)
        kontrol(f'aylık rapor tek A4 sayfa ve sayılar doğru ({ad})', len(re.findall(rb'/Type\s*/Page[^s]', pdf)) == 1 and all(x in t for x in ('Paragrafta Anlam', '%56 → %81', 'Rasyonel Sayılar', '%40', '100 etüt sorusu', '75 sayfa', 'Bu ay düzenli')) and 'ücret' not in t.lower(), t)
        if CIKTI: open(f'{CIKTI}/11-aylik-{ad}.pdf', 'wb').write(pdf)
        w.close(); kontrol(f'rapor alındı olarak işaretleniyor ({ad})', e.p.evaluate("__VERI['ogrenciler/o1'].aylikRapor") == '2026-12')

        ist = []
        def uret(r):
            g = r.request.post_data_json; ist.append(g); r.fulfill(json={'sorular': [{'metin': f"{g['konu']} sorusu {i + 1}", 'siklar': ['bir', 'iki', 'üç', 'dört'], 'dogru': 'ABCD'[i % 4], 'cozum': 'Örnek çözüm.', **({'uyari': True} if g['konu'] == 'Ek' and i == 0 else {})} for i in range(g['adet'])]}, headers={'access-control-allow-origin': '*', 'access-control-allow-headers': '*'}) if r.request.method == 'POST' else r.fulfill(status=204, headers={'access-control-allow-origin': '*', 'access-control-allow-headers': '*'})
        e.p.route('**/test-uret', uret)
        e.p.evaluate("""()=>{firebase.firestore().doc('sinifDeneme/d9').set({ad:'Türkçe Deneme',tarih:'2026-12-25',soru:4,anahtar:'ABCD',konular:['Ek','Kök','Anlam','Anlam'],satirlar:{s1:[{no:'12',c:'BBCD'},{no:'15',c:'AACD'}]}});location.hash='#sinifsonuc'}"""); e.p.wait_for_timeout(500); e.p.locator('[data-sd-sec=d9]').click(); e.p.wait_for_timeout(300)
        t = e.p.locator('.kc-kart', has_text='Telafi testi').inner_text(); kontrol(f'telafi konuları sınıf başarısından ({ad})', 'Ek: sınıf başarısı %50' in t and 'Kök: sınıf başarısı %50' in t and 'Anlam' not in t, t)
        e.p.locator('[data-kc-telafi]').click(); e.p.wait_for_selector('#kcTel'); e.p.wait_for_timeout(300)
        kontrol(f'10 soruluk taslak hazırlanıyor, kendiliğinden onaylanmıyor ({ad})', [g['adet'] for g in ist] == [5, 5] and e.p.locator('#kcTel .et-q').count() == 10 and e.p.evaluate("__VERI['sinifDeneme/d9'].telafi.onay") is False and e.p.locator('#kcTel .uyari').count() == 1 and e.tasma() <= 0, str(ist) + str(e.tasma()))
        e.p.locator('#kcTel').scroll_into_view_if_needed(); e.cek('12-telafi-' + ad); e.p.locator('[data-kct2="0|dogru|B"]').check(); e.p.locator('[data-kct2="1|metin"]').fill('Değişen soru'); e.p.evaluate('document.activeElement.blur()')
        with e.c.expect_page() as y: e.p.locator('[data-kc-tonay]').click()
        w = y.value; w.wait_for_timeout(600); t = w.locator('body').inner_text(); q = e.p.evaluate("__VERI['sinifDeneme/d9'].telafi")
        kontrol(f'onaylanan testte düzeltmeler ve ayrı anahtar var ({ad})', q['onay'] and q['sorular'][0]['dogru'] == 'B' and not q['sorular'][0]['uyari'] and 'Değişen soru' in t and 'Cevap Anahtarı' in t and not e.js, t[:300] + str(e.js))
        if CIKTI: w.pdf(path=f'{CIKTI}/12-telafi-{ad}.pdf', prefer_css_page_size=True, print_background=True)
        e.c.close()

    print('Yedekten dönme, sayaç, veli kılavuzu')
    KODLA = """()=>{const T=v=>v===null?{nullValue:null}:typeof v==='boolean'?{booleanValue:v}:typeof v==='number'?(Number.isInteger(v)?{integerValue:String(v)}:{doubleValue:v}):typeof v==='string'?{stringValue:v}:Array.isArray(v)?{arrayValue:v.length?{values:v.map(T)}:{}}:typeof v.toMillis==='function'?{timestampValue:new Date(v.toMillis()).toISOString()}:{mapValue:{fields:Object.fromEntries(Object.entries(v).filter(x=>x[1]!==undefined).map(([k,x])=>[k,T(x)]))}};
      const o={};for(const [k,v] of Object.entries(__VERI)){const [c,id]=k.split('/');(o[c]=o[c]||[]).push({name:'projects/x/databases/(default)/documents/'+c+'/'+encodeURIComponent(id),fields:T(v).mapValue.fields})}return o}"""
    DOKUM = "()=>{const d=y=>Array.isArray(y)?y.map(d):y&&typeof y==='object'?(typeof y.toMillis==='function'?{ts:y.toMillis()}:Object.fromEntries(Object.keys(y).sort().filter(k=>y[k]!==undefined).map(k=>[k,d(y[k])]))):y;return Object.fromEntries(Object.keys(__VERI).filter(k=>!/^(ziyaret|huni|hataKaydi|bildirimAbone|sohbetSayac)/.test(k)).sort().map(k=>[k,d(__VERI[k])]))}"
    for boy, ad in ((TEL, 'telefon'), (PC, 'bilgisayar')):
        e = Ekran(b, boy, rol='ogretmen'); parca = {}; BAS = {'access-control-allow-origin': '*', 'access-control-allow-headers': '*'}
        def yedek(r):
            if r.request.method != 'POST': return r.fulfill(status=204, headers=BAS)
            g = r.request.post_data_json
            r.fulfill(headers=BAS, json={'yedekler': [{'gun': '2026-12-26', 'zaman': 1798245000000, 'boyut': 2e6, 'hatalar': [], 'parcalar': list(parca)}] if parca else []} if g['islem'] == 'liste' else {'documents': parca[g['anahtar']]})
        e.p.route('**/yedek', yedek); e.git('#bugun'); e.p.wait_for_timeout(1500); e.p.evaluate(HAZIRLA); e.p.evaluate("__VERI['notlar/türkçe id']={ogrenci:'o1',metin:'Satır 1\\nğüşİ',bos:null,liste:[],ondalik:25.33,zaman:firebase.firestore.Timestamp.fromMillis(1798000000123)}")
        e.p.wait_for_timeout(500); parca.update({f'parca/2026-12-26/{c}/0': L for c, L in e.p.evaluate(KODLA).items()}); ilk = e.p.evaluate(DOKUM)
        e.p.evaluate("location.hash='#ogrenciler'"); e.p.wait_for_timeout(800); e.pencereKapat()
        if not e.p.locator('#yedekSec').count(): e.p.locator('[data-yedek-simdi]').evaluate('x=>x.closest("details").open=true'); e.p.locator('[data-yedek-simdi]').click(); e.p.wait_for_timeout(800)
        e.p.locator('#yedekKart').evaluate('x=>x.open=true'); once = e.p.evaluate(DOKUM); e.p.locator('[data-kc-ydene]').click(); e.p.wait_for_selector('#yedekKart .note'); t = e.p.locator('#yedekKart').inner_text()
        kontrol(f'yedek denemesi sağlam diyor ve hiçbir kayda yazmıyor ({ad})', 'Yedek sağlam' in t and '0 kayıt yedekten sonra değişmiş' in t and '0 kayıt silinmiş' in t and once == e.p.evaluate(DOKUM) == ilk and e.tasma() <= 0 and not e.js, t + str(e.js))
        e.p.locator('#yedekKart').scroll_into_view_if_needed(); e.cek('13-yedek-' + ad)
        # kayıtlar bozulur ve silinir; deneme farkları doğru saymalı, geri yükleme hepsini aynen getirmeli
        e.p.evaluate("()=>{const V=__VERI;V['ogrenciler/o1'].hedefNet=1;delete V['denemeler/d0'];delete V['denemeler/d1'];delete V['kullanicilar/ornekveli01'];delete V['notlar/türkçe id'];V['notlar/yeni']={ogrenci:'o1',metin:'x'}}")
        e.p.locator('[data-kc-ydene]').click(); e.p.wait_for_function("/4 kayıt silinmiş/.test(document.querySelector('#yedekKart').innerText)"); t = e.p.locator('#yedekKart').inner_text()
        kontrol(f'deneme değişen, silinen ve yeni kaydı doğru sayıyor ({ad})', '1 kayıt yedekten sonra değişmiş' in t and '1 yeni kayıt' in t, t)
        e.p.once('dialog', lambda d: d.accept()); e.p.locator('[data-yedek-don]').click(); e.p.wait_for_timeout(1500); son = e.p.evaluate(DOKUM); son.pop('notlar/yeni', None)
        kontrol(f'geri yükleme bütün kayıtları aynen getiriyor ({ad})', son == ilk, str([k for k in {**ilk, **son} if ilk.get(k) != son.get(k)])[:400])
        eksik = [c for c in ilk if c.split('/')[0] in ('kullanicilar',) and c not in son]; kontrol(f'hesap kayıtları da geri geliyor ({ad})', not eksik)
        e.c.close()
        e = Ekran(b, boy, rol='ogretmen'); e.c.add_init_script("addEventListener('DOMContentLoaded',()=>{const g=new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/Istanbul'});__VERI['ziyaret/'+g]={toplam:50,ana:40,sonuc:10};__VERI['huni/'+g]={film:12,form:9,gonder:2}})"); e.git('#bugun'); e.p.wait_for_timeout(1800); e.pencereKapat(); t = e.p.locator('.huni').inner_text().replace('\n', ' ')
        kontrol(f'sayaç Bugün sayfasında ({ad})', all(x in t for x in ('Ana sayfayı açan 40', 'Filme basan 12 %30', 'Formu gören 9 %23', 'Formu gönderen 2 %5')) and e.tasma() <= 0, t); e.p.locator('.huni').scroll_into_view_if_needed(); e.cek('14-sayac-' + ad)
        e.p.evaluate("location.hash='#hesaplar'"); e.p.wait_for_timeout(700); e.pencereKapat(); k = e.p.locator('.card', has_text='Yeni veliye kılavuz gönder').last; h = k.locator('.wa-dug').get_attribute('href')
        kontrol(f'kılavuz mesajı hazır, şifre içermiyor ({ad})', 'veli-kilavuzu.html' in h and 'ifre' not in h and e.tasma() <= 0 and not e.js, h); k.scroll_into_view_if_needed(); e.cek('15-kilavuz-kart-' + ad); e.c.close()
        # ziyaretçi tarafı: günde bir kez, yalnızca toplam
        e = Ekran(b, boy); e.c.add_init_script("Object.defineProperty(navigator,'webdriver',{get:()=>false})"); e.git(); e.p.wait_for_timeout(1000); oku = lambda: e.p.evaluate("Object.entries(__VERI).filter(([k])=>k.startsWith('huni/')).map(x=>x[1])")
        kontrol(f'sayfayı açmak film ya da form saymıyor ({ad})', oku() == [], str(oku())); e.p.locator('[data-film]').first.click(); e.p.wait_for_timeout(300)
        for _ in range(2): e.p.locator('#lpSorForm').scroll_into_view_if_needed(); e.p.evaluate("document.querySelector('#lpSorForm').scrollIntoView({block:'center'})"); e.p.wait_for_timeout(700); e.p.evaluate('scrollTo(0,0)'); e.p.wait_for_timeout(500)
        kontrol(f'film ve form birer kez sayılıyor ({ad})', oku() == [{'film': 1, 'form': 1}], str(oku())); e.p.fill('#lsAd', 'Ayla ÖRNEK'); e.p.fill('#lsIletisim', 'a@ornek.com'); e.p.check('#lsKvkk'); e.p.locator('#lpSorForm button').click(); e.p.wait_for_timeout(500)
        kontrol(f'gönderim sayılıyor, kişisel bilgi yok ({ad})', oku() == [{'film': 1, 'form': 1, 'gonder': 1}], str(oku())); e.c.close()
        e = Ekran(b, boy); e.git('veli-kilavuzu.html'); e.p.wait_for_timeout(500); e.p.evaluate("document.querySelectorAll('img').forEach(i=>i.loading='eager')"); e.p.wait_for_timeout(500); t = e.p.locator('article').inner_text()
        kontrol(f'veli kılavuzu açılıyor, resimler geliyor ({ad})', e.p.evaluate("[...document.images].length===4&&[...document.images].every(i=>i.naturalWidth>0&&Math.abs(i.naturalWidth/i.naturalHeight-i.getAttribute('width')/i.getAttribute('height'))<.02)") and 'ücret' not in t.lower() and e.tasma() <= 0 and not e.js, str(e.js))
        if CIKTI: e.p.screenshot(path=f'{CIKTI}/16-kilavuz-{ad}.png', full_page=True)
        e.c.close()

    print('Ödev karakterleri')
    e = Ekran(b, TEL); e.git(); e.p.wait_for_timeout(900); kontrol('ziyaretçi karakter dosyasını indirmiyor', not e.p.evaluate("!!document.querySelector('script[src^=\"avatar.js\"]')")); e.c.close()
    e = Ekran(b, TEL, rol='veli'); e.git(); e.p.wait_for_timeout(1500); kontrol('veli karakter dosyasını indirmiyor', not e.p.evaluate("!!document.querySelector('script[src^=\"avatar.js\"]')")); e.c.close()
    # t: bugünün saati; durum: 27 Aralık'tan başlayarak günler (T tam, Y yarım, A az, . girilmedi)
    KUR = """(d)=>{for(const k of Object.keys(__VERI))if(/^(cizelgeHafta|cizelgeGun)\\//.test(k))delete __VERI[k];const P=[0,1,2,3,4,5,6].map(()=>({e:[{a:'TÜRKÇE Paragraf'},{a:'MATEMATİK Rasyonel Sayılar'},{a:'FEN güncel konu'}],p:true,kt:true}));
      __VERI['cizelgeHafta/o1_2026-12-21']={ogrenci:'o1',hafta:'2026-12-21',program:P};
      [...d].forEach((x,i)=>{if(x==='.')return;const g0=new Date(Date.UTC(2026,11,27+i)),g=(g0.getUTCDay()+6)%7,h=new Date(+g0-g*864e5).toISOString().slice(0,10),D={T:['tam','tam','tam'],Y:['tam','yarim'],A:['tam']}[x];
        __VERI['cizelgeGun/o1_'+h+'_'+g]={ogrenci:'o1',hafta:h,gun:g,program:P[g],giris:{e:Object.fromEntries(D.map((v,j)=>[j,{d:v,s:10}]))},...(i%2?{}:{onay:{durum:'onayli',kim:'veli'}})}});
      return firebase.firestore().doc('ogrenciler/o1').update({hedef:'LGS'})}"""
    SEC = "()=>localStorage.setItem('kocluk_avatar_ornekogrenci01',JSON.stringify(['sec|1|tilki|kostum|Tarçın','sev1']))"
    def ac(boy, rol, zaman, durum, secili=True):
        e = Ekran(b, boy, rol=rol); e.c.clock.install(time=zaman)
        if secili and rol == 'ogrenci': e.c.add_init_script('(' + SEC + ''')();localStorage.setItem('kt_bld_duyuru_ornekogrenci01','{"hayir":true}')''')
        e.c.add_init_script("addEventListener('DOMContentLoaded',()=>(" + KUR + ")('" + durum + "'))"); e.git(); e.p.wait_for_timeout(1800); return e
    for boy, ad in ((TEL, 'telefon'), (PC, 'bilgisayar')):
        e = ac(boy, 'ogrenci', '2026-12-27T17:00:00Z', '', False); e.pencereKapat()
        kontrol(f'ilk girişte 16 karakter gösteriliyor ({ad})', e.p.locator('.av-yuzler button').count() == 16 and not e.p.locator('.av-form').is_visible() and e.tasma() <= 0 and not e.js, str(e.js)); e.cek('17-karakter-sec-' + ad)
        e.p.wait_for_timeout(2500); kontrol(f'bildirim kutusu seçimin üstüne açılmıyor ({ad})', e.p.locator('#bldDuyuru').count() == 0)
        e.p.locator('.av-yuzler button', has_text='Luna').click(); kontrol(f'hazır ad geliyor ({ad})', e.p.locator('#avAd').input_value() == 'Luna'); e.p.locator('#avAd').fill('Ay|<b>'); e.p.evaluate("dispatchEvent(new HashChangeEvent('hashchange'))"); e.p.wait_for_timeout(200)
        kontrol(f'ad yazarken silinmiyor ({ad})', e.p.locator('#avAd').input_value() == 'Ay|<b>'); e.cek('17b-ad-' + ad); e.p.locator('.av-form button').first.click(); e.p.wait_for_timeout(500)
        s = e.p.evaluate("(__VERI['kullanicilar/ornekogrenci01'].kutlama||[]).filter(x=>x.startsWith('avatar:sec|')).map(x=>x.split('|').slice(2).join('|'))"); t = e.p.locator('.av-kart').inner_text()
        kontrol(f'seçim hesaba yazılıyor ve tanışıyor ({ad})', s == ['kedi|kostum|Ayb'] and 'Selam Deniz! Ben Ayb' in t and 'Çırak' in t and 'Savaşçı için 20 ödev günü' in t and e.tasma() <= 0, str(s) + t); e.cek('18-karakter-' + ad)
        # seçim bitince bekleyen bildirim kutusu açılır; kapatılıp devam edilir
        for _ in range(8):
            if e.p.locator('#bldDuyuru').count(): break
            e.p.wait_for_timeout(500)
        e.pencereKapat()
        # çizelgeden bugünü girince kutlar
        e.p.locator('.av-cev button').first.click(); e.p.wait_for_timeout(500); e.pencereKapat()
        for i in (0, 1): e.p.locator(f'[data-czf="e.{i}.d"][data-g="6"]').select_option('tam')
        e.p.locator('[data-cz-kaydet="6"]').click(); e.p.wait_for_timeout(500); t = e.p.locator('.av-not').inner_text() if e.p.locator('.av-not').count() else ''
        kontrol(f'ödev girilince kutluyor ({ad})', 'Yeni serin başladı' in t and '19 gün kaldı' in t and e.tasma() <= 0 and not e.js, t + str(e.js)); e.cek('19-kutlama-' + ad); e.c.close()
        # 27 Ara T, 28 T, 29 kaçtı (kalkan), 30 Y, 31 A (sayılmaz, yormaz), 1-2 Oca T, 3 kaçtı (kalkan 5 Oca'ya kadar yok), 4-5 kaçtı ama 5'inin süresi 6 Oca 17.00: saat 6 Oca 12.00
        e = ac(boy, 'ogrenci', '2027-01-06T09:00:00Z', 'TT.YATT...'); e.pencereKapat(); d = e.p.evaluate("()=>{const o=KT_Avatar._durum();return o}")
        kontrol(f'gün, seri, kalkan ve yorgunluk doğru ({ad})', (d['gun'], d['seri'], d['miss'], d['m'], d['kalkanGun'], d['kalkan'], d['bekleyen']) == (5, 0, 2, 1, '2026-12-29', True, True) and 'özledim' in e.p.locator('.av-kart').inner_text(), str(d)); e.cek('20-yorgun-' + ad); e.c.close()
        e = ac(boy, 'ogrenci', '2027-01-03T17:00:00Z', 'TTTTTT.'); e.pencereKapat(); t = e.p.locator('.av-kart').inner_text()
        kontrol(f'kalkan kaçan günü koruyor ({ad})', 'Dün gelemedin ama kalkanım bizi korudu. 6 günlük serimiz duruyor' in t and '6 günlük seri' in t.replace('\n', ' ') and 'Kalkan 09.01' in t, t); e.cek('21-kalkan-' + ad); e.c.close()
        e = ac(boy, 'ogrenci', '2027-01-20T17:00:00Z', 'T'); e.pencereKapat(); t = e.p.locator('.av-kart').inner_text(); kontrol(f'uzun arada uyuyor, seviye durmuyor ({ad})', 'Zzz' in t and e.p.locator('.av-buyuk svg.sleep').count() == 1, t); e.p.locator('.av-cev button').click(); e.p.wait_for_timeout(300); kontrol(f'uyanıyor ({ad})', 'rüyamda' in e.p.locator('.av-kart').inner_text()); e.c.close()
        # 51 tam gün: Usta. Daha önce yalnızca Savaşçı kutlanmıştı
        e = ac(boy, 'ogrenci', '2027-02-15T17:00:00Z', 'T' * 51)
        for _ in range(12):  # önce rozet kutlaması açıldıysa kapatılır, sıra seviyeye gelir
            if e.p.locator('.av-kutlama').count(): break
            if e.p.locator('[data-rz-kapat]').count(): e.p.locator('button[data-rz-kapat]').first.click()
            e.p.wait_for_timeout(500)
        t = e.p.locator('.av-kutlama').inner_text() if e.p.locator('.av-kutlama').count() else ''; e.p.wait_for_timeout(500); e.cek('22-seviye-' + ad)
        kontrol(f'seviye atlayınca bir kez kutluyor ({ad})', 'Usta oldun!' in t and 'Işıltılı kostümüm' in t and 'avatar:sev2' in e.p.evaluate("__VERI['kullanicilar/ornekogrenci01'].kutlama"), t); e.p.keyboard.press('Escape'); e.p.wait_for_timeout(500); e.pencereKapat()
        e.p.evaluate("dispatchEvent(new HashChangeEvent('hashchange'))"); e.p.wait_for_timeout(2500); kontrol(f'ikinci kez açılmıyor ({ad})', e.p.locator('.av-kutlama').count() == 0); e.pencereKapat()
        e.p.locator('.av-det summary').click(); e.p.wait_for_timeout(300); kontrol(f'seviye listesi ({ad})', e.p.locator('.av-sev li').count() == 9 and e.p.locator('.av-sev li.var').count() == 3 and e.tasma() <= 0 and not e.js, str(e.js)); e.p.locator('.av-det').scroll_into_view_if_needed(); e.cek('23-seviyeler-' + ad); e.c.close()
        # öğretmen: 3 gün, ikisi onaylı; başlangıç 1 Nisan olunca hedefler 75/165 oranında küçülür
        e = ac(boy, 'ogretmen', '2026-12-29T17:00:00Z', 'TTT'); e.p.evaluate("firebase.firestore().doc('kullanicilar/ornekogrenci01').update({kutlama:['avatar:sec|1|kurt|zirh|<i>Boz</i>']})"); e.p.evaluate("location.hash='#ozet'"); e.p.wait_for_timeout(900); e.pencereKapat(); t = e.p.locator('.av-ogrt').inner_text()
        kontrol(f'öğretmen karakteri ve onaylı günü görüyor ({ad})', '<i>Boz</i> (Kurt)' in t and '3 ödev günü (2 onaylı)' in t and 'Efsane: 90, Elmas: 140' in t and e.tasma() <= 0, t); e.p.locator('.av-ogrt').scroll_into_view_if_needed(); e.cek('24-ogretmen-karakter-' + ad)
        e.p.fill('#avBas', '2027-04-01'); e.p.locator('.av-basf button').click(); e.p.wait_for_timeout(600); t = e.p.locator('.av-ogrt').inner_text()
        kontrol(f'başlangıç günü hedefleri ayarlıyor ({ad})', e.p.evaluate("__VERI['ogrenciler/o1'].avatarBas") == '2027-04-01' and 'Efsane: 41, Elmas: 64' in t and not e.js, t + str(e.js)); e.c.close()

    print('Oturum')
    e = Ekran(b, TEL); e.c.add_init_script("if(!sessionStorage.x){sessionStorage.x=1;localStorage.setItem('kt_oturum','1')}"); e.git(); e.p.wait_for_timeout(1200)
    kontrol('beklenmedik kapanma kaydediliyor', 'kendiliğinden' in (e.p.evaluate("localStorage.getItem('kt_hata_bekleyen')") or '')); e.c.close()
    e = Ekran(b, PC); e.c.add_init_script("if(!sessionStorage.x){sessionStorage.x=1;localStorage.setItem('sahte_rol','ogrenci');localStorage.setItem('kt_oturum','1')}")
    e.git(); e.p.wait_for_timeout(1500); e.pencereKapat(); e.p.locator('#cikis').click(); e.p.wait_for_timeout(1500); e.git(); e.p.wait_for_timeout(1000)
    kontrol('"Çıkış" ile kapanan kaydedilmiyor', e.p.locator('.giris.lp').count() == 1 and not e.p.evaluate("localStorage.getItem('kt_hata_bekleyen')")); e.c.close()

    print('Kütüphane yüklenemezse')
    e = Ekran(b, TEL, rol='ogrenci'); e.c.add_init_script("localStorage.setItem('sahte_kutuphane_yok','1')")
    e.git(); e.p.wait_for_timeout(1500); e.pencereKapat()
    e.p.evaluate("()=>{location.hash='#yanlis'}"); e.p.wait_for_timeout(1200); e.p.evaluate("()=>{location.hash='#kutuphane'}"); e.p.wait_for_timeout(1200)
    kontrol('sayfa donmuyor, sürekli yeniden yüklemiyor', e.p.evaluate("__OKUMA.kutuphaneSoru") <= 2 and e.p.locator('[data-kt-tekrar]').count() == 1); e.c.close()

    print('Hata kaydı')
    e = Ekran(b, TEL, rol='ogrenci'); e.git(); e.p.wait_for_timeout(1500)
    for _ in range(3):
        e.p.evaluate("setTimeout(()=>{throw new Error('deneme hatası ali@ornek.com 05551234567')},0)")
    e.p.evaluate("setTimeout(()=>{throw new Error('Failed to fetch')},0)"); e.p.wait_for_timeout(5600)
    L = e.p.evaluate("Object.entries(__VERI).filter(([k,v])=>k.startsWith('hataKaydi/ornekogrenci01')&&v.mesaj.includes('deneme')).map(x=>x[1])")
    kontrol('öğrencideki hata bir kez kaydediliyor', len(L) == 1, str(L))
    kontrol('kayıtta kişisel bilgi yok', L and 'ali@' not in L[0]['mesaj'] and '0555' not in L[0]['mesaj'], str(L))
    kontrol('bağlantı kopması hata sayılmıyor', not e.p.evaluate("Object.values(__VERI).some(v=>/Failed to fetch/.test(v.mesaj||''))")); e.c.close()
    e = Ekran(b, PC, rol='ogretmen'); e.git('#bugun'); e.p.wait_for_timeout(2000)
    k = e.p.locator('.hk')
    kontrol('öğretmen Bugün sayfasında görüyor', k.count() == 1 and 'Deniz' in k.inner_text() and '<b>metni</b>' in k.inner_text())
    kontrol('30 günden eski kayıt siliniyor', not e.p.evaluate("'hataKaydi/x_2020-01-01_0' in __VERI"))
    if k.count():
        k.scroll_into_view_if_needed(); e.cek('3-hata-kaydi'); e.p.locator('[data-hk-sil]').first.click(); e.p.wait_for_timeout(500)
        kontrol('"Çözüldü, sil" çalışıyor', 'yok' in e.p.locator('.hk').inner_text() and not e.js, str(e.js))
    e.c.close(); b.close()

print(f'\n{sayi} kontrol, {len(hatalar)} hata')
for h in hatalar:
    print(' -', h)
sys.exit(1 if hatalar else 0)
