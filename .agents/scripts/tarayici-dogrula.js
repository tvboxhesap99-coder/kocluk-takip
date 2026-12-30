// Koçluk Takip — Sıfır Bağımlılıklı Otomatik Tarayıcı Doğrulama Betiği (Verific / Playwright Yaklaşımı)
// Yerel statik sunucu + sistem Chrome/Edge (CDP) ile 5 ana sayfayı masaüstü, mobil ve koyu temada doğrular.
'use strict';

const fs = require('fs');
const path = require('path');
const http = require('http');
const os = require('os');
const { spawn } = require('child_process');

const ROOT = path.resolve(__dirname, '..', '..');
const CIKTI_ARG = process.argv.find(a => a.startsWith('--cikti='));
const CIKTI_DIR = CIKTI_ARG ? CIKTI_ARG.slice(8) : path.join(os.tmpdir(), 'kocluk-takip-dogrulama');
fs.mkdirSync(CIKTI_DIR, { recursive: true });

const SAYFA_ARG = process.argv.find(a => a.startsWith('--sayfa='));
const SAYFALAR = SAYFA_ARG
  ? [{ ad: SAYFA_ARG.slice(8).split(':')[0], yol: SAYFA_ARG.slice(8).split(':').slice(1).join(':') }]
  : [
      { ad: 'ana-sayfa', yol: '/index.html' },
      { ad: 'yaziliya-hazirlik', yol: '/turkce-7/01-turkce-7-takip-ve-gelisim.html' },
      { ad: 'yayinlar', yol: '/yayinlar.html' },
      { ad: 'sonuclar', yol: '/sonuclar.html' },
      { ad: 'rehberlik', yol: '/rehberlik.html' }
    ];

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
  '.webmanifest': 'application/manifest+json'
};

function tarayiciBul() {
  const adaylar = [
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe'
  ];
  return adaylar.find(p => fs.existsSync(p)) || null;
}

function sunucuBaslat() {
  return new Promise(resolve => {
    const srv = http.createServer((req, res) => {
      const temiz = decodeURIComponent((req.url || '/').split('?')[0]);
      const goreli = temiz === '/' ? 'index.html' : temiz.replace(/^\/+/, '');
      const tam = path.join(ROOT, goreli);
      if (!tam.startsWith(ROOT) || !fs.existsSync(tam) || fs.statSync(tam).isDirectory()) {
        res.writeHead(404); res.end('404'); return;
      }
      const ext = path.extname(tam).toLowerCase();
      res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
      fs.createReadStream(tam).pipe(res);
    });
    srv.listen(0, '127.0.0.1', () => resolve({ srv, port: srv.address().port }));
  });
}

async function cdpBaglan(port) {
  for (let i = 0; i < 40; i++) {
    try {
      const r = await fetch(`http://127.0.0.1:${port}/json/list`);
      const list = await r.json();
      const page = list.find(x => x.type === 'page' && x.webSocketDebuggerUrl);
      if (page) return page.webSocketDebuggerUrl;
    } catch (_) {}
    await new Promise(r => setTimeout(r, 150));
  }
  throw new Error('Tarayıcı hata ayıklama portuna bağlanılamadı.');
}

