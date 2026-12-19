/* SAHNE — Simit Sokağı'nın üç arka planı (fırın, park, meydan), sahne eklentileri (window.SAHNE_EK), genel hava
   ve büyüteçte görünen ipucu resimleri (PLAN50.md §7.9). Resim y −130…1130 aralığını boyar (iPad taşması).
   Her şey kodla çizilir. Duran kısımlar sahne ölçeğinde bir kez ekran dışı tuvallere çizilir; her karede yalnız canlı
   ayrıntılar (bulut, duman, tente, su, saat, ışık, su birikintisi parıltısı, yapraklar, vapur, martılar) çizilir. */
(function (g) {
  'use strict';
  var W = 1600, H = 1000, TAU = Math.PI * 2;
  /* taşma: 16:10'dan daha kare ekranda (iPad) resim üstte ve altta bu kadar devam eder; önbellek tuvalleri y −T…H+T */
  var T = 130, HT = H + 2 * T;
  var GUNES = { x: 330, y: 318 };
  var IPR = { kirmizi: '#E0493F', mavi: '#3F7FD9', sari: '#F4C430', yesil: '#4FA65B' };

  /* ---------- renk yardımcıları ---------- */
  function hx(h) { h = h.charAt(0) === '#' ? h.slice(1) : h; var n = parseInt(h, 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
  function hex(a) { var s = '#'; for (var i = 0; i < 3; i++) { var v = Math.max(0, Math.min(255, Math.round(a[i]))); s += (v < 16 ? '0' : '') + v.toString(16); } return s; }
  function mix(a, b, t) { var A = hx(a), B = hx(b); return hex([A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, A[2] + (B[2] - A[2]) * t]); }
  function lit(h, t) { return mix(h, '#FFF8EA', t); }
  function dk(h, t) { return mix(h, '#3D2A3C', t); }
  function rgba(h, a) { var A = hx(h); return 'rgba(' + A[0] + ',' + A[1] + ',' + A[2] + ',' + a + ')'; }
  function rastgele(seed) {
    var s = seed >>> 0;
    return function () { s = (s + 0x6D2B79F5) >>> 0; var t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }

  /* ---------- çizim yardımcıları ---------- */
  function rr(c, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2); c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r);
    c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
  }
  function vg(c, y0, y1, cols) { var gr = c.createLinearGradient(0, y0, 0, y1); for (var i = 0; i < cols.length; i++) gr.addColorStop(i / (cols.length - 1), cols[i]); return gr; }
  function hg(c, x0, x1, cols) { var gr = c.createLinearGradient(x0, 0, x1, 0); for (var i = 0; i < cols.length; i++) gr.addColorStop(i / (cols.length - 1), cols[i]); return gr; }
  function golge(c, x, y, rx, ry, a) {
    c.save(); c.translate(x, y); c.scale(1, ry / rx);
    var gr = c.createRadialGradient(0, 0, 0, 0, 0, rx);
    gr.addColorStop(0, 'rgba(78,48,62,' + a + ')'); gr.addColorStop(0.55, 'rgba(78,48,62,' + (a * 0.55) + ')'); gr.addColorStop(1, 'rgba(78,48,62,0)');
    c.fillStyle = gr; c.beginPath(); c.arc(0, 0, rx, 0, TAU); c.fill(); c.restore();
  }
  /* güneş sol üstte: uzun, yumuşak gölge sağa-aşağı düşer */
  function uzunGolge(c, x, y, w, boy, a) {
    c.save(); c.beginPath();
    c.moveTo(x - w / 2, y); c.lineTo(x + w / 2, y); c.lineTo(x + w / 2 + boy, y + boy * 0.16); c.lineTo(x - w / 2 + boy * 0.96, y + boy * 0.2); c.closePath();
    var gr = c.createLinearGradient(x, y, x + boy, y + boy * 0.18);
    gr.addColorStop(0, 'rgba(78,48,62,' + a + ')'); gr.addColorStop(1, 'rgba(78,48,62,0)');
    c.fillStyle = gr; c.fill(); c.restore();
  }
  /* hacimli, yuvarlak köşeli kutu: soldan ışık, sağ ve alt hafif gölge */
  function kutu(c, x, y, w, h, r, col, o) {
    o = o || {};
    c.save(); rr(c, x, y, w, h, r);
    c.fillStyle = vg(c, y, y + h, [lit(col, o.ust == null ? 0.16 : o.ust), col, dk(col, o.alt == null ? 0.1 : o.alt)]); c.fill();
    c.clip();
    c.fillStyle = hg(c, x, x + w, ['rgba(255,250,235,' + (o.isik == null ? 0.2 : o.isik) + ')', 'rgba(255,250,235,0)', 'rgba(60,35,55,0)', 'rgba(60,35,55,' + (o.koyu == null ? 0.13 : o.koyu) + ')']);
    c.fillRect(x, y, w, h);
    if (!o.icsiz) { c.fillStyle = vg(c, y + h - Math.min(18, h * 0.3), y + h, ['rgba(60,35,55,0)', 'rgba(60,35,55,0.14)']); c.fillRect(x, y + h - 18, w, 18); }
    c.restore();
  }
  function kure(c, x, y, r, col, k) {
    k = k == null ? 1 : k;
    var gr = c.createRadialGradient(x - r * 0.38, y - r * 0.42, r * 0.05, x, y, r);
    gr.addColorStop(0, lit(col, 0.32 * k)); gr.addColorStop(0.55, col); gr.addColorStop(1, dk(col, 0.2 * k));
    c.fillStyle = gr; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
  }
  function elips(c, x, y, rx, ry) { c.beginPath(); c.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), 0, 0, TAU); }
  /* ipucu nesnesi: ayrı tuvale çizilir, sonra ince koyu kontur + yumuşak hale ile basılır (durağan katmanda bir kez).
     Böylece parıltı üstüne düştüğünde çocuk NEYİN parladığını görür. acik: koyu nesneye sıcak, açık hale. */
  var OLC = 1;
  function kontur(c, kx, ky, kw, kh, fn, acik) {
    var s = OLC, cv = document.createElement('canvas');
    cv.width = Math.max(1, Math.ceil(kw * s)); cv.height = Math.max(1, Math.ceil(kh * s));
    var k = cv.getContext('2d'); k.setTransform(s, 0, 0, s, -kx * s, -ky * s); fn(k);
    var uzak = 6000;
    function sadeceGolge(col, blur) {
      c.save(); c.shadowColor = col; c.shadowBlur = blur * s; c.shadowOffsetX = uzak * s;
      c.drawImage(cv, kx - uzak, ky, kw, kh); c.restore();
    }
    if (acik) { sadeceGolge('rgba(255,236,200,0.75)', 14); sadeceGolge('rgba(255,244,222,0.8)', 2.5); }
    else { sadeceGolge('rgba(255,240,214,0.45)', 16); sadeceGolge('rgba(70,40,58,0.55)', 2.2); }
    c.drawImage(cv, kx, ky, kw, kh);
    cv.width = cv.height = 1;
  }

  /* ---------- gökyüzü, bulut, uzak kıyı ---------- */
  function gok(c) {
    c.fillStyle = vg(c, 0, 760, ['#E4C8C8', '#F1D0BE', '#F9D9B2', '#FCE6C2']); c.fillRect(0, 0, W, H);
    /* taşma: gökyüzü yukarıda aynı eğimle (biraz daha leylak) sürer; altta son renk */
    c.fillStyle = vg(c, -T, 0, ['#DDC4CD', '#E4C8C8']); c.fillRect(0, -T, W, T + 0.5);
    c.fillStyle = '#FCE6C2'; c.fillRect(0, H - 0.5, W, T + 0.5);
    var gr = c.createRadialGradient(GUNES.x, GUNES.y, 0, GUNES.x, GUNES.y, 700);
    gr.addColorStop(0, 'rgba(255,240,200,0.95)'); gr.addColorStop(0.12, 'rgba(255,226,178,0.55)'); gr.addColorStop(0.45, 'rgba(250,210,170,0.18)'); gr.addColorStop(1, 'rgba(250,210,170,0)');
    c.fillStyle = gr; c.fillRect(0, -T, W, HT);
    c.fillStyle = 'rgba(255,248,230,0.96)'; c.beginPath(); c.arc(GUNES.x, GUNES.y, 40, 0, TAU); c.fill();
    c.save(); c.globalCompositeOperation = 'lighter';
    for (var n = 0; n < 6; n++) {
      var a0 = -0.05 + n * 0.24, a1 = a0 + 0.12;
      var gr2 = c.createRadialGradient(GUNES.x, GUNES.y, 0, GUNES.x, GUNES.y, 1200);
      gr2.addColorStop(0, 'rgba(255,225,170,0)'); gr2.addColorStop(0.25, 'rgba(255,225,170,0.035)'); gr2.addColorStop(1, 'rgba(255,225,170,0)');
      c.fillStyle = gr2; c.beginPath(); c.moveTo(GUNES.x, GUNES.y); c.arc(GUNES.x, GUNES.y, 1200, a0, a1); c.closePath(); c.fill();
    }
    c.restore();
    /* ince, uzun tül bulutlar */
    var R = rastgele(7);
    for (var i = 0; i < 7; i++) {
      var y = 60 + R() * 220, x = R() * W, w = 160 + R() * 260;
      c.fillStyle = 'rgba(255,240,228,' + (0.18 + R() * 0.16) + ')'; elips(c, x, y, w, 5 + R() * 5); c.fill();
    }
    /* taşan gökte birkaç tül bulut daha (ayrı tohum: çekirdek resim değişmez) */
    var R2 = rastgele(13);
    for (i = 0; i < 5; i++) {
      var y2 = -112 + R2() * 92, x2 = R2() * W, w2 = 180 + R2() * 280;
      c.fillStyle = 'rgba(255,240,228,' + (0.16 + R2() * 0.14) + ')'; elips(c, x2, y2, w2, 5 + R2() * 5); c.fill();
    }
  }
  function bulut(c, x, y, s, a) {
    var P = [[-62, 6, 30], [-28, -16, 42], [18, -26, 48], [60, -6, 36], [92, 10, 24], [10, 10, 40], [-40, 14, 30]];
    c.save(); c.globalAlpha = a;
    c.fillStyle = '#EFCFCB';
    for (var i = 0; i < P.length; i++) { c.beginPath(); c.arc(x + P[i][0] * s, y + P[i][1] * s + 7 * s, P[i][2] * s, 0, TAU); c.fill(); }
    c.fillStyle = vg(c, y - 74 * s, y + 40 * s, ['#FFFBF3', '#FFF3E6', '#F9E0D6']);
    for (i = 0; i < P.length; i++) { c.beginPath(); c.arc(x + P[i][0] * s, y + P[i][1] * s, P[i][2] * s * 0.96, 0, TAU); c.fill(); }
    c.restore();
  }
  function bulutlar(c, t, liste) {
    for (var i = 0; i < liste.length; i++) {
      var b = liste[i], span = W + 520;
      var x = ((b[0] + t * b[3]) % span + span) % span - 260;
      bulut(c, x, b[1], b[2], 0.92);
    }
  }
  function kubbe(c, cx, cy, r) { c.beginPath(); c.ellipse(cx, cy, r, r * 0.92, 0, Math.PI, 0); c.closePath(); c.fill(); }
  function cami(c, x, y, s, col) {
    c.fillStyle = col;
    c.fillRect(x - 74 * s, y - 30 * s, 148 * s, 30 * s);
    kubbe(c, x - 50 * s, y - 30 * s, 22 * s); kubbe(c, x + 50 * s, y - 30 * s, 22 * s);
    c.fillRect(x - 34 * s, y - 50 * s, 68 * s, 22 * s);
    kubbe(c, x - 30 * s, y - 50 * s, 14 * s); kubbe(c, x + 30 * s, y - 50 * s, 14 * s);
    kubbe(c, x, y - 50 * s, 40 * s);
    c.fillRect(x - 1.6 * s, y - 104 * s, 3.2 * s, 16 * s);
    for (var d = -1; d <= 1; d += 2) {
      var mx = x + d * 96 * s;
      c.fillRect(mx - 5 * s, y - 150 * s, 10 * s, 150 * s);
      c.fillRect(mx - 8.5 * s, y - 108 * s, 17 * s, 5 * s);
      c.fillRect(mx - 7.5 * s, y - 136 * s, 15 * s, 4 * s);
      c.beginPath(); c.moveTo(mx - 6 * s, y - 150 * s); c.lineTo(mx, y - 192 * s); c.lineTo(mx + 6 * s, y - 150 * s); c.fill();
    }
  }
  function kule(c, x, y, s, col) {
    c.fillStyle = col;
    c.fillRect(x - 17 * s, y - 118 * s, 34 * s, 118 * s);
    c.fillRect(x - 21 * s, y - 128 * s, 42 * s, 12 * s);
    c.beginPath(); c.moveTo(x - 20 * s, y - 128 * s); c.quadraticCurveTo(x - 6 * s, y - 150 * s, x, y - 182 * s); c.quadraticCurveTo(x + 6 * s, y - 150 * s, x + 20 * s, y - 128 * s); c.fill();
    c.fillStyle = 'rgba(255,240,220,0.25)';
    for (var i = -1; i <= 1; i++) c.fillRect(x + i * 10 * s - 2 * s, y - 122 * s, 4 * s, 6 * s);
  }
  /* uzak kıyı: tepeler, minareli siluetler, deniz (y0 = denizin üst çizgisi) */
  function uzakKiyi(c, y0, derin, siluet) {
    var R = rastgele(31);
    c.fillStyle = vg(c, y0 - 110, y0, ['#D6BFC6', '#CBB4BE']);
    c.beginPath(); c.moveTo(0, y0);
    for (var x = 0; x <= W; x += 20) c.lineTo(x, y0 - 34 - 22 * Math.sin(x * 0.0042 + 1.2) - 12 * Math.sin(x * 0.013 + 0.4));
    c.lineTo(W, y0); c.closePath(); c.fill();
    var col = '#BEA5B6';
    for (x = 0; x < W; x += 14 + R() * 18) {
      var hb = y0 - 22 - 22 * Math.sin(x * 0.0042 + 1.2) * 0.6 - R() * 18;
      c.fillStyle = mix(col, '#D3BFCC', 0.2 + R() * 0.4); c.fillRect(x, hb, 10 + R() * 14, y0 - hb);
    }
    for (var i = 0; i < siluet.length; i++) {
      var s = siluet[i];
      if (s.tip === 'cami') cami(c, s.x, y0 - 6, s.s, '#B39AAD'); else kule(c, s.x, y0 - 6, s.s, '#B39AAD');
    }
    /* deniz */
    c.fillStyle = vg(c, y0, y0 + derin, ['#BAB3C6', '#CBBFC8', '#DFCDC6']); c.fillRect(0, y0, W, derin);
    c.fillStyle = 'rgba(255,240,215,0.5)';
    for (i = 0; i < 28; i++) { var gy = y0 + 4 + R() * (derin - 8), gx = GUNES.x - 160 + R() * 320 + (gy - y0) * 0.5, gw = 16 + R() * 40; c.fillRect(gx, gy, gw, 2); }
    c.fillStyle = 'rgba(255,248,236,0.35)'; c.fillRect(0, y0, W, 2);
  }
  function vapur(c, x, y, s) {
    c.save(); c.translate(x, y); c.scale(s, s);
    c.fillStyle = 'rgba(120,96,120,0.18)'; elips(c, 0, 3, 46, 4); c.fill();
    c.fillStyle = '#5C5675'; c.beginPath(); c.moveTo(-42, -8); c.lineTo(44, -8); c.quadraticCurveTo(40, 2, 34, 2); c.lineTo(-36, 2); c.quadraticCurveTo(-42, 0, -42, -8); c.fill();
    c.fillStyle = '#F6ECDF'; c.fillRect(-40, -14, 82, 7);
    c.fillStyle = '#FBF3E8'; rr(c, -28, -24, 56, 11, 3); c.fill();
    c.fillStyle = 'rgba(120,110,140,0.5)'; for (var i = -24; i < 26; i += 8) c.fillRect(i, -21, 4, 4);
    c.fillStyle = '#4E4866'; c.fillRect(-4, -36, 9, 13); c.fillStyle = '#E8C27A'; c.fillRect(-4, -33, 9, 3);
    c.restore();
  }
  function marti(c, x, y, s, t) {
    var k = Math.sin(t) * 4 * s;
    c.save(); c.strokeStyle = 'rgba(120,98,124,0.55)'; c.lineWidth = 2.2 * s; c.lineCap = 'round';
    c.beginPath(); c.moveTo(x - 12 * s, y - 2 * s + k); c.quadraticCurveTo(x - 6 * s, y - 7 * s, x, y); c.quadraticCurveTo(x + 6 * s, y - 7 * s, x + 12 * s, y - 2 * s + k); c.stroke();
    c.restore();
  }
  function martilar(c, t, x0, y0) {
    for (var i = 0; i < 3; i++) {
      var span = W + 300, x = ((x0 + i * 70 + t * (9 + i * 2)) % span) - 150;
      var y = y0 + i * 18 + Math.sin(t * 0.35 + i * 2) * 10;
      marti(c, x, y, 1 - i * 0.15, t * 2.4 + i * 1.7);
    }
  }

  /* ---------- zemin ---------- */
  function kaldirim(c, y0, y1, a, b, tohum, uzat) {
    /* uzat: taşma için y1'in altına aynı sırayla devam eder (y1'e kadarki taşlar bire bir aynı kalır) */
    uzat = uzat || 0;
    c.fillStyle = vg(c, y0, y1, [a, b]); c.fillRect(0, y0, W, y1 - y0);
    if (uzat) { c.fillStyle = b; c.fillRect(0, y1 - 0.5, W, uzat + 0.5); }
    var R = rastgele(tohum || 3), y = y0, sira = 0;
    /* taşlar: boy, en ve renk biraz değişir (kiremit, lila, krem, kahve tonları), altı gölgeli, üstü ışıklı */
    var TON = ['#FFF3DC', '#FFF3DC', '#8F7A70', '#C99478', '#B4A0AA', '#E2C08E'];
    while (y < y1 + uzat) {
      var h = (13 + (y - y0) * 0.075) * (0.9 + R() * 0.2), w = h * 1.7, x = (sira % 2) * w * 0.5 - w * R();
      while (x < W) {
        var ww = w * (0.62 + R() * 0.7), tt = Math.min(1.15, (y - y0) / (y1 - y0));
        var tas = mix(mix(a, b, tt), TON[Math.floor(R() * TON.length)], 0.05 + R() * 0.13);
        rr(c, x + 2, y + 3, ww - 4, h - 3, h * 0.42); c.fillStyle = 'rgba(96,62,56,' + (0.1 + tt * 0.06) + ')'; c.fill();
        rr(c, x + 2, y + 1.5, ww - 4, h - 4, h * 0.42);
        c.fillStyle = tas; c.fill();
        c.fillStyle = 'rgba(255,248,232,' + (0.14 - tt * 0.05 + R() * 0.06) + ')'; rr(c, x + 5, y + 2.5, ww - 12, h * 0.3, h * 0.2); c.fill();
        x += ww;
      }
      y += h; sira++;
    }
    /* derzleri yumuşat */
    c.fillStyle = vg(c, y0, y1, ['rgba(250,232,205,0.22)', 'rgba(250,232,205,0.06)']); c.fillRect(0, y0, W, y1 - y0 + uzat);
  }
  function yaya(c, y0, y1, col, x0, x1) {
    x0 = x0 == null ? 0 : x0; x1 = x1 == null ? W : x1;
    c.fillStyle = vg(c, y0, y1, [lit(col, 0.1), col]); c.fillRect(x0, y0, x1 - x0, y1 - y0);
    c.strokeStyle = rgba(dk(col, 0.25), 0.25); c.lineWidth = 2;
    var sw = 120;
    for (var x = x0 + 40; x < x1; x += sw) { c.beginPath(); c.moveTo(x, y0); c.lineTo(x - 18, y1); c.stroke(); }
    c.beginPath(); c.moveTo(x0, (y0 + y1) / 2); c.lineTo(x1, (y0 + y1) / 2); c.stroke();
    /* bordür */
    c.fillStyle = vg(c, y1, y1 + 16, [lit(col, 0.2), dk(col, 0.18)]); c.fillRect(x0, y1, x1 - x0, 16);
    c.fillStyle = 'rgba(78,48,62,0.16)'; c.fillRect(x0, y1 + 16, x1 - x0, 8);
  }
  /* akşamüstü ışığı (ön katmana bir kez): güneş tarafı altın, uzak taraf hafif gölgede, zemin sıcak, ön kenar biraz koyu.
     Yalnız çizili piksellere (source-atop) uygulanır; gökyüzü etkilenmez. */
  function isikla(c, zeminY) {
    c.save(); c.globalCompositeOperation = 'source-atop';
    var gr = c.createRadialGradient(GUNES.x, GUNES.y, 40, GUNES.x, GUNES.y, 1500);
    gr.addColorStop(0, 'rgba(255,190,110,0.2)'); gr.addColorStop(0.45, 'rgba(255,186,112,0.09)'); gr.addColorStop(1, 'rgba(255,186,112,0)');
    c.fillStyle = gr; c.fillRect(0, -T, W, HT);
    c.fillStyle = hg(c, 700, W, ['rgba(92,52,72,0)', 'rgba(92,52,72,0.08)']); c.fillRect(700, -T, W - 700, zeminY + T);
    c.fillStyle = vg(c, zeminY, H, ['rgba(255,186,120,0.1)', 'rgba(255,176,110,0.08)', 'rgba(104,58,50,0.16)']); c.fillRect(0, zeminY, W, H + T - zeminY);
    c.restore();
  }
  /* saçak/tente altı gölgesi */
  function sacakGolge(c, x, y, w, boy, a) {
    c.fillStyle = vg(c, y, y + boy, ['rgba(74,40,52,' + a + ')', 'rgba(74,40,52,' + (a * 0.35) + ')', 'rgba(74,40,52,0)']); c.fillRect(x, y, w, boy);
  }
  /* su birikintisi (durağan kısmı) */
  function birikinti(c, x, y, rx, ry, camur, yansima) {
    /* ıslak, koyulaşmış kenar; içinde gökyüzü ve (varsa) arkadaki nesnenin yansıması; keskin bir ışık çizgisi */
    golge(c, x + 4, y + 4, rx + 22, ry + 10, 0.14);
    c.fillStyle = camur ? '#9C7A5E' : '#AE977F'; elips(c, x, y, rx + 10, ry + 5.5); c.fill();
    c.fillStyle = camur ? '#7E5F47' : '#8E7868'; elips(c, x, y + 1, rx + 3.5, ry + 2.2); c.fill();
    c.save(); elips(c, x, y, rx, ry); c.clip();
    c.fillStyle = vg(c, y - ry, y + ry, ['#A897B4', '#D8C0C8', '#F8DFC2']); c.fillRect(x - rx, y - ry, rx * 2, ry * 2);
    if (yansima) yansima(c);
    c.fillStyle = vg(c, y - ry, y - ry * 0.2, ['rgba(70,45,60,0.3)', 'rgba(70,45,60,0)']); c.fillRect(x - rx, y - ry, rx * 2, ry);
    c.restore();
    c.strokeStyle = 'rgba(255,250,238,0.75)'; c.lineWidth = 1.6; c.beginPath(); c.ellipse(x, y, rx - 1, ry - 0.6, 0, Math.PI * 0.12, Math.PI * 0.62); c.stroke();
    /* çevrede ıslak taş parıltıları ve iki çakıl */
    var R = rastgele(Math.round(x + y)), i;
    c.fillStyle = 'rgba(255,248,232,0.7)';
    for (i = 0; i < 7; i++) { var a = R() * TAU; elips(c, x + Math.cos(a) * (rx + 16 + R() * 14), y + Math.sin(a) * (ry + 7 + R() * 5), 3 + R() * 4, 1); c.fill(); }
    kure(c, x + rx + 6, y + ry * 0.4, 4.5, '#B4A196', 0.8); kure(c, x - rx - 4, y - ry * 0.2, 3.5, '#A8968C', 0.8);
  }
  function birikintiCanli(c, x, y, rx, ry, t) {
    c.save(); elips(c, x, y, rx, ry); c.clip();
    for (var i = 0; i < 2; i++) {
      var k = (t * 0.18 + i * 0.5) % 1;
      c.strokeStyle = 'rgba(255,250,240,' + (0.45 * (1 - k)) + ')'; c.lineWidth = 2;
      elips(c, x + (i ? rx * 0.28 : -rx * 0.22), y + (i ? 2 : -2), 6 + k * rx * 0.6, 2 + k * ry * 0.6); c.stroke();
    }
    var s = Math.sin(t * 0.9) * rx * 0.15;
    c.fillStyle = 'rgba(255,252,240,' + (0.25 + 0.12 * Math.sin(t * 1.3)) + ')';
    rr(c, x + s - rx * 0.1, y + ry * 0.2, rx * 0.5, 3, 2); c.fill();
    c.restore();
  }

  /* ---------- küçük nesneler ---------- */
  function simit(c, x, y, r, sy) {
    sy = sy || 1;
    c.save(); c.translate(x, y); c.scale(1, sy);
    var gr = c.createRadialGradient(-r * 0.3, -r * 0.35, r * 0.1, 0, 0, r);
    gr.addColorStop(0, '#E9B676'); gr.addColorStop(0.6, '#C98A4E'); gr.addColorStop(1, '#9E6338');
    c.fillStyle = gr; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.arc(0, 0, r * 0.42, 0, TAU, true); c.fill('evenodd');
    c.strokeStyle = 'rgba(120,70,40,0.35)'; c.lineWidth = Math.max(1, r * 0.09);
    for (var i = 0; i < 6; i++) { var a = i / 6 * TAU + 0.3; c.beginPath(); c.arc(0, 0, r * 0.71, a, a + 0.5); c.stroke(); }
    c.fillStyle = '#FFF1D6';
    var R = rastgele(Math.round(x * 7 + y));
    for (i = 0; i < 14; i++) { var aa = R() * TAU, rd = r * (0.5 + R() * 0.45); c.fillRect(Math.cos(aa) * rd, Math.sin(aa) * rd, Math.max(1, r * 0.07), Math.max(1, r * 0.04)); }
    c.restore();
  }
  function somun(c, x, y, rx, ry) {
    golge(c, x + 3, y + ry * 0.8, rx, ry * 0.35, 0.25);
    var gr = c.createRadialGradient(x - rx * 0.3, y - ry * 0.5, 2, x, y, rx);
    gr.addColorStop(0, '#EDC082'); gr.addColorStop(0.6, '#CF9154'); gr.addColorStop(1, '#A66B3C');
    c.fillStyle = gr; c.beginPath(); c.ellipse(x, y, rx, ry, 0, Math.PI, 0); c.quadraticCurveTo(x + rx, y + ry * 0.5, x, y + ry * 0.5); c.quadraticCurveTo(x - rx, y + ry * 0.5, x - rx, y); c.fill();
    c.strokeStyle = 'rgba(255,236,200,0.7)'; c.lineWidth = 2; c.lineCap = 'round';
    for (var i = -1; i <= 1; i++) { c.beginPath(); c.moveTo(x + i * rx * 0.4 - rx * 0.12, y - ry * 0.55); c.lineTo(x + i * rx * 0.4 + rx * 0.12, y - ry * 0.1); c.stroke(); }
  }
  function cicekSaksi(c, x, y, s, cicek) {
    golge(c, x + 10 * s, y + 2, 40 * s, 9 * s, 0.25);
    c.fillStyle = '#7E9A76';
    var R = rastgele(Math.round(x + y));
    for (var i = 0; i < 9; i++) kure(c, x + (R() - 0.5) * 50 * s, y - 52 * s - R() * 26 * s, (10 + R() * 8) * s, i % 2 ? '#86A17E' : '#9AB28E', 0.8);
    for (i = 0; i < 8; i++) kure(c, x + (R() - 0.5) * 46 * s, y - 60 * s - R() * 26 * s, 6.5 * s, cicek || '#D9A5B4', 0.8);
    c.beginPath(); c.moveTo(x - 26 * s, y - 44 * s); c.lineTo(x + 26 * s, y - 44 * s); c.lineTo(x + 20 * s, y); c.lineTo(x - 20 * s, y); c.closePath();
    c.fillStyle = hg(c, x - 26 * s, x + 26 * s, ['#D9987A', '#C27A5E', '#9F5F4A']); c.fill();
    kutu(c, x - 29 * s, y - 50 * s, 58 * s, 10 * s, 4 * s, '#CF8C6E', { icsiz: true });
  }
  function pencere(c, x, y, w, h, o) {
    o = o || {};
    var cer = o.cerceve || '#F5E9D6';
    golge(c, x + w / 2 + 8, y + h + 6, w * 0.6, 8, 0.12);
    kutu(c, x - 8, y - 8, w + 16, h + 16, 8, cer, { icsiz: true });
    c.save(); rr(c, x, y, w, h, o.kemer ? w / 2 : 5); c.clip();
    c.fillStyle = vg(c, y, y + h, o.isikli ? ['#FFE3AE', '#F2BE7A'] : ['#9C8EA8', '#B7A6B5', '#D8C2BC']); c.fillRect(x, y, w, h);
    c.fillStyle = 'rgba(255,255,250,0.22)'; c.beginPath(); c.moveTo(x, y + h * 0.7); c.lineTo(x + w * 0.5, y); c.lineTo(x + w * 0.75, y); c.lineTo(x, y + h); c.fill();
    c.restore();
    c.strokeStyle = cer; c.lineWidth = 5;
    c.beginPath(); c.moveTo(x + w / 2, y + (o.kemer ? w * 0.15 : 0)); c.lineTo(x + w / 2, y + h); c.moveTo(x, y + h * 0.5); c.lineTo(x + w, y + h * 0.5); c.stroke();
    if (o.panjur) {
      var pc = o.panjur;
      kutu(c, x - 8 - w * 0.42, y - 6, w * 0.4, h + 12, 4, pc, { icsiz: true });
      kutu(c, x + w + 8 + 2, y - 6, w * 0.4, h + 12, 4, pc, { icsiz: true });
      c.strokeStyle = rgba(dk(pc, 0.3), 0.35); c.lineWidth = 2;
      for (var yy = y + 6; yy < y + h; yy += 10) {
        c.beginPath(); c.moveTo(x - 4 - w * 0.42, yy); c.lineTo(x - 12, yy); c.moveTo(x + w + 14, yy); c.lineTo(x + w + 6 + w * 0.42, yy); c.stroke();
      }
    }
    kutu(c, x - 14, y + h + 6, w + 28, 10, 4, lit(cer, 0.1), { icsiz: true });
  }
  function kiremitSirasi(c, x0, x1, y, h, col, sira) {
    c.save(); c.beginPath(); c.rect(x0, y - 4, x1 - x0, h * sira + h); c.clip();
    for (var s = 0; s < sira; s++) {
      var yy = y + s * h * 0.62, w = h * 0.95, off = (s % 2) * w * 0.5;
      for (var x = x0 - off; x < x1; x += w) {
        var gr = c.createLinearGradient(x, 0, x + w, 0);
        gr.addColorStop(0, lit(col, 0.18)); gr.addColorStop(0.5, col); gr.addColorStop(1, dk(col, 0.16));
        c.fillStyle = gr; c.beginPath(); c.moveTo(x, yy); c.lineTo(x + w, yy); c.lineTo(x + w, yy + h * 0.6); c.arc(x + w / 2, yy + h * 0.6, w / 2, 0, Math.PI); c.closePath(); c.fill();
      }
      c.fillStyle = 'rgba(70,40,50,0.12)'; c.fillRect(x0, yy + h * 0.6 + w * 0.42, x1 - x0, 3);
    }
    c.restore();
  }
  function cumbaliEv(c, x, y, w, h, col, o) {
    /* Osmanlı ahşap ev: çıkma (cumba), saçak, panjurlu pencereler. y = saçak altı, y+h = zemin */
    o = o || {};
    kutu(c, x, y, w, h, 4, col, { ust: 0.1, alt: 0.08 });
    c.strokeStyle = rgba(dk(col, 0.25), 0.18); c.lineWidth = 2;
    for (var yy = y + 14; yy < y + h; yy += 16) { c.beginPath(); c.moveTo(x + 4, yy); c.lineTo(x + w - 4, yy); c.stroke(); }
    sacakGolge(c, x, y, w, 46, 0.3);
    var cx = x + w * 0.12, cw = w * 0.76, cy = y + 30, ch = h * 0.42;
    /* cumba */
    golge(c, cx + cw / 2 + 20, cy + ch + 30, cw * 0.55, 22, 0.2);
    kutu(c, cx, cy, cw, ch, 6, lit(col, 0.12), { ust: 0.12 });
    c.fillStyle = dk(col, 0.25);
    for (var i = 0; i <= 3; i++) {
      var bx = cx + 14 + i * (cw - 28) / 3;
      c.beginPath(); c.moveTo(bx - 8, cy + ch); c.lineTo(bx + 8, cy + ch); c.lineTo(bx + 2, cy + ch + 38); c.lineTo(bx - 2, cy + ch + 38); c.fill();
    }
    var n = o.pencere || 3, pw = (cw - 40) / n - 22;
    for (i = 0; i < n; i++) pencere(c, cx + 24 + i * (pw + 22) + 4, cy + 26, pw, ch - 58, { cerceve: '#F6EBDA', isikli: o.isikli && i === 1, panjur: null });
    /* saçak */
    kutu(c, x - 22, y - 20, w + 44, 22, 6, dk(col, 0.35), { icsiz: true });
    kiremitSirasi(c, x - 30, x + w + 30, y - 58, 30, '#C98470', 2);
    if (o.altPencere) pencere(c, o.altPencere[0], o.altPencere[1], o.altPencere[2], o.altPencere[3], { panjur: o.panjur || '#9DAF95' });
  }

  /* ======================================================================== FIRIN */
  var FIRIN = {
    nokta: { cati: { x: 820, y: 268 }, tezgah: { x: 632, y: 512 }, kapi: { x: 1082, y: 492 }, cuval: { x: 1312, y: 526 }, birikinti: { x: 868, y: 700 } },
    kenar: '#6E5052',
    bulut: [[100, 110, 0.9, 5], [760, 70, 0.7, 3.5], [1280, 140, 1.0, 4.4]],
    arka: function (c) {
      gok(c);
      uzakKiyi(c, 424, 40, [{ tip: 'cami', x: 190, s: 0.78 }, { tip: 'kule', x: 470, s: 0.62 }, { tip: 'cami', x: 1450, s: 0.5 }]);
    },
    on: function (c) {
      var R = rastgele(11), i;
      /* yokuş aşağı uzak damlar (sol) */
      for (i = 0; i < 9; i++) {
        var dx = -20 + i * 64, dh = 440 + (i % 3) * 10;
        c.fillStyle = mix(['#D9B6A2', '#E3C7A6', '#CDB5B0'][i % 3], '#D8C4CC', 0.35); c.fillRect(dx, dh, 60, 80);
        c.fillStyle = mix('#C48A78', '#D3BFCC', 0.4); c.beginPath(); c.moveTo(dx - 6, dh + 2); c.lineTo(dx + 30, dh - 22); c.lineTo(dx + 66, dh + 2); c.fill();
        c.fillStyle = 'rgba(250,230,200,0.6)'; c.fillRect(dx + 14, dh + 22, 10, 14); c.fillRect(dx + 36, dh + 22, 10, 14);
      }
      /* sol alçak ev */
      kutu(c, -20, 488, 568, 166, 4, '#E6C79C', { ust: 0.1 });
      c.fillStyle = 'rgba(70,40,50,0.18)'; c.fillRect(-20, 488, 568, 14);
      kiremitSirasi(c, -30, 556, 452, 28, '#C98470', 2);
      kutu(c, -26, 482, 580, 12, 4, '#9C6E5C', { icsiz: true });
      pencere(c, 128, 530, 74, 70, { panjur: '#A3B39A' });
      pencere(c, 358, 530, 74, 70, { panjur: '#A3B39A' });
      cicekSaksi(c, 395, 618, 0.55, '#CFA8C4');
      cayBardagi(c, 432, 606, 1);
      /* çamaşır ipi direkleri */
      c.fillStyle = '#7A6070'; c.fillRect(34, 404, 5, 50); c.fillRect(318, 414, 5, 42);
      /* sağ cumbalı ev */
      cumbaliEv(c, 1200, 262, 420, 392, '#D9B7A8', { pencere: 3, isikli: true, altPencere: [1440, 520, 90, 76], panjur: '#9DB0A0' });
      /* ---- fırın ---- */
      kutu(c, 540, 300, 660, 354, 4, '#F2E1C3', { ust: 0.08, alt: 0.08 });
      /* sıva dokusu */
      for (i = 0; i < 60; i++) { c.fillStyle = 'rgba(200,160,120,' + (0.05 + R() * 0.06) + ')'; elips(c, 550 + R() * 640, 310 + R() * 300, 6 + R() * 14, 3 + R() * 5); c.fill(); }
      kutu(c, 540, 612, 660, 42, 4, '#D8C1A0');
      c.strokeStyle = 'rgba(120,90,80,0.2)'; c.lineWidth = 2;
      for (i = 0; i < 12; i++) { c.beginPath(); c.moveTo(540 + i * 56, 612); c.lineTo(540 + i * 56, 654); c.stroke(); }
      /* çatı */
      golge(c, 870, 318, 380, 14, 0.25);
      c.fillStyle = '#A25F4D'; c.beginPath(); c.moveTo(512, 316); c.lineTo(560, 226); c.lineTo(1180, 226); c.lineTo(1228, 316); c.closePath(); c.fill();
      c.save(); c.beginPath(); c.moveTo(512, 316); c.lineTo(560, 226); c.lineTo(1180, 226); c.lineTo(1228, 316); c.closePath(); c.clip();
      kiremitSirasi(c, 500, 1240, 220, 30, '#C98470', 5);
      c.fillStyle = vg(c, 226, 316, ['rgba(255,240,220,0.12)', 'rgba(80,40,50,0.1)']); c.fillRect(500, 226, 740, 90);
      c.restore();
      kutu(c, 548, 220, 644, 12, 6, '#B06A55', { icsiz: true });
      kutu(c, 506, 312, 728, 16, 6, '#8E5E4E', { icsiz: true });
      c.fillStyle = 'rgba(70,40,50,0.22)'; c.fillRect(540, 328, 660, 10);
      /* çatı penceresi (çatı noktası) */
      golge(c, 830, 300, 60, 10, 0.25);
      kontur(c, 740, 186, 160, 130, function (c) {
      kutu(c, 774, 236, 92, 66, 12, '#EFDDC0', { icsiz: true });
      c.fillStyle = '#A25F4D'; c.beginPath(); c.moveTo(762, 244); c.quadraticCurveTo(820, 196, 878, 244); c.lineTo(870, 250); c.quadraticCurveTo(820, 210, 770, 250); c.fill();
      c.save(); c.beginPath(); c.arc(820, 270, 24, 0, TAU); c.clip();
      c.fillStyle = vg(c, 246, 294, ['#FFE4B0', '#EDB676']); c.fillRect(790, 240, 60, 60);
      c.fillStyle = 'rgba(255,255,250,0.3)'; c.fillRect(800, 246, 8, 40);
      c.restore();
      c.strokeStyle = '#E9D6B6'; c.lineWidth = 5; c.beginPath(); c.arc(820, 270, 25, 0, TAU); c.moveTo(820, 246); c.lineTo(820, 294); c.moveTo(796, 270); c.lineTo(844, 270); c.stroke();
      /* pervaz: minik saksı ve tülün ucu (burada bir şey bulunabilir) */
      kutu(c, 782, 298, 76, 8, 3, '#E2CCAA', { icsiz: true });
      c.fillStyle = 'rgba(255,255,250,0.85)'; c.beginPath(); c.arc(813, 262, 3, 0, TAU); c.fill();
      });
      /* baca */
      kutu(c, 1104, 168, 46, 70, 4, '#B9806A');
      kutu(c, 1096, 160, 62, 14, 5, '#8E5E4E', { icsiz: true });
      c.strokeStyle = 'rgba(80,40,40,0.16)'; c.lineWidth = 2;
      for (i = 0; i < 4; i++) { c.beginPath(); c.moveTo(1106, 186 + i * 14); c.lineTo(1148, 186 + i * 14); c.stroke(); }
      /* simit levhası */
      golge(c, 788, 372, 50, 8, 0.2);
      kure(c, 770, 352, 34, '#E7B865', 0.8);
      c.strokeStyle = '#B9864E'; c.lineWidth = 3; c.beginPath(); c.arc(770, 352, 30, 0, TAU); c.stroke();
      simit(c, 770, 352, 21);
      /* vitrin: sıcak içerik, susamlı simitler, somunlar, çubuğa dizili simit kulesi, sarı lamba */
      golge(c, 780, 618, 230, 14, 0.18);
      kutu(c, 588, 428, 364, 192, 10, '#8E5F4C', { icsiz: true });
      c.save(); rr(c, 602, 442, 336, 166, 6); c.clip();
      c.fillStyle = vg(c, 442, 608, ['#F7D9A2', '#EFC080', '#D99A5C']); c.fillRect(602, 442, 336, 166);
      /* arka duvar: küçük krem çiniler */
      c.strokeStyle = 'rgba(255,246,226,0.35)'; c.lineWidth = 1.5;
      for (var ty = 452; ty < 608; ty += 16) { c.beginPath(); c.moveTo(602, ty); c.lineTo(938, ty); c.stroke(); }
      for (var tx = 610; tx < 938; tx += 22) { c.beginPath(); c.moveTo(tx, 442); c.lineTo(tx, 608); c.stroke(); }
      var gr = c.createRadialGradient(850, 452, 6, 850, 470, 200); gr.addColorStop(0, 'rgba(255,250,222,0.95)'); gr.addColorStop(0.35, 'rgba(255,236,180,0.45)'); gr.addColorStop(1, 'rgba(255,236,180,0)'); c.fillStyle = gr; c.fillRect(602, 442, 336, 166);
      /* asılı lamba */
      c.strokeStyle = '#6E4A3C'; c.lineWidth = 2; c.beginPath(); c.moveTo(850, 442); c.lineTo(850, 452); c.stroke();
      c.fillStyle = '#7A5240'; c.beginPath(); c.moveTo(838, 460); c.quadraticCurveTo(850, 446, 862, 460); c.closePath(); c.fill();
      c.fillStyle = '#FFF6D8'; elips(c, 850, 461, 7, 3); c.fill();
      /* raflar */
      for (var raf = 0; raf < 2; raf++) {
        var ry = 512 + raf * 60;
        kutu(c, 600, ry, 340, 10, 2, '#B8835A', { icsiz: true });
        c.fillStyle = 'rgba(110,60,40,0.22)'; c.fillRect(600, ry + 10, 340, 9);
        for (var k = 0; k < 6; k++) {
          var kx2 = 630 + k * 44;
          if (raf === 0) simit(c, kx2, ry - 19, 20, 0.95);
          else if (k % 2 === 0) somun(c, kx2, ry - 11, 24, 21); else { kure(c, kx2 - 9, ry - 11, 11, '#DDA466', 0.9); kure(c, kx2 + 9, ry - 11, 11, '#D69A5C', 0.9); kure(c, kx2, ry - 22, 11, '#E6B270', 0.9); }
        }
      }
      /* çubuğa dizili simit kulesi (sağ köşe) */
      c.fillStyle = '#8A5E42'; c.fillRect(907, 448, 5, 120);
      for (k = 0; k < 7; k++) simit(c, 909, 560 - k * 15, 22, 0.42);
      kure(c, 909, 452, 5, '#C9A15A');
      /* üst sıra: ipe dizili simitler */
      c.strokeStyle = 'rgba(110,70,45,0.6)'; c.lineWidth = 2; c.beginPath(); c.moveTo(606, 452); c.quadraticCurveTo(720, 470, 830, 452); c.stroke();
      for (k = 0; k < 5; k++) simit(c, 628 + k * 44, 470 + Math.sin(k / 4 * Math.PI) * 6, 15, 0.85);
      /* cam parıltısı: iki yumuşak, bir keskin */
      c.fillStyle = 'rgba(255,255,250,0.2)'; c.beginPath(); c.moveTo(640, 608); c.lineTo(740, 442); c.lineTo(790, 442); c.lineTo(690, 608); c.fill();
      c.fillStyle = 'rgba(255,255,250,0.12)'; c.beginPath(); c.moveTo(820, 608); c.lineTo(900, 442); c.lineTo(918, 442); c.lineTo(838, 608); c.fill();
      c.strokeStyle = 'rgba(255,255,252,0.85)'; c.lineWidth = 2.5; c.lineCap = 'round'; c.beginPath(); c.moveTo(612, 470); c.lineTo(624, 450); c.moveTo(788, 470); c.lineTo(800, 450); c.stroke();
      c.restore();
      c.fillStyle = '#8E5F4C'; c.fillRect(767, 442, 6, 166);
      kutu(c, 578, 612, 384, 14, 5, '#E7D3B2', { icsiz: true });
      /* kapı */
      golge(c, 1100, 652, 110, 10, 0.2);
      kontur(c, 976, 370, 212, 296, function (c) {
      kutu(c, 1000, 384, 164, 262, 80, '#EBD8BA', { icsiz: true });
      c.save(); rr(c, 1014, 398, 136, 250, 68); c.clip();
      c.fillStyle = vg(c, 398, 648, ['#8C6884', '#75546F', '#5F4459']); c.fillRect(1014, 398, 136, 250);
      c.fillStyle = hg(c, 1014, 1150, ['rgba(255,240,230,0.14)', 'rgba(255,240,230,0)', 'rgba(40,20,40,0.15)']); c.fillRect(1014, 398, 136, 250);
      /* kapı camı */
      c.beginPath(); c.moveTo(1032, 520); c.lineTo(1032, 470); c.arc(1082, 470, 50, Math.PI, 0); c.lineTo(1132, 520); c.closePath();
      c.fillStyle = vg(c, 420, 520, ['#FFE6B4', '#F0B978']); c.fill();
      c.strokeStyle = '#6A4C64'; c.lineWidth = 5; c.beginPath(); c.moveTo(1082, 420); c.lineTo(1082, 520); c.moveTo(1032, 476); c.lineTo(1132, 476); c.stroke();
      c.fillStyle = 'rgba(255,255,250,0.28)'; c.beginPath(); c.moveTo(1040, 516); c.lineTo(1068, 432); c.lineTo(1078, 430); c.lineTo(1052, 516); c.fill();
      kutu(c, 1030, 540, 46, 90, 6, '#6E5068', { icsiz: true, isik: 0.12 });
      kutu(c, 1088, 540, 46, 90, 6, '#6E5068', { icsiz: true, isik: 0.12 });
      c.restore();
      kure(c, 1132, 556, 7, '#E8BE6E');
      c.fillStyle = 'rgba(255,255,245,0.95)'; c.beginPath(); c.arc(1129, 553, 2, 0, TAU); c.fill();
      kutu(c, 988, 640, 188, 16, 6, '#DCC6A4', { icsiz: true });
      /* paspas */
      rr(c, 1040, 646, 84, 10, 4); c.fillStyle = '#B58A66'; c.fill();
      });
      /* duvar feneri */
      c.strokeStyle = '#5E4A5C'; c.lineWidth = 4; c.beginPath(); c.moveTo(1170, 420); c.lineTo(1186, 420); c.lineTo(1186, 400); c.stroke();
      kutu(c, 1176, 400, 22, 34, 5, '#F6D79A', { icsiz: true });
      kutu(c, 1172, 394, 30, 8, 3, '#5E4A5C', { icsiz: true });
      /* küçük saksı vitrinle kapı arası */
      cicekSaksi(c, 980, 652, 0.62, '#D9B0C8');
      /* ---- kaldırım ve sokak ---- */
      yaya(c, 654, 736, '#E6D2B2');
      c.fillStyle = vg(c, 654, 680, ['rgba(78,48,62,0.2)', 'rgba(78,48,62,0)']); c.fillRect(0, 654, W, 26);
      /* vitrin ışığı kaldırımda */
      gr = c.createRadialGradient(770, 668, 10, 770, 668, 220); gr.addColorStop(0, 'rgba(255,224,160,0.35)'); gr.addColorStop(1, 'rgba(255,224,160,0)');
      c.fillStyle = gr; c.save(); c.translate(770, 668); c.scale(1, 0.25); c.translate(-770, -668); c.fillRect(540, 400, 460, 540); c.restore();
      kaldirim(c, 760, 1000, '#D5BFA1', '#BFA588', 5, T);
      /* ---- un çuvalları ---- */
      uzunGolge(c, 1322, 652, 200, 170, 0.18);
      kontur(c, 1196, 430, 262, 236, function (c) {
      kutu(c, 1222, 610, 210, 44, 6, '#B08A62');
      c.strokeStyle = 'rgba(90,60,40,0.25)'; c.lineWidth = 2; for (i = 0; i < 6; i++) { c.beginPath(); c.moveTo(1222, 616 + i * 7); c.lineTo(1432, 616 + i * 7); c.stroke(); }
      cuval(c, 1262, 610, 72, 86, 0); cuval(c, 1388, 610, 70, 84, 1); cuval(c, 1326, 616, 76, 92, 2); cuval(c, 1322, 540, 70, 80, 3);
      });
      /* un tozu */
      c.fillStyle = 'rgba(255,252,244,0.6)'; for (i = 0; i < 18; i++) { elips(c, 1240 + R() * 180, 652 + R() * 8, 4 + R() * 10, 2 + R() * 2); c.fill(); }
      /* ---- simit tezgâhı (araba) ---- */
      uzunGolge(c, 632, 656, 210, 170, 0.2); golge(c, 632, 658, 120, 12, 0.3);
      kontur(c, 490, 400, 300, 266, function (c) { tezgah(c, 632, 660); });
      /* su birikintisi: vitrinin önünde, kaldırımda */
      birikinti(c, 868, 702, 52, 13);
      isikla(c, 654);
    },
    canli: function (c, t) {
      camasir(c, t, [[36, 408], [320, 418]], ['#F8EEDF', '#CDB6D6', '#F2C9AE', '#B9C7B4', '#F8EEDF']);
      firildak(c, 640, 226, t);
      perde(c, 1464, 318, 71, 106, t);
      buhar(c, 432, 586, t, 0.8);
      /* baca dumanı */
      for (var i = 0; i < 6; i++) {
        var k = (t * 0.07 + i / 6) % 1, y = 158 - k * 150, x = 1127 + Math.sin(k * 3.2 + i) * 10 + k * 46, r = 10 + k * 30;
        c.fillStyle = 'rgba(255,248,240,' + (0.42 * (1 - k) * Math.min(1, k * 6)) + ')'; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
      }
      /* tente */
      tente(c, 578, 962, 376, 440, t);
      /* vitrin ve kapı sıcaklığı (nefes) */
      var n = 0.5 + 0.5 * Math.sin(t * 0.7);
      var gr = c.createRadialGradient(770, 530, 10, 770, 530, 260); gr.addColorStop(0, 'rgba(255,226,160,' + (0.10 + 0.06 * n) + ')'); gr.addColorStop(1, 'rgba(255,226,160,0)');
      c.fillStyle = gr; c.fillRect(520, 300, 500, 460);
      gr = c.createRadialGradient(1187, 418, 2, 1187, 418, 46); gr.addColorStop(0, 'rgba(255,230,170,' + (0.35 + 0.12 * n) + ')'); gr.addColorStop(1, 'rgba(255,230,170,0)');
      c.fillStyle = gr; c.fillRect(1130, 360, 120, 120);
      birikintiCanli(c, 868, 702, 52, 13, t);
    }
  };
  function cuval(c, x, yAlt, w, h, n) {
    var y = yAlt - h;
    golge(c, x + 6, yAlt - 2, w * 0.6, 8, 0.25);
    c.beginPath();
    c.moveTo(x - w * 0.38, y + h * 0.2); c.quadraticCurveTo(x, y + h * 0.1, x + w * 0.38, y + h * 0.2);
    c.quadraticCurveTo(x + w * 0.56, y + h * 0.6, x + w * 0.48, yAlt - 4); c.quadraticCurveTo(x, yAlt + 4, x - w * 0.48, yAlt - 4);
    c.quadraticCurveTo(x - w * 0.56, y + h * 0.6, x - w * 0.38, y + h * 0.2); c.closePath();
    var gr = c.createLinearGradient(x - w / 2, 0, x + w / 2, 0); gr.addColorStop(0, '#F1E2C6'); gr.addColorStop(0.5, '#E2CDA8'); gr.addColorStop(1, '#C2A782');
    c.fillStyle = gr; c.fill();
    c.save(); c.clip(); c.strokeStyle = 'rgba(150,115,80,0.14)'; c.lineWidth = 1.5;
    for (var i = -6; i < 8; i++) { c.beginPath(); c.moveTo(x - w, y + i * 10); c.lineTo(x + w, y + i * 10 + 4); c.stroke(); }
    c.fillStyle = vg(c, yAlt - 20, yAlt, ['rgba(80,50,40,0)', 'rgba(80,50,40,0.16)']); c.fillRect(x - w, yAlt - 20, w * 2, 20);
    c.restore();
    /* boğum ve ağız */
    c.fillStyle = '#D2BB94'; c.beginPath(); c.moveTo(x - 10, y + h * 0.2); c.quadraticCurveTo(x - 18, y - 2, x - 6, y); c.lineTo(x + 6, y); c.quadraticCurveTo(x + 18, y - 2, x + 10, y + h * 0.2); c.fill();
    c.strokeStyle = '#9C7A58'; c.lineWidth = 4; c.beginPath(); c.moveTo(x - 11, y + h * 0.16); c.quadraticCurveTo(x, y + h * 0.2, x + 11, y + h * 0.16); c.stroke();
    c.fillStyle = 'rgba(255,253,246,0.85)'; elips(c, x, y + 2, 7, 3); c.fill();
    /* başak damgası */
    c.strokeStyle = 'rgba(140,100,70,0.5)'; c.lineWidth = 2.4; c.lineCap = 'round';
    var bx = x, by = y + h * 0.62;
    c.beginPath(); c.moveTo(bx, by + 14); c.lineTo(bx, by - 14); c.stroke();
    for (i = 0; i < 3; i++) {
      c.beginPath(); c.ellipse(bx - 5, by - 8 + i * 7, 5, 2.6, -0.6, 0, TAU); c.stroke();
      c.beginPath(); c.ellipse(bx + 5, by - 8 + i * 7, 5, 2.6, 0.6, 0, TAU); c.stroke();
    }
  }
  function tezgah(c, x, yz) {
    /* klasik simit arabası: camlı dolap, ahşap gövde, iki tekerlek, küçük tente */
    var tek = function (tx) {
      c.fillStyle = '#6E5468'; c.beginPath(); c.arc(tx, yz - 26, 26, 0, TAU); c.fill();
      kure(c, tx, yz - 26, 19, '#C99A68', 0.6);
      c.strokeStyle = '#8D6A50'; c.lineWidth = 3;
      for (var i = 0; i < 4; i++) { var a = i * Math.PI / 4; c.beginPath(); c.moveTo(tx - Math.cos(a) * 18, yz - 26 - Math.sin(a) * 18); c.lineTo(tx + Math.cos(a) * 18, yz - 26 + Math.sin(a) * 18); c.stroke(); }
      kure(c, tx, yz - 26, 5, '#5E4A5C');
    };
    kutu(c, x - 112, yz - 108, 224, 62, 10, '#C99560');
    c.strokeStyle = 'rgba(110,70,40,0.25)'; c.lineWidth = 2;
    for (var i = 1; i < 4; i++) { c.beginPath(); c.moveTo(x - 112 + i * 56, yz - 104); c.lineTo(x - 112 + i * 56, yz - 50); c.stroke(); }
    kutu(c, x - 120, yz - 116, 240, 14, 6, '#A9744A', { icsiz: true });
    /* camlı dolap */
    c.save(); rr(c, x - 100, yz - 196, 200, 82, 8); c.clip();
    c.fillStyle = vg(c, yz - 196, yz - 114, ['#FBEBD0', '#F3D7A8']); c.fillRect(x - 100, yz - 196, 200, 82);
    var yer = [[-70, -132], [-26, -132], [18, -132], [62, -132], [-48, -158], [-4, -158], [40, -158], [-26, -182], [18, -182]];
    for (i = 0; i < yer.length; i++) simit(c, x + yer[i][0], yz + yer[i][1], 19, 0.78);
    c.fillStyle = 'rgba(255,255,252,0.3)'; c.beginPath(); c.moveTo(x - 80, yz - 114); c.lineTo(x - 30, yz - 196); c.lineTo(x - 6, yz - 196); c.lineTo(x - 56, yz - 114); c.fill();
    c.restore();
    c.strokeStyle = '#B9875A'; c.lineWidth = 6; rr(c, x - 100, yz - 196, 200, 82, 8); c.stroke();
    /* tepe */
    kutu(c, x - 116, yz - 214, 232, 20, 10, '#F4E6CE', { icsiz: true });
    c.fillStyle = '#B97E6A'; for (i = 0; i < 8; i++) { c.beginPath(); c.arc(x - 102 + i * 29, yz - 194, 14, 0, Math.PI); c.fill(); }
    c.fillStyle = 'rgba(255,240,225,0.3)'; for (i = 0; i < 8; i++) { c.beginPath(); c.arc(x - 102 + i * 29, yz - 194, 14, 0, Math.PI * 0.5); c.lineTo(x - 102 + i * 29, yz - 194); c.fill(); }
    simit(c, x, yz - 232, 18);
    /* kollar */
    c.strokeStyle = '#8D6A50'; c.lineWidth = 7; c.lineCap = 'round';
    c.beginPath(); c.moveTo(x + 112, yz - 80); c.lineTo(x + 150, yz - 92); c.stroke();
    tek(x - 70); tek(x + 70);
  }
  function tente(c, x0, x1, y0, y1, t) {
    var n = 9, w = (x1 - x0) / n, i;
    golge(c, (x0 + x1) / 2, y1 + 12, (x1 - x0) * 0.55, 18, 0.22);
    sacakGolge(c, x0 + 4, y1 + 6, x1 - x0, 44, 0.2);
    for (i = 0; i < n; i++) {
      var a = x0 + i * w, b = a + w, sw = Math.sin(t * 0.9 + i * 0.6) * 2.2;
      var col = i % 2 ? '#C98A72' : '#FBEED8';
      var gr = c.createLinearGradient(0, y0, 0, y1); gr.addColorStop(0, lit(col, 0.12)); gr.addColorStop(1, dk(col, 0.1));
      c.fillStyle = gr;
      c.beginPath(); c.moveTo(a + 8, y0); c.lineTo(b + 8, y0); c.lineTo(b - 4, y1 + sw); c.lineTo(a - 4, y1 + sw); c.closePath(); c.fill();
      c.beginPath(); c.arc((a + b) / 2 - 4, y1 + sw, w / 2, 0, Math.PI); c.fill();
    }
    c.fillStyle = 'rgba(255,250,240,0.25)'; c.fillRect(x0 + 8, y0, x1 - x0, 6);
    kutu(c, x0, y0 - 10, x1 - x0 + 16, 12, 5, '#8E5F4C', { icsiz: true });
  }

  /* çay bardağı (ince belli) ve tabağı */
  function cayBardagi(c, x, y, s) {
    c.save(); c.translate(x, y); c.scale(s, s);
    c.fillStyle = '#EDE2CF'; elips(c, 0, -2, 13, 3.5); c.fill();
    c.beginPath(); c.moveTo(-7, -26); c.quadraticCurveTo(-3, -14, -6, -4); c.lineTo(6, -4); c.quadraticCurveTo(3, -14, 7, -26); c.closePath();
    c.fillStyle = 'rgba(250,246,240,0.55)'; c.fill();
    c.save(); c.clip(); c.fillStyle = vg(c, -22, -4, ['#B9643A', '#8E4426']); c.fillRect(-8, -22, 16, 18); c.restore();
    c.strokeStyle = 'rgba(255,255,255,0.8)'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(-5, -24); c.quadraticCurveTo(-2, -14, -4, -6); c.stroke();
    c.restore();
  }
  /* yükselen ince buhar (yavaş, saydam) */
  function buhar(c, x, y, t, s) {
    c.save(); c.lineCap = 'round';
    for (var i = 0; i < 3; i++) {
      var k = (t * 0.16 + i / 3) % 1, a = Math.sin(k * Math.PI) * 0.4;
      c.strokeStyle = 'rgba(255,252,246,' + a + ')'; c.lineWidth = (3 + k * 3) * s;
      var yy = y - k * 46 * s, sx = Math.sin(t * 0.7 + i * 2) * 4 * s;
      c.beginPath(); c.moveTo(x + sx, yy); c.bezierCurveTo(x + sx + 6 * s, yy - 6 * s, x + sx - 6 * s, yy - 12 * s, x + sx + 2 * s, yy - 18 * s); c.stroke();
    }
    c.restore();
  }
  /* çamaşır ipi: sarkık ip, üstünde yavaşça sallanan çamaşırlar (ipucu renkleri yok) */
  function camasir(c, t, uc, renk) {
    var a = uc[0], b = uc[1], my = (a[1] + b[1]) / 2 + 18;
    function ipY(u) { return (1 - u) * (1 - u) * a[1] + 2 * (1 - u) * u * my + u * u * b[1]; }
    c.save(); c.strokeStyle = 'rgba(110,90,100,0.7)'; c.lineWidth = 1.5;
    c.beginPath(); c.moveTo(a[0], a[1]); c.quadraticCurveTo((a[0] + b[0]) / 2, my, b[0], b[1]); c.stroke();
    for (var i = 0; i < renk.length; i++) {
      var u = (i + 0.7) / (renk.length + 0.4), x = a[0] + (b[0] - a[0]) * u, y = ipY(u), sw = Math.sin(t * 0.8 + i * 1.3) * 0.06;
      c.save(); c.translate(x, y); c.rotate(sw);
      var col = renk[i]; c.fillStyle = vg(c, 0, 34, [lit(col, 0.1), dk(col, 0.12)]);
      if (i % 3 === 0) { c.beginPath(); c.moveTo(-14, 0); c.lineTo(14, 0); c.lineTo(20, 8); c.lineTo(13, 12); c.lineTo(12, 32); c.lineTo(-12, 32); c.lineTo(-13, 12); c.lineTo(-20, 8); c.closePath(); c.fill(); }
      else if (i % 3 === 1) { rr(c, -12, 0, 24, 34, 3); c.fill(); c.fillStyle = 'rgba(255,255,255,0.35)'; c.fillRect(-12, 26, 24, 3); }
      else { c.beginPath(); c.moveTo(-5, 0); c.lineTo(5, 0); c.lineTo(5, 18); c.quadraticCurveTo(12, 20, 12, 25); c.lineTo(-4, 25); c.lineTo(-5, 0); c.fill(); }
      c.fillStyle = '#9C8A7A'; c.fillRect(-2, -3, 4, 6);
      c.restore();
    }
    c.restore();
  }
  /* kedi biçimli rüzgârgülü: çok yavaş döner (en daralınca bile ters dönmez, sıçramaz) */
  function firildak(c, x, y, t) {
    var col = '#5E4A5C';
    c.save(); c.strokeStyle = col; c.lineWidth = 3; c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - 52); c.stroke();
    c.lineWidth = 2; c.beginPath(); c.moveTo(x - 14, y - 22); c.lineTo(x + 14, y - 22); c.stroke();
    kure(c, x, y - 22, 3, '#C9A15A');
    var sx = Math.cos(Math.sin(t * 0.09) * 1.1);
    c.translate(x, y - 56); c.scale(sx, 1); c.fillStyle = col;
    c.beginPath(); c.ellipse(-2, 0, 15, 6.5, 0, 0, TAU); c.fill();
    c.beginPath(); c.arc(13, -6, 6.5, 0, TAU); c.fill();
    c.beginPath(); c.moveTo(8, -10); c.lineTo(10, -18); c.lineTo(13, -11); c.lineTo(16, -18); c.lineTo(18, -9); c.fill();
    c.lineWidth = 3; c.lineCap = 'round'; c.strokeStyle = col; c.beginPath(); c.moveTo(-16, 0); c.quadraticCurveTo(-28, -2, -24, -14); c.stroke();
    c.fillStyle = '#C9A15A'; c.beginPath(); c.arc(-1, -2, 1.6, 0, TAU); c.fill();
    c.restore();
  }
  /* açık pencerede yavaşça kabaran tül perde */
  function perde(c, x, y, w, h, t) {
    var k = Math.sin(t * 0.45) * 0.5 + Math.sin(t * 0.23 + 1) * 0.5;
    c.save(); rr(c, x, y, w, h, 5); c.clip();
    c.fillStyle = 'rgba(252,244,230,0.82)';
    c.beginPath(); c.moveTo(x, y); c.lineTo(x + w * 0.5, y);
    c.bezierCurveTo(x + w * (0.42 + 0.12 * k), y + h * 0.4, x + w * (0.62 + 0.16 * k), y + h * 0.7, x + w * (0.5 + 0.12 * k), y + h);
    c.lineTo(x, y + h); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(200,170,160,0.35)'; c.lineWidth = 1.5;
    for (var i = 1; i < 4; i++) { c.beginPath(); c.moveTo(x + w * 0.12 * i, y); c.quadraticCurveTo(x + w * (0.12 * i + 0.04 * k), y + h * 0.6, x + w * (0.12 * i + 0.05 * k), y + h); c.stroke(); }
    c.restore();
  }

  /* ======================================================================== PARK */
  var PARK = {
    nokta: { cit: { x: 540, y: 440 }, cali: { x: 738, y: 552 }, bank: { x: 1010, y: 522 }, agac: { x: 1262, y: 330 }, birikinti: { x: 1294, y: 700 } },
    kenar: '#5C6452',
    bulut: [[200, 120, 0.85, 4], [900, 80, 1.05, 5], [1500, 150, 0.75, 3.2]],
    arka: function (c) {
      gok(c);
      uzakKiyi(c, 432, 60, [{ tip: 'kule', x: 250, s: 0.7 }, { tip: 'cami', x: 660, s: 1.0 }, { tip: 'cami', x: 1010, s: 0.55 }, { tip: 'kule', x: 1520, s: 0.45 }]);
    },
    on: function (c) {
      var R = rastgele(21), i;
      /* kıyıdaki uzak ağaç sırası */
      for (i = 0; i < 40; i++) { var x = i * 42 + R() * 20 - 10; kure(c, x, 480 - R() * 10, 22 + R() * 14, mix('#9FAE95', '#C9B9C4', 0.35 + R() * 0.15), 0.5); }
      /* çimen */
      c.fillStyle = vg(c, 470, 760, ['#BFC9A0', '#AFC08F', '#A3B786']); c.fillRect(0, 474, W, 300);
      for (i = 0; i < 260; i++) { c.fillStyle = 'rgba(' + (R() < 0.5 ? '255,250,225' : '90,110,70') + ',' + (0.06 + R() * 0.06) + ')'; elips(c, R() * W, 490 + R() * 260, 4 + R() * 10, 1.5 + R() * 2); c.fill(); }
      /* lavanta tarhı çitin arkasında */
      for (i = 0; i < 46; i++) { var lx = 360 + R() * 440, ly = 476 + R() * 10; c.strokeStyle = '#8FA084'; c.lineWidth = 2; c.beginPath(); c.moveTo(lx, ly + 14); c.lineTo(lx + 2, ly - 6); c.stroke(); kure(c, lx + 2, ly - 8, 4.5, R() < 0.6 ? '#B7A0C8' : '#D7B9D3', 0.6); }
      /* çit */
      uzunGolge(c, 545, 488, 386, 60, 0.12);
      kontur(c, 330, 380, 430, 120, function (c) { cit(c, 352, 738, 488); });
      /* uzak çiçek kümeleri */
      var renk = ['#E1B6C4', '#F4E7D6', '#C9B2D6', '#EFC7A8'];
      /* uzak serviler */
      [[880, 1], [916, 0.8], [1548, 0.9]].forEach(function (sv) {
        var sx = sv[0], sh = 130 * sv[1];
        c.fillStyle = mix('#7F927A', '#C9B9C4', 0.3); c.beginPath(); c.moveTo(sx, 500 - sh); c.quadraticCurveTo(sx + 22, 500 - sh * 0.5, sx + 12, 500); c.lineTo(sx - 12, 500); c.quadraticCurveTo(sx - 22, 500 - sh * 0.5, sx, 500 - sh); c.fill();
        c.fillStyle = 'rgba(255,235,200,0.18)'; c.beginPath(); c.moveTo(sx, 500 - sh); c.quadraticCurveTo(sx - 20, 500 - sh * 0.5, sx - 10, 498); c.lineTo(sx - 4, 498); c.quadraticCurveTo(sx - 10, 500 - sh * 0.5, sx, 500 - sh); c.fill();
      });
      /* çiçek tarhları */
      [[1490, 668, 90], [560, 664, 70], [1150, 676, 60]].forEach(function (tr, j) {
        golge(c, tr[0] + 8, tr[1] + 8, tr[2] + 10, 12, 0.18);
        c.fillStyle = '#B49272'; elips(c, tr[0], tr[1], tr[2], 16); c.fill();
        c.fillStyle = '#9C7C60'; elips(c, tr[0], tr[1] + 2, tr[2] - 8, 11); c.fill();
        for (var f = 0; f < tr[2] / 4; f++) { var fx = tr[0] + (R() - 0.5) * tr[2] * 1.6, fy = tr[1] - 4 - R() * 18; c.strokeStyle = '#8FA37E'; c.lineWidth = 2; c.beginPath(); c.moveTo(fx, fy + 12); c.lineTo(fx, fy); c.stroke(); kure(c, fx, fy, 4.5 + R() * 2, renk[(f + j) % 4], 0.6); }
      });
      /* sol: Feza'nın arkasında alçak çit-çalı ve park feneri (önlerini kapatmaz) */
      for (i = 0; i < 7; i++) { var hx0 = -10 + i * 52 + R() * 10; golge(c, hx0 + 14, 548, 44, 8, 0.18); }
      for (i = 0; i < 7; i++) yaprakKume(c, -10 + i * 52 + (i % 2) * 6, 520 - (i % 3) * 6, 34 + (i % 2) * 6, '#7F9673', i * 0.7);
      for (i = 0; i < 7; i++) yaprakKume(c, -16 + i * 52 + (i % 2) * 6, 512 - (i % 3) * 6, 26 + (i % 2) * 5, '#9CB089', i * 0.7 + 0.3);
      for (i = 0; i < 7; i++) yaprakKume(c, -22 + i * 52 + (i % 2) * 6, 504 - (i % 3) * 6, 12, '#B9C79F', i * 0.7 + 0.6);
      for (i = 0; i < 22; i++) kure(c, 4 + R() * 330, 490 + R() * 40, 3.6, R() < 0.5 ? '#FBF2E4' : '#E8CBD4', 0.5);
      parkFeneri(c, 272, 640);
      /* patika */
      c.beginPath(); c.moveTo(0, 724);
      for (x = 0; x <= W; x += 40) c.lineTo(x, 716 + Math.sin(x * 0.006 + 0.5) * 10);
      c.lineTo(W, H + T); c.lineTo(0, H + T); c.closePath();
      c.fillStyle = vg(c, 700, 1000, ['#E8D3AE', '#DCC199', '#CFB088']); c.fill();
      c.save(); c.clip();
      for (i = 0; i < 520; i++) { var px = R() * W, py = 720 + R() * 280, rr2 = 1.5 + R() * 3 * (0.6 + (py - 700) / 300); c.fillStyle = R() < 0.5 ? 'rgba(255,248,230,0.35)' : 'rgba(140,105,80,0.18)'; elips(c, px, py, rr2 * 1.4, rr2 * 0.8); c.fill(); }
      /* taşma: patika çakılları aşağıda da sürer (ayrı tohum) */
      var R3 = rastgele(23);
      for (i = 0; i < 260; i++) { px = R3() * W; py = 990 + R3() * (T + 10); rr2 = 1.5 + R3() * 3 * (0.6 + (py - 700) / 300); c.fillStyle = R3() < 0.5 ? 'rgba(255,248,230,0.35)' : 'rgba(140,105,80,0.18)'; elips(c, px, py, rr2 * 1.4, rr2 * 0.8); c.fill(); }
      c.fillStyle = vg(c, 712, 740, ['rgba(110,90,60,0.22)', 'rgba(110,90,60,0)']); c.fillRect(0, 700, W, 40);
      c.restore();
      /* çimen kenarı tutamları */
      for (x = 0; x < W; x += 14) { var yy = 718 + Math.sin(x * 0.006 + 0.5) * 10; c.fillStyle = '#9FB383'; c.beginPath(); c.moveTo(x - 6, yy + 4); c.quadraticCurveTo(x, yy - 8 - R() * 6, x + 7, yy + 4); c.fill(); }
      /* ağaç gövdesi (taç ayrı katman) */
      uzunGolge(c, 1300, 660, 120, 280, 0.22);
      golge(c, 1300, 660, 130, 18, 0.3);
      govde(c);
      /* çalı */
      uzunGolge(c, 740, 640, 170, 160, 0.16);
      golge(c, 740, 642, 110, 16, 0.3);
      kontur(c, 610, 450, 260, 210, function (c) { cali(c, 740, 642); });
      /* bank */
      uzunGolge(c, 1010, 626, 240, 150, 0.18); golge(c, 1010, 626, 140, 12, 0.3);
      kontur(c, 870, 440, 280, 196, function (c) { bank(c, 1010, 626); });
      /* birikinti (çamurlu): ağacın dibinde */
      birikinti(c, 1294, 702, 62, 16, true, function (c) {
        /* ağacın koyu yansıması ve tek bir yaprak */
        c.fillStyle = 'rgba(80,100,76,0.45)'; elips(c, 1300, 690, 46, 9); c.fill();
        c.fillStyle = 'rgba(110,80,60,0.5)'; c.fillRect(1290, 684, 16, 22);
        c.save(); c.translate(1262, 706); c.rotate(-0.4); c.fillStyle = '#C9A55E'; elips(c, 0, 0, 8, 3.6); c.fill(); c.restore();
      });
      /* uzak ışık süzmesi */
      var gr = c.createRadialGradient(GUNES.x, GUNES.y, 50, GUNES.x, GUNES.y, 900); gr.addColorStop(0, 'rgba(255,230,180,0.16)'); gr.addColorStop(1, 'rgba(255,230,180,0)');
      c.fillStyle = gr; c.fillRect(0, 300, W, 700);
      isikla(c, 716);
    },
    tac: function (c) {
      kontur(c, 1020, 60, 580, 470, parkTac);
    },
    canli: function (c, t, ek) {
      /* taç hafifçe salınır */
      c.save(); c.translate(1300, 650); c.rotate(Math.sin(t * 0.55) * 0.006); c.translate(-1300, -650);
      c.drawImage(ek.tac, 0, -T, W, HT);
      c.restore();
      /* süzülen yapraklar */
      for (var i = 0; i < 3; i++) {
        var k = (t * 0.045 + i / 3) % 1, x = 1140 + i * 110 + Math.sin(k * 9 + i) * 34 - k * 60, y = 360 + k * 300;
        var a = Math.min(1, k * 8) * Math.min(1, (1 - k) * 6);
        c.save(); c.globalAlpha = a * 0.9; c.translate(x, y); c.rotate(Math.sin(k * 8 + i) * 0.9);
        c.fillStyle = i === 1 ? '#D9B56E' : '#A9B784'; c.beginPath(); c.ellipse(0, 0, 9, 4.5, 0, 0, TAU); c.fill();
        c.restore();
      }
      birikintiCanli(c, 1294, 702, 62, 16, t);
      tohumlar(c, t, 31, 0, 0.9);
    }
  };
  /* ağaç tacı: düzensiz loblu, yaprak kenarlı siluet; dal çatalında içi gölgeli bir boşluk ve küçük bir yuva (ipucu yeri) */
  function parkTac(c) {
    var R = rastgele(41), i, cx = 1296, cy = 300, K = [], FX = 1264, FY = 352;
    /* kenar kümeleri: loblu, düzensiz bir siluet (yuvarlak-kare değil) */
    for (i = 0; i < 16; i++) {
      var a = i / 16 * TAU + R() * 0.2, m = 1 + 0.16 * Math.sin(3 * a + 0.9) + 0.07 * Math.sin(5 * a + 2.3);
      var d = (104 + R() * 26) * m;
      K.push([cx + Math.cos(a) * d * 1.2, cy + Math.sin(a) * d * (Math.sin(a) > 0.4 ? 0.66 : 0.82) - 6, (58 + R() * 22) * (0.85 + 0.25 * (m - 0.8)), R() * 6]);
    }
    for (i = 0; i < 5; i++) K.push([cx + (R() - 0.5) * 170, cy - 24 + (R() - 0.5) * 100, 72 + R() * 16, R() * 6]);
    function isik(k) { return Math.max(0, Math.min(1, ((cx - k[0]) * 0.55 + (cy - k[1])) / 260 + 0.45)); }
    for (i = 0; i < K.length; i++) yaprakKume(c, K[i][0] + 6, K[i][1] + 8, K[i][2], '#5A7057', K[i][3]);
    c.strokeStyle = '#6A4A3C'; c.lineCap = 'round';
    c.lineWidth = 22; c.beginPath(); c.moveTo(1300, 470); c.quadraticCurveTo(1280, 400, FX, FY + 10); c.stroke();
    c.lineWidth = 13; c.beginPath(); c.moveTo(FX, FY + 12); c.quadraticCurveTo(1236, 330, 1200, 300); c.stroke();
    c.lineWidth = 12; c.beginPath(); c.moveTo(FX + 2, FY + 12); c.quadraticCurveTo(1310, 330, 1380, 296); c.stroke();
    c.strokeStyle = 'rgba(255,220,180,0.24)'; c.lineWidth = 6; c.beginPath(); c.moveTo(1292, 456); c.quadraticCurveTo(1274, 398, FX - 3, FY + 8); c.stroke();
    var sira = K.slice().sort(function (p, q) { return p[1] - q[1]; });
    for (i = 0; i < sira.length; i++) {
      var k = sira[i];
      if (k[1] > cy + 40 && Math.abs(k[0] - cx) < 110) continue;
      yaprakKume(c, k[0] - 6, k[1] - 10, k[2] * 0.84, mix('#6F8A68', '#8CA27C', isik(k)), k[3] + 1);
    }
    for (i = 0; i < sira.length; i++) {
      var l = isik(sira[i]); if (l < 0.42) continue;
      yaprakKume(c, sira[i][0] - 16, sira[i][1] - 24, sira[i][2] * (0.42 + l * 0.2), mix('#94AA7E', '#AFC08C', l), sira[i][3] + 2);
    }
    c.save(); c.globalCompositeOperation = 'source-atop';
    for (i = 0; i < 220; i++) {
      var la = R() * TAU, ld = 30 + R() * 190, lx = cx + Math.cos(la) * ld * 1.15, ly = cy + Math.sin(la) * ld * 0.82;
      c.fillStyle = R() < 0.45 ? 'rgba(232,240,200,0.3)' : 'rgba(50,66,46,0.16)';
      c.beginPath(); c.ellipse(lx, ly, 6.5, 3.2, -0.6 + R() * 0.5, 0, TAU); c.fill();
    }
    var gr = c.createRadialGradient(cx - 140, cy - 150, 10, cx - 100, cy - 100, 300);
    gr.addColorStop(0, 'rgba(255,214,150,0.32)'); gr.addColorStop(1, 'rgba(255,214,150,0)'); c.fillStyle = gr; c.fillRect(cx - 340, cy - 300, 680, 640);
    var gr3 = c.createRadialGradient(cx + 150, cy + 140, 10, cx + 150, cy + 140, 260);
    gr3.addColorStop(0, 'rgba(56,44,64,0.2)'); gr3.addColorStop(1, 'rgba(56,44,64,0)'); c.fillStyle = gr3; c.fillRect(cx - 340, cy - 300, 680, 640);
    c.restore();
    /* çatal boşluğu: yaprakların arasında gölgeli bir oyuk, içinde dal çatalı ve küçük bir yuva */
    yaprakKume(c, FX, FY - 4, 44, '#4E6350', 2.2);
    c.strokeStyle = '#6A4A3C'; c.lineCap = 'round';
    c.lineWidth = 14; c.beginPath(); c.moveTo(FX + 8, FY + 44); c.lineTo(FX, FY + 6); c.stroke();
    c.lineWidth = 9; c.beginPath(); c.moveTo(FX, FY + 8); c.quadraticCurveTo(FX - 14, FY - 12, FX - 30, FY - 30); c.stroke();
    c.beginPath(); c.moveTo(FX + 1, FY + 8); c.quadraticCurveTo(FX + 16, FY - 14, FX + 32, FY - 28); c.stroke();
    c.strokeStyle = 'rgba(255,220,180,0.35)'; c.lineWidth = 3; c.beginPath(); c.moveTo(FX - 3, FY + 40); c.lineTo(FX - 4, FY + 8); c.quadraticCurveTo(FX - 16, FY - 10, FX - 30, FY - 28); c.stroke();
    c.fillStyle = '#7E5C42'; c.beginPath(); c.ellipse(FX, FY + 2, 22, 10, 0, 0, Math.PI); c.lineTo(FX - 22, FY - 1); c.closePath(); c.fill();
    c.fillStyle = '#4E3628'; elips(c, FX, FY - 1, 18, 4.5); c.fill();
    c.strokeStyle = '#B9915F'; c.lineWidth = 1.8;
    for (i = 0; i < 7; i++) { var nx = FX - 19 + i * 6; c.beginPath(); c.moveTo(nx, FY + 1 + (i % 2) * 2); c.quadraticCurveTo(nx + 5, FY + 9, nx + 10, FY + 3 + (i % 3)); c.stroke(); }
    c.strokeStyle = '#CFA978'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(FX - 22, FY - 1); c.quadraticCurveTo(FX - 29, FY - 7, FX - 27, FY - 11); c.moveTo(FX + 22, FY); c.quadraticCurveTo(FX + 30, FY - 5, FX + 31, FY - 10); c.stroke();
    /* oyuğun üst kenarını saran birkaç yaprak kümesi */
    yaprakKume(c, FX - 40, FY - 48, 22, '#8CA27C', 0.4); yaprakKume(c, FX + 36, FY - 50, 20, '#7F9873', 1.1); yaprakKume(c, FX - 2, FY - 58, 18, '#9DB386', 2.9);
  }
  /* rüzgârla çok yavaş sürüklenen karahindiba tohumları / taç yaprakları (üst yarıda; kenarda belirip kaybolur) */
  function tohumlar(c, t, tohum, tur, hiz) {
    var R = rastgele(tohum);
    for (var i = 0; i < 6; i++) {
      var y0 = 120 + R() * 380, ph = R(), sp = (14 + R() * 10) * hiz, span = W + 200;
      var x = ((ph * span + t * sp) % span) - 100, y = y0 + Math.sin(t * 0.35 + i * 1.9) * 22 + Math.sin(t * 0.13 + i) * 12;
      var a = Math.min(1, Math.min(x + 100, span - 100 - x) / 160);
      c.save(); c.globalAlpha = Math.max(0, a) * 0.85; c.translate(x, y);
      if (tur === 0) {
        c.strokeStyle = 'rgba(255,252,244,0.9)'; c.lineWidth = 1.1;
        for (var j = 0; j < 7; j++) { var aa = -Math.PI / 2 + (j - 3) * 0.32; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(aa) * 7, Math.sin(aa) * 7); c.stroke(); }
        c.strokeStyle = 'rgba(190,170,150,0.9)'; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, 7); c.stroke();
      } else {
        c.rotate(Math.sin(t * 0.8 + i * 2) * 0.9); c.fillStyle = i % 2 ? '#DCC8E8' : '#C8B2DA'; elips(c, 0, 0, 5, 2.6); c.fill();
      }
      c.restore();
    }
  }
  /* düz renkli, kenarı yaprak gibi tırtıklı küme (s: tırtık düzeni) */
  function yaprakKume(c, x, y, r, col, s) {
    c.fillStyle = col; c.beginPath(); c.arc(x, y, r * 0.8, 0, TAU); c.fill();
    var n = 9 + Math.round(r / 14);
    for (var j = 0; j < n; j++) {
      var a = j / n * TAU + s, rj = r * (0.2 + 0.07 * Math.sin(j * 2.3 + s * 3));
      c.beginPath(); c.arc(x + Math.cos(a) * r * 0.78, y + Math.sin(a) * r * 0.74, rj, 0, TAU); c.fill();
    }
  }
  function parkFeneri(c, x, yz) {
    uzunGolge(c, x, yz, 22, 200, 0.16);
    golge(c, x, yz, 34, 8, 0.3);
    kutu(c, x - 15, yz - 26, 30, 26, 7, '#5E4A5C');
    c.fillStyle = hg(c, x - 6, x + 6, ['#7A6478', '#5E4A5C', '#46364A']); c.fillRect(x - 6, yz - 214, 12, 192);
    kutu(c, x - 11, yz - 120, 22, 10, 4, '#6C566A', { icsiz: true });
    kutu(c, x - 18, yz - 222, 36, 10, 4, '#5E4A5C', { icsiz: true });
    var y = yz - 222;
    c.beginPath(); c.moveTo(x - 14, y); c.lineTo(x - 19, y - 36); c.lineTo(x + 19, y - 36); c.lineTo(x + 14, y); c.closePath();
    c.fillStyle = vg(c, y - 36, y, ['#FFF1C8', '#F6CE84']); c.fill();
    c.strokeStyle = '#5E4A5C'; c.lineWidth = 2.5; c.stroke(); c.beginPath(); c.moveTo(x, y - 36); c.lineTo(x, y); c.stroke();
    kutu(c, x - 24, y - 46, 48, 11, 5, '#5E4A5C', { icsiz: true });
    c.fillStyle = '#5E4A5C'; c.beginPath(); c.moveTo(x - 17, y - 46); c.quadraticCurveTo(x, y - 66, x + 17, y - 46); c.fill();
    kure(c, x, y - 66, 4.5, '#6E5A6C');
    var gr = c.createRadialGradient(x, y - 18, 2, x, y - 18, 60); gr.addColorStop(0, 'rgba(255,228,160,0.35)'); gr.addColorStop(1, 'rgba(255,228,160,0)');
    c.fillStyle = gr; c.fillRect(x - 60, y - 78, 120, 120);
  }
  function cit(c, x0, x1, yz) {
    var i, n = Math.round((x1 - x0) / 30);
    kutu(c, x0, yz - 56, x1 - x0, 11, 4, '#D9BE96', { icsiz: true });
    kutu(c, x0, yz - 26, x1 - x0, 11, 4, '#D9BE96', { icsiz: true });
    for (i = 0; i <= n; i++) {
      var x = x0 + i * (x1 - x0) / n, h = (i % 4 === 0) ? 92 : 80;
      c.fillStyle = 'rgba(78,48,62,0.14)'; c.fillRect(x + 6, yz - 4, 16, 6);
      c.beginPath(); c.moveTo(x - 9, yz); c.lineTo(x - 9, yz - h + 9); c.lineTo(x, yz - h); c.lineTo(x + 9, yz - h + 9); c.lineTo(x + 9, yz); c.closePath();
      c.fillStyle = hg(c, x - 9, x + 9, ['#F2DFC0', '#E2C8A0', '#C5A57E']); c.fill();
    }
  }
  function govde(c) {
    c.beginPath();
    c.moveTo(1248, 660); c.quadraticCurveTo(1272, 640, 1276, 560); c.lineTo(1284, 420); c.lineTo(1318, 420); c.lineTo(1324, 560); c.quadraticCurveTo(1330, 640, 1360, 660); c.closePath();
    c.fillStyle = hg(c, 1250, 1360, ['#A27B62', '#8A654F', '#6E4E40']); c.fill();
    c.strokeStyle = 'rgba(60,40,35,0.2)'; c.lineWidth = 2;
    for (var i = 0; i < 6; i++) { c.beginPath(); c.moveTo(1290 + i * 6, 440 + i * 30); c.quadraticCurveTo(1296 + i * 4, 500 + i * 20, 1288 + i * 5, 560 + i * 16); c.stroke(); }
    c.fillStyle = 'rgba(255,235,210,0.18)'; c.fillRect(1282, 430, 8, 200);
  }
  function cali(c, x, yz) {
    var R = rastgele(55), i, P = [];
    for (i = 0; i < 18; i++) P.push([x + (R() - 0.5) * 170, yz - 30 - R() * 90 + Math.abs(R() - 0.5) * 30, 26 + R() * 22]);
    P.sort(function (a, b) { return a[1] - b[1]; });
    for (i = 0; i < P.length; i++) kure(c, P[i][0], P[i][1], P[i][2], '#7F9673', 0.7);
    for (i = 0; i < P.length; i++) kure(c, P[i][0] - 6, P[i][1] - 6, P[i][2] * 0.7, '#97AC86', 0.9);
    for (i = 0; i < 16; i++) { var fx = x + (R() - 0.5) * 150, fy = yz - 40 - R() * 80; kure(c, fx, fy, 5, R() < 0.5 ? '#E8C8D2' : '#FBF2E4', 0.6); }
  }
  function bank(c, x, yz) {
    var ayak = '#5E4A5C';
    c.fillStyle = ayak;
    [-92, 92].forEach(function (d) { rr(c, x + d - 7, yz - 104, 14, 104, 5); c.fill(); rr(c, x + d - 20, yz - 8, 40, 9, 4); c.fill(); });
    for (var i = 0; i < 3; i++) kutu(c, x - 120, yz - 170 + i * 22, 240, 16, 7, '#C49464', { icsiz: true });
    kutu(c, x - 126, yz - 96, 252, 18, 7, '#D2A472', { icsiz: true });
    kutu(c, x - 122, yz - 80, 244, 12, 5, '#A9784E', { icsiz: true });
    c.fillStyle = 'rgba(78,48,62,0.18)'; c.fillRect(x - 118, yz - 68, 236, 8);
  }

  /* ======================================================================== MEYDAN */
  var MEYDAN = {
    nokta: { cesme: { x: 800, y: 515 }, saat: { x: 1300, y: 290 }, posta: { x: 1538, y: 540 }, birikinti: { x: 1284, y: 694 }, fener: { x: 1050, y: 372 } },
    kenar: '#5F4C62',
    bulut: [[300, 100, 0.8, 4.2], [1000, 140, 0.95, 3.4], [1600, 70, 0.7, 5]],
    arka: function (c) {
      gok(c);
      uzakKiyi(c, 420, 90, [{ tip: 'cami', x: 470, s: 0.6 }, { tip: 'cami', x: 760, s: 1.1 }, { tip: 'kule', x: 1050, s: 0.72 }]);
    },
    on: function (c) {
      var R = rastgele(61), i;
      /* korkuluk (manzara terası) */
      var yb = 548;
      c.fillStyle = vg(c, 490, yb, ['#E9D8BC', '#DCC6A6']);
      kutu(c, 360, 484, 900, 16, 6, '#EEDFC6', { icsiz: true });
      for (i = 0; i < 30; i++) {
        var bx = 376 + i * 29.5;
        c.beginPath(); c.moveTo(bx - 7, 500); c.quadraticCurveTo(bx - 12, 516, bx - 5, 530); c.lineTo(bx - 7, yb - 4); c.lineTo(bx + 7, yb - 4); c.lineTo(bx + 5, 530); c.quadraticCurveTo(bx + 12, 516, bx + 7, 500); c.closePath();
        c.fillStyle = hg(c, bx - 10, bx + 10, ['#F4E8D4', '#E2CDAE', '#C8AF8E']); c.fill();
      }
      kutu(c, 352, yb - 6, 916, 18, 6, '#E2CFB0', { icsiz: true });
      for (i = 0; i < 4; i++) kutu(c, 352 + i * 300, 470, 26, 90, 6, '#EADAC0');
      /* meydan zemini */
      c.fillStyle = vg(c, 560, 1000, ['#E4D2B6', '#D5BEA0', '#C4AA8C']); c.fillRect(0, 560, W, 440 + T);
      c.fillStyle = 'rgba(78,48,62,0.14)'; c.fillRect(352, 560, 916, 10);
      /* taş döşeme: çeşme çevresinde halkalar, dışarıda sıralar */
      kaldirim(c, 760, 1000, '#D2BC9F', '#BFA588', 9, T);
      c.save(); c.beginPath(); c.rect(0, 566, W, 194); c.clip();
      c.strokeStyle = 'rgba(140,110,90,0.18)'; c.lineWidth = 2;
      for (var y = 580; y < 760; y += 22 + (y - 560) * 0.05) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); }
      for (i = 0; i < 4; i++) { elips(c, 800, 630, 190 + i * 70, 44 + i * 20); c.stroke(); }
      c.restore();
      /* sol cumbalı ev */
      cumbaliEv(c, -40, 228, 440, 430, '#E2BF8E', { pencere: 2, isikli: true });
      solEvSusle(c);
      /* sağ: kemerli dükkânlar */
      kutu(c, 1360, 330, 260, 330, 4, '#D8B8A8', { ust: 0.1 });
      kiremitSirasi(c, 1350, 1620, 290, 30, '#C98470', 2);
      kutu(c, 1346, 324, 280, 16, 6, '#9C6E5C', { icsiz: true });
      sacakGolge(c, 1360, 340, 260, 40, 0.26);
      for (i = 0; i < 2; i++) pencere(c, 1410 + i * 110, 380, 60, 80, { kemer: true, panjur: null });
      kutu(c, 1384, 500, 96, 160, 48, '#EAD6C2', { icsiz: true });
      c.save(); rr(c, 1394, 510, 76, 150, 38); c.clip(); c.fillStyle = vg(c, 510, 660, ['#FFE2AE', '#EDB97C']); c.fillRect(1394, 510, 76, 150);
      for (var sr = 0; sr < 3; sr++) simit(c, 1432, 560 + sr * 30, 13, 0.7);
      c.restore();
      kutu(c, 1374, 486, 210, 20, 8, '#B98C78', { icsiz: true });
      /* saat kulesi */
      uzunGolge(c, 1300, 656, 150, 300, 0.2); golge(c, 1300, 656, 110, 14, 0.3);
      kontur(c, 1210, 20, 180, 650, function (c) { saatKulesi(c, 1300); });
      /* fener direği */
      uzunGolge(c, 1050, 652, 30, 260, 0.2);
      golge(c, 1050, 652, 44, 9, 0.35);
      kontur(c, 1010, 300, 80, 362, function (c) {
      kutu(c, 1030, 620, 40, 34, 8, '#5E4A5C');
      c.fillStyle = hg(c, 1040, 1060, ['#7A6478', '#5E4A5C', '#46364A']); c.fillRect(1041, 410, 18, 214);
      kutu(c, 1035, 520, 30, 12, 5, '#6C566A', { icsiz: true });
      kutu(c, 1022, 400, 56, 14, 5, '#5E4A5C', { icsiz: true });
      fenerBas(c, 1050, 400);
      }, true);
      /* posta kutusu: duvara düşen gölgesi, sıcak kenar ışığı */
      c.fillStyle = 'rgba(80,46,66,0.16)'; rr(c, 1556, 470, 64, 176, 30); c.fill();
      uzunGolge(c, 1540, 650, 80, 160, 0.2); golge(c, 1540, 650, 56, 10, 0.35);
      kontur(c, 1490, 455, 105, 205, function (c) { postaKutusu(c, 1540, 650); }, true);
      /* saksılar */
      cicekSaksi(c, 460, 562, 0.7, '#D3B2D0');
      cicekSaksi(c, 1220, 568, 0.7, '#EFD2BE');
      /* çeşme (durağan) */
      uzunGolge(c, 800, 646, 280, 180, 0.16); golge(c, 800, 652, 170, 22, 0.3);
      kontur(c, 640, 410, 320, 260, function (c) { cesme(c, 800, 652); });
      /* birikinti: saat kulesinin dibinde; içinde kulenin ve gökyüzünün yansıması */
      birikinti(c, 1284, 696, 58, 14, false, function (c) {
        c.fillStyle = vg(c, 682, 710, ['rgba(236,220,194,0.7)', 'rgba(236,220,194,0.35)']); c.fillRect(1240, 682, 110, 28);
        c.fillStyle = 'rgba(150,104,80,0.42)'; rr(c, 1288, 682, 26, 9, 4); c.fill();
        c.fillStyle = 'rgba(224,190,130,0.55)'; elips(c, 1301, 702, 11, 2.6); c.fill();
      });
      /* Kız Kulesi: denizde küçük adacık ve kule */
      kizKulesi(c, 925, 470, 0.9);
      cayBardagi(c, 182, 412, 1);
      isikla(c, 560);
    },
    canli: function (c, t) {
      /* saat yelkovanı ve akrebi (yavaş) */
      var cx = 1300, cy = 290, a1 = t * 0.05, a2 = t * 0.004 + 1.2;
      c.save(); c.translate(cx, cy); c.lineCap = 'round'; c.strokeStyle = '#4E3E52';
      c.lineWidth = 6; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.sin(a2) * 22, -Math.cos(a2) * 22); c.stroke();
      c.lineWidth = 4; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.sin(a1) * 34, -Math.cos(a1) * 34); c.stroke();
      kure(c, 0, 0, 6, '#D7A960');
      c.restore();
      buhar(c, 182, 392, t, 0.8);
      tohumlar(c, t, 77, 1, 0.7);
      /* fener */
      var n = 0.5 + 0.5 * Math.sin(t * 0.8);
      var gr = c.createRadialGradient(1050, 374, 4, 1050, 374, 120); gr.addColorStop(0, 'rgba(255,228,160,' + (0.42 + 0.12 * n) + ')'); gr.addColorStop(1, 'rgba(255,228,160,0)');
      c.fillStyle = gr; c.fillRect(920, 250, 260, 260);
      fenerBas(c, 1050, 400);
      /* çeşme suyu */
      cesmeSu(c, 800, 652, t);
      birikintiCanli(c, 1284, 696, 58, 14, t);
    }
  };
  function saatKulesi(c, x) {
    kutu(c, x - 82, 600, 164, 58, 8, '#D9C3A2');
    kutu(c, x - 66, 200, 132, 404, 6, '#EADAC0', { ust: 0.06 });
    c.strokeStyle = 'rgba(140,110,90,0.18)'; c.lineWidth = 2;
    for (var y = 380; y < 600; y += 28) { c.beginPath(); c.moveTo(x - 64, y); c.lineTo(x + 64, y); c.stroke(); }
    pencere(c, x - 20, 430, 40, 70, { kemer: true });
    kutu(c, x - 34, 524, 68, 82, 34, '#E2CDAE', { icsiz: true });
    kutu(c, x - 26, 532, 52, 74, 26, '#A8785A', { icsiz: true, isik: 0.15 });
    c.strokeStyle = 'rgba(90,55,40,0.35)'; c.lineWidth = 2; c.beginPath(); c.moveTo(x, 536); c.lineTo(x, 606); c.stroke();
    kure(c, x + 8, 574, 3.5, '#E3BA6C'); kure(c, x - 8, 574, 3.5, '#E3BA6C');
    /* saat gövdesi */
    kutu(c, x - 76, 220, 152, 140, 10, '#F2E5CE');
    golge(c, x + 4, 296, 62, 62, 0.25);
    kure(c, x, 290, 56, '#E3C389', 0.6);
    c.fillStyle = vg(c, 240, 340, ['#FFFBF2', '#F5E8D2']); c.beginPath(); c.arc(x, 290, 47, 0, TAU); c.fill();
    c.fillStyle = '#8A7488';
    for (var i = 0; i < 12; i++) { var a = i / 12 * TAU, r = i % 3 === 0 ? 5 : 3; c.beginPath(); c.arc(x + Math.sin(a) * 38, 290 - Math.cos(a) * 38, r, 0, TAU); c.fill(); }
    /* çan kulesi ve sivri çatı */
    kutu(c, x - 70, 196, 140, 14, 5, '#C9B08E', { icsiz: true });
    kutu(c, x - 56, 122, 112, 78, 6, '#EADAC0');
    for (i = 0; i < 2; i++) { c.save(); rr(c, x - 44 + i * 50, 134, 38, 60, 19); c.clip(); c.fillStyle = vg(c, 134, 194, ['#8A7A92', '#B7A4B2']); c.fillRect(x - 44 + i * 50, 134, 38, 60); c.restore(); }
    kutu(c, x - 66, 112, 132, 14, 5, '#C9B08E', { icsiz: true });
    c.beginPath(); c.moveTo(x - 62, 114); c.quadraticCurveTo(x - 20, 96, x, 38); c.quadraticCurveTo(x + 20, 96, x + 62, 114); c.closePath();
    c.fillStyle = hg(c, x - 62, x + 62, ['#8B7A98', '#6E5E80', '#544766']); c.fill();
    kure(c, x, 36, 7, '#E3BA6C');
  }
  function kizKulesi(c, x, y, s) {
    c.save(); c.translate(x, y); c.scale(s, s);
    var col = '#C2ACBE', kol = '#B49CB0';
    c.fillStyle = 'rgba(255,244,228,0.45)'; elips(c, 0, 4, 54, 5); c.fill();
    c.fillStyle = kol; c.beginPath(); c.moveTo(-50, 2); c.quadraticCurveTo(-30, -10, 0, -10); c.quadraticCurveTo(30, -10, 50, 2); c.closePath(); c.fill();
    c.fillStyle = col; c.fillRect(-34, -26, 30, 18); c.fillRect(4, -22, 26, 14);
    c.fillRect(-8, -64, 16, 56); c.fillRect(-11, -68, 22, 6);
    c.beginPath(); c.moveTo(-9, -68); c.quadraticCurveTo(-2, -76, 0, -92); c.quadraticCurveTo(2, -76, 9, -68); c.fill();
    c.fillStyle = 'rgba(255,236,190,0.6)'; c.fillRect(-3, -56, 3, 5); c.fillRect(-26, -20, 3, 4); c.fillRect(14, -17, 3, 4);
    c.restore();
  }
  function fenerBas(c, x, y) {
    /* altıgen cam fener */
    c.beginPath(); c.moveTo(x - 20, y); c.lineTo(x - 26, y - 46); c.lineTo(x + 26, y - 46); c.lineTo(x + 20, y); c.closePath();
    c.fillStyle = vg(c, y - 46, y, ['#FFF1C8', '#F6CE84']); c.fill();
    c.strokeStyle = '#5E4A5C'; c.lineWidth = 3; c.stroke(); c.beginPath(); c.moveTo(x, y - 46); c.lineTo(x, y); c.stroke();
    kutu(c, x - 32, y - 58, 64, 14, 6, '#5E4A5C', { icsiz: true });
    c.fillStyle = '#5E4A5C'; c.beginPath(); c.moveTo(x - 24, y - 58); c.quadraticCurveTo(x, y - 84, x + 24, y - 58); c.fill();
    kure(c, x, y - 82, 6, '#6E5A6C');
  }
  function postaKutusu(c, x, yz) {
    /* mürdüm gövde, pirinç kuşak (mavi değil: mavi bir ipucu rengi) */
    var gv = '#86587F', ko = '#5E3D5C', pr = '#C9A15A';
    kutu(c, x - 30, yz - 26, 60, 26, 6, ko);
    kutu(c, x - 36, yz - 150, 72, 128, 14, gv, { ust: 0.2 });
    c.fillStyle = gv; c.beginPath(); c.ellipse(x, yz - 148, 38, 26, 0, Math.PI, 0); c.fill();
    var gr = c.createRadialGradient(x - 14, yz - 166, 2, x, yz - 150, 40); gr.addColorStop(0, 'rgba(255,245,230,0.4)'); gr.addColorStop(1, 'rgba(255,245,230,0)');
    c.fillStyle = gr; c.beginPath(); c.ellipse(x, yz - 148, 38, 26, 0, Math.PI, 0); c.fill();
    kure(c, x, yz - 176, 6, pr, 0.8);
    kutu(c, x - 40, yz - 152, 80, 10, 5, pr, { icsiz: true });
    kutu(c, x - 38, yz - 40, 76, 8, 4, pr, { icsiz: true });
    /* ağız */
    rr(c, x - 24, yz - 132, 48, 12, 5); c.fillStyle = pr; c.fill();
    rr(c, x - 20, yz - 129, 40, 6, 3); c.fillStyle = '#3E2840'; c.fill();
    /* zarf resmi */
    kutu(c, x - 20, yz - 104, 40, 28, 4, '#F3DFB4', { icsiz: true });
    c.strokeStyle = '#C99F5E'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(x - 18, yz - 102); c.lineTo(x, yz - 88); c.lineTo(x + 18, yz - 102); c.stroke();
    /* pirinç parıltıları ve gövdede dikey ışık */
    c.fillStyle = 'rgba(255,240,220,0.22)'; rr(c, x - 28, yz - 140, 9, 96, 4); c.fill();
    c.fillStyle = 'rgba(255,252,236,0.95)'; c.beginPath(); c.arc(x - 3, yz - 179, 1.8, 0, TAU); c.fill();
    c.fillRect(x - 30, yz - 150, 14, 2); c.fillRect(x - 28, yz - 38, 12, 2); c.fillRect(x - 18, yz - 131, 10, 2);
  }
  /* meydanın sol evi: mor salkım, kapı, pencere saksıları, kapı önünde çay tepsili tabure */
  function solEvSusle(c) {
    var R = rastgele(73), i;
    /* pencere önü saksılar (cumba pencerelerinin altı) */
    for (i = 0; i < 2; i++) {
      var px = 64 + i * 150;
      kutu(c, px, 404, 104, 18, 5, '#C27A5E', { icsiz: true });
      for (var f = 0; f < 9; f++) kure(c, px + 8 + f * 11 + R() * 4, 400 - R() * 8, 7, f % 2 ? '#93A882' : '#A9BC95', 0.6);
      for (f = 0; f < 7; f++) kure(c, px + 12 + f * 13 + R() * 4, 396 - R() * 10, 4.5, R() < 0.5 ? '#E3B4BE' : '#F6E8DA', 0.6);
    }
    /* kapı */
    golge(c, 322, 656, 70, 8, 0.25);
    kutu(c, 268, 516, 108, 142, 52, '#F1E3CB', { icsiz: true });
    c.save(); rr(c, 280, 528, 84, 130, 42); c.clip();
    c.fillStyle = vg(c, 528, 658, ['#8A6478', '#6F4E66']); c.fillRect(280, 528, 84, 130);
    c.fillStyle = hg(c, 280, 364, ['rgba(255,240,230,0.14)', 'rgba(255,240,230,0)', 'rgba(40,20,40,0.16)']); c.fillRect(280, 528, 84, 130);
    c.beginPath(); c.arc(322, 572, 30, Math.PI, 0); c.closePath(); c.fillStyle = vg(c, 542, 572, ['#FFE6B4', '#F0B978']); c.fill();
    c.strokeStyle = '#6A4C64'; c.lineWidth = 4; c.beginPath(); c.moveTo(322, 542); c.lineTo(322, 572); c.moveTo(292, 572); c.lineTo(352, 572); c.stroke();
    kutu(c, 290, 584, 30, 66, 5, '#634660', { icsiz: true, isik: 0.12 }); kutu(c, 324, 584, 30, 66, 5, '#634660', { icsiz: true, isik: 0.12 });
    c.restore();
    kure(c, 348, 612, 4.5, '#E8BE6E');
    kutu(c, 260, 650, 124, 10, 4, '#DCC6A4', { icsiz: true });
    /* duvar feneri */
    c.strokeStyle = '#5E4A5C'; c.lineWidth = 3; c.beginPath(); c.moveTo(232, 548); c.lineTo(246, 548); c.lineTo(246, 532); c.stroke();
    kutu(c, 238, 532, 18, 28, 4, '#F6D79A', { icsiz: true }); kutu(c, 235, 527, 24, 7, 3, '#5E4A5C', { icsiz: true });
    /* mor salkım: saçaktan sarkan salkımlar ve sağ köşeden inen dal */
    c.strokeStyle = '#7E6250'; c.lineWidth = 5; c.lineCap = 'round';
    c.beginPath(); c.moveTo(-20, 222); c.bezierCurveTo(100, 236, 240, 214, 392, 230); c.bezierCurveTo(404, 300, 384, 380, 398, 470); c.stroke();
    c.lineWidth = 3; c.beginPath(); c.moveTo(398, 470); c.quadraticCurveTo(388, 520, 396, 560); c.stroke();
    function salkim(x, y, boy) {
      for (var j = 0; j < 9; j++) {
        var k = j / 8, yy = y + k * boy, w = (1 - k * 0.75) * 11;
        kure(c, x + (R() - 0.5) * w * 1.4, yy, 5.5 - k * 2, k < 0.4 ? '#B7A0C8' : (k < 0.75 ? '#C7B2D6' : '#DCCDE6'), 0.6);
      }
    }
    var LY = [[-6, 226], [30, 230], [70, 232], [112, 232], [150, 230], [196, 226], [238, 222], [282, 222], [326, 226], [366, 228]];
    for (i = 0; i < LY.length; i++) {
      yaprakKume(c, LY[i][0] + 8, LY[i][1] - 2, 16, '#8FA582', i);
      salkim(LY[i][0] + R() * 10, LY[i][1] + 6, 30 + R() * 34);
    }
    for (i = 0; i < 8; i++) {
      var vy = 250 + i * 36, vx = 394 + Math.sin(i * 1.7) * 8;
      yaprakKume(c, vx, vy, 13, i % 2 ? '#8FA582' : '#A3B694', i * 0.9);
      if (i % 2 === 0) salkim(vx - 10, vy + 6, 26 + R() * 14);
    }
  }
  function cesme(c, x, yz) {
    /* sekizgen havuzlu, ortası kubbeli küçük çeşme */
    /* havuz duvarı */
    c.beginPath(); c.moveTo(x - 140, yz - 56); c.lineTo(x - 140, yz - 14); c.ellipse(x, yz - 14, 140, 30, 0, Math.PI, 0, true); c.lineTo(x + 140, yz - 56); c.closePath();
    c.fillStyle = hg(c, x - 140, x + 140, ['#F6EBD8', '#E8D7BC', '#CDB696']); c.fill();
    c.strokeStyle = 'rgba(140,110,90,0.25)'; c.lineWidth = 2;
    for (var i = -3; i <= 3; i++) { var px = x + i * 40; c.beginPath(); c.moveTo(px, yz - 52); c.lineTo(px, yz - 14 + 28 * Math.sqrt(Math.max(0, 1 - Math.pow((px - x) / 140, 2)))); c.stroke(); }
    /* üst kenar ve su */
    elips(c, x, yz - 56, 148, 34); c.fillStyle = '#F4E9D6'; c.fill();
    elips(c, x, yz - 56, 130, 26); c.fillStyle = vg(c, yz - 82, yz - 30, ['#B5B8CC', '#CBC6D3', '#DCCFD0']); c.fill();
    c.fillStyle = 'rgba(70,50,70,0.15)'; elips(c, x, yz - 60, 128, 20); c.fill();
    /* orta sütun */
    c.fillStyle = hg(c, x - 18, x + 18, ['#F4E8D4', '#E0CCAE', '#C2A887']); c.fillRect(x - 16, yz - 160, 32, 106);
    /* üst tas */
    c.beginPath(); c.ellipse(x, yz - 158, 58, 14, 0, 0, Math.PI); c.quadraticCurveTo(x - 30, yz - 132, x, yz - 130); c.quadraticCurveTo(x + 30, yz - 132, x + 58, yz - 158); c.fillStyle = hg(c, x - 58, x + 58, ['#F6EBD8', '#E2CFB2', '#C9B092']); c.fill();
    elips(c, x, yz - 160, 58, 13); c.fillStyle = '#F4E9D6'; c.fill();
    elips(c, x, yz - 160, 48, 9); c.fillStyle = '#C3C1D2'; c.fill();
    /* kubbecik */
    c.fillStyle = hg(c, x - 12, x + 12, ['#F4E8D4', '#D8C3A4']); c.fillRect(x - 9, yz - 200, 18, 40);
    c.beginPath(); c.ellipse(x, yz - 200, 22, 18, 0, Math.PI, 0); c.fillStyle = hg(c, x - 22, x + 22, ['#A99AB6', '#7E6E93']); c.fill();
    kure(c, x, yz - 222, 5, '#E3BA6C');
  }
  function cesmeSu(c, x, yz, t) {
    /* tastan dökülen yumuşak su perdesi (çan biçimi, saydam), içinde aşağı akan ışık çizgileri; tepede küçük fıskiye */
    var i, yb = yz - 158, ya = yz - 60;
    c.save(); c.lineCap = 'round';
    function perde() {
      c.beginPath(); c.moveTo(x - 56, yb + 2);
      c.quadraticCurveTo(x - 86, yb + 26, x - 96, ya);
      c.ellipse(x, ya, 96, 16, 0, Math.PI, 0, true);
      c.quadraticCurveTo(x + 86, yb + 26, x + 56, yb + 2);
      c.ellipse(x, yb + 2, 56, 10, 0, 0, Math.PI, false);
      c.closePath();
    }
    perde();
    c.fillStyle = hg(c, x - 96, x + 96, ['rgba(238,242,252,0.5)', 'rgba(238,242,252,0.16)', 'rgba(238,242,252,0.08)', 'rgba(238,242,252,0.16)', 'rgba(238,242,252,0.42)']);
    c.fill();
    c.save(); perde(); c.clip();
    c.setLineDash([16, 26]); c.lineDashOffset = -t * 46;
    for (i = 0; i < 9; i++) {
      var u = -1 + i / 4, x0 = x + u * 54, x1 = x + u * 92;
      c.strokeStyle = 'rgba(255,255,255,' + (0.22 + 0.2 * Math.abs(u)) + ')'; c.lineWidth = 2.6;
      c.beginPath(); c.moveTo(x0, yb + 6); c.quadraticCurveTo(x + u * 84, yb + 26, x1, ya + 8); c.stroke();
    }
    c.restore();
    c.setLineDash([]);
    /* perdenin havuza değdiği yerde yumuşak köpük */
    var n = 0.5 + 0.5 * Math.sin(t * 1.7);
    c.fillStyle = 'rgba(255,253,248,' + (0.3 + 0.12 * n) + ')';
    for (i = -2; i <= 2; i++) { elips(c, x + i * 42, ya + 4 + Math.abs(i) * -3, 20 + 4 * Math.sin(t * 2 + i), 5); c.fill(); }
    /* tepedeki fıskiye: yumuşak, kalın ve saydam yaylar */
    for (i = 0; i < 3; i++) {
      var h = 16 + Math.sin(t * 2.2 + i * 2) * 3;
      c.strokeStyle = 'rgba(244,247,253,0.5)'; c.lineWidth = 5;
      c.beginPath(); c.moveTo(x, yz - 226); c.quadraticCurveTo(x + (i - 1) * 14, yz - 226 - h, x + (i - 1) * 26, yz - 204); c.stroke();
    }
    c.fillStyle = 'rgba(255,255,255,0.7)';
    for (i = 0; i < 4; i++) { var k = (t * 0.8 + i / 4) % 1, dx = (i % 2 ? 1 : -1) * (8 + k * 22); c.globalAlpha = Math.sin(k * Math.PI); c.beginPath(); c.arc(x + dx, yz - 230 - Math.sin(k * Math.PI) * 12 + k * 20, 2.4, 0, TAU); c.fill(); }
    c.globalAlpha = 1;
    /* havuzda halkalar */
    for (i = 0; i < 3; i++) {
      var k2 = (t * 0.3 + i / 3) % 1;
      c.strokeStyle = 'rgba(255,252,245,' + (0.45 * Math.sin(k2 * Math.PI)) + ')'; c.lineWidth = 2;
      elips(c, x + (i - 1) * 70 + (i === 1 ? 0 : 0), yz - 60, 14 + k2 * 34, 3 + k2 * 7); c.stroke();
    }
    c.restore();
  }

  var SAHNELER = { firin: FIRIN, park: PARK, meydan: MEYDAN };
  /* sahne eklentileri: window.SAHNE_EK[ad] = { nokta, izYeri, kenar, bulut, arka, on, canli, tac?, onPlan?, gece? }.
     Her çizimde yeniden bakılır: yükleme sırası önemli değil. */
  function ekSahne(ad) {
    try {
      var E = g.SAHNE_EK;
      if (E && ad && Object.prototype.hasOwnProperty.call(E, ad)) {
        var d = E[ad];
        if (d && typeof d.arka === 'function' && typeof d.on === 'function') return d;
      }
    } catch (e) { }
    return null;
  }
  function sahneBul(ad) { return SAHNELER[ad] || ekSahne(ad); }
  var bozukEk = {};
  function ekHata(ad, et, e) { var k = ad + '.' + et; if (bozukEk[k]) return; bozukEk[k] = 1; hata('SAHNE_EK.' + k, e); }

  /* ---------- önbellek ---------- */
  var onbellek = [];
  function tuvalYap(s, fn, ad, et) {
    /* tuval sahnenin y −T…H+T aralığını tutar; çizim sahne koordinatında yapılır */
    var cv = document.createElement('canvas'); cv.width = Math.round(W * s); cv.height = Math.round(HT * s);
    var c = cv.getContext('2d'); c.setTransform(s, 0, 0, s, 0, T * s); OLC = s;
    try { fn(c); } catch (e) { ekHata(ad || '?', et || 'cizim', e); }
    return cv;
  }
  /* görünen alt kenar (sahne birimi); süsler buraya yapışır. Bugünkü yerinin üstüne çıkmaz. */
  function altKenar() {
    var a = H;
    try { if (g.DF && typeof g.DF.altKenar === 'function') { var v = +g.DF.altKenar(); if (isFinite(v)) a = v; } } catch (e) { a = H; }
    return Math.round(Math.max(H, Math.min(H + T, a)));
  }
  /* Resimli çerçeve: ortadaki ipucu hattına taşmayan çiçekler. */
  function ciceklik(c, x, y, s, renk, seed) {
    var R = rastgele(seed);
    c.save(); c.translate(x,y); c.scale(s,s);
    golge(c,0,0,108,12,.21);
    for(var i=0;i<30;i++){
      var px=(R()-.5)*174, d=R()*24+21, a=(R()-.5)*2.3;
      c.beginPath(); c.ellipse(px,-d*.45,d*.32,d*.66,a,0,TAU);
      c.fillStyle=['#66866F','#90AE77','#B5C580','#608574','#608574'][i%5]; c.fill();
    }
    for(i=0;i<14;i++){
      c.save(); c.translate((R()-.5)*151,-18-R()*33); c.rotate(R()*4);
      var r=4+R()*5;
      for(var j=0;j<5;j++){
        c.rotate(TAU/5); elips(c,0,-r*.8,r*.57,r*.76);
        c.fillStyle=i%4?renk:'#FFF8D8'; c.fill();
      }
      kure(c,0,0,r*.55,'#F6BD58');c.restore();
    }
    c.restore();
  }
  function mahalle(c,ad,alt){
    var dy = (alt || H) - H;
    if(ad==='firin'){
      ciceklik(c,166,598,.46,'#EA8580',12); ciceklik(c,391,600,.42,'#E69B93',27);
      ciceklik(c,74,662,.92,'#EE8B88',28);
      ciceklik(c,1490,651,.89,'#B797DA',11);
    }else if(ad==='park'){
      ciceklik(c,418,519,.73,'#AF87CB',47);ciceklik(c,606,513,.66,'#E88E7D',18);
      ciceklik(c,1538,573,1.05,'#F8A98E',24);ciceklik(c,46,567,.93,'#E69FB0',31);
    }else{
      kutu(c,422,530,152,27,6,'#BB755C');kutu(c,1065,537,140,24,6,'#BC785A');
      ciceklik(c,498,544,.80,'#D07987',59);ciceklik(c,1135,551,.69,'#AF86CE',34);
    }
    ciceklik(c,24,1016+dy,1.78,ad==='park'?'#F7B38C':'#BD91C7',51);
    ciceklik(c,1567,1012+dy,1.43,ad==='meydan'?'#F5C068':'#EC9496',42);
  }

  function katman(ad, s, S) {
    var ic = !!SAHNELER[ad], alt = ic ? altKenar() : H;
    for (var i = 0; i < onbellek.length; i++) {
      var b = onbellek[i];
      if (b.ad === ad && b.s === s && b.alt === alt && b.S === S) {
        if (i) { onbellek.splice(i, 1); onbellek.unshift(b); }
        return b;
      }
    }
    var o = { ad: ad, s: s, alt: alt, S: S, T: T };
    o.arka = tuvalYap(Math.min(s, 1), S.arka, ad, 'arka');
    o.on = tuvalYap(s, function (c) { S.on(c); if (ic) mahalle(c, ad, alt); }, ad, 'on'); notlandir(o.on, true);
    if (typeof S.tac === 'function') { o.tac = tuvalYap(s, S.tac, ad, 'tac'); notlandir(o.tac, false); }
    /* tacı doğru yere (y −T, boy H+2T) basan yardımcı; eklentinin canli'si bunu çağırır */
    o.tacCiz = function (c) { if (o.tac) { c.drawImage(o.tac, 0, -T, W, HT); o.tacCizildi = true; } };
    onbellek.unshift(o);
    if (onbellek.length > 2) {
      for (var j = 2; j < onbellek.length; j++) { var x = onbellek[j]; try { x.arka.width = x.on.width = 1; if (x.tac) x.tac.width = 1; } catch (e) { } }
      onbellek.length = 2;
    }
    return o;
  }
  /* renk notu (bir kez): yumuşak ışık ile değer yapısı (açık cepheler, derin gölgeler), güneş tarafı sıcak,
     uzak taraf hafif serin. Şüpheli sırasının arkasındaki bant (y 590–840) özgün, sakin hâline yakın bırakılır. */
  function notlandir(cv, bantli) {
    try {
      var w = cv.width, h = cv.height, sx = w / W, sy = sx, oy = T * sx;
      var t = document.createElement('canvas'); t.width = w; t.height = h;
      var k = t.getContext('2d');
      k.drawImage(cv, 0, 0);
      k.globalCompositeOperation = 'multiply'; k.globalAlpha = 0.4; k.drawImage(cv, 0, 0);
      k.globalCompositeOperation = 'soft-light'; k.globalAlpha = 0.5; k.drawImage(cv, 0, 0); k.globalAlpha = 1;
      k.setTransform(sx, 0, 0, sy, 0, oy);
      var gr = k.createRadialGradient(GUNES.x, GUNES.y, 60, GUNES.x, GUNES.y, 1500);
      gr.addColorStop(0, 'rgba(255,206,140,0.6)'); gr.addColorStop(0.45, 'rgba(255,200,150,0.22)'); gr.addColorStop(1, 'rgba(60,36,80,0.3)');
      k.fillStyle = gr; k.fillRect(0, -T, W, HT);
      if (bantli) {
        /* bant: özgün katmanı yumuşak kenarlı bir maske ile geri karıştır */
        var b = document.createElement('canvas'); b.width = w; b.height = h;
        var bk = b.getContext('2d'); bk.drawImage(cv, 0, 0);
        bk.globalCompositeOperation = 'destination-in'; bk.setTransform(sx, 0, 0, sy, 0, oy);
        var m = bk.createLinearGradient(0, 560, 0, 870);
        m.addColorStop(0, 'rgba(0,0,0,0)'); m.addColorStop(0.2, 'rgba(0,0,0,0.6)'); m.addColorStop(0.8, 'rgba(0,0,0,0.6)'); m.addColorStop(1, 'rgba(0,0,0,0)');
        bk.fillStyle = m; bk.fillRect(0, -T, W, HT);
        k.globalCompositeOperation = 'source-over'; k.setTransform(1, 0, 0, 1, 0, 0); k.drawImage(b, 0, 0);
        b.width = b.height = 1;
      }
      k.setTransform(1, 0, 0, 1, 0, 0);
      k.globalCompositeOperation = 'destination-in'; k.drawImage(cv, 0, 0);
      var c = cv.getContext('2d'); c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'copy'; c.drawImage(t, 0, 0); c.restore();
      t.width = t.height = 1;
    } catch (e) { hata('SAHNE.not', e); }
  }
  function olcek(ctx) {
    var s = 1;
    try { if (ctx.getTransform) { var m = ctx.getTransform(); s = Math.sqrt(m.a * m.a + m.b * m.b); } } catch (e) { s = 1; }
    if (!(s > 0)) s = 1;
    return Math.max(1, Math.min(2, Math.ceil(s * 2 - 0.05) / 2));
  }
  function hata(et, e) { if (g.DF && g.DF.hata) g.DF.hata(et, e); else if (g.console) console.error(et, e); }

  /* ---------- ön plan ---------- */
  function tutam(c, x, y, s, t, col) {
    for (var i = -3; i <= 3; i++) {
      var sw = Math.sin(t * 0.9 + x * 0.01 + i) * 3 * s, h = (30 + (3 - Math.abs(i)) * 9) * s;
      c.fillStyle = i % 2 ? col : lit(col, 0.15);
      c.beginPath(); c.moveTo(x + i * 7 * s - 5 * s, y); c.quadraticCurveTo(x + i * 9 * s + sw * 0.5, y - h * 0.6, x + i * 12 * s + sw, y - h); c.quadraticCurveTo(x + i * 8 * s + 2 * s, y - h * 0.5, x + i * 7 * s + 5 * s, y); c.fill();
    }
  }
  /* resimli kitap sayfası: yalnız pencere en/boy oranı farklıyken (kenar şeritlerinde) görünür — resmin çevresinde
     ince krem bir pay ve şeride düşen yumuşak gölge. Sahnenin içine bir piksel bile taşmaz. */
  function sayfaKenari(c) {
    /* boyalı alanın (y −T…H+T) çevresi; yalnız ekran bundan da uzunsa (dik tutuş) ya da 16:10'dan genişse görünür */
    c.save(); c.translate(0, -T);
    var H = HT, p = 7, B = 40, i;
    c.fillStyle = 'rgba(40,24,34,0.07)';
    for (i = 1; i <= 5; i++) { var e = p + i * B / 5; c.fillRect(-e, -e + 8, W + 2 * e, e - p); c.fillRect(-e, H + p, W + 2 * e, e - p + 8); c.fillRect(-e, -p, e - p, H + 2 * p + 8); c.fillRect(W + p, -p, e - p, H + 2 * p + 8); }
    c.fillStyle = '#F3E6CE';
    c.fillRect(-p, -p, W + 2 * p, p); c.fillRect(-p, H, W + 2 * p, p); c.fillRect(-p, 0, p, H); c.fillRect(W, 0, p, H);
    c.fillStyle = 'rgba(160,120,100,0.35)';
    c.fillRect(-p, -p, W + 2 * p, 1.5); c.fillRect(-p, H + p - 1.5, W + 2 * p, 1.5); c.fillRect(-p, -p, 1.5, H + 2 * p); c.fillRect(W + p - 1.5, -p, 1.5, H + 2 * p);
    c.restore();
  }
  function vinyet(c) {
    var gr = c.createRadialGradient(W / 2, H * 0.46, H * 0.45, W / 2, H * 0.5, H * 1.02);
    gr.addColorStop(0, 'rgba(70,40,60,0)'); gr.addColorStop(1, 'rgba(70,40,60,0.26)');
    c.fillStyle = gr; c.fillRect(0, -T, W, HT);
  }

  /* ---------- ipucu resimleri ---------- */
  var ZEMIN = { tezgah: 'tahta', kapi: 'tahta', bank: 'tahta', cit: 'tahta', cuval: 'cuval', cali: 'cimen', agac: 'gok', cati: 'gok',
    saat: 'tas', posta: 'tas', fener: 'gok', cesme: 'tas', birikinti: 'camur' };
  function zemin(c, tur, x, y, r) {
    var R = rastgele(99), i;
    if (tur === 'tahta') {
      c.fillStyle = '#D9B48A'; c.fillRect(x - r, y - r, 2 * r, 2 * r);
      for (i = -3; i < 3; i++) {
        var yy = y + i * r * 0.34;
        c.fillStyle = vg(c, yy, yy + r * 0.34, [i % 2 ? '#E2BF95' : '#D6AF84', i % 2 ? '#D4AD82' : '#C9A077']); c.fillRect(x - r, yy, 2 * r, r * 0.34);
        c.fillStyle = 'rgba(110,70,45,0.25)'; c.fillRect(x - r, yy, 2 * r, 2.5);
        c.strokeStyle = 'rgba(140,95,60,0.18)'; c.lineWidth = 2;
        for (var k = 0; k < 3; k++) { c.beginPath(); var sy = yy + 8 + R() * r * 0.26; c.moveTo(x - r, sy); c.bezierCurveTo(x - r * 0.3, sy - 6, x + r * 0.3, sy + 6, x + r, sy); c.stroke(); }
      }
    } else if (tur === 'cuval') {
      c.fillStyle = '#E4CFA9'; c.fillRect(x - r, y - r, 2 * r, 2 * r);
      c.strokeStyle = 'rgba(160,120,80,0.22)'; c.lineWidth = 2;
      for (i = -r; i < r; i += 7) { c.beginPath(); c.moveTo(x - r, y + i); c.lineTo(x + r, y + i); c.stroke(); c.beginPath(); c.moveTo(x + i, y - r); c.lineTo(x + i, y + r); c.stroke(); }
      c.fillStyle = 'rgba(255,253,246,0.5)'; for (i = 0; i < 10; i++) { elips(c, x + (R() - 0.5) * 2 * r, y + (R() - 0.5) * 2 * r, 10 + R() * 20, 6 + R() * 8); c.fill(); }
    } else if (tur === 'cimen') {
      c.fillStyle = vg(c, y - r, y + r, ['#BCCB9F', '#A6BA88']); c.fillRect(x - r, y - r, 2 * r, 2 * r);
      for (i = 0; i < 40; i++) {
        var lx = x + (R() - 0.5) * 2 * r, ly = y + (R() - 0.5) * 2 * r;
        c.save(); c.translate(lx, ly); c.rotate(R() * TAU); c.fillStyle = R() < 0.5 ? 'rgba(130,155,110,0.6)' : 'rgba(205,215,175,0.6)';
        c.beginPath(); c.ellipse(0, 0, r * 0.09, r * 0.045, 0, 0, TAU); c.fill(); c.restore();
      }
    } else if (tur === 'tas') {
      c.fillStyle = '#E2D0B4'; c.fillRect(x - r, y - r, 2 * r, 2 * r);
      var h = r * 0.36;
      for (var row = -3; row < 3; row++) for (var col = -3; col < 3; col++) {
        var sx = x + col * h * 1.5 + (row % 2) * h * 0.75, sy2 = y + row * h;
        rr(c, sx + 3, sy2 + 3, h * 1.5 - 6, h - 6, h * 0.35); c.fillStyle = mix('#E9D9BF', '#CDB596', R() * 0.6); c.fill();
      }
    } else if (tur === 'camur') {
      c.fillStyle = vg(c, y - r, y + r, ['#B08D6E', '#977458']); c.fillRect(x - r, y - r, 2 * r, 2 * r);
      for (i = 0; i < 26; i++) { c.fillStyle = R() < 0.5 ? 'rgba(255,240,220,0.12)' : 'rgba(70,45,30,0.14)'; elips(c, x + (R() - 0.5) * 2 * r, y + (R() - 0.5) * 2 * r, r * (0.05 + R() * 0.12), r * (0.02 + R() * 0.05)); c.fill(); }
      c.fillStyle = 'rgba(220,210,225,0.35)'; elips(c, x + r * 0.55, y - r * 0.6, r * 0.4, r * 0.14); c.fill();
    } else if (tur === 'toprak') {
      c.fillStyle = vg(c, y - r, y + r, ['#C9A57E', '#B28D69']); c.fillRect(x - r, y - r, 2 * r, 2 * r);
      for (i = 0; i < 40; i++) kure(c, x + (R() - 0.5) * 2 * r, y + (R() - 0.5) * 2 * r, r * (0.015 + R() * 0.035), R() < 0.5 ? '#D8BC98' : '#A88462', 0.5);
    } else {
      c.fillStyle = vg(c, y - r, y + r, ['#E3CFDD', '#F5DCC8', '#FBE9D2']); c.fillRect(x - r, y - r, 2 * r, 2 * r);
      bulut(c, x - r * 0.45, y - r * 0.55, r * 0.0042 * 100 / 100 * 1.4, 0.8);
      bulut(c, x + r * 0.6, y - r * 0.1, r * 0.003 * 1.4, 0.6);
    }
  }
  /* kurdele (şapka ipucu) */
  function kurdele(c, x, y, r, col, t, golgesiz) {
    var s = r / 190, sal = Math.sin(t * 1.6) * 0.03;
    c.save(); c.translate(x, y + 10 * s); c.rotate(-0.08 + sal); c.scale(s, s);
    if (!golgesiz) golge(c, 10, 96, 150, 22, 0.3);
    var acik = lit(col, 0.35), koyu = dk(col, 0.28);
    /* kuyruklar */
    function kuyruk(d) {
      c.beginPath(); c.moveTo(d * 14, 4); c.bezierCurveTo(d * 40, 40, d * 58, 80, d * 86, 120); c.lineTo(d * 62, 116); c.lineTo(d * 48, 138);
      c.bezierCurveTo(d * 30, 90, d * 10, 50, d * -10, 12); c.closePath();
      c.fillStyle = hg(c, 0, d * 70, [col, koyu]); c.fill();
    }
    kuyruk(-1); kuyruk(1);
    /* ilmekler */
    function ilmek(d) {
      c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(d * 40, -80, d * 140, -70, d * 128, 0); c.bezierCurveTo(d * 120, 50, d * 50, 40, 0, 0); c.closePath();
      var gr = c.createLinearGradient(0, -70, 0, 40); gr.addColorStop(0, acik); gr.addColorStop(0.5, col); gr.addColorStop(1, koyu); c.fillStyle = gr; c.fill();
      c.beginPath(); c.moveTo(d * 10, -2); c.bezierCurveTo(d * 40, -40, d * 96, -36, d * 104, -6); c.bezierCurveTo(d * 70, -20, d * 40, -16, d * 10, -2); c.fillStyle = dk(col, 0.4); c.globalAlpha = 0.5; c.fill(); c.globalAlpha = 1;
      c.strokeStyle = 'rgba(255,255,250,0.55)'; c.lineWidth = 6; c.lineCap = 'round';
      c.beginPath(); c.moveTo(d * 40, -46); c.quadraticCurveTo(d * 80, -60, d * 112, -36); c.stroke();
    }
    ilmek(-1); ilmek(1);
    /* düğüm */
    rr(c, -22, -26, 44, 50, 16); c.fillStyle = vg(c, -26, 24, [acik, col, koyu]); c.fill();
    c.fillStyle = 'rgba(255,255,250,0.45)'; rr(c, -14, -20, 12, 30, 6); c.fill();
    c.restore();
  }
  /* şapka bandı (şapka ipucu): renkli kurdele bir şapkanın etrafına sarılı durur; şapkanın kendisi yalnız kesik çizgili,
     saydam bir "hayalet" — "bu kurdele bu renk bir şapkadan" diye okunur */
  function sapkaBandi(c, x, y, r, col, t) {
    var sal = Math.sin(t * 1.4) * 0.025, bx = 0, by = r * 0.16, rx = r * 0.46, ry = r * 0.13, bh = r * 0.15;
    var acik = lit(col, 0.32), koyu = dk(col, 0.3);
    c.save(); c.translate(x, y); c.rotate(-0.06 + sal);
    golge(c, r * 0.04, by + r * 0.3, r * 0.86, r * 0.12, 0.28);
    var kes = [r * 0.07, r * 0.05];
    /* hayalet siper */
    elips(c, bx, by + bh * 0.5 + r * 0.03, r * 0.84, r * 0.25);
    c.fillStyle = 'rgba(255,250,240,0.22)'; c.fill();
    c.setLineDash(kes); c.strokeStyle = 'rgba(255,253,246,0.85)'; c.lineWidth = r * 0.026; c.stroke(); c.setLineDash([]);
    /* bandın arka yarısı */
    c.beginPath(); c.ellipse(bx, by - bh / 2, rx, ry, 0, Math.PI, 0); c.lineTo(bx + rx, by + bh / 2); c.ellipse(bx, by + bh / 2, rx, ry, 0, 0, Math.PI, true); c.closePath();
    c.fillStyle = koyu; c.fill();
    /* hayalet tepe */
    c.beginPath(); c.moveTo(bx - rx, by - bh / 2);
    c.bezierCurveTo(bx - rx * 1.02, by - r * 0.62, bx - rx * 0.5, by - r * 0.7, bx, by - r * 0.68);
    c.bezierCurveTo(bx + rx * 0.5, by - r * 0.7, bx + rx * 1.02, by - r * 0.62, bx + rx, by - bh / 2);
    c.ellipse(bx, by - bh / 2, rx, ry, 0, 0, Math.PI, false); c.closePath();
    c.fillStyle = 'rgba(255,250,240,0.3)'; c.fill();
    c.setLineDash(kes); c.strokeStyle = 'rgba(255,253,246,0.85)'; c.lineWidth = r * 0.026; c.stroke(); c.setLineDash([]);
    /* bandın ön yarısı (gerçek, renkli) */
    c.beginPath(); c.ellipse(bx, by - bh / 2, rx, ry, 0, Math.PI, 0, true); c.lineTo(bx + rx, by + bh / 2); c.ellipse(bx, by + bh / 2, rx, ry, 0, 0, Math.PI, false); c.closePath();
    c.fillStyle = hg(c, bx - rx, bx + rx, [col, lit(col, 0.16), col, koyu]); c.fill();
    c.strokeStyle = rgba(koyu, 0.6); c.lineWidth = r * 0.012;
    c.beginPath(); c.ellipse(bx, by - bh / 2 + r * 0.02, rx, ry, 0, Math.PI * 0.08, Math.PI * 0.92); c.stroke();
    c.beginPath(); c.ellipse(bx, by + bh / 2 - r * 0.02, rx, ry, 0, Math.PI * 0.08, Math.PI * 0.92); c.stroke();
    c.strokeStyle = 'rgba(255,255,250,0.45)'; c.lineWidth = r * 0.02;
    c.beginPath(); c.ellipse(bx, by - bh * 0.15, rx * 0.98, ry, 0, Math.PI * 0.55, Math.PI * 0.85); c.stroke();
    c.restore();
    /* yandaki fiyonk */
    kurdele(c, x - rx * 0.62, y + by + ry * 0.55, r * 0.4, col, t, true);
  }
  /* atkı parçası (atkı ipucu): kenarı püsküllü örgü bir parça, üstünden çözülen yün ipliği */
  function atkiParcasi(c, x, y, r, col, t) {
    var i, j, w = r * 0.56, v0 = -r * 0.42, v1 = r * 0.4, acik = lit(col, 0.32), koyu = dk(col, 0.32);
    var ox = x - r * 0.1, oy = y + r * 0.1, aci = -0.5 + Math.sin(t * 1.2) * 0.02;
    /* sökülen iplik (ekran koordinatında; merceğin içinde kalır) */
    var ca = Math.cos(aci), sa = Math.sin(aci), u0 = w * 0.12, v00 = v0 - r * 0.01;
    var px0 = ox + u0 * ca - v00 * sa, py0 = oy + u0 * sa + v00 * ca, dal = Math.sin(t * 1.3) * r * 0.015;
    function ip() {
      c.beginPath(); c.moveTo(px0, py0);
      c.bezierCurveTo(px0 + r * 0.02, py0 - r * 0.3, x + r * 0.28, y - r * 0.86 + dal, x + r * 0.36, y - r * 0.6);
      c.bezierCurveTo(x + r * 0.42, y - r * 0.42, x + r * 0.16, y - r * 0.4, x + r * 0.24, y - r * 0.56);
      c.bezierCurveTo(x + r * 0.34, y - r * 0.74, x + r * 0.56, y - r * 0.5 + dal, x + r * 0.66, y - r * 0.3);
    }
    c.save(); c.translate(r * 0.02, r * 0.04); ip(); c.strokeStyle = 'rgba(70,40,50,0.18)'; c.lineWidth = r * 0.06; c.lineCap = 'round'; c.stroke(); c.restore();
    c.save(); c.translate(ox, oy); c.rotate(aci);
    golge(c, r * 0.08, r * 0.1, r * 0.44, r * 0.62, 0.3);
    /* püsküller */
    c.lineCap = 'round';
    for (i = 0; i < 6; i++) {
      var px = -w / 2 + w * (i + 0.5) / 6, sw = Math.sin(t * 1.5 + i) * r * 0.01;
      c.strokeStyle = koyu; c.lineWidth = r * 0.055; c.beginPath(); c.moveTo(px, v1 - r * 0.02); c.quadraticCurveTo(px + sw, v1 + r * 0.1, px + sw * 2 + (i - 2.5) * r * 0.014, v1 + r * 0.21); c.stroke();
      c.strokeStyle = col; c.lineWidth = r * 0.036; c.beginPath(); c.moveTo(px, v1 - r * 0.02); c.quadraticCurveTo(px + sw, v1 + r * 0.1, px + sw * 2 + (i - 2.5) * r * 0.014, v1 + r * 0.2); c.stroke();
    }
    /* örgü gövde: üst kenar sökük (dalgalı) */
    function govdeYol() {
      c.beginPath(); c.moveTo(-w / 2, v1);
      c.lineTo(-w / 2 - r * 0.012, v0 + r * 0.04);
      for (i = 0; i <= 6; i++) c.lineTo(-w / 2 + w * i / 6, v0 + (i % 2 ? -r * 0.03 : r * 0.025));
      c.lineTo(w / 2 + r * 0.012, v1); c.closePath();
    }
    govdeYol(); c.fillStyle = hg(c, -w / 2, w / 2, [acik, col, col, koyu]); c.fill();
    c.save(); govdeYol(); c.clip();
    /* örgü: iri "V" ilmekler, 3 sütun */
    var sat = r * 0.11, sut = w / 3;
    for (j = 0; j < 3; j++) for (i = 0; v0 + i * sat < v1 + sat; i++) {
      var cx2 = -w / 2 + sut * (j + 0.5), cy2 = v0 + i * sat;
      c.strokeStyle = rgba(koyu, 0.75); c.lineWidth = sut * 0.2;
      c.beginPath(); c.moveTo(cx2 - sut * 0.4, cy2 - sat * 0.2); c.quadraticCurveTo(cx2 - sut * 0.1, cy2 + sat * 0.25, cx2, cy2 + sat * 0.5); c.quadraticCurveTo(cx2 + sut * 0.1, cy2 + sat * 0.25, cx2 + sut * 0.4, cy2 - sat * 0.2); c.stroke();
      c.strokeStyle = rgba(acik, 0.8); c.lineWidth = sut * 0.08;
      c.beginPath(); c.moveTo(cx2 - sut * 0.36, cy2 - sat * 0.28); c.quadraticCurveTo(cx2 - sut * 0.12, cy2 + sat * 0.1, cx2 - sut * 0.03, cy2 + sat * 0.34); c.stroke();
      c.beginPath(); c.moveTo(cx2 + sut * 0.36, cy2 - sat * 0.28); c.quadraticCurveTo(cx2 + sut * 0.12, cy2 + sat * 0.1, cx2 + sut * 0.03, cy2 + sat * 0.34); c.stroke();
    }
    c.fillStyle = hg(c, -w / 2, w / 2, ['rgba(255,250,240,0.14)', 'rgba(255,250,240,0)', 'rgba(50,30,50,0.22)']); c.fillRect(-w, v0 - r * 0.1, w * 2, v1 - v0 + r * 0.2);
    c.restore();
    c.restore();
    /* iplik */
    c.lineCap = 'round';
    ip(); c.strokeStyle = koyu; c.lineWidth = r * 0.062; c.stroke();
    ip(); c.strokeStyle = col; c.lineWidth = r * 0.044; c.stroke();
    c.save(); c.translate(-r * 0.006, -r * 0.01); ip(); c.strokeStyle = rgba(acik, 0.7); c.lineWidth = r * 0.014; c.stroke(); c.restore();
    var ex = x + r * 0.66, ey = y - r * 0.3;
    for (var k = 0; k < 5; k++) {
      var aa = 0.6 + k * 0.28; c.strokeStyle = k % 2 ? col : acik; c.lineWidth = r * 0.014;
      c.beginPath(); c.moveTo(ex, ey); c.quadraticCurveTo(ex + Math.cos(aa) * r * 0.04, ey + Math.sin(aa) * r * 0.04 - r * 0.01, ex + Math.cos(aa) * r * 0.08, ey + Math.sin(aa) * r * 0.08); c.stroke();
    }
  }
  /* yün yumağı ve ondan çözülen iplik (eski atkı resmi; yedek) */
  function iplik(c, x, y, r, col, t) {
    var s = r / 190, i;
    c.save(); c.translate(x, y); c.scale(s, s);
    var P = [[-150, -70], [-120, 10], [-60, 40], [-20, -10], [-60, -40], [-80, 10], [-30, 66], [30, 62]];
    function nokta(u) {
      var n = P.length - 1, f = Math.min(n - 1e-6, u * n), j = Math.floor(f), k = f - j;
      var a = P[Math.max(0, j - 1)], b = P[j], cc = P[j + 1], d = P[Math.min(n, j + 2)];
      function cr(p0, p1, p2, p3) { return 0.5 * ((2 * p1) + (-p0 + p2) * k + (2 * p0 - 5 * p1 + 4 * p2 - p3) * k * k + (-p0 + 3 * p1 - 3 * p2 + p3) * k * k * k); }
      return [cr(a[0], b[0], cc[0], d[0]), cr(a[1], b[1], cc[1], d[1])];
    }
    var pts = [], N = 120;
    for (i = 0; i <= N; i++) { var p = nokta(i / N); p[1] += Math.sin(t * 1.3 + i * 0.06) * 1.5 * (1 - i / N); pts.push(p); }
    function yol() { c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (var j = 1; j < pts.length; j++) c.lineTo(pts[j][0], pts[j][1]); }
    c.lineCap = 'round'; c.lineJoin = 'round';
    c.save(); c.translate(5, 10); yol(); c.strokeStyle = 'rgba(70,40,50,0.2)'; c.lineWidth = 18; c.stroke(); c.restore();
    yol(); c.strokeStyle = dk(col, 0.22); c.lineWidth = 17; c.stroke();
    yol(); c.strokeStyle = col; c.lineWidth = 13; c.stroke();
    c.save(); c.translate(-2, -3); yol(); c.strokeStyle = lit(col, 0.35); c.lineWidth = 4; c.globalAlpha = 0.7; c.stroke(); c.restore();
    c.strokeStyle = dk(col, 0.3); c.lineWidth = 2.5; c.globalAlpha = 0.55;
    for (i = 1; i < N; i += 2) {
      var a = pts[i], b = pts[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], L = Math.sqrt(dx * dx + dy * dy) || 1, nx = -dy / L, ny = dx / L;
      c.beginPath(); c.moveTo(a[0] + nx * 6 - dx / L * 3, a[1] + ny * 6 - dy / L * 3); c.lineTo(a[0] - nx * 6 + dx / L * 3, a[1] - ny * 6 + dy / L * 3); c.stroke();
    }
    c.globalAlpha = 1;
    /* tüylü serbest uç */
    var e = pts[0];
    for (var k = 0; k < 7; k++) {
      var aa = -2.2 + k * 0.22; c.strokeStyle = k % 2 ? col : lit(col, 0.25); c.lineWidth = 2.5;
      c.beginPath(); c.moveTo(e[0], e[1]); c.quadraticCurveTo(e[0] + Math.cos(aa) * 10, e[1] + Math.sin(aa) * 10 + 3, e[0] + Math.cos(aa) * 20, e[1] + Math.sin(aa) * 20); c.stroke();
    }
    /* yumak */
    var bx = 92, by = 40, br = 78;
    golge(c, bx + 10, by + br * 0.9, br * 1.05, 18, 0.35);
    kure(c, bx, by, br, col, 1.1);
    c.save(); c.beginPath(); c.arc(bx, by, br, 0, TAU); c.clip();
    c.lineCap = 'round';
    var sar = [[0.5, 0.9], [-0.7, 0.8], [1.4, 0.95], [0.1, 0.6], [-1.1, 0.55]];
    for (i = 0; i < sar.length; i++) {
      c.save(); c.translate(bx, by); c.rotate(sar[i][0]); c.scale(1, sar[i][1]);
      for (var m = -3; m <= 3; m++) {
        c.strokeStyle = dk(col, 0.28); c.globalAlpha = 0.55; c.lineWidth = 4.5;
        c.beginPath(); c.ellipse(0, m * 18, br * 1.02, br * 0.32, 0, 0.15, Math.PI - 0.15); c.stroke();
        c.strokeStyle = lit(col, 0.3); c.globalAlpha = 0.45; c.lineWidth = 2.5;
        c.beginPath(); c.ellipse(0, m * 18 - 3, br * 1.02, br * 0.32, 0, 0.3, Math.PI - 0.3); c.stroke();
      }
      c.restore();
    }
    c.globalAlpha = 1;
    var gr = c.createRadialGradient(bx - br * 0.4, by - br * 0.45, 4, bx, by, br);
    gr.addColorStop(0, 'rgba(255,250,240,0.35)'); gr.addColorStop(0.5, 'rgba(255,250,240,0)'); gr.addColorStop(1, 'rgba(50,30,50,0.3)');
    c.fillStyle = gr; c.fillRect(bx - br, by - br, br * 2, br * 2);
    c.restore();
    /* yumaktan çıkan uç ipliği yumağa bağla */
    c.restore();
  }
  /* çamurda pati izi: basılmış çukur (koyu iç, altta ışık alan kenar) */
  function pati(c, x, y, s, a) {
    c.save(); c.translate(x, y); c.rotate(a || 0); c.scale(s, s);
    function cukur(yolFn) {
      c.save(); c.translate(0, 3); yolFn(); c.fillStyle = 'rgba(235,205,175,0.55)'; c.fill(); c.restore();
      yolFn(); c.fillStyle = '#5E4332'; c.fill();
      c.save(); yolFn(); c.clip();
      c.translate(0, 6); c.globalCompositeOperation = 'source-atop'; yolFn(); c.fillStyle = '#7A5A44'; c.fill();
      c.restore();
    }
    function yastik() { c.beginPath(); c.moveTo(-36, 22); c.bezierCurveTo(-44, -6, -18, -22, 0, -22); c.bezierCurveTo(18, -22, 44, -6, 36, 22); c.bezierCurveTo(30, 40, -30, 40, -36, 22); c.closePath(); }
    cukur(yastik);
    [[-42, -44, -0.45], [-15, -64, -0.14], [15, -64, 0.14], [42, -44, 0.45]].forEach(function (p) {
      cukur(function () { c.beginPath(); c.ellipse(p[0], p[1], 12.5, 16, p[2], 0, TAU); });
    });
    c.restore();
  }
  /* çamurdaki tanıdık boy ölçüleri: her iki resimde AYNI boyda bir yaprak ve bir çakıl taşı */
  function camurYaprak(c, x, y, s, a) {
    c.save(); c.translate(x, y); c.rotate(a); c.scale(s, s);
    c.fillStyle = 'rgba(60,40,30,0.25)'; c.beginPath(); c.ellipse(3, 4, 34, 15, 0, 0, TAU); c.fill();
    c.beginPath(); c.moveTo(-34, 0); c.quadraticCurveTo(-6, -22, 34, 0); c.quadraticCurveTo(-6, 22, -34, 0); c.closePath();
    c.fillStyle = hg(c, -34, 34, ['#D9B865', '#C9993E', '#B07E34']); c.fill();
    c.strokeStyle = 'rgba(120,80,30,0.7)'; c.lineWidth = 2.2; c.beginPath(); c.moveTo(-40, 1); c.lineTo(28, 0); c.stroke();
    c.lineWidth = 1.5; for (var i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(i * 10, 0); c.lineTo(i * 10 + 8, i % 2 ? -11 : 11); c.stroke(); }
    c.restore();
  }
  function izResmi(c, x, y, r, buyuk, t) {
    var s = r / 190;
    if (buyuk) {
      /* kocaman: merceği doldurur; yanındaki yaprak onun yanında küçücük kalır */
      pati(c, x + 6 * s, y + 30 * s, 2.25 * s, -0.08);
      camurYaprak(c, x - 120 * s, y - 112 * s, s, -0.5);
      kure(c, x + 128 * s, y + 104 * s, 11 * s, '#B9A898', 0.8);
    } else {
      /* minicik: yaprağın yanında yürüyen dört küçük iz; yaprak izlerden büyük */
      var hl = c.createRadialGradient(x, y, 4 * s, x, y, 120 * s);
      hl.addColorStop(0, 'rgba(255,236,206,0.3)'); hl.addColorStop(1, 'rgba(255,236,206,0)');
      c.fillStyle = hl; c.beginPath(); c.arc(x, y, 120 * s, 0, TAU); c.fill();
      camurYaprak(c, x - 30 * s, y - 6 * s, s, -0.5);
      kure(c, x + 66 * s, y - 70 * s, 11 * s, '#B9A898', 0.8);
      var IZ = [[-96, 92, 0.75], [-52, 96, 0.75], [30, 50, 0.75], [64, 36, 0.75]];
      for (var i = 0; i < IZ.length; i++) pati(c, x + IZ[i][0] * s, y + IZ[i][1] * s - (i % 2) * 18 * s, 0.3 * s, 1.1);
    }
    c.fillStyle = 'rgba(255,248,235,' + (0.18 + 0.08 * Math.sin(t * 1.5)) + ')'; elips(c, x - r * 0.5, y + r * 0.55, r * 0.22, r * 0.05); c.fill();
  }
  /* tanık kuş (KARAKTER yoksa kendi serçemiz) */
  function kendiKus(c, x, y, s, t, konus) {
    c.save(); c.translate(x, y); c.scale(s, s);
    var n = Math.sin(t * 2.2) * 2;
    golge(c, 0, 4, 46, 8, 0.25);
    /* kuyruk */
    c.fillStyle = '#8C6448'; c.beginPath(); c.moveTo(-30, -26); c.lineTo(-62, -40); c.lineTo(-58, -26); c.lineTo(-30, -16); c.fill();
    /* gövde */
    var gr = c.createRadialGradient(-10, -50 + n, 4, 0, -36 + n, 46); gr.addColorStop(0, '#D6A57A'); gr.addColorStop(0.7, '#B07E58'); gr.addColorStop(1, '#8E6044');
    c.fillStyle = gr; elips(c, 0, -34 + n, 40, 32); c.fill();
    c.fillStyle = '#F6E6CC'; elips(c, 10, -24 + n, 24, 20); c.fill();
    /* kanat */
    c.fillStyle = '#9A6A4A'; c.beginPath(); c.ellipse(-8, -36 + n, 24, 15, -0.35, 0, TAU); c.fill();
    c.strokeStyle = 'rgba(255,235,210,0.4)'; c.lineWidth = 2; for (var i = 0; i < 3; i++) { c.beginPath(); c.moveTo(-26 + i * 8, -32 + n); c.lineTo(-14 + i * 8, -26 + n); c.stroke(); }
    /* baş */
    kure(c, 22, -66 + n, 24, '#B88560');
    c.fillStyle = '#F6E6CC'; elips(c, 28, -56 + n, 14, 9); c.fill();
    /* göz */
    c.fillStyle = '#2E2430'; c.beginPath(); c.arc(30, -70 + n, 5.5, 0, TAU); c.fill();
    c.fillStyle = '#FFFFFF'; c.beginPath(); c.arc(32, -72 + n, 2, 0, TAU); c.fill();
    c.fillStyle = 'rgba(230,150,140,0.5)'; elips(c, 36, -60 + n, 5, 3); c.fill();
    /* gaga */
    var ag = konus ? (Math.sin(t * 9) * 0.5 + 0.5) * 5 : 0;
    c.fillStyle = '#E9B45C'; c.beginPath(); c.moveTo(42, -70 + n); c.lineTo(58, -66 + n - ag * 0.3); c.lineTo(42, -62 + n); c.fill();
    c.fillStyle = '#D69A44'; c.beginPath(); c.moveTo(42, -63 + n); c.lineTo(55, -62 + n + ag); c.lineTo(42, -58 + n + ag * 0.5); c.fill();
    /* ayaklar */
    c.strokeStyle = '#C98E54'; c.lineWidth = 3; c.lineCap = 'round';
    c.beginPath(); c.moveTo(-6, -4); c.lineTo(-8, 2); c.moveTo(10, -4); c.lineTo(10, 2); c.stroke();
    c.restore();
  }
  function kusCiz(c, x, y, s, t, poz) {
    var K = g.KARAKTER;
    if (K && typeof K.kus === 'function') {
      try { c.save(); c.translate(x, y); c.scale(s, s); K.kus(c, 0, 0, t, { poz: poz, k: 0, yon: 1 }); c.restore(); return; }
      catch (e) { c.restore(); hata('SAHNE.kus', e); }
    }
    kendiKus(c, x, y, s * 1.25, t, poz === 'konus');
  }
  /* KARAKTER.ozellikCiz yoksa basit resimler */
  function kendiOzellik(c, oz, deger, x, y, r, t) {
    var col = IPR[deger] || '#B9926A';
    if (oz === 'sapka') {
      golge(c, x, y + r * 0.45, r * 0.8, r * 0.12, 0.25);
      c.fillStyle = dk(col, 0.1); elips(c, x, y + r * 0.3, r * 0.85, r * 0.2); c.fill();
      c.beginPath(); c.moveTo(x - r * 0.5, y + r * 0.3); c.bezierCurveTo(x - r * 0.55, y - r * 0.6, x + r * 0.55, y - r * 0.6, x + r * 0.5, y + r * 0.3); c.closePath();
      c.fillStyle = vg(c, y - r * 0.5, y + r * 0.3, [lit(col, 0.3), col]); c.fill();
      c.fillStyle = dk(col, 0.25); c.fillRect(x - r * 0.5, y + r * 0.08, r, r * 0.14);
    } else if (oz === 'atki') {
      c.lineCap = 'round'; c.strokeStyle = col; c.lineWidth = r * 0.32;
      c.beginPath(); c.moveTo(x - r * 0.6, y - r * 0.2); c.quadraticCurveTo(x, y + r * 0.2, x + r * 0.6, y - r * 0.2); c.stroke();
      c.lineWidth = r * 0.26; c.beginPath(); c.moveTo(x + r * 0.3, y); c.lineTo(x + r * 0.4, y + r * 0.65); c.stroke();
    } else if (oz === 'gozluk') {
      c.strokeStyle = '#4E3E52'; c.lineWidth = r * 0.1;
      c.fillStyle = 'rgba(220,235,250,0.6)';
      [-1, 1].forEach(function (d) { c.beginPath(); c.arc(x + d * r * 0.4, y, r * 0.3, 0, TAU); c.fill(); c.stroke(); });
      c.beginPath(); c.moveTo(x - r * 0.12, y - r * 0.05); c.quadraticCurveTo(x, y - r * 0.18, x + r * 0.12, y - r * 0.05); c.stroke();
    } else if (oz === 'boy') {
      pati(c, x, y, (deger === 'buyuk' ? 0.9 : 0.4) * r / 90, 0);
    } else {
      kure(c, x, y, r * 0.6, '#C9A27E');
      c.fillStyle = '#2E2430'; c.beginPath(); c.arc(x - r * 0.2, y - r * 0.1, r * 0.07, 0, TAU); c.arc(x + r * 0.2, y - r * 0.1, r * 0.07, 0, TAU); c.fill();
    }
  }
  function ozellik(c, oz, deger, x, y, r, t) {
    var K = g.KARAKTER;
    if (K && typeof K.ozellikCiz === 'function') {
      try { c.save(); K.ozellikCiz(c, oz, deger, x, y, r, t); c.restore(); return; } catch (e) { c.restore(); hata('SAHNE.ozellik', e); }
    }
    c.save(); kendiOzellik(c, oz, deger, x, y, r, t); c.restore();
  }
  function balon(c, x, y, r, kx, ky) {
    c.save();
    c.shadowColor = 'rgba(70,40,60,0.22)'; c.shadowBlur = r * 0.18; c.shadowOffsetY = r * 0.06;
    c.fillStyle = '#FFFBF2';
    c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
    c.beginPath(); c.moveTo(x - r * 0.55, y + r * 0.62); c.quadraticCurveTo(x - r * 0.75, y + r * 1.0, kx, ky); c.quadraticCurveTo(x - r * 0.2, y + r * 0.95, x - r * 0.1, y + r * 0.9); c.fill();
    c.restore();
    c.strokeStyle = 'rgba(200,170,150,0.35)'; c.lineWidth = 3; c.beginPath(); c.arc(x, y, r - 6, 0, TAU); c.stroke();
  }
  function tanikResmi(c, ip, x, y, r, t) {
    var bx = x + r * 0.2, by = y - r * 0.2, br = r * 0.5;
    kusCiz(c, x - r * 0.52, y + r * 0.66, r / 122, t, 'konus');
    balon(c, bx, by, br, x - r * 0.3, y + r * 0.08);
    ozellik(c, ip.ozellik, ip.deger, bx, by, br * 0.72, t);
    if (ip.degil) {
      c.save(); c.lineCap = 'round';
      c.strokeStyle = 'rgba(255,255,255,0.8)'; c.lineWidth = br * 0.2;
      c.beginPath(); c.moveTo(bx - br * 0.62, by - br * 0.62); c.lineTo(bx + br * 0.62, by + br * 0.62); c.stroke();
      c.strokeStyle = 'rgba(224,73,63,0.88)'; c.lineWidth = br * 0.13;
      c.beginPath(); c.moveTo(bx - br * 0.62, by - br * 0.62); c.lineTo(bx + br * 0.62, by + br * 0.62); c.stroke();
      c.restore();
    }
  }
  function nota(c, x, y, s, col, cift) {
    c.save(); c.translate(x, y); c.scale(s, s); c.fillStyle = col; c.strokeStyle = col; c.lineWidth = 5; c.lineCap = 'round';
    c.beginPath(); c.ellipse(0, 0, 11, 8, -0.4, 0, TAU); c.fill();
    c.beginPath(); c.moveTo(9, -3); c.lineTo(9, -46); c.stroke();
    if (cift) { c.beginPath(); c.ellipse(34, -8, 11, 8, -0.4, 0, TAU); c.fill(); c.beginPath(); c.moveTo(43, -11); c.lineTo(43, -54); c.stroke(); c.lineWidth = 8; c.beginPath(); c.moveTo(9, -46); c.lineTo(43, -54); c.stroke(); }
    else { c.beginPath(); c.moveTo(9, -46); c.quadraticCurveTo(26, -38, 22, -22); c.stroke(); }
    c.restore();
  }
  function sesResmi(c, ip, x, y, r, t) {
    /* kuş solda oturur, sese doğru eğilip başını yana yatırır (dinler); sağ üstten gelen notalar ve ses dalgaları
       daralarak tam kulağına varır ve orada kaybolur */
    var bs = r / 100, kx = x - r * 0.46, ky = y + r * 0.66, egim = 0.17, i;
    var ce = Math.cos(egim), se = Math.sin(egim), lx = 9, ly = -51;
    var hx = kx + (lx * ce - ly * se) * bs, hy = ky + (lx * se + ly * ce) * bs;
    var sx = x + r * 0.86, sy = y - r * 0.42, yon = Math.atan2(sy - hy, sx - hx);
    var gr = c.createRadialGradient(hx, hy, 2, hx, hy, r * 0.34);
    gr.addColorStop(0, 'rgba(255,240,200,0.6)'); gr.addColorStop(1, 'rgba(255,240,200,0)');
    c.fillStyle = gr; c.beginPath(); c.arc(hx, hy, r * 0.34, 0, TAU); c.fill();
    c.save(); c.translate(kx, ky); c.rotate(egim); kusCiz(c, 0, 0, bs, t, 'otur'); c.restore();
    c.save(); c.lineCap = 'round';
    var bas = 18 * bs;
    for (i = 0; i < 3; i++) {
      var k = 1 - ((t * 0.35 + i / 3) % 1), rad = bas * 0.95 + k * r * 0.6;
      var a = Math.min(1, (1 - k) * 4) * Math.min(1, k * 14);
      c.strokeStyle = 'rgba(122,78,126,' + (0.8 * a) + ')'; c.lineWidth = r * (0.03 + 0.012 * k);
      var yay = 0.38 + 0.12 * k;
      c.beginPath(); c.arc(hx, hy, rad, yon - yay, yon + yay); c.stroke();
    }
    c.restore();
    var N = [['#7A4E7E', false, 1.2], ['#B3824A', true, 1.0], ['#9C6AA0', false, 0.95]];
    for (i = 0; i < 3; i++) {
      var k2 = (t * 0.2 + i / 3) % 1, a2 = Math.sin(k2 * Math.PI);
      var nx0 = x + r * 0.86, ny0 = y - r * (0.62 - i * 0.2), ex = hx + Math.cos(yon) * r * 0.36, ey = hy + Math.sin(yon) * r * 0.36;
      var nx = nx0 + (ex - nx0) * k2, ny = ny0 + (ey - ny0) * k2 + Math.sin(k2 * TAU + i) * r * 0.04;
      c.save(); c.globalAlpha = Math.min(1, a2 * 1.4); nota(c, nx, ny, r / 190 * N[i][2] * (0.8 + 0.2 * a2), N[i][0], N[i][1]); c.restore();
    }
  }

  /* ---------- genel arayüz ---------- */
  var SAHNE = {};
  var susRenk=['#F48572','#F9C968','#85C9B8','#C892BA','#F0A878','#89AFDA'];
  function hale(c,x,y,r,a){
    var z=c.createRadialGradient(x,y,0,x,y,r);
    z.addColorStop(0,'rgba(255,233,142,'+a+')');z.addColorStop(1,'rgba(255,168,70,0)');
    c.fillStyle=z;c.fillRect(x-r,y-r,r*2,r*2);
  }
  function susler(c,t,x,y,w,sarkma,adet,lamba,yanik){
    c.save();c.translate(x,y);
    c.strokeStyle='rgba(98,63,66,.59)';c.lineWidth=3;c.beginPath();c.moveTo(0,0);
    c.quadraticCurveTo(w/2,sarkma*2,w,0);c.stroke();
    for(var i=0;i<adet;i++){
      var u=(i+.5)/adet,px=w*u,py=sarkma*4*u*(1-u);
      c.save();c.translate(px,py);c.rotate(Math.sin(t*1.9-i*.67)*.12);
      if(lamba){
        c.strokeStyle='#77504E';c.lineWidth=2;c.beginPath();c.moveTo(0,-1);c.lineTo(0,13);c.stroke();
        var k=Math.min(1,Math.max(0,yanik-i*.13)),r=(i%2)?14:19;
        if(k>0)hale(c,0,r+12,r*4.4,k*(.65+.08*Math.sin(t*2+i)));
        elips(c,0,r+12,r*.92,r*1.1);
        c.fillStyle=hg(c,-r,r,k>.3?(i%2?['#D65050','#FFB375','#ED6862']:['#E57B49','#FFF6AE','#FAAF51']):['#815678','#D8AE98','#915875']);c.fill();
        c.lineWidth=1.5;c.strokeStyle='rgba(125,53,45,.46)';c.stroke();
        for(var j=-1;j<=1;j++){elips(c,0,r+12+j*r*.54,r*(j ? .80 : .90),r*.085);c.stroke();}
        c.fillStyle='#81554C';c.fillRect(-7,10,14,4);c.fillRect(-7,r*2+11,14,4);
        c.fillStyle='#E1AC55';c.fillRect(-2,r*2+15,4,8);
      }else{
        c.rotate(Math.atan(4*sarkma*(1-2*u)/w));
        c.beginPath();c.moveTo(-20,0);c.lineTo(20,0);c.lineTo(3,42+3*Math.sin(t*2-i));c.closePath();
        c.fillStyle=susRenk[i%6];c.fill();c.fillStyle='rgba(255,244,210,.28)';
        c.beginPath();c.moveTo(-20,0);c.lineTo(0,0);c.lineTo(3,42);c.closePath();c.fill();
      }
      c.restore();
    }
    c.restore();
  }
  // Uzakta fırın açılışı için balon demeti.
  function balonDemeti(c,x,y,t){
    c.save();c.translate(x,y);
    for(var i=0;i<3;i++) {
      var u=32*(i-1)+9*Math.cos(t+i*.37),v=-136-(i===1?42:0)+5*Math.sin(t+i);
      c.lineWidth=1.7;c.strokeStyle='#957979';c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(u*.75+7*Math.sin(t),v*.4,u,v);c.stroke();
      c.save();c.translate(u,v);c.scale(.95,1.19);
      var col=['#E77E80','#83BFB6','#F2B757'][i];
      kure(c,0,0,25,col,1.25);
      c.fillStyle=col;c.beginPath();c.moveTo(0,21);c.lineTo(6,30);c.lineTo(-5,30);c.fill();
      c.beginPath();c.ellipse(-11,-10,4,7,.7,0,TAU);c.fillStyle='rgba(255,255,255,.58)';c.fill();c.restore();
    }
    c.restore();
  }
  function dal(c,t,x,y,d,s,col){
    c.save();c.translate(x,y);c.scale(d*s,s);c.rotate(.03*Math.sin(t*.58));
    c.strokeStyle='#7B6251';c.lineWidth=12;c.lineCap='round';
    c.beginPath();c.moveTo(-30,35);c.quadraticCurveTo(80,18,233,-80);c.stroke();
    for(var q=0;q<8;q++) {
      var px=q*29, py=25-q*7-q*q*.91;
      yaprakKume(c,px,py-20,44+10*Math.sin(q),q%2?'#58836A':'#658C65',q);
      yaprakKume(c,px+10,py-47,26+9*Math.cos(q),q%2?'#89A973':'#94AD78',q*2);
    }
    for(var i=0;i<10;i++){
      c.save();c.translate(8+i*23,28-i*6.4-i*i*.61);c.rotate(.14*Math.sin(i+t*1.2));
      c.strokeStyle='#69805F';c.lineWidth=2;c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(3,30,18,48);c.stroke();
      for(var j=0;j<5;j++){
        var a=j<2?1:-1;
        c.beginPath();c.ellipse(j*4+a*12,6+j*9,19-j,9-j*.5,a*.57,0,TAU);
        c.fillStyle=['#5D856D','#6C8C62','#7FA46D','#93B576','#B4BF78'][j];c.fill();
      }
      if(i%3!==0){
        c.translate(20,54);
        for(j=0;j<5;j++){
          c.rotate(TAU/5);c.fillStyle=col;elips(c,0,-9,6,9);c.fill();
        }
        c.fillStyle='#FFCF62';elips(c,0,0,5,5);c.fill();
      }
      c.restore();
    }
    c.restore();
  }
  /* yağmur (7. vaka ve genel 'yagmur'): çekirdekteki damlalar bugünküyle aynı; taşan üst ve alt şeritte de sürer */
  function yagmur(c,t){
    var i,x,y,a;
    c.fillStyle=vg(c,0,900,['rgba(60,91,151,.46)','rgba(66,109,150,.28)','rgba(100,160,179,.04)']);
    c.fillRect(0,-T,W,HT);
    c.lineCap='round';c.strokeStyle='rgba(241,251,255,.61)';c.lineWidth=2.1;c.beginPath();
    for(i=0;i<116;i++){
      y=(290*i+t*(320+i%4*57))%832;
      x=(i*349+1830-y*.23)%1820;
      c.moveTo(x,y);c.lineTo(x-3,y+13);
    }
    for(i=0;i<20;i++){
      y=(170*i+t*(320+i%4*57))%T-T;
      x=(i*431+977-y*.23)%1820;
      c.moveTo(x,y);c.lineTo(x-3,Math.min(0,y+13));
    }
    c.stroke();
    for(i=0;i<13;i++){
      a=(t*.85+i*.31)%1;x=(i*539)%1600;y=880+(i*41)%110;
      elips(c,x,y,3+a*24,1+a*5);c.strokeStyle='rgba(255,255,255,'+(.55*(1-a))+')';c.stroke();
    }
    for(i=0;i<6;i++){
      a=(t*.85+i*.43+.17)%1;x=(i*613+260)%1600;y=1018+(i*37)%96;
      elips(c,x,y,3+a*24,1+a*5);c.strokeStyle='rgba(255,255,255,'+(.5*(1-a))+')';c.stroke();
    }
  }
  /* taşan gökteki yıldızlar (yavaş, yumuşak parıltı) */
  function ustYildiz(c,t){
    for(var i=0;i<18;i++){
      var x=(i*613+97)%1600,y=-124+(i*211)%120,r=1+i%3;
      c.fillStyle='rgba(255,251,200,'+(.5+.25*Math.sin(i*1.7+t*.8))+')';elips(c,x,y,r,r);c.fill();
    }
  }
  /* genel hava (11+ vakalar; her sahnede): yavaş ve yumuşak */
  /* gün batımı: çarpma ile ısıtır (sis gibi süt rengi örtü yok); ufukta yumuşak bir ışıltı. koyu: 0 akşam, 1 alacakaranlık */
  function aksamTon(c,koyu){
    c.save();
    c.globalCompositeOperation='multiply';
    c.fillStyle=vg(c,-T,H+T,[mix('#C8A2CC','#9C86BE',koyu),mix('#F2B49A','#D898A0',koyu),mix('#FFD2A2','#EEB494',koyu),mix('#E2B4A6','#BC98A6',koyu)]);
    c.fillRect(0,-T,W,HT);
    c.globalCompositeOperation='source-over';
    var z=c.createRadialGradient(GUNES.x,440,20,GUNES.x,440,820);
    z.addColorStop(0,'rgba(255,196,120,'+(.3-koyu*.1)+')');z.addColorStop(.5,'rgba(255,170,110,'+(.08)+')');z.addColorStop(1,'rgba(255,170,100,0)');
    c.fillStyle=z;c.fillRect(0,-T,W,HT);
    c.restore();
  }
  var sonFener=-1;
  function havaGenel(c,t,tur,asama,S,ad){
    var i,x,y;
    c.save();
    if(tur==='yagmur'){
      /* kapalı mekânda yağmur içeri yağmaz: yalnız serin, kapalı hava tonu */
      if(S&&S.ic){c.fillStyle=vg(c,-T,1000,['rgba(60,91,151,.30)','rgba(66,109,150,.18)','rgba(100,160,179,.06)']);c.fillRect(0,-T,W,HT);}
      else yagmur(c,t);
    }
    else if(tur==='aksam') aksamTon(c,0);
    else if(tur==='gece'){
      c.fillStyle=vg(c,-T,940,['rgba(34,34,96,.74)','rgba(54,48,112,.56)','rgba(84,56,98,.26)']);c.fillRect(0,-T,W,HT);
      /* kapalı mekânda (S.ic: çarşı, çadır) tavana yıldız ve ay çizilmez */
      if(!(S&&S.ic)){
        ustYildiz(c,t);
        for(i=0;i<46;i++){
          x=(i*761+40)%1600;y=(i*359)%300;
          c.fillStyle='rgba(255,251,210,'+(.45+.25*Math.sin(i+t*.7))+')';elips(c,x,y,1+i%3,1+i%3);c.fill();
        }
        /* hilal: yerleşik sahnelerde güneşin yerinde (iki ay görünmesin); eklentide S.ay {x,y} ya da sağ üst */
        var ay=SAHNELER[ad]?GUNES:(S&&S.ay&&isFinite(S.ay.x)?S.ay:{x:1210,y:64});
        hale(c,ay.x,ay.y,130,.28);
        c.fillStyle='#FFF3C8';c.beginPath();c.arc(ay.x,ay.y,30,0,TAU);c.arc(ay.x+14,ay.y-10,26,0,TAU,true);c.fill('evenodd');
      }
      if(S&&typeof S.gece==='function'){ try{c.save();S.gece(c,t,1);c.restore();}catch(e){c.restore();ekHata(ad||'?','gece',e);} }
    }
    else if(tur==='senlik'){
      aksamTon(c,1);
      if(asama!=='buldun'&&asama!=='bitti')sonFener=-1;
      else if(sonFener<0)sonFener=t;
      var yanik=sonFener<0?0:asama==='bitti'?4:Math.max(0,(t-sonFener-.52)*2.15);
      if(S&&typeof S.gece==='function'){ try{c.save();S.gece(c,t,.35+.65*Math.min(1,yanik/2));c.restore();}catch(e){c.restore();ekHata(ad||'?','gece',e);} }
      susler(c,t,-28,118,400,50,6,true,yanik);susler(c,t,372,118,880,92,13,true,yanik);susler(c,t,1252,118,380,56,6,true,yanik);
      if(yanik>0)hale(c,800,525,735,Math.min(.24,yanik*.15));
    }
    c.restore();
  }
  var sonIsik=-1;
  function hava(c,t,no,asama){
    var i,x,y,a;
    c.save();
    if(no===3){
      // Ilık sonbahar rüzgârında yana yatan kuru otların arasındaki küçük değirmen.
      c.fillStyle=vg(c,0,680,['rgba(241,146,89,.18)','rgba(255,222,128,.14)','rgba(248,183,103,0)']);
      c.fillRect(0,-T,W,680+T);
      c.save();c.translate(1515,443);
      c.fillStyle='#997055';c.fillRect(-3,0,6,94);
      c.rotate(t*1.8+.28*Math.sin(t*2));
      for(i=0;i<4;i++){
        c.rotate(TAU/4);
        c.fillStyle=susRenk[i];c.beginPath();c.moveTo(0,0);c.lineTo(-26,-36);
        c.quadraticCurveTo(27,-40,0,0);c.fill();
        c.fillStyle='rgba(114,64,75,.24)';c.beginPath();c.moveTo(0,0);c.lineTo(-26,-36);
        c.quadraticCurveTo(-3,-27,0,0);c.fill();
      }
      kure(c,0,0,5,'#FFCE66');c.restore();
    }
    if(no===7) yagmur(c,t);
    if(no===1||no===8){
      susler(c,t,-25,138,660,91,10,false,0);susler(c,t,1129,138,505,63,8,false,0);
      c.strokeStyle='#906659';c.lineWidth=5;c.beginPath();c.moveTo(635,185);c.lineTo(635,138);c.moveTo(1129,138);c.lineTo(1129,170);c.stroke();
      if(no===8){balonDemeti(c,322,453,t);balonDemeti(c,1353,287,t+1);}
    }
    if(no===9) susler(c,t,-20,108,1640,116,26,false,0);
    if(no===2||no===7||no===3||no===4) {
      dal(c,t,-10,209,1,1.23,no===3?'#EE9E6E':'#F2BCC4');
      if(no===4)dal(c,t+1,1615,202,-1,1.13,'#BF90BC');
    }
    if(no===10){
      if(asama!=='buldun'&&asama!=='bitti')sonIsik=-1;
      else if(sonIsik<0)sonIsik=t;
      var yanik=sonIsik<0?0:asama==='bitti'?4:Math.max(0,(t-sonIsik-.52)*2.15);
      c.fillStyle=vg(c,0,910,['rgba(54,43,115,.78)','rgba(72,52,111,.54)','rgba(97,55,83,.12)']);c.fillRect(0,-T,W,HT);
      for(i=0;i<50;i++){
        x=(i*761)%1600;y=(i*359)%241;
        c.fillStyle='rgba(255,251,200,'+(.51+.27*Math.sin(i+t))+')';elips(c,x,y,1+i%3,1+i%3);c.fill();
      }
      ustYildiz(c,t);
      hale(c,1050,366,178,.75);
      kutu(c,337,128,10,48,5,'#875740');kure(c,342,129,7,'#F7B960');
      susler(c,t,-28,136,370,55,6,true,yanik);susler(c,t,342,136,958,95,14,true,yanik);susler(c,t,1300,136,330,59,5,true,yanik);
      if(yanik>0)hale(c,800,525,735,Math.min(.29,yanik*.18));
    }
    if(no===2||no===3||no===4||no===6){
      var pal=no===3?['#CA663F','#E9B358','#C57951']:['#F0A2A5','#FFF4D7','#DC798B'];
      for(i=0;i<21;i++){
        a=(i*.377+t*(.095+i%3*.014))%1;x=(1364+i*397)%1800-100+Math.sin(8*a+i)*34+a*140;y=a*665;
        c.globalAlpha=.84*Math.min(1,8*a,7*(1-a));c.fillStyle=pal[i%3];
        c.beginPath();c.ellipse(x,y,5+i%4,2.5+i%2,Math.sin(a*13+i)*1.8,0,TAU);c.fill();
      }
    }
    c.restore();
  }
  /* SAHNE.ciz(ctx, ad, t, v, asama): v vaka nesnesi ya da vaka numarası.
     Vaka 1–10: Simit Sokağı'nın bugünkü süs/hava kuralları (numaraya göre). Diğer vakalar: v.hava genel olarak çizilir. */
  SAHNE.ciz = function (ctx, ad, t, v, asama) {
    var S = sahneBul(ad); if (!S) { S = FIRIN; ad = 'firin'; }
    var ic = !!SAHNELER[ad]; t = t || 0;
    var no = typeof v === 'number' ? v : (v && typeof v === 'object' ? +v.no : NaN);
    var havaAd = v && typeof v === 'object' ? v.hava : null;
    try {
      var o = katman(ad, olcek(ctx), S);
      ctx.drawImage(o.arka, 0, -T, W, HT);
      if (S.bulut && S.bulut.length) bulutlar(ctx, t, S.bulut);
      if (ic) {
        if (ad !== 'firin') vapur(ctx, ((t * 7 + 300) % (W + 200)) - 100, ad === 'park' ? 468 : 476, ad === 'park' ? 0.9 : 0.8);
        else vapur(ctx, ((t * 6 + 120) % 700) - 60, 452, 0.6);
        martilar(ctx, t, ad === 'park' ? 200 : 600, 200);
      }
      ctx.drawImage(o.on, 0, -T, W, HT);
      o.tacCizildi = false;
      if (ic) S.canli(ctx, t, o);
      else if (typeof S.canli === 'function') {
        ctx.save();
        try { S.canli(ctx, t, o); } catch (e) { ekHata(ad, 'canli', e); }
        ctx.restore();
      }
      /* eklenti tacını kendisi basmadıysa burada basılır */
      if (!ic && o.tac && !o.tacCizildi) o.tacCiz(ctx);
      if (no >= 1 && no <= 10) hava(ctx, t, no, asama);
      else if (havaAd) havaGenel(ctx, t, havaAd, asama, S, ad);
    } catch (e) { hata('SAHNE.ciz', e); ctx.fillStyle = '#F2E1C3'; ctx.fillRect(0, -T, W, HT); }
  };
  SAHNE.onCiz = function (ctx, ad, t) {
    t = t || 0;
    try {
      ctx.save();
      sayfaKenari(ctx);
      vinyet(ctx);
      var dy = altKenar() - H;
      if (!SAHNELER[ad]) {
        var E = ekSahne(ad);
        if (E && typeof E.onPlan === 'function') {
          /* eklentinin ön planı: y = 1000 görünen alt kenara gelecek biçimde kaydırılır */
          ctx.save(); ctx.translate(0, dy);
          try { E.onPlan(ctx, t, dy + H); } catch (e) { ekHata(ad, 'onPlan', e); }
          ctx.restore();
        }
        ctx.restore(); return;
      }
      ctx.translate(0, dy);
      var col = ad === 'meydan' ? '#93A882' : '#8FA777';
      tutam(ctx, 40, 1004, 1.1, t, col); tutam(ctx, 110, 1006, 0.8, t, lit(col, 0.1));
      tutam(ctx, 1570, 1004, 1.0, t, col);
      if (ad === 'firin') { cicekSaksi(ctx, 1520, 1010, 1.1, '#D9A8BF'); }
      else if (ad === 'park') { tutam(ctx, 1490, 1008, 0.9, t, lit(col, 0.08)); for (var i = 0; i < 4; i++) kure(ctx, 1480 + i * 30, 968 - (i % 2) * 14, 6, i % 2 ? '#FBF2E4' : '#E6C2CF', 0.6); }
      else { cicekSaksi(ctx, 1530, 1012, 1.0, '#CDB4D8'); }
      ctx.restore();
    } catch (e) { try { ctx.restore(); } catch (e2) { } hata('SAHNE.onCiz', e); }
  };
  SAHNE.nokta = function (ad) {
    var S = sahneBul(ad) || FIRIN, o = {}, N = S.nokta || {};
    for (var k in N) if (N[k] && isFinite(N[k].x) && isFinite(N[k].y)) o[k] = { x: N[k].x, y: N[k].y };
    return o;
  };
  SAHNE.kenarRenk = function (ad) { var S = sahneBul(ad) || FIRIN; return S.kenar || FIRIN.kenar; };
  SAHNE.izYeri = function (ad) {
    if (SAHNELER[ad]) return 'birikinti';
    var E = ekSahne(ad); return (E && E.izYeri) || 'birikinti';
  };
  SAHNE.TASMA = T;
  SAHNE.varMi = function (ad) { return !!sahneBul(ad); };
  /* test için: önbellekteki sahneler ve tuval boyutları (en çok 2) */
  SAHNE._onbellek = function () { return onbellek.map(function (o) { return { ad: o.ad, s: +o.s.toFixed(3), alt: o.alt, arka: [o.arka.width, o.arka.height], on: [o.on.width, o.on.height], tac: o.tac ? [o.tac.width, o.tac.height] : null }; }); };
  SAHNE.ipucuCiz = function (ctx, ip, x, y, r, t) {
    t = t || 0;
    if (!ip) return;
    ctx.save();
    try {
      ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.clip();
      var b = ip.bulus, z = ZEMIN[ip.nokta] || 'tas';
      if (b === 'bilbo') z = 'toprak';
      if (b === 'tanik' || b === 'ses') z = 'gok';
      if (b === 'iz') z = 'camur';
      zemin(ctx, z, x, y, r);
      if (b === 'tanik') tanikResmi(ctx, ip, x, y, r, t);
      else if (b === 'ses') sesResmi(ctx, ip, x, y, r, t);
      else if (b === 'iz') izResmi(ctx, x, y, r, ip.deger === 'buyuk', t);
      else {
        var RN = (g.KARAKTER && g.KARAKTER.RENK) || IPR, col = RN[ip.deger] || IPR[ip.deger] || '#B9926A';
        if (ip.ozellik === 'atki') atkiParcasi(ctx, x, y, r * 0.95, col, t);
        else if (ip.ozellik === 'sapka') sapkaBandi(ctx, x, y, r * 0.95, col, t);
        else ozellik(ctx, ip.ozellik, ip.deger, x, y, r * 0.6, t);
      }
      /* büyüteç camının iç gölgesi */
      var gr = ctx.createRadialGradient(x, y, r * 0.7, x, y, r);
      gr.addColorStop(0, 'rgba(70,40,60,0)'); gr.addColorStop(1, 'rgba(70,40,60,0.22)');
      ctx.fillStyle = gr; ctx.fillRect(x - r, y - r, 2 * r, 2 * r);
    } catch (e) { hata('SAHNE.ipucuCiz', e); }
    ctx.restore();
  };
  /* bütün sahne adları (yerleşik + kayıtlı eklentiler; her okumada güncel) */
  try {
    Object.defineProperty(SAHNE, 'isim', { enumerable: true, configurable: true, get: function () {
      var l = ['firin', 'park', 'meydan'], E = g.SAHNE_EK;
      try { if (E) for (var k in E) if (Object.prototype.hasOwnProperty.call(E, k) && l.indexOf(k) < 0 && ekSahne(k)) l.push(k); } catch (e) { }
      return l;
    } });
  } catch (e) { SAHNE.isim = ['firin', 'park', 'meydan']; }
  g.SAHNE = SAHNE;
})(typeof window !== 'undefined' ? window : globalThis);
