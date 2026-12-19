/* SAHNE_EK.iskele ve SAHNE_EK.vapur — Vapur İskelesi mahallesinin iki sahnesi (PLAN50 §8, sözleşme §7.9).
   iskele: ahşap vapur iskelesi; solda bilet gişesi, sağda yanaşmış vapurun burnu, deniz, uzakta Kız Kulesi ve Galata, martılar.
   vapur : vapurun üst güvertesi; küpeşte, sıralar, eğik baca, asılı filika, çay masası, kamara kapısı; arkada yavaşça akan Boğaz kıyısı.
   Çizim dili src/sahne.js ile aynıdır (yardımcılar oradan kopyalandı; orada gizli oldukları için). Her katman y −130…1130 boyar.
   Yalnız iki genel ad oluşturur: window.SAHNE_EK.iskele ve window.SAHNE_EK.vapur. */
(function (g) {
  'use strict';
  var W = 1600, H = 1000, T = 130, HT = H + 2 * T, TAU = Math.PI * 2;
  var GUNES = { x: 330, y: 318 };

  /* ---------- renk ve çizim yardımcıları (src/sahne.js ile aynı) ---------- */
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
  function uzunGolge(c, x, y, w, boy, a) {
    c.save(); c.beginPath();
    c.moveTo(x - w / 2, y); c.lineTo(x + w / 2, y); c.lineTo(x + w / 2 + boy, y + boy * 0.16); c.lineTo(x - w / 2 + boy * 0.96, y + boy * 0.2); c.closePath();
    var gr = c.createLinearGradient(x, y, x + boy, y + boy * 0.18);
    gr.addColorStop(0, 'rgba(78,48,62,' + a + ')'); gr.addColorStop(1, 'rgba(78,48,62,0)');
    c.fillStyle = gr; c.fill(); c.restore();
  }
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
  /* çizim ölçeği (önbellek tuvalinin piksel/birim oranı) */
  function olcAl(c) {
    var s = 1;
    try { if (c.getTransform) { var m = c.getTransform(); s = Math.sqrt(m.a * m.a + m.b * m.b); } } catch (e) { s = 1; }
    return s > 0 && isFinite(s) ? s : 1;
  }
  /* ipucu noktalarının yumuşak kenar ışığı: nesne ayrı tuvale çizilir, çevresine sıcak hale ve ince koyu kenar düşer */
  function kontur(c, kx, ky, kw, kh, fn, acik) {
    var s = olcAl(c), cv = document.createElement('canvas');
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
  function hale(c, x, y, r, a, col) {
    var A = hx(col || '#FFE2A0');
    var z = c.createRadialGradient(x, y, 0, x, y, r);
    z.addColorStop(0, 'rgba(' + A[0] + ',' + A[1] + ',' + A[2] + ',' + a + ')'); z.addColorStop(0.4, 'rgba(' + A[0] + ',' + A[1] + ',' + A[2] + ',' + (a * 0.35) + ')');
    z.addColorStop(1, 'rgba(' + A[0] + ',' + A[1] + ',' + A[2] + ',0)');
    c.fillStyle = z; c.fillRect(x - r, y - r, r * 2, r * 2);
  }

  /* ---------- gökyüzü ve uzak kıyı ---------- */
  function gok(c) {
    c.fillStyle = vg(c, -T, 760, ['#D9BCC8', '#E4C8C8', '#F1D0BE', '#F9D9B2', '#FCE6C2']); c.fillRect(0, -T, W, HT);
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
    var R = rastgele(7);
    for (var i = 0; i < 9; i++) {
      var y = -90 + R() * 360, x = R() * W, w = 160 + R() * 260;
      c.fillStyle = 'rgba(255,240,228,' + (0.18 + R() * 0.16) + ')'; elips(c, x, y, w, 5 + R() * 5); c.fill();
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
  /* Galata Kulesi: kalın, hafif daralan gövde, seyir balkonu, sivri külah */
  function galata(c, x, y, s, col) {
    c.fillStyle = col;
    c.beginPath(); c.moveTo(x - 24 * s, y); c.lineTo(x - 20 * s, y - 120 * s); c.lineTo(x + 20 * s, y - 120 * s); c.lineTo(x + 24 * s, y); c.closePath(); c.fill();
    c.fillRect(x - 27 * s, y - 128 * s, 54 * s, 8 * s);
    c.fillRect(x - 20 * s, y - 146 * s, 40 * s, 18 * s);
    c.beginPath(); c.moveTo(x - 23 * s, y - 146 * s); c.quadraticCurveTo(x - 8 * s, y - 176 * s, x, y - 214 * s); c.quadraticCurveTo(x + 8 * s, y - 176 * s, x + 23 * s, y - 146 * s); c.closePath(); c.fill();
    c.fillRect(x - 1.2 * s, y - 226 * s, 2.4 * s, 14 * s);
    c.fillStyle = 'rgba(255,240,220,0.28)';
    for (var i = -1; i <= 1; i++) { c.fillRect(x + i * 10 * s - 2 * s, y - 141 * s, 4 * s, 8 * s); c.fillRect(x + i * 10 * s - 2 * s, y - 90 * s, 4 * s, 8 * s); }
  }
  function kizKulesi(c, x, y, s) {
    c.save(); c.translate(x, y); c.scale(s, s);
    var col = '#C2ACBE', kol = '#B49CB0';
    c.fillStyle = 'rgba(255,244,228,0.45)'; elips(c, 0, 4, 54, 5); c.fill();
    c.fillStyle = 'rgba(160,136,160,0.25)'; c.fillRect(-8, 4, 16, 26); c.fillRect(-30, 4, 26, 10);
    c.fillStyle = kol; c.beginPath(); c.moveTo(-50, 2); c.quadraticCurveTo(-30, -10, 0, -10); c.quadraticCurveTo(30, -10, 50, 2); c.closePath(); c.fill();
    c.fillStyle = col; c.fillRect(-34, -26, 30, 18); c.fillRect(4, -22, 26, 14);
    c.fillRect(-8, -64, 16, 56); c.fillRect(-11, -68, 22, 6);
    c.beginPath(); c.moveTo(-9, -68); c.quadraticCurveTo(-2, -76, 0, -92); c.quadraticCurveTo(2, -76, 9, -68); c.fill();
    c.fillStyle = 'rgba(255,236,190,0.6)'; c.fillRect(-3, -56, 3, 5); c.fillRect(-26, -20, 3, 4); c.fillRect(14, -17, 3, 4);
    c.restore();
  }
  /* uzak kıyı: tepeler, ev sıraları, siluetler ve deniz (y0 = denizin üst çizgisi; deniz alt taşmaya kadar) */
  function uzakKiyi(c, y0, siluet) {
    var R = rastgele(31), x, i;
    c.fillStyle = vg(c, y0 - 110, y0, ['#D6BFC6', '#CBB4BE']);
    c.beginPath(); c.moveTo(0, y0);
    for (x = 0; x <= W; x += 20) c.lineTo(x, y0 - 34 - 22 * Math.sin(x * 0.0042 + 1.2) - 12 * Math.sin(x * 0.013 + 0.4));
    c.lineTo(W, y0); c.closePath(); c.fill();
    var col = '#BEA5B6';
    for (x = 0; x < W; x += 14 + R() * 18) {
      var hb = y0 - 22 - 22 * Math.sin(x * 0.0042 + 1.2) * 0.6 - R() * 18;
      c.fillStyle = mix(col, '#D3BFCC', 0.2 + R() * 0.4); c.fillRect(x, hb, 10 + R() * 14, y0 - hb);
    }
    for (i = 0; i < siluet.length; i++) {
      var s = siluet[i];
      if (s.tip === 'cami') cami(c, s.x, y0 - 6, s.s, '#B39AAD');
      else if (s.tip === 'galata') galata(c, s.x, y0 - 6, s.s, '#B096AA');
      else kule(c, s.x, y0 - 6, s.s, '#B39AAD');
    }
    c.fillStyle = vg(c, y0, H + T, ['#BAB3C6', '#C8BDC8', '#D9C9C6', '#D7C2BE']); c.fillRect(0, y0, W, H + T - y0);
    c.fillStyle = 'rgba(255,240,215,0.5)';
    for (i = 0; i < 40; i++) { var gy = y0 + 4 + R() * 150, gx = GUNES.x - 170 + R() * 340 + (gy - y0) * 0.5, gw = 16 + R() * 44; c.fillRect(gx, gy, gw, 2); }
    c.fillStyle = 'rgba(255,250,240,0.22)';
    for (i = 0; i < 46; i++) { elips(c, R() * W, y0 + 10 + R() * 160, 20 + R() * 40, 1.4); c.fill(); }
    c.fillStyle = 'rgba(255,248,236,0.35)'; c.fillRect(0, y0, W, 2);
  }
  function marti(c, x, y, s, t) {
    var k = Math.sin(t) * 4 * s;
    c.save(); c.strokeStyle = 'rgba(120,98,124,0.55)'; c.lineWidth = 2.2 * s; c.lineCap = 'round';
    c.beginPath(); c.moveTo(x - 12 * s, y - 2 * s + k); c.quadraticCurveTo(x - 6 * s, y - 7 * s, x, y); c.quadraticCurveTo(x + 6 * s, y - 7 * s, x + 12 * s, y - 2 * s + k); c.stroke();
    c.restore();
  }
  /* oturan martı (yumuşak, peluş): yan profil; bas: baş yönü −1…1 (yavaşça döner) */
  function oturanMarti(c, x, y, s, bas) {
    c.save(); c.translate(x, y); c.scale(s, s);
    golge(c, 2, 1, 16, 3, 0.25);
    c.strokeStyle = '#D9A066'; c.lineWidth = 2; c.beginPath(); c.moveTo(-3, -6); c.lineTo(-4, 0); c.moveTo(4, -6); c.lineTo(5, 0); c.stroke();
    c.fillStyle = vg(c, -22, -4, ['#FFFBF2', '#E9E1DA']); elips(c, 0, -13, 15, 9); c.fill();
    c.fillStyle = '#8E8798'; c.beginPath(); c.moveTo(-14, -15); c.quadraticCurveTo(2, -22, 13, -13); c.quadraticCurveTo(0, -10, -14, -15); c.fill();
    c.fillStyle = '#6E6878'; c.beginPath(); c.moveTo(-14, -14); c.lineTo(-21, -17); c.lineTo(-13, -11); c.fill();
    var bx = 9 * bas;
    kure(c, bx, -25, 7, '#FFFBF2', 0.5);
    c.fillStyle = '#E8B24F'; c.beginPath(); c.moveTo(bx + 5 * bas + (bas >= 0 ? 1 : -1) * 1, -26); c.lineTo(bx + (bas >= 0 ? 1 : -1) * (6 + 7 * Math.abs(bas)), -24.5); c.lineTo(bx + 5 * bas, -23); c.fill();
    c.fillStyle = '#3E3346'; c.beginPath(); c.arc(bx + 3 * bas, -26.5, 1.4, 0, TAU); c.fill();
    c.restore();
  }
  /* isikla: akşamüstü ışığı (yalnız çizili piksellere) */
  function isikla(c, zeminY) {
    c.save(); c.globalCompositeOperation = 'source-atop';
    var gr = c.createRadialGradient(GUNES.x, GUNES.y, 40, GUNES.x, GUNES.y, 1500);
    gr.addColorStop(0, 'rgba(255,190,110,0.2)'); gr.addColorStop(0.45, 'rgba(255,186,112,0.09)'); gr.addColorStop(1, 'rgba(255,186,112,0)');
    c.fillStyle = gr; c.fillRect(0, -T, W, HT);
    c.fillStyle = hg(c, 700, W, ['rgba(92,52,72,0)', 'rgba(92,52,72,0.08)']); c.fillRect(700, -T, W - 700, zeminY + T);
    c.fillStyle = vg(c, zeminY, H + T, ['rgba(255,186,120,0.1)', 'rgba(255,176,110,0.08)', 'rgba(104,58,50,0.16)', 'rgba(96,52,48,0.2)']); c.fillRect(0, zeminY, W, H + T - zeminY);
    c.restore();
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
  function cayBardagi(c, x, y, s) {
    c.save(); c.translate(x, y); c.scale(s, s);
    c.fillStyle = '#EDE2CF'; elips(c, 0, -2, 13, 3.5); c.fill();
    c.beginPath(); c.moveTo(-7, -26); c.quadraticCurveTo(-3, -14, -6, -4); c.lineTo(6, -4); c.quadraticCurveTo(3, -14, 7, -26); c.closePath();
    c.fillStyle = 'rgba(250,246,240,0.55)'; c.fill();
    c.save(); c.clip(); c.fillStyle = vg(c, -22, -4, ['#B9643A', '#8E4426']); c.fillRect(-8, -22, 16, 18); c.restore();
    c.strokeStyle = 'rgba(255,255,255,0.8)'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(-5, -24); c.quadraticCurveTo(-2, -14, -4, -6); c.stroke();
    c.restore();
  }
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
  /* yumuşak duman (baca): yavaş yükselir, rüzgârla sürüklenir */
  function duman(c, x, y, t, sx, hiz) {
    for (var i = 0; i < 6; i++) {
      var k = (t * hiz + i / 6) % 1, yy = y - k * 140, xx = x + Math.sin(k * 3.2 + i) * 8 + k * sx, r = 9 + k * 30;
      c.fillStyle = 'rgba(255,248,240,' + (0.42 * (1 - k) * Math.min(1, k * 6)) + ')'; c.beginPath(); c.arc(xx, yy, r, 0, TAU); c.fill();
    }
  }

  /* ---------- ahşap ---------- */
  /* tahta döşeme: boyuna uzanan tahtalar, alttan gölge, üstten ışık, ek yerinde iki çivi. Uzaklaştıkça incelir. */
  function tahtalar(c, y0, y1, a, b, tohum) {
    c.fillStyle = vg(c, y0, y1, [a, b]); c.fillRect(0, y0, W, y1 - y0);
    var R = rastgele(tohum || 5), y = y0, sira = 0;
    while (y < y1) {
      var h = (15 + (y - y0) * 0.07), tt = Math.min(1, (y - y0) / 520);
      var x = -R() * 300;
      while (x < W) {
        var L = 240 + R() * 260, ton = mix(mix(a, b, tt), ['#E6C79A', '#C69A6E', '#B98E66', '#D8B184'][Math.floor(R() * 4)], 0.18 + R() * 0.18);
        c.fillStyle = ton; c.fillRect(x + 1, y + 1, L - 2, h - 2);
        c.fillStyle = 'rgba(255,246,226,' + (0.16 - tt * 0.06) + ')'; c.fillRect(x + 1, y + 1, L - 2, Math.max(1.5, h * 0.22));
        c.fillStyle = 'rgba(110,70,50,0.07)';
        for (var d = 0; d < 2; d++) { elips(c, x + L * (0.2 + R() * 0.6), y + h * (0.35 + R() * 0.35), 18 + R() * 40, 0.9); c.fill(); }
        c.fillStyle = 'rgba(92,58,52,' + (0.24 + tt * 0.06) + ')'; c.fillRect(x, y, 2, h);
        c.fillStyle = 'rgba(96,66,60,0.35)'; c.beginPath(); c.arc(x + 7, y + h * 0.3, 1.3 + tt, 0, TAU); c.arc(x + 7, y + h * 0.72, 1.3 + tt, 0, TAU); c.fill();
        x += L;
      }
      c.fillStyle = 'rgba(88,54,50,' + (0.3 + tt * 0.1) + ')'; c.fillRect(0, y + h - 2, W, 2);
      y += h; sira++;
    }
    c.fillStyle = vg(c, y0, y1, ['rgba(250,232,205,0.16)', 'rgba(250,232,205,0.03)']); c.fillRect(0, y0, W, y1 - y0);
  }
  /* sarılı halat yumağı (yukarıdan, eğik) */
  function halatYumak(c, x, y, r, col) {
    col = col || '#D9B47E';
    golge(c, x + 6, y + r * 0.25, r * 1.25, r * 0.42, 0.28);
    for (var i = 4; i >= 0; i--) {
      var rr2 = r * (0.3 + i * 0.17);
      c.strokeStyle = dk(col, 0.28); c.lineWidth = r * 0.17; elips(c, x, y + 1.5, rr2, rr2 * 0.42); c.stroke();
      c.strokeStyle = i % 2 ? col : lit(col, 0.12); c.lineWidth = r * 0.13; elips(c, x, y, rr2, rr2 * 0.42); c.stroke();
    }
    c.strokeStyle = 'rgba(255,248,230,0.5)'; c.lineWidth = 1.4; c.beginPath(); c.ellipse(x, y - 1, r * 0.96, r * 0.4, 0, Math.PI * 1.1, Math.PI * 1.6); c.stroke();
    c.strokeStyle = col; c.lineWidth = r * 0.13; c.lineCap = 'round'; c.beginPath(); c.moveTo(x + r * 0.95, y); c.quadraticCurveTo(x + r * 1.3, y + r * 0.3, x + r * 1.15, y + r * 0.5); c.stroke();
  }
  /* halat (bükülmüş görünüşlü) */
  function halat(c, pts, col, w) {
    c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
    function yol() { c.beginPath(); c.moveTo(pts[0], pts[1]); if (pts.length === 6) c.quadraticCurveTo(pts[2], pts[3], pts[4], pts[5]); else c.lineTo(pts[2], pts[3]); }
    c.strokeStyle = dk(col, 0.3); c.lineWidth = w + 2; yol(); c.stroke();
    c.strokeStyle = col; c.lineWidth = w; yol(); c.stroke();
    c.setLineDash([3, 5]); c.strokeStyle = rgba(dk(col, 0.35), 0.55); c.lineWidth = w * 0.7; yol(); c.stroke();
    c.setLineDash([]); c.strokeStyle = 'rgba(255,248,226,0.45)'; c.lineWidth = 1.2; c.save(); c.translate(0, -w * 0.25); yol(); c.stroke(); c.restore();
    c.restore();
  }

  /* ======================================================================== İSKELE */
  var IS = {
    gise: { x: 160, y: 452 }, cansimidi: { x: 432, y: 446 }, direk: { x: 760, y: 292 }, baba: { x: 1080, y: 606 }, birikinti: { x: 640, y: 700 }
  };
  var KENAR_Y = 584; /* iskelenin arka kenarı (deniz burada başlar) */

  /* bilet gişesi: krem tahta duvar, adaçayı köşe dikmeleri, kiremit kubbe çatı, kemerli bilet penceresi */
  function gise(c) {
    var x0 = 34, x1 = 290, cx = 162, yz = 656;
    uzunGolge(c, cx, yz, 250, 200, 0.16); golge(c, cx + 10, yz, 160, 14, 0.32);
    kutu(c, x0 - 12, yz - 34, x1 - x0 + 24, 36, 6, '#B48C68', { icsiz: true });
    kutu(c, x0, 300, x1 - x0, yz - 300 - 32, 4, '#EEDFC2', { ust: 0.06 });
    c.strokeStyle = 'rgba(150,110,80,0.18)'; c.lineWidth = 2;
    for (var x = x0 + 22; x < x1; x += 22) { c.beginPath(); c.moveTo(x, 306); c.lineTo(x, yz - 34); c.stroke(); }
    /* alt pano (adaçayı) */
    kutu(c, x0 + 8, 540, x1 - x0 - 16, 76, 6, '#97B293', { icsiz: true });
    kutu(c, x0 + 22, 552, (x1 - x0 - 58) / 2, 52, 5, '#A9C0A4', { icsiz: true });
    kutu(c, x0 + 36 + (x1 - x0 - 58) / 2, 552, (x1 - x0 - 58) / 2, 52, 5, '#A9C0A4', { icsiz: true });
    /* köşe dikmeleri */
    kutu(c, x0 - 8, 296, 22, yz - 296 - 30, 6, '#8FAE8C', { icsiz: true });
    kutu(c, x1 - 14, 296, 22, yz - 296 - 30, 6, '#8FAE8C', { icsiz: true });
    /* saçak gölgesi */
    c.fillStyle = vg(c, 300, 344, ['rgba(74,40,52,0.3)', 'rgba(74,40,52,0)']); c.fillRect(x0, 300, x1 - x0, 44);
    /* çatı: kiremit kubbe + saçak + tepe topuzu */
    c.save();
    c.beginPath(); c.moveTo(x0 - 22, 296); c.bezierCurveTo(x0 - 4, 250, cx - 40, 214, cx, 206); c.bezierCurveTo(cx + 40, 214, x1 + 4, 250, x1 + 22, 296); c.closePath();
    c.fillStyle = vg(c, 206, 296, ['#D9957E', '#C27A63', '#A9644F']); c.fill();
    c.clip();
    c.strokeStyle = 'rgba(110,50,40,0.25)'; c.lineWidth = 2;
    for (var k = 0; k < 6; k++) { var yy = 222 + k * 13; c.beginPath(); c.moveTo(x0 - 30, yy + 4); c.quadraticCurveTo(cx, yy - 8, x1 + 30, yy + 4); c.stroke(); }
    for (k = -5; k <= 5; k++) { c.beginPath(); c.moveTo(cx + k * 6, 206); c.quadraticCurveTo(cx + k * 18, 250, cx + k * 28, 300); c.stroke(); }
    c.fillStyle = hg(c, x0, x1, ['rgba(255,236,210,0.28)', 'rgba(255,236,210,0)', 'rgba(70,30,40,0.16)']); c.fillRect(x0 - 30, 200, x1 - x0 + 60, 100);
    c.restore();
    kutu(c, x0 - 28, 290, x1 - x0 + 56, 16, 7, '#8E5F4C', { icsiz: true });
    c.fillStyle = '#F3E6CE'; for (k = 0; k < 13; k++) { c.beginPath(); c.arc(x0 - 18 + k * 22.5, 306, 9, 0, Math.PI); c.fill(); }
    c.fillStyle = 'rgba(150,100,80,0.22)'; for (k = 0; k < 13; k++) { c.beginPath(); c.arc(x0 - 18 + k * 22.5, 306, 9, Math.PI * 0.5, Math.PI); c.lineTo(x0 - 18 + k * 22.5, 306); c.fill(); }
    kutu(c, cx - 7, 188, 14, 20, 4, '#B48A52', { icsiz: true });
    kure(c, cx, 184, 9, '#E4B25E', 1);
    /* rüzgârgülü: minik vapur */
    c.strokeStyle = '#6E5A6C'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(cx, 176); c.lineTo(cx, 146); c.stroke();
    c.save(); c.translate(cx + 2, 146); c.fillStyle = '#6E5A6C';
    c.beginPath(); c.moveTo(-18, -2); c.lineTo(20, -2); c.quadraticCurveTo(17, 5, 12, 5); c.lineTo(-14, 5); c.closePath(); c.fill();
    c.fillRect(-10, -8, 18, 6); c.fillRect(-2, -14, 5, 6);
    c.restore();
    /* yan duvarda küçük yuvarlak saat (rakamsız) */
    kure(c, 254, 372, 17, '#F7EEDC', 0.5);
    c.strokeStyle = '#8E6A58'; c.lineWidth = 3; c.beginPath(); c.arc(254, 372, 17, 0, TAU); c.stroke();
    c.fillStyle = '#8E6A58'; for (k = 0; k < 4; k++) { var aa = k * Math.PI / 2; c.fillRect(254 + Math.cos(aa) * 12 - 1.5, 372 + Math.sin(aa) * 12 - 1.5, 3, 3); }
    c.strokeStyle = '#5E4A5C'; c.lineWidth = 2.5; c.lineCap = 'round'; c.beginPath(); c.moveTo(254, 372); c.lineTo(254, 361); c.moveTo(254, 372); c.lineTo(262, 375); c.stroke();
    /* pencerenin altındaki çiçek kutusu (gül kurusu sardunyalar) */
    kutu(c, cx - 70, 524, 140, 22, 6, '#B98A5C', { icsiz: true });
    var R = rastgele(404);
    for (k = 0; k < 10; k++) kure(c, cx - 62 + R() * 124, 522 - R() * 10, 9 + R() * 4, k % 2 ? '#86A17E' : '#9AB28E', 0.7);
    for (k = 0; k < 9; k++) kure(c, cx - 58 + R() * 116, 514 - R() * 12, 5.5, k % 3 ? '#E59A92' : '#F2C3B4', 0.7);
  }
  /* bilet penceresi (ipucu noktası): kemerli cam, içeride sıcak ışık, pirinç konuşma deliği, bilet ağzı, tezgâh, zil ve jetonlar */
  function gisePencere(c) {
    var cx = 160, x0 = 104, x1 = 216, yt = 412, yb = 506, r = (x1 - x0) / 2;
    function kemer(pad) { c.beginPath(); c.moveTo(x0 - pad, yb + pad); c.lineTo(x0 - pad, yt); c.arc(cx, yt, r + pad, Math.PI, 0); c.lineTo(x1 + pad, yb + pad); c.closePath(); }
    golge(c, cx + 6, yb + 18, 80, 8, 0.22);
    kemer(12); c.fillStyle = vg(c, yt - r - 12, yb + 12, ['#F9EEDC', '#E9D5B6']); c.fill();
    kemer(5); c.fillStyle = '#9C7258'; c.fill();
    c.save(); kemer(0); c.clip();
    c.fillStyle = vg(c, yt - r, yb, ['#FFEABC', '#F7CB87', '#E2A464']); c.fillRect(x0, yt - r, x1 - x0, yb - yt + r);
    var gr = c.createRadialGradient(cx - 10, yt - 20, 4, cx, yt, 110); gr.addColorStop(0, 'rgba(255,252,226,0.9)'); gr.addColorStop(1, 'rgba(255,240,200,0)');
    c.fillStyle = gr; c.fillRect(x0, yt - r, x1 - x0, yb - yt + r);
    /* içeride raf ve bilet rulosu */
    c.fillStyle = 'rgba(150,96,62,0.55)'; c.fillRect(x0, 440, x1 - x0, 5);
    kutu(c, 122, 424, 22, 16, 4, '#D7B07C', { icsiz: true }); kutu(c, 178, 428, 20, 12, 4, '#C99A6A', { icsiz: true });
    /* cam parıltısı */
    c.fillStyle = 'rgba(255,255,250,0.28)'; c.beginPath(); c.moveTo(x0 + 6, yb - 8); c.lineTo(x0 + 50, yt - r + 8); c.lineTo(x0 + 70, yt - r + 8); c.lineTo(x0 + 22, yb - 8); c.fill();
    c.restore();
    /* camı bölen ince pervaz */
    c.strokeStyle = '#9C7258'; c.lineWidth = 4; c.beginPath(); c.moveTo(cx, yt - r); c.lineTo(cx, 448); c.stroke();
    /* pirinç konuşma deliği */
    kure(c, cx, 470, 15, '#D6AE5E', 0.9);
    c.fillStyle = 'rgba(110,72,40,0.7)';
    for (var i = 0; i < 7; i++) { var a = i / 7 * TAU; c.beginPath(); c.arc(cx + Math.cos(a) * 8, 470 + Math.sin(a) * 8, 1.6, 0, TAU); c.fill(); }
    c.beginPath(); c.arc(cx, 470, 1.8, 0, TAU); c.fill();
    /* bilet ağzı */
    c.fillStyle = '#7A5844'; c.beginPath(); c.moveTo(cx - 26, yb); c.quadraticCurveTo(cx - 24, yb - 16, cx, yb - 16); c.quadraticCurveTo(cx + 24, yb - 16, cx + 26, yb); c.closePath(); c.fill();
    c.fillStyle = 'rgba(255,220,160,0.35)'; c.fillRect(cx - 18, yb - 6, 36, 4);
    /* tezgâh */
    kutu(c, x0 - 16, yb, x1 - x0 + 32, 13, 5, '#B98A5C', { icsiz: true });
    c.fillStyle = 'rgba(78,48,62,0.2)'; c.fillRect(x0 - 12, yb + 13, x1 - x0 + 24, 6);
    /* zil ve jeton yığını */
    kutu(c, 192, yb - 4, 24, 5, 2, '#8E6A58', { icsiz: true });
    c.fillStyle = vg(c, yb - 20, yb - 4, ['#F6D48A', '#C99A48']); c.beginPath(); c.arc(204, yb - 4, 10, Math.PI, 0); c.fill();
    kure(c, 204, yb - 16, 2.6, '#E8C27A', 0.6);
    for (i = 0; i < 4; i++) { c.fillStyle = i % 2 ? '#D9AE5A' : '#E8C677'; elips(c, 124, yb - 2 - i * 3.4, 9, 3); c.fill(); }
    /* pencere üstündeki gece mavisi levha: yazısız, üstünde bal rengi minik vapur resmi */
    golge(c, cx + 4, 372, 46, 6, 0.18);
    c.fillStyle = '#E9D5B6'; elips(c, cx, 352, 46, 21); c.fill();
    c.fillStyle = vg(c, 334, 370, ['#465078', '#2E3A5C']); elips(c, cx, 352, 41, 17); c.fill();
    c.save(); c.translate(cx, 358); c.fillStyle = '#F2C46A';
    c.beginPath(); c.moveTo(-24, -4); c.lineTo(25, -4); c.quadraticCurveTo(21, 4, 15, 4); c.lineTo(-18, 4); c.closePath(); c.fill();
    c.fillRect(-14, -11, 26, 6); c.fillRect(-2, -18, 6, 7);
    c.fillStyle = 'rgba(255,236,190,0.7)'; c.fillRect(-26, 6, 52, 1.6);
    c.restore();
  }
  /* can simidi direği (ipucu noktası) */
  function canSimidi(c) {
    var x = 432, y = 446;
    golge(c, x + 4, 598, 34, 7, 0.35);
    kutu(c, x - 14, 362, 28, 238, 7, '#A9805A');
    c.strokeStyle = 'rgba(100,64,44,0.22)'; c.lineWidth = 2; c.beginPath(); c.moveTo(x - 4, 372); c.lineTo(x - 4, 594); c.moveTo(x + 6, 380); c.lineTo(x + 6, 560); c.stroke();
    /* başlık */
    kutu(c, x - 20, 354, 40, 12, 4, '#8E5F4C', { icsiz: true });
    c.fillStyle = '#9E6A52'; c.beginPath(); c.moveTo(x - 20, 356); c.lineTo(x, 336); c.lineTo(x + 20, 356); c.fill();
    kure(c, x, 334, 5, '#C99A58', 0.8);
    /* askı çivisi ve ip */
    c.fillStyle = 'rgba(78,48,62,0.25)'; elips(c, x + 6, y + 10, 40, 40); c.fill();
    kure(c, x, 392, 4.5, '#6E5A6C', 0.7);
    /* simit: 8 dilim, kiremit ve krem */
    var R1 = 46, R0 = 25;
    for (var i = 0; i < 8; i++) {
      var a0 = -Math.PI / 2 + i * TAU / 8 + 0.2, a1 = a0 + TAU / 8;
      c.beginPath(); c.arc(x, y, R1, a0, a1); c.arc(x, y, R0, a1, a0, true); c.closePath();
      c.fillStyle = i % 2 ? '#F7ECDA' : '#D46A4E'; c.fill();
    }
    /* hacim: iç ve dış gölge, üst ışık */
    var gr = c.createRadialGradient(x, y, R0, x, y, R1);
    gr.addColorStop(0, 'rgba(70,36,46,0.3)'); gr.addColorStop(0.3, 'rgba(70,36,46,0)'); gr.addColorStop(0.62, 'rgba(255,250,236,0.18)'); gr.addColorStop(1, 'rgba(70,36,46,0.3)');
    c.fillStyle = gr; c.beginPath(); c.arc(x, y, R1, 0, TAU); c.arc(x, y, R0, 0, TAU, true); c.fill('evenodd');
    c.strokeStyle = 'rgba(255,252,240,0.65)'; c.lineWidth = 2.4; c.lineCap = 'round'; c.beginPath(); c.arc(x, y, (R0 + R1) / 2 + 4, Math.PI * 1.08, Math.PI * 1.5); c.stroke();
    /* tutma ipi: dört yerde sarılı */
    c.strokeStyle = '#E9D2A2'; c.lineWidth = 3;
    c.beginPath(); c.arc(x, y, R1 + 3, 0, TAU); c.stroke();
    for (i = 0; i < 4; i++) {
      var a = Math.PI / 4 + i * Math.PI / 2;
      c.save(); c.translate(x + Math.cos(a) * (R0 + R1) / 2, y + Math.sin(a) * (R0 + R1) / 2); c.rotate(a);
      c.fillStyle = '#E9D2A2'; for (var j = -1; j <= 1; j++) { rr(c, -12, j * 4 - 1.6, 24, 3.2, 1.5); c.fill(); }
      c.fillStyle = 'rgba(120,86,60,0.35)'; for (j = -1; j <= 1; j++) c.fillRect(-12, j * 4 + 0.6, 24, 1);
      c.restore();
    }
    /* askı ipi çividen simide */
    c.strokeStyle = '#E9D2A2'; c.lineWidth = 3; c.beginPath(); c.moveTo(x - 2, 394); c.lineTo(x - 10, y - R1 + 2); c.moveTo(x + 2, 394); c.lineTo(x + 10, y - R1 + 2); c.stroke();
  }
  /* fener direği (ipucu noktası): oymalı demir direk, iki kıvrık kol ucunda iki yuvarlak fener, tepede bir üçüncüsü */
  function direkCiz(c) {
    var x = 760, yz = 656, dc = '#5E4A5C';
    kutu(c, x - 22, yz - 46, 44, 46, 10, dc);
    kutu(c, x - 28, yz - 10, 56, 12, 5, dk(dc, 0.1), { icsiz: true });
    c.strokeStyle = 'rgba(255,236,210,0.18)'; c.lineWidth = 2; for (var i = -1; i <= 1; i++) { c.beginPath(); c.moveTo(x + i * 10, yz - 42); c.lineTo(x + i * 10, yz - 12); c.stroke(); }
    c.fillStyle = hg(c, x - 9, x + 9, ['#7A6478', '#5E4A5C', '#46364A']);
    c.beginPath(); c.moveTo(x - 11, yz - 46); c.lineTo(x - 6, 320); c.lineTo(x + 6, 320); c.lineTo(x + 11, yz - 46); c.closePath(); c.fill();
    kutu(c, x - 14, 470, 28, 12, 5, '#6C566A', { icsiz: true });
    kutu(c, x - 12, 318, 24, 14, 5, '#6C566A', { icsiz: true });
    /* kıvrık kollar */
    c.strokeStyle = dc; c.lineCap = 'round'; c.lineWidth = 6;
    for (var d = -1; d <= 1; d += 2) {
      c.beginPath(); c.moveTo(x, 330); c.bezierCurveTo(x + d * 14, 330, x + d * 38, 316, x + d * 44, 300); c.stroke();
      c.lineWidth = 3.5; c.beginPath(); c.moveTo(x + d * 8, 336); c.bezierCurveTo(x + d * 18, 352, x + d * 34, 344, x + d * 28, 332); c.stroke();
      kure(c, x + d * 27, 333, 3, '#8E7A8C', 0.6); c.lineWidth = 6;
    }
    function kure2(px, py, r) {
      kutu(c, px - r * 0.5, py + r * 0.82, r, 7, 3, dc, { icsiz: true });
      var gr = c.createRadialGradient(px - r * 0.35, py - r * 0.4, r * 0.1, px, py, r);
      gr.addColorStop(0, '#FFFDF0'); gr.addColorStop(0.55, '#FBE9C0'); gr.addColorStop(1, '#E6C48A');
      c.fillStyle = gr; c.beginPath(); c.arc(px, py, r, 0, TAU); c.fill();
      c.fillStyle = dc; c.beginPath(); c.ellipse(px, py - r * 0.86, r * 0.52, r * 0.3, 0, Math.PI, 0); c.fill();
      kure(c, px, py - r * 1.12, 3.2, '#7A6478', 0.6);
      c.fillStyle = 'rgba(255,255,255,0.8)'; elips(c, px - r * 0.4, py - r * 0.3, r * 0.16, r * 0.3); c.fill();
    }
    kure2(x - 46, 284, 20); kure2(x + 46, 284, 20);
    c.strokeStyle = dc; c.lineWidth = 6; c.beginPath(); c.moveTo(x, 330); c.lineTo(x, 280); c.stroke();
    kure2(x, 258, 17);
  }
  /* iskele babası (ipucu noktası): mantar başlı dökme demir, sekiz çizerek sarılmış halat, yanında küçük halat yumağı */
  function babaCiz(c) {
    var x = 1080, yz = 640, dc = '#5A4A62';
    halatYumak(c, 1036, 650, 22, '#D9B47E');
    golge(c, x + 6, yz, 56, 10, 0.4);
    kutu(c, x - 44, yz - 12, 88, 14, 6, dk(dc, 0.05), { icsiz: true });
    c.beginPath(); c.moveTo(x - 30, yz - 10); c.quadraticCurveTo(x - 20, yz - 34, x - 22, yz - 52); c.lineTo(x + 22, yz - 52); c.quadraticCurveTo(x + 20, yz - 34, x + 30, yz - 10); c.closePath();
    c.fillStyle = hg(c, x - 30, x + 30, ['#8A7890', dc, '#3F3348']); c.fill();
    c.save(); c.translate(x, yz - 58); c.scale(1, 0.42);
    kure(c, 0, 0, 38, '#6A5A72', 1.2);
    c.restore();
    c.fillStyle = vg(c, yz - 62, yz - 48, ['rgba(255,236,214,0.0)', 'rgba(40,24,40,0.25)']); c.fillRect(x - 38, yz - 58, 76, 8);
    c.strokeStyle = 'rgba(255,236,214,0.4)'; c.lineWidth = 2; c.beginPath(); c.ellipse(x, yz - 60, 30, 9, 0, Math.PI * 1.05, Math.PI * 1.55); c.stroke();
    /* halat sarımı */
    var hc = '#D9B47E';
    halat(c, [x - 26, yz - 30, x, yz - 46, x + 26, yz - 26], hc, 7);
    halat(c, [x - 26, yz - 26, x, yz - 14, x + 26, yz - 34], hc, 7);
    halat(c, [x - 24, yz - 42, x, yz - 50, x + 24, yz - 40], hc, 7);
    halat(c, [x - 40, yz + 4, x - 30, yz - 10, x - 26, yz - 28], hc, 7);
  }
  /* uzaktaki tahta kazık başları ve aralarında sarkan zincir */
  function kaziklar(c) {
    var xs = [432, 640, 900], i;
    for (i = 0; i < xs.length - 1; i++) {
      var a = xs[i] + (i ? 13 : 14), b = xs[i + 1] - 13, my = 556;
      c.strokeStyle = 'rgba(78,60,80,0.75)'; c.lineWidth = 3; c.setLineDash([5, 3]);
      c.beginPath(); c.moveTo(a, 540); c.quadraticCurveTo((a + b) / 2, my + 16, b, 540); c.stroke(); c.setLineDash([]);
    }
    for (i = 1; i < xs.length; i++) {
      golge(c, xs[i] + 4, 588, 24, 5, 0.3);
      kutu(c, xs[i] - 13, 522, 26, 68, 8, '#A07A56');
      c.fillStyle = vg(c, 516, 530, ['#C9A57C', '#9E7652']); elips(c, xs[i], 523, 13, 5); c.fill();
      c.strokeStyle = 'rgba(110,70,50,0.3)'; c.lineWidth = 1; c.beginPath(); c.ellipse(xs[i], 523, 7, 2.6, 0, 0, TAU); c.stroke();
    }
  }
  /* yanaşmış vapurun burnu (taç katmanı; hafifçe iner kalkar) */
  function vapurBurun(c) {
    var yS = 562; /* su çizgisi */
    c.save();
    /* suya düşen gölge ve yansıma */
    c.fillStyle = 'rgba(70,58,90,0.22)'; c.fillRect(1160, yS, 440, 14);
    /* alt gövde: gece mavisi-mürdüm */
    c.beginPath(); c.moveTo(1150, 452); c.quadraticCurveTo(1170, 520, 1204, yS); c.lineTo(W + 20, yS); c.lineTo(W + 20, 468); c.quadraticCurveTo(1380, 462, 1150, 452); c.closePath();
    c.fillStyle = vg(c, 452, yS, ['#58577A', '#45405E', '#3A3450']); c.fill();
    c.save(); c.clip();
    c.fillStyle = hg(c, 1150, 1400, ['rgba(255,226,190,0.22)', 'rgba(255,226,190,0)']); c.fillRect(1150, 440, 300, 140);
    c.strokeStyle = 'rgba(255,240,230,0.08)'; c.lineWidth = 2;
    for (var x = 1240; x < W; x += 86) { c.beginPath(); c.moveTo(x, 470); c.lineTo(x - 4, yS); c.stroke(); }
    c.fillStyle = '#F2E7D6'; c.fillRect(1150, yS - 14, 460, 5);
    c.restore();
    /* sürtünme kuşağı (bal rengi tahta) */
    c.beginPath(); c.moveTo(1148, 450); c.quadraticCurveTo(1380, 460, W + 20, 466); c.lineTo(W + 20, 480); c.quadraticCurveTo(1380, 474, 1154, 464); c.closePath();
    c.fillStyle = vg(c, 450, 480, ['#E0B47C', '#B9875A']); c.fill();
    /* ana güverte üst yapısı: krem, pencere sırası */
    c.beginPath(); c.moveTo(1176, 452); c.lineTo(1206, 338); c.lineTo(W + 20, 338); c.lineTo(W + 20, 466); c.quadraticCurveTo(1380, 458, 1176, 452); c.closePath();
    c.fillStyle = vg(c, 338, 466, ['#FFF8EC', '#F4E8D6', '#E4D3BE']); c.fill();
    c.save(); c.clip();
    c.fillStyle = hg(c, 1176, W, ['rgba(255,240,215,0.3)', 'rgba(255,240,215,0)', 'rgba(80,50,70,0.1)']); c.fillRect(1170, 330, 440, 140);
    for (var i = 0; i < 6; i++) {
      var wx = 1250 + i * 64;
      if (wx > 1296 && wx < 1384) continue;
      c.fillStyle = '#B9A7A2'; rr(c, wx - 3, 368, 46, 40, 14); c.fill();
      c.fillStyle = vg(c, 371, 405, ['#A497AE', '#C9B5B6', '#EED3B2']); rr(c, wx, 371, 40, 34, 12); c.fill();
      c.fillStyle = 'rgba(255,255,250,0.32)'; c.beginPath(); c.moveTo(wx + 4, 400); c.lineTo(wx + 22, 373); c.lineTo(wx + 30, 373); c.lineTo(wx + 12, 400); c.fill();
    }
    c.fillStyle = 'rgba(78,48,62,0.14)'; c.fillRect(1170, 338, 440, 10);
    c.restore();
    /* iskele kapısı (geçiş tahtası buraya dayanır) */
    kutu(c, 1300, 384, 80, 76, 8, '#B9A08E', { icsiz: true });
    c.fillStyle = vg(c, 390, 460, ['#F4C98A', '#D9995E']); rr(c, 1306, 390, 68, 70, 6); c.fill();
    c.fillStyle = 'rgba(120,70,50,0.25)'; c.fillRect(1306, 440, 68, 20);
    /* üst güverte: korkuluk ve dümen evi */
    kutu(c, 1196, 326, W - 1176, 14, 5, '#E3D2BA', { icsiz: true });
    c.fillStyle = '#F7EFE2';
    for (x = 1214; x < W; x += 26) c.fillRect(x, 296, 4, 32);
    kutu(c, 1206, 290, W - 1190, 8, 4, '#C99A66', { icsiz: true });
    /* baca: krem gövde, koyu tepe */
    kutu(c, 1520, 96, 74, 196, 10, '#F4E6CC');
    kutu(c, 1516, 90, 82, 34, 8, '#4A3B50', { icsiz: true });
    c.fillStyle = '#E2B25A'; c.fillRect(1520, 124, 74, 7);
    kutu(c, 1330, 214, 220, 84, 10, '#FBF3E6', { ust: 0.1 });
    for (i = 0; i < 4; i++) {
      c.fillStyle = vg(c, 230, 266, ['#9B8FAB', '#C6B3BC', '#E9CFB4']); rr(c, 1346 + i * 50, 230, 38, 34, 7); c.fill();
      c.fillStyle = 'rgba(255,255,250,0.3)'; c.fillRect(1352 + i * 50, 234, 5, 26);
    }
    kutu(c, 1318, 204, 244, 14, 6, '#6E5A6C', { icsiz: true });
    /* direk ve küçük flama yeri */
    c.strokeStyle = '#6E5A6C'; c.lineWidth = 4; c.beginPath(); c.moveTo(1250, 330); c.lineTo(1250, 196); c.stroke();
    c.lineWidth = 2; c.beginPath(); c.moveTo(1250, 200); c.lineTo(1330, 214); c.stroke();
    kure(c, 1250, 194, 5, '#E4B25E', 0.7);
    /* burun: halat deliği ve çapa */
    kure(c, 1190, 488, 8, '#2E2840', 0.4);
    c.strokeStyle = '#E8C27A'; c.lineWidth = 2.6; c.beginPath(); c.arc(1190, 488, 9, 0, TAU); c.stroke();
    c.save(); c.translate(1236, 510); c.strokeStyle = '#D9AE5E'; c.lineWidth = 4; c.lineCap = 'round';
    c.beginPath(); c.moveTo(0, -16); c.lineTo(0, 16); c.moveTo(-9, -8); c.lineTo(9, -8); c.moveTo(-14, 6); c.quadraticCurveTo(-10, 18, 0, 17); c.quadraticCurveTo(10, 18, 14, 6); c.stroke();
    c.beginPath(); c.arc(0, -20, 4, 0, TAU); c.stroke();
    c.restore();
    /* lastik usturmaçalar (yumuşak) */
    for (i = 0; i < 3; i++) { var ux = 1300 + i * 110; kutu(c, ux - 14, 478, 28, 42, 12, '#6A5A62'); c.strokeStyle = 'rgba(80,60,60,0.6)'; c.lineWidth = 2; c.beginPath(); c.moveTo(ux, 462); c.lineTo(ux, 480); c.stroke(); }
    c.restore();
  }
  function isketTahtasi(c, dy) {
    /* vapur kapısından iskeleye inen geçiş tahtası (her karede; vapurla birlikte hafifçe oynar) */
    var ax = 1306, bx = 1374, ay = 458 + dy, cxL = 1282, cxR = 1358, cy = 640;
    c.fillStyle = 'rgba(78,48,62,0.25)'; c.beginPath(); c.moveTo(cxL + 8, cy + 4); c.lineTo(cxR + 18, cy + 4); c.lineTo(cxR + 8, cy + 12); c.lineTo(cxL, cy + 12); c.fill();
    c.beginPath(); c.moveTo(ax, ay); c.lineTo(bx, ay); c.lineTo(cxR, cy); c.lineTo(cxL, cy); c.closePath();
    c.fillStyle = vg(c, ay, cy, ['#C9A176', '#B48A62']); c.fill();
    c.strokeStyle = 'rgba(100,64,50,0.35)'; c.lineWidth = 2;
    for (var k = 1; k < 9; k++) { var u = k / 9, yy = ay + (cy - ay) * u, xl = ax + (cxL - ax) * u, xr = bx + (cxR - bx) * u; c.beginPath(); c.moveTo(xl, yy); c.lineTo(xr, yy); c.stroke(); }
    c.fillStyle = '#9C7258'; c.beginPath(); c.moveTo(cxL, cy); c.lineTo(cxR, cy); c.lineTo(cxR, cy + 7); c.lineTo(cxL, cy + 7); c.fill();
    c.strokeStyle = '#F2E6D2'; c.lineWidth = 3; c.lineCap = 'round';
    c.beginPath(); c.moveTo(ax - 2, ay - 34); c.lineTo(cxL - 2, cy - 36); c.moveTo(bx + 2, ay - 34); c.lineTo(cxR + 2, cy - 36); c.stroke();
    c.lineWidth = 2.4;
    for (k = 0; k <= 3; k++) { u = k / 3; c.beginPath(); c.moveTo(ax + (cxL - ax) * u - 2, ay + (cy - ay) * u - 34 + 0 * u); c.lineTo(ax + (cxL - ax) * u - 2, ay + (cy - ay) * u); c.moveTo(bx + (cxR - bx) * u + 2, ay + (cy - ay) * u - 34); c.lineTo(bx + (cxR - bx) * u + 2, ay + (cy - ay) * u); c.stroke(); }
  }
  /* tahta üstünde su birikintisi: ıslak koyu kenar, içinde gök ve fener direğinin yansıması */
  function birikintiTahta(c, x, y, rx, ry) {
    golge(c, x + 4, y + 4, rx + 22, ry + 10, 0.12);
    c.fillStyle = 'rgba(120,80,58,0.55)'; elips(c, x, y, rx + 14, ry + 6); c.fill();
    c.fillStyle = 'rgba(96,62,48,0.6)'; elips(c, x, y + 1, rx + 4, ry + 2.4); c.fill();
    c.save(); elips(c, x, y, rx, ry); c.clip();
    c.fillStyle = vg(c, y - ry, y + ry, ['#A897B4', '#D8C0C8', '#F8DFC2']); c.fillRect(x - rx, y - ry, rx * 2, ry * 2);
    c.fillStyle = 'rgba(94,74,92,0.42)'; c.fillRect(x + 108, y - ry, 7, ry * 2);
    c.fillStyle = 'rgba(255,240,200,0.5)'; elips(c, x + 112, y + ry * 0.6, 8, 3); c.fill();
    c.fillStyle = 'rgba(120,80,60,0.18)'; c.fillRect(x - rx, y - 1, rx * 2, 1.6);
    c.fillStyle = vg(c, y - ry, y - ry * 0.2, ['rgba(70,45,60,0.3)', 'rgba(70,45,60,0)']); c.fillRect(x - rx, y - ry, rx * 2, ry);
    c.restore();
    c.strokeStyle = 'rgba(255,250,238,0.75)'; c.lineWidth = 1.6; c.beginPath(); c.ellipse(x, y, rx - 1, ry - 0.6, 0, Math.PI * 0.12, Math.PI * 0.62); c.stroke();
    var R = rastgele(Math.round(x + y)), i;
    c.fillStyle = 'rgba(255,248,232,0.7)';
    for (i = 0; i < 7; i++) { var a = R() * TAU; elips(c, x + Math.cos(a) * (rx + 18 + R() * 14), y + Math.sin(a) * (ry + 7 + R() * 5), 3 + R() * 4, 1); c.fill(); }
    /* ıslak tahtadan birkaç minik su damlası izi */
    c.fillStyle = 'rgba(96,62,48,0.45)';
    for (i = 0; i < 5; i++) { elips(c, x - rx - 28 - i * 16, y + 6 - i * 2, 5 - i * 0.6, 2); c.fill(); }
  }

  var ISKELE = {
    nokta: IS,
    izYeri: 'birikinti',
    kenar: '#5E5066',
    bulut: [[120, 60, 0.85, 3.6], [760, 10, 0.7, 4.4], [1320, 90, 0.95, 3]],
    arka: function (c) {
      gok(c);
      uzakKiyi(c, 432, [{ tip: 'kule', x: 120, s: 0.5 }, { tip: 'galata', x: 560, s: 0.92 }, { tip: 'cami', x: 905, s: 1.0 }, { tip: 'cami', x: 1300, s: 0.6 }]);
    },
    on: function (c) {
      var R = rastgele(83), i;
      /* denizde Kız Kulesi ve uzak bir yelkenli */
      kizKulesi(c, 1030, 516, 1.05);
      c.save(); c.translate(320, 488); c.fillStyle = 'rgba(150,130,150,0.55)';
      c.beginPath(); c.moveTo(-16, 0); c.lineTo(16, 0); c.lineTo(12, 5); c.lineTo(-12, 5); c.fill();
      c.beginPath(); c.moveTo(0, -2); c.lineTo(0, -34); c.lineTo(14, -4); c.fill(); c.fillStyle = 'rgba(255,244,230,0.55)'; c.beginPath(); c.moveTo(-2, -4); c.lineTo(-2, -28); c.lineTo(-12, -4); c.fill();
      c.restore();
      /* yakın su: hafif dalga çizgileri */
      c.strokeStyle = 'rgba(255,246,236,0.3)'; c.lineWidth = 1.6;
      for (i = 0; i < 30; i++) { var wx = R() * W, wy = 530 + R() * 48; c.beginPath(); c.moveTo(wx, wy); c.quadraticCurveTo(wx + 12, wy - 3, wx + 24, wy); c.stroke(); }
      /* iskele: arka kenar kirişi ve tahta döşeme */
      c.fillStyle = 'rgba(70,52,80,0.3)'; c.fillRect(0, KENAR_Y - 6, W, 8);
      kutu(c, -10, KENAR_Y - 4, W + 20, 16, 4, '#A9825E', { icsiz: true });
      tahtalar(c, KENAR_Y + 12, H + T, '#D7B48A', '#B98E66', 17);
      c.fillStyle = vg(c, KENAR_Y + 12, KENAR_Y + 40, ['rgba(78,48,62,0.22)', 'rgba(78,48,62,0)']); c.fillRect(0, KENAR_Y + 12, W, 28);
      /* kazıklar ve zincir */
      kaziklar(c);
      /* oturan martı kazıkta */
      oturanMarti(c, 902, 520, 1.15, -0.6);
      /* can simidi */
      kontur(c, 372, 324, 124, 284, canSimidi);
      /* fener direği */
      uzunGolge(c, 760, 654, 40, 240, 0.2); golge(c, 760, 654, 46, 9, 0.35);
      kontur(c, 690, 228, 140, 436, direkCiz, true);
      /* bilet gişesi */
      gise(c);
      kontur(c, 82, 316, 156, 212, gisePencere, true);
      /* iskele babası */
      kontur(c, 1000, 556, 150, 104, babaCiz);
      /* birikinti */
      birikintiTahta(c, 640, 702, 56, 14);
      /* ön plan: halat yumağı ve tahta sandık (sağ alt) */
      halatYumak(c, 1400, 1000, 46, '#D3AC74');
      kutu(c, 1490, 930, 130, 92, 8, '#C49A6C');
      c.strokeStyle = 'rgba(110,70,48,0.28)'; c.lineWidth = 2; for (i = 0; i < 4; i++) { c.beginPath(); c.moveTo(1490, 952 + i * 22); c.lineTo(1620, 952 + i * 22); c.stroke(); }
      golge(c, 1550, 1024, 80, 10, 0.3);
      /* sıcak ışık süzmesi */
      var gr = c.createRadialGradient(GUNES.x, GUNES.y, 50, GUNES.x, GUNES.y, 900); gr.addColorStop(0, 'rgba(255,230,180,0.14)'); gr.addColorStop(1, 'rgba(255,230,180,0)');
      c.fillStyle = gr; c.fillRect(0, 300, W, 800);
      isikla(c, KENAR_Y);
    },
    tac: function (c) {
      vapurBurun(c);
    },
    canli: function (c, t, o) {
      var i;
      /* martılar: çok yavaş süzülür */
      for (i = 0; i < 3; i++) {
        var span = W + 300, x = ((520 + i * 90 + t * (8 + i * 2)) % span) - 150;
        var y = 150 + i * 22 + Math.sin(t * 0.3 + i * 2) * 10;
        marti(c, x, y, 1.1 - i * 0.15, t * 2 + i * 1.7);
      }
      /* güneşin denizdeki parıltısı */
      for (i = 0; i < 7; i++) {
        var a = 0.25 + 0.25 * Math.sin(t * 0.9 + i * 1.9);
        c.fillStyle = 'rgba(255,246,222,' + a + ')'; c.fillRect(250 + i * 37 + (i % 3) * 9, 446 + i * 16 + (i % 2) * 6, 20 + (i % 3) * 8, 2);
      }
      /* vapur: hafifçe iner kalkar */
      var dy = Math.sin(t * 0.55) * 1.6;
      if (o && o.tac) {
        var hU = W * o.tac.height / o.tac.width;
        c.drawImage(o.tac, 0, 500 - hU / 2 + dy, W, hU); o.tacCizildi = true;
      }
      /* baca dumanı */
      duman(c, 1556, 84 + dy, t, -60, 0.06);
      /* su çizgisi köpükleri */
      c.strokeStyle = 'rgba(255,250,242,0.55)'; c.lineWidth = 2; c.lineCap = 'round';
      for (i = 0; i < 6; i++) {
        var k = (t * 0.12 + i / 6) % 1, fx = 1210 + i * 66 + Math.sin(t * 0.4 + i) * 6;
        c.globalAlpha = Math.sin(k * Math.PI);
        c.beginPath(); c.moveTo(fx, 564 + k * 6); c.quadraticCurveTo(fx + 14, 561 + k * 6, fx + 28, 564 + k * 6); c.stroke();
      }
      c.globalAlpha = 1;
      /* geçiş tahtası ve babadan vapura uzanan halat */
      isketTahtasi(c, dy);
      halat(c, [1094, 588, 1150, 560, 1190, 489 + dy], '#D9B47E', 6);
      /* gişe çatısındaki martı: başını arada bir yavaşça çevirir */
      var b = Math.max(-1, Math.min(1, Math.sin(t * 0.22) * 2.2));
      oturanMarti(c, 238, 252, 1.1, b);
      birikintiCanli(c, 640, 702, 56, 14, t);
    },
    gece: function (c, t, k) {
      c.save(); c.globalCompositeOperation = 'lighter';
      var n = 0.85 + 0.15 * Math.sin(t * 0.8);
      hale(c, 714, 284, 110 * n, 0.5 * k); hale(c, 806, 284, 110 * n, 0.5 * k); hale(c, 760, 258, 90 * n, 0.4 * k);
      hale(c, 160, 450, 120, 0.42 * k); hale(c, 1340, 424, 70, 0.4 * k);
      var dy = Math.sin(t * 0.55) * 1.6;
      for (var i = 0; i < 6; i++) { var wx = 1270 + i * 64; if (wx > 1316 && wx < 1404) continue; hale(c, wx, 388 + dy, 40, 0.32 * k); }
      for (i = 0; i < 4; i++) hale(c, 1365 + i * 50, 247 + dy, 30, 0.28 * k);
      hale(c, 1026, 462, 26, 0.5 * k, '#FFF0C8');
      var R = rastgele(9);
      for (i = 0; i < 26; i++) hale(c, 320 + R() * 820, 400 + R() * 28, 7, 0.55 * k * (0.7 + 0.3 * Math.sin(t * 0.6 + i)), '#FFE8B0');
      c.restore();
      /* fener camları ışıklı */
      c.save(); c.globalAlpha = 0.6 * k; c.fillStyle = '#FFF4CF';
      c.beginPath(); c.arc(714, 284, 17, 0, TAU); c.arc(806, 284, 17, 0, TAU); c.fill(); c.beginPath(); c.arc(760, 258, 14, 0, TAU); c.fill();
      c.restore();
    }
  };

  /* ======================================================================== VAPUR GÜVERTESİ */
  var VN = {
    baca: { x: 792, y: 300 }, filika: { x: 300, y: 318 }, cay: { x: 560, y: 552 }, kamara: { x: 1250, y: 470 }, guverte: { x: 990, y: 700 }
  };
  var KUPESTE = 476, GUV = 606, EGIM = 0.1; /* küpeşte üst çizgisi, güverte çizgisi, baca eğimi */

  /* akan kıyı şeridi (bir kez çizilir, kayarak tekrar eder) */
  var SW = 2400, SY0 = 240, SY1 = KUPESTE, serit = null, seritS = 0, seritIsik = [];
  function seritYap(s) {
    var cv = document.createElement('canvas'), SH = SY1 - SY0;
    cv.width = Math.ceil(SW * s); cv.height = Math.ceil(SH * s);
    var c = cv.getContext('2d'); c.setTransform(s, 0, 0, s, 0, -SY0 * s);
    var su = 452, R = rastgele(55), i, x, kopya;
    seritIsik = [];
    function her(fn) { for (kopya = -1; kopya <= 1; kopya++) { c.save(); c.translate(kopya * SW, 0); fn(); c.restore(); } }
    function tepe(x, a, b, p) { return su - a - b * (0.5 + 0.5 * Math.sin(x / SW * TAU * p + a)); }
    /* uzak tepeler */
    c.fillStyle = vg(c, 300, su, ['#D3BDC8', '#C9B5C0']);
    c.beginPath(); c.moveTo(0, su); for (x = 0; x <= SW; x += 16) c.lineTo(x, tepe(x, 70, 60, 3) - 18 * Math.sin(x / SW * TAU * 7)); c.lineTo(SW, su); c.closePath(); c.fill();
    /* Boğaz köprüsü (uzak, soluk) */
    her(function () {
      var bx0 = 1500, bx1 = 2020, by = 392;
      c.fillStyle = 'rgba(176,156,176,0.9)';
      c.fillRect(bx0 - 5, 300, 10, su - 300); c.fillRect(bx1 - 5, 300, 10, su - 300); c.fillRect(bx0 - 9, 300, 18, 5); c.fillRect(bx1 - 9, 300, 18, 5);
      c.fillRect(bx0 - 160, by, bx1 - bx0 + 320, 6);
      c.strokeStyle = 'rgba(176,156,176,0.9)'; c.lineWidth = 2;
      c.beginPath(); c.moveTo(bx0 - 160, by); c.lineTo(bx0, 302); c.quadraticCurveTo((bx0 + bx1) / 2, by + 12, bx1, 302); c.lineTo(bx1 + 160, by); c.stroke();
      c.lineWidth = 1; for (var k = 1; k < 16; k++) { var u = k / 16, xx = bx0 + (bx1 - bx0) * u, yy = (1 - u) * (1 - u) * 302 + 2 * u * (1 - u) * (by + 12) + u * u * 302; c.beginPath(); c.moveTo(xx, yy); c.lineTo(xx, by); c.stroke(); }
    });
    /* yakın tepe: adaçayı-lila, ağaç kümeleri */
    c.fillStyle = vg(c, 340, su, ['#C3B8B6', '#B6AEAA']);
    c.beginPath(); c.moveTo(0, su); for (x = 0; x <= SW; x += 16) c.lineTo(x, tepe(x, 22, 54, 5) + 4 * Math.sin(x * 0.05)); c.lineTo(SW, su); c.closePath(); c.fill();
    her(function () {
      var R2 = rastgele(77);
      for (var k = 0; k < 120; k++) { var xx = R2() * SW, yy = tepe(xx, 22, 54, 5) + 6 + R2() * 26; if (yy > su - 30) continue; kure(c, xx, yy, 9 + R2() * 10, mix('#A9B29C', '#C4B4C0', 0.25 + R2() * 0.3), 0.5); }
    });
    /* Rumeli Hisarı benzeri kale: duvar ve üç yuvarlak kule */
    her(function () {
      var hx0 = 560, col = '#C2AAB6';
      c.fillStyle = col;
      c.beginPath(); c.moveTo(hx0 - 20, su - 30); c.lineTo(hx0 + 40, su - 92); c.lineTo(hx0 + 190, su - 70); c.lineTo(hx0 + 260, su - 30); c.closePath(); c.fill();
      [[hx0, 60, 18], [hx0 + 120, 104, 22], [hx0 + 240, 56, 16]].forEach(function (k) {
        c.fillStyle = col; c.fillRect(k[0] - k[2], su - k[1], k[2] * 2, k[1]);
        c.fillStyle = '#B49CAA'; c.beginPath(); c.moveTo(k[0] - k[2] - 3, su - k[1]); c.lineTo(k[0], su - k[1] - k[2] * 1.6); c.lineTo(k[0] + k[2] + 3, su - k[1]); c.fill();
      });
    });
    /* cami */
    her(function () { cami(c, 1180, su - 26, 0.62, '#B9A2B4'); cami(c, 2240, su - 24, 0.45, '#BEA8B8'); });
    /* kıyıdaki yalılar: sıcak pastel cepheler, koyu çatı, pencere sırası, suda yansıma */
    var renk = ['#EAD7BC', '#E3BFB0', '#D9B99B', '#C9CDB4', '#EAD0C2', '#D8C0B0'];
    var yali = [];
    for (x = 20; x < SW - 60;) {
      var w = 70 + R() * 70, h = 36 + R() * 34;
      if ((x > 1460 && x < 1560) || (x > 1980 && x < 2060)) { x += 40; continue; }
      yali.push([x, w, h, renk[Math.floor(R() * renk.length)], R()]);
      x += w + 18 + R() * 60;
    }
    her(function () {
      for (var k = 0; k < yali.length; k++) {
        var y0 = yali[k], xx = y0[0], ww = y0[1], hh = y0[2], cl = y0[3];
        var yb = su - 6;
        c.fillStyle = rgba(dk(cl, 0.2), 0.25); c.fillRect(xx + 2, yb + 4, ww - 4, hh * 0.45);
        kutu(c, xx, yb - hh, ww, hh, 2, mix(cl, '#D3BFCC', 0.22), { icsiz: true, isik: 0.12, koyu: 0.08 });
        c.fillStyle = mix('#B07A6C', '#C9B0BC', 0.35); c.beginPath(); c.moveTo(xx - 5, yb - hh + 1); c.lineTo(xx + ww * 0.5, yb - hh - 14); c.lineTo(xx + ww + 5, yb - hh + 1); c.fill();
        var n = Math.max(2, Math.floor(ww / 22));
        for (var j = 0; j < n; j++) {
          var px = xx + 8 + j * (ww - 16) / n + 2, pw = (ww - 16) / n - 6;
          c.fillStyle = 'rgba(140,120,140,0.55)'; c.fillRect(px, yb - hh + 10, pw, 10);
          if (hh > 50) c.fillRect(px, yb - hh + 28, pw, 10);
          if (kopya === 0 && (j + k) % 2 === 0) seritIsik.push([px + pw / 2, yb - hh + 15]);
        }
        c.fillStyle = 'rgba(120,96,110,0.35)'; c.fillRect(xx - 2, yb, ww + 4, 6);
      }
    });
    /* deniz: kıyı dibinden küpeşteye */
    c.fillStyle = vg(c, su, SY1, ['#BAB3C6', '#C5BCC8', '#CFC2C8']); c.fillRect(0, su, SW, SY1 - su);
    c.fillStyle = 'rgba(255,246,232,0.45)';
    for (i = 0; i < 70; i++) { elips(c, R() * SW, su + 4 + R() * (SY1 - su - 6), 10 + R() * 26, 1.2); c.fill(); }
    c.fillStyle = 'rgba(255,248,236,0.35)'; c.fillRect(0, su, SW, 2);
    return cv;
  }
  function seritOffset(t) { return ((t * 7) % SW + SW) % SW; }

  /* eğik baca (ipucu noktası): krem gövde, mürdüm tepe, bal rengi şerit, pirinç düdük; altta tahta oturak */
  function bacaCiz(c) {
    var x = 820, y0 = 176, y1 = GUV, w = 118;
    golge(c, x + 20, y1 + 2, 110, 14, 0.35);
    c.save(); c.transform(1, 0, EGIM, 1, -EGIM * y1, 0);
    /* gövde */
    c.fillStyle = hg(c, x - w / 2, x + w / 2, ['#FFF8EA', '#F4E6CC', '#E2CEAE', '#C9B092']);
    c.fillRect(x - w / 2, y0 + 10, w, y1 - y0 - 10);
    c.strokeStyle = 'rgba(150,110,80,0.18)'; c.lineWidth = 2;
    for (var yy = y0 + 110; yy < y1; yy += 70) { c.beginPath(); c.moveTo(x - w / 2, yy); c.lineTo(x + w / 2, yy); c.stroke(); }
    c.fillStyle = 'rgba(150,110,80,0.28)';
    for (yy = y0 + 110; yy < y1; yy += 70) for (var k = 0; k < 6; k++) { c.beginPath(); c.arc(x - w / 2 + 12 + k * 19, yy + 6, 1.6, 0, TAU); c.fill(); }
    /* mürdüm tepe ve bal şerit */
    c.fillStyle = hg(c, x - w / 2, x + w / 2, ['#6A5670', '#4A3B50', '#3A2E40']); c.fillRect(x - w / 2, y0 + 8, w, 54);
    c.fillStyle = hg(c, x - w / 2, x + w / 2, ['#F6D08A', '#E2B25A', '#B98A3E']); c.fillRect(x - w / 2, y0 + 62, w, 12);
    c.fillStyle = 'rgba(60,35,55,0.16)'; c.fillRect(x - w / 2, y0 + 74, w, 8);
    /* ağız */
    c.fillStyle = '#5A4860'; elips(c, x, y0 + 8, w / 2 + 4, 10); c.fill();
    c.fillStyle = '#2E2638'; elips(c, x, y0 + 7, w / 2 - 6, 6); c.fill();
    c.strokeStyle = 'rgba(255,236,214,0.35)'; c.lineWidth = 2; c.beginPath(); c.ellipse(x, y0 + 8, w / 2 + 2, 9, 0, Math.PI * 0.95, Math.PI * 1.6); c.stroke();
    /* pirinç düdük */
    c.strokeStyle = '#B98A3E'; c.lineWidth = 4; c.beginPath(); c.moveTo(x + w / 2 - 6, y0 + 150); c.lineTo(x + w / 2 + 16, y0 + 150); c.lineTo(x + w / 2 + 16, y0 + 112); c.stroke();
    kutu(c, x + w / 2 + 8, y0 + 86, 16, 28, 6, '#E2B25A', { icsiz: true });
    c.fillStyle = '#C99A48'; c.beginPath(); c.moveTo(x + w / 2 + 6, y0 + 88); c.lineTo(x + w / 2 + 26, y0 + 88); c.lineTo(x + w / 2 + 16, y0 + 78); c.fill();
    c.restore();
    /* oturak (tahta kasnak) */
    kutu(c, x - w / 2 - 20, y1 - 26, w + 40, 28, 8, '#B98A5C');
    c.strokeStyle = 'rgba(100,64,44,0.25)'; c.lineWidth = 2; c.beginPath(); c.moveTo(x - w / 2 - 16, y1 - 14); c.lineTo(x + w / 2 + 16, y1 - 14); c.stroke();
  }
  /* filika (ipucu noktası): iki kıvrık mataforanın ucunda halatlarla asılı krem filika, adaçayı branda, bal küpeşte */
  function filikaCiz(c) {
    var x0 = 214, x1 = 388, yU = 304, yA = 352, mx = (x0 + x1) / 2;
    /* halatlar */
    c.strokeStyle = '#E3CBA0'; c.lineWidth = 2.6;
    c.beginPath(); c.moveTo(196, 246); c.lineTo(x0 + 22, yU - 2); c.moveTo(406, 246); c.lineTo(x1 - 22, yU - 2); c.stroke();
    /* palanga makaraları */
    kure(c, 198, 254, 6, '#8E7A8C', 0.6); kure(c, 404, 254, 6, '#8E7A8C', 0.6);
    /* branda */
    c.beginPath(); c.moveTo(x0 + 8, yU); c.quadraticCurveTo(mx, yU - 34, x1 - 8, yU); c.closePath();
    c.fillStyle = vg(c, yU - 26, yU, ['#B7CBB0', '#97B293', '#7F9C7C']); c.fill();
    c.strokeStyle = 'rgba(80,100,76,0.4)'; c.lineWidth = 1.5;
    for (var k = 1; k < 6; k++) { var xx = x0 + 8 + (x1 - x0 - 16) * k / 6; c.beginPath(); c.moveTo(xx, yU); c.quadraticCurveTo(xx + (mx - xx) * 0.1, yU - 14, xx + (mx - xx) * 0.2, yU - 24 + Math.abs(mx - xx) * 0.1); c.stroke(); }
    /* gövde */
    c.beginPath(); c.moveTo(x0 - 6, yU - 6); c.quadraticCurveTo(x0 + 4, yA, mx, yA); c.quadraticCurveTo(x1 - 4, yA, x1 + 6, yU - 6); c.closePath();
    c.fillStyle = vg(c, yU - 6, yA, ['#FFFBF2', '#F4E8D6', '#DCC9B4']); c.fill();
    c.save(); c.clip();
    c.fillStyle = hg(c, x0, x1, ['rgba(255,240,214,0.3)', 'rgba(255,240,214,0)', 'rgba(80,50,70,0.15)']); c.fillRect(x0 - 10, yU - 10, x1 - x0 + 20, 60);
    c.fillStyle = 'rgba(86,96,130,0.55)'; c.fillRect(x0 - 10, yA - 10, x1 - x0 + 20, 12);
    c.restore();
    /* küpeşte */
    c.strokeStyle = '#C08E5E'; c.lineWidth = 7; c.lineCap = 'round'; c.beginPath(); c.moveTo(x0 - 6, yU - 5); c.quadraticCurveTo(mx, yU + 2, x1 + 6, yU - 5); c.stroke();
    c.strokeStyle = 'rgba(255,236,200,0.6)'; c.lineWidth = 2; c.beginPath(); c.moveTo(x0, yU - 7); c.quadraticCurveTo(mx, yU, x1, yU - 7); c.stroke();
    /* yan tutma halatı: sarkık fistolar */
    c.strokeStyle = '#D9B47E'; c.lineWidth = 2.4;
    for (k = 0; k < 5; k++) { var a = x0 + 14 + k * 32, b = a + 32; c.beginPath(); c.moveTo(a, yU + 10); c.quadraticCurveTo((a + b) / 2, yU + 22, b, yU + 10); c.stroke(); kure(c, a, yU + 10, 2.4, '#B98A5C', 0.5); }
  }
  function mataforalar(c) {
    var dc = '#F3EADB';
    for (var i = 0; i < 2; i++) {
      var x = i ? 432 : 172, d = i ? -1 : 1;
      golge(c, x + 4, GUV + 2, 22, 5, 0.3);
      c.strokeStyle = dk(dc, 0.25); c.lineWidth = 15; c.lineCap = 'round';
      c.beginPath(); c.moveTo(x, GUV); c.lineTo(x, 290); c.quadraticCurveTo(x, 236, x + d * 26, 242); c.stroke();
      c.strokeStyle = dc; c.lineWidth = 11;
      c.beginPath(); c.moveTo(x - 1, GUV); c.lineTo(x - 1, 290); c.quadraticCurveTo(x - 1, 238, x + d * 25, 243); c.stroke();
      c.strokeStyle = 'rgba(255,255,250,0.7)'; c.lineWidth = 3; c.beginPath(); c.moveTo(x - 4, GUV - 6); c.lineTo(x - 4, 292); c.stroke();
      kutu(c, x - 14, GUV - 20, 28, 20, 5, '#C9B9A4', { icsiz: true });
    }
  }
  /* kamara: krem duvar, bal rengi lambri, lombozlar; kapı (ipucu noktası) */
  function kamaraCiz(c) {
    var x0 = 1120;
    golge(c, x0 + 20, GUV + 2, 60, 10, 0.3);
    kutu(c, x0, 216, W - x0 + 10, GUV - 216, 6, '#F3E5CB', { ust: 0.08 });
    c.fillStyle = hg(c, x0, x0 + 24, ['rgba(255,244,222,0.4)', 'rgba(255,244,222,0)']); c.fillRect(x0, 216, 24, GUV - 216);
    /* lambri */
    kutu(c, x0, 520, W - x0 + 10, GUV - 520, 4, '#C49468', { icsiz: true });
    c.strokeStyle = 'rgba(100,64,44,0.25)'; c.lineWidth = 2;
    for (var x = x0 + 20; x < W; x += 30) { c.beginPath(); c.moveTo(x, 524); c.lineTo(x, GUV - 2); c.stroke(); }
    kutu(c, x0 - 4, 512, W - x0 + 14, 12, 4, '#A9764E', { icsiz: true });
    /* çatı saçağı ve üstündeki korkuluk */
    c.fillStyle = vg(c, 222, 266, ['rgba(74,40,52,0.28)', 'rgba(74,40,52,0)']); c.fillRect(x0, 222, W - x0, 44);
    kutu(c, x0 - 18, 200, W - x0 + 30, 22, 7, '#B98A5C', { icsiz: true });
    c.fillStyle = '#F7EFE2'; for (x = x0 - 6; x < W; x += 28) c.fillRect(x, 150, 4, 52);
    kutu(c, x0 - 16, 144, W - x0 + 30, 9, 4, '#C99A66', { icsiz: true });
    /* lombozlar */
    for (var i = 0; i < 2; i++) {
      var px = 1408 + i * 120, py = 372;
      kure(c, px, py, 32, '#D9B06A', 0.9);
      c.fillStyle = vg(c, py - 24, py + 24, ['#A497AE', '#CDB7B6', '#F0D4B0']); c.beginPath(); c.arc(px, py, 24, 0, TAU); c.fill();
      c.fillStyle = 'rgba(255,255,250,0.35)'; c.beginPath(); c.moveTo(px - 16, py + 12); c.lineTo(px + 6, py - 20); c.lineTo(px + 14, py - 16); c.lineTo(px - 8, py + 16); c.fill();
      for (var k = 0; k < 6; k++) { var a = k / 6 * TAU; kure(c, px + Math.cos(a) * 28.5, py + Math.sin(a) * 28.5, 2, '#B98A3E', 0.5); }
    }
    /* kafesli duvar lambası */
    kutu(c, 1508, 452, 26, 8, 3, '#6E5A6C', { icsiz: true });
    c.fillStyle = vg(c, 460, 496, ['#FFF1C8', '#F2C77E']); rr(c, 1510, 460, 22, 34, 8); c.fill();
    c.strokeStyle = '#6E5A6C'; c.lineWidth = 2; c.beginPath(); c.moveTo(1521, 460); c.lineTo(1521, 494); c.moveTo(1510, 477); c.lineTo(1532, 477); c.stroke();
    /* direk (üst güverte) */
    c.strokeStyle = '#6E5A6C'; c.lineWidth = 7; c.lineCap = 'round'; c.beginPath(); c.moveTo(1470, 146); c.lineTo(1470, -120); c.stroke();
    c.lineWidth = 4; c.beginPath(); c.moveTo(1430, -40); c.lineTo(1510, -40); c.stroke();
    kure(c, 1470, -126, 7, '#E4B25E', 0.7);
    kutu(c, 1458, -20, 24, 30, 8, '#F7EFE2', { icsiz: true });
  }
  function kamaraKapi(c) {
    var cx = 1250, x0 = 1196, x1 = 1304, yt = 380, yb = GUV - 4;
    golge(c, cx, yb + 4, 70, 8, 0.25);
    /* kasa */
    kutu(c, x0 - 12, yt - 12, x1 - x0 + 24, yb - yt + 12, 22, '#E7D3B2', { icsiz: true });
    /* kapı kanadı */
    kutu(c, x0, yt, x1 - x0, yb - yt, 16, '#B07E55', { ust: 0.12 });
    c.fillStyle = hg(c, x0, x1, ['rgba(255,236,210,0.18)', 'rgba(255,236,210,0)', 'rgba(60,30,40,0.14)']); rr(c, x0, yt, x1 - x0, yb - yt, 16); c.fill();
    /* paneller */
    kutu(c, x0 + 14, 500, x1 - x0 - 28, 40, 6, '#A3714A', { icsiz: true, isik: 0.1 });
    kutu(c, x0 + 14, 548, x1 - x0 - 28, 44, 6, '#A3714A', { icsiz: true, isik: 0.1 });
    /* kapı lombozu: pirinç halka, sıcak ışıklı cam */
    kure(c, cx, 438, 34, '#DDB467', 0.9);
    c.fillStyle = vg(c, 412, 464, ['#FFEABC', '#F2BE7A', '#E0A060']); c.beginPath(); c.arc(cx, 438, 25, 0, TAU); c.fill();
    var gr = c.createRadialGradient(cx - 6, 430, 2, cx, 438, 26); gr.addColorStop(0, 'rgba(255,252,230,0.9)'); gr.addColorStop(1, 'rgba(255,240,200,0)'); c.fillStyle = gr; c.beginPath(); c.arc(cx, 438, 25, 0, TAU); c.fill();
    c.fillStyle = 'rgba(255,255,250,0.45)'; c.beginPath(); c.moveTo(cx - 16, 450); c.lineTo(cx + 4, 418); c.lineTo(cx + 12, 422); c.lineTo(cx - 8, 454); c.fill();
    for (var k = 0; k < 8; k++) { var a = k / 8 * TAU; kure(c, cx + Math.cos(a) * 30, 438 + Math.sin(a) * 30, 2.2, '#B98A3E', 0.5); }
    /* pirinç kol ve kilit aynası */
    kutu(c, x1 - 26, 486, 12, 30, 5, '#D6AE5E', { icsiz: true });
    c.strokeStyle = '#E8C27A'; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); c.moveTo(x1 - 20, 494); c.lineTo(x1 - 40, 494); c.stroke();
    /* eşik */
    kutu(c, x0 - 14, yb - 4, x1 - x0 + 28, 12, 4, '#C9A276', { icsiz: true });
    /* kapı üstündeki minik çatı (kemer saçağı) */
    c.fillStyle = '#C49468'; c.beginPath(); c.moveTo(x0 - 22, yt - 10); c.quadraticCurveTo(cx, yt - 44, x1 + 22, yt - 10); c.lineTo(x1 + 22, yt - 2); c.quadraticCurveTo(cx, yt - 34, x0 - 22, yt - 2); c.closePath(); c.fill();
  }
  /* küpeşte: bal rengi tahta tırabzan, beyaz demir dikmeler ve iki yatay çubuk, krem borda sacı */
  function kupeste(c) {
    var y0 = KUPESTE;
    c.fillStyle = 'rgba(78,48,62,0.16)'; c.fillRect(0, y0 + 16, W, 6);
    c.fillStyle = '#F4ECDF';
    for (var x = 30; x < W; x += 92) { c.fillRect(x - 3, y0 + 14, 7, 90); }
    for (var k = 0; k < 2; k++) { kutu(c, -10, y0 + 40 + k * 28, W + 20, 5, 2, '#F4ECDF', { icsiz: true }); }
    kutu(c, -10, y0, W + 20, 17, 6, '#C69462', { icsiz: true });
    c.fillStyle = 'rgba(255,236,200,0.55)'; c.fillRect(0, y0 + 2, W, 2);
    /* borda sacı */
    kutu(c, -10, y0 + 96, W + 20, GUV - y0 - 96, 3, '#F1E6D4', { icsiz: true });
    c.fillStyle = 'rgba(100,80,90,0.25)'; for (x = 70; x < W; x += 184) { rr(c, x, GUV - 12, 34, 8, 4); c.fill(); }
    c.fillStyle = '#C69462'; c.fillRect(-10, GUV - 4, W + 20, 4);
  }
  /* tahta sıra (yandan) */
  function sira(c, x0, x1, yz) {
    golge(c, (x0 + x1) / 2 + 10, yz + 2, (x1 - x0) * 0.55, 10, 0.3);
    var col = '#C69A6A';
    for (var k = 0; k < 2; k++) kutu(c, x0, yz - 92 + k * 18, x1 - x0, 13, 5, col, { icsiz: true });
    kutu(c, x0 - 4, yz - 46, x1 - x0 + 8, 14, 5, lit(col, 0.06), { icsiz: true });
    c.fillStyle = 'rgba(78,48,62,0.18)'; c.fillRect(x0, yz - 32, x1 - x0, 6);
    c.fillStyle = '#6E5A6C';
    [x0 + 16, x1 - 22].forEach(function (lx) {
      c.fillRect(lx, yz - 96, 6, 54); c.fillRect(lx, yz - 34, 6, 34);
      c.beginPath(); c.moveTo(lx - 6, yz); c.lineTo(lx + 12, yz); c.lineTo(lx + 9, yz - 4); c.lineTo(lx - 3, yz - 4); c.fill();
    });
  }
  /* çay masası (ipucu noktası): pirinç tepside üç ince belli bardak, şekerlik ve küçük demlik */
  function cayCiz(c) {
    var x = 560, yt = 582;
    golge(c, x + 10, 664, 70, 10, 0.35);
    c.fillStyle = '#6E5A6C'; c.fillRect(x - 5, yt + 8, 10, 70);
    c.beginPath(); c.moveTo(x - 34, 664); c.quadraticCurveTo(x, 650, x + 34, 664); c.lineTo(x + 30, 668); c.lineTo(x - 30, 668); c.fill();
    c.fillStyle = dk('#B98A5C', 0.2); elips(c, x, yt + 5, 74, 14); c.fill();
    c.fillStyle = vg(c, yt - 12, yt + 8, ['#E0B680', '#C69462']); elips(c, x, yt, 74, 13); c.fill();
    /* tepsi */
    c.fillStyle = '#B98A3E'; elips(c, x, yt - 3, 58, 10.5); c.fill();
    c.fillStyle = vg(c, yt - 12, yt + 4, ['#F6D48A', '#D6AE5E']); elips(c, x, yt - 5, 54, 8.6); c.fill();
    c.strokeStyle = 'rgba(255,248,220,0.7)'; c.lineWidth = 1.6; c.beginPath(); c.ellipse(x, yt - 5, 50, 7, 0, Math.PI * 1.05, Math.PI * 1.6); c.stroke();
    /* demlik */
    var dx = x + 34, dy = yt - 8;
    c.fillStyle = vg(c, dy - 46, dy, ['#F4ECE2', '#D9CABA']);
    c.beginPath(); c.moveTo(dx - 13, dy); c.quadraticCurveTo(dx - 17, dy - 20, dx - 9, dy - 24); c.lineTo(dx + 9, dy - 24); c.quadraticCurveTo(dx + 17, dy - 20, dx + 13, dy); c.closePath(); c.fill();
    c.beginPath(); c.moveTo(dx - 9, dy - 24); c.quadraticCurveTo(dx - 12, dy - 38, dx - 6, dy - 42); c.lineTo(dx + 6, dy - 42); c.quadraticCurveTo(dx + 12, dy - 38, dx + 9, dy - 24); c.closePath(); c.fill();
    c.strokeStyle = '#D9CABA'; c.lineWidth = 3; c.beginPath(); c.moveTo(dx + 12, dy - 10); c.quadraticCurveTo(dx + 24, dy - 14, dx + 24, dy - 24); c.stroke();
    kure(c, dx, dy - 45, 3.2, '#D6AE5E', 0.6);
    c.fillStyle = '#C08E5E'; c.fillRect(dx - 13, dy - 26, 26, 3);
    c.fillStyle = 'rgba(255,255,250,0.6)'; c.fillRect(dx - 8, dy - 20, 3, 14);
    /* şekerlik */
    kure(c, x - 40, yt - 12, 8, '#F4ECE2', 0.6);
    c.fillStyle = '#F4ECE2'; c.fillRect(x - 46, yt - 12, 12, 6);
    kure(c, x - 40, yt - 21, 2.5, '#D6AE5E', 0.6);
    /* bardaklar */
    cayBardagi(c, x - 18, yt - 6, 1.05); cayBardagi(c, x + 4, yt - 3, 1.05); cayBardagi(c, x - 4, yt - 11, 1.0);
  }
  /* ıslak güverte (iz yeri): tahtalar koyulaşmış, üstünde gökyüzü parıltısı, kenarında damlalar */
  function islakGuverte(c, x, y, rx, ry) {
    c.save();
    var gr = c.createRadialGradient(x, y, 0, x, y, rx + 30); gr.addColorStop(0, 'rgba(96,58,42,0.42)'); gr.addColorStop(0.7, 'rgba(96,58,42,0.3)'); gr.addColorStop(1, 'rgba(96,58,42,0)');
    c.translate(x, y); c.scale(1, (ry + 10) / (rx + 30)); c.translate(-x, -y);
    c.fillStyle = gr; c.beginPath(); c.arc(x, y, rx + 30, 0, TAU); c.fill();
    c.restore();
    c.save(); elips(c, x, y, rx, ry); c.clip();
    c.fillStyle = vg(c, y - ry, y + ry, ['rgba(184,166,190,0.75)', 'rgba(222,196,200,0.65)', 'rgba(246,220,190,0.6)']); c.fillRect(x - rx, y - ry, rx * 2, ry * 2);
    c.fillStyle = 'rgba(150,110,80,0.25)'; for (var k = -2; k <= 2; k++) c.fillRect(x - rx, y + k * 8, rx * 2, 1.4);
    c.fillStyle = 'rgba(110,90,110,0.35)'; c.fillRect(x - 54, y - ry, 10, ry * 2);
    c.restore();
    c.strokeStyle = 'rgba(255,250,238,0.75)'; c.lineWidth = 1.6; c.beginPath(); c.ellipse(x, y, rx - 1, ry - 0.6, 0, Math.PI * 0.14, Math.PI * 0.6); c.stroke();
    var R = rastgele(611);
    for (k = 0; k < 9; k++) {
      var a = R() * TAU, dx = x + Math.cos(a) * (rx + 10 + R() * 22), dy = y + Math.sin(a) * (ry + 5 + R() * 8);
      c.fillStyle = 'rgba(110,70,52,0.4)'; elips(c, dx, dy + 1, 4 + R() * 3, 1.8); c.fill();
      c.fillStyle = 'rgba(255,250,236,0.8)'; elips(c, dx - 1, dy - 0.5, 1.6, 0.8); c.fill();
    }
  }

  var VAPUR = {
    nokta: VN,
    izYeri: 'guverte',
    kenar: '#55506A',
    bulut: [[200, 40, 0.9, 4.6], [900, -20, 0.75, 3.6], [1500, 70, 0.85, 4]],
    arka: function (c) {
      gok(c);
      c.fillStyle = vg(c, 440, H + T, ['#BAB3C6', '#C8BDC8', '#D7C6C4']); c.fillRect(0, 440, W, H + T - 440);
    },
    on: function (c) {
      var i;
      kupeste(c);
      tahtalar(c, GUV, H + T, '#D4A877', '#B5865A', 29);
      c.fillStyle = vg(c, GUV, GUV + 30, ['rgba(78,48,62,0.26)', 'rgba(78,48,62,0)']); c.fillRect(0, GUV, W, 30);
      /* sıralar */
      sira(c, 410, 700, 640);
      sira(c, 880, 1080, 640);
      /* can yeleği sandığı (sol, Feza'nın arkasında) */
      kutu(c, 20, 560, 120, 64, 8, '#C9A276');
      c.strokeStyle = 'rgba(100,64,44,0.25)'; c.lineWidth = 2; c.beginPath(); c.moveTo(24, 584); c.lineTo(136, 584); c.stroke();
      golge(c, 80, 626, 70, 8, 0.3);
      /* çay masası */
      kontur(c, 470, 500, 190, 176, cayCiz, true);
      /* ıslak güverte */
      islakGuverte(c, 990, 702, 60, 15);
      /* ön plan: halat yumağı ve güverte halkası */
      halatYumak(c, 1420, 1000, 48, '#D3AC74');
      kure(c, 640, 1040, 10, '#7A6478', 0.7); c.strokeStyle = '#8E7A8C'; c.lineWidth = 5; c.beginPath(); c.ellipse(640, 1050, 20, 8, 0, 0, TAU); c.stroke();
      var gr = c.createRadialGradient(GUNES.x, GUNES.y, 50, GUNES.x, GUNES.y, 900); gr.addColorStop(0, 'rgba(255,230,180,0.14)'); gr.addColorStop(1, 'rgba(255,230,180,0)');
      c.fillStyle = gr; c.fillRect(0, KUPESTE, W, H + T - KUPESTE);
      isikla(c, GUV);
    },
    tac: function (c) {
      mataforalar(c);
      kontur(c, 176, 236, 236, 132, filikaCiz);
      kamaraCiz(c);
      kontur(c, 1160, 336, 180, 280, kamaraKapi);
      kontur(c, 690, 150, 240, 470, bacaCiz);
      isikla(c, GUV);
    },
    canli: function (c, t, o) {
      var i;
      /* akan kıyı */
      var s = Math.min(2, Math.max(1, olcAl(c)));
      if (!serit || seritS !== s) { serit = seritYap(s); seritS = s; }
      var off = seritOffset(t), SH = SY1 - SY0;
      c.drawImage(serit, -off, SY0, SW, SH);
      if (SW - off < W) c.drawImage(serit, SW - off, SY0, SW, SH);
      /* güverteyi izleyen martılar */
      for (i = 0; i < 2; i++) {
        var mx = 560 + i * 420 + Math.sin(t * 0.16 + i * 2.4) * 120, my = 120 + i * 40 + Math.sin(t * 0.35 + i) * 18;
        marti(c, mx, my, 1.15 - i * 0.2, t * 1.8 + i * 2);
      }
      /* üst yapı (taç) */
      if (o && o.tac) { var hU = W * o.tac.height / o.tac.width; c.drawImage(o.tac, 0, 500 - hU / 2, W, hU); o.tacCizildi = true; }
      /* baca dumanı (gemi sağa gider, duman sola kayar) */
      duman(c, 820 + (176 - GUV) * EGIM, 172, t, -110, 0.07);
      /* direkteki flama */
      var f = Math.sin(t * 1.1) * 4;
      c.fillStyle = '#E8B24F'; c.beginPath(); c.moveTo(1470, -100); c.quadraticCurveTo(1430, -96 + f, 1400, -88 + f * 1.4); c.lineTo(1470, -78); c.closePath(); c.fill();
      /* çay buharı */
      buhar(c, 552, 556, t, 0.8);
      buhar(c, 594, 540, t + 1.3, 0.6);
      birikintiCanli(c, 990, 702, 60, 15, t);
    },
    gece: function (c, t, k) {
      c.save(); c.globalCompositeOperation = 'lighter';
      var off = seritOffset(t);
      for (var i = 0; i < seritIsik.length; i++) {
        var x = seritIsik[i][0] - off; if (x < -20) x += SW; if (x > 1100 || (x > 722 && x < 884)) continue;
        hale(c, x, seritIsik[i][1], 9, 0.6 * k, '#FFE6A8');
      }
      hale(c, 1250, 438, 90, 0.5 * k); hale(c, 1408, 372, 70, 0.35 * k); hale(c, 1528, 372, 70, 0.35 * k);
      hale(c, 1521, 477, 80, 0.55 * k); hale(c, 1470, -126, 40, 0.45 * k, '#FFF0C8');
      for (i = 0; i < 10; i++) hale(c, 1130 + i * 50, 212, 22, 0.45 * k * (0.8 + 0.2 * Math.sin(t * 0.7 + i)), '#FFE2A0');
      c.restore();
      c.save(); c.globalAlpha = 0.85 * k;
      for (i = 0; i < 10; i++) { c.fillStyle = '#FFEFC0'; c.beginPath(); c.arc(1130 + i * 50, 214, 3.4, 0, TAU); c.fill(); }
      c.restore();
    }
  };

  g.SAHNE_EK = g.SAHNE_EK || {};
  g.SAHNE_EK.iskele = ISKELE;
  g.SAHNE_EK.vapur = VAPUR;
})(typeof window !== 'undefined' ? window : globalThis);
