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
