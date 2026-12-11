// ---------- Giriş sayfası tanıtım filmi: karne, yağan rakamlar, yükselen sütunlar, düşen rozetler ----------
(function(){
const SURE=13000; // tek döngünün süresi (ms)
const CSS=`
.kf{position:relative;width:100%;aspect-ratio:16/9;max-height:78vh;overflow:hidden;border-radius:22px;background:radial-gradient(120% 90% at 50% 0%,#1d3557 0%,#0b1628 62%,#070f1c 100%);isolation:isolate;box-shadow:0 30px 80px -30px rgba(0,0,0,.6)}
.kf-sahne{position:absolute;inset:0;perspective:1150px;perspective-origin:50% 38%}
.kf-olcek{position:absolute;inset:0;transform-style:preserve-3d;transform-origin:50% 52%;transform:scale(var(--kf-s,1))}.kf-sars{position:absolute;inset:0;transform-style:preserve-3d}
.kf-kam{position:absolute;left:50%;top:52%;width:0;height:0;transform-style:preserve-3d}
.kf-karne{position:absolute;left:-330px;top:-215px;width:660px;height:430px;border-radius:14px;background:linear-gradient(160deg,#ffffff 0%,#f4f6fb 100%);box-shadow:0 0 0 1px rgba(15,35,70,.08),0 40px 60px -10px rgba(0,0,0,.55);transform-style:preserve-3d;font-family:Inter,system-ui,sans-serif;color:#0f2346}
.kf-bas{position:absolute;left:28px;top:22px;right:28px;display:flex;justify-content:space-between;align-items:flex-start}
.kf-bas small{display:block;font-size:11px;letter-spacing:.18em;color:#64748b;font-weight:700}
.kf-ad{font-size:27px;font-weight:800;margin-top:4px;letter-spacing:-.01em}
.kf-not{font-size:12px;color:#64748b;margin-top:2px}
.kf-net{text-align:right}.kf-net b{display:block;font-size:34px;line-height:1;color:#0f2346}.kf-net span{font-size:11px;color:#64748b;letter-spacing:.12em;font-weight:700}
.kf-cizgi{position:absolute;left:28px;right:28px;height:1px;background:#e2e8f0}
.kf-satir{position:absolute;left:28px;width:250px;display:flex;justify-content:space-between;font-size:13px;color:#334155}
.kf-satir b{color:#0f2346}
.kf-grafik{position:absolute;left:310px;right:28px;bottom:36px;height:210px;transform-style:preserve-3d}
.kf-zemin{position:absolute;left:0;right:0;bottom:0;height:1px;background:#cbd5e1}
.kf-sutun{position:absolute;bottom:0;width:38px;height:0;transform-style:preserve-3d}
.kf-on,.kf-yan,.kf-ust{position:absolute;left:0;bottom:0;width:38px;backface-visibility:visible}
.kf-on{height:190px;border-radius:6px 6px 0 0;transform-origin:50% 100%;transform:rotateX(-90deg)}
.kf-yan{height:190px;width:14px;left:38px;transform-origin:0 100%;transform:rotateX(-90deg) rotateY(90deg);filter:brightness(.72)}
.kf-mavi .kf-on,.kf-mavi .kf-yan{background:linear-gradient(0deg,#1e4fa8,#3b82f6)}
.kf-sari .kf-on,.kf-sari .kf-yan{background:linear-gradient(0deg,#d18b07,#fcd34d)}
.kf-sari .kf-on{box-shadow:0 0 26px 6px rgba(252,211,77,.55)}
.kf-deger{position:absolute;left:50%;top:100%;transform:translateX(-50%);margin-top:6px;font:800 13px Inter,system-ui,sans-serif;color:#0f2346;white-space:nowrap}
.kf-glif{position:absolute;left:0;top:0;font:800 22px Inter,system-ui,sans-serif;color:#1e3a8a;white-space:nowrap;will-change:transform,opacity}
.kf-glif.g2{color:#d18b07}.kf-glif.g3{color:#0f766e}
.kf-rozet{position:absolute;width:50px;height:50px;transform-origin:50% 50%;will-change:transform}
.kf-rozet svg{width:100%;height:100%;display:block;filter:drop-shadow(0 6px 6px rgba(0,0,0,.35))}
.kf-toz{position:absolute;width:26px;height:26px;margin:-13px;border-radius:50%;background:radial-gradient(circle,rgba(226,220,208,.9),rgba(226,220,208,0) 70%);will-change:transform,opacity}
.kf-golge{position:absolute;width:60px;height:18px;margin:-9px -30px;border-radius:50%;background:radial-gradient(rgba(15,35,70,.45),rgba(15,35,70,0) 70%)}
.kf-isik{position:absolute;inset:-20%;background:radial-gradient(40% 30% at 50% 20%,rgba(255,255,255,.09),transparent 70%);pointer-events:none}
.kf-perde{position:absolute;inset:0;background:#070f1c;opacity:0;pointer-events:none}
.kf-yazi{position:absolute;left:0;right:0;bottom:4%;text-align:center;color:#fff;font:800 clamp(13px,2.4vw,28px)/1.2 Inter,system-ui,sans-serif;letter-spacing:-.01em;opacity:0;text-shadow:0 4px 18px rgba(0,0,0,.5)}
.kf-yazi span{display:block;font-weight:600;font-size:.55em;color:#cbd5e1;margin-top:6px;letter-spacing:.02em}
@media (prefers-reduced-motion:reduce){.kf *{animation:none!important}}
`;
const ROZET={
 madalya:`<svg viewBox="0 0 60 60"><path d="M20 2h8l4 14-6 4z" fill="#2563eb"/><path d="M40 2h-8l-4 14 6 4z" fill="#dc2626"/><circle cx="30" cy="36" r="20" fill="#f5b20b"/><circle cx="30" cy="36" r="15" fill="#fcd34d"/><path d="M30 26l3 6.5 7 .8-5.2 4.8 1.5 7-6.3-3.6-6.3 3.6 1.5-7L20 33.3l7-.8z" fill="#b45309"/></svg>`,
 kupa:`<svg viewBox="0 0 60 60"><path d="M16 8h28v10a14 14 0 0 1-28 0z" fill="#fbbf24"/><path d="M16 12H8a8 8 0 0 0 8 10M44 12h8a8 8 0 0 1-8 10" fill="none" stroke="#f59e0b" stroke-width="4"/><rect x="26" y="31" width="8" height="10" fill="#d97706"/><rect x="17" y="41" width="26" height="9" rx="2" fill="#92400e"/><path d="M24 15h12" stroke="#fff7d6" stroke-width="3" stroke-linecap="round"/></svg>`,
 tac:`<svg viewBox="0 0 60 60"><path d="M8 44 4 16l14 12 12-18 12 18 14-12-4 28z" fill="#facc15" stroke="#b45309" stroke-width="2.5" stroke-linejoin="round"/><rect x="8" y="44" width="44" height="8" rx="2" fill="#eab308" stroke="#b45309" stroke-width="2.5"/><circle cx="30" cy="34" r="4" fill="#dc2626"/><circle cx="18" cy="36" r="3" fill="#2563eb"/><circle cx="42" cy="36" r="3" fill="#2563eb"/></svg>`,
 yildiz:`<svg viewBox="0 0 60 60"><path d="M30 4l7.6 16.3 17.9 2.1-13.2 12.2 3.5 17.6L30 43.4 14.2 52.2l3.5-17.6L4.5 22.4l17.9-2.1z" fill="#fbbf24" stroke="#b45309" stroke-width="2.5" stroke-linejoin="round"/></svg>`};
const SUTUN=[['mavi',.58,'58'],['mavi',.66,'66'],['mavi',.62,'62'],['mavi',.74,'74'],['sari',.92,'92'],['mavi',.81,'81']];
const GLIF=['7','8','9','5','%','%85','%92','A','B','C','D','+3','90','net','✓','100','4','%','12','D','Y'];
let rnd=1;const r=()=>{rnd=(rnd*16807)%2147483647;return (rnd-1)/2147483646};

function kur(kap){
  if(!document.getElementById('kf-css')){const s=document.createElement('style');s.id='kf-css';s.textContent=CSS;document.head.appendChild(s)}
  kap.classList.add('kf');kap.setAttribute('role','img');kap.setAttribute('aria-label','Tanıtım animasyonu: sınav karnesine rakamlar yağıyor, sütun grafikler yükseliyor ve öğrencinin adının yanına rozetler düşüyor.');
  kap.innerHTML=`<div class="kf-isik"></div><div class="kf-sahne"><div class="kf-olcek"><div class="kf-sars"><div class="kf-kam"><div class="kf-karne">
   <div class="kf-bas"><div><small>SINAV KARNESİ</small><div class="kf-ad">Deniz ARSLAN</div><div class="kf-not">7. sınıf · Genel deneme</div></div><div class="kf-net"><b>86,3</b><span>TOPLAM NET</span></div></div>
   <div class="kf-cizgi" style="top:112px"></div>
   ${[['Türkçe','18,7'],['Matematik','16,0'],['Fen Bilimleri','17,3'],['Sosyal Bilgiler','9,7'],['Din Kültürü','10,0'],['İngilizce','9,3']].map((x,i)=>`<div class="kf-satir" style="top:${134+i*42}px"><span>${x[0]}</span><b>${x[1]}</b></div><div class="kf-cizgi" style="top:${158+i*42}px;right:auto;width:250px;background:#eef2f7"></div>`).join('')}
   <div class="kf-grafik">${SUTUN.map((s,i)=>`<div class="kf-sutun kf-${s[0]}" style="left:${8+i*50}px"><div class="kf-on"></div><div class="kf-yan"></div><span class="kf-deger">${s[2]}</span></div>`).join('')}<div class="kf-zemin"></div></div>
   <div class="kf-katman"></div>
  </div></div></div></div></div><div class="kf-yazi">Her deneme bir adım.<span>Takip, analiz ve rozetlerle hedefe.</span></div><div class="kf-perde"></div>`;
  const olc=()=>kap.style.setProperty('--kf-s',Math.min(1.15,kap.clientWidth/1040).toFixed(3));olc();if('ResizeObserver' in window)new ResizeObserver(olc).observe(kap);
  const q=s=>kap.querySelector(s),karne=q('.kf-karne'),kat=q('.kf-katman'),A=[];
  const an=(el,kf,o)=>{const a=el.animate(kf,{duration:SURE,fill:'both',easing:'linear',...o});a.pause();A.push(a);return a};
  // kamera: alçaktan süzülme -> isme yaklaşma -> yukarı uzaklaşma
  an(q('.kf-kam'),[
    {offset:0,transform:'translateY(0px) translateZ(330px) rotateX(74deg) rotateZ(-24deg) translate(140px,120px)',easing:'cubic-bezier(.45,0,.55,1)'},
    {offset:.42,transform:'translateY(0px) translateZ(260px) rotateX(66deg) rotateZ(-10deg) translate(-40px,30px)',easing:'cubic-bezier(.45,0,.55,1)'},
    {offset:.6,transform:'translateY(-150px) translateZ(230px) rotateX(55deg) rotateZ(-4deg) translate(150px,175px)',easing:'cubic-bezier(.45,0,.55,1)'},
    {offset:.73,transform:'translateY(-150px) translateZ(240px) rotateX(55deg) rotateZ(-4deg) translate(145px,172px)',easing:'cubic-bezier(.6,0,.3,1)'},
    {offset:.9,transform:'translateY(-34px) translateZ(-130px) rotateX(30deg) rotateZ(0deg) translate(0px,0px)'},
    {offset:1,transform:'translateY(-34px) translateZ(-140px) rotateX(29deg) rotateZ(0deg) translate(0px,0px)'}]);
  // gökyüzünden yağan harf, rakam ve yüzdeler
  rnd=7;
  for(let i=0;i<46;i++){
    const g=document.createElement('span');g.className='kf-glif'+(r()<.25?' g2':r()<.3?' g3':'');g.textContent=GLIF[Math.floor(r()*GLIF.length)];
    const x=20+r()*600,y=20+r()*390,rz=(r()-.5)*70,bas=(.02+r()*.5),dus=.07+r()*.04,son=bas+dus;
    g.style.fontSize=(16+r()*16|0)+'px';kat.appendChild(g);
    an(g,[{offset:0,opacity:0,transform:`translate(${x}px,${y}px) translateZ(620px) rotateX(-90deg) rotateZ(${rz}deg)`},
      {offset:bas,opacity:0,transform:`translate(${x}px,${y}px) translateZ(620px) rotateX(-90deg) rotateZ(${rz}deg)`,easing:'cubic-bezier(.55,0,1,.45)'},
      {offset:bas+.01,opacity:1},
      {offset:son,opacity:1,transform:`translate(${x}px,${y}px) translateZ(1px) rotateX(0deg) rotateZ(${rz*.4}deg)`},
      {offset:son+.015,opacity:.95,transform:`translate(${x}px,${y}px) translateZ(6px) rotateX(0deg) rotateZ(${rz*.4}deg) scale(1.08)`},
      {offset:Math.min(son+.03,.98),opacity:.55,transform:`translate(${x}px,${y}px) translateZ(1px) rotateX(0deg) rotateZ(${rz*.4}deg)`},
      {offset:.8,opacity:.1,transform:`translate(${x}px,${y}px) translateZ(1px) rotateX(0deg) rotateZ(${rz*.4}deg)`},
      {offset:1,opacity:.1,transform:`translate(${x}px,${y}px) translateZ(1px) rotateX(0deg) rotateZ(${rz*.4}deg)`}]);
  }
  // sütunlar kesintisiz yükselir
  kap.querySelectorAll('.kf-sutun').forEach((s,i)=>{const h=SUTUN[i][1];
    [[s.querySelector('.kf-on'),'rotateX(-90deg)'],[s.querySelector('.kf-yan'),'rotateX(-90deg) rotateY(90deg)']].forEach(([el,b])=>
      an(el,[{offset:0,transform:`${b} scaleY(.02)`},{offset:.08+i*.03,transform:`${b} scaleY(.02)`,easing:'cubic-bezier(.2,.7,.2,1)'},{offset:.5+i*.02,transform:`${b} scaleY(${h*.93})`,easing:'ease-in-out'},{offset:.9,transform:`${b} scaleY(${h})`},{offset:1,transform:`${b} scaleY(${h})`}]));
    const d=s.querySelector('.kf-deger');an(d,[{offset:0,opacity:0},{offset:.3+i*.03,opacity:0},{offset:.36+i*.03,opacity:1},{offset:1,opacity:1}]);
  });
  // rozetler adın yanına ağır şekilde düşer: sarsıntı ve toz
  const iniş=[.635,.672,.709],tur=['madalya','yildiz','kupa'],sars=q('.kf-sars'),sk=[{offset:0,transform:'none'}];
  tur.forEach((t,i)=>{const x=236+i*60,y=24,ti=iniş[i];
    const gol=document.createElement('div');gol.className='kf-golge';gol.style.transform=`translate(${x+25}px,${y+28}px)`;kat.appendChild(gol);
    const rz=document.createElement('div');rz.className='kf-rozet';rz.innerHTML=ROZET[t];kat.appendChild(rz);
    const p=(z,ext='')=>`translate(${x}px,${y}px) translateZ(${z}px) ${ext}`;
    an(rz,[{offset:0,opacity:0,transform:p(760,'rotateZ(-200deg) scale(1.3)')},{offset:ti-.065,opacity:0,transform:p(760,'rotateZ(-200deg) scale(1.3)'),easing:'cubic-bezier(.55,0,1,.6)'},{offset:ti-.06,opacity:1},
      {offset:ti,transform:p(1,'rotateZ(0deg) scale(1.18,.84)')},{offset:ti+.012,transform:p(10,'rotateZ(0deg) scale(.94,1.06)')},{offset:ti+.024,transform:p(2,'rotateZ(0deg) scale(1)')},{offset:1,opacity:1,transform:p(2,'rotateZ(0deg) scale(1)')}]);
    an(gol,[{offset:0,opacity:0,transform:`translate(${x+25}px,${y+28}px) scale(.2)`},{offset:ti-.05,opacity:0,transform:`translate(${x+25}px,${y+28}px) scale(.2)`},{offset:ti,opacity:1,transform:`translate(${x+25}px,${y+28}px) scale(1)`},{offset:1,opacity:.8,transform:`translate(${x+25}px,${y+28}px) scale(1)`}]);
    for(let k=0;k<14;k++){const tz=document.createElement('div');tz.className='kf-toz';kat.appendChild(tz);const a=r()*Math.PI*2,d=40+r()*60,cx=x+25,cy=y+25;
      an(tz,[{offset:0,opacity:0,transform:`translate(${cx}px,${cy}px) translateZ(2px) scale(.3)`},{offset:ti,opacity:0,transform:`translate(${cx}px,${cy}px) translateZ(2px) scale(.3)`,easing:'cubic-bezier(.1,.8,.3,1)'},{offset:ti+.004,opacity:.9},
        {offset:Math.min(ti+.09,.99),opacity:0,transform:`translate(${cx+Math.cos(a)*d}px,${cy+Math.sin(a)*d}px) translateZ(${10+r()*40}px) scale(${1.6+r()*1.6})`},{offset:1,opacity:0,transform:`translate(${cx}px,${cy}px) scale(.3)`}]);}
    const amp=7-i*1.2;[[0,0],[.006,amp],[.012,-amp*.7],[.018,amp*.45],[.026,0]].forEach(([o,v],j)=>sk.push({offset:ti+o,transform:j?`translate(${v*.6}px,${v}px)`:'none'}));
  });
  sk.push({offset:1,transform:'none'});an(sars,sk);
  // son: yazı ve döngü geçişi
  an(q('.kf-yazi'),[{offset:0,opacity:0,transform:'translateY(14px)'},{offset:.86,opacity:0,transform:'translateY(14px)',easing:'ease-out'},{offset:.91,opacity:1,transform:'none'},{offset:.985,opacity:1,transform:'none'},{offset:1,opacity:0,transform:'none'}]);
  an(q('.kf-perde'),[{offset:0,opacity:1},{offset:.03,opacity:0},{offset:.975,opacity:0},{offset:1,opacity:1}]);
  // oynatma: görünürken oynat, değilken dur; hareket azaltma tercihinde son kareyi göster
  const az=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const git=t=>{for(const a of A)a.currentTime=t};
  let oynuyor=false;const oynat=()=>{if(az||oynuyor)return;oynuyor=true;for(const a of A)a.play()},durdur=()=>{if(!oynuyor)return;oynuyor=false;for(const a of A)a.pause()};
  A.forEach(a=>{a.effect.updateTiming({iterations:Infinity})});
  if(az)git(SURE*.92);
  else if('IntersectionObserver' in window){new IntersectionObserver(es=>{for(const e of es)e.isIntersecting?oynat():durdur()},{threshold:.25}).observe(kap);document.addEventListener('visibilitychange',()=>document.hidden?durdur():null)}
  else oynat();
  kap.__git=git;kap.__oynat=oynat;kap.__durdur=durdur;
}
window.karneFilmi=kur;
})();
(function(){const b=()=>{const k=document.getElementById('karneFilm');if(k&&!k.classList.contains('kf'))window.karneFilmi(k)};if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',b);else b();setTimeout(b,800)})();
