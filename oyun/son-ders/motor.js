/* Ortak araçlar: derinlikli fotoğraf (WebGL), uydu haritası karoları ve ortam sesi. */
'use strict';
const $ = (s, k = document) => k.querySelector(s);
const yap = html => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
const bekle = ms => new Promise(r => setTimeout(r, ms));
const SAKIN = matchMedia('(prefers-reduced-motion: reduce)').matches;
const sinirla = (v, a, b) => Math.min(b, Math.max(a, v));

const bellek = new Map();
function yukle(src) {
  if (!bellek.has(src)) bellek.set(src, new Promise((tamam, hata) => {
    const i = new Image();
    i.onload = () => tamam(i);
    i.onerror = () => { bellek.delete(src); hata(new Error('Yüklenemedi: ' + src)); };
    i.src = src;
  }));
  return bellek.get(src);
}

/* ---------- derinlikli fotoğraf ----------
   Her fotoğrafın yanında bir derinlik haritası var. Bakış açısı oynadıkça yakındaki nesneler uzaktakilerden çok kayar.
   Portrelerde göz kırpma ve konuşma hareketi de burada, yüzdeki ölçülmüş noktalarla yapılır. */
const KOSE = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
const PARCA = `precision highp float;
uniform sampler2D img, der;
uniform vec2 ekran, boy, orta, kay;
uniform float olc, isik, kirp, agiz;
uniform vec4 g1, g2, k1, k2, m1, m2;
/* g: göz ortası x, y, yarı genişlik, açı. k: üst kapak, alt kapak, kaş uzaklığı, var mı. Birim: resim pikseli */
vec2 goz(vec2 p, vec4 g, vec4 k){
  if(k.w<.5) return p;
  float c=cos(g.w), s=sin(g.w); vec2 d=p-g.xy; vec2 r=vec2(c*d.x+s*d.y, -s*d.x+c*d.y);
  float t=r.x/(g.z*1.12); if(abs(t)>=1.) return p;
  float e=1.-t*t, U=-k.x*e, L=k.y*e, B=-k.z, N=mix(U,L*1.03,kirp);
  if(r.y>B && r.y<N) r.y=B+(r.y-B)*(U-B)/(N-B); else return p;
  return g.xy+vec2(c*r.x-s*r.y, s*r.x+c*r.y);
}
void main(){
  vec2 p=vec2(gl_FragCoord.x, ekran.y-gl_FragCoord.y);
  vec2 uv=((p-ekran*.5)/olc+orta)/boy, q=uv;
  for(int i=0;i<12;i++){ float d=texture2D(der,q).r; q=mix(q,uv+kay*(d-.5),.65); }
  vec2 x=q*boy; float ic=0.;
  if(m2.w>.5 && agiz>0.){
    float c=cos(m1.w), s=sin(m1.w); vec2 d=x-m1.xy; vec2 r=vec2(c*d.x+s*d.y, -s*d.x+c*d.y);
    float t=r.x/m1.z, e=max(0.,1.-t*t); float yan=smoothstep(1.55,.55,abs(t)); float ac=agiz*m2.x;
    float A=ac*e;                       /* dudak arası */
    float C=m2.y;                       /* ağızdan çeneye uzaklık */
    if(r.y>0. && r.y<C*1.75){
      float inis=ac*yan*(1.-smoothstep(C*.75,C*1.75,r.y));
      if(r.y<A){ ic=smoothstep(0.,A*.35+.5,r.y)*smoothstep(0.,A*.3+.5,A-r.y)*smoothstep(1.,.8,abs(t)); r.y=0.; }
      else r.y-=min(inis,r.y);
      x=m1.xy+vec2(c*r.x-s*r.y, s*r.x+c*r.y);
    }
  }
  x=goz(goz(x,g1,k1),g2,k2);
  vec3 col=texture2D(img, clamp(x/boy,.0008,.9992)).rgb;
  col=mix(col, vec3(.13,.045,.04), ic*.92);
  gl_FragColor=vec4(col*isik,1.);
}`;

