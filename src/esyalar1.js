/* ESYALAR 1 — iskele ve çarşı kayıp eşyaları (PLAN50 §7.8, §9). Vaka 11–30.
   Her çizim −100…100 birimlik kutuya (KARAKTER.esya ortalar ve ölçekler). Görsel dil karakter.js › sokakEsya ile aynı:
   Path2D şekiller, üç duraklı gradyan, aynı tonda ince koyu kenar, y≈80'de yumuşak yer gölgesi, t ile hafif kıpırtı.
   Çizimlerde yazı, harf, rakam YOK. Klasik script (IIFE), file:// ile çalışır; başka modül olmasa da hata vermez. */
(function (g) {
  'use strict';
  var PI = Math.PI, TAU = PI * 2, sin = Math.sin, cos = Math.cos, max = Math.max;
  var EK = g.ESYA_EK = g.ESYA_EK || {};

  /* ---------- yardımcılar ---------- */
  var YOL = {};
  function yol(d) { var p = YOL[d]; if (!p) { p = new Path2D(d); YOL[d] = p; } return p; }
  function sekil(c, d, renk, kenar, k) {
    var p = typeof d === 'string' ? yol(d) : d;
    if (renk) { c.fillStyle = renk; c.fill(p); }
    if (kenar) { c.lineWidth = k || 3; c.strokeStyle = kenar; c.stroke(p); }
  }
  function cizgi(c, d, renk, k) { sekil(c, d, null, renk, k); }
  function dik(c, a, b, d, y0, y1) {
    var gr = c.createLinearGradient(0, y0, 0, y1); gr.addColorStop(0, a); gr.addColorStop(0.54, b); gr.addColorStop(1, d); return gr;
  }
  function yat(c, a, b, d, x0, x1) {
    var gr = c.createLinearGradient(x0, 0, x1, 0); gr.addColorStop(0, a); gr.addColorStop(0.54, b); gr.addColorStop(1, d); return gr;
  }
  function kure(c, a, b, d, x, y, r) {
    var gr = c.createRadialGradient(x - r * 0.35, y - r * 0.42, r * 0.05, x, y, r * 1.02);
    gr.addColorStop(0, a); gr.addColorStop(0.58, b); gr.addColorStop(1, d); return gr;
  }
  function oval(c, x, y, rx, ry, renk, kenar, k, ac) {
    c.beginPath(); c.ellipse(x, y, max(0.01, rx), max(0.01, ry), ac || 0, 0, TAU);
    if (renk) { c.fillStyle = renk; c.fill(); }
    if (kenar) { c.lineWidth = k || 3; c.strokeStyle = kenar; c.stroke(); }
  }
  function yumus(c, rgb, a, x, y, rx, ry) {
    if (a <= 0.01) return;
    c.save(); c.translate(x, y); c.scale(max(0.01, rx), max(0.01, ry));
    var gr = c.createRadialGradient(0, 0, 0, 0, 0, 1);
    gr.addColorStop(0, 'rgba(' + rgb + ',' + a + ')'); gr.addColorStop(0.55, 'rgba(' + rgb + ',' + (a * 0.55) + ')');
    gr.addColorStop(1, 'rgba(' + rgb + ',0)');
    c.fillStyle = gr; c.beginPath(); c.arc(0, 0, 1, 0, TAU); c.fill(); c.restore();
  }
  function golge(c, x, y, rx, ry) { yumus(c, '70,40,25', 0.34, x, y, rx, ry); }
  function isik(c, x, y, rx, ry, a) { yumus(c, '255,234,150', 0.95 * (a === undefined ? 1 : a), x, y, rx, ry); }
  function parla(c, d, k, a) { cizgi(c, d, 'rgba(255,255,255,' + (a || 0.7) + ')', k || 5); }
  // çift katlı çubuk: koyu kenar + açık iç
  function cubuk(c, d, kenar, ic, k) { cizgi(c, d, kenar, k + 5); cizgi(c, d, ic, k); }
  function kaydet(ad, f) {
    EK[ad] = function (c, t) {
      c.save();
      try { c.lineCap = 'round'; c.lineJoin = 'round'; f(c, +t || 0); }
      finally { c.restore(); }
    };
  }
  // renk aileleri
  var ALTIN = ['#FFF3B0', '#F6C443', '#B77A1C'], ALTINK = '#8E5A17';
  var GUMUS = ['#FFFFFF', '#CBD5DE', '#7E8D9C'], GUMUSK = '#5B6878';
  var BAKIR = ['#FFC9A0', '#D9773F', '#8F3F1F'], BAKIRK = '#73321A';

  /* ---------- 1. düdük (kaptan düdüğü, kordonlu) ---------- */
  kaydet('duduk', function (c, t) {
    golge(c, 4, 80, 74, 11);
    c.rotate(-0.1);
    // kordon halkası (kırmızı, örgülü)
    var kord = 'M-80 -14 C-92 -54 -72 -92 -30 -92 C12 -92 26 -66 6 -48 C-14 -30 -50 -30 -72 -16';
    cubuk(c, kord, '#8E2630', '#E2483F', 8);
    c.setLineDash([5, 7]); cizgi(c, kord, 'rgba(255,214,190,.75)', 2.5); c.setLineDash([]);
    // halka
    oval(c, -80, -12, 10, 10, null, GUMUSK, 8); oval(c, -80, -12, 10, 10, null, '#DDE5EC', 4.5);
    // ağızlık
    sekil(c, 'M-76 -30 H8 V8 H-70 Q-80 8 -80 -2 V-20 Q-80 -30 -76 -30Z', dik(c, GUMUS[0], GUMUS[1], GUMUS[2], -30, 8), GUMUSK, 3);
    // gövde (yuvarlak hazne)
    sekil(c, 'M-8 -30 H30 A46 46 0 1 1 -16 12 V-22 Q-16 -30 -8 -30Z', kure(c, GUMUS[0], GUMUS[1], GUMUS[2], 22, 12, 50), GUMUSK, 3);
    // ses deliği
    sekil(c, 'M-4 -30 H18 L14 -16 H0Z', '#4D5866');
    // parıltılar
    parla(c, 'M-70 -22 H-20', 5, 0.85);
    parla(c, 'M2 34 A30 30 0 0 1 10 -8', 6, 0.6);
    oval(c, 46, -6, 7, 5, 'rgba(255,255,255,.9)', null, 0, -0.6);
    // kırmızı şerit bilezik
    sekil(c, 'M-60 -32 H-50 V10 H-60Z', dik(c, '#FF9A88', '#E2483F', '#A2262C', -32, 10), '#8E2630', 2);
  });

  /* ---------- 2. can simidi (halatlı) ---------- */
  kaydet('cansimidi', function (c, t) {
    golge(c, 0, 82, 78, 11);
    c.translate(0, -6); c.rotate(sin(t * 1.1) * 0.03);
    var R = 72, r = 34, i;
    // beyaz halka
    var halka = new Path2D(); halka.arc(0, 0, R, 0, TAU); halka.arc(0, 0, r, 0, TAU, true);
    c.fillStyle = kure(c, '#FFFFFF', '#F5EFE6', '#C9BBA8', 0, 0, R); c.fill(halka);
    // kırmızı dilimler
    for (i = 0; i < 4; i++) {
      var a = i * PI / 2 + PI / 4, w = 0.42;
      var p = new Path2D(); p.arc(0, 0, R, a - w, a + w); p.arc(0, 0, r, a + w, a - w, true); p.closePath();
      c.fillStyle = kure(c, '#FF9C86', '#E4473C', '#A72A2A', 0, 0, R); c.fill(p);
    }
    // boru gölgesi (hacim)
    var gr = c.createRadialGradient(0, 0, r, 0, 0, R);
    gr.addColorStop(0, 'rgba(90,40,30,.28)'); gr.addColorStop(0.42, 'rgba(255,255,255,.22)'); gr.addColorStop(1, 'rgba(90,40,30,.3)');
    c.fillStyle = gr; c.fill(halka);
    c.lineWidth = 3; c.strokeStyle = '#9C7A68'; c.stroke(halka);
    // halat: dört sarkık kavis
    for (i = 0; i < 4; i++) {
      var a0 = i * PI / 2, a1 = a0 + PI / 2, am = a0 + PI / 4;
      var d = 'M' + (cos(a0) * 70).toFixed(1) + ' ' + (sin(a0) * 70).toFixed(1) +
              ' Q' + (cos(am) * 92).toFixed(1) + ' ' + (sin(am) * 92).toFixed(1) +
              ' ' + (cos(a1) * 70).toFixed(1) + ' ' + (sin(a1) * 70).toFixed(1);
      cubuk(c, d, '#86592E', '#E9C07A', 6);
      c.setLineDash([3, 6]); cizgi(c, d, 'rgba(134,89,46,.7)', 2); c.setLineDash([]);
    }
    // bağ yerleri
    for (i = 0; i < 4; i++) {
      c.save(); c.rotate(i * PI / 2);
      sekil(c, 'M62 -7 H80 Q84 0 80 7 H62Z', dik(c, '#F6D79A', '#D9A658', '#9A6A30', -7, 7), '#86592E', 2);
      c.restore();
    }
    parla(c, 'M-50 -36 A62 62 0 0 1 -14 -60', 6, 0.75);
  });

  /* ---------- 3. olta (şamandıralı) ---------- */
  kaydet('olta', function (c, t) {
    golge(c, -40, 80, 50, 9); golge(c, 56, 80, 26, 7);
    var by = sin(t * 2) * 2.5;
    // misina: uçtan şamandıraya
    cizgi(c, 'M74 -84 Q84 -30 58 ' + (18 + by).toFixed(1), 'rgba(80,80,90,.75)', 2.2);
    cizgi(c, 'M58 ' + (54 + by).toFixed(1) + ' V' + (66 + by).toFixed(1) + ' q0 6 -6 4', 'rgba(80,80,90,.8)', 2.2);
    // kamış
    c.save(); c.translate(-72, 70); c.rotate(Math.atan2(-154, 146));
    sekil(c, 'M58 -6 L212 -2 Q214 0 212 2 L58 6Z', dik(c, '#7FB3E0', '#2F6DB0', '#1C4479', -6, 6), '#163862', 2);
    // halkalar
    for (var i = 0; i < 3; i++) { var x = 100 + i * 38; oval(c, x, 7, 3.5, 4, null, GUMUSK, 2); }
    // mantar sap
    sekil(c, 'M-8 -10 H60 Q64 0 60 10 H-8 Q-14 0 -8 -10Z', dik(c, '#F7D7A6', '#D9A464', '#9C6935', -10, 10), '#7E5128', 2.5);
    for (i = 0; i < 6; i++) oval(c, 2 + i * 10, (i % 2 ? 3 : -3), 2, 1.6, 'rgba(126,81,40,.45)');
    sekil(c, 'M-10 -11 H2 V11 H-10 Q-16 0 -10 -11Z', '#6E4024');
    // makara
    cizgi(c, 'M38 6 V22', '#5B6878', 6);
    oval(c, 38, 30, 17, 15, kure(c, GUMUS[0], GUMUS[1], GUMUS[2], 38, 30, 17), GUMUSK, 2.5);
    oval(c, 38, 30, 7, 6, '#E0483F', '#8E2630', 2);
    cubuk(c, 'M38 30 L56 40', '#5B6878', '#DDE5EC', 4);
    oval(c, 58, 41, 5, 5, '#F3C443', ALTINK, 2);
    c.restore();
    // şamandıra
    c.save(); c.translate(58, 36 + by);
    cizgi(c, 'M0 -18 V-28', '#C8352E', 4);
    var sam = 'M0 -20 C14 -20 16 -6 15 0 C14 10 8 18 0 18 C-8 18 -14 10 -15 0 C-16 -6 -14 -20 0 -20Z';
    sekil(c, sam, dik(c, '#FFFFFF', '#F3EEE6', '#C4B8A8', -20, 18), '#8C7E70', 2.5);
    c.save(); c.clip(yol(sam));
    sekil(c, 'M-20 -24 H20 V0 H-20Z', dik(c, '#FF9C86', '#E4473C', '#B02E2C', -22, 0));
    c.restore();
    sekil(c, sam, null, '#8E2630', 2.5);
    oval(c, -6, -10, 3, 5, 'rgba(255,255,255,.85)', null, 0, 0.3);
    c.restore();
  });

  /* ---------- 4. çay tepsisi (iki ince belli bardak) ---------- */
  function bardak(c, x, y, s, t) {
    c.save(); c.translate(x, y); c.scale(s, s);
    // tabak
    oval(c, 0, 2, 28, 8, dik(c, '#FFFFFF', '#F0E8DE', '#BFAE9C', -6, 10), '#9C8670', 2);
    oval(c, 0, 0, 20, 5, null, '#D9533F', 2.5);
    var b = 'M-21 -84 C-21 -60 -10 -52 -10 -38 C-10 -24 -17 -16 -16 -4 Q0 3 16 -4 C17 -16 10 -24 10 -38 C10 -52 21 -60 21 -84Z';
    c.save(); c.clip(yol(b));
    sekil(c, 'M-30 -70 H30 V10 H-30Z', dik(c, '#D9521E', '#A82612', '#5E0E08', -70, 4));
    oval(c, 0, -70, 18, 4, '#E8783A');
    c.restore();
    sekil(c, b, 'rgba(255,255,255,.08)', 'rgba(120,70,60,.6)', 2);
    oval(c, 0, -84, 21, 4.5, 'rgba(255,255,255,.35)', 'rgba(150,110,100,.75)', 2);
    parla(c, 'M-14 -76 C-13 -60 -6 -52 -6 -40', 3.5, 0.85);
    parla(c, 'M-11 -24 Q-12 -16 -11 -10', 2.5, 0.7);
    c.restore();
  }
  kaydet('caytepsisi', function (c, t) {
    golge(c, 0, 80, 92, 12);
    // tepsi
    oval(c, 0, 54, 92, 26, dik(c, '#FFE2C4', '#D88E5A', '#8F4A26', 28, 80), BAKIRK, 3);
    oval(c, 0, 50, 80, 19, dik(c, '#F2B486', '#E7A473', '#C47844', 32, 69));
    oval(c, 0, 50, 80, 19, null, 'rgba(255,240,215,.7)', 2.5);
    // oymalı kenar noktaları
    for (var i = 0; i < 14; i++) {
      var a = i / 14 * TAU;
      oval(c, cos(a) * 86, 54 + sin(a) * 23, 2.6, 2, 'rgba(255,236,200,.85)');
    }
    // şeker küpü
    sekil(c, 'M-6 54 h14 v10 h-14z', '#FFFFFF', '#C9B9A6', 1.5);
    sekil(c, 'M-6 54 l4 -4 h14 l-4 4z', '#F4EEE4', '#C9B9A6', 1.5);
    bardak(c, -32, 46, 1.05, t);
    bardak(c, 34, 60, 1.05, t);
    // ince buhar
    var o = sin(t * 1.3) * 3;
    cizgi(c, 'M-34 -50 q' + (-8 + o) + ' -10 0 -20 q' + (8 - o) + ' -10 0 -20', 'rgba(255,255,255,.55)', 4);
  });

  /* ---------- 5. yelkenli (oyuncak tekne) ---------- */
  kaydet('yelkenli', function (c, t) {
    golge(c, 0, 80, 80, 11);
    c.translate(0, 64); c.rotate(sin(t * 1.5) * 0.04); c.translate(0, -64);
    // direk
    cubuk(c, 'M0 26 V-86', '#7A4A2A', '#C88A52', 6);
    // flama
    var f = sin(t * 3) * 3;
    sekil(c, new Path2D('M2 -86 Q16 ' + (-84 + f).toFixed(1) + ' 28 -80 Q16 ' + (-76 - f).toFixed(1) + ' 2 -74Z'), '#E4473C', '#A22A2C', 2);
    // büyük yelken
    var y1 = 'M6 -80 Q50 -36 76 16 H6Z';
    sekil(c, y1, dik(c, '#FFFFFF', '#FBF3E2', '#D8C7A8', -80, 16), '#A8926E', 3);
    c.save(); c.clip(yol(y1));
    sekil(c, 'M0 -22 H90 V-6 H0Z', '#E4473C'); sekil(c, 'M0 -6 H90 V0 H0Z', '#FFFFFF');
    c.restore();
    sekil(c, y1, null, '#A8926E', 3);
    // flok yelken
    sekil(c, 'M-6 -66 Q-34 -24 -60 16 H-6Z', dik(c, '#FFF4CC', '#FBD978', '#D6A43A', -66, 16), '#A87A2A', 3);
    // gövde
    sekil(c, 'M-86 22 H84 Q76 58 46 64 H-48 Q-76 58 -86 22Z', dik(c, '#7FB3E0', '#2F6DB0', '#1C4479', 22, 64), '#163862', 3);
    sekil(c, 'M-84 22 H82 Q81 30 79 32 H-80 Q-83 28 -84 22Z', '#FFFFFF');
    cizgi(c, 'M-86 22 H84', '#E8C07A', 5);
    for (var i = -1; i <= 1; i++) { oval(c, i * 32, 46, 6.5, 6.5, '#FFF0C8', '#163862', 2.5); }
    parla(c, 'M-70 38 Q-60 52 -40 56', 4, 0.5);
  });

  /* ---------- 6. çapa ---------- */
  kaydet('capa', function (c, t) {
    golge(c, 0, 82, 72, 10);
    c.rotate(sin(t * 1.2) * 0.03);
    var K = '#1F3F6E', gr = yat(c, '#8FBCEB', '#3F74B8', '#22497F', -70, 70);
    // halka
    oval(c, 0, -74, 15, 15, null, K, 12); oval(c, 0, -74, 15, 15, null, gr, 7);
    // gövde, kollar, çubuk
    var govde = 'M0 -58 V58', kol = 'M-62 18 Q-56 62 0 64 Q56 62 62 18', ust = 'M-38 -42 H38';
    cizgi(c, govde, K, 23); cizgi(c, kol, K, 21); cizgi(c, ust, K, 19);
    cizgi(c, govde, gr, 16); cizgi(c, kol, gr, 14); cizgi(c, ust, gr, 12);
    oval(c, -42, -42, 10, 10, kure(c, '#B5D6F5', '#3F74B8', '#22497F', -42, -42, 10), K, 3);
    oval(c, 42, -42, 10, 10, kure(c, '#B5D6F5', '#3F74B8', '#22497F', 42, -42, 10), K, 3);
    // uçlar (oklar)
    sekil(c, 'M-62 0 L-80 30 L-62 24 L-46 32Z', gr, K, 3);
    sekil(c, 'M62 0 L80 30 L62 24 L46 32Z', gr, K, 3);
    oval(c, 0, 62, 12, 10, gr, K, 3);
    // halat
    var h = 'M-10 -62 C-50 -50 -40 -14 0 -18 C34 -20 40 10 2 18 C-30 24 -34 44 -8 50';
    cubuk(c, h, '#86592E', '#E9C07A', 5);
    c.setLineDash([3, 5]); cizgi(c, h, 'rgba(134,89,46,.7)', 1.8); c.setLineDash([]);
    parla(c, 'M-5 -50 V-28', 4, 0.6); parla(c, 'M-52 30 Q-46 50 -26 56', 4, 0.45);
  });

  /* ---------- 7. dürbün ---------- */
  kaydet('durbun', function (c, t) {
    golge(c, 0, 82, 84, 11);
    var K = '#2E3A2C', gov = dik(c, '#7E9A74', '#4E6A48', '#2D4029', -60, 60);
    // askı kayışı
    cubuk(c, 'M-66 30 Q-70 78 0 80 Q70 78 66 30', '#5A3520', '#A8683A', 5);
    // göz mercekleri (üstte)
    for (var s = -1; s <= 1; s += 2) {
      sekil(c, 'M' + (s * 38 - 18) + ' -76 H' + (s * 38 + 18) + ' V-40 H' + (s * 38 - 18) + 'Z', dik(c, '#6E6E6E', '#3A3A3A', '#1E1E1E', -76, -40), '#141414', 2.5);
      oval(c, s * 38, -76, 18, 6, '#555', '#141414', 2);
    }
    // köprü + odak tekeri
    sekil(c, 'M-20 -40 H20 V24 H-20Z', dik(c, '#D8DEE4', '#9AA6B2', '#5E6A78', -40, 24), GUMUSK, 2.5);
    sekil(c, 'M-12 -62 H12 V-40 H-12Z', dik(c, '#555', '#2E2E2E', '#141414', -62, -40), '#111', 2);
    for (var i = -8; i <= 8; i += 4) cizgi(c, 'M' + i + ' -60 V-42', 'rgba(255,255,255,.35)', 1.5);
    // gövdeler
    for (s = -1; s <= 1; s += 2) {
      var x = s * 42;
      sekil(c, 'M' + (x - 38) + ' -46 Q' + x + ' -56 ' + (x + 38) + ' -46 V34 Q' + x + ' 48 ' + (x - 38) + ' 34Z', gov, K, 3);
      // ön mercek
      oval(c, x, 22, 33, 33, dik(c, '#C9D3DC', '#8C98A4', '#4E5A66', -11, 55), GUMUSK, 3);
      oval(c, x, 22, 25, 25, kure(c, '#E4F6FF', '#5FA8D8', '#1E4F7E', x, 22, 25), '#16324F', 2.5);
      oval(c, x - 9, 12, 7, 5, 'rgba(255,255,255,.9)', null, 0, -0.6);
      oval(c, x + 9, 32, 3.5, 2.5, 'rgba(255,255,255,.6)');
    }
    parla(c, 'M-72 -36 V-6', 4, 0.35); parla(c, 'M12 -36 V-6', 4, 0.35);
  });

  /* ---------- 8. pusula ---------- */
  kaydet('pusula', function (c, t) {
    golge(c, 0, 82, 74, 10);
    c.translate(0, 6);
    // tepe halkası
    oval(c, 0, -80, 11, 11, null, ALTINK, 9); oval(c, 0, -80, 11, 11, null, ALTIN[1], 5);
    sekil(c, 'M-10 -74 H10 V-62 H-10Z', dik(c, ALTIN[0], ALTIN[1], ALTIN[2], -74, -62), ALTINK, 2);
    // kasa
    oval(c, 0, 0, 72, 72, kure(c, ALTIN[0], ALTIN[1], ALTIN[2], 0, 0, 72), ALTINK, 3);
    oval(c, 0, 0, 58, 58, dik(c, '#B77A1C', '#E0A63A', '#FFF0A8', -58, 58));
    // kadran
    oval(c, 0, 0, 52, 52, kure(c, '#FFFFF4', '#FBF2DC', '#E2D2B0', 0, 0, 52), '#B79B6A', 2);
    // yıldız gülü (harfsiz)
    for (var i = 0; i < 4; i++) {
      c.save(); c.rotate(i * PI / 2 + PI / 4);
      sekil(c, 'M0 -34 L7 -7 L0 0Z', 'rgba(198,160,104,.55)'); sekil(c, 'M0 -34 L-7 -7 L0 0Z', 'rgba(226,200,150,.55)');
      c.restore();
    }
    for (i = 0; i < 16; i++) {
      c.save(); c.rotate(i * PI / 8);
      cizgi(c, i % 4 ? 'M0 -47 V-43' : 'M0 -48 V-38', '#8E6A3A', i % 4 ? 2 : 4);
      c.restore();
    }
    // iğne
    c.save(); c.rotate(0.55 + sin(t * 1.3) * 0.12);
    sekil(c, 'M0 -44 L11 0 L0 4 Z', '#E4473C'); sekil(c, 'M0 -44 L-11 0 L0 4 Z', '#B32D30');
    sekil(c, 'M0 44 L11 0 L0 -4 Z', '#E9EEF4'); sekil(c, 'M0 44 L-11 0 L0 -4 Z', '#AEBACA');
    sekil(c, 'M0 -44 L11 0 L0 44 L-11 0Z', null, 'rgba(70,50,50,.6)', 1.5);
    c.restore();
    oval(c, 0, 0, 7, 7, kure(c, ALTIN[0], ALTIN[1], ALTIN[2], 0, 0, 7), ALTINK, 2);
    // cam parıltısı
    parla(c, 'M-36 -22 A42 42 0 0 1 -18 -40', 6, 0.75);
    oval(c, 30, 30, 5, 3, 'rgba(255,255,255,.6)', null, 0, -0.7);
  });

  /* ---------- 9. gemi feneri ---------- */
  kaydet('gemifeneri', function (c, t) {
    golge(c, 0, 82, 62, 10);
    var al = 0.55 + 0.08 * sin(t * 1.6);
    isik(c, 0, 4, 78, 70, al * 0.6);
    // sap halkası
    oval(c, 0, -80, 15, 12, null, ALTINK, 9); oval(c, 0, -80, 15, 12, null, ALTIN[1], 5);
    // kapak
    sekil(c, 'M-14 -70 H14 L36 -44 H-36Z', dik(c, ALTIN[0], ALTIN[1], ALTIN[2], -70, -44), ALTINK, 3);
    sekil(c, 'M-42 -48 H42 Q46 -42 42 -36 H-42 Q-46 -42 -42 -48Z', dik(c, '#FF9A88', '#D9453C', '#9A262A', -48, -36), '#7E2026', 2.5);
    // cam
    var cam = 'M-36 -36 H36 Q44 4 36 44 H-36 Q-44 4 -36 -36Z';
    sekil(c, cam, kure(c, '#FFFBE0', '#FFD878', '#E89A3C', 0, 6, 46), '#B7782A', 2.5);
    // alev
    var sl = sin(t * 2.1) * 2;
    sekil(c, new Path2D('M0 -12 C' + (8 + sl).toFixed(1) + ' 4 12 14 0 24 C-12 14 ' + (-8 + sl).toFixed(1) + ' 4 0 -12Z'), dik(c, '#FFFFFF', '#FFE070', '#FF9A30', -12, 24));
    sekil(c, 'M-6 24 H6 V34 H-6Z', '#FFF6E0', '#C9A070', 1.5);
    // kafes
    var K = '#7E2026';
    cubuk(c, 'M-20 -36 Q-24 4 -20 44 M20 -36 Q24 4 20 44', K, '#D9453C', 4);
    parla(c, 'M-30 -26 Q-34 4 -30 30', 4, 0.6);
    // taban
    sekil(c, 'M-44 44 H44 Q48 52 44 60 H-44 Q-48 52 -44 44Z', dik(c, '#FF9A88', '#D9453C', '#9A262A', 44, 60), '#7E2026', 2.5);
    sekil(c, 'M-36 60 H36 L32 70 H-32Z', dik(c, ALTIN[0], ALTIN[1], ALTIN[2], 60, 70), ALTINK, 2.5);
  });

  /* ---------- 10. bayrak (direkli flama) ---------- */
  kaydet('bayrak', function (c, t) {
    golge(c, -40, 80, 46, 9);
    var w = sin(t * 2.2) * 5, w2 = cos(t * 2.2) * 4;
    // direk ayağı
    sekil(c, 'M-70 78 Q-68 58 -46 58 Q-24 58 -22 78Z', dik(c, '#D9A464', '#A8683A', '#6E4024', 58, 78), '#5A3520', 2.5);
    cubuk(c, 'M-46 62 V-80', '#5A3520', '#C88A52', 7);
    oval(c, -46, -86, 9, 9, kure(c, ALTIN[0], ALTIN[1], ALTIN[2], -46, -86, 9), ALTINK, 2);
    // flama
    var d = 'M-42 -78 C-10 ' + (-80 + w).toFixed(1) + ' 30 ' + (-64 - w).toFixed(1) + ' 86 ' + (-48 + w2).toFixed(1) +
            ' C30 ' + (-34 - w).toFixed(1) + ' -10 ' + (-20 + w).toFixed(1) + ' -42 -16Z';
    var p = new Path2D(d);
    sekil(c, p, yat(c, '#FF9A88', '#E4473C', '#A72A2A', -42, 86));
    c.save(); c.clip(p);
    var s = new Path2D('M-50 -50 C-10 ' + (-52 + w).toFixed(1) + ' 30 ' + (-48 - w * 0.6).toFixed(1) + ' 90 ' + (-48 + w2).toFixed(1) +
                       ' V-38 C30 ' + (-36 - w * 0.6).toFixed(1) + ' -10 ' + (-40 + w).toFixed(1) + ' -50 -38Z');
    sekil(c, s, '#FFD45A');
    sekil(c, 'M-50 -90 H-30 V0 H-50Z', '#FFD45A');
    // dalga gölgesi
    var gl = c.createLinearGradient(-42, 0, 86, 0);
    gl.addColorStop(0, 'rgba(0,0,0,0)'); gl.addColorStop(0.5 + w * 0.02, 'rgba(120,20,20,.2)'); gl.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = gl; c.fillRect(-50, -90, 140, 90);
    c.restore();
    sekil(c, p, null, '#8E2226', 2.5);
  });

  /* ---------- 11. mozaik lamba ---------- */
  kaydet('lamba', function (c, t) {
    golge(c, 0, 84, 42, 7);
    var al = 0.5 + 0.06 * sin(t * 1.4);
    isik(c, 0, 6, 96, 90, al * 0.75);
    // zincir
    for (var i = 0; i < 3; i++) oval(c, 0, -96 + i * 10, 4, 6, null, ALTINK, 3.5);
    // kapak
    sekil(c, 'M-8 -68 H8 L22 -54 H-22Z', dik(c, ALTIN[0], ALTIN[1], ALTIN[2], -68, -54), ALTINK, 2.5);
    sekil(c, 'M-30 -56 H30 Q34 -51 30 -46 H-30 Q-34 -51 -30 -56Z', dik(c, ALTIN[0], ALTIN[1], ALTIN[2], -56, -46), ALTINK, 2.5);
    // küre
    c.save(); c.beginPath(); c.ellipse(0, 4, 58, 54, 0, 0, TAU); c.clip();
    var R = ['#E4473C', '#3F7FD9', '#F6C443', '#4FA65B', '#9C5BC9', '#FF8E5A'];
    c.save(); c.translate(0, 4); c.rotate(PI / 4);
    for (var a = -5; a <= 5; a++) for (var b = -5; b <= 5; b++) {
      c.fillStyle = R[((a * 2 + b * 3) % 6 + 12) % 6];
      c.fillRect(a * 19 - 8.5, b * 19 - 8.5, 17, 17);
    }
    c.restore();
    var sg = c.createRadialGradient(-16, -14, 4, 0, 4, 60);
    sg.addColorStop(0, 'rgba(255,250,210,.75)'); sg.addColorStop(0.5, 'rgba(255,220,150,.18)'); sg.addColorStop(1, 'rgba(70,30,20,.5)');
    c.fillStyle = sg; c.fillRect(-60, -52, 120, 112);
    c.restore();
    // mozaik araları (altın ağ)
    c.save(); c.beginPath(); c.ellipse(0, 4, 58, 54, 0, 0, TAU); c.clip();
    c.translate(0, 4); c.rotate(PI / 4); c.strokeStyle = 'rgba(255,224,140,.9)'; c.lineWidth = 2;
    for (a = -6; a <= 6; a++) { c.beginPath(); c.moveTo(a * 19 + 9.5, -120); c.lineTo(a * 19 + 9.5, 120); c.moveTo(-120, a * 19 + 9.5); c.lineTo(120, a * 19 + 9.5); c.stroke(); }
    c.restore();
    oval(c, 0, 4, 58, 54, null, ALTINK, 3.5);
    // bel ve uç
    sekil(c, 'M-24 52 H24 L14 64 H-14Z', dik(c, ALTIN[0], ALTIN[1], ALTIN[2], 52, 64), ALTINK, 2.5);
    sekil(c, 'M-8 64 H8 L0 80Z', dik(c, ALTIN[0], ALTIN[1], ALTIN[2], 64, 80), ALTINK, 2);
    oval(c, 0, 82, 4.5, 4.5, '#E4473C', '#8E2630', 1.5);
    parla(c, 'M-40 -22 Q-30 -40 -12 -46', 5, 0.65);
  });

  /* ---------- 12. rulo kilim (püsküllü) ---------- */
  function desen(c, x0, x1, yu, ya, k) {
    // kilim deseni: kenar şeritleri + ortada baklavalar
    var h = ya - yu, i;
    c.fillStyle = '#C8402E'; c.fillRect(x0, yu, x1 - x0, h);
    c.fillStyle = '#F3D58A'; c.fillRect(x0, yu + h * 0.1, x1 - x0, h * 0.08); c.fillRect(x0, ya - h * 0.18, x1 - x0, h * 0.08);
    c.fillStyle = '#2E5E9C'; c.fillRect(x0, yu + h * 0.2, x1 - x0, h * 0.05); c.fillRect(x0, ya - h * 0.25, x1 - x0, h * 0.05);
    var m = (yu + ya) / 2, s = h * 0.2;
    for (i = x0 + s; i < x1 + s; i += s * 2.1) {
      c.beginPath(); c.moveTo(i - s, m); c.lineTo(i, m - s); c.lineTo(i + s, m); c.lineTo(i, m + s); c.closePath();
      c.fillStyle = (Math.round(i) % 2 || k) ? '#FFF2D0' : '#FFF2D0'; c.fill();
      c.beginPath(); c.moveTo(i - s * 0.5, m); c.lineTo(i, m - s * 0.5); c.lineTo(i + s * 0.5, m); c.lineTo(i, m + s * 0.5); c.closePath();
      c.fillStyle = '#2E5E9C'; c.fill();
    }
  }
  kaydet('hali', function (c, t) {
    golge(c, 0, 80, 94, 12);
    c.rotate(-0.08);
    // önde açılmış parça (yerde)
    var flap = 'M-74 24 H58 L70 66 H-86Z';
    c.save(); c.clip(yol(flap));
    c.save(); c.transform(1, 0, -0.28, 1, 0, 0); desen(c, -80, 90, 24, 66, 1); c.restore();
    sekil(c, 'M-100 24 H100 V40 H-100Z', 'rgba(70,20,15,.25)');
    c.restore();
    sekil(c, flap, null, '#7E2420', 2.5);
    // püsküller (açık parçanın iki yanı)
    for (var i = 0; i < 5; i++) {
      var y = 30 + i * 8;
      cizgi(c, 'M' + (-76 - i * 2.4) + ' ' + y + ' h-12', '#F3E2B8', 4);
      cizgi(c, 'M' + (60 + i * 2.4) + ' ' + y + ' h12', '#F3E2B8', 4);
    }
    // rulo
    var rulo = 'M-78 -34 H60 V26 H-78 Q-90 -4 -78 -34Z';
    c.save(); c.clip(yol(rulo));
    desen(c, -92, 64, -34, 26, 0);
    var hg = c.createLinearGradient(0, -34, 0, 26);
    hg.addColorStop(0, 'rgba(255,230,190,.35)'); hg.addColorStop(0.35, 'rgba(255,255,255,.08)'); hg.addColorStop(1, 'rgba(70,20,15,.42)');
    c.fillStyle = hg; c.fillRect(-100, -40, 170, 70);
    c.restore();
    sekil(c, rulo, null, '#7E2420', 2.5);
    // sarmal uç
    oval(c, 60, -4, 15, 30, dik(c, '#E0614A', '#B83826', '#7E2420', -34, 26), '#7E2420', 2.5);
    // sarılı katlar: iç içe ovaller (açık sarmal çizgi küçükte harfe benziyordu)
    oval(c, 61, -4, 10.5, 21, null, 'rgba(243,213,138,.9)', 2.2);
    oval(c, 62, -4, 6, 12, null, 'rgba(243,213,138,.9)', 2.2);
    oval(c, 62.5, -4, 2.4, 4.6, '#7E2420');
    // püsküller (rulonun iki ucu)
    for (i = 0; i < 6; i++) {
      var yy = -26 + i * 10;
      cizgi(c, 'M' + (-84 + (i === 0 || i === 5 ? 4 : 0)) + ' ' + yy + ' h-12', '#F3E2B8', 4);
      cizgi(c, 'M' + (72 + (i === 0 || i === 5 ? -3 : 0)) + ' ' + yy + ' h12', '#F3E2B8', 4);
    }
  });

  /* ---------- 13. cezve ---------- */
  kaydet('cezve', function (c, t) {
    golge(c, -6, 80, 70, 10);
    // sap
    cubuk(c, 'M18 -20 L90 -72', '#5A3520', '#A8683A', 11);
    parla(c, 'M40 -38 L84 -70', 3, 0.35);
    sekil(c, 'M12 -30 L28 -14 L20 -6 L6 -22Z', dik(c, ALTIN[0], ALTIN[1], ALTIN[2], -30, -6), ALTINK, 2);
    // gövde
    var gov = 'M-60 -46 Q-46 -40 -38 -34 H22 Q22 -20 20 -10 C34 10 48 38 46 56 Q44 68 30 68 H-50 Q-64 68 -66 56 C-68 38 -54 10 -40 -10 Q-38 -24 -60 -46Z';
    sekil(c, gov, yat(c, BAKIR[0], BAKIR[1], BAKIR[2], -66, 46), BAKIRK, 3);
    // dövme izleri
    c.save(); c.clip(yol(gov));
    var DV = [[-44,34],[-20,44],[6,32],[26,50],[-34,54],[0,58],[-10,20],[18,24],[-48,48],[30,38]];
    for (var i = 0; i < DV.length; i++) oval(c, DV[i][0], DV[i][1], 4, 3, 'rgba(255,225,190,.3)');
    sekil(c, 'M-80 12 H60 V22 H-80Z', 'rgba(255,214,150,.55)');
    c.restore();
    parla(c, 'M-40 26 Q-52 40 -50 58', 6, 0.6);
    // ağız ve köpük
    oval(c, -8, -34, 30, 6, '#8F3F1F', BAKIRK, 2.5);
    oval(c, -8, -33, 25, 4, '#D9B080');
    oval(c, -4, -33, 10, 2, '#F3DDB8');
    // buhar
    var o = sin(t * 1.2) * 3;
    cizgi(c, 'M-12 -48 q' + (-8 + o) + ' -10 0 -20 q' + (8 - o) + ' -10 0 -20', 'rgba(255,255,255,.6)', 4);
  });

  /* ---------- 14. lokum (açık kutu) ---------- */
  function kup(c, x, y, pembe) {
    var on = pembe ? dik(c, '#FFC6D2', '#F58EA8', '#D0607E', y, y + 22) : dik(c, '#FFFFFF', '#F6EDDC', '#D8C7A8', y, y + 22);
    var k = pembe ? '#B04A66' : '#A8926E';
    sekil(c, new Path2D('M' + (x - 15) + ' ' + y + ' h30 v20 q0 4 -4 4 h-22 q-4 0 -4 -4z'), on, k, 2);
    sekil(c, new Path2D('M' + (x - 15) + ' ' + y + ' l6 -9 h28 l-4 9z'), pembe ? '#FFD8E0' : '#FFFFFF', k, 2);
    oval(c, x - 6, y + 7, 2, 1.6, 'rgba(255,255,255,.9)'); oval(c, x + 6, y + 13, 1.6, 1.3, 'rgba(255,255,255,.9)');
    oval(c, x + 2, y - 5, 1.8, 1.2, 'rgba(255,255,255,.9)');
  }
  kaydet('lokum', function (c, t) {
    golge(c, 0, 80, 88, 11);
    // kapak (arkada, açık)
    sekil(c, 'M-66 -22 L-74 -90 H74 L66 -22Z', dik(c, '#FFF2D6', '#F6DDB0', '#D9B47A', -90, -22), '#A8803E', 3);
    sekil(c, 'M-58 -30 L-64 -82 H64 L58 -30Z', null, '#E0A63A', 4);
    c.save(); c.translate(0, -56);
    for (var i = 0; i < 6; i++) { c.save(); c.rotate(i * PI / 3); oval(c, 0, -11, 6, 11, '#F58EA8'); c.restore(); }
    oval(c, 0, 0, 6, 6, '#F6C443', ALTINK, 1.5);
    c.restore();
    // kutu içi
    sekil(c, 'M-66 -22 H66 L82 14 H-82Z', '#5E2A3A', '#3E1A26', 2);
    // lokumlar
    var on = [-48, -16, 16, 48];
    for (i = 0; i < 4; i++) kup(c, on[i] * 0.86, -18, i % 2 === 0);
    for (i = 0; i < 4; i++) kup(c, on[i] * 1.06, 0, i % 2 === 1);
    // ön yüz
    sekil(c, 'M-84 14 H84 L76 62 Q74 66 70 66 H-70 Q-74 66 -76 62Z', dik(c, '#9BDCD8', '#4FA9A6', '#2E7471', 14, 66), '#215856', 3);
    cizgi(c, 'M-82 22 H82', '#F6C443', 4);
    cizgi(c, 'M-78 56 H78', '#F6C443', 3);
    for (i = -3; i <= 3; i++) oval(c, i * 22, 39, 4, 4, '#FFF2D6', '#215856', 1.5);
    parla(c, 'M-74 30 Q-72 44 -68 54', 4, 0.45);
  });

  /* ---------- 15. terazi ---------- */
  kaydet('terazi', function (c, t) {
    golge(c, 0, 80, 86, 11);
    var A = sin(t * 1.1) * 0.05, cy = -56;
    var lx = -cos(A) * 70, ly = cy - sin(A) * 70, rx = cos(A) * 70, ry = cy + sin(A) * 70;
    // ayak ve direk
    sekil(c, 'M-40 74 Q-38 56 -12 54 H12 Q38 56 40 74Z', dik(c, ALTIN[0], ALTIN[1], ALTIN[2], 54, 74), ALTINK, 2.5);
    cubuk(c, 'M0 56 V-60', ALTINK, ALTIN[1], 8);
    parla(c, 'M-2 40 V-40', 2.5, 0.6);
    // kefe zincirleri + kefeler
    function kefe(x, y, sol) {
      var py = y + 62;
      cizgi(c, 'M' + x + ' ' + y + ' L' + (x - 28) + ' ' + py + ' M' + x + ' ' + y + ' L' + (x + 28) + ' ' + py, '#9E7428', 2.2);
      if (sol) {
        oval(c, x - 10, py - 8, 10, 10, kure(c, '#FF9C86', '#E0483F', '#9E2C26', x - 10, py - 8, 10), '#8E2630', 1.5);
        oval(c, x + 9, py - 7, 9, 9, kure(c, '#FFB07A', '#F08A30', '#B85A1A', x + 9, py - 7, 9), '#8A4818', 1.5);
        cizgi(c, 'M' + (x - 10) + ' ' + (py - 17) + ' l3 -6', '#5E8A3A', 2.5);
      } else {
        sekil(c, new Path2D('M' + (x - 13) + ' ' + py + ' v-9 q0 -4 4 -4 h18 q4 0 4 4 v9z'), dik(c, ALTIN[0], ALTIN[1], ALTIN[2], py - 13, py), ALTINK, 1.8);
        sekil(c, new Path2D('M' + (x - 6) + ' ' + (py - 13) + ' v-6 q0 -3 3 -3 h6 q3 0 3 3 v6z'), dik(c, ALTIN[0], ALTIN[1], ALTIN[2], py - 22, py - 13), ALTINK, 1.8);
      }
      sekil(c, new Path2D('M' + (x - 32) + ' ' + py + ' Q' + x + ' ' + (py + 26) + ' ' + (x + 32) + ' ' + py + 'Z'), dik(c, ALTIN[0], ALTIN[1], ALTIN[2], py, py + 14), ALTINK, 2.5);
      oval(c, x, py, 32, 5, dik(c, ALTIN[2], ALTIN[1], ALTIN[0], py - 5, py + 5), ALTINK, 2);
    }
    kefe(lx, ly, true); kefe(rx, ry, false);
    // kol
    cubuk(c, 'M' + lx.toFixed(1) + ' ' + ly.toFixed(1) + ' L' + rx.toFixed(1) + ' ' + ry.toFixed(1), ALTINK, ALTIN[1], 7);
    oval(c, lx, ly, 5, 5, ALTIN[0], ALTINK, 2); oval(c, rx, ry, 5, 5, ALTIN[0], ALTINK, 2);
    oval(c, 0, cy, 9, 9, kure(c, ALTIN[0], ALTIN[1], ALTIN[2], 0, cy, 9), ALTINK, 2);
    sekil(c, 'M0 -86 L7 -66 H-7Z', dik(c, ALTIN[0], ALTIN[1], ALTIN[2], -86, -66), ALTINK, 2);
  });

  /* ---------- 16. el aynası ---------- */
  kaydet('ayna', function (c, t) {
    golge(c, 10, 82, 60, 9);
    c.rotate(0.32);
    // sap
    sekil(c, 'M-11 30 H11 L9 78 Q0 90 -9 78Z', dik(c, '#FFC7D4', '#EE8AA4', '#B8506E', 30, 86), '#9A3E5A', 2.5);
    oval(c, 0, 84, 9, 7, kure(c, ALTIN[0], ALTIN[1], ALTIN[2], 0, 84, 9), ALTINK, 2);
    sekil(c, 'M-14 30 H14 L10 42 H-10Z', dik(c, ALTIN[0], ALTIN[1], ALTIN[2], 30, 42), ALTINK, 2);
    // çerçeve
    oval(c, 0, -26, 56, 62, dik(c, '#FFC7D4', '#EE8AA4', '#B8506E', -88, 36), '#9A3E5A', 3);
    for (var i = 0; i < 16; i++) {
      var a = i / 16 * TAU;
      oval(c, cos(a) * 50, -26 + sin(a) * 56, 4, 4, kure(c, ALTIN[0], ALTIN[1], ALTIN[2], cos(a) * 50, -26 + sin(a) * 56, 4), null);
    }
    // cam
    oval(c, 0, -26, 42, 48, dik(c, '#F4FBFF', '#B6DDF2', '#6FA8CF', -74, 22), '#C9A060', 3);
    c.save(); c.beginPath(); c.ellipse(0, -26, 42, 48, 0, 0, TAU); c.clip();
    c.rotate(-0.5);
    sekil(c, 'M-60 -40 H60 V-26 H-60Z', 'rgba(255,255,255,.75)');
    sekil(c, 'M-60 -14 H60 V-8 H-60Z', 'rgba(255,255,255,.6)');
    c.restore();
  });

  /* ---------- 17. tef ---------- */
  kaydet('tef', function (c, t) {
    golge(c, 0, 82, 80, 11);
    c.rotate(-0.12);
    // çember kalınlığı
    oval(c, 4, 7, 80, 74, dik(c, '#C84A3C', '#8E2A26', '#5A1A18', -70, 80), '#4A1414', 3);
    // ön çember
    oval(c, 0, 0, 80, 74, dik(c, '#FF8E7E', '#E0483F', '#A22A2C', -74, 74), '#7A1A20', 3);
    // deri
    oval(c, 0, 0, 62, 57, kure(c, '#FFFDF2', '#F8EBCF', '#DCC79E', 0, 0, 62), '#B7956A', 2.5);
    // deri süsü: nokta halkası (harfsiz)
    var i, a;
    for (i = 0; i < 12; i++) { a = i / 12 * TAU; oval(c, cos(a) * 46, sin(a) * 42, 3.5, 3.5, i % 2 ? '#E4473C' : '#3F7FD9'); }
    for (i = 0; i < 6; i++) { a = i / 6 * TAU; oval(c, cos(a) * 12, sin(a) * 11, 6, 6, '#F6C443'); }
    oval(c, 0, 0, 6, 6, '#E4473C');
    // zilli yuvalar
    for (i = 0; i < 6; i++) {
      a = i / 6 * TAU + 0.26;
      var x = cos(a) * 71, y = sin(a) * 65.5;
      c.save(); c.translate(x, y); c.rotate(a + PI / 2);
      sekil(c, 'M-17 -7 H17 V7 H-17Z', '#3A1010');
      oval(c, -6, 0, 11, 8, kure(c, GUMUS[0], GUMUS[1], GUMUS[2], -6, 0, 11), GUMUSK, 2);
      oval(c, 6, 0, 11, 8, kure(c, GUMUS[0], GUMUS[1], GUMUS[2], 6, 0, 11), GUMUSK, 2);
      oval(c, 6, 0, 2.2, 2.2, GUMUSK);
      c.restore();
    }
    parla(c, 'M-44 -24 Q-36 -42 -16 -48', 5, 0.6);
  });

  /* ---------- 18. terlik (işlemeli, ponponlu) ---------- */
  kaydet('terlik', function (c, t) {
    golge(c, 0, 80, 88, 11);
    c.translate(-4, 8);
    // taban
    sekil(c, 'M-84 44 Q-86 66 -66 66 H44 Q78 62 94 26 Q78 48 48 52 H-62 Q-80 52 -84 44Z', dik(c, '#D9A464', '#A8683A', '#6E4024', 44, 66), '#5A3520', 2.5);
    // üst (ucu yukarı kıvrık)
    var ust = 'M-82 48 Q-90 -2 -70 -12 Q-48 6 -18 2 Q14 -6 40 -20 Q64 -16 80 -18 Q94 -24 98 -44 Q108 2 88 30 Q72 50 46 52 H-66 Q-80 52 -82 48Z';
    sekil(c, ust, dik(c, '#FF8E86', '#D9363E', '#8E1E2A', -30, 52), '#7A1A24', 3);
    // iç (ağız)
    oval(c, -50, -4, 28, 9, dik(c, '#6E2A1E', '#B8683A', '#E8B07A', -13, 5), '#7A1A24', 2.5);
    // altın işleme
    c.save(); c.clip(yol(ust));
    cizgi(c, 'M-80 40 Q10 46 96 14', '#F6C443', 4);
    cizgi(c, 'M-6 26 q8 -14 18 -4 q8 8 -2 10 q-8 0 -4 -8 M34 14 q10 -12 20 0 q6 8 -4 8', '#F6C443', 3.5);
    for (var i = 0; i < 5; i++) oval(c, -16 + i * 18, 16 - i * 4, 3, 3, '#FFE9A0');
    c.restore();
    parla(c, 'M-76 30 Q-80 10 -70 0', 4, 0.45);
    // ponpon (kıvrık ucun tepesinde)
    var b = sin(t * 2) * 1.5;
    c.save(); c.translate(98 + b * 0.4, -48 + b);
    for (i = 0; i < 8; i++) { var a = i / 8 * TAU; oval(c, cos(a) * 10, sin(a) * 10, 8, 8, '#C2283A'); }
    oval(c, 0, 0, 14, 14, kure(c, '#FFB0A8', '#F0505A', '#B01E30', 0, 0, 14));
    for (i = 0; i < 8; i++) { a = i / 8 * TAU + 0.3; oval(c, cos(a) * 8, sin(a) * 8, 2, 2, 'rgba(255,220,220,.75)'); }
    c.restore();
  });

  /* ---------- 19. fincan (tabaklı) ---------- */
  kaydet('fincan', function (c, t) {
    golge(c, 0, 82, 86, 11);
    // tabak
    oval(c, 0, 58, 84, 22, dik(c, '#FFFFFF', '#EFE7DA', '#BBAA94', 36, 80), '#9C8670', 2.5);
    oval(c, 0, 54, 58, 13, null, '#3F7FD9', 3);
    oval(c, 0, 60, 80, 19, null, '#E0A63A', 2.5);
    // kulp
    oval(c, 50, 4, 18, 20, null, '#9C8670', 12); oval(c, 50, 4, 18, 20, null, '#F8F2E8', 7);
    // gövde
    var gov = 'M-48 -34 H48 Q46 18 34 46 Q30 56 20 56 H-20 Q-30 56 -34 46 Q-46 18 -48 -34Z';
    sekil(c, gov, yat(c, '#FFFFFF', '#F4EDE2', '#C4B29C', -48, 48), '#9C8670', 3);
    c.save(); c.clip(yol(gov));
    sekil(c, 'M-60 -18 H60 V-2 H-60Z', dik(c, '#7FB3E0', '#3F7FD9', '#2858A3', -18, -2));
    for (var i = -4; i <= 4; i++) oval(c, i * 12, -10, 3, 3, '#FFFFFF');
    sekil(c, 'M-60 34 H60 V38 H-60Z', '#3F7FD9');
    c.restore();
    parla(c, 'M-36 6 Q-34 30 -24 44', 5, 0.7);
    // ağız + kahve
    oval(c, 0, -34, 48, 10, '#F6C443', ALTINK, 2.5);
    oval(c, 0, -33, 42, 7.5, '#5A3520');
    oval(c, -2, -33, 30, 5, '#C89A6A');
    oval(c, 6, -33, 8, 1.6, '#E8C79E');
    // buhar
    var o = sin(t * 1.2) * 3;
    cizgi(c, 'M-10 -50 q' + (-8 + o) + ' -10 0 -20 q' + (8 - o) + ' -10 0 -20', 'rgba(255,255,255,.6)', 4);
    cizgi(c, 'M14 -48 q' + (6 - o) + ' -8 0 -16', 'rgba(255,255,255,.45)', 3.5);
  });

  /* ---------- 20. büyük altın anahtar ---------- */
  kaydet('anahtar', function (c, t) {
    golge(c, 0, 80, 80, 10);
    c.rotate(-0.55);
    var gr = dik(c, ALTIN[0], ALTIN[1], ALTIN[2], -40, 40);
    // dişler
    sekil(c, 'M46 4 H78 V44 H70 V30 H62 V44 H46Z', gr, ALTINK, 3);
    // şaft
    sekil(c, 'M-34 -9 H82 Q88 0 82 9 H-34Z', dik(c, ALTIN[0], ALTIN[1], ALTIN[2], -9, 9), ALTINK, 3);
    sekil(c, 'M-24 -14 H-12 V14 H-24Z', dik(c, ALTIN[0], ALTIN[1], ALTIN[2], -14, 14), ALTINK, 2.5);
    sekil(c, 'M-4 -12 H4 V12 H-4Z', dik(c, ALTIN[0], ALTIN[1], ALTIN[2], -12, 12), ALTINK, 2.5);
    // baş (yonca)
    var bas = new Path2D();
    bas.arc(-62, -20, 22, 0, TAU); bas.moveTo(-40, 20); bas.arc(-62, 20, 22, 0, TAU);
    bas.moveTo(-60, 0); bas.arc(-82, 0, 22, 0, TAU);
    bas.moveTo(-36, 0); bas.arc(-58, 0, 26, 0, TAU);
    c.lineWidth = 6; c.strokeStyle = ALTINK; c.stroke(bas);
    c.fillStyle = kure(c, ALTIN[0], ALTIN[1], ALTIN[2], -62, 0, 44); c.fill(bas, 'nonzero');
    // delikler
    oval(c, -64, 0, 12, 12, '#7A4A12'); oval(c, -64, 0, 12, 12, null, ALTINK, 2);
    oval(c, -64, 2, 9, 9, 'rgba(255,230,160,.25)');
    parla(c, 'M-78 -22 A20 20 0 0 1 -62 -38', 4, 0.75);
    parla(c, 'M-30 -4 H76', 3, 0.6);
    // parıltı yıldızı (yavaş)
    var s = 0.8 + 0.2 * sin(t * 1.5);
    c.save(); c.translate(-40, -40); c.scale(s, s);
    sekil(c, 'M0 -12 L3 -3 L12 0 L3 3 L0 12 L-3 3 L-12 0 L-3 -3Z', 'rgba(255,255,235,.95)');
    c.restore();
  });
})(typeof window !== 'undefined' ? window : this);
