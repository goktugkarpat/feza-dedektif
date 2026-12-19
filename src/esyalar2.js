/* ESYALAR2 — Dedektif Feza: ada ve lunapark eşyaları (PLAN50 §7.8, §9).
   Her eşya −100…100 birimlik kutuya çizilir; KARAKTER.esya tuvali önceden ortalar ve ölçekler.
   Biçim sokakEsya (src/karakter.js) gibi: Path2D şekiller, 3 duraklı gradyanlar, aynı rengin koyusu ince kenar,
   y≈80'de yumuşak yer gölgesi, t ile çok küçük nefes hareketi. Yazı, harf, rakam yok. Klasik script, file:// ile çalışır. */
(function (g) {
  'use strict';
  var PI = Math.PI, TAU = PI * 2, sin = Math.sin, cos = Math.cos;
  var E = g.ESYA_EK = g.ESYA_EK || {};

  /* ---------- yardımcılar ---------- */
  var PC = {};
  function P(d) { return PC[d] || (PC[d] = new Path2D(d)); }
  function lin(c, y0, y1, a, b, d) {
    var gr = c.createLinearGradient(0, y0, 0, y1); gr.addColorStop(0, a); gr.addColorStop(0.54, b); gr.addColorStop(1, d); return gr;
  }
  function linX(c, x0, x1, a, b, d) {
    var gr = c.createLinearGradient(x0, 0, x1, 0); gr.addColorStop(0, a); gr.addColorStop(0.54, b); gr.addColorStop(1, d); return gr;
  }
  function rad(c, x, y, r, a, b, d) {
    var gr = c.createRadialGradient(x - r * 0.35, y - r * 0.42, r * 0.05, x, y, r * 1.02);
    gr.addColorStop(0, a); gr.addColorStop(0.58, b); gr.addColorStop(1, d); return gr;
  }
  function sekil(c, d, renk, kenar, k) {
    var p = typeof d === 'string' ? P(d) : d;
    if (renk) { c.fillStyle = renk; c.fill(p); }
    if (kenar) { c.lineWidth = k || 3; c.strokeStyle = kenar; c.stroke(p); }
  }
  function el(c, x, y, rx, ry, rot) { c.beginPath(); c.ellipse(x, y, Math.max(0.01, rx), Math.max(0.01, ry), rot || 0, 0, TAU); }
  function nokta(c, x, y, rx, ry, renk, rot) { el(c, x, y, rx, ry, rot); c.fillStyle = renk; c.fill(); }
  function cizgi(c, d, renk, k) { c.lineWidth = k; c.strokeStyle = renk; c.stroke(P(d)); }
  function cubuk(c, d, koyu, acik, k) { cizgi(c, d, koyu, k); cizgi(c, d, acik, k * 0.6); }
  function yumusak(c, x, y, rx, ry, renk, a) {
    c.save(); if (a !== undefined) c.globalAlpha *= Math.max(0, Math.min(1, a));
    c.translate(x, y); c.scale(rx, ry);
    var gr = c.createRadialGradient(0, 0, 0, 0, 0, 1);
    gr.addColorStop(0, 'rgba(' + renk + ',1)'); gr.addColorStop(0.55, 'rgba(' + renk + ',0.5)'); gr.addColorStop(1, 'rgba(' + renk + ',0)');
    c.fillStyle = gr; c.beginPath(); c.arc(0, 0, 1, 0, TAU); c.fill(); c.restore();
  }
  function golge(c, x, y, rx, ry) { yumusak(c, x, y, rx, ry, '70,40,25', 0.34); }
  function isik(c, x, y, rx, ry, a) { yumusak(c, x, y, rx, ry, '255,234,150', 0.95 * (a === undefined ? 1 : a)); }
  function yildizYol(x, y, R, r, n, don) {
    var p = new Path2D(); n = n || 5; don = don || 0;
    for (var i = 0; i < n * 2; i++) {
      var a = -PI / 2 + don + i * PI / n, rr = i % 2 ? r : R;
      if (i) p.lineTo(x + cos(a) * rr, y + sin(a) * rr); else p.moveTo(x + cos(a) * rr, y + sin(a) * rr);
    }
    p.closePath(); return p;
  }
  // dört kollu yumuşak parıltı (yavaş, yanıp sönmez)
  function pirilti(c, x, y, s, a) {
    if (a <= 0.02) return;
    c.save(); c.globalAlpha *= a; c.translate(x, y);
    c.fillStyle = '#FFFBE0';
    c.beginPath(); c.moveTo(0, -s); c.quadraticCurveTo(s * 0.16, -s * 0.16, s, 0); c.quadraticCurveTo(s * 0.16, s * 0.16, 0, s);
    c.quadraticCurveTo(-s * 0.16, s * 0.16, -s, 0); c.quadraticCurveTo(-s * 0.16, -s * 0.16, 0, -s); c.fill();
    c.restore();
  }
  var ALTIN = ['#FFF3B0', '#F2B84B', '#B4741F'], ALTINK = '#94601E';
  function altin(c, y0, y1) { return lin(c, y0, y1, ALTIN[0], ALTIN[1], ALTIN[2]); }

  function kaydet(ad, fn) {
    E[ad] = function (c, t) {
      c.save();
      try { c.lineCap = 'round'; c.lineJoin = 'round'; if (c.setLineDash) c.setLineDash([]); fn(c, +t || 0); }
      finally { c.restore(); }
    };
  }

  /* ---------- 1. bisiklet ---------- */
  kaydet('bisiklet', function (c) {
    golge(c, 0, 80, 94, 10);
    var i, k, tekerler = [-50, 52];
    for (k = 0; k < 2; k++) {
      var x = tekerler[k], y = 38;
      c.lineWidth = 12; c.strokeStyle = '#3E3442'; c.beginPath(); c.arc(x, y, 34, 0, TAU); c.stroke();
      c.lineWidth = 4; c.strokeStyle = '#776679'; c.beginPath(); c.arc(x, y, 35, PI * 1.05, PI * 1.6); c.stroke();
      c.lineWidth = 3; c.strokeStyle = '#E4DCCD'; c.beginPath(); c.arc(x, y, 27, 0, TAU); c.stroke();
      c.lineWidth = 2; c.strokeStyle = 'rgba(228,220,205,0.9)';
      for (i = 0; i < 8; i++) { var a = i * PI / 4 + 0.2; c.beginPath(); c.moveTo(x, y); c.lineTo(x + cos(a) * 26, y + sin(a) * 26); c.stroke(); }
      nokta(c, x, y, 6, 6, '#F2B84B');
      // çamurluk
      c.lineWidth = 7; c.strokeStyle = '#B7413A'; c.beginPath(); c.arc(x, y, 43, PI * 1.12, PI * 1.72); c.stroke();
      c.lineWidth = 4; c.strokeStyle = '#F27B5E'; c.stroke();
    }
    // gövde
    cubuk(c, 'M-50 38L-4 40L-20 -16Z', '#17696D', '#3DB5B0', 12);
    cubuk(c, 'M-4 40L36 -16M-20 -14L36 -20', '#17696D', '#3DB5B0', 12);
    cubuk(c, 'M36 -24L52 38', '#17696D', '#3DB5B0', 11);
    // dişli ve pedal
    nokta(c, -4, 40, 12, 12, '#B4741F'); nokta(c, -4, 40, 8, 8, '#F2B84B');
    cubuk(c, 'M-4 40L8 58', '#3E3442', '#776679', 6);
    sekil(c, 'M0 55L18 55Q20 61 16 63L2 63Q-1 60 0 55Z', '#3E3442');
    // sele
    cubuk(c, 'M-20 -16L-24 -30', '#3E3442', '#776679', 7);
    sekil(c, 'M-46 -34Q-40 -42 -22 -40Q-8 -40 -4 -34Q-12 -26 -26 -28Q-40 -27 -46 -34Z', lin(c, -42, -27, '#8C5E86', '#5C3B5E', '#3B2440'), '#3B2440', 2);
    // gidon
    cubuk(c, 'M36 -22L32 -50', '#3E3442', '#776679', 7);
    cubuk(c, 'M16 -52Q30 -48 46 -58', '#3E3442', '#9C8E9C', 8);
    nokta(c, 16, -52, 8, 6, '#E8674E', -0.2); nokta(c, 46, -58, 8, 6, '#E8674E', -0.5);
    // zil
    nokta(c, 26, -56, 6, 5, '#F2B84B');
    // ışıklı çizgi
    cizgi(c, 'M-44 34L-8 36', 'rgba(255,255,255,0.35)', 3);
  });

  /* ---------- 2. kova (kova + kürek) ---------- */
  kaydet('kova', function (c) {
    golge(c, 4, 80, 86, 11);
    // kürek (arkada, sağda)
    c.save(); c.translate(64, -4); c.rotate(0.12);
    cubuk(c, 'M0 -66L0 34', '#9A4F1E', '#F7A64A', 10);
    cubuk(c, 'M-12 -70L12 -70', '#9A4F1E', '#F7A64A', 11);
    sekil(c, 'M-19 28L19 28L17 62Q0 82 -17 62Z', lin(c, 28, 78, '#FFC27A', '#F28A3C', '#C25E22'), '#9A4F1E', 3);
    cizgi(c, 'M-10 36L-9 58', 'rgba(255,240,210,0.6)', 4);
    c.restore();
    // sap
    cubuk(c, 'M-64 -22Q-12 -104 40 -22', '#1B6870', '#7FD6CF', 7);
    // gövde
    var govde = 'M-68 -28L44 -28L32 62Q-12 76 -56 62Z';
    sekil(c, govde, linX(c, -68, 44, '#8EE3DA', '#33B3AA', '#1D7C83'), '#1B6870', 3);
    c.save(); c.clip(P(govde));
    cizgi(c, 'M-80 2Q-12 16 60 2', '#FFF3DC', 12);
    c.restore();
    // denizyıldızı çıkartması
    c.save(); c.translate(-14, 36); c.rotate(0.2);
    sekil(c, yildizYol(0, 0, 15, 7, 5), lin(c, -15, 15, '#FFC98A', '#F28A5C', '#D0583A'), '#B04A30', 1.5);
    c.restore();
    // ağız + kum
    nokta(c, -12, -28, 57, 12, '#1B6870');
    nokta(c, -12, -28, 53, 9, '#F3CF8A');
    sekil(c, 'M-60 -28Q-34 -52 -8 -38Q14 -50 38 -28Q-12 -20 -60 -28Z', lin(c, -50, -24, '#FFE7B0', '#F3CF8A', '#D9A75A'), '#C9944C', 1.5);
    cubuk(c, 'M-68 -28A56 10 0 0 0 44 -28', '#1B6870', '#A8EEE6', 6);
    // parlaklık
    cizgi(c, 'M-56 -10L-48 50', 'rgba(255,255,255,0.4)', 6);
  });

  /* ---------- 3. denizkabugu ---------- */
  kaydet('denizkabugu', function (c, t) {
    golge(c, 0, 80, 74, 10);
    c.save(); c.translate(0, 4); c.rotate(-0.5);
    var dis = 'M0 -92C10 -78 22 -64 34 -48C56 -22 70 6 64 34C58 62 30 82 0 86C-30 82 -58 62 -64 34C-70 6 -56 -22 -34 -48C-22 -64 -10 -78 0 -92Z';
    sekil(c, dis, lin(c, -92, 86, '#FFF0DC', '#F6C08F', '#C27A48'), '#A8653A', 3);
    c.save(); c.clip(P(dis));
    // sarmal halkalar
    var halka = [['M-14 -70Q2 -60 16 -72', 5], ['M-30 -48Q4 -32 38 -50', 6], ['M-52 -18Q4 4 60 -20', 7], ['M-64 18Q4 44 66 16', 7]];
    for (var i = 0; i < halka.length; i++) {
      cizgi(c, halka[i][0], 'rgba(150,80,40,0.55)', halka[i][1]);
      c.save(); c.translate(0, 4); cizgi(c, halka[i][0], 'rgba(255,240,215,0.7)', halka[i][1] * 0.45); c.restore();
    }
    // benek şeritler
    c.fillStyle = 'rgba(196,108,60,0.55)';
    for (i = 0; i < 9; i++) { el(c, -40 + i * 10, -2 + Math.abs(i - 4) * 2.4 - 8, 3.4, 2.4); c.fill(); }
    for (i = 0; i < 7; i++) { el(c, -26 + i * 9, -38 + Math.abs(i - 3) * 2 - 4, 3, 2.2); c.fill(); }
    c.restore();
    // ağız (pembe dudak)
    var agiz = 'M6 -8C46 -10 70 24 54 58C42 80 14 84 -4 78C16 56 22 22 6 -8Z';
    sekil(c, agiz, lin(c, -8, 80, '#FFE4DC', '#F9A8A2', '#D66C78'), '#B8586A', 2.5);
    sekil(c, 'M14 6C40 10 52 34 44 56C36 70 22 72 12 70C24 50 26 26 14 6Z', lin(c, 6, 72, '#E57C86', '#C95468', '#9E3E56'));
    cizgi(c, 'M-30 -30Q-40 0 -36 30', 'rgba(255,255,255,0.45)', 6);
    c.restore();
    pirilti(c, -46, -40, 9, 0.5 + 0.35 * sin(t * 1.3));
  });

  /* ---------- 4. gitar ---------- */
  kaydet('gitar', function (c) {
    golge(c, 0, 80, 70, 10);
    c.save(); c.translate(-4, 6); c.rotate(0.55);
    // sap
    sekil(c, 'M-8 -86L8 -86L8 -16L-8 -16Z', linX(c, -8, 8, '#A8683C', '#7A4A2A', '#55301A'), '#4A2A16', 2);
    c.strokeStyle = 'rgba(255,230,180,0.55)'; c.lineWidth = 1.5;
    for (var i = 0; i < 6; i++) { c.beginPath(); c.moveTo(-8, -76 + i * 11); c.lineTo(8, -76 + i * 11); c.stroke(); }
    // baş
    sekil(c, 'M-12 -104L12 -104L9 -84L-9 -84Z', lin(c, -104, -84, '#A8683C', '#7A4A2A', '#55301A'), '#4A2A16', 2);
    for (i = 0; i < 2; i++) { nokta(c, -15, -99 + i * 9, 4, 3, '#F2B84B'); nokta(c, 15, -99 + i * 9, 4, 3, '#F2B84B'); }
    // gövde
    var gov = 'M0 -30C22 -30 36 -18 34 0C32 12 26 16 36 28C54 48 46 84 0 86C-46 84 -54 48 -36 28C-26 16 -32 12 -34 0C-36 -18 -22 -30 0 -30Z';
    sekil(c, gov, rad(c, 0, 30, 70, '#FFD49A', '#E8873E', '#A9532A'), '#8A4425', 3);
    c.save(); c.scale(0.9, 0.92); c.translate(0, 2); cizgi(c, gov, 'rgba(255,240,210,0.55)', 3); c.restore();
    // ses deliği
    nokta(c, 0, 10, 16, 16, '#F7D9A8'); nokta(c, 0, 10, 12, 12, '#4A2A1A');
    // köprü
    sekil(c, 'M-16 52L16 52L16 59L-16 59Z', '#55301A');
    // teller
    c.strokeStyle = 'rgba(255,248,230,0.95)'; c.lineWidth = 1.3;
    for (i = 0; i < 4; i++) { var x = -4.5 + i * 3; c.beginPath(); c.moveTo(x, -86); c.lineTo(x * 1.6, 54); c.stroke(); }
    cizgi(c, 'M-28 34Q-36 56 -18 74', 'rgba(255,255,255,0.35)', 6);
    c.restore();
  });

  /* ---------- 5. kurek (sandal küreği) ---------- */
  kaydet('kurek', function (c) {
    golge(c, 0, 80, 82, 10);
    c.save(); c.translate(0, -4); c.rotate(0.8);
    cubuk(c, 'M0 -98L0 4', '#7E4E2A', '#D9A060', 11);
    cizgi(c, 'M-2 -92L-2 0', 'rgba(255,236,200,0.5)', 2.5);
    // tutamak
    sekil(c, 'M-8 -104Q0 -108 8 -104L8 -80Q0 -77 -8 -80Z', lin(c, -108, -78, '#9C6234', '#6E3F1E', '#4E2A12'), '#4E2A12', 2);
    // pala (uzun, düz)
    var pala = 'M0 -10C14 -4 21 8 22 26L22 84Q0 102 -22 84L-22 26C-21 8 -14 -4 0 -10Z';
    sekil(c, pala, linX(c, -22, 22, '#F2C383', '#D9A060', '#A86E36'), '#7E4E2A', 3);
    c.save(); c.clip(P(pala));
    sekil(c, 'M-30 74L30 74L30 110L-30 110Z', lin(c, 74, 100, '#8EE3DA', '#33B3AA', '#1D7C83'));
    cizgi(c, 'M-30 69L30 69', '#FFF3DC', 6);
    c.restore();
    cizgi(c, 'M0 -2L0 64', 'rgba(126,78,42,0.5)', 4);
    cizgi(c, 'M-13 10Q-15 40 -14 60', 'rgba(255,240,210,0.55)', 4);
    c.restore();
  });

  /* ---------- 6. limonata (sürahi) ---------- */
  kaydet('limonata', function (c) {
    golge(c, 0, 80, 76, 10);
    var gov = 'M-38 -62L36 -62C38 -40 60 -12 60 22C60 58 44 74 0 74C-44 74 -60 58 -60 22C-60 -12 -48 -40 -52 -70Z';
    // kulp
    cubuk(c, 'M46 -34C90 -34 92 40 54 46', '#7FA9BA', 'rgba(232,248,252,0.95)', 13);
    // cam
    sekil(c, gov, 'rgba(226,244,250,0.75)');
    c.save(); c.clip(P(gov));
    sekil(c, 'M-80 -28Q0 -22 80 -28L80 90L-80 90Z', lin(c, -30, 76, '#FFF4B0', '#FFE061', '#F2B84B'));
    nokta(c, 0, -27, 70, 7, 'rgba(255,250,215,0.9)');
    // limon dilimleri
    var dil = [[-24, 22, 19, 0.2], [22, 44, 17, -0.4], [18, -6, 14, 0.6]];
    for (var i = 0; i < dil.length; i++) {
      var d = dil[i];
      c.save(); c.translate(d[0], d[1]); c.rotate(d[3]);
      nokta(c, 0, 0, d[2], d[2], '#E9B92A'); nokta(c, 0, 0, d[2] * 0.85, d[2] * 0.85, '#FFF6D2'); nokta(c, 0, 0, d[2] * 0.75, d[2] * 0.75, '#FFE45C');
      c.strokeStyle = '#FFF6D2'; c.lineWidth = 1.6;
      for (var j = 0; j < 8; j++) { var a = j * PI / 4; c.beginPath(); c.moveTo(0, 0); c.lineTo(cos(a) * d[2] * 0.75, sin(a) * d[2] * 0.75); c.stroke(); }
      c.restore();
    }
    // buz
    sekil(c, 'M-40 -22L-26 -24L-24 -10L-38 -8Z', 'rgba(255,255,255,0.75)', 'rgba(180,220,235,0.9)', 1.5);
    c.restore();
    sekil(c, gov, null, '#7FA9BA', 3);
    // ağız ve gaga
    el(c, -7, -64, 44, 7, -0.06); c.lineWidth = 4; c.strokeStyle = '#7FA9BA'; c.stroke(); c.lineWidth = 2; c.strokeStyle = '#F4FCFF'; c.stroke();
    // kenarda limon
    c.save(); c.translate(28, -66); c.rotate(0.3);
    sekil(c, 'M-18 0A18 18 0 0 0 18 0Z', '#E9B92A'); sekil(c, 'M-15 0A15 15 0 0 0 15 0Z', '#FFE45C');
    c.strokeStyle = '#FFF6D2'; c.lineWidth = 1.5;
    for (i = 1; i < 4; i++) { c.beginPath(); c.moveTo(0, 0); c.lineTo(cos(i * PI / 4) * 14, sin(i * PI / 4) * 14); c.stroke(); }
    c.restore();
    // nane yaprağı
    sekil(c, 'M-20 -70Q-36 -92 -12 -94Q-6 -80 -20 -70Z', lin(c, -94, -70, '#A6DB8C', '#6FAE5E', '#3F7A3A'), '#3F7A3A', 1.5);
    // parlaklık
    cizgi(c, 'M-48 -4Q-50 30 -40 54', 'rgba(255,255,255,0.75)', 6);
  });

  /* ---------- 7. yuzmesimidi (şişme yüzme simidi) ---------- */
  kaydet('yuzmesimidi', function (c, t) {
    golge(c, 0, 80, 90, 12);
    c.save(); c.translate(0, 8);
    var rx = 62, ry = 40, k = 46;
    // halka gövdesi renkli dilimler
    var renk = ['#FF7A6B', '#FFF6E0', '#3FC1C0', '#FFF6E0', '#FFC94F', '#FFF6E0'];
    var n = 12;
    for (var i = 0; i < n; i++) {
      var a0 = i * TAU / n, a1 = (i + 1) * TAU / n + 0.02;
      c.beginPath(); c.ellipse(0, 0, rx, ry, 0, a0, a1);
      c.lineWidth = k; c.lineCap = 'butt'; c.strokeStyle = renk[i % renk.length]; c.stroke();
    }
    c.lineCap = 'round';
    // gölgelendirme
    var halka = new Path2D(); halka.ellipse(0, 0, rx + k / 2, ry + k / 2, 0, 0, TAU); halka.ellipse(0, 0, rx - k / 2, ry - k / 2, 0, 0, TAU);
    c.save(); c.clip(halka, 'evenodd');
    c.beginPath(); c.ellipse(0, 14, rx, ry, 0, 0, TAU); c.lineWidth = 22; c.strokeStyle = 'rgba(120,50,60,0.18)'; c.stroke();
    c.beginPath(); c.ellipse(0, -12, rx, ry, 0, PI * 1.05, PI * 1.95); c.lineWidth = 9; c.strokeStyle = 'rgba(255,255,255,0.55)'; c.stroke();
    c.restore();
    c.lineWidth = 2.5; c.strokeStyle = '#B8505A'; c.stroke(halka);
    // supap
    nokta(c, 58, -38, 8, 6, '#E04E5A', 0.4); nokta(c, 58, -40, 5, 3.5, '#FF9AA0', 0.4);
    // su damlası parıltı
    pirilti(c, -62, -40, 9, 0.45 + 0.35 * sin(t * 1.2));
    c.restore();
  });

  /* ---------- 8. cicektaci ---------- */
  kaydet('cicektaci', function (c) {
    golge(c, 0, 82, 82, 10);
    var cx = 0, cy = 6, rx = 74, ry = 34, i;
    // kurdeleler (önde aşağı sarkar)
    cubuk(c, 'M-6 40Q-20 60 -12 88', '#C24E72', '#FF8FB0', 10);
    cubuk(c, 'M6 40Q22 62 18 86', '#2E8C8A', '#5CCBC4', 10);
    var cicek = [];
    for (i = 0; i < 11; i++) { var a = i * TAU / 11 + 0.15; cicek.push({ a: a, x: cx + cos(a) * rx, y: cy + sin(a) * ry, s: sin(a) }); }
    cicek.sort(function (p, q) { return p.y - q.y; });
    var renk = [['#FFC2D0', '#FF8FA3', '#D9627E'], ['#FFFFFF', '#FFF2E4', '#E2C9B0'], ['#FFF0A0', '#FFD166', '#E0A23C'], ['#E8D2F2', '#C9A0DC', '#9A6CB2'], ['#FFD0B0', '#FF9E6D', '#D96E40']];
    // arka sarmaşık
    c.beginPath(); c.ellipse(cx, cy, rx, ry, 0, PI, TAU); cubukYol(c, '#3F7A3A', '#7FBF6A', 8);
    function cizCicek(f, idx) {
      var r = 14 + 6 * (f.s + 1) / 2, rr = renk[idx % renk.length];
      // yapraklar
      c.save(); c.translate(f.x, f.y);
      sekil(c, 'M0 0Q14 -12 26 -2Q14 8 0 0Z', '#5E9F4E', '#3F7A3A', 1.2);
      c.rotate(PI);
      sekil(c, 'M0 0Q14 -12 24 -2Q14 8 0 0Z', '#6FAE5E', '#3F7A3A', 1.2);
      c.restore();
      c.save(); c.translate(f.x, f.y); c.rotate(f.a);
      for (var j = 0; j < 5; j++) {
        c.save(); c.rotate(j * TAU / 5);
        el(c, 0, -r * 0.55, r * 0.42, r * 0.6); c.fillStyle = rad(c, 0, -r * 0.55, r * 0.6, rr[0], rr[1], rr[2]); c.fill();
        c.lineWidth = 1.2; c.strokeStyle = rr[2]; c.stroke();
        c.restore();
      }
      nokta(c, 0, 0, r * 0.34, r * 0.34, '#E0A23C'); nokta(c, -r * 0.08, -r * 0.1, r * 0.2, r * 0.2, '#FFE38A');
      c.restore();
    }
    for (i = 0; i < cicek.length; i++) if (cicek[i].s < 0) cizCicek(cicek[i], i);
    // ön sarmaşık
    c.beginPath(); c.ellipse(cx, cy, rx, ry, 0, 0, PI); cubukYol(c, '#3F7A3A', '#7FBF6A', 9);
    for (i = 0; i < cicek.length; i++) if (cicek[i].s >= 0) cizCicek(cicek[i], i);
    // fiyonk
    sekil(c, 'M0 40Q-22 26 -26 40Q-22 54 0 40Q22 26 26 40Q22 54 0 40Z', lin(c, 28, 54, '#FFC2D0', '#FF8FB0', '#C24E72'), '#A8405E', 2);
    nokta(c, 0, 40, 6, 6, '#C24E72');
  });
  function cubukYol(c, koyu, acik, k) { c.lineWidth = k; c.strokeStyle = koyu; c.stroke(); c.lineWidth = k * 0.55; c.strokeStyle = acik; c.stroke(); }

  /* ---------- 9. harita (rulo hazine haritası) ---------- */
  kaydet('harita', function (c, t) {
    golge(c, 0, 80, 92, 10);
    c.save(); c.rotate(-0.08);
    var kag = 'M-64 -50Q0 -44 64 -52L64 54Q0 60 -64 52Z';
    sekil(c, kag, lin(c, -52, 58, '#FFF3D6', '#F3D9A2', '#D6AA66'), '#A8763A', 2.5);
    c.save(); c.clip(P(kag));
    // deniz dalgaları
    cizgi(c, 'M-50 -32q6 -5 12 0t12 0', 'rgba(70,140,170,0.55)', 3);
    cizgi(c, 'M20 34q6 -5 12 0t12 0', 'rgba(70,140,170,0.55)', 3);
    // ada
    sekil(c, 'M-44 18C-56 -4 -34 -30 -6 -28C24 -34 52 -18 46 6C42 30 6 38 -16 36C-32 34 -40 28 -44 18Z', '#F6DFA4', '#C9944C', 2);
    sekil(c, 'M-36 14C-44 -2 -28 -20 -6 -20C18 -24 40 -12 36 4C32 22 4 28 -14 26C-26 24 -32 20 -36 14Z', lin(c, -24, 28, '#BFE3A0', '#8DC27A', '#5E9A50'));
    // dağ ve palmiye
    sekil(c, 'M-28 6L-16 -14L-4 6Z', '#7E9A6A'); sekil(c, 'M-16 -14L-12 -7L-20 -7Z', '#FFFBF2');
    cubuk(c, 'M10 10Q12 0 8 -10', '#7E4E2A', '#B9824E', 4);
    sekil(c, 'M8 -10Q-4 -18 -10 -10Q0 -14 8 -10Q4 -22 14 -20Q10 -14 8 -10Q20 -16 24 -8Q14 -12 8 -10Z', '#4F8A44');
    c.restore();
    // noktalı yol
    c.setLineDash([0.1, 9]); cizgi(c, 'M-46 40Q-30 8 -4 18Q20 28 28 -6', '#8A4A22', 5); c.setLineDash([]);
    // çarpı
    cubuk(c, 'M22 -22L40 -4M40 -22L22 -4', '#9E2E2A', '#E0493F', 8);
    // rulolar
    var rulo = function (x) {
      sekil(c, 'M' + (x - 10) + ' -60Q' + x + ' -64 ' + (x + 10) + ' -60L' + (x + 10) + ' 62Q' + x + ' 66 ' + (x - 10) + ' 62Z',
        linX(c, x - 10, x + 10, '#F8E2B0', '#E3BE7C', '#B98A48'), '#9A6A32', 2.5);
      nokta(c, x, -60, 10, 4, '#C99A58'); nokta(c, x, -60, 5, 2, '#8A5A2A');
      cizgi(c, 'M' + (x - 4) + ' -54L' + (x - 4) + ' 56', 'rgba(255,248,225,0.6)', 3);
    };
    rulo(-68); rulo(68);
    // ip
    cubuk(c, 'M-68 14Q-80 24 -74 40', '#8A3A2A', '#D9674A', 4);
    c.restore();
    pirilti(c, 31, -13, 10, 0.4 + 0.3 * sin(t * 1.4));
  });

  /* ---------- 10. hazine (kapalı sandık) ---------- */
  kaydet('hazine', function (c, t) {
    golge(c, 0, 80, 90, 11);
    var odun = function (y0, y1) { return lin(c, y0, y1, '#D99A5C', '#A8632F', '#6E3B1E'); };
    var kutu = 'M-72 -6L72 -6L70 66Q0 72 -70 66Z';
    var kapak = 'M-74 -6L-74 -30C-74 -76 74 -76 74 -30L74 -6Z';
    sekil(c, kutu, odun(-6, 70), '#5A2E14', 3);
    c.save(); c.clip(P(kutu)); cizgi(c, 'M-80 20L80 20M-80 44L80 44', 'rgba(90,46,20,0.4)', 3); c.restore();
    sekil(c, kapak, odun(-72, -6), '#5A2E14', 3);
    c.save(); c.clip(P(kapak)); cizgi(c, 'M-80 -30L80 -30M-80 -52Q0 -62 80 -52', 'rgba(90,46,20,0.35)', 3);
    cizgi(c, 'M-60 -50Q-30 -66 0 -66', 'rgba(255,220,170,0.45)', 6); c.restore();
    // altın bantlar
    var bant = function (x) {
      sekil(c, 'M' + (x - 8) + ' -64L' + (x + 8) + ' -64L' + (x + 8) + ' 68L' + (x - 8) + ' 68Z', linX(c, x - 8, x + 8, ALTIN[0], ALTIN[1], ALTIN[2]), ALTINK, 1.5);
      nokta(c, x, -40, 3, 3, '#FFFBE0'); nokta(c, x, 20, 3, 3, '#FFFBE0'); nokta(c, x, 50, 3, 3, '#FFFBE0');
    };
    c.save(); c.clip(new Path2D(kutu)); bant(-50); bant(50); c.restore();
    c.save(); c.clip(new Path2D(kapak)); bant(-50); bant(50); c.restore();
    sekil(c, 'M-76 -10L76 -10L76 -2L-76 -2Z', altin(c, -10, -2), ALTINK, 1.5);
    // kilit
    sekil(c, 'M-14 -16L14 -16L14 8Q0 22 -14 8Z', altin(c, -16, 18), ALTINK, 2);
    nokta(c, 0, -4, 4.5, 4.5, '#4A2A12'); sekil(c, 'M-3 -2L3 -2L4 9L-4 9Z', '#4A2A12');
    // aradan sızan ışık
    isik(c, 0, -8, 70, 10, 0.35 + 0.12 * sin(t * 1.6));
    pirilti(c, -30, -16, 9, 0.5 + 0.4 * sin(t * 1.3));
    pirilti(c, 34, -18, 7, 0.5 + 0.4 * sin(t * 1.3 + 2));
  });

  /* ---------- 11. pamukseker ---------- */
  kaydet('pamukseker', function (c) {
    golge(c, 0, 84, 50, 8);
    // çubuk/külah
    var kul = 'M-10 12L10 12L4 90Q0 94 -4 90Z';
    sekil(c, kul, linX(c, -10, 10, '#FFFFFF', '#FFF3DC', '#D9C5A0'), '#B8A07A', 1.5);
    c.save(); c.clip(P(kul)); cizgi(c, 'M-14 30L14 20M-14 54L14 44M-14 78L14 68', '#FF9DBE', 5); c.restore();
    var top = [[0, -16, 34], [-40, -22, 30], [40, -24, 30], [-26, -54, 30], [26, -56, 30], [0, -72, 28], [-48, -48, 22], [48, -50, 22], [-20, -6, 26], [22, -8, 26], [0, -40, 34]];
    var i, b;
    for (i = 0; i < top.length; i++) { b = top[i]; nokta(c, b[0], b[1] + 2, b[2] + 3, b[2] + 3, '#D9779E'); }
    for (i = 0; i < top.length; i++) { b = top[i]; nokta(c, b[0], b[1], b[2], b[2], rad(c, b[0], b[1], b[2], '#FFEAF2', '#FFB8D2', '#F08DB6')); }
    nokta(c, -22, -60, 10, 7, 'rgba(255,255,255,0.6)', -0.5);
    nokta(c, 18, -30, 7, 5, 'rgba(255,255,255,0.45)', -0.5);
  });

  /* ---------- 12. balonlar ---------- */
  kaydet('balonlar', function (c, t) {
    golge(c, 0, 82, 40, 7);
    var bal = [[-40, -36, 30, ['#FFB0A0', '#F2685A', '#B8403A']], [36, -42, 30, ['#9EE6E0', '#3FB7B0', '#1D7C83']],
               [-2, -64, 31, ['#FFF0A0', '#FFCB45', '#D49420']], [4, -14, 28, ['#E6CCF2', '#B88AD0', '#7E56A0']]];
    var dugum = { x: 0, y: 58 }, i, b, x, y;
    // ipler
    for (i = 0; i < bal.length; i++) {
      b = bal[i]; x = b[0] + 3 * sin(t * 1.1 + i * 1.7); y = b[1];
      c.beginPath(); c.moveTo(x, y + b[2] + 6); c.quadraticCurveTo((x + dugum.x) / 2 + 8, (y + b[2] + dugum.y) / 2, dugum.x, dugum.y);
      c.lineWidth = 2; c.strokeStyle = '#8A6A5A'; c.stroke();
    }
    cizgi(c, 'M0 58Q-4 70 2 80', '#8A6A5A', 2);
    var sira = [2, 0, 1, 3];
    for (var s = 0; s < 4; s++) {
      i = sira[s]; b = bal[i]; x = b[0] + 3 * sin(t * 1.1 + i * 1.7); y = b[1];
      sekil(c, 'M' + x + ' ' + (y + b[2] - 2) + 'l-6 9l12 0z', b[3][2]);
      el(c, x, y, b[2] * 0.86, b[2]); c.fillStyle = rad(c, x, y, b[2], b[3][0], b[3][1], b[3][2]); c.fill();
      c.lineWidth = 2; c.strokeStyle = b[3][2]; c.stroke();
      nokta(c, x - b[2] * 0.36, y - b[2] * 0.42, b[2] * 0.14, b[2] * 0.24, 'rgba(255,255,255,0.75)', 0.5);
    }
    // fiyonk
    sekil(c, 'M0 58Q-14 48 -16 58Q-14 68 0 58Q14 48 16 58Q14 68 0 58Z', lin(c, 48, 68, '#FFC2D0', '#FF8FB0', '#C24E72'), '#A8405E', 1.5);
  });

  /* ---------- 13. biletler (bilet rulosu) ---------- */
  kaydet('biletler', function (c) {
    golge(c, 4, 80, 92, 10);
    var kirmizi = function (y0, y1) { return lin(c, y0, y1, '#FFAA8E', '#E8674E', '#B7413A'); };
    // açılan şerit: biletler
    var bx = -44, i;
    for (i = 0; i < 4; i++) {
      c.save(); c.translate(-14 + i * 34, 34 + i * 6); c.rotate(i * 0.14);
      var b = 'M-17 -24L17 -24L17 -7A7 7 0 0 0 17 7L17 24L-17 24L-17 7A7 7 0 0 0 -17 -7Z';
      sekil(c, b, kirmizi(-24, 24), '#9A3430', 2);
      sekil(c, 'M-10 -17L10 -17L10 17L-10 17Z', null, 'rgba(255,243,220,0.85)', 2.2);
      nokta(c, 0, 0, 5, 5, 'rgba(255,243,220,0.85)');
      if (i < 3) { c.setLineDash([3, 4]); cizgi(c, 'M17 -22L17 22', '#FFF3DC', 2); c.setLineDash([]); }
      c.restore();
    }
    // rulo
    c.save(); c.translate(bx, -12);
    nokta(c, 0, 0, 48, 48, '#9A3430');
    nokta(c, 0, 0, 46, 46, rad(c, 0, 0, 46, '#FFAA8E', '#E8674E', '#B7413A'));
    c.strokeStyle = 'rgba(255,230,210,0.55)'; c.lineWidth = 1.6;
    for (i = 0; i < 4; i++) { c.beginPath(); c.arc(0, 0, 22 + i * 6, 0, TAU); c.stroke(); }
    nokta(c, 0, 0, 18, 18, linX(c, -18, 18, '#E8C590', '#C99A58', '#8A5A2A'));
    nokta(c, 0, 0, 10, 10, '#5A3A22');
    nokta(c, -18, -26, 8, 5, 'rgba(255,255,255,0.35)', -0.6);
    c.restore();
  });

  /* ---------- 14. tahtaat (atlıkarınca atı) ---------- */
  kaydet('tahtaat', function (c, t) {
    golge(c, 4, 82, 70, 9);
    c.save(); c.translate(0, 2 + 2 * sin(t * 1.2));
    // direk
    var dir = 'M6 -94L16 -94L16 78L6 78Z';
    sekil(c, dir, linX(c, 6, 16, ALTIN[0], ALTIN[1], ALTIN[2]), ALTINK, 1.5);
    c.save(); c.clip(P(dir));
    for (var i = 0; i < 18; i++) cizgi(c, 'M0 ' + (-100 + i * 11) + 'L22 ' + (-108 + i * 11), '#E8674E', 3.5);
    c.restore();
    nokta(c, 11, -94, 9, 7, altin(c, -100, -88)); nokta(c, 11, 78, 9, 6, altin(c, 72, 84));
    var krem = function (y0, y1) { return lin(c, y0, y1, '#FFFFFF', '#F3E6CF', '#C9AE8C'); };
    var kenar = '#A88763';
    // arka bacaklar (koyu)
    cubuk(c, 'M-18 16L-34 32L-24 48', kenar, '#D8C4A6', 12);
    cubuk(c, 'M28 16L26 54', kenar, '#D8C4A6', 12);
    // kuyruk
    cubuk(c, 'M50 -8C70 -10 74 14 66 30', '#5A3A5E', '#9C6AA8', 14);
    cizgi(c, 'M54 -6C68 0 68 16 62 26', 'rgba(255,220,240,0.45)', 3);
    // gövde
    var at = 'M-38 6C-44 -10 -44 -28 -44 -40C-52 -36 -62 -36 -68 -42C-74 -48 -70 -56 -62 -62C-54 -70 -46 -80 -34 -80C-24 -80 -18 -66 -14 -50C-10 -36 -4 -28 8 -24C28 -20 44 -22 52 -12C60 -2 56 16 44 20C24 26 -10 26 -24 20C-32 16 -36 12 -38 6Z';
    // ön bacaklar (açık)
    cubuk(c, 'M-28 14L-50 24L-44 42', kenar, '#F3E6CF', 13);
    cubuk(c, 'M40 14L44 54', kenar, '#F3E6CF', 13);
    sekil(c, at, krem(-80, 24), kenar, 2.5);
    // toynaklar
    nokta(c, -44, 44, 7, 5, '#B4741F'); nokta(c, 44, 56, 7, 5, '#B4741F'); nokta(c, -24, 50, 6, 4, '#94601E'); nokta(c, 26, 56, 6, 4, '#94601E');
    // kulak
    sekil(c, 'M-34 -76L-28 -94L-20 -74Z', krem(-94, -74), kenar, 2);
    // yele
    var yele = [[-26, -80, 9], [-18, -70, 9], [-14, -58, 9], [-10, -46, 9], [-4, -36, 8], [4, -30, 7]];
    for (i = 0; i < yele.length; i++) nokta(c, yele[i][0] + 4, yele[i][1], yele[i][2], yele[i][2] * 1.15, rad(c, yele[i][0] + 4, yele[i][1], yele[i][2], '#C99ED2', '#8C5E96', '#5A3A5E'));
    // göz ve burun
    nokta(c, -48, -62, 4.5, 5, '#35221F'); nokta(c, -49.5, -64, 1.6, 1.6, '#FFFFFF');
    cizgi(c, 'M-51 -68L-46 -70', '#35221F', 1.6);
    nokta(c, -66, -46, 2.5, 2, 'rgba(90,60,40,0.6)');
    cizgi(c, 'M-62 -39Q-57 -37 -53 -40', '#8A5A3A', 2);
    // dizgin
    cizgi(c, 'M-60 -52L-40 -50', '#E8674E', 3);
    // eyer ve örtü
    sekil(c, 'M-4 -20L36 -18L34 8L-4 8Z', lin(c, -20, 8, '#FFAA8E', '#E8674E', '#B7413A'), '#9A3430', 2);
    c.fillStyle = '#F2B84B'; for (i = 0; i < 6; i++) { el(c, -1 + i * 7, 10, 2.6, 3); c.fill(); }
    sekil(c, 'M-2 -24C6 -34 28 -32 36 -24L34 -16L0 -16Z', lin(c, -34, -16, '#8EE3DA', '#33B3AA', '#1D7C83'), '#1B6870', 2);
    // direğin önden görünen üst parçası (eyerin üstünde)
    sekil(c, 'M6 -94L16 -94L16 -30L6 -30Z', linX(c, 6, 16, ALTIN[0], ALTIN[1], ALTIN[2]), ALTINK, 1.5);
    c.save(); c.clip(P('M6 -94L16 -94L16 -30L6 -30Z'));
    for (i = 0; i < 7; i++) cizgi(c, 'M0 ' + (-100 + i * 11) + 'L22 ' + (-108 + i * 11), '#E8674E', 3.5);
    c.restore();
    nokta(c, 11, -94, 9, 7, altin(c, -100, -88));
    // parlaklık
    cizgi(c, 'M-36 -6C-34 -20 -36 -32 -38 -44', 'rgba(255,255,255,0.55)', 4);
    c.restore();
  });

  /* ---------- 15. oyuncakayi (ödül ayıcık) ---------- */
  kaydet('oyuncakayi', function (c) {
    golge(c, 0, 82, 70, 10);
    var ten = function (x, y, r) { return rad(c, x, y, r, '#F8CC92', '#D99350', '#9A5A2A'); };
    var k = '#8A4E24';
    // kollar ve bacaklar
    el(c, -46, 18, 14, 24, 0.5); c.fillStyle = ten(-46, 18, 24); c.fill(); c.lineWidth = 2; c.strokeStyle = k; c.stroke();
    el(c, 46, 18, 14, 24, -0.5); c.fillStyle = ten(46, 18, 24); c.fill(); c.stroke();
    // gövde
    nokta(c, 0, 32, 40, 40, ten(0, 32, 40)); el(c, 0, 32, 40, 40); c.lineWidth = 2; c.strokeStyle = k; c.stroke();
    nokta(c, 0, 40, 22, 24, '#FCE4C0');
    el(c, -32, 62, 20, 16); c.fillStyle = ten(-32, 62, 20); c.fill(); c.stroke();
    el(c, 32, 62, 20, 16); c.fillStyle = ten(32, 62, 20); c.fill(); c.stroke();
    nokta(c, -34, 64, 11, 9, '#FCE4C0'); nokta(c, 34, 64, 11, 9, '#FCE4C0');
    // kulaklar
    nokta(c, -32, -66, 15, 15, ten(-32, -66, 15)); nokta(c, 32, -66, 15, 15, ten(32, -66, 15));
    nokta(c, -32, -65, 8, 8, '#FCE4C0'); nokta(c, 32, -65, 8, 8, '#FCE4C0');
    // baş
    el(c, 0, -36, 40, 37); c.fillStyle = ten(0, -36, 40); c.fill(); c.lineWidth = 2; c.strokeStyle = k; c.stroke();
    nokta(c, 0, -22, 19, 14, '#FCE4C0');
    nokta(c, 0, -29, 7.5, 5.5, '#4A2A1A'); nokta(c, -2, -31, 2.4, 1.6, 'rgba(255,255,255,0.7)');
    cizgi(c, 'M0 -24L0 -19M-7 -16Q0 -12 7 -16', '#4A2A1A', 2.2);
    nokta(c, -15, -44, 5, 5.5, '#35221F'); nokta(c, 15, -44, 5, 5.5, '#35221F');
    nokta(c, -16.5, -46, 1.8, 1.8, '#FFFFFF'); nokta(c, 13.5, -46, 1.8, 1.8, '#FFFFFF');
    nokta(c, -26, -26, 7, 4.5, 'rgba(244,118,118,0.45)'); nokta(c, 26, -26, 7, 4.5, 'rgba(244,118,118,0.45)');
    // dikiş
    c.setLineDash([3, 4]); cizgi(c, 'M0 -72L0 -54', 'rgba(110,60,30,0.5)', 1.6); c.setLineDash([]);
    // papyon
    sekil(c, 'M0 0Q-22 -12 -24 0Q-22 12 0 0Q22 -12 24 0Q22 12 0 0Z', lin(c, -12, 12, '#9EE6E0', '#3FB7B0', '#1D7C83'), '#1B6870', 2);
    nokta(c, 0, 0, 5.5, 5.5, '#1D7C83');
  });

  /* ---------- 16. kukla (Karagöz gölge kuklası) ---------- */
  kaydet('kukla', function (c, t) {
    golge(c, 0, 84, 66, 9);
    // perde ışığı
    isik(c, 2, -8, 76, 92, 0.42 + 0.06 * sin(t * 1.4));
    c.save(); c.translate(4, 4); c.scale(1.08, 1.08); c.rotate(0.04 * sin(t * 1.1));
    // sopa
    cubuk(c, 'M-4 -6L-42 80', '#6E3F1E', '#C98B4E', 7);
    // bacaklar
    cubuk(c, 'M-10 36L-16 68', '#3F6E44', '#6FAE5E', 13);
    cubuk(c, 'M10 36L20 66', '#3F6E44', '#6FAE5E', 13);
    sekil(c, 'M-26 66L-6 64Q6 70 -4 76L-26 76Z', lin(c, 64, 76, '#FF9C80', '#D9573F', '#9A3430'), '#8A2E2A', 1.5);
    sekil(c, 'M10 64L30 62Q44 66 34 74L10 74Z', lin(c, 62, 74, '#FF9C80', '#D9573F', '#9A3430'), '#8A2E2A', 1.5);
    // cüppe
    var gov = 'M-18 -24L18 -24L30 42L-30 42Z';
    sekil(c, gov, lin(c, -24, 42, '#FF9C80', '#D9573F', '#A8382E'), '#8A2E2A', 2.5);
    c.save(); c.clip(P(gov));
    sekil(c, 'M-40 2L40 2L40 12L-40 12Z', '#F2B84B');
    c.fillStyle = 'rgba(255,240,200,0.8)';
    for (var i = 0; i < 6; i++) { el(c, -22 + i * 9, 32, 2.4, 2.4); c.fill(); }
    for (i = 0; i < 4; i++) { el(c, -6 + (i % 2) * 12, -14 + Math.floor(i / 2) * 9, 2.2, 2.2); c.fill(); }
    c.restore();
    // arka kol
    cubuk(c, 'M-12 -16L-24 10', '#8A2E2A', '#C9493A', 10);
    nokta(c, -24, 12, 6, 6, '#F6C99A');
    // ön kol (eklemli)
    cubuk(c, 'M12 -18L26 -2L38 -14', '#8A2E2A', '#E8674E', 10);
    nokta(c, 40, -16, 6.5, 6.5, '#F6C99A');
    nokta(c, 12, -18, 3, 3, '#FFE38A'); nokta(c, 26, -2, 3, 3, '#FFE38A'); nokta(c, -10, 36, 3, 3, '#FFE38A'); nokta(c, 10, 36, 3, 3, '#FFE38A');
    // baş (sağa bakar)
    var bas = 'M-16 -48C-16 -66 0 -74 12 -70C20 -68 24 -60 24 -54C30 -52 34 -48 30 -44C26 -42 24 -42 24 -38C24 -30 14 -24 0 -24C-12 -24 -16 -34 -16 -48Z';
    sekil(c, bas, rad(c, 4, -48, 30, '#FFE2BF', '#F6C99A', '#D8955C'), '#B0703C', 2);
    // sakal
    sekil(c, 'M-12 -38C-4 -36 8 -34 22 -36C22 -26 12 -18 2 -18C-8 -18 -14 -28 -12 -38Z', lin(c, -38, -18, '#5A4040', '#3A2A2A', '#22181A'));
    cizgi(c, 'M8 -38Q16 -34 22 -38', '#9A3430', 2.2);
    // iri göz
    nokta(c, 10, -54, 7.5, 7.5, '#FFFBF2'); nokta(c, 12, -54, 4, 4, '#35221F'); nokta(c, 11, -56, 1.4, 1.4, '#FFFFFF');
    cizgi(c, 'M2 -64Q10 -66 18 -62', '#3A2A2A', 2.5);
    // işlik (uzun başlık, geriye eğik)
    sekil(c, 'M-18 -54C-28 -66 -40 -82 -34 -92C-26 -102 -8 -92 4 -78C10 -72 16 -70 22 -64Z', lin(c, -100, -56, '#8C6A96', '#5A3A5E', '#3B2440'), '#2E1C34', 2);
    cizgi(c, 'M-28 -88Q-20 -90 -12 -84', 'rgba(255,230,255,0.45)', 3);
    sekil(c, 'M-18 -64C-6 -72 10 -74 22 -66L20 -60C8 -66 -6 -64 -16 -56Z', '#F2B84B', ALTINK, 1.5);
    c.restore();
  });

  /* ---------- 17. sihirdegnegi ---------- */
  kaydet('sihirdegnegi', function (c, t) {
    golge(c, 0, 82, 64, 9);
    isik(c, -26, -46, 60, 60, 0.45 + 0.1 * sin(t * 1.6));
    c.save(); c.translate(-8, 0); c.rotate(-0.55);
    // değnek
    sekil(c, 'M-7 -30L7 -30L7 88Q0 94 -7 88Z', linX(c, -7, 7, '#6A7AAE', '#2E3A5C', '#1A2238'), '#141A2C', 2);
    sekil(c, 'M-7 70L7 70L7 88Q0 94 -7 88Z', linX(c, -7, 7, '#FFFFFF', '#F3EADA', '#C9BDA8'));
    sekil(c, 'M-8 -30L8 -30L8 -22L-8 -22Z', altin(c, -30, -22), ALTINK, 1);
    // kurdele
    sekil(c, 'M0 -26Q-22 -38 -24 -24Q-22 -12 0 -26Q22 -38 24 -24Q22 -12 0 -26Z', lin(c, -36, -12, '#FFC2D0', '#FF8FB0', '#C24E72'), '#A8405E', 1.5);
    cubuk(c, 'M-2 -24Q-12 -8 -4 6', '#A8405E', '#FF8FB0', 5);
    cubuk(c, 'M2 -24Q14 -6 8 8', '#A8405E', '#FF8FB0', 5);
    // yıldız
    var y = yildizYol(0, -62, 38, 17, 5);
    sekil(c, y, lin(c, -100, -28, '#FFFEC8', '#FFD45A', '#F29A2E'), '#B4641F', 4);
    c.save(); c.translate(0, -60);
    for (var i = 0; i < 5; i++) { c.save(); c.rotate(TAU * i / 5); sekil(c, 'M0 -38L11 -14L0 0Z', 'rgba(224,113,28,0.32)'); sekil(c, 'M0 -38L-11 -14L0 0Z', 'rgba(255,255,214,0.45)'); c.restore(); }
    c.restore();
    nokta(c, 0, -60, 7, 7, '#FFFAD2');
    c.restore();
    // parıltılar (yavaş)
    var p = [[34, -70, 10], [-70, -30, 8], [18, -24, 7], [-40, -92, 7]];
    for (i = 0; i < p.length; i++) pirilti(c, p[i][0], p[i][1], p[i][2], 0.45 + 0.45 * sin(t * 1.2 + i * 1.6));
  });

  /* ---------- 18. trompet ---------- */
  kaydet('trompet', function (c) {
    golge(c, 0, 80, 90, 10);
    c.save(); c.translate(0, 8); c.rotate(-0.14);
    var pr = function (y0, y1) { return altin(c, y0, y1); };
    // alt halka boru
    cubuk(c, 'M-50 -2Q-68 -2 -68 16Q-68 34 -50 34L18 34Q34 34 34 18Q34 6 22 4', ALTINK, '#F5C860', 11);
    // ağızlık borusu
    cubuk(c, 'M-80 14L-30 14', ALTINK, '#F5C860', 9);
    sekil(c, 'M-96 6Q-88 14 -96 22L-82 17L-82 11Z', pr(6, 22), ALTINK, 1.5);
    // üst boru
    cubuk(c, 'M-52 -4L40 -4', ALTINK, '#FFD872', 11);
    // kalak (bell)
    var kalak = 'M30 -10C58 -10 72 -18 88 -42L92 34C74 12 58 4 30 4Z';
    sekil(c, kalak, pr(-42, 34), ALTINK, 2);
    el(c, 90, -4, 9, 38); c.fillStyle = lin(c, -42, 34, '#FFE89A', '#E0A23C', '#A86A1E'); c.fill(); c.lineWidth = 2.5; c.strokeStyle = ALTINK; c.stroke();
    nokta(c, 92, -4, 5, 30, lin(c, -34, 26, '#B07624', '#8A5418', '#5E3A10'));
    // pistonlar
    for (var i = 0; i < 3; i++) {
      var x = -26 + i * 18;
      sekil(c, 'M' + (x - 7) + ' -20L' + (x + 7) + ' -20L' + (x + 7) + ' 40L' + (x - 7) + ' 40Z', linX(c, x - 7, x + 7, ALTIN[0], ALTIN[1], ALTIN[2]), ALTINK, 1.5);
      cubuk(c, 'M' + x + ' -20L' + x + ' -30', ALTINK, '#F5C860', 5);
      nokta(c, x, -32, 8, 4.5, '#C9BDA8'); nokta(c, x, -33, 7, 3.5, '#FFF6E0');
      nokta(c, x, 40, 8, 3.5, '#B4741F');
    }
    cizgi(c, 'M-50 -7L30 -7', 'rgba(255,255,240,0.7)', 3);
    cizgi(c, 'M44 -12C62 -14 72 -20 82 -32', 'rgba(255,255,240,0.6)', 3);
    c.restore();
  });

  /* ---------- 19. kupa ---------- */
  kaydet('kupa', function (c, t) {
    golge(c, 0, 82, 72, 10);
    // tahta kaide
    sekil(c, 'M-44 48L44 48L40 76Q0 80 -40 76Z', lin(c, 48, 78, '#B07A4A', '#7A4A2A', '#4E2A14'), '#3E200E', 2);
    sekil(c, 'M-20 56L20 56L20 68L-20 68Z', altin(c, 56, 68), ALTINK, 1.5);
    // ayak
    sekil(c, 'M-32 36L32 36L36 48L-36 48Z', altin(c, 36, 48), ALTINK, 2);
    sekil(c, 'M-8 4L8 4L13 36L-13 36Z', linX(c, -13, 13, ALTIN[0], ALTIN[1], ALTIN[2]), ALTINK, 2);
    nokta(c, 0, 18, 13, 5.5, altin(c, 12, 24)); el(c, 0, 18, 13, 5.5); c.lineWidth = 1.5; c.strokeStyle = ALTINK; c.stroke();
    // kulplar
    cubuk(c, 'M-46 -60C-86 -62 -82 -12 -32 -12', ALTINK, '#FFD872', 10);
    cubuk(c, 'M46 -60C86 -62 82 -12 32 -12', ALTINK, '#FFD872', 10);
    // kase
    var kase = 'M-52 -72L52 -72C52 -22 32 6 0 8C-32 6 -52 -22 -52 -72Z';
    sekil(c, kase, linX(c, -52, 52, '#FFF6C0', '#F2B84B', '#A86A1E'), ALTINK, 2.5);
    nokta(c, 0, -72, 52, 10, ALTINK); nokta(c, 0, -72, 49, 8, lin(c, -80, -64, '#8A5418', '#B4741F', '#E0A23C'));
    // yıldız amblem
    sekil(c, yildizYol(0, -34, 18, 8, 5), lin(c, -52, -16, '#FFFEDA', '#FFE58A', '#F2B84B'), '#B4741F', 2);
    cizgi(c, 'M-38 -60Q-38 -24 -18 -6', 'rgba(255,255,240,0.7)', 6);
    pirilti(c, 34, -56, 11, 0.45 + 0.4 * sin(t * 1.3));
  });

  /* ---------- 20. rozet (dedektif rozeti — final eşyası) ---------- */
  kaydet('rozet', function (c, t) {
    golge(c, 0, 84, 66, 10);
    isik(c, 0, -6, 104, 104, 0.6 + 0.12 * sin(t * 1.6));
    // ışınlar (yavaş döner)
    c.save(); c.translate(0, -6); c.rotate(t * 0.12);
    for (var i = 0; i < 12; i++) { c.save(); c.rotate(i * TAU / 12); sekil(c, 'M-6 -60L6 -60L0 -98Z', 'rgba(255,226,130,0.35)'); c.restore(); }
    c.restore();
    // kurdele kuyrukları
    sekil(c, 'M-30 30L-6 40L-26 94L-34 80L-46 88Z', lin(c, 30, 94, '#FF9C80', '#D9573F', '#9A3430'), '#8A2E2A', 2);
    sekil(c, 'M30 30L6 40L26 94L34 80L46 88Z', lin(c, 30, 94, '#8EA6E0', '#3F5A9E', '#26386A'), '#1E2C54', 2);
    // kalkan
    var kal = 'M0 -88C18 -74 42 -74 62 -80C64 -30 66 22 0 74C-66 22 -64 -30 -62 -80C-42 -74 -18 -74 0 -88Z';
    sekil(c, kal, lin(c, -88, 74, '#FFF6C0', '#F2B84B', '#B4741F'), ALTINK, 3);
    c.save(); c.translate(0, -4); c.scale(0.8, 0.8);
    sekil(c, kal, lin(c, -88, 74, '#5A6EA6', '#2E3A5C', '#1A2238'), '#141A2C', 2);
    c.restore();
    c.save(); c.translate(0, -4); c.scale(0.72, 0.72); cizgi(c, kal, 'rgba(255,226,140,0.75)', 2.5); c.restore();
    // altın yıldız
    var y = yildizYol(0, -8, 36, 15, 5);
    sekil(c, y, lin(c, -44, 28, '#FFFEC8', '#FFD45A', '#F29A2E'), '#B4641F', 3);
    c.save(); c.translate(0, -6);
    for (i = 0; i < 5; i++) { c.save(); c.rotate(TAU * i / 5); sekil(c, 'M0 -38L11 -12L0 0Z', 'rgba(224,113,28,0.32)'); sekil(c, 'M0 -38L-11 -12L0 0Z', 'rgba(255,255,214,0.45)'); c.restore(); }
    c.restore();
    nokta(c, 0, -6, 6, 6, '#FFFAD2');
    // perçinler
    var pc = [[-52, -68], [52, -68], [0, 58]];
    for (i = 0; i < pc.length; i++) { nokta(c, pc[i][0], pc[i][1], 4, 4, '#B4741F'); nokta(c, pc[i][0] - 1, pc[i][1] - 1, 2, 2, '#FFF6C0'); }
    // yavaş kayan parlaklık
    c.save(); c.clip(P(kal));
    var s = ((t * 0.35) % 3) - 1;
    c.globalAlpha *= 0.35; c.translate(s * 120, 0); c.rotate(0.5);
    c.fillStyle = '#FFFFFF'; c.fillRect(-9, -140, 18, 280);
    c.restore();
    cizgi(c, 'M-52 -66C-52 -30 -46 0 -28 24', 'rgba(255,255,240,0.5)', 4);
    pirilti(c, 58, -84, 12, 0.5 + 0.45 * sin(t * 1.1));
    pirilti(c, -66, -40, 9, 0.5 + 0.45 * sin(t * 1.1 + 2.2));
    pirilti(c, 60, 10, 7, 0.5 + 0.45 * sin(t * 1.1 + 4.1));
  });
})(typeof window !== 'undefined' ? window : this);