class Derin {
  constructor(cv) {
    this.cv = cv; this.orta = [0, 0]; this.hedefOrta = [0, 0]; this.fare = [0, 0]; this.gercek = [0, 0];
    this.guc = .016; this.yak = 1.05; this.kirp = 0; this.agiz = 0; this.canli = false; this.t0 = performance.now(); this.sira = 0;
    this.gl = cv.getContext('webgl', { antialias: false, alpha: false, preserveDrawingBuffer: SAKIN }) || null;
    if (!this.gl) { this.c2 = cv.getContext('2d'); return; }
    this.hazirla();
    cv.addEventListener('webglcontextlost', e => { e.preventDefault(); this.kayip = true; });
    cv.addEventListener('webglcontextrestored', () => { this.kayip = false; this.hazirla(); if (this.im) this.doku(); });
  }
  hazirla() {
    const g = this.gl, p = g.createProgram();
    for (const [tur, kod] of [[g.VERTEX_SHADER, KOSE], [g.FRAGMENT_SHADER, PARCA]]) {
      const s = g.createShader(tur); g.shaderSource(s, kod); g.compileShader(s);
      if (!g.getShaderParameter(s, g.COMPILE_STATUS) && !g.isContextLost()) throw new Error(g.getShaderInfoLog(s));
      g.attachShader(p, s);
    }
    g.linkProgram(p); g.useProgram(p);
    g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW);
    const a = g.getAttribLocation(p, 'a'); g.enableVertexAttribArray(a); g.vertexAttribPointer(a, 2, g.FLOAT, false, 0, 0);
    this.u = new Proxy({}, { get: (o, k) => o[k] ??= g.getUniformLocation(p, k) });
    this.dk = [g.createTexture(), g.createTexture()];
    g.uniform1i(this.u.img, 0); g.uniform1i(this.u.der, 1);
  }
  doku() {
    const g = this.gl;
    [this.im, this.dm].forEach((m, i) => {
      g.activeTexture(g.TEXTURE0 + i); g.bindTexture(g.TEXTURE_2D, this.dk[i]);
      g.texImage2D(g.TEXTURE_2D, 0, g.RGB, g.RGB, g.UNSIGNED_BYTE, m);
      for (const [k, v] of [[g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE], [g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR]]) g.texParameteri(g.TEXTURE_2D, k, v);
    });
  }
  async goster(ad, yuz) {
    const no = ++this.sira;
    const [im, dm] = await Promise.all([yukle(`gorsel/${ad}.webp`), yukle(`gorsel/${ad}-d.webp`).catch(() => null)]);
    if (no !== this.sira) return false;
    this.im = im; this.yuz = yuz || null;
    if (dm) this.dm = dm; else { const c = document.createElement('canvas'); c.width = c.height = 1; this.dm = c; }
    /* derinliğin küçük bir kopyası: işaret noktaları nesnenin üstünde kalsın */
    const k = document.createElement('canvas'); k.width = 64; k.height = 64; const x = k.getContext('2d', { willReadFrequently: true }); x.drawImage(this.dm, 0, 0, 64, 64);
    try { this.dv = x.getImageData(0, 0, 64, 64).data; } catch { this.dv = null; }
    if (this.gl && !this.kayip) try { this.doku(); } catch { this.duzCizim(); }
    this.orta = [0, 0]; this.hedefOrta = [0, 0]; this.ciz(true);
    return true;
  }
  /* tarayıcı fotoğrafı ekran kartına vermezse derinliksiz, düz çizime geç */
  duzCizim() { const c = this.cv.cloneNode(); this.cv.replaceWith(c); this.cv = c; this.gl = null; this.c2 = c.getContext('2d'); }
  olcu() {
    const r = this.cv.getBoundingClientRect(), k = Math.min(devicePixelRatio || 1, 2), w = Math.max(1, Math.round(r.width * k)), h = Math.max(1, Math.round(r.height * k));
    if (this.cv.width !== w || this.cv.height !== h) { this.cv.width = w; this.cv.height = h; }
    const { width: iw, height: ih } = this.im, s = Math.max(w / iw, h / ih) * this.yak;
    return { k, w, h, iw, ih, s, px: Math.max(0, (iw * s - w) / 2 / s), py: Math.max(0, (ih * s - h) / 2 / s) };
  }
  /* bakışı kaydır; -1 sol uç, 1 sağ uç */
  bak(x, y = this.hedefOrta[1]) { this.hedefOrta = [sinirla(x, -1, 1), sinirla(y, -1, 1)]; }
  /* resimdeki noktayı görüş alanına getir */
  odak(x, y) { const o = this.o; if (o) this.bak(o.px ? (x - .5) * o.iw / o.px : 0, o.py ? (y - .5) * o.ih / o.py : 0); }
  ciz(hemen) {
    if (!this.im || !this.cv.isConnected) return;
    const o = this.olcu(), f = hemen || SAKIN ? 1 : .09, t = (performance.now() - this.t0) / 1000;
    for (const i of [0, 1]) { this.orta[i] += (this.hedefOrta[i] - this.orta[i]) * f; this.gercek[i] += (this.fare[i] - this.gercek[i]) * (hemen ? 1 : .06); }
    let sx = this.gercek[0], sy = this.gercek[1];
    if (!SAKIN) { sx += Math.sin(t * .43) * .45 + Math.sin(t * .19 + 1) * .25; sy += Math.cos(t * .37) * .35; }
    const dar = o.px * o.s > o.w * .12 ? 1 : 0;
    this.kay = [(sx + this.orta[0] * 1.6 * dar) * this.guc, sy * this.guc * .7];
    this.mrk = [o.iw / 2 + this.orta[0] * o.px * .97, o.ih / 2 + this.orta[1] * o.py * .9 + (this.duzey || 0) * o.py];
    this.o = o;
    if (!this.gl) { const c = this.c2; c.drawImage(this.im, o.w / 2 - this.mrk[0] * o.s, o.h / 2 - this.mrk[1] * o.s, o.iw * o.s, o.ih * o.s); return; }
    if (this.kayip) return;
    /* görüntü değişmediyse yeniden çizme */
    const iz = [o.w, o.h, o.s, ...this.mrk, ...this.kay, this.kirp, this.agiz, this.sira].join(); if (iz === this.iz && !hemen) return; this.iz = iz;
    const g = this.gl, u = this.u, y = this.yuz;
    g.viewport(0, 0, o.w, o.h);
    g.uniform2f(u.ekran, o.w, o.h); g.uniform2f(u.boy, o.iw, o.ih); g.uniform2fv(u.orta, this.mrk); g.uniform2fv(u.kay, this.kay);
    g.uniform1f(u.olc, o.s); g.uniform1f(u.isik, 1); g.uniform1f(u.kirp, this.kirp); g.uniform1f(u.agiz, this.agiz);
    const b = [0, 0, 1, 0];
    g.uniform4fv(u.g1, y?.g1 || b); g.uniform4fv(u.k1, y?.k1 || [0, 0, 1, 0]); g.uniform4fv(u.g2, y?.g2 || b); g.uniform4fv(u.k2, y?.k2 || [0, 0, 1, 0]);
    g.uniform4fv(u.m1, y?.m1 || b); g.uniform4fv(u.m2, y?.m2 || [0, 1, 0, 0]);
    g.drawArrays(g.TRIANGLES, 0, 3);
  }
  derinlik(x, y) { const i = (sinirla(y * 64 | 0, 0, 63) * 64 + sinirla(x * 64 | 0, 0, 63)) * 4; return this.dv ? this.dv[i] / 255 : .5; }
  /* resimdeki (0-1) noktanın ekrandaki yeri, CSS pikseli */
  yer(x, y) {
    const o = this.o, d = this.derinlik(x, y) - .5;
    return [((x - this.kay[0] * d) * o.iw - this.mrk[0]) * o.s / o.k + o.w / o.k / 2, ((y - this.kay[1] * d) * o.ih - this.mrk[1]) * o.s / o.k + o.h / o.k / 2];
  }
  /* ekrandaki noktanın resimdeki yeri */
  nokta(cx, cy) { const o = this.o; return [((cx * o.k - o.w / 2) / o.s + this.mrk[0]) / o.iw, ((cy * o.k - o.h / 2) / o.s + this.mrk[1]) / o.ih]; }
}

