/* Masa oyunu: KİLİTLİ SANDIK. PLAN50 §4.4 'sandik', eklenti sözleşmesi §7.4.
   Üstte renkli şekil sırası, altta dört büyük düğme (turuncu daire, mor üçgen, turkuaz kare, pembe yıldız).
   Sıradaki şeklin düğmesine basılır; yanlışta sandık yumuşakça sallanır ve sıra baştan başlar (ceza yok).
   ayar.gizle: sıra 2,5 sn görünür, sonra küçük perdelerle örtülür; göz düğmesi ya da yanlış basış 2 sn yeniden gösterir. */
(function (g) {
  'use strict';
  var PI = Math.PI, TAU = PI * 2, sin = Math.sin, cos = Math.cos, min = Math.min, max = Math.max;

  /* ---------- yerleşim (iç alan x 330–1270, y 262–798) ---------- */
  var SY = 323, ARA = 124, SR = 40;                     // şekil sırası: merkez y, aralık, şekil yarıçapı
  var CX = 800, CY = 486, CW = 310, CH = 112;           // sandık gövdesi (CY = gövde üstü/menteşe çizgisi)
  var BY = 716, BR = 72, BHIT = 96, BX = [500, 700, 900, 1100];
  var GR = 64, GHIT = 78;                               // göz düğmesi
  var ILK = 2.5, TEKRAR = 2;
  var SEKIL = [ // açık, koyu
    ['#f7a043', '#c4681c'],   // 0 turuncu daire
    ['#a477dc', '#6c45a8'],   // 1 mor üçgen
    ['#3cc4b9', '#22877f'],   // 2 turkuaz kare
    ['#f581b6', '#c24f86']    // 3 pembe yıldız
  ];

  function hata(e, yer) { try { g.DF && DF.hata && DF.hata('mini_sandik.' + (yer || ''), e); } catch (x) {} }
  function simdi() { return (g.DF && typeof DF.zaman === 'number') ? DF.zaman : 0; }
  function efekt(ad) { try { g.SES && SES.efekt && SES.efekt(ad); } catch (e) { hata(e, 'ses'); } }
  function kesir(a) { a = sin(a * 12.9898 + 78.233) * 43758.5453; return a - Math.floor(a); }
  function yumusak(k) { k = max(0, min(1, k)); return k * k * (3 - 2 * k); }
  function geriTasan(k) { k = max(0, min(1, k)); var s = 1.6; k -= 1; return 1 + k * k * ((s + 1) * k + s); }

  /* ---------- ipucu resmi (IPUCU yoksa KARAKTER yedeği; o da çizemezse küçük kendi resmimiz) ---------- */
  var RENK = { kirmizi: ['#ec5f55', '#b23a35'], mavi: ['#5b9be0', '#2f62a6'], sari: ['#f7c843', '#c39320'],
    yesil: ['#6cc068', '#3e8a43'], 'var': ['#b08868', '#7a5a42'] };
  var bosMu = {};
  function karakterCizer(oz, de) {
    var k = oz + ':' + de;
    if (k in bosMu) return !bosMu[k];
    var ciz = false;
    try {
      var cv = document.createElement('canvas'); cv.width = cv.height = 64;
      var x = cv.getContext('2d');
      KARAKTER.ozellikCiz(x, oz, de, 32, 32, 26, 0);
      var d = x.getImageData(0, 0, 64, 64).data;
      for (var i = 3; i < d.length; i += 16) if (d[i] > 10) { ciz = true; break; }
    } catch (e) { ciz = true; }
    bosMu[k] = !ciz;
    return ciz;
  }
  function kendiResim(c, oz, de, x, y, r) {
    var u = r / 50, rk = RENK[de] || RENK['var'];
    c.save(); c.translate(x, y); c.scale(u, u); c.lineJoin = 'round'; c.lineCap = 'round';
    if (oz === 'cizme') {
      c.beginPath(); c.moveTo(-14, -40); c.lineTo(12, -40); c.lineTo(12, 14); c.quadraticCurveTo(34, 14, 36, 30);
      c.lineTo(36, 38); c.lineTo(-16, 38); c.lineTo(-16, -38); c.closePath();
      c.fillStyle = rk[0]; c.fill(); c.lineWidth = 4; c.strokeStyle = rk[1]; c.stroke();
      c.fillStyle = rk[1]; c.fillRect(-16, 30, 52, 8);
      c.fillStyle = 'rgba(255,255,255,.45)'; c.fillRect(-9, -34, 6, 40);
    } else if (oz === 'el') {
      if (de === 'cicek') {
        c.strokeStyle = '#5c9a4c'; c.lineWidth = 5; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, 42); c.stroke();
        for (var i = 0; i < 5; i++) { c.beginPath(); c.ellipse(15 * cos(i * 1.2566), -12 + 15 * sin(i * 1.2566), 12, 9, i * 1.2566, 0, TAU); c.fillStyle = '#f08bb4'; c.fill(); }
        c.beginPath(); c.arc(0, -12, 9, 0, TAU); c.fillStyle = '#ffd35a'; c.fill();
      } else if (de === 'dondurma') {
        c.beginPath(); c.moveTo(-16, -4); c.lineTo(16, -4); c.lineTo(0, 42); c.closePath(); c.fillStyle = '#e0a45c'; c.fill();
        c.beginPath(); c.arc(0, -14, 19, 0, TAU); c.fillStyle = '#ffc2d6'; c.fill();
        c.beginPath(); c.arc(-6, -20, 5, 0, TAU); c.fillStyle = 'rgba(255,255,255,.6)'; c.fill();
      } else {
        c.strokeStyle = '#9a8a8a'; c.lineWidth = 3; c.beginPath(); c.moveTo(0, 8); c.quadraticCurveTo(10, 26, 0, 44); c.stroke();
        c.beginPath(); c.ellipse(0, -16, 22, 26, 0, 0, TAU); c.fillStyle = '#d98ad6'; c.fill();
        c.beginPath(); c.ellipse(-8, -26, 5, 8, -.4, 0, TAU); c.fillStyle = 'rgba(255,255,255,.55)'; c.fill();
      }
    } else {   // son yedek: renkli yuvarlak (en azından renk görünsün)
      c.beginPath(); c.arc(0, 0, 34, 0, TAU); c.fillStyle = rk[0]; c.fill(); c.lineWidth = 5; c.strokeStyle = rk[1]; c.stroke();
    }
    c.restore();
  }
  function tekResim(c, p, x, y, r, t) {
    var de = p.deger;
    if (de === true) de = 'var';
    try {
      if (g.KARAKTER && KARAKTER.ozellikCiz && karakterCizer(p.ozellik, de)) KARAKTER.ozellikCiz(c, p.ozellik, de, x, y, r, t);
      else kendiResim(c, p.ozellik, de, x, y, r);
    } catch (e) { hata(e, 'tekResim'); }
  }
  function resim(c, ip, x, y, r, t) {
    if (!ip) return;
    if (g.IPUCU && IPUCU.kart) {
      try { c.save(); IPUCU.kart(c, ip, x, y, r, t); c.restore(); return; } catch (e) { try { c.restore(); } catch (x2) {} hata(e, 'IPUCU.kart'); }
    }
    var par;
    if (ip.ozellik === 've' && ip.ve && ip.ve.length) par = ip.ve;
    else if (ip.ozellik === 'ayni' && Array.isArray(ip.deger)) par = ip.deger.map(function (a) { return { ozellik: a, deger: 'var' }; });
    else if (Array.isArray(ip.deger)) par = ip.deger.map(function (a) { return { ozellik: ip.ozellik, deger: a }; });
    else par = [ip];
    if (par.length > 1) { tekResim(c, par[0], x - r * 0.52, y, r * 0.5, t); tekResim(c, par[1], x + r * 0.52, y, r * 0.5, t); }
    else tekResim(c, par[0], x, y, r, t);
    if (ip.degil) {
      c.save(); c.lineCap = 'round'; c.strokeStyle = 'rgba(214,84,74,.8)'; c.lineWidth = r * 0.11;
      c.beginPath(); c.moveTo(x - r * 0.72, y + r * 0.62); c.lineTo(x + r * 0.72, y - r * 0.62); c.stroke(); c.restore();
    }
  }

  /* ---------- kurulum ---------- */
  function uzunluk(o) { var a = o.ayar || {}; return a.uzunluk === 4 || a.uzunluk === '4' ? 4 : 3; }
  function gizli(o) { var a = o.ayar || {}; return !!a.gizle; }
  function kur(o) {
    try {
      var L = uzunluk(o), no = +o.no || 0, i = +o.i || 0, sira = [0, 1, 2, 3], k;
      // belirlenimci karıştırma (no, i): 3'lükte üç farklı şekil, 4'lükte dördü de bir kez
      for (k = 3; k > 0; k--) {
        var j = Math.floor(kesir(no * 5.17 + i * 11.3 + k * 2.71 + 0.37) * (k + 1)) % (k + 1), tmp = sira[k];
        sira[k] = sira[j]; sira[j] = tmp;
      }
      sira = sira.slice(0, L);
      o.sira = sira; o.L = L; o.gizle = gizli(o);
      o.ilerle = 0; o.yanT = []; o.basT = -9; o.basK = -1; o.salT = -9; o.bitti = false; o.bitT = -9;
      var at = +o.at || simdi();
      o.gosterBit = o.gizle ? at + ILK : 1e9;
      o.perde = []; for (k = 0; k < L; k++) o.perde.push(0);
      o.sonT = -1; o.gozT = -9;
      o.bekle = 1.2;                      // ev sahibine öneri: bitince kapatmadan önce bu kadar bekle (kapak açılsın, ipucu çıksın)
    } catch (e) { hata(e, 'kur'); o.sira = [0, 1, 2]; o.L = 3; o.ilerle = 0; o.yanT = []; o.perde = [0, 0, 0]; o.gosterBit = 1e9; }
  }
  function solX(o) { return CX - (o.L - 1) * ARA / 2; }
  function gozX(o) { return CX + (o.L - 1) * ARA / 2 + SR + 36 + GR + 8; }
  function goster(o, sure) { o.gosterBit = max(o.gosterBit || 0, simdi() + sure); }

  function dokun(o, x, y, surukle) {
    try {
      if (!o.sira) kur(o);
      if (surukle || o.bitti || o.done) return 0;
      if (o.gizle && Math.hypot(x - gozX(o), y - SY) < GHIT) {
        goster(o, TEKRAR); o.gozT = simdi(); efekt('pop'); return 0;
      }
      var k = -1;
      for (var j = 0; j < 4; j++) if (Math.hypot(x - BX[j], y - BY) < BHIT) { k = j; break; }
      if (k < 0) return 0;
      o.basK = k; o.basT = simdi();
      if (k === o.sira[o.ilerle]) {
        o.yanT[o.ilerle] = simdi(); o.ilerle++;
        efekt('klik');
        if (o.ilerle >= o.L) { o.bitti = true; o.bitT = simdi(); efekt('kilit'); return 1; }
        return 2;
      }
      o.ilerle = 0; o.yanT = []; o.salT = simdi();
      if (o.gizle) goster(o, TEKRAR);
      return -1;
    } catch (e) { hata(e, 'dokun'); return 0; }
  }
  function birak() { return 0; }
  function sonraki(o) {
    if (!o.sira) kur(o);
    var k = o.sira[min(o.ilerle, o.L - 1)];
    return { x: BX[k], y: BY };
  }

  /* ---------- çizim ---------- */
  function sekil(c, k, x, y, r) {
    var rk = SEKIL[k];
    c.save(); c.translate(x, y); c.lineJoin = 'round';
    c.beginPath();
    if (k === 0) c.arc(0, 0, r, 0, TAU);
    else if (k === 1) { c.moveTo(0, -r * 1.02); c.lineTo(r * 1.06, r * 0.8); c.lineTo(-r * 1.06, r * 0.8); c.closePath(); }
    else if (k === 2) c.roundRect(-r * 0.86, -r * 0.86, r * 1.72, r * 1.72, r * 0.2);
    else for (var i = 0; i < 10; i++) { var rr = i % 2 ? r * 0.5 : r * 1.08, a = i * PI / 5 - PI / 2; c.lineTo(cos(a) * rr, sin(a) * rr + r * 0.08); }
    c.closePath();
    c.fillStyle = rk[0]; c.fill(); c.lineWidth = r * 0.12; c.strokeStyle = rk[1]; c.stroke();
    // küçük parlaklık
    c.beginPath(); c.ellipse(-r * 0.3, -r * 0.3, r * 0.2, r * 0.11, -0.6, 0, TAU); c.fillStyle = 'rgba(255,255,255,.55)'; c.fill();
    c.restore();
  }
  function pirilti(c, x, y, r, a) {
    if (a <= 0) return;
    c.save(); c.globalAlpha = min(1, a); c.translate(x, y); c.fillStyle = '#fff6c8';
    c.beginPath();
    for (var k = 0; k < 8; k++) { var rr = k % 2 ? r * 0.28 : r, an = k * PI / 4 - PI / 2; c.lineTo(cos(an) * rr, sin(an) * rr); }
    c.closePath(); c.fill(); c.restore();
  }
  function perdeCiz(c, x, y, k, t) {
    // küçük kırmızı-kadife perde, iki kanat; k: 0 açık, 1 kapalı
    if (k <= 0.01) return;
    var w = SR + 16, h = SR * 2 + 22;
    c.save(); c.translate(x, y);
    for (var s = -1; s <= 1; s += 2) {
      var en = w * k;
      c.beginPath();
      c.moveTo(s * w, -h / 2); c.lineTo(s * (w - en), -h / 2);
      c.quadraticCurveTo(s * (w - en * 1.08), 0, s * (w - en), h / 2);
      c.lineTo(s * w, h / 2); c.closePath();
      c.fillStyle = '#c95b63'; c.fill();
      for (var f = 1; f < 3; f++) { var fx = s * (w - en * f / 3); c.beginPath(); c.moveTo(fx, -h / 2 + 4); c.lineTo(fx, h / 2 - 4); c.strokeStyle = '#a7434d'; c.lineWidth = 3; c.stroke(); }
    }
    c.beginPath(); c.roundRect(-w - 4, -h / 2 - 9, w * 2 + 8, 14, 7); c.fillStyle = '#e8b25a'; c.fill();
    c.restore();
  }
  function levha(c, o, t, saydam) {
    if (saydam <= 0) return;
    var x0 = solX(o), w = (o.L - 1) * ARA + SR * 2 + 64;
    c.save(); c.globalAlpha = saydam;
    // ipler (levha sandığa asılı gibi)
    c.strokeStyle = '#a7774e'; c.lineWidth = 5;
    c.beginPath(); c.moveTo(CX - 90, SY + 50); c.lineTo(CX - 60, CY - 66); c.moveTo(CX + 90, SY + 50); c.lineTo(CX + 60, CY - 66); c.stroke();
    c.beginPath(); c.roundRect(CX - w / 2, SY - 58 + 6, w, 116, 26); c.fillStyle = '#9b6340'; c.fill();
    c.beginPath(); c.roundRect(CX - w / 2, SY - 58, w, 116, 26);
    var gr = c.createLinearGradient(0, SY - 58, 0, SY + 58); gr.addColorStop(0, '#f6d29f'); gr.addColorStop(1, '#e0a970');
    c.fillStyle = gr; c.fill(); c.lineWidth = 4; c.strokeStyle = '#9b6340'; c.stroke();
    for (var k = 0; k < o.L; k++) {
      var x = x0 + k * ARA, yan = k < o.ilerle, dy = 0, z = 1;
      c.beginPath(); c.arc(x, SY, SR + 12, 0, TAU); c.fillStyle = yan ? '#ffe9a0' : '#ecd2aa'; c.fill();
      if (yan) {
        var d = t - (o.yanT[k] || -9);
        z = 1 + 0.25 * sin(min(1, d / 0.35) * PI);
        c.beginPath(); c.arc(x, SY, SR + 12, 0, TAU); c.lineWidth = 6; c.strokeStyle = '#f2c14e'; c.stroke();
        if (d < 0.8) pirilti(c, x + SR + 4, SY - SR - 2, 16 * sin(d / 0.8 * PI), 1 - d / 0.8);
      } else if (k === o.ilerle && !o.bitti && o.perde[k] < 0.5) {
        c.beginPath(); c.arc(x, SY, SR + 12 + 3 * sin(t * 3.2), 0, TAU); c.lineWidth = 4; c.strokeStyle = 'rgba(242,193,78,.8)'; c.stroke();
      }
      c.save(); c.globalAlpha *= yan || o.bitti ? 1 : 0.92;
      sekil(c, o.sira[k], x, SY + dy, SR * z * (yan ? 1 : 0.94));
      c.restore();
      perdeCiz(c, x, SY, o.perde[k], t);
    }
    c.restore();
  }
  function gozDugme(c, o, t) {
    var x = gozX(o), y = SY, bas = t - o.gozT < 0.18 ? 0.92 : 1;
    c.save(); c.translate(x, y); c.scale(bas, bas);
    c.beginPath(); c.arc(0, 6, GR, 0, TAU); c.fillStyle = '#3f7f86'; c.fill();
    c.beginPath(); c.arc(0, 0, GR, 0, TAU);
    var gr = c.createLinearGradient(0, -GR, 0, GR); gr.addColorStop(0, '#8fd6d6'); gr.addColorStop(1, '#4fa9ad');
    c.fillStyle = gr; c.fill(); c.lineWidth = 4; c.strokeStyle = '#3f7f86'; c.stroke();
    // göz
    c.beginPath(); c.moveTo(-40, 0); c.quadraticCurveTo(0, -36, 40, 0); c.quadraticCurveTo(0, 36, -40, 0); c.closePath();
    c.fillStyle = '#ffffff'; c.fill(); c.lineWidth = 4; c.strokeStyle = '#2d5d63'; c.stroke();
    c.beginPath(); c.arc(0, 0, 15, 0, TAU); c.fillStyle = '#5a3d2e'; c.fill();
    c.beginPath(); c.arc(-5, -5, 5, 0, TAU); c.fillStyle = '#ffffff'; c.fill();
    c.restore();
  }
  function sandik(c, o, t) {
    var d = o.bitti ? t - o.bitT : -1;
    var sal = t - o.salT, aci = sal < 0.5 ? 0.05 * sin(sal * 24) * (1 - sal / 0.5) : 0;
    c.save(); c.translate(CX, CY + CH); c.rotate(aci); c.translate(-CX, -(CY + CH));
    // gölge
    c.beginPath(); c.ellipse(CX, CY + CH + 6, CW * 0.58, 18, 0, 0, TAU); c.fillStyle = 'rgba(120,70,40,.22)'; c.fill();
    var x0 = CX - CW / 2;
    // içerideki ışık (açılınca)
    var ac = d < 0 ? 0 : yumusak((d - 0.08) / 0.26);
    // açılan kapağın iç yüzü (menteşenin arkasında yukarı kalkar)
    if (ac > 0) {
      var kh = 112 * ac, ust = CW / 2 - 14;
      c.beginPath(); c.moveTo(-CW / 2 + CX, CY); c.lineTo(CX - ust, CY - kh + 14); c.quadraticCurveTo(CX - ust, CY - kh, CX - ust + 16, CY - kh);
      c.lineTo(CX + ust - 16, CY - kh); c.quadraticCurveTo(CX + ust, CY - kh, CX + ust, CY - kh + 14); c.lineTo(CX + CW / 2, CY); c.closePath();
      c.fillStyle = '#7b4429'; c.fill(); c.lineWidth = 5; c.strokeStyle = '#5e321d'; c.stroke();
      c.beginPath(); c.roundRect(CX - ust + 22, CY - kh + 16 * ac, (ust - 22) * 2, max(1, kh - 26 * ac), 10); c.fillStyle = '#93593a'; c.fill();
      c.beginPath(); c.moveTo(CX - ust, CY - kh + 10); c.lineTo(CX + ust, CY - kh + 10); c.lineWidth = 7; c.strokeStyle = '#e8b25a'; c.stroke();
    }
    // gövde
    c.beginPath(); c.roundRect(x0, CY, CW, CH, 18);
    var gr = c.createLinearGradient(0, CY, 0, CY + CH); gr.addColorStop(0, '#c98352'); gr.addColorStop(1, '#a3613a');
    c.fillStyle = gr; c.fill(); c.lineWidth = 5; c.strokeStyle = '#7b4429'; c.stroke();
    c.strokeStyle = 'rgba(123,68,41,.45)'; c.lineWidth = 3;
    for (var j = 1; j < 3; j++) { c.beginPath(); c.moveTo(x0 + 10, CY + j * CH / 3); c.lineTo(x0 + CW - 10, CY + j * CH / 3); c.stroke(); }
    for (var s = -1; s <= 1; s += 2) { c.beginPath(); c.roundRect(CX + s * (CW / 2 - 52) - 14, CY, 28, CH, 6); c.fillStyle = '#e8b25a'; c.fill(); c.strokeStyle = '#b9832f'; c.lineWidth = 3; c.stroke(); }
    if (ac > 0) {
      c.beginPath(); c.ellipse(CX, CY + 2, CW / 2 - 12, 26 * ac, 0, PI, TAU); c.fillStyle = '#5b3424'; c.fill();
      c.save(); c.globalAlpha = ac * 0.8;
      var ig = c.createRadialGradient(CX, CY, 10, CX, CY - 40, 220); ig.addColorStop(0, 'rgba(255,236,160,.95)'); ig.addColorStop(1, 'rgba(255,236,160,0)');
      c.fillStyle = ig; c.beginPath(); c.moveTo(CX - CW / 2 + 20, CY); c.lineTo(CX - 210, CY - 250); c.lineTo(CX + 210, CY - 250); c.lineTo(CX + CW / 2 - 20, CY); c.closePath(); c.fill();
      c.restore();
    }
    // kapağın ön yüzü (açılırken menteşeye doğru yassılaşıp kaybolur)
    if (ac < 1) {
      c.save();
      c.translate(CX, CY); c.scale(1, 1 - ac);
      c.beginPath(); c.moveTo(-CW / 2, 0); c.lineTo(-CW / 2, -30); c.bezierCurveTo(-CW / 2, -88, CW / 2, -88, CW / 2, -30); c.lineTo(CW / 2, 0); c.closePath();
      var kg = c.createLinearGradient(0, -76, 0, 0); kg.addColorStop(0, '#d8925c'); kg.addColorStop(1, '#b56d40');
      c.fillStyle = kg; c.fill(); c.lineWidth = 5; c.strokeStyle = '#7b4429'; c.stroke();
      for (var s2 = -1; s2 <= 1; s2 += 2) { c.beginPath(); c.roundRect(s2 * (CW / 2 - 52) - 14, -72, 28, 72, 6); c.fillStyle = '#e8b25a'; c.fill(); c.strokeStyle = '#b9832f'; c.lineWidth = 3; c.stroke(); }
      c.restore();
    }
    // asma kilit (açılınca kancası kalkar, kilit süzülerek kaybolur)
    var kd = d < 0 ? 0 : min(1, d / 0.12), kAlfa = d < 0 ? 1 : 1 - yumusak((d - 0.1) / 0.2);
    if (kAlfa > 0) {
      c.save(); c.globalAlpha = kAlfa; c.translate(CX, CY + 26 + 30 * max(0, (d - 0.1) / 0.2));
      c.beginPath(); c.arc(0, -6 - 16 * kd, 22, PI, TAU); c.lineWidth = 10; c.strokeStyle = '#9aa3ad'; c.stroke();
      c.beginPath(); c.roundRect(-34, -6, 68, 58, 14); c.fillStyle = '#f2c14e'; c.fill(); c.lineWidth = 4; c.strokeStyle = '#b9832f'; c.stroke();
      // kalp biçimli anahtar deliği (dost bir sandık)
      c.beginPath(); c.arc(-6, 16, 7, 0, TAU); c.arc(6, 16, 7, 0, TAU); c.fillStyle = '#8a5a26'; c.fill();
      c.beginPath(); c.moveTo(-12, 19); c.lineTo(0, 34); c.lineTo(12, 19); c.closePath(); c.fill();
      c.restore();
    }
    c.restore();
  }
  function dugmeler(c, o, t) {
    var a = o.bitti ? max(0.35, 1 - (t - o.bitT) / 0.3) : 1;
    c.save(); c.globalAlpha = a;
    for (var k = 0; k < 4; k++) {
      var bas = k === o.basK && t - o.basT < 0.2, dy = bas ? 7 : 0;
      c.save(); c.translate(BX[k], BY);
      c.beginPath(); c.arc(0, 9, BR, 0, TAU); c.fillStyle = '#9b6340'; c.fill();
      c.beginPath(); c.arc(0, dy, BR, 0, TAU);
      var gr = c.createLinearGradient(0, -BR, 0, BR); gr.addColorStop(0, '#fff8e6'); gr.addColorStop(1, '#f2d9ad');
      c.fillStyle = gr; c.fill(); c.lineWidth = 5; c.strokeStyle = '#b97f52'; c.stroke();
      sekil(c, k, 0, dy, 38);
      c.restore();
    }
    c.restore();
  }
  function cikanIpucu(c, o, t) {
    var d = t - o.bitT - 0.16;
    if (d <= 0) return;
    var u = geriTasan(min(1, d / 0.4)), y = CY - 10 - 92 * yumusak(d / 0.4), r = 92 * u;
    c.save();
    var ig = c.createRadialGradient(CX, y, 10, CX, y, r * 1.6); ig.addColorStop(0, 'rgba(255,240,180,.9)'); ig.addColorStop(1, 'rgba(255,240,180,0)');
    c.fillStyle = ig; c.beginPath(); c.arc(CX, y, r * 1.6, 0, TAU); c.fill();
    var genis = false;
    try { genis = g.IPUCU && IPUCU.genis ? !!IPUCU.genis(o.ip) : (o.ip && (o.ip.ozellik === 've' || o.ip.ozellik === 'ayni' || Array.isArray(o.ip.deger))); } catch (e) { genis = false; }
    c.beginPath();
    if (genis) c.roundRect(CX - r * 1.75, y - r * 1.05, r * 3.5, r * 2.1, r * 0.45); else c.arc(CX, y, r * 1.12, 0, TAU);
    c.fillStyle = '#fffaf0'; c.fill(); c.lineWidth = 6; c.strokeStyle = '#59ae78'; c.stroke();
    resim(c, o.ip, CX, y, r * 0.9, t);
    var yer = [[-150, -60], [150, -40], [-120, 90], [130, 100], [0, -150]];
    for (var k = 0; k < yer.length; k++) {
      var p = (d - 0.1 - k * 0.07) / 0.9;
      if (p > 0 && p < 1) pirilti(c, CX + yer[k][0], y + yer[k][1], 26 * sin(p * PI), sin(p * PI));
    }
    c.restore();
  }

  function ciz(c, o, t) {
    try {
      if (!o.sira) kur(o);
      var dt = o.sonT < 0 ? 0 : max(0, min(0.1, t - o.sonT)); o.sonT = t;
      var acik = !o.gizle || t < o.gosterBit || o.bitti;
      for (var k = 0; k < o.L; k++) {
        var hedef = acik || k < o.ilerle ? 0 : 1;
        o.perde[k] += (hedef - o.perde[k]) * min(1, dt * 9);
        if (dt === 0) o.perde[k] = hedef;
      }
      c.save();
      sandik(c, o, t);
      levha(c, o, t, o.bitti ? 1 - yumusak((t - o.bitT - 0.05) / 0.3) : 1);
      if (o.gizle && !o.bitti) gozDugme(c, o, t);
      dugmeler(c, o, t);
      if (o.bitti) cikanIpucu(c, o, t);
      c.restore();
    } catch (e) { try { c.restore(); } catch (x) {} hata(e, 'ciz'); }
  }

  g.MASA_EK = g.MASA_EK || {};
  g.MASA_EK.sandik = {
    soz: function (o) { var a = (o && o.ayar) || {}; return a.gizle ? 'mini_sandik_ezber' : 'mini_sandik'; },
    kur: kur, ciz: ciz, dokun: dokun, birak: birak, sonraki: sonraki
  };
})(window);
