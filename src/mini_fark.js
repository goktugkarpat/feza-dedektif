/* Masa oyunu: FARKI BUL (PLAN50 §4.4, eklenti sözleşmesi §7.4).
   İki fotoğraf yan yana: aynı raf ya da piknik örtüsü, 3×2 = 6 eşya. Sağdakinde `adet` (1–3) yer farklı: biri İPUCU eşyası
   (ipucu resmi orada duruyor), ötekiler nötr değişiklik. Fark olan yere (iki fotoğraftan birinde) dokununca iki tarafta halka
   çıkar (kod 2); hepsi bulununca ipucu eşyası parlar (kod 1, tam bir kez). Farksız yere dokunmak: yumuşak sallanma (kod −1).
   Hücreler 140 × 220 birim. Yalnız iç alana (330–1270 × 262–798) çizer; yazı/rakam yok. */
(function (g) {
  'use strict';
  var PI = Math.PI, TAU = PI * 2, sin = Math.sin, cos = Math.cos;
  var FOTO_X = [350, 810], FOTO_Y = 296, FOTO_W = 440, FOTO_H = 468;
  var HW = 140, SATIR_Y = [418, 644];     // hücre genişliği; satır merkezleri
  var TABAN = [494, 720];                 // eşyaların oturduğu çizgi (raf tahtası)
  var ESYALAR = ['saksi', 'top', 'kitap', 'cay', 'simit', 'anahtar', 'kova', 'yaprak', 'kabuk'];
  var RENKLI = { top: 1, kitap: 1, kova: 1, saksi: 1 };   // renk değişikliğiyle de fark olabilenler

  function hata(e) { try { if (g.DF && DF.hata) DF.hata('mini_fark', e); } catch (x) {} }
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
  function yildiz(c, x, y, r, renk) {
    c.beginPath();
    for (var i = 0; i < 10; i++) { var a = -PI / 2 + i * PI / 5, q = i % 2 ? r * .45 : r; c.lineTo(x + cos(a) * q, y + sin(a) * q); }
    c.closePath(); c.fillStyle = renk; c.fill();
  }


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

  /* ---------- ipucu resmi ---------- */
  function kart(c, ip, x, y, r, t) {
    if (!ip) return;
    c.save();
    try {
      if (g.IPUCU && IPUCU.kart) { IPUCU.kart(c, ip, x, y, r, t); c.restore(); return; }
    } catch (e) { hata(e); }
    try {
      var K = g.KARAKTER;
      if (!K || !K.ozellikCiz) { yildiz(c, x, y, r * .6, '#f6c75a'); c.restore(); return; }
      if (ip.ozellik === 've' && ip.ve && ip.ve.length > 1) {
        ozCiz(c, ip.ve[0].ozellik, ip.ve[0].deger, x - r * .5, y, r * .5, t);
        ozCiz(c, ip.ve[1].ozellik, ip.ve[1].deger, x + r * .5, y, r * .5, t);
      } else if (Array.isArray(ip.deger)) {
        ozCiz(c, ip.ozellik, ip.deger[0], x - r * .5, y, r * .5, t);
        ozCiz(c, ip.ozellik, ip.deger[1], x + r * .5, y, r * .5, t);
      } else ozCiz(c, ip.ozellik, ip.deger, x, y, r, t);
    } catch (e) { hata(e); }
    c.restore();
  }

  /* ---------- nötr eşyalar (taban çizgisine oturur; yaklaşık 120 × 120) ---------- */
  function esya(c, ad, alt, x, y) {
    c.save(); c.translate(x, y); c.scale(1.2, 1.2); c.lineCap = 'round'; c.lineJoin = 'round';
    oval(c, 0, 0, 48, 8, 'rgba(90,55,30,.18)');
    if (ad === 'saksi') {
      var yap = alt ? '#e7a0c4' : '#8fb062', yap2 = alt ? '#c9739f' : '#6d9147';
      for (var i = -2; i <= 2; i++) { c.save(); c.translate(i * 6, -58); c.rotate(i * .42); oval(c, 0, -26, 13, 30, yap2); oval(c, -2, -28, 9, 25, yap); c.restore(); }
      if (alt) { oval(c, 0, -96, 13, 13, '#f8d3e5'); oval(c, 0, -96, 6, 6, '#fff2b0'); }
      c.beginPath(); c.moveTo(-36, -62); c.lineTo(36, -62); c.lineTo(27, 0); c.lineTo(-27, 0); c.closePath(); c.fillStyle = '#d98a5c'; c.fill();
      kutuYol(c, -41, -70, 82, 17, 6); c.fillStyle = '#c4764a'; c.fill();
      oval(c, -16, -36, 4, 14, 'rgba(255,230,200,.35)');
    } else if (ad === 'top') {
      var a = alt ? '#f09a4a' : '#9b72c9', b = alt ? '#c96f24' : '#7550a3';
      oval(c, 0, -44, 44, 44, b); oval(c, -2, -46, 41, 41, a);
      c.save(); c.beginPath(); c.arc(-2, -46, 41, 0, TAU); c.clip();
      c.fillStyle = '#fff3d8'; c.beginPath(); c.ellipse(-2, -46, 13, 44, .5, 0, TAU); c.fill(); c.restore();
      oval(c, -17, -64, 10, 6, 'rgba(255,255,255,.55)', -.5);
    } else if (ad === 'kitap') {
      var k1 = alt ? '#5fbfb5' : '#9b72c9', k2 = alt ? '#9b72c9' : '#ee9a55';
      kutuYol(c, -48, -30, 96, 30, 6); c.fillStyle = k1; c.fill();
      c.fillStyle = '#fff6e2'; c.fillRect(-40, -24, 84, 18);
      kutuYol(c, -42, -58, 84, 28, 6); c.fillStyle = k2; c.fill();
      c.fillStyle = '#fff6e2'; c.fillRect(-34, -52, 70, 16);
      c.fillStyle = 'rgba(0,0,0,.12)'; c.fillRect(-48, -30, 10, 30); c.fillRect(-42, -58, 9, 28);
    } else if (ad === 'cay') {
      oval(c, 0, -4, 40, 9, '#e9d8c0'); oval(c, 0, -7, 34, 6, '#fff8ec');
      c.beginPath(); c.moveTo(-20, -82); c.quadraticCurveTo(-26, -58, -12, -44); c.quadraticCurveTo(-22, -24, -16, -10);
      c.lineTo(16, -10); c.quadraticCurveTo(22, -24, 12, -44); c.quadraticCurveTo(26, -58, 20, -82); c.closePath();
      c.fillStyle = 'rgba(235,245,250,.75)'; c.fill();
      c.save(); c.clip(); c.fillStyle = '#c8642e'; c.fillRect(-30, -70, 60, 62); c.restore();
      oval(c, 0, -82, 20, 4, '#f5ece0'); oval(c, -9, -52, 3, 14, 'rgba(255,255,255,.55)');
    } else if (ad === 'simit') {
      c.save(); c.translate(0, -26); c.scale(1, .62);
      c.beginPath(); c.arc(0, 0, 44, 0, TAU); c.arc(0, 0, 17, 0, TAU, true); c.fillStyle = '#b8743a'; c.fill();
      c.beginPath(); c.arc(0, -4, 41, 0, TAU); c.arc(0, -4, 18, 0, TAU, true); c.fillStyle = '#d99a52'; c.fill();
      for (var s = 0; s < 18; s++) { var aa = s * 2.1, q = 30 + 5 * sin(s * 3); oval(c, cos(aa) * q, -4 + sin(aa) * q, 3, 2, '#fff1c8', aa); }
      c.restore();
    } else if (ad === 'anahtar') {
      c.save(); c.translate(0, -26); c.rotate(-.12);
      c.beginPath(); c.arc(-26, 0, 22, 0, TAU); c.arc(-26, 0, 9, 0, TAU, true); c.fillStyle = '#c38f48'; c.fill();
      kutuYol(c, -8, -7, 62, 14, 6); c.fill();
      c.fillRect(30, 4, 9, 16); c.fillRect(44, 4, 8, 12);
      oval(c, -32, -8, 6, 3, 'rgba(255,240,200,.6)', -.5);
      c.restore();
    } else if (ad === 'kova') {
      var kv = alt ? '#ee9a55' : '#5fbfb5', kd = alt ? '#c7742f' : '#3e9a91';
      c.strokeStyle = kd; c.lineWidth = 5; c.beginPath(); c.arc(0, -66, 36, PI * 1.05, PI * 1.95); c.stroke();
      c.beginPath(); c.moveTo(-40, -70); c.lineTo(40, -70); c.lineTo(30, 0); c.lineTo(-30, 0); c.closePath(); c.fillStyle = kv; c.fill();
      oval(c, 0, -70, 40, 8, kd); oval(c, 0, -69, 34, 5, '#f4dca8');
      c.fillStyle = 'rgba(255,255,255,.3)'; c.fillRect(-24, -56, 8, 44);
    } else if (ad === 'yaprak') {
      c.save(); c.translate(0, -30); c.rotate(-.35);
      c.beginPath(); c.moveTo(-50, 0); c.quadraticCurveTo(-10, -44, 46, -4); c.quadraticCurveTo(0, 36, -50, 0); c.fillStyle = '#e08a3c'; c.fill();
      c.strokeStyle = '#b5652a'; c.lineWidth = 3; c.beginPath(); c.moveTo(-58, 2); c.lineTo(40, -3); c.stroke();
      for (var l = -30; l <= 20; l += 16) { c.beginPath(); c.moveTo(l, 0); c.lineTo(l + 12, -14); c.moveTo(l, 0); c.lineTo(l + 12, 12); c.stroke(); }
      c.restore();
    } else if (ad === 'kabuk') {
      c.save(); c.translate(0, -34);
      c.beginPath(); c.moveTo(0, 30); c.lineTo(-42, -6); c.quadraticCurveTo(0, -52, 42, -6); c.closePath(); c.fillStyle = '#f3c6a8'; c.fill();
      c.strokeStyle = '#d99a80'; c.lineWidth = 3;
      for (var m = -2; m <= 2; m++) { c.beginPath(); c.moveTo(0, 28); c.lineTo(m * 15, -28 + Math.abs(m) * 6); c.stroke(); }
      oval(c, 0, 30, 12, 6, '#e8b294');
      c.restore();
    }
    c.restore();
  }

  /* ---------- kurulum: belirlenimci (o.no, o.i) ---------- */
  function kur(o) {
    try {
      var ayar = o.ayar || {}, adet = Math.max(1, Math.min(3, ayar.adet | 0 || 1));
      var tohum = ((o.no | 0) * 37 + (o.i | 0) * 11 + adet * 5) | 0, k, j, tmp;
      var havuz = ESYALAR.slice();
      for (k = havuz.length - 1; k > 0; k--) { j = Math.floor(rnd(tohum + k * 3) * (k + 1)); tmp = havuz[k]; havuz[k] = havuz[j]; havuz[j] = tmp; }
      var hucre = [0, 1, 2, 3, 4, 5];
      for (k = 5; k > 0; k--) { j = Math.floor(rnd(tohum * 7 + k) * (k + 1)); tmp = hucre[k]; hucre[k] = hucre[j]; hucre[j] = tmp; }
      o.zemin = rnd(tohum + 91) < .5 ? 'raf' : 'ortu';
      o.sol = []; o.sag = [];
      for (k = 0; k < 6; k++) { o.sol.push({ ad: havuz[k], alt: false }); o.sag.push({ ad: havuz[k], alt: false }); }
      o.farklar = [];
      var yedek = 6;
      for (k = 0; k < adet; k++) {
        var h = hucre[k];
        if (k === 0) o.sag[h] = { ipucu: true };
        else if (k === 2 && RENKLI[o.sol[h].ad]) o.sag[h] = { ad: o.sol[h].ad, alt: true };   // üçüncü fark: yalnız renk
        else o.sag[h] = { ad: havuz[yedek++], alt: false };
        o.farklar.push({ h: h, bulundu: false, an: -9, ipucu: k === 0 });
      }
      o.ipHucre = hucre[0];
      o.sallan = null; o.bitti = false; o.bitAn = -9;
    } catch (e) { hata(e); o.farklar = o.farklar || []; }
  }

  function hucreMerkez(f, h) { return { x: FOTO_X[f] + 80 + (h % 3) * HW, y: SATIR_Y[Math.floor(h / 3)] }; }
  function hucreBul(x, y) {
    for (var f = 0; f < 2; f++) {
      if (x < FOTO_X[f] + 10 || x > FOTO_X[f] + FOTO_W - 10 || y < FOTO_Y + 12 || y > FOTO_Y + FOTO_H - 12) continue;
      var sut = Math.max(0, Math.min(2, Math.floor((x - FOTO_X[f] - 10) / HW)));
      var sat = y < (SATIR_Y[0] + SATIR_Y[1]) / 2 ? 0 : 1;
      return { f: f, h: sat * 3 + sut };
    }
    return null;
  }

  function dokun(o, x, y, surukle) {
    try {
      if (!o.farklar) kur(o);
      if (surukle || o.bitti) return 0;
      var hb = hucreBul(x, y); if (!hb) return 0;
      for (var i = 0; i < o.farklar.length; i++) {
        var fk = o.farklar[i]; if (fk.h !== hb.h) continue;
        if (fk.bulundu) return 0;
        fk.bulundu = true; fk.an = simdi();
        var kalan = 0; for (var j = 0; j < o.farklar.length; j++) if (!o.farklar[j].bulundu) kalan++;
        if (!kalan) { o.bitti = true; o.bitAn = simdi(); efekt('bul'); return 1; }
        efekt('dokun');
        return 2;
      }
      o.sallan = { h: hb.h, an: simdi() };
      return -1;
    } catch (e) { hata(e); return 0; }
  }
  function birak() { return 0; }
  function sonraki(o) {
    try {
      if (!o.farklar) kur(o);
      for (var i = 0; i < o.farklar.length; i++) if (!o.farklar[i].bulundu) { var m = hucreMerkez(1, o.farklar[i].h); return { x: m.x, y: m.y }; }
      var s = hucreMerkez(1, o.ipHucre); return { x: s.x, y: s.y };
    } catch (e) { hata(e); return { x: 1030, y: 530 }; }
  }

  /* ---------- çizim ---------- */
  function zemin(c, o, fx) {
    var x0 = fx + 12, y0 = FOTO_Y + 12, w = FOTO_W - 24, h = FOTO_H - 24, i;
    c.save(); kutuYol(c, x0, y0, w, h, 12); c.clip();
    if (o.zemin === 'raf') {
      var gr = c.createLinearGradient(0, y0, 0, y0 + h); gr.addColorStop(0, '#f8e7cb'); gr.addColorStop(1, '#efd4ad');
      c.fillStyle = gr; c.fillRect(x0, y0, w, h);
      c.fillStyle = 'rgba(214,170,120,.22)'; for (i = 0; i < 8; i++) c.fillRect(x0 + 18 + i * 56, y0, 24, h);
      for (var r = 0; r < 2; r++) {
        var ty = TABAN[r];
        c.fillStyle = 'rgba(120,70,35,.18)'; c.fillRect(x0, ty + 4, w, 26);
        c.fillStyle = '#c98f5a'; c.fillRect(x0, ty - 4, w, 16);
        c.fillStyle = '#a86f42'; c.fillRect(x0, ty + 12, w, 9);
        oval(c, x0 + 40, ty + 28, 8, 4, 'rgba(120,70,35,.25)'); oval(c, x0 + w - 40, ty + 28, 8, 4, 'rgba(120,70,35,.25)');
      }
    } else {
      var gc = c.createLinearGradient(0, y0, 0, y0 + h); gc.addColorStop(0, '#c4e3a4'); gc.addColorStop(1, '#a8d088');
      c.fillStyle = gc; c.fillRect(x0, y0, w, h);
      c.save(); c.translate(fx + FOTO_W / 2, (TABAN[0] + TABAN[1]) / 2 - 50);
      kutuYol(c, -196, -190, 392, 396, 16); c.fillStyle = '#fbf3e4'; c.fill();
      c.clip(); c.fillStyle = 'rgba(176,140,214,.42)';
      for (i = -4; i <= 4; i++) { c.fillRect(i * 48 - 12, -200, 24, 420); c.fillRect(-210, i * 48 - 12, 420, 24); }
      c.restore();
      for (i = 0; i < 9; i++) oval(c, x0 + 10 + i * 52, y0 + h - 6 + 4 * sin(i * 2), 8, 3, '#8fbf70');
    }
    c.restore();
  }
  function halka(c, x, y, d) {
    var k = yumus(d / .3), z = .6 + .4 * k;
    c.save(); c.globalAlpha = k;
    c.lineWidth = 13; c.strokeStyle = 'rgba(255,255,255,.85)'; c.beginPath(); c.ellipse(x, y, 62 * z, 94 * z, 0, 0, TAU); c.stroke();
    c.lineWidth = 7; c.strokeStyle = '#5aae78'; c.stroke();
    c.restore();
  }
  function fotoCiz(c, o, f, t) {
    var fx = FOTO_X[f];
    c.save();
    c.shadowColor = 'rgba(95,55,30,.28)'; c.shadowBlur = 16; c.shadowOffsetY = 7;
    kutuYol(c, fx, FOTO_Y, FOTO_W, FOTO_H, 22); c.fillStyle = '#fffaf0'; c.fill();
    c.shadowColor = 'transparent';
    c.lineWidth = 4; c.strokeStyle = o.bitti ? '#7cc293' : '#e6b886'; c.stroke();
    zemin(c, o, fx);
    var dizi = f ? o.sag : o.sol;
    for (var h = 0; h < 6; h++) {
      var m = hucreMerkez(f, h), taban = TABAN[Math.floor(h / 3)], e = dizi[h];
      var sl = o.sallan && o.sallan.h === h ? (t - o.sallan.an) / .45 : 1;
      c.save();
      if (sl < 1) { c.translate(m.x, taban); c.rotate(sin(sl * PI * 4) * .09 * (1 - sl)); c.translate(-m.x, -taban); }
      if (e.ipucu) {
        var bd = o.bitti ? t - o.bitAn : -1, z = 1, bob = 0;
        if (bd >= 0) {
          z = 1 + .14 * yumus(bd / .5); bob = sin(t * 2.4) * 4 * yumus(bd / .5);
          var p = .75 + .2 * sin(t * 2.2), hg = c.createRadialGradient(m.x, taban - 66, 14, m.x, taban - 66, 92);
          hg.addColorStop(0, 'rgba(255,248,205,' + p.toFixed(3) + ')'); hg.addColorStop(.6, 'rgba(255,236,150,' + (p * .7).toFixed(3) + ')');
          hg.addColorStop(1, 'rgba(255,236,150,0)');
          c.fillStyle = hg; c.beginPath(); c.arc(m.x, taban - 66, 92, 0, TAU); c.fill();
          for (var s = 0; s < 5; s++) {
            var a = t * .6 + s * TAU / 5;
            c.globalAlpha = .5 + .35 * sin(t * 1.6 + s * 2);
            yildiz(c, m.x + cos(a) * 54, taban - 66 + sin(a) * 84, 10, '#ffe27a');
          }
          c.globalAlpha = 1;
        }
        oval(c, m.x, taban, 54, 9, 'rgba(90,55,30,.18)');
        kart(c, o.ip, m.x, taban - 66 * z - bob, 72 * z, bd >= 0 ? t : 0);
      } else esya(c, e.ad, e.alt, m.x, taban);
      c.restore();
    }
    for (var i = 0; i < o.farklar.length; i++) {
      var fk = o.farklar[i]; if (!fk.bulundu) continue;
      var hm = hucreMerkez(f, fk.h); halka(c, hm.x, hm.y + 8, t - fk.an);
    }
    c.restore();
  }
  function ciz(c, o, t) {
    try {
      if (!o.farklar) kur(o);
      fotoCiz(c, o, 0, t);
      fotoCiz(c, o, 1, t);
    } catch (e) { hata(e); }
  }

  g.MASA_EK = g.MASA_EK || {};
  g.MASA_EK.fark = {
    soz: function (o) { var a = o && o.ayar && o.ayar.adet; return a > 1 ? 'mini_fark_cok' : 'mini_fark'; },
    kur: kur, ciz: ciz, dokun: dokun, birak: birak, sonraki: sonraki
  };
})(window);