/* ---------- uydu haritası ---------- */
const Uydu = L.GridLayer.extend({
  createTile(c, bitti) {
    const Z = c.z - 2 + INCE; let k = 0;
    while (Z - k > 7 && !KARO.has(`${Z - k}-${c.x >> k}-${c.y >> k}`)) k++;
    const src = `harita/${Z - k}-${c.x >> k}-${c.y >> k}.webp`;
    if (Z === 7) { /* en uzak görünüm: dört kareyi birleştir */
      const b = document.createElement('canvas'), x = b.getContext('2d'); b.width = b.height = 1024;
      Promise.all([0, 1, 2, 3].map(n => { const ad = `8-${c.x * 2 + (n & 1)}-${c.y * 2 + (n >> 1)}`; return KARO.has(ad) && yukle(`harita/${ad}.webp`).then(im => x.drawImage(im, (n & 1) * 512, (n >> 1) * 512, 512, 512)).catch(() => { }); })).then(() => bitti(null, b));
      return b;
    }
    if (Z - k <= 7) { const b = document.createElement('div'); setTimeout(() => bitti(null, b)); return b; }
    if (!k) { const i = new Image(); i.alt = ''; i.decoding = 'async'; i.onload = () => bitti(null, i); i.onerror = () => bitti(null, i); i.src = src; return i; }
    const cv = document.createElement('canvas'); cv.width = cv.height = 512;
    yukle(src).then(im => { const n = 2 ** k, s = im.width / n, x = cv.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(im, (c.x % n) * s, (c.y % n) * s, s, s, 0, 0, 512, 512); }).catch(() => { }).then(() => bitti(null, cv));
    return cv;
  }
});
const INCE = (window.devicePixelRatio || 1) > 1.4 ? 1 : 0;

