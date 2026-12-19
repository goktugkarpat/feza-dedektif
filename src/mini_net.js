/* Masa oyunu: DÜRBÜN (netleştir). PLAN50 §4.4 'net', eklenti sözleşmesi §7.4.
   Dürbünün iki yuvarlak camında ipucu resmi bulanık görünür; alttaki sürgünün topuzu doğru yere getirilince netleşir.
   Bulanıklık ctx.filter OLMADAN yapılır (Safari'de yok): resim bir kez ekran dışı tuvale çizilir, sonra kaydırılmış
   soluk kopyaları üst üste konur (kopyaların ortalaması = yumuşak bulanıklık). Ceza yok, kaybetme yok. */
(function (g) {
  'use strict';
  var PI = Math.PI, TAU = PI * 2, sin = Math.sin, cos = Math.cos, min = Math.min, max = Math.max, abs = Math.abs;

  /* ---------- yerleşim (sahne birimi; iç alan x 330–1270, y 262–798) ---------- */
  var VX = 800, VY = 446, LR = 158, LD = 112;          // görüntü merkezi, cam yarıçapı, camların merkezden uzaklığı
  var RES_R = 128;                                      // ipucu resminin yarıçapı
  var RX0 = 455, RX1 = 1145, RY = 712, KR = 62;         // sürgü rayı ve topuz yarıçapı
  var TOL = 0.06, DUR = 0.35, BMAX = 60;                // ±%6, 0,35 sn, en çok 60 birim kayma
  var ZEMIN = '#e7f2ee';                                // camın içi (düz renk: kopyaların kenarı görünmesin)

  function hata(e, yer) { try { g.DF && DF.hata && DF.hata('mini_net.' + (yer || ''), e); } catch (x) {} }
  function simdi() { return (g.DF && typeof DF.zaman === 'number') ? DF.zaman : 0; }
  function efekt(ad) { try { g.SES && SES.efekt && SES.efekt(ad); } catch (e) { hata(e, 'ses'); } }
  function kesir(a) { a = sin(a * 12.9898 + 78.233) * 43758.5453; return a - Math.floor(a); }
  function yumusak(k) { k = max(0, min(1, k)); return k * k * (3 - 2 * k); }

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

  /* ---------- ekran dışı resim (bir kez) ---------- */
  var OLC = 2, PAY = 24;                                // çözünürlük çarpanı, resmin çevresindeki boşluk
  function hazirla(o) {
    try {
      var s = (RES_R + PAY) * 2, cv = document.createElement('canvas');
      cv.width = cv.height = s * OLC;
      var x = cv.getContext('2d');
      x.fillStyle = ZEMIN; x.fillRect(0, 0, cv.width, cv.height);
      x.scale(OLC, OLC);
      resim(x, o.ip, s / 2, s / 2, RES_R, 0.5);
      o.tuval = cv; o.tuvalS = s;
    } catch (e) { o.tuval = null; hata(e, 'hazirla'); }
  }

  /* Bulanıklığın ikinci yarısı: resmi küçük bir tuvale küçültüp büyütmek (yumuşak geçiş, ctx.filter gerekmez).
     Kaydırılmış kopyalar tek başına ince çizgileri "halka halka" gösterirdi; küçültme bunları eritir. */
  var KUCUK = null;
  function kucult(o, bl) {
    try {
      if (bl < 6 || !o.tuval) return o.tuval;
      var bolen = 1 + bl / 3.2, w = max(8, Math.round(o.tuval.width / bolen));
      if (!KUCUK) KUCUK = document.createElement('canvas');
      if (KUCUK.width !== w) { KUCUK.width = w; KUCUK.height = w; }
      var x = KUCUK.getContext('2d');
      x.imageSmoothingEnabled = true; try { x.imageSmoothingQuality = 'high'; } catch (e) {}
      x.drawImage(o.tuval, 0, 0, w, w);
      return KUCUK;
    } catch (e) { hata(e, 'kucult'); return o.tuval; }
  }

  /* ---------- yardımcılar ---------- */
  function rayX(k) { return RX0 + (RX1 - RX0) * k; }
  function uzak(o) { return abs(o.kon - o.hedef); }
  function icerde(o) { return uzak(o) <= TOL; }
  function bulanik(o) { return BMAX * min(1, uzak(o) / 0.3); }
  function camYolu(c, r) {
    c.beginPath(); c.arc(VX - LD, VY, r, 0, TAU); c.moveTo(VX + LD + r, VY); c.arc(VX + LD, VY, r, 0, TAU);
  }

  function kur(o) {
    try {
      var no = +o.no || 0, i = +o.i || 0, at = Math.floor((+o.at || 0) * 1000) % 9973;
      var a = kesir(no * 7.13 + i * 3.71 + at * 0.0137 + 1.7), b = kesir(no * 2.31 + i * 9.17 + at * 0.0291 + 4.2);
      o.hedef = 0.25 + 0.6 * a;
      var sol = max(0, (o.hedef - 0.3) - 0.04), sag = max(0, 0.96 - (o.hedef + 0.3));   // başlangıç aralıkları [0.04, h-.3] ve [h+.3, .96]
      var p = b * (sol + sag);
      o.kon = p < sol ? 0.04 + p : o.hedef + 0.3 + (p - sol);
      o.kon = max(0.04, min(0.96, o.kon));
      o.tut = false; o.tuttu = false; o.icT = -1; o.bitti = false; o.netT = -9; o.dx = 0;
      o.gBul = BMAX; o.sonT = -1;
      o.bekle = 1.3;                      // ev sahibine öneri: bitince kapatmadan önce bu kadar bekle (pırıltı görünsün)
      hazirla(o);
    } catch (e) { hata(e, 'kur'); o.hedef = 0.6; o.kon = 0.15; }
  }

  function bitir(o) {
    if (o.bitti) return 0;
    o.bitti = true; o.netT = simdi(); o.tut = false;
    efekt('netle');
    return 1;
  }

  function dokun(o, x, y, surukle) {
    try {
      if (o.kon == null) kur(o);
      if (o.bitti || o.done) return 0;
      var kx = rayX(o.kon);
      if (!surukle) {
        var topuz = Math.hypot(x - kx, y - RY) < KR + 38;
        var ray = y > RY - 80 && y < RY + 86 && x > RX0 - 60 && x < RX1 + 60;
        if (!topuz && !ray) return 0;
        o.tut = true;
        o.dx = topuz ? kx - x : 0;
        tasi(o, x);
        if (!o.tuttu) { o.tuttu = true; return 2; }
        return 0;
      }
      if (!o.tut) return 0;
      tasi(o, x);
      if (icerde(o) && o.icT >= 0 && simdi() - o.icT >= DUR) return bitir(o);
      return 0;
    } catch (e) { hata(e, 'dokun'); return 0; }
  }
  function tasi(o, x) {
    o.kon = max(0, min(1, (x + o.dx - RX0) / (RX1 - RX0)));
    if (icerde(o)) { if (o.icT < 0) o.icT = simdi(); } else o.icT = -1;
  }
  function birak(o, x, y) {
    try {
      if (o.bitti || o.done || !o.tut) { o.tut = false; return 0; }
      o.tut = false;
      if (icerde(o)) return bitir(o);   // parmak doğru yerde kalktı: durdu demektir
      return 0;
    } catch (e) { hata(e, 'birak'); return 0; }
  }
  /* İsteğe bağlı: ev sahibi her karede çağırırsa, parmak doğru yerde hareketsiz 0,35 sn durunca da biter. */
  function guncelle(o) {
    try {
      if (o.bitti || o.done || !o.tut) return 0;
      if (icerde(o) && o.icT >= 0 && simdi() - o.icT >= DUR) return bitir(o);
    } catch (e) { hata(e, 'guncelle'); }
    return 0;
  }
  function sonraki(o) {
    if (o.kon == null) kur(o);
    return { x: rayX(o.kon), y: RY, x2: rayX(o.hedef), y2: RY };
  }

  /* ---------- çizim ---------- */
  function pirilti(c, x, y, r, a) {
    if (a <= 0) return;
    c.save(); c.globalAlpha = min(1, a); c.translate(x, y); c.fillStyle = '#fff6c8';
    c.beginPath();
    for (var k = 0; k < 8; k++) { var rr = k % 2 ? r * 0.28 : r, an = k * PI / 4 - PI / 2; c.lineTo(cos(an) * rr, sin(an) * rr); }
    c.closePath(); c.fill();
    c.beginPath(); c.arc(0, 0, r * 0.22, 0, TAU); c.fillStyle = '#ffffff'; c.fill();
    c.restore();
  }
  function govde(c, t, bitti) {
    // dürbün gövdesi: iki kalın tüp (camların arkasında), alt gölge
    c.save();
    c.beginPath(); c.ellipse(VX, VY + LR + 30, LD + LR + 10, 16, 0, 0, TAU); c.fillStyle = 'rgba(120,70,40,.18)'; c.fill();
    for (var s = -1; s <= 1; s += 2) {
      var cx = VX + s * LD;
      c.beginPath(); c.arc(cx, VY + 8, LR + 22, 0, TAU); c.fillStyle = '#244a47'; c.fill();
      c.beginPath(); c.arc(cx, VY, LR + 22, 0, TAU);
      var gr = c.createLinearGradient(0, VY - LR - 22, 0, VY + LR + 22);
      gr.addColorStop(0, '#5a9c96'); gr.addColorStop(1, '#2f625f'); c.fillStyle = gr; c.fill();
      c.beginPath(); c.arc(cx, VY, LR + 13, PI * 1.12, PI * 1.5); c.strokeStyle = 'rgba(255,255,255,.28)'; c.lineWidth = 6; c.lineCap = 'round'; c.stroke();
    }
    c.restore();
  }
  function cam(c, o, t) {
    var bl = o.gBul;
    c.save(); camYolu(c, LR); c.lineWidth = 20; c.strokeStyle = o.bitti ? '#59ae78' : '#1f4341'; c.stroke(); c.restore();
    c.save();
    camYolu(c, LR); c.clip();
    c.fillStyle = ZEMIN; c.fillRect(VX - LD - LR, VY - LR, (LD + LR) * 2, LR * 2);
    // camın içinde uzaktaki yumuşak tepeler (bulanık değil; yer duygusu verir)
    c.fillStyle = '#d3eadf';
    c.beginPath(); c.ellipse(VX - 210, VY + 190, 260, 110, 0, 0, TAU); c.ellipse(VX + 230, VY + 200, 280, 120, 0, 0, TAU); c.fill();
    var keskin = bl < 0.6;
    if (keskin || !o.tuval) {
      var z = 1;
      if (o.bitti) { var d = t - o.netT; z = 1 + 0.07 * sin(min(1, d / 0.5) * PI); }
      c.save(); c.translate(VX, VY); c.scale(z, z); c.translate(-VX, -VY);
      c.beginPath(); c.arc(VX, VY, RES_R + 8, 0, TAU); c.fillStyle = ZEMIN; c.fill();
      resim(c, o.ip, VX, VY, RES_R, t);
      c.restore();
    } else {
      var s = o.tuvalS, x0 = VX - s / 2, y0 = VY - s / 2, n = 1, kaynak = kucult(o, bl);
      c.save(); c.imageSmoothingEnabled = true;
      c.drawImage(kaynak, x0, y0, s, s);
      var halkalar = bl > 14 ? [1, 0.5] : [1];
      for (var h = 0; h < halkalar.length; h++) {
        var rr = bl * halkalar[h];
        for (var k = 0; k < 8; k++) {
          var an = k * PI / 4 + h * PI / 8;
          n++; c.globalAlpha = 1 / n;
          c.drawImage(kaynak, x0 + cos(an) * rr, y0 + sin(an) * rr, s, s);
        }
      }
      c.restore();
      // süt gibi sis: uzakken renk de seçilmesin
      c.fillStyle = 'rgba(236,244,240,' + (0.5 * min(1, bl / BMAX)).toFixed(3) + ')';
      c.fillRect(VX - LD - LR, VY - LR, (LD + LR) * 2, LR * 2);
    }
    // camın parıltısı ve iç gölgesi
    c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 10; c.lineCap = 'round';
    for (var s2 = -1; s2 <= 1; s2 += 2) {
      c.beginPath(); c.arc(VX + s2 * LD, VY, LR - 22, PI * 1.08, PI * 1.36); c.stroke();
    }
    c.restore();
  }
  function ray(c, o, t) {
    c.save();
    c.beginPath(); c.roundRect(RX0 - 52, RY - 30, RX1 - RX0 + 104, 72, 36); c.fillStyle = '#a86e48'; c.fill();
    c.beginPath(); c.roundRect(RX0 - 52, RY - 36, RX1 - RX0 + 104, 72, 36);
    var gr = c.createLinearGradient(0, RY - 36, 0, RY + 36); gr.addColorStop(0, '#f3c991'); gr.addColorStop(1, '#dca06a');
    c.fillStyle = gr; c.fill(); c.lineWidth = 4; c.strokeStyle = '#a86e48'; c.stroke();
    c.beginPath(); c.roundRect(RX0 - 20, RY - 12, RX1 - RX0 + 40, 24, 12); c.fillStyle = '#8f5a3b'; c.fill();
    c.beginPath(); c.roundRect(RX0 - 20, RY - 12, RX1 - RX0 + 40, 10, 6); c.fillStyle = '#74462e'; c.fill();
    for (var k = 0; k <= 10; k++) { c.beginPath(); c.arc(rayX(k / 10), RY + 26, k % 5 ? 3 : 5, 0, TAU); c.fillStyle = '#b98055'; c.fill(); }
    c.restore();
  }
  function topuz(c, o, t) {
    var x = rayX(o.kon);
    if (!o.tuttu && !o.bitti) x += 10 * sin((t - (o.at || 0)) * 2.4);   // "beni kaydır" diye hafifçe sallanır
    var basik = o.tut ? 0.94 : 1;
    c.save(); c.translate(x, RY);
    c.beginPath(); c.ellipse(0, KR * 0.78, KR * 0.95, KR * 0.25, 0, 0, TAU); c.fillStyle = 'rgba(110,70,40,.25)'; c.fill();
    c.scale(basik, basik);
    // kenardaki tırtıllar (odak tekerleği)
    var dis = o.bitti ? '#3d8d5c' : '#b55a2c';
    c.beginPath();
    for (var k = 0; k < 28; k++) {
      var a1 = k / 28 * TAU, a2 = (k + 0.5) / 28 * TAU;
      c.lineTo(cos(a1) * KR, sin(a1) * KR); c.lineTo(cos(a2) * (KR - 6), sin(a2) * (KR - 6));
    }
    c.closePath(); c.fillStyle = dis; c.fill();
    c.beginPath(); c.arc(0, 0, KR - 9, 0, TAU);
    var gr = c.createRadialGradient(-16, -20, 6, 0, 0, KR);
    gr.addColorStop(0, o.bitti ? '#b8e8c4' : '#ffd08a'); gr.addColorStop(1, o.bitti ? '#59ae78' : '#ef8f45');
    c.fillStyle = gr; c.fill();
    // iki yana oklar: kaydırılabilir olduğunu gösterir
    c.fillStyle = '#fff4dc';
    for (var s = -1; s <= 1; s += 2) {
      c.beginPath(); c.moveTo(s * 40, 0); c.lineTo(s * 20, -15); c.lineTo(s * 20, 15); c.closePath(); c.fill();
    }
    c.beginPath(); c.arc(0, 0, 11, 0, TAU); c.fill();
    c.beginPath(); c.arc(-18, -26, 9, 0, TAU); c.fillStyle = 'rgba(255,255,255,.45)'; c.fill();
    c.restore();
  }

  function ciz(c, o, t) {
    try {
      if (o.kon == null) kur(o);
      var dt = o.sonT < 0 ? 0 : max(0, min(0.1, t - o.sonT)); o.sonT = t;
      if (o.bitti) {
        o.kon += (o.hedef - o.kon) * min(1, dt * 10);   // topuz tam yerine süzülür
        o.gBul = max(0, o.gBul - dt * 140);
      } else {
        var h = bulanik(o);
        o.gBul += (h - o.gBul) * min(1, dt * 14);
      }
      c.save();
      govde(c, t, o.bitti);
      cam(c, o, t);
      ray(c, o, t);
      topuz(c, o, t);
      if (o.bitti) {
        var d = t - o.netT;
        var yer = [[-200, -95], [205, -85], [-215, 95], [215, 100], [-70, -150], [80, 150]];
        for (var k = 0; k < yer.length; k++) {
          var u = (d - k * 0.07) / 0.9;
          if (u > 0 && u < 1) pirilti(c, VX + yer[k][0], VY + yer[k][1], 40 * sin(u * PI), sin(u * PI));
        }
      }
      c.restore();
    } catch (e) { try { c.restore(); } catch (x) {} hata(e, 'ciz'); }
  }

  g.MASA_EK = g.MASA_EK || {};
  g.MASA_EK.net = { soz: 'mini_net', kur: kur, ciz: ciz, dokun: dokun, birak: birak, sonraki: sonraki, guncelle: guncelle };
})(window);
