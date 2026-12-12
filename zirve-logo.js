// Koçluk Takip · hareketli zirve logosu (dağ: Gemini çizimi, vektöre çevrildi)
// zirveLogo(kap, {oran, hareket, yazi, gecikme}) → oran 0..1: hedefe yakınlık
(function () {
  const sablon = (id) => `
<svg viewBox="60 118 530 372" class="zl-svg" role="img" aria-label="Koçluk Takip">
  <defs><clipPath id="${id}-ufuk"><rect x="0" y="0" width="700" height="474"/></clipPath></defs>
  <g clip-path="url(#${id}-ufuk)"><g class="zl-gunes" transform="translate(0,260)">
    <circle cx="388" cy="240" r="48" fill="#f4a261"/>
    <g stroke="#f4a261" stroke-width="9" stroke-linecap="round"><path d="M388 174v-22"/><path d="M435 193l15-15"/><path d="M341 193l-15-15"/><path d="M454 240h22"/><path d="M435 287l15 15"/></g>
  </g></g>
  <path fill="#1e262c" d="M110.0 469.5C110.0 469.1 145.2 417.0 183.4 360.9L202.1 333.4L217.8 337.7C226.4 340.1 233.7 341.7 234.1 341.3C234.5 340.8 240.0 330.4 246.3 318.0L257.8 295.5L267.6 290.5L277.5 285.5L297.0 258.8C307.7 244.1 316.7 232.1 317.0 232.1C317.3 232.1 324.1 241.8 332.3 253.8C340.4 265.7 348.7 278.0 350.8 281.0L354.6 286.5L363.3 290.7L372.1 295.0L381.6 314.7C386.9 325.6 392.8 338.0 394.7 342.2L398.3 350.0L400.9 348.0C402.3 347.0 411.1 339.6 420.5 331.6C429.9 323.6 437.8 317.0 438.1 317.0C438.4 317.0 439.6 318.7 440.8 320.8C441.9 322.8 451.0 337.5 460.9 353.5L479.0 382.4L489.7 388.0L500.4 393.5L520.2 431.0C531.1 451.6 540.0 468.8 540.0 469.2C540.0 469.7 443.2 470.0 325.0 470.0C206.8 470.0 110.0 469.8 110.0 469.5Z"/>
  <path fill="#1b9f8e" d="M126.6 468.8C127.1 468.1 133.5 458.5 141.0 447.5C148.5 436.5 166.2 410.3 180.4 389.2C194.5 368.2 206.5 351.2 207.0 351.5C207.4 351.8 209.9 355.4 212.5 359.6L217.3 367.2L214.0 380.4C212.2 387.6 210.4 395.1 209.9 397.0L209.1 400.5L211.3 397.9C212.5 396.4 219.0 388.4 225.8 380.0L238.1 364.9L252.9 335.2L267.8 305.5L276.5 301.5L285.2 297.6L300.3 277.3C308.6 266.2 315.5 257.2 315.7 257.4C316.0 257.6 307.8 303.2 306.6 308.5C306.3 309.6 303.0 314.8 299.3 320.0C283.8 341.7 282.9 343.0 284.7 342.2C285.7 341.8 291.2 339.1 296.9 336.2C302.6 333.3 307.4 331.1 307.6 331.3C309.5 333.1 320.0 353.6 319.6 354.6C319.3 355.3 310.9 368.1 301.0 383.0C291.0 398.0 283.0 410.3 283.2 410.5C283.5 410.9 289.2 407.6 305.5 397.5C311.6 393.8 318.7 389.4 321.4 387.8L326.3 384.9L327.5 386.2C328.2 386.9 333.4 395.1 339.0 404.5C344.7 413.9 352.2 426.1 355.8 431.8C359.3 437.5 362.0 442.4 361.7 442.6C361.5 442.9 351.3 438.1 339.1 432.0C326.9 426.0 316.4 421.0 315.7 421.0C315.1 421.1 303.0 432.1 289.0 445.5L263.5 469.9L249.2 470.0L235.0 470.0L235.0 459.9L235.0 449.8L240.4 436.1C251.2 409.1 257.0 393.8 257.0 392.7C256.9 392.0 256.0 392.6 254.9 394.0C253.7 395.4 246.8 403.3 239.5 411.6L226.2 426.6L215.0 430.1L203.9 433.5L190.2 451.8L176.5 470.0L151.2 470.0C131.2 470.0 126.0 469.7 126.6 468.8Z M451.1 435.7C444.4 426.0 405.0 367.4 403.7 365.3C403.2 364.5 408.3 359.5 419.2 350.1L435.5 336.1L436.0 354.5L436.5 373.0L444.2 380.8C448.5 385.0 452.0 389.0 452.0 389.7C452.0 390.3 450.7 393.9 449.0 397.7L446.1 404.7L452.0 424.6C455.2 435.5 457.8 444.6 457.6 444.7C457.5 444.9 454.5 440.8 451.1 435.7Z M370.0 365.0C363.6 356.4 360.5 353.3 356.4 350.9C353.4 349.3 350.8 347.4 350.4 346.9C349.7 345.8 343.0 311.6 343.4 311.2C343.6 311.1 347.0 316.1 350.9 322.4C354.8 328.7 360.2 336.0 362.9 338.7L367.7 343.5L373.4 359.4C376.5 368.1 378.9 375.4 378.7 375.6C378.5 375.8 374.6 371.0 370.0 365.0Z"/>
  <path class="zl-yol" d="M232 470 C292 452 228 424 280 398 S304 352 284 326 S312 282 315 240" fill="none" stroke="#ef5b5b" stroke-width="9" stroke-linecap="round" pathLength="1" stroke-dasharray="1 1" stroke-dashoffset="1"/>
  <line x1="316" y1="236" x2="316" y2="140" stroke="#1e262c" stroke-width="6" stroke-linecap="round"/>
  <path class="zl-bayrak" d="M319 142 L366 156 L319 170 Z" fill="#ef5b5b" transform="translate(0,58)"/>
  <path d="M64 474 H578" stroke="#1e262c" stroke-width="10" stroke-linecap="butt"/>
</svg>`;
  let sayac = 0;
  window.zirveLogo = function (kap, ayar = {}) {
    const oran = Math.max(0, Math.min(1, ayar.oran ?? 1)), id = 'zl' + (++sayac);
    kap.innerHTML = sablon(id) + (ayar.yazi === false ? '' : '<span class="zl-yazi"><b>Koçluk</b> <b>Takip</b></span>');
    kap.classList.add('zl');
    const svg = kap.querySelector('svg'), yol = svg.querySelector('.zl-yol'), bay = svg.querySelector('.zl-bayrak'), gun = svg.querySelector('.zl-gunes');
    const ciz = (o, g) => {
      yol.setAttribute('stroke-dashoffset', String(1 - o));
      bay.setAttribute('transform', `translate(0,${(58 * (1 - o)).toFixed(1)})`);
      gun.setAttribute('transform', `translate(0,${(260 * (1 - g)).toFixed(1)})`);
      gun.style.opacity = g > 0 ? 1 : 0;
    };
    const azalt = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (ayar.hareket === false || azalt) { ciz(oran, oran >= 1 ? 1 : 0); return kap; }
    const sure = 1700 * Math.max(.35, oran), t0 = performance.now() + (ayar.gecikme || 0), yum = (x) => 1 - Math.pow(1 - x, 3);
    ciz(0, 0);
    (function adim(t) {
      if (!kap.isConnected && t - t0 > 100) return;
      const k = Math.min(1, Math.max(0, (t - t0) / sure));
      ciz(oran * yum(k), 0);
      if (k < 1) return requestAnimationFrame(adim);
      if (oran >= 1) { const g0 = performance.now(); (function gunes(tt) { const g = Math.min(1, (tt - g0) / 1200); ciz(1, yum(g)); if (g < 1) requestAnimationFrame(gunes) })(g0); }
    })(performance.now());
    return kap;
  };
})();