/* yol çizgisi kısa yazılmış hâlde saklanır */
function yolcoz(s) {
  const p = []; let i = 0, a = 0, b = 0;
  const oku = () => { let r = 0, k = 0, c; do { c = s.charCodeAt(i++) - 63; r |= (c & 31) << k; k += 5; } while (c >= 32); return r & 1 ? ~(r >> 1) : r >> 1; };
  while (i < s.length) { a += oku(); b += oku(); p.push([a / 1e5, b / 1e5]); }
  return p;
}

/* ---------- ses ---------- */
const Ses = {
  acik: true, c: null,
  kur() {
    if (this.c) { if (this.c.state === 'suspended') this.c.resume(); return; }
    const A = window.AudioContext || window.webkitAudioContext; if (!A) return;
    this.c = new A(); this.ana = this.c.createGain(); this.ana.gain.value = this.acik ? 1 : 0; this.ana.connect(this.c.destination);
    const n = this.c.sampleRate * 5; this.kahve = this.c.createBuffer(1, n, this.c.sampleRate); const v = this.kahve.getChannelData(0); let s = 0;
    for (let i = 0; i < n; i++) { s = (s + .02 * (Math.random() * 2 - 1)) / 1.02; v[i] = s * 3.2; }
    const m = 4000; for (let i = 0; i < m; i++) v[i] = v[i] * (i / m) + v[n - m + i] * (1 - i / m);
    if (this.bekleyen) this.ortam(this.bekleyen);
  },
  ayarla(a) { this.acik = a; if (a) this.kur(); if (this.c) this.ana.gain.setTargetAtTime(a ? 1 : 0, this.c.currentTime, .15); if (this.kayit && !a) this.kayit.pause(); },
  ton(f, sure, guc = .1, tur = 'sine', ne = 0, hedef) {
    if (!this.c || !this.acik) return; const t = this.c.currentTime + ne, o = this.c.createOscillator(), g = this.c.createGain();
    o.type = tur; o.frequency.setValueAtTime(f, t); if (hedef) o.frequency.exponentialRampToValueAtTime(hedef, t + sure);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(guc, t + .006); g.gain.exponentialRampToValueAtTime(.0001, t + sure);
    o.connect(g).connect(this.ana); o.start(t); o.stop(t + sure + .05);
  },
  hisirti(sure, guc, f, q = .8, ne = 0) {
    if (!this.c || !this.acik) return; const t = this.c.currentTime + ne, b = this.c.createBufferSource(), w = this.c.createBiquadFilter(), g = this.c.createGain();
    b.buffer = this.kahve; w.type = 'bandpass'; w.frequency.value = f; w.Q.value = q; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(guc, t + sure * .2); g.gain.linearRampToValueAtTime(0, t + sure);
    b.connect(w).connect(g).connect(this.ana); b.start(t, Math.random() * 3, sure + .1);
  },
  cal(ad) {
    ({ tik: () => this.ton(900, .05, .05, 'triangle'),
      kagit: () => { this.hisirti(.22, 1.6, 2600); this.hisirti(.16, 1.2, 3800, .8, .12); },
      dogru: () => { this.hisirti(.1, 2.4, 3200, 1.2); this.hisirti(.2, 2.6, 3600, 1.2, .1); this.ton(660, .35, .06, 'sine', .12); this.ton(990, .5, .05, 'sine', .22); },
      yanlis: () => { this.hisirti(.12, 2.4, 2800, 1.2); this.hisirti(.12, 2.4, 2800, 1.2, .16); this.ton(196, .3, .08, 'triangle', .05, 150); },
      kanit: () => { this.ton(523, .25, .06); this.ton(784, .5, .06, 'sine', .1); },
      kilit: () => { this.ton(1800, .04, .09, 'square'); this.ton(240, .16, .16, 'triangle', .06); this.ton(120, .3, .16, 'sine', .1); },
      kapi: () => { this.ton(70, .7, .4, 'sine', 0, 45); this.hisirti(1.1, 3, 420, 1.6); } })[ad]?.();
  },
  ortam(ad) {
    this.bekleyen = ad; if (!this.c) return; const t = this.c.currentTime;
    (this.calan || []).forEach(x => { x.g.gain.setTargetAtTime(0, t, .5); x.b.stop(t + 3); }); this.calan = []; clearInterval(this.zil);
    const kat = (tur, f, q, guc, hiz = 0, derin = 0) => {
      const b = this.c.createBufferSource(), w = this.c.createBiquadFilter(), g = this.c.createGain(); b.buffer = this.kahve; b.loop = true; b.playbackRate.value = .9 + Math.random() * .2;
      w.type = tur; w.frequency.value = f; w.Q.value = q; g.gain.value = 0; g.gain.setTargetAtTime(guc, t, 1.2); b.connect(w).connect(g).connect(this.ana); b.start(t, Math.random() * 4);
      if (hiz) { const l = this.c.createOscillator(), d = this.c.createGain(); l.frequency.value = hiz; d.gain.value = derin; l.connect(d).connect(w.frequency); l.start(); l.stop(t + 3600); }
      this.calan.push({ b, g });
    };
    const kus = () => { const f = 2600 + Math.random() * 1500; for (let i = 0, n = 2 + Math.random() * 4 | 0; i < n; i++) this.ton(f + Math.random() * 300, .09, .012, 'sine', i * .13, f * 1.25); };
    const ara = (ms, is) => { this.zil = setInterval(() => { if (this.acik && !document.hidden) is(); }, ms); };
    ({ ic: () => { kat('lowpass', 260, .4, .16); ara(1000, () => this.ton(2100, .02, .006, 'square')); },
      sinif: () => { kat('lowpass', 420, .4, .14); ara(4200, kus); },
      sehir: () => { kat('lowpass', 480, .4, .3, .07, 120); kat('bandpass', 900, .5, .08, .11, 260); ara(5200, kus); },
      su: () => { kat('bandpass', 620, .5, .5, .13, 180); kat('bandpass', 1900, .6, .22, .21, 500); ara(4600, kus); },
      ruzgar: () => { kat('bandpass', 380, .7, .75, .08, 190); kat('bandpass', 950, .8, .2, .05, 380); ara(6400, kus); },
      cekic: () => { kat('lowpass', 380, .4, .24); ara(2600, () => { for (let i = 0; i < 3; i++) { this.ton(1240, .5, .02, 'sine', i * .34); this.ton(2870, .3, .012, 'sine', i * .34); this.hisirti(.05, .8, 2400, 2, i * .34); } }); },
      gar: () => { kat('lowpass', 300, .5, .4); ara(9000, () => { this.ton(660, 1, .018); this.ton(523, 1.4, .018, 'sine', .45); }); },
      gece: () => { kat('lowpass', 300, .5, .22); ara(900, () => { for (let i = 0; i < 4; i++) this.ton(4300, .035, .007, 'sine', i * .055); }); },
      yol: () => { kat('lowpass', 190, .7, 1.1, .3, 40); kat('bandpass', 700, .5, .16, .2, 160); } })[ad]?.();
  }
};