class CDP {
  constructor(wsUrl) {
    this.ws = new WebSocket(wsUrl);
    this.id = 0;
    this.bekleyen = new Map();
    this.hatalar = [];
    this.ready = new Promise((res, rej) => {
      this.ws.addEventListener('open', res);
      this.ws.addEventListener('error', rej);
    });
    this.ws.addEventListener('message', ev => {
      const msg = JSON.parse(ev.data);
      if (msg.id && this.bekleyen.has(msg.id)) {
        const { res, rej } = this.bekleyen.get(msg.id);
        this.bekleyen.delete(msg.id);
        msg.error ? rej(new Error(msg.error.message)) : res(msg.result);
      } else if (msg.method === 'Runtime.exceptionThrown') {
        const d = msg.params.exceptionDetails;
        this.hatalar.push('JS İstisna: ' + (d.exception ? d.exception.description : d.text));
      } else if (msg.method === 'Runtime.consoleAPICalled' && msg.params.type === 'error') {
        const metin = (msg.params.args || []).map(a => a.value || a.description || '').join(' ');
        if (!/firestore|firebase|googleapis|gstatic|ERR_NAME_NOT_RESOLVED|Failed to load resource/i.test(metin)) {
          this.hatalar.push('Konsol Hatası: ' + metin);
        }
      }
    });
  }
  send(method, params = {}) {
    return new Promise((res, rej) => {
      const id = ++this.id;
      this.bekleyen.set(id, { res, rej });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }
  close() { try { this.ws.close(); } catch (_) {} }
}

async function ana() {
  const exe = tarayiciBul();
  if (!exe) { console.error('Chrome veya Edge bulunamadı.'); process.exit(1); }

  const { srv, port } = await sunucuBaslat();
  const dbgPort = 9222 + Math.floor(Math.random() * 500);
  const profilDir = path.join(os.tmpdir(), 'kt-cdp-' + Date.now());
  const proc = spawn(exe, [
    '--headless=new', '--disable-gpu', '--no-sandbox', '--disable-extensions',
    `--remote-debugging-port=${dbgPort}`, `--user-data-dir=${profilDir}`, 'about:blank'
  ], { stdio: 'ignore' });

  let cdp = null;
  let toplamHata = 0;

  try {
    const wsUrl = await cdpBaglan(dbgPort);
    cdp = new CDP(wsUrl);
    await cdp.ready;
    await cdp.send('Page.enable');
    await cdp.send('Runtime.enable');

    console.log('=== KOÇLUK TAKİP OTOMATİK TARAYICI DOĞRULAMASI ===');
    console.log(`Ekran görüntüleri: ${CIKTI_DIR}`);

    const gorunumler = [
      { etiket: 'masaustu-acik', w: 1280, h: 800, mobil: false, tema: 'light' },
      { etiket: 'masaustu-koyu', w: 1280, h: 800, mobil: false, tema: 'dark' },
      { etiket: 'mobil-acik',    w: 390,  h: 844, mobil: true,  tema: 'light' }
    ];

    for (const s of SAYFALAR) {
      for (const g of gorunumler) {
        cdp.hatalar = [];
        await cdp.send('Emulation.setDeviceMetricsOverride', {
          width: g.w, height: g.h, deviceScaleFactor: 1, mobile: g.mobil
        });
        await cdp.send('Page.navigate', { url: `http://127.0.0.1:${port}${s.yol}` });
        await new Promise(r => setTimeout(r, 700));

        await cdp.send('Runtime.evaluate', {
          expression: `try{localStorage.setItem('kocluk_tema','${g.tema}');document.documentElement.dataset.theme='${g.tema}';}catch(e){}`
        });
        await new Promise(r => setTimeout(r, 200));

        const olcum = await cdp.send('Runtime.evaluate', {
          returnByValue: true,
          expression: `({ sw: document.documentElement.scrollWidth, iw: window.innerWidth, baslik: document.title })`
        });
        const v = olcum.result.value || {};
        const tasir = v.sw > v.iw + 1;

        if (SAYFA_ARG || g.etiket !== 'masaustu-koyu' || s.ad === 'ana-sayfa') {
          const ss = await cdp.send('Page.captureScreenshot', { format: 'png' });
          fs.writeFileSync(path.join(CIKTI_DIR, `${s.ad}-${g.etiket}.png`), Buffer.from(ss.data, 'base64'));
        }

        const durum = (!tasir && cdp.hatalar.length === 0) ? 'GEÇTİ' : 'HATA';
        if (durum !== 'GEÇTİ') toplamHata++;
        console.log(`  [${durum}] ${s.ad.padEnd(18)} | ${g.etiket.padEnd(14)} | taşma=${tasir ? (v.sw + '>' + v.iw) : '0'} | konsol=${cdp.hatalar.length}`);
        for (const h of cdp.hatalar) console.log('     -> ' + h);
      }
    }

    console.log(`\nToplam kontrol: ${SAYFALAR.length * gorunumler.length} | Hatalı: ${toplamHata}`);
    if (toplamHata > 0) process.exitCode = 1;
  } finally {
    if (cdp) cdp.close();
    try { proc.kill(); } catch (_) {}
    srv.close();
    try { fs.rmSync(profilDir, { recursive: true, force: true }); } catch (_) {}
  }
}

ana().catch(err => { console.error(err); process.exit(1); });
