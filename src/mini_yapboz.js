/* Masa oyunu: YAPBOZ — yırtık fotoğraf (PLAN50 §4.4, eklenti sözleşmesi §7.4).
   Solda çerçeve (4 parça 2×2, 6 parça 3×2; fotoğraf 520×390), sağda dağınık parçalar. Parça parmakla sürüklenir ve
   parmağın ÜSTÜNDE durur; bırakınca yuvasına 130 birimden yakınsa "tak" diye oturur (kod 2), değilse yerine süzülür (kod 0).
   Hepsi oturunca fotoğraf canlanır, ipucu resmi büyükçe görünür (kod 1, tam bir kez). Yalnız iç alana (330–1270 × 262–798) çizer. */
(function (g) {
  'use strict';
  var PI = Math.PI, TAU = PI * 2, sin = Math.sin, cos = Math.cos;
  var W = 520, H = 390;                 // fotoğraf boyutu (sahne birimi)
  var FX = 615, FY = 530;               // çerçevenin (fotoğrafın) merkezi
  var KUCUK = 0.62;                     // dağınık parçaların ölçeği
  var KALDIR = 60;                      // tutulan parça parmağın bu kadar üstünde durur
  var YAKIN = 130;                      // oturma uzaklığı

  function hata(e) { try { if (g.DF && DF.hata) DF.hata('mini_yapboz', e); } catch (x) {} }
  function simdi() { return (g.DF && DF.zaman) || 0; }
  function efekt(ad) { try { if (g.SES && SES.efekt) return SES.efekt(ad); } catch (e) { hata(e); } return false; }
  function rnd(n) { var x = sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
  function yumus(k) { k = Math.max(0, Math.min(1, k)); return k * k * (3 - 2 * k); }
  function kutuYol(c, x, y, w, h, r) {
    c.beginPath(); c.moveTo(x + r, y); c.lineTo(x + w - r, y); c.quadraticCurveTo(x + w, y, x + w, y + r);
    c.lineTo(x + w, y + h - r); c.quadraticCurveTo(x + w, y + h, x + w - r, y + h); c.lineTo(x + r, y + h);
    c.quadraticCurveTo(x, y + h, x, y + h - r); c.lineTo(x, y + r); c.quadraticCurveTo(x, y, x + r, y); c.closePath();
  }
  function oval(c, x, y, a, b, renk, don) { c.beginPath(); c.ellipse(x, y, Math.max(.1, a), Math.max(.1, b), don || 0, 0, TAU); c.fillStyle = renk; c.fill(); }


  /* KARAKTER henüz çizme / elindeki çizemiyorsa (eski sürüm) kendi basit yedeğimiz; boş hücre/fotoğraf kalmasın */
  var BILIR = {};
  function karakterBilir(oz) {
    if (oz !== 'cizme' && oz !== 'el') return true;
    if (BILIR[oz] === undefined) {
      try { BILIR[oz] = String(g.KARAKTER.ozellikCiz).indexOf("'" + oz + "'") >= 0; } catch (e) { BILIR[oz] = false; }
    }
    return BILIR[oz];
  }
  var YRENK = { kirmizi: ['#E0493F', '#A8302A'], mavi: ['#3F7FD9', '#2858A3'], sari: ['#F4C430', '#C99716'], yesil: ['#4FA65B', '#317A3E'] };
  function yedekCiz(c, oz, deger, x, y, r) {
    c.save(); c.translate(x, y); c.scale(r / 50, r / 50); c.lineCap = 'round'; c.lineJoin = 'round';
    if (oz === 'cizme') {
      var rk = YRENK[deger] || ['#9E8063', '#6F5740'];
      c.fillStyle = 'rgba(90,55,30,.18)'; c.beginPath(); c.ellipse(4, 40, 34, 6, 0, 0, TAU); c.fill();
      c.beginPath(); c.moveTo(-18, -40); c.lineTo(10, -40); c.lineTo(10, 12); c.quadraticCurveTo(36, 14, 36, 30); c.lineTo(36, 38);
      c.lineTo(-20, 38); c.lineTo(-20, 0); c.closePath(); c.fillStyle = rk[0]; c.fill();
      c.fillStyle = rk[1]; c.fillRect(-21, 30, 58, 9); c.fillRect(-20, -42, 32, 9);
      c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(-12, -28, 6, 34);
    } else if (deger === 'dondurma') {
      c.beginPath(); c.moveTo(-18, -6); c.lineTo(18, -6); c.lineTo(0, 44); c.closePath(); c.fillStyle = '#e0a05a'; c.fill();
      c.strokeStyle = '#c07c3a'; c.lineWidth = 2; c.beginPath(); c.moveTo(-10, 4); c.lineTo(6, 26); c.moveTo(10, 4); c.lineTo(-6, 26); c.stroke();
      oval(c, 0, -16, 22, 20, '#f7b6c8'); oval(c, -7, -22, 6, 4, '#fde0e8');
    } else if (deger === 'cicek') {
      c.strokeStyle = '#6d9147'; c.lineWidth = 5; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, 44); c.stroke();
      for (var i = 0; i < 5; i++) oval(c, cos(i * 1.2566) * 14, -12 + sin(i * 1.2566) * 14, 11, 11, '#f39cc0');
      oval(c, 0, -12, 9, 9, '#ffd66b');
    } else if (deger === 'balon') {
      c.strokeStyle = '#9b8aa8'; c.lineWidth = 2; c.beginPath(); c.moveTo(0, 8); c.quadraticCurveTo(-8, 28, 4, 46); c.stroke();
      oval(c, 0, -16, 22, 26, '#c98ad8'); oval(c, -8, -26, 5, 8, 'rgba(255,255,255,.5)', -.4);
    } else oval(c, 0, 0, 20, 20, '#f6c75a');
    c.restore();
  }
  function ozCiz(c, oz, deger, x, y, r, t) {
    if (!karakterBilir(oz)) { yedekCiz(c, oz, deger, x, y, r); return; }
    g.KARAKTER.ozellikCiz(c, oz, deger, x, y, r, t);
  }

  /* ---------- ipucu resmi (IPUCU varsa o, yoksa KARAKTER yedeği) ---------- */
  function kart(c, ip, x, y, r, t) {
    if (!ip) return;
    c.save();
    try {
      if (g.IPUCU && IPUCU.kart) { IPUCU.kart(c, ip, x, y, r, t); c.restore(); return; }
    } catch (e) { hata(e); }
    try {
      var K = g.KARAKTER;
      if (!K || !K.ozellikCiz) { yildiz(c, x, y, r * .5, '#f6c75a'); c.restore(); return; }
      if (ip.ozellik === 've' && ip.ve && ip.ve.length > 1) {
        ozCiz(c, ip.ve[0].ozellik, ip.ve[0].deger, x - r * .55, y, r * .55, t);
        ozCiz(c, ip.ve[1].ozellik, ip.ve[1].deger, x + r * .55, y, r * .55, t);
      } else if (Array.isArray(ip.deger)) {
        ozCiz(c, ip.ozellik, ip.deger[0], x - r * .55, y, r * .55, t);
        ozCiz(c, ip.ozellik, ip.deger[1], x + r * .55, y, r * .55, t);
      } else ozCiz(c, ip.ozellik, ip.deger, x, y, r, t);
    } catch (e) { hata(e); }
    c.restore();
  }
  function yildiz(c, x, y, r, renk) {
    c.beginPath();
    for (var i = 0; i < 10; i++) { var a = -PI / 2 + i * PI / 5, q = i % 2 ? r * .45 : r; c.lineTo(x + cos(a) * q, y + sin(a) * q); }
    c.closePath(); c.fillStyle = renk; c.fill();
  }

  /* ---------- yırtık kenarlar: komşu iki parça aynı çizgiyi paylaşır ---------- */
  function kenarDalga(o, tur, k, u, hucre) {
    // u: kenar boyunca konum; hücre köşelerinde (u = m*hucre) sıfır olur, böylece parçalar köşede buluşur
    var s = o._tohum + (tur === 'd' ? 100 : 200) + k * 17;
    var a1 = 5 + 3 * rnd(s), a2 = 2.2 * rnd(s + 1), y1 = rnd(s + 2) < .5 ? -1 : 1;
    var v = y1 * a1 * sin(PI * 3 * u / hucre) + a2 * sin(PI * 8 * u / hucre);
    var m = u / hucre, kesir = m - Math.round(m);
    if (Math.abs(kesir) > .04) v += (rnd(s + 7 + Math.round(u / 9)) - .5) * 4.2;   // küçük kâğıt pürüzü
    return v;
  }
  function ornekler(a, b, adim) {
    var n = Math.max(1, Math.round(Math.abs(b - a) / adim)), out = [];
    for (var i = 0; i <= n; i++) out.push(a + (b - a) * i / n);
    return out;
  }
  function parcaYolu(o, sut, sat) {
    var C = o.C, R = o.R, cw = W / C, ch = H / R;
    var x0 = sut * cw, x1 = x0 + cw, y0 = sat * ch, y1 = y0 + ch, p = [], i, u;
    var ust = ornekler(x0, x1, 9);
    for (i = 0; i < ust.length; i++) { u = ust[i]; p.push([u, y0 + (sat > 0 ? kenarDalga(o, 'y', sat, u, cw) : 0)]); }
    var sag = ornekler(y0, y1, 9);
    for (i = 1; i < sag.length; i++) { u = sag[i]; p.push([x1 + (sut < C - 1 ? kenarDalga(o, 'd', sut + 1, u, ch) : 0), u]); }
    var alt = ornekler(x1, x0, 9);
    for (i = 1; i < alt.length; i++) { u = alt[i]; p.push([u, y1 + (sat < R - 1 ? kenarDalga(o, 'y', sat + 1, u, cw) : 0)]); }
    var sol = ornekler(y1, y0, 9);
    for (i = 1; i < sol.length - 1; i++) { u = sol[i]; p.push([x0 + (sut > 0 ? kenarDalga(o, 'd', sut, u, ch) : 0), u]); }
    return p;
  }
  function yolCiz(c, p) { c.beginPath(); c.moveTo(p[0][0], p[0][1]); for (var i = 1; i < p.length; i++) c.lineTo(p[i][0], p[i][1]); c.closePath(); }

  /* ---------- fotoğrafın kendisi (0..W × 0..H) ---------- */
  var TEMA = [
    { gok: ['#bfe3f1', '#fff1d4'], yer: '#bfe0a0', yer2: '#a5cf86', gunes: true },   // çayır
    { gok: ['#b9dcf0', '#f3f7ee'], yer: '#f6e2b4', yer2: '#ebcd92', gunes: true },   // kıyı
    { gok: ['#f7e0c0', '#fdf0dc'], yer: '#d9a878', yer2: '#c48f60', gunes: false }   // oda
  ];
  function cicek(c, x, y, r, renk) {
    for (var i = 0; i < 5; i++) oval(c, x + cos(i * 1.2566) * r * .8, y + sin(i * 1.2566) * r * .8, r * .62, r * .62, renk);
    oval(c, x, y, r * .5, r * .5, '#fff2b0');
  }
  function foto(c, o, t, canli, tb) {
    var th = TEMA[o._tema], gr = c.createLinearGradient(0, 0, 0, H);
    gr.addColorStop(0, th.gok[0]); gr.addColorStop(.62, th.gok[1]); gr.addColorStop(.63, th.yer); gr.addColorStop(1, th.yer2);
    c.fillStyle = gr; c.fillRect(-20, -20, W + 40, H + 40);
    if (o._tema === 0) {
      c.fillStyle = '#a9d48e'; c.beginPath(); c.moveTo(-20, 260); c.quadraticCurveTo(140, 196, 300, 250); c.quadraticCurveTo(420, 280, 540, 236); c.lineTo(540, 420); c.lineTo(-20, 420); c.fill();
      cicek(c, 52, 340, 13, '#f4a6c0'); cicek(c, 470, 352, 12, '#c9a5ea'); cicek(c, 96, 368, 9, '#ffcf7a');
    } else if (o._tema === 1) {
      c.fillStyle = '#7fc3dc'; c.fillRect(-20, 222, W + 40, 34);
      c.strokeStyle = '#d8f0f5'; c.lineWidth = 4; c.lineCap = 'round';
      for (var i = 0; i < 5; i++) { c.beginPath(); c.arc(40 + i * 110, 240, 14, PI * 1.1, PI * 1.9); c.stroke(); }
      oval(c, 450, 348, 26, 10, '#e9c48a'); oval(c, 70, 360, 18, 8, '#f6c9b0');
    } else {
      c.fillStyle = '#e9c79f'; for (var j = 0; j < 6; j++) c.fillRect(30 + j * 90, 0, 40, 242);
      kutuYol(c, 330, 34, 140, 100, 10); c.fillStyle = '#fffaf0'; c.fill();
      c.fillStyle = '#bfe3f1'; c.fillRect(340, 44, 120, 80); c.fillStyle = '#fffaf0'; c.fillRect(397, 44, 6, 80);
      oval(c, 260, 360, 210, 22, '#c98d5c'); oval(c, 260, 356, 196, 17, '#e7a873');
    }
    if (th.gunes) {
      oval(c, 70, 64, 46, 46, 'rgba(255,224,130,.45)'); oval(c, 70, 64, 33, 33, '#ffd66b');
      oval(c, 418, 70, 40, 18, '#ffffff'); oval(c, 450, 60, 30, 20, '#ffffff'); oval(c, 392, 74, 24, 14, '#ffffff');
    }
    // ipucu: sıcak yumuşak ışık halkası ve resmin kendisi
    var cx = W / 2, cy = 205, r = 112, bob = 0, z = 1;
    if (canli) {
      var d = t - tb; z = 1 + .22 * yumus(d / .6); bob = sin(t * 2.2) * 6 * yumus(d / .6);
      var parla = .55 + .25 * sin(t * 2.4);
      var hg = c.createRadialGradient(cx, cy, 20, cx, cy, 175 * z);
      hg.addColorStop(0, 'rgba(255,246,200,' + parla.toFixed(3) + ')'); hg.addColorStop(1, 'rgba(255,246,200,0)');
      c.fillStyle = hg; c.fillRect(cx - 200, cy - 200, 400, 400);
      for (var s = 0; s < 6; s++) {
        var a = t * .5 + s * TAU / 6, q = 150 + 8 * sin(t * 1.3 + s);
        c.globalAlpha = .55 + .35 * sin(t * 1.7 + s * 2);
        yildiz(c, cx + cos(a) * q * 1.25, cy + sin(a) * q * .78, 9 + 3 * sin(s), '#fff4b8');
      }
      c.globalAlpha = 1;
    } else oval(c, cx, cy + 4, 150, 128, 'rgba(255,250,236,.55)');
    kart(c, o.ip, cx, cy + bob, r * z, canli ? t : 0);
  }

  /* ---------- kurulum ---------- */
  function kur(o) {
    try {
      var ayar = o.ayar || {}, n = ayar.parca === 6 ? 6 : 4;
      o.C = n === 6 ? 3 : 2; o.R = 2;
      o._tohum = ((o.no | 0) * 31 + (o.i | 0) * 7 + n) | 0;
      o._tema = Math.floor(rnd(o._tohum + 3) * 3) % 3;
      var cw = W / o.C, ch = H / o.R, sira = [], k;
      for (k = 0; k < n; k++) sira.push(k);
      // belirlenimci karıştırma; hiçbir parça kendi sırasındaki ev yerine denk gelmesin (sağdaki düzen fotoğrafı ele vermesin)
      for (var deneme = 0; deneme < 12; deneme++) {
        for (k = n - 1; k > 0; k--) { var j = Math.floor(rnd(o._tohum * 3 + k + deneme * 11) * (k + 1)); var tmp = sira[k]; sira[k] = sira[j]; sira[j] = tmp; }
        var ayni = false; for (k = 0; k < n; k++) if (sira[k] === k) ayni = true;
        if (!ayni) break;
      }
      // dağınık yerler: sağda iki sütun
      var evler = [], sx = [992, 1168], sy = n === 6 ? [360, 530, 700] : [420, 640];
      for (k = 0; k < n; k++) evler.push({ x: sx[k % 2] + (rnd(o._tohum + k * 5) - .5) * 16, y: sy[Math.floor(k / 2)] + (rnd(o._tohum + k * 9) - .5) * 14 });
      o.parcalar = [];
      for (k = 0; k < n; k++) {
        var sut = k % o.C, sat = Math.floor(k / o.C), ev = evler[sira.indexOf(k)];
        o.parcalar.push({
          k: k, w: cw, h: ch,
          pcx: sut * cw + cw / 2, pcy: sat * ch + ch / 2,                            // fotoğraftaki merkezi
          yx: FX - W / 2 + sut * cw + cw / 2, yy: FY - H / 2 + sat * ch + ch / 2,     // yuvanın sahnedeki merkezi
          ex: ev.x, ey: ev.y, don: (rnd(o._tohum + k * 13) - .5) * .16,
          yer: false, takAn: -9, geri: null, sira: sira.indexOf(k),
          yol: parcaYolu(o, sut, sat)
        });
      }
      o.tut = null; o.bitti = false; o.bitAn = -9; o.n = n;
    } catch (e) { hata(e); o.parcalar = o.parcalar || []; }
  }

  /* ---------- konumlar ---------- */
  function tutulanYer(o) {
    // parça bütünüyle masanın iç alanında kalır (dışarı taşıp kaybolmaz)
    var p = o.tut, yw = p ? p.w / 2 + 6 : 60, yh = p ? p.h / 2 + 6 : 60;
    return { x: Math.max(330 + yw, Math.min(1270 - yw, o.fx)), y: Math.max(262 + yh, Math.min(798 - yh, o.fy - KALDIR)) };
  }
  function parcaDurum(o, p, t) {
    if (p.yer) { var d = t - p.takAn; return { x: p.yx, y: p.yy, s: 1 + .05 * sin(Math.min(1, d / .3) * PI), r: 0 }; }
    if (o.tut === p) { var y = tutulanYer(o), k = yumus((t - p.tutAn) / .15); return { x: y.x, y: y.y, s: KUCUK + (1 - KUCUK) * k, r: p.don * (1 - k) }; }
    if (p.geri) {
      var e = yumus((t - p.geri.an) / .35);
      if (e >= 1) p.geri = null;
      else return { x: p.geri.x + (p.ex - p.geri.x) * e, y: p.geri.y + (p.ey - p.geri.y) * e, s: 1 + (KUCUK - 1) * e, r: p.don * e };
    }
    return { x: p.ex, y: p.ey, s: KUCUK, r: p.don };
  }
  function parcaBul(o, x, y) {
    var t = simdi(), en = null, sira = -1;
    for (var i = 0; i < o.parcalar.length; i++) {
      var p = o.parcalar[i]; if (p.yer) continue;
      var d = parcaDurum(o, p, t);
      var yw = Math.max(p.w * d.s / 2, 62) + 12, yh = Math.max(p.h * d.s / 2, 62) + 12;   // dokunma alanı ≥ 120 birim
      if (Math.abs(x - d.x) <= yw && Math.abs(y - d.y) <= yh) {
        var z = p.geri ? 100 + i : i;                       // süzülen parça üstte çizilir, önce o tutulur
        if (z > sira) { sira = z; en = p; }
      }
    }
    return en;
  }

  /* ---------- dokunma ---------- */
  function dokun(o, x, y, surukle) {
    try {
      if (!o.parcalar) kur(o);
      if (o.bitti) return 0;
      if (o.tut) {
        if (surukle) { o.fx = x; o.fy = y; return 0; }
        var kod = birak(o, o.fx, o.fy);                     // bırakma olayı gelmemişse önce eskisini bırak
        if (kod === 1) return 1;
        if (kod === 2) return 2;
      }
      var p = parcaBul(o, x, y);
      if (!p) return 0;
      p.geri = null; p.tutAn = simdi();                     // parça parmağın üstüne yumuşakça kalkar (parcaDurum)
      o.tut = p; o.fx = x; o.fy = y;
      efekt('dokun');
      return 0;
    } catch (e) { hata(e); return 0; }
  }
  function birak(o, x, y) {
    try {
      if (!o.tut || o.bitti) { o.tut = null; return 0; }
      var p = o.tut;
      if (typeof x === 'number' && typeof y === 'number') { o.fx = x; o.fy = y; }
      var yer = tutulanYer(o);
      o.tut = null;
      if (Math.hypot(yer.x - p.yx, yer.y - p.yy) < YAKIN) {
        p.yer = true; p.takAn = simdi();
        efekt('tak') || efekt('kart');
        var kalan = 0; for (var i = 0; i < o.parcalar.length; i++) if (!o.parcalar[i].yer) kalan++;
        if (!kalan) { o.bitti = true; o.bitAn = simdi(); efekt('bul'); return 1; }
        return 2;
      }
      p.geri = { x: yer.x, y: yer.y, an: simdi() };
      return 0;
    } catch (e) { hata(e); o.tut = null; return 0; }
  }
  function sonraki(o) {
    try {
      if (!o.parcalar) kur(o);
      if (o.bitti) return { x: 800, y: 530 };
      var bos = null;
      for (var i = 0; i < o.parcalar.length; i++) { var p = o.parcalar[i]; if (!p.yer && (!bos || p.sira < bos.sira)) bos = p; }
      if (!bos) return { x: 800, y: 530 };
      var d = parcaDurum(o, bos, simdi());
      return { x: Math.round(d.x), y: Math.round(d.y), x2: Math.round(bos.yx), y2: Math.round(bos.yy + KALDIR) };
    } catch (e) { hata(e); return { x: 800, y: 530 }; }
  }

  /* ---------- çizim ---------- */
  function parcaCiz(c, o, p, d, t, golge) {
    c.save();
    c.translate(d.x, d.y); c.rotate(d.r); c.scale(d.s, d.s); c.translate(-p.pcx, -p.pcy);
    if (golge) { c.shadowColor = 'rgba(95,55,30,.34)'; c.shadowBlur = golge; c.shadowOffsetY = golge * .45; }
    yolCiz(c, p.yol); c.fillStyle = '#fff7e6'; c.fill();
    c.shadowColor = 'transparent';
    c.save(); yolCiz(c, p.yol); c.clip(); foto(c, o, t, false, 0); c.restore();
    yolCiz(c, p.yol); c.lineJoin = 'round'; c.strokeStyle = '#fffaf0'; c.lineWidth = 3.2 / Math.max(.5, d.s); c.stroke();
    c.restore();
  }
  function ciz(c, o, t) {
    try {
      if (!o.parcalar) kur(o);
      var bitti = o.bitti, db = t - o.bitAn;
      var kay = bitti ? yumus((db - .35) / .7) : 0;           // bitince fotoğraf ortaya kayar
      var mx = FX + (800 - FX) * kay, my = FY, buy = 1 + .1 * kay;
      c.save();
      // çerçeve (krem karton, yumuşak gölge)
      c.save(); c.translate(mx, my); c.scale(buy, buy);
      c.shadowColor = 'rgba(95,55,30,.30)'; c.shadowBlur = 20; c.shadowOffsetY = 9;
      kutuYol(c, -W / 2 - 22, -H / 2 - 22, W + 44, H + 44, 26); c.fillStyle = '#c98f5f'; c.fill();
      c.shadowColor = 'transparent';
      kutuYol(c, -W / 2 - 17, -H / 2 - 20, W + 34, H + 36, 22); c.fillStyle = '#fffaf0'; c.fill();
      c.lineWidth = 5; c.strokeStyle = bitti ? '#7cc293' : '#e6b886'; c.stroke();
      c.translate(-W / 2, -H / 2);
      kutuYol(c, 0, 0, W, H, 8); c.fillStyle = '#efdcbc'; c.fill();
      if (!bitti) {
        // soluk iz: fotoğrafın çok silik gölgesi + yırtık yuva çizgileri
        c.save(); kutuYol(c, 0, 0, W, H, 8); c.clip(); c.globalAlpha = .13; foto(c, o, 0, false, 0); c.restore();
        c.save(); c.setLineDash([10, 9]); c.lineWidth = 3; c.strokeStyle = '#c9a57a';
        for (var i = 0; i < o.parcalar.length; i++) if (!o.parcalar[i].yer) { yolCiz(c, o.parcalar[i].yol); c.stroke(); }
        c.restore();
      }
      c.restore();
      // oturmuş parçalar
      for (var a = 0; a < o.parcalar.length; a++) {
        var p = o.parcalar[a]; if (!p.yer || bitti) continue;
        parcaCiz(c, o, p, parcaDurum(o, p, t), t, t - p.takAn < .3 ? 10 : 0);
      }
      if (bitti) {
        // canlanan bütün fotoğraf
        c.save(); c.translate(mx, my); c.scale(buy, buy); c.translate(-W / 2, -H / 2);
        kutuYol(c, 0, 0, W, H, 8); c.save(); c.clip(); foto(c, o, t, true, o.bitAn); c.restore();
        var iz = 1 - yumus(db / .5);                         // yırtık çizgileri yavaşça kaybolur
        if (iz > 0) {
          c.globalAlpha = iz; c.strokeStyle = '#fffaf0'; c.lineWidth = 3.2;
          for (var b = 0; b < o.parcalar.length; b++) { yolCiz(c, o.parcalar[b].yol); c.stroke(); }
          c.globalAlpha = 1;
        }
        c.restore();
      }
      // dağınık ve süzülen parçalar, en üstte tutulan
      var sirali = o.parcalar.slice().sort(function (u, v) { return (u.geri ? 1 : 0) - (v.geri ? 1 : 0); });
      for (var e = 0; e < sirali.length; e++) {
        var q = sirali[e]; if (q.yer || q === o.tut) continue;
        parcaCiz(c, o, q, parcaDurum(o, q, t), t, 8);
      }
      if (o.tut) parcaCiz(c, o, o.tut, parcaDurum(o, o.tut, t), t, 22);
      c.restore();
    } catch (e2) { hata(e2); }
  }

  g.MASA_EK = g.MASA_EK || {};
  g.MASA_EK.yapboz = { soz: 'mini_yapboz', kur: kur, ciz: ciz, dokun: dokun, birak: birak, sonraki: sonraki };
})(window);
