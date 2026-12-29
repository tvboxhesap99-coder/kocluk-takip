// Bütün sesler tarayıcıda üretilir, ses dosyası yoktur.
// Tren sesi katmanlardan oluşur: alçak gümbürtü, ray uğultusu, hava, ray eki vuruşları, hafif cer motoru.
export function sesKur(Baglam){
  let x,ana,ic,yanki,beyaz,kahve,vurus,k={},acik=true,yol=0,dalga=1,dalgaT=0,disari=false,kornaD;
  const kaz=(v,h)=>{const g=x.createGain();g.gain.value=v;g.connect(h);return g};
  const suz=(tip,f,q,h)=>{const b=x.createBiquadFilter();b.type=tip;b.frequency.value=f;b.Q.value=q;b.connect(h);return b};
  const tampon=(sn,f)=>{const b=x.createBuffer(1,x.sampleRate*sn|0,x.sampleRate),d=b.getChannelData(0);f(d,x.sampleRate);return b};
  // döngü birleşim yeri duyulmasın diye uçlar çapraz geçişle kaynatılır
  const kaynat=(d,sr)=>{const n=sr*.4|0,L=d.length;for(let i=0;i<n;i++){const u=i/n;d[L-n+i]=d[L-n+i]*Math.cos(u*Math.PI/2)+d[i]*Math.sin(u*Math.PI/2)}return n/sr};
  const dongu=(b,bas)=>{const n=x.createBufferSource();n.buffer=b;n.loop=true;n.loopStart=bas;n.loopEnd=b.duration;n.start(0,bas+Math.random()*2);return n};
  const cal=(b,t,g,hiz=1,h=ic)=>{const n=x.createBufferSource();n.buffer=b;n.playbackRate.value=hiz;n.connect(kaz(g,h));n.start(t)};
  function hisir(f,sure,guc,q=.8,gec=0,h=ana,atak=.004){const t=x.currentTime+gec,g=kaz(0,h);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(guc,t+atak);g.gain.exponentialRampToValueAtTime(.0005,t+sure);const n=x.createBufferSource();n.buffer=beyaz;n.connect(suz('bandpass',f,q,g));n.start(t,Math.random()*3,sure+.05)}
  function nota(f,sure,guc,gec=0,tip='sine'){const t=x.currentTime+gec,g=kaz(0,ana);g.connect(yanki);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(guc,t+.012);g.gain.exponentialRampToValueAtTime(.0005,t+sure);const o=x.createOscillator();o.type=tip;o.frequency.value=f;o.connect(g);o.start(t);o.stop(t+sure+.05)}
  const tak=(t,g)=>{cal(vurus,t,g*(.8+Math.random()*.4),.93+Math.random()*.14)};
  const S={
    ac(){if(x){x.resume?.();return}
      try{x=Baglam||new (window.AudioContext||window.webkitAudioContext)()}catch{return}
      const komp=x.createDynamicsCompressor();komp.threshold.value=-16;komp.ratio.value=4;komp.connect(x.destination);
      {const alt=suz('highpass',48,.7,komp);ana=kaz(acik?.7:0,suz('highpass',42,.6,alt))}ic=suz('lowpass',1500,.4,ana);
      let b1,b2;beyaz=tampon(6,(d,sr)=>{for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;b1=kaynat(d,sr)});
      kahve=tampon(7,(d,sr)=>{let s=0,m=0;for(let i=0;i<d.length;i++){s=s*.9965+(Math.random()*2-1)*.06;d[i]=s;m=Math.max(m,Math.abs(s))}for(let i=0;i<d.length;i++)d[i]/=m;b2=kaynat(d,sr)});
      // tekerleğin ray ekine vuruşu: gövde ve rayın sönümlü titreşimleri
      const M=[[58,.11,.7],[94,.1,.8],[151,.075,.8],[243,.05,.7],[415,.03,.5],[770,.016,.34],[1340,.009,.2]];
      vurus=tampon(.6,(d,sr)=>{let y=0;for(let i=0;i<d.length;i++){const t=i/sr;let s=0;for(const [f,z,a] of M)s+=a*Math.sin(6.283*f*t)*Math.exp(-t/z);y+=((Math.random()*2-1)-y)*.35;s+=y*1.1*Math.exp(-t/.012);d[i]=s*.32*Math.min(1,t/.0015)}});
      const c=x.createConvolver();c.buffer=tampon(1.7,(d,sr)=>{let y=0;for(let i=0;i<d.length;i++){const t=i/sr;y+=((Math.random()*2-1)-y)*.3;d[i]=y*Math.exp(-t/.38)}});c.connect(kaz(.55,ana));yanki=kaz(.5,c);
      k.gum=kaz(0,ic);k.gumF=suz('lowpass',90,.5,k.gum);dongu(kahve,b2).connect(k.gumF);
      k.ray=kaz(0,ic);k.r1=suz('bandpass',420,1.1,k.ray);k.r2=suz('bandpass',820,1.6,kaz(.5,k.ray));{const n=dongu(beyaz,b1);n.connect(k.r1);n.connect(k.r2)}
      k.hava=kaz(0,ic);k.havaF=suz('lowpass',500,.3,k.hava);dongu(beyaz,b1).connect(suz('highpass',140,.4,k.havaF));
      k.fan=kaz(.018,ic);dongu(beyaz,b1).connect(suz('bandpass',260,.7,k.fan));
      k.cer=kaz(0,ic);k.c=[1,2.02,3.37].map((m,i)=>{const o=x.createOscillator();o.connect(kaz([1,.45,.25][i],k.cer));o.start();return[o,m]});
      k.yag=kaz(0,ana);dongu(beyaz,b1).connect(suz('highpass',1800,.3,suz('lowpass',6500,.3,k.yag)));
      // fren: balata sürtünmesi, keskin ıslık yerine birkaç dar tınlama
      k.fren=kaz(0,ic);{const n=dongu(beyaz,b1);n.connect(suz('bandpass',610,2,kaz(.8,k.fren)));for(const [f,q,g] of[[1180,30,2.2],[1765,45,1.6],[2420,55,.8]])n.connect(suz('bandpass',f,q,kaz(g,k.fren)))}
      const N=16,re=new Float32Array(N),im=new Float32Array(N);for(let i=1;i<N;i++)im[i]=[0,1,.85,.7,.62,.45,.36,.25,.2,.14,.1,.08,.06,.05,.04,.03][i];kornaD=x.createPeriodicWave(re,im)},
    sessiz(b){acik=!b;if(ana)ana.gain.setTargetAtTime(acik?.7:0,x.currentTime,.05)},
    durdur(b){if(x)b?x.suspend():x.resume()},
    kare(v,dt,o){if(!x)return;const t=x.currentTime,u=Math.min(1.1,v/44),h=(p,d,s=.15)=>p.setTargetAtTime(d,t,s);
      if(disari!==!!o.dis){disari=!!o.dis;h(ic.frequency,disari?6500:1500,.08)}
      // hız sabitken bile ses canlı kalsın: yavaş, düzensiz dalgalanma
      dalgaT-=dt;if(dalgaT<0){dalgaT=.25+Math.random()*.6;dalga=.8+Math.random()*.4}
      const d=disari?.55:1;
      h(k.gum.gain,(.05+.6*Math.pow(u,.8))*dalga*d,.3);h(k.gumF.frequency,120+u*130);
      h(k.ray.gain,1.25*Math.pow(u,1.25)*(1.8-dalga*.8)*d,.35);h(k.r1.frequency,330+u*190);h(k.r2.frequency,700+u*330);
      h(k.hava.gain,.3*u*u*d);h(k.havaF.frequency,350+u*500);h(k.fan.gain,disari?.004:.018);
      const yuk=Math.max(0,Math.min(1,(o.ivme||0)/2.5));h(k.cer.gain,v<.3?0:(.006+.03*yuk)*(1-u*.5),.25);for(const [q,m] of k.c)h(q.frequency,(38+v*17)*m,.08);
      h(k.yag.gain,(disari?.05:.03)*(o.yagmur||0));h(k.fren.gain,o.fren&&v>.4?.09*Math.min(1,1.25-Math.min(1,v/16)):0,.2);
      // 25 m'de bir ray eki: iki boji, her bojide iki dingil
      yol+=v*dt;if(yol>25&&v>1){yol%=25;const g=(.3+.4*u)*(disari?.7:1);for(const m of[0,2.6,10.4,13])tak(t+m/v,g);if(v>6)for(const m of[20.5,23.1])tak(t+m/v,g*.4)}},
    makas(v){if(!x)return;const t=x.currentTime;for(const m of[0,2.6,5.2,7.1,10.4,13,16.2])tak(t+m/Math.max(6,v),.5+Math.random()*.25);hisir(520,.9,.05,1,0,ic,.2)},
    kol(){if(x){cal(vurus,x.currentTime,.55,2.3,ana);cal(vurus,x.currentTime+.09,.8,1.5,ana);hisir(2400,.05,.06,2,.09)}},
    kilit(){if(x){cal(vurus,x.currentTime,.9,1.2,ana);hisir(1700,.06,.07,2)}},
    dogru(){if(x){nota(784,.8,.07);nota(1175,1.1,.055,.14)}},
    kacti(){if(x){nota(392,.4,.08);nota(311,.7,.08,.24)}},
    uyari(){if(x)for(let i=0;i<4;i++)nota(960,.2,.06,i*.42,'triangle')},
    korna(sure=.9){if(!x)return;const t=x.currentTime,g=kaz(0,ic),f=suz('lowpass',700,.5,g);g.connect(yanki);suz('peaking',900,1,f);
      g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.12,t+.09);g.gain.setValueAtTime(.12,t+sure);g.gain.exponentialRampToValueAtTime(.0006,t+sure+.3);
      f.frequency.setValueAtTime(500,t);f.frequency.linearRampToValueAtTime(1700,t+.12);f.frequency.setValueAtTime(1700,t+sure);f.frequency.linearRampToValueAtTime(500,t+sure+.28);
      for(const [q,a] of[[277.2,.9],[370,.8],[440,.55]])for(const c of[-3,4]){const o=x.createOscillator();o.setPeriodicWave(kornaD);o.detune.value=c;o.frequency.setValueAtTime(q*.965,t);o.frequency.exponentialRampToValueAtTime(q,t+.11);o.frequency.setValueAtTime(q,t+sure);o.frequency.linearRampToValueAtTime(q*.97,t+sure+.25);o.connect(kaz(a*.5,f));o.start(t);o.stop(t+sure+.35)}},
    kapi(ac){if(x){nota(ac?880:698,.4,.05);nota(ac?698:880,.6,.05,.22);hisir(2600,.7,.07,.5,.4,ana,.06);cal(vurus,x.currentTime+(ac?1.05:1.2),.7,1.25,ana)}},
    durdu(){if(x){cal(vurus,x.currentTime,.4,.8,ana);hisir(3000,1.5,.1,.4,.1,ana,.05);hisir(900,1.1,.05,.5,.1,ana,.05)}}, // fren havası boşalır
    bin(){if(x){const t=x.currentTime;cal(vurus,t,.13,1.9,ana);cal(vurus,t+.3,.1,2.1,ana)}},
    duduk(){if(!x)return;for(const g of[0,.32]){nota(2350,.24,.028,g);nota(2475,.24,.022,g)}},
    gelen(){if(x){nota(660,.2,.04,0,'triangle');nota(880,.3,.04,.11,'triangle')}},
  };
  return S}
