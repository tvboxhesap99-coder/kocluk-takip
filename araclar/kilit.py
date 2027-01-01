"""Kilitli içerik aracı. Kurulum: pip install cryptography

  python araclar/kilit.py ac        Bütün kilitli dosyaları acik/ klasörüne çözer (acik/ depoya girmez).
  python araclar/kilit.py kilitle   acik/ klasöründeki dosyaları şifreleyip yerlerine koyar.

Anahtar depoda durmaz: kilit-anahtari.txt dosyasında ya da KT_KILIT ortam değişkeninde olmalı.
Aynı anahtar veritabanında kutuphaneSoru/icerik kaydının "anahtar" alanındadır.
Düzenleme: ac -> acik/ içindeki dosyayı değiştir -> kilitle. Kilitli .html dosyalarının kendisi yalnızca kısa bir açılış sayfasıdır.
"""
import base64, hashlib, hmac, os, pathlib, re, sys
from cryptography.hazmat.primitives.ciphers.aead import AESGCM

KOK = pathlib.Path(__file__).resolve().parent.parent
ACIK = KOK / 'acik'

def anahtar():
    k = os.environ.get('KT_KILIT') or ((KOK / 'kilit-anahtari.txt').read_text().strip() if (KOK / 'kilit-anahtari.txt').exists() else '')
    if not k: sys.exit('Anahtar yok: kilit-anahtari.txt dosyasını depo klasörüne koyun.')
    return base64.b64decode(k)

def acilis(html):
    b = re.search(r'<title>(.*?)</title>', html, re.S)
    return ('<!DOCTYPE html>\n<html lang="tr">\n<head>\n  <meta charset="UTF-8" />\n  <meta name="viewport" content="width=device-width, initial-scale=1.0" />\n'
            '  <meta name="robots" content="noindex" />\n  <title>' + (b.group(1).strip() if b else 'Koçluk Takip') + '</title>\n'
            '  <link rel="icon" type="image/svg+xml" href="/favicon.svg?v=1" />\n</head>\n<body>\n  <script src="/kilit.js?v=1" data-kilit></script>\n</body>\n</html>\n')

def kilitle():
    k = anahtar(); n = 0
    for f in sorted(p for p in ACIK.rglob('*') if p.is_file()):
        yol = f.relative_to(ACIK).as_posix(); veri = f.read_bytes(); hedef = KOK / yol
        # Aynı içerik aynı çıktıyı verir; değişmeyen dosya depoda değişmiş görünmez.
        iv = hmac.new(k, yol.encode() + b'\0' + veri, hashlib.sha256).digest()[:12]
        hedef.parent.mkdir(parents=True, exist_ok=True)
        hedef.with_name(hedef.name + '.enc').write_bytes(iv + AESGCM(k).encrypt(iv, veri, None))
        if f.suffix == '.html': hedef.write_text(acilis(veri.decode('utf-8')), encoding='utf-8', newline='\n')
        elif hedef.exists(): hedef.unlink()
        n += 1
    print(n, 'dosya kilitlendi')

def ac():
    k = anahtar(); n = 0
    for f in sorted(KOK.glob('turkce-*/**/*.enc')):
        v = f.read_bytes(); hedef = ACIK / f.relative_to(KOK).as_posix()[:-4]
        hedef.parent.mkdir(parents=True, exist_ok=True); hedef.write_bytes(AESGCM(k).decrypt(v[:12], v[12:], None)); n += 1
    print(n, 'dosya acik/ klasörüne çözüldü')

if __name__ == '__main__':
    {'ac': ac, 'kilitle': kilitle}.get(sys.argv[1] if len(sys.argv) > 1 else '', lambda: print(__doc__))()
