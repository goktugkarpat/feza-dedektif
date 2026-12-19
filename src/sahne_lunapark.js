/* SAHNE_EK.lunapark ve SAHNE_EK.cadir — Lunapark mahallesinin iki sahnesi (PLAN50 §8; büyük final burada).
   lunapark: akşamüstü küçük bir lunapark; uzakta İstanbul silüeti, çok yavaş dönen dönme dolap, atlıkarınca,
             pamuk şekerci, balon arabası, ampul dizileri. Noktalar: donmedolap, atlikarinca, pamukseker, balonlar, camur (iz).
   cadir:    şenlik çadırının içi; çizgili çadır tavanı (üst taşma tavan), Karagöz perdesi (düz, ışıklı bez), minderler,
             sahne sandığı, fener kümesi, talaşlı zemin. Noktalar: perde, minder, sandik, fenerler, talas (iz).
   Biçim src/sahne.js'teki FIRIN/PARK/MEYDAN ile aynı: arka/on bir kez önbelleğe (y −130…1130), canli her karede,
   gece(c,t,k) gece/şenlik ışıkları, onPlan alt köşe süsleri. Yazı, harf, rakam yok; palyaço, böcek, hızlı yanıp sönme yok.
   Canlı parçalar (dolap, atlar, balonlar, fenerler) bir kez küçük tuvallere çizilir ve sahne renk notuyla notlanır. */
(function (g) {
  'use strict';
  var W = 1600, UST = -130, ALT = 1130, TAU = Math.PI * 2;
  var GUNES = { x: 330, y: 318 };

  function hata(et, e) { try { if (g.DF && g.DF.hata) g.DF.hata(et, e); else if (g.console) console.error(et, e); } catch (e2) { } }

  /* ---------- renk yardımcıları (src/sahne.js'ten) ---------- */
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

  /* ---------- çizim yardımcıları (src/sahne.js'ten) ---------- */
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
  /* o anki çizim ölçeği (önbellek tuvali ya da parça tuvali) */
  function olc(c) {
    try { var m = c.getTransform(); var s = Math.sqrt(m.a * m.a + m.b * m.b); if (s > 0 && isFinite(s)) return s; } catch (e) { }
    return 1;
  }
  /* ipucu nesnesi: ince koyu kontur + yumuşak hale (src/sahne.js ile aynı görünüm) */
  function kontur(c, kx, ky, kw, kh, fn, acik) {
    var s = olc(c), cv = document.createElement('canvas');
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

  /* ---------- canlı parçalar: küçük tuvaller ---------- */
  /* fn yerel koordinatta çizer; parça yerel (x0,y0,w,h) dikdörtgenini tutar */
  function parca(x0, y0, w, h, s, fn) {
    var cv = document.createElement('canvas');
    cv.width = Math.max(1, Math.ceil(w * s)); cv.height = Math.max(1, Math.ceil(h * s));
    var k = cv.getContext('2d'); k.setTransform(s, 0, 0, s, -x0 * s, -y0 * s);
    try { fn(k); } catch (e) { hata('SAHNE_EK.lunapark.parca', e); }
    return { cv: cv, x: x0, y: y0, w: w, h: h };
  }
  function bas(c, p, x, y) { c.drawImage(p.cv, x + p.x, y + p.y, p.w, p.h); }
  /* sahne renk notunun (src/sahne.js › notlandir) aynısı, parçanın sahnedeki yerine göre */
  function notRenk(x, y) {
    var d = Math.sqrt((x - GUNES.x) * (x - GUNES.x) + (y - GUNES.y) * (y - GUNES.y)), u = Math.max(0, Math.min(1, (d - 60) / 1440));
    var A = [255, 206, 140, 0.6], B = [255, 200, 150, 0.22], C = [60, 36, 80, 0.3], p, q, k;
    if (u < 0.45) { p = A; q = B; k = u / 0.45; } else { p = B; q = C; k = (u - 0.45) / 0.55; }
    return 'rgba(' + Math.round(p[0] + (q[0] - p[0]) * k) + ',' + Math.round(p[1] + (q[1] - p[1]) * k) + ',' + Math.round(p[2] + (q[2] - p[2]) * k) + ',' + (p[3] + (q[3] - p[3]) * k).toFixed(3) + ')';
  }
  function notla(p, x, y) {
    try {
      var cv = p.cv, w = cv.width, h = cv.height, t = document.createElement('canvas'); t.width = w; t.height = h;
      var k = t.getContext('2d');
      k.drawImage(cv, 0, 0);
      k.globalCompositeOperation = 'multiply'; k.globalAlpha = 0.4; k.drawImage(cv, 0, 0);
      k.globalCompositeOperation = 'soft-light'; k.globalAlpha = 0.5; k.drawImage(cv, 0, 0); k.globalAlpha = 1;
      k.fillStyle = notRenk(x, y); k.fillRect(0, 0, w, h);
      k.globalCompositeOperation = 'destination-in'; k.drawImage(cv, 0, 0);
      var c = cv.getContext('2d'); c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'copy'; c.drawImage(t, 0, 0); c.restore();
      t.width = t.height = 1;
    } catch (e) { }
  }
  /* canli'nin ölçeği: önbellekteki gibi 1, 1.5 ya da 2 */
  function canliOlcek(c) { var s = olc(c); return Math.max(1, Math.min(2, Math.ceil(s * 2 - 0.05) / 2)); }
  /* ışık hâlesi (bir kez): ampul, fener, kabin pencereleri */
  var HALE = null;
  function hale() {
    if (HALE) return HALE;
    var cv = document.createElement('canvas'); cv.width = cv.height = 96;
    var k = cv.getContext('2d'), gr = k.createRadialGradient(48, 48, 0, 48, 48, 48);
    gr.addColorStop(0, 'rgba(255,240,196,1)'); gr.addColorStop(0.18, 'rgba(255,226,160,0.75)'); gr.addColorStop(0.5, 'rgba(255,196,120,0.22)'); gr.addColorStop(1, 'rgba(255,186,110,0)');
    k.fillStyle = gr; k.fillRect(0, 0, 96, 96);
    HALE = cv; return cv;
  }
  function parla(c, x, y, r, a) { if (a > 0.003) { c.globalAlpha = Math.min(1, a); c.drawImage(hale(), x - r, y - r, 2 * r, 2 * r); } }
  /* yavaş nefes: 6–9 saniyelik dalga; asla yanıp sönmez */
  function nefes(t, i) { return 0.5 + 0.5 * Math.sin(t * 0.75 + i * 1.7); }

  /* ---------- gökyüzü ve uzak kıyı ---------- */
  function gokAksam(c) {
    c.fillStyle = vg(c, UST, 470, ['#B7A2C6', '#CFB2C8', '#E8C1BF', '#F6D0B2', '#FCE1BE']); c.fillRect(0, UST, W, ALT - UST);
    var gr = c.createRadialGradient(GUNES.x, GUNES.y, 0, GUNES.x, GUNES.y, 720);
    gr.addColorStop(0, 'rgba(255,236,196,0.95)'); gr.addColorStop(0.12, 'rgba(255,214,168,0.55)'); gr.addColorStop(0.45, 'rgba(248,196,166,0.18)'); gr.addColorStop(1, 'rgba(248,196,166,0)');
    c.fillStyle = gr; c.fillRect(0, UST, W, ALT - UST);
    c.fillStyle = 'rgba(255,244,222,0.96)'; c.beginPath(); c.arc(GUNES.x, GUNES.y, 40, 0, TAU); c.fill();
    c.save(); c.globalCompositeOperation = 'lighter';
    for (var n = 0; n < 6; n++) {
      var a0 = -0.05 + n * 0.24, a1 = a0 + 0.12;
      var gr2 = c.createRadialGradient(GUNES.x, GUNES.y, 0, GUNES.x, GUNES.y, 1200);
      gr2.addColorStop(0, 'rgba(255,215,170,0)'); gr2.addColorStop(0.25, 'rgba(255,215,170,0.03)'); gr2.addColorStop(1, 'rgba(255,215,170,0)');
      c.fillStyle = gr2; c.beginPath(); c.moveTo(GUNES.x, GUNES.y); c.arc(GUNES.x, GUNES.y, 1200, a0, a1); c.closePath(); c.fill();
    }
    c.restore();
    var R = rastgele(417), i;
    /* ince, uzun pembe tül bulutlar */
    for (i = 0; i < 9; i++) {
      var y = -90 + R() * 330, x = R() * W, w = 160 + R() * 280;
      c.fillStyle = 'rgba(255,232,226,' + (0.16 + R() * 0.16) + ')'; elips(c, x, y, w, 5 + R() * 5); c.fill();
    }
    /* akşamın ilk birkaç yıldızı, yalnız en üstte ve çok soluk */
    for (i = 0; i < 16; i++) { c.fillStyle = 'rgba(255,250,236,' + (0.25 + R() * 0.25) + ')'; elips(c, R() * W, -124 + R() * 110, 1.2 + R() * 1.3, 1.2 + R() * 1.3); c.fill(); }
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
  function uzakKiyi(c, y0, derin, siluet) {
    var R = rastgele(31), x, i;
    c.fillStyle = vg(c, y0 - 110, y0, ['#D3B9C6', '#C7AEBE']);
    c.beginPath(); c.moveTo(0, y0);
    for (x = 0; x <= W; x += 20) c.lineTo(x, y0 - 34 - 22 * Math.sin(x * 0.0042 + 1.2) - 12 * Math.sin(x * 0.013 + 0.4));
    c.lineTo(W, y0); c.closePath(); c.fill();
    var col = '#BBA1B6';
    for (x = 0; x < W; x += 14 + R() * 18) {
      var hb = y0 - 22 - 22 * Math.sin(x * 0.0042 + 1.2) * 0.6 - R() * 18;
      c.fillStyle = mix(col, '#D1BBCB', 0.2 + R() * 0.4); c.fillRect(x, hb, 10 + R() * 14, y0 - hb);
    }
    for (i = 0; i < siluet.length; i++) {
      var s = siluet[i];
      if (s.tip === 'cami') cami(c, s.x, y0 - 6, s.s, '#AF96AD'); else kule(c, s.x, y0 - 6, s.s, '#AF96AD');
    }
    c.fillStyle = vg(c, y0, y0 + derin, ['#B6AEC6', '#C8BBC8', '#DCCAC6']); c.fillRect(0, y0, W, derin);
    c.fillStyle = 'rgba(255,238,215,0.5)';
    for (i = 0; i < 28; i++) { var gy = y0 + 4 + R() * (derin - 8), gx = GUNES.x - 160 + R() * 320 + (gy - y0) * 0.5, gw = 16 + R() * 40; c.fillRect(gx, gy, gw, 2); }
    c.fillStyle = 'rgba(255,248,236,0.35)'; c.fillRect(0, y0, W, 2);
  }
  /* akşam ışığı (ön katmana bir kez; yalnız çizili piksellere) */
  function isikla(c, zeminY, guc) {
    guc = guc == null ? 1 : guc;
    c.save(); c.globalCompositeOperation = 'source-atop';
    var gr = c.createRadialGradient(GUNES.x, GUNES.y, 40, GUNES.x, GUNES.y, 1500);
    gr.addColorStop(0, 'rgba(255,186,110,' + (0.2 * guc) + ')'); gr.addColorStop(0.45, 'rgba(255,180,112,' + (0.09 * guc) + ')'); gr.addColorStop(1, 'rgba(255,180,112,0)');
    c.fillStyle = gr; c.fillRect(0, UST, W, ALT - UST);
    c.fillStyle = hg(c, 700, W, ['rgba(92,52,82,0)', 'rgba(92,52,82,0.09)']); c.fillRect(700, UST, W - 700, zeminY - UST);
    c.fillStyle = vg(c, zeminY, ALT, ['rgba(255,186,120,0.1)', 'rgba(255,176,110,0.08)', 'rgba(104,58,50,0.18)']); c.fillRect(0, zeminY, W, ALT - zeminY);
    c.restore();
  }
  /* çamurlu birikinti (iz yeri) */
  function birikinti(c, x, y, rx, ry, yansima) {
    golge(c, x + 4, y + 4, rx + 22, ry + 10, 0.14);
    c.fillStyle = '#9C7A5E'; elips(c, x, y, rx + 10, ry + 5.5); c.fill();
    c.fillStyle = '#7E5F47'; elips(c, x, y + 1, rx + 3.5, ry + 2.2); c.fill();
    c.save(); elips(c, x, y, rx, ry); c.clip();
    c.fillStyle = vg(c, y - ry, y + ry, ['#A897B4', '#D8C0C8', '#F8DFC2']); c.fillRect(x - rx, y - ry, rx * 2, ry * 2);
    if (yansima) yansima(c);
    c.fillStyle = vg(c, y - ry, y - ry * 0.2, ['rgba(70,45,60,0.3)', 'rgba(70,45,60,0)']); c.fillRect(x - rx, y - ry, rx * 2, ry);
    c.restore();
    c.strokeStyle = 'rgba(255,250,238,0.75)'; c.lineWidth = 1.6; c.beginPath(); c.ellipse(x, y, rx - 1, ry - 0.6, 0, Math.PI * 0.12, Math.PI * 0.62); c.stroke();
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
  function yaprakKume(c, x, y, r, col, s) {
    c.fillStyle = col; c.beginPath();
    for (var i = 0; i < 9; i++) { var a = i / 9 * TAU + s, d = r * (0.62 + 0.14 * Math.sin(i * 2.3 + s * 3)); c.moveTo(x + Math.cos(a) * d + r * 0.42, y + Math.sin(a) * d * 0.85); c.arc(x + Math.cos(a) * d, y + Math.sin(a) * d * 0.85, r * 0.42, 0, TAU); }
    c.arc(x, y, r * 0.7, 0, TAU); c.fill();
  }
  function tutam(c, x, y, s, t, col) {
    for (var i = -3; i <= 3; i++) {
      var sw = Math.sin(t * 0.9 + x * 0.01 + i) * 3 * s, h = (30 + (3 - Math.abs(i)) * 9) * s;
      c.fillStyle = i % 2 ? col : lit(col, 0.15);
      c.beginPath(); c.moveTo(x + i * 7 * s - 5 * s, y); c.quadraticCurveTo(x + i * 9 * s + sw * 0.5, y - h * 0.6, x + i * 12 * s + sw, y - h); c.quadraticCurveTo(x + i * 8 * s + 2 * s, y - h * 0.5, x + i * 7 * s + 5 * s, y); c.fill();
    }
  }

  /* ---------- ampul dizileri ---------- */
  /* bir dizi: [x0,y0,x1,y1,sarkma,adet]; ampul yerleri önceden hesaplanır (gece ışıkları aynı yerleri kullanır) */
  function diziNoktalari(d) {
    var l = [];
    for (var i = 0; i < d[5]; i++) {
      var u = (i + 0.5) / d[5], x = d[0] + (d[2] - d[0]) * u, y = d[1] + (d[3] - d[1]) * u + d[4] * 4 * u * (1 - u);
      l.push([x, y + 9]);
    }
    return l;
  }
  var AMPUL_RENK = ['#FFF1C8', '#FBD3B0', '#F7E3A8', '#F5C9C2'];
  function ampulDizisi(c, d, tohum) {
    c.strokeStyle = 'rgba(98,63,66,0.55)'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(d[0], d[1]);
    c.quadraticCurveTo((d[0] + d[2]) / 2, (d[1] + d[3]) / 2 + d[4] * 2, d[2], d[3]); c.stroke();
    var l = diziNoktalari(d);
    for (var i = 0; i < l.length; i++) {
      var x = l[i][0], y = l[i][1];
      c.fillStyle = '#8A6A5E'; c.fillRect(x - 2.5, y - 10, 5, 5);
      kure(c, x, y, 6, AMPUL_RENK[(i + tohum) % 4], 0.7);
      c.fillStyle = 'rgba(255,255,250,0.85)'; elips(c, x - 2, y - 2.5, 1.6, 2.2); c.fill();
    }
  }
  function direk(c, x, yUst, yAlt) {
    golge(c, x + 6, yAlt, 18, 5, 0.25);
    kutu(c, x - 5, yUst, 10, yAlt - yUst, 4, '#B48F7C', { icsiz: true });
    kure(c, x, yUst - 2, 7, '#E7C48A', 0.8);
  }

  /* ======================================================================== LUNAPARK */
  var DOLAP = { x: 1010, y: 325, r: 195, kabin: 10, hiz: 0.05 };
  var LP_DIZI = [[150, 296, 322, 226, 26, 6], [322, 226, 562, 224, 44, 10], [1402, 236, 1588, 242, 36, 7]];
  var LP_AMPUL = [];
  (function () {
    for (var i = 0; i < LP_DIZI.length; i++) LP_AMPUL = LP_AMPUL.concat(diziNoktalari(LP_DIZI[i]));
  })();
  /* atlıkarınca saçağındaki ampuller ve pamuk şeker tentesindeki lamba */
  var AK = { x: 1402, tepe: 228, sacak: 338, sol: 1258, sag: 1546, zemin: 604 };
  var AK_AMPUL = [];
  (function () { for (var i = 0; i < 12; i++) AK_AMPUL.push([AK.sol + 12 + i * (AK.sag - AK.sol - 24) / 11, AK.sacak + 30]); })();
  var DOLAP_ACI = function (t) { return t * DOLAP.hiz; };
  var KABIN_RENK = ['#E8A08E', '#9CC2B4', '#C4A8D4', '#EFCB8E', '#E6A6B6'];
  var BALON = { x: 432, y: 398, ipX: 432, ipY: 486 };
  var BALONLAR = [[-46, -26, 25, '#F2A48C'], [-8, -52, 27, '#B9A0D2'], [34, -34, 25, '#8EC5B6'], [56, 6, 23, '#F1CF8C'],
    [-56, 18, 22, '#9DBEDD'], [-12, -6, 26, '#E79AAE'], [26, 22, 22, '#F4B98C'], [-30, 46, 20, '#C9B6DE']];
  var ATLAR = [{ x: 1318, y: 486, s: 0.84, faz: 0, ey: '#A9C6B8', yele: '#C8B0D6' }, { x: 1402, y: 500, s: 1, faz: 2.1, ey: '#E39C8C', yele: '#F2C9A0' },
    { x: 1488, y: 486, s: 0.84, faz: 4.2, ey: '#C9A8D8', yele: '#A9C6B8' }];

  function senlikCadiri(c, cx, yz) {
    /* sol uzakta şenlik çadırı (ikinci sahneye bağ): çizgili konik tavan, alçak duvar, sıcak ışıklı kapı */
    var r = 158, eY = yz - 92, tY = 318, n = 10, i;
    uzunGolge(c, cx + 40, yz, 300, 160, 0.14); golge(c, cx, yz, r + 20, 16, 0.25);
    function xa(a) { return cx + Math.sin(a) * r; }
    /* duvar */
    for (i = 0; i < n; i++) {
      var a0 = -Math.PI / 2 + i * Math.PI / n, a1 = a0 + Math.PI / n;
      var col = i % 2 ? '#F2E1C8' : '#DFA294';
      c.fillStyle = hg(c, xa(a0), xa(a1), [lit(col, 0.08), col, dk(col, 0.08)]);
      c.fillRect(xa(a0), eY, xa(a1) - xa(a0) + 0.6, yz - eY);
    }
    c.fillStyle = hg(c, cx - r, cx + r, ['rgba(255,240,220,0.18)', 'rgba(255,240,220,0)', 'rgba(70,40,60,0.2)']); c.fillRect(cx - r, eY, 2 * r, yz - eY);
    /* kapı: sıcak ışık */
    c.save(); c.beginPath(); c.moveTo(cx - 30, yz); c.lineTo(cx - 30, eY + 38); c.quadraticCurveTo(cx, eY + 6, cx + 30, eY + 38); c.lineTo(cx + 30, yz); c.closePath();
    c.fillStyle = vg(c, eY + 10, yz, ['#FFE2A8', '#F2B276', '#D98E62']); c.fill(); c.restore();
    c.fillStyle = '#C9877A'; c.beginPath(); c.moveTo(cx - 34, eY + 30); c.quadraticCurveTo(cx - 16, eY + 52, cx - 26, yz); c.lineTo(cx - 40, yz); c.lineTo(cx - 40, eY + 30); c.fill();
    c.beginPath(); c.moveTo(cx + 34, eY + 30); c.quadraticCurveTo(cx + 16, eY + 52, cx + 26, yz); c.lineTo(cx + 40, yz); c.lineTo(cx + 40, eY + 30); c.fill();
    /* konik tavan */
    for (i = 0; i < n; i++) {
      var b0 = -Math.PI / 2 + i * Math.PI / n, b1 = b0 + Math.PI / n, cl = i % 2 ? '#F4E5CE' : '#DB9A8B';
      c.beginPath(); c.moveTo(cx, tY); c.lineTo(xa(b0) - Math.sin(b0) * 10, eY + 6); c.lineTo(xa(b1) - Math.sin(b1) * 10, eY + 6); c.closePath();
      c.fillStyle = vg(c, tY, eY, [lit(cl, 0.1), cl, dk(cl, 0.06)]); c.fill();
    }
    c.save(); c.beginPath(); c.moveTo(cx, tY); c.lineTo(cx - r - 10, eY + 6); c.lineTo(cx + r + 10, eY + 6); c.closePath(); c.clip();
    c.fillStyle = hg(c, cx - r, cx + r, ['rgba(255,244,226,0.22)', 'rgba(255,244,226,0)', 'rgba(70,40,60,0.18)']); c.fillRect(cx - r - 10, tY, 2 * r + 20, eY - tY + 8);
    c.restore();
    /* saçak fistoları */
    for (i = 0; i < 12; i++) {
      var fx = cx - r - 4 + i * (2 * r + 8) / 12, fw = (2 * r + 8) / 12;
      c.fillStyle = i % 2 ? '#F4E5CE' : '#C98C8E';
      c.beginPath(); c.moveTo(fx, eY + 2); c.lineTo(fx + fw, eY + 2); c.quadraticCurveTo(fx + fw / 2, eY + 30, fx, eY + 2); c.fill();
    }
    c.fillStyle = 'rgba(70,40,55,0.18)'; c.fillRect(cx - r, eY + 8, 2 * r, 6);
    /* tepe topuzu ve bayrak direği */
    c.fillStyle = '#9C7A6A'; c.fillRect(cx - 2, tY - 40, 4, 42);
    kure(c, cx, tY - 2, 7, '#E8C68E', 0.8);
  }
  function balonArabasi(c, x, yz) {
    uzunGolge(c, x + 10, yz, 160, 120, 0.16); golge(c, x, yz, 92, 10, 0.3);
    /* sap */
    c.strokeStyle = '#8E6E62'; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); c.moveTo(x - 58, yz - 74); c.lineTo(x - 96, yz - 92); c.stroke();
    kure(c, x - 98, yz - 93, 6, '#D9B38A', 0.7);
    /* kasa: yumuşak adaçayı rengi, krem şeritler, fistolu üst */
    kutu(c, x - 62, yz - 110, 124, 66, 10, '#9FBDB2');
    c.save(); rr(c, x - 62, yz - 110, 124, 66, 10); c.clip();
    c.fillStyle = 'rgba(255,246,228,0.55)'; for (var i = 0; i < 6; i++) c.fillRect(x - 56 + i * 22, yz - 110, 9, 66);
    c.restore();
    kutu(c, x - 68, yz - 118, 136, 12, 6, '#F3E6D2', { icsiz: true });
    for (i = 0; i < 7; i++) { c.fillStyle = i % 2 ? '#E8B7AA' : '#F6E9D8'; c.beginPath(); c.arc(x - 58 + i * 19.4, yz - 106, 9, 0, Math.PI); c.fill(); }
    /* balon direği ve düğüm */
    kutu(c, x - 3, BALON.ipY, 6, yz - 118 - BALON.ipY, 3, '#C9A985', { icsiz: true });
    kure(c, x, BALON.ipY, 5, '#E7C48A', 0.8);
    /* tekerlekler */
    [x - 38, x + 38].forEach(function (wx) {
      c.fillStyle = '#8E6E62'; c.beginPath(); c.arc(wx, yz - 22, 21, 0, TAU); c.fill();
      c.fillStyle = '#F2E2CC'; c.beginPath(); c.arc(wx, yz - 22, 16, 0, TAU); c.fill();
      c.strokeStyle = '#B89480'; c.lineWidth = 2.5;
      for (var k = 0; k < 6; k++) { var a = k / 6 * Math.PI; c.beginPath(); c.moveTo(wx + Math.cos(a) * 15, yz - 22 + Math.sin(a) * 15); c.lineTo(wx - Math.cos(a) * 15, yz - 22 - Math.sin(a) * 15); c.stroke(); }
      kure(c, wx, yz - 22, 4.5, '#D9B38A', 0.8);
    });
  }
  function pamukBulutu(c, x, y, r, col) {
    var P = [[-0.55, 0.15, 0.55], [0.5, 0.18, 0.55], [0, -0.35, 0.62], [-0.3, -0.1, 0.6], [0.3, -0.12, 0.6], [0, 0.2, 0.6]];
    for (var i = 0; i < P.length; i++) kure(c, x + P[i][0] * r, y + P[i][1] * r, P[i][2] * r, i % 2 ? col : lit(col, 0.18), 0.6);
    c.fillStyle = 'rgba(255,252,248,0.45)'; elips(c, x - r * 0.3, y - r * 0.45, r * 0.28, r * 0.14); c.fill();
  }
  function pamukSekerci(c, x, yz) {
    /* tente direkleri */
    c.fillStyle = '#C9AE98'; c.fillRect(x - 98, yz - 240, 6, 140); c.fillRect(x + 92, yz - 240, 6, 140);
    /* tezgâh: krem gövde, pembe dikey şeritler */
    kutu(c, x - 94, yz - 108, 188, 104, 8, '#F4E4D0');
    c.save(); rr(c, x - 94, yz - 108, 188, 104, 8); c.clip();
    c.fillStyle = 'rgba(236,160,176,0.6)'; for (var i = 0; i < 8; i++) c.fillRect(x - 86 + i * 24, yz - 96, 11, 100);
    c.fillStyle = vg(c, yz - 108, yz - 4, ['rgba(255,250,240,0.2)', 'rgba(255,250,240,0)', 'rgba(80,44,60,0.14)']); c.fillRect(x - 94, yz - 108, 188, 104);
    c.restore();
    kutu(c, x - 104, yz - 122, 208, 16, 6, '#D8B496', { icsiz: true });
    /* pamuk şeker makinesi: geniş krem kâse, içinde kabarık pembe bulut */
    golge(c, x - 10, yz - 120, 64, 7, 0.3);
    c.fillStyle = vg(c, yz - 156, yz - 120, ['#EFE4DA', '#D8C6BA', '#BFAAA0']);
    c.beginPath(); c.ellipse(x - 10, yz - 152, 58, 14, 0, 0, Math.PI); c.lineTo(x + 18, yz - 122); c.lineTo(x - 38, yz - 122); c.closePath(); c.fill();
    pamukBulutu(c, x - 10, yz - 168, 40, '#F2B3C3');
    c.fillStyle = 'rgba(255,250,246,0.5)'; for (i = 0; i < 5; i++) { c.beginPath(); c.arc(x - 30 + i * 10, yz - 186 + (i % 2) * 6, 2, 0, TAU); c.fill(); }
    c.strokeStyle = '#F7EEE6'; c.lineWidth = 4; c.beginPath(); c.ellipse(x - 10, yz - 152, 58, 14, 0, Math.PI * 0.05, Math.PI * 0.95); c.stroke();
    c.strokeStyle = 'rgba(160,128,120,0.6)'; c.lineWidth = 2; c.beginPath(); c.ellipse(x - 10, yz - 152, 58, 14, 0, Math.PI * 1.02, Math.PI * 1.98); c.stroke();
    /* çubuklu pamuk şekerler: küçük tutucu kutu */
    kutu(c, x + 44, yz - 150, 36, 30, 5, '#C9A07E', { icsiz: true });
    [[x + 50, yz - 196, '#F3B6C6', 18], [x + 66, yz - 206, '#CDB5E0', 19], [x + 78, yz - 188, '#F7C6A8', 16]].forEach(function (p) {
      c.strokeStyle = '#F4E6D2'; c.lineWidth = 3; c.beginPath(); c.moveTo(p[0], p[1] + p[3] * 0.6); c.lineTo(x + 60 + (p[0] - x - 60) * 0.2, yz - 146); c.stroke();
      pamukBulutu(c, p[0], p[1], p[3], p[2]);
    });
    /* tente: krem-pembe çizgili, fistolu */
    c.fillStyle = '#E9D7C2'; c.fillRect(x - 106, yz - 262, 212, 12);
    for (i = 0; i < 9; i++) {
      var sx = x - 106 + i * 212 / 9, sw = 212 / 9, col = i % 2 ? '#F6E8D8' : '#EFA8B6';
      c.fillStyle = vg(c, yz - 252, yz - 214, [lit(col, 0.1), col, dk(col, 0.06)]);
      c.beginPath(); c.moveTo(sx, yz - 252); c.lineTo(sx + sw, yz - 252); c.lineTo(sx + sw, yz - 222); c.quadraticCurveTo(sx + sw / 2, yz - 204, sx, yz - 222); c.closePath(); c.fill();
    }
    c.fillStyle = 'rgba(70,40,55,0.16)'; c.fillRect(x - 100, yz - 212, 200, 6);
    /* tente altı lamba */
    c.strokeStyle = '#7A5A50'; c.lineWidth = 2; c.beginPath(); c.moveTo(x + 30, yz - 214); c.lineTo(x + 30, yz - 202); c.stroke();
    c.fillStyle = '#8A6458'; c.beginPath(); c.moveTo(x + 20, yz - 198); c.quadraticCurveTo(x + 30, yz - 210, x + 40, yz - 198); c.closePath(); c.fill();
    c.fillStyle = '#FFF4D2'; elips(c, x + 30, yz - 197, 6, 2.6); c.fill();
    /* çatı tabelası: kocaman çubuklu pamuk şeker (yazısız) */
    kutu(c, x - 4, yz - 316, 8, 56, 3, '#F2E2CC', { icsiz: true });
    pamukBulutu(c, x, yz - 336, 34, '#EFA9BE');
    pamukBulutu(c, x + 6, yz - 342, 18, '#F7CBD6');
  }
  function dolapArkaAyak(c) {
    var x = DOLAP.x + 14, y = DOLAP.y - 6;
    c.strokeStyle = '#B9A39A'; c.lineCap = 'round';
    c.lineWidth = 11; c.beginPath(); c.moveTo(x, y); c.lineTo(906, 640); c.moveTo(x, y); c.lineTo(1136, 640); c.stroke();
    c.lineWidth = 6; c.beginPath(); c.moveTo(940, 560); c.lineTo(1098, 560); c.stroke();
  }
  function dolapTabani(c) {
    golge(c, 1010, 650, 170, 16, 0.3);
    /* biniş platformu ve basamak */
    kutu(c, 930, 606, 160, 26, 6, '#E2CDB8');
    kutu(c, 950, 630, 120, 14, 5, '#CDB49E', { icsiz: true });
    c.fillStyle = 'rgba(120,80,70,0.18)'; for (var i = 0; i < 6; i++) c.fillRect(940 + i * 26, 610, 2, 20);
    /* alçak, krem parmaklıklı çit (kabinlerin altında kalır) */
    function cit(x0, x1) {
      c.fillStyle = '#EADCCB';
      for (var x = x0; x <= x1; x += 18) { rr(c, x - 4, 604, 8, 40, 3); c.fill(); }
      kutu(c, x0 - 6, 612, x1 - x0 + 12, 7, 3, '#F3E8DA', { icsiz: true });
      kutu(c, x0 - 6, 630, x1 - x0 + 12, 6, 3, '#E4D3C0', { icsiz: true });
    }
    cit(842, 916); cit(1104, 1180);
  }
  function atlikarincaGovde(c) {
    var x = AK.x, l = AK.sol, r = AK.sag, sy = AK.sacak, z = AK.zemin, i;
    uzunGolge(c, x + 20, z + 22, 300, 150, 0.14); golge(c, x, z + 24, 170, 20, 0.3);
    /* iç: tentenin altı (sıcak, loş) ve arkadaki aynalı panolar */
    c.fillStyle = vg(c, sy, z, ['#B9878A', '#CFA394', '#DDBCA4']); c.fillRect(l + 6, sy, r - l - 12, z - sy);
    for (i = 0; i < 7; i++) {
      var px = l + 22 + i * (r - l - 44) / 6;
      c.fillStyle = 'rgba(255,226,190,0.16)'; rr(c, px - 14, sy + 36, 28, 46, 12); c.fill();
      c.fillStyle = 'rgba(255,240,214,0.22)'; elips(c, px, sy + 58, 6, 10); c.fill();
    }
    /* orta sütun */
    kutu(c, x - 26, sy, 52, z - sy, 6, '#E9CE9C');
    c.fillStyle = 'rgba(255,248,230,0.5)'; for (i = 0; i < 3; i++) { elips(c, x, sy + 64 + i * 72, 13, 20); c.fill(); }
    c.fillStyle = 'rgba(150,104,90,0.35)'; for (i = 0; i < 3; i++) { c.beginPath(); c.ellipse(x, sy + 64 + i * 72, 15, 22, 0, 0, TAU); c.lineWidth = 3; c.strokeStyle = 'rgba(176,128,88,0.6)'; c.stroke(); }
    /* platform */
    c.fillStyle = vg(c, z - 20, z + 26, ['#F2E2CE', '#DCC2AC']); elips(c, x, z, (r - l) / 2 + 6, 22); c.fill();
    kutu(c, l - 2, z - 2, r - l + 4, 26, 8, '#C9A2B4');
    c.save(); rr(c, l - 2, z - 2, r - l + 4, 26, 8); c.clip();
    for (i = 0; i < 14; i++) { c.fillStyle = i % 2 ? 'rgba(255,244,228,0.6)' : 'rgba(255,244,228,0)'; c.fillRect(l - 2 + i * (r - l + 4) / 14, z - 2, (r - l + 4) / 14, 26); }
    c.restore();
    c.fillStyle = 'rgba(255,250,240,0.5)'; for (i = 0; i < 9; i++) { c.beginPath(); c.arc(l + 14 + i * (r - l - 28) / 8, z + 11, 3, 0, TAU); c.fill(); }
    /* konik tavan: leylak-krem dilimler */
    var n = 12, cx = x, rx = (r - l) / 2 + 10;
    function xa(a) { return cx + Math.sin(a) * rx; }
    for (i = 0; i < n; i++) {
      var a0 = -Math.PI / 2 + i * Math.PI / n, a1 = a0 + Math.PI / n, col = i % 2 ? '#F6E8D4' : '#C7A9D6';
      c.beginPath(); c.moveTo(cx, AK.tepe); c.lineTo(xa(a0), sy + 2); c.lineTo(xa(a1), sy + 2); c.closePath();
      c.fillStyle = vg(c, AK.tepe, sy, [lit(col, 0.12), col, dk(col, 0.05)]); c.fill();
    }
    c.save(); c.beginPath(); c.moveTo(cx, AK.tepe); c.lineTo(cx - rx, sy + 2); c.lineTo(cx + rx, sy + 2); c.closePath(); c.clip();
    c.fillStyle = hg(c, cx - rx, cx + rx, ['rgba(255,244,226,0.25)', 'rgba(255,244,226,0)', 'rgba(70,40,60,0.18)']); c.fillRect(cx - rx, AK.tepe, 2 * rx, sy - AK.tepe + 4);
    c.restore();
    /* saçak bandı: fistolar ve ampuller */
    kutu(c, l - 10, sy, r - l + 20, 20, 6, '#F1DCC4', { icsiz: true });
    for (i = 0; i < 12; i++) {
      var fx = l - 10 + i * (r - l + 20) / 12, fw = (r - l + 20) / 12;
      c.fillStyle = ['#C7A9D6', '#F4D79E', '#E8B2A6'][i % 3];
      c.beginPath(); c.moveTo(fx, sy + 18); c.lineTo(fx + fw, sy + 18); c.quadraticCurveTo(fx + fw / 2, sy + 40, fx, sy + 18); c.fill();
    }
    c.fillStyle = 'rgba(70,40,55,0.2)'; c.fillRect(l, sy + 20, r - l, 5);
    for (i = 0; i < AK_AMPUL.length; i++) { kure(c, AK_AMPUL[i][0], AK_AMPUL[i][1] - 22, 5, AMPUL_RENK[i % 4], 0.7); }
    /* tepe topuzu */
    c.fillStyle = '#B48F7C'; c.fillRect(cx - 2, AK.tepe - 34, 4, 36);
    kure(c, cx, AK.tepe, 9, '#EFCB8E', 0.8);
  }
  /* uzak ağaçlar, serviler */
  function servi(c, sx, yz, h) {
    c.fillStyle = mix('#7F927A', '#C9B9C4', 0.3); c.beginPath(); c.moveTo(sx, yz - h); c.quadraticCurveTo(sx + 22, yz - h * 0.5, sx + 12, yz); c.lineTo(sx - 12, yz); c.quadraticCurveTo(sx - 22, yz - h * 0.5, sx, yz - h); c.fill();
    c.fillStyle = 'rgba(255,235,200,0.18)'; c.beginPath(); c.moveTo(sx, yz - h); c.quadraticCurveTo(sx - 20, yz - h * 0.5, sx - 10, yz - 2); c.lineTo(sx - 4, yz - 2); c.quadraticCurveTo(sx - 10, yz - h * 0.5, sx, yz - h); c.fill();
  }

  /* canlı parçalar (ölçeğe göre bir kez) */
  var LPP = { s: 0 };
  function lunaparkParcalari(s) {
    if (LPP.s === s) return LPP;
    var P = { s: s }, i;
    /* dönen çember: kollar, çift jant, kafes, jant ampulleri */
    P.cark = parca(-212, -212, 424, 424, s, function (k) {
      k.lineCap = 'round';
      for (i = 0; i < 20; i++) {
        var a = i / 20 * TAU;
        k.strokeStyle = i % 2 ? '#E2CEBA' : '#F1E2D0'; k.lineWidth = 4;
        k.beginPath(); k.moveTo(Math.cos(a) * 30, Math.sin(a) * 30); k.lineTo(Math.cos(a) * 186, Math.sin(a) * 186); k.stroke();
      }
      k.strokeStyle = '#E6D3C0'; k.lineWidth = 5; k.beginPath(); k.arc(0, 0, 84, 0, TAU); k.stroke();
      k.strokeStyle = '#D6BFAE'; k.lineWidth = 9; k.beginPath(); k.arc(0, 0, DOLAP.r, 0, TAU); k.stroke();
      k.strokeStyle = '#F6EADB'; k.lineWidth = 3.5; k.beginPath(); k.arc(0, 0, DOLAP.r - 1, 0, TAU); k.stroke();
      k.strokeStyle = '#E4D0BE'; k.lineWidth = 5; k.beginPath(); k.arc(0, 0, 176, 0, TAU); k.stroke();
      k.strokeStyle = 'rgba(206,182,164,0.95)'; k.lineWidth = 2; k.beginPath();
      for (i = 0; i < 60; i++) { var b = i / 60 * TAU, b2 = (i + 0.5) / 60 * TAU; k.moveTo(Math.cos(b) * 178, Math.sin(b) * 178); k.lineTo(Math.cos(b2) * 192, Math.sin(b2) * 192); k.lineTo(Math.cos(b + TAU / 60) * 178, Math.sin(b + TAU / 60) * 178); }
      k.stroke();
      for (i = 0; i < 30; i++) { var c2 = i / 30 * TAU; kure(k, Math.cos(c2) * DOLAP.r, Math.sin(c2) * DOLAP.r, 4.6, AMPUL_RENK[i % 4], 0.6); }
      for (i = 0; i < DOLAP.kabin; i++) { var d = i / DOLAP.kabin * TAU; kure(k, Math.cos(d) * DOLAP.r, Math.sin(d) * DOLAP.r, 6.5, '#D9C0A8', 0.8); }
    });
    notla(P.cark, DOLAP.x, DOLAP.y);
    /* kabinler: askı noktası (0,0) */
    P.kabin = KABIN_RENK.map(function (col) {
      var p = parca(-30, -8, 60, 76, s, function (k) {
        k.strokeStyle = '#C8B09C'; k.lineWidth = 3; k.beginPath(); k.moveTo(0, 0); k.lineTo(0, 16); k.stroke();
        k.fillStyle = vg(k, 6, 26, [lit(col, 0.45), lit(col, 0.2)]);
        k.beginPath(); k.moveTo(-23, 25); k.quadraticCurveTo(0, 4, 23, 25); k.closePath(); k.fill();
        kure(k, 0, 10, 3.5, '#F4E2C4', 0.6);
        kutu(k, -25, 22, 50, 6, 3, '#F6EBDD', { icsiz: true });
        kutu(k, -22, 27, 44, 33, 9, col, { icsiz: true });
        rr(k, -15, 31, 30, 14, 5); k.fillStyle = vg(k, 31, 45, ['#FFE9BE', '#F2C48C']); k.fill();
        k.fillStyle = 'rgba(255,255,250,0.35)'; k.beginPath(); k.moveTo(-12, 44); k.lineTo(-4, 31); k.lineTo(1, 31); k.lineTo(-7, 44); k.fill();
        k.fillStyle = dk(col, 0.16); k.fillRect(-22, 47, 44, 3);
        kutu(k, -17, 58, 34, 7, 3, dk(col, 0.1), { icsiz: true });
      });
      return p;
    });
    for (i = 0; i < P.kabin.length; i++) notla(P.kabin[i], DOLAP.x, DOLAP.y + 120);
    /* ön ayaklar, çapraz kiriş ve göbek rozeti (göbek ipucu noktası: konturlu) */
    P.on = parca(860, 270, 300, 390, s, function (k) {
      var x = DOLAP.x, y = DOLAP.y;
      function ayak(fx) {
        k.fillStyle = hg(k, Math.min(x, fx) - 10, Math.max(x, fx) + 10, ['#F1E3D4', '#DCC6B2']);
        k.beginPath(); k.moveTo(x - 6, y); k.lineTo(x + 6, y); k.lineTo(fx + 10, 644); k.lineTo(fx - 10, 644); k.closePath(); k.fill();
        k.strokeStyle = 'rgba(255,250,240,0.55)'; k.lineWidth = 2.5; k.beginPath(); k.moveTo(x - 4, y + 6); k.lineTo(fx - 7, 640); k.stroke();
        kutu(k, fx - 18, 636, 36, 12, 4, '#CDB6A2', { icsiz: true });
      }
      ayak(890); ayak(1130);
      kutu(k, 928, 552, 164, 9, 4, '#E6D4C2', { icsiz: true });
      k.strokeStyle = '#E2CDBA'; k.lineWidth = 5; k.beginPath(); k.moveTo(936, 556); k.lineTo(1010, 470); k.lineTo(1084, 556); k.stroke();
      kontur(k, 962, 277, 96, 96, function (h) {
        kure(h, x, y, 32, '#E6C590', 0.9);
        for (var j = 0; j < 10; j++) {
          var a = j / 10 * TAU; h.save(); h.translate(x + Math.cos(a) * 20, y + Math.sin(a) * 20); h.rotate(a);
          h.fillStyle = j % 2 ? '#F2B39C' : '#F6CFA6'; elips(h, 0, 0, 9, 6); h.fill(); h.restore();
        }
        kure(h, x, y, 12, '#F8DFA8', 0.9);
        h.fillStyle = 'rgba(255,255,250,0.8)'; elips(h, x - 4, y - 4, 3, 2); h.fill();
      });
    });
    notla(P.on, DOLAP.x, 460);
    /* balonlar */
    P.balon = BALONLAR.map(function (b) {
      return parca(-36, -40, 72, 86, s, function (k) {
        kontur(k, -36, -40, 72, 86, function (h) {
          h.save(); h.scale(0.94, 1.12); kure(h, 0, 0, b[2], b[3], 1.1); h.restore();
          h.fillStyle = dk(b[3], 0.08); h.beginPath(); h.moveTo(0, b[2] * 1.08); h.lineTo(5, b[2] * 1.08 + 8); h.lineTo(-5, b[2] * 1.08 + 8); h.closePath(); h.fill();
          h.fillStyle = 'rgba(255,255,255,0.55)'; h.save(); h.translate(-b[2] * 0.36, -b[2] * 0.46); h.rotate(0.6); elips(h, 0, 0, b[2] * 0.15, b[2] * 0.28); h.fill(); h.restore();
        });
      });
    });
    for (i = 0; i < P.balon.length; i++) notla(P.balon[i], BALON.x + BALONLAR[i][0], BALON.y + BALONLAR[i][1]);
    /* atlıkarınca atları: eyer noktası (0,0), sağa bakar */
    P.at = ATLAR.map(function (a) {
      var p = parca(-82, -82, 170, 150, s, function (k) {
        kontur(k, -82, -82, 170, 150, function (h) { atCiz(h, a.ey, a.yele); });
      });
      notla(p, a.x, a.y);
      return p;
    });
    LPP = P; return P;
  }
  function atCiz(h, ey, yele) {
    var govde = '#FBF1E4', g2 = '#E9DCCB';
    h.lineCap = 'round';
    /* arka bacaklar (biri geride) */
    h.strokeStyle = g2; h.lineWidth = 9;
    h.beginPath(); h.moveTo(-30, 14); h.quadraticCurveTo(-44, 34, -58, 40); h.stroke();
    h.strokeStyle = govde; h.beginPath(); h.moveTo(-22, 16); h.quadraticCurveTo(-30, 40, -46, 52); h.stroke();
    /* ön bacaklar: dörtnala, kıvrık */
    h.strokeStyle = g2; h.beginPath(); h.moveTo(26, 14); h.quadraticCurveTo(46, 22, 44, 40); h.stroke();
    h.strokeStyle = govde; h.beginPath(); h.moveTo(20, 16); h.quadraticCurveTo(40, 30, 32, 50); h.stroke();
    h.fillStyle = '#D9B38A'; [[-58, 40], [-46, 52], [44, 40], [32, 50]].forEach(function (p) { elips(h, p[0], p[1], 5, 4); h.fill(); });
    /* kuyruk */
    h.fillStyle = yele; h.beginPath(); h.moveTo(-36, -2); h.quadraticCurveTo(-70, 0, -64, 34); h.quadraticCurveTo(-58, 12, -34, 8); h.fill();
    /* gövde */
    var gr = h.createLinearGradient(0, -14, 0, 28); gr.addColorStop(0, '#FFF9EF'); gr.addColorStop(0.6, govde); gr.addColorStop(1, '#E4D2BE');
    h.fillStyle = gr; elips(h, 0, 6, 40, 19); h.fill();
    /* boyun ve baş */
    h.beginPath(); h.moveTo(22, -6); h.quadraticCurveTo(30, -30, 40, -44); h.lineTo(56, -38); h.quadraticCurveTo(46, -18, 38, 8); h.closePath(); h.fill();
    h.save(); h.translate(56, -44); h.rotate(0.5); h.fillStyle = govde; elips(h, 0, 0, 20, 11); h.fill();
    h.fillStyle = '#EFD9C4'; elips(h, 13, 2, 7, 7); h.fill();
    h.restore();
    h.fillStyle = govde; h.beginPath(); h.moveTo(44, -56); h.lineTo(46, -70); h.lineTo(52, -56); h.fill();
    h.fillStyle = '#5E4652'; h.beginPath(); h.arc(54, -48, 2.6, 0, TAU); h.fill();
    h.fillStyle = 'rgba(255,255,255,0.9)'; h.beginPath(); h.arc(53.3, -48.8, 0.9, 0, TAU); h.fill();
    /* yele */
    h.fillStyle = yele;
    for (var i = 0; i < 5; i++) { h.beginPath(); h.arc(34 + i * 2.6, -50 + i * 9, 7 - i * 0.4, 0, TAU); h.fill(); }
    h.beginPath(); h.arc(46, -60, 6, 0, TAU); h.fill();
    /* dizgin */
    h.strokeStyle = dk(ey, 0.15); h.lineWidth = 2; h.beginPath(); h.moveTo(64, -36); h.quadraticCurveTo(40, -24, 20, -10); h.stroke();
    /* eyer örtüsü ve eyer */
    h.fillStyle = ey; h.beginPath(); h.moveTo(-18, -10); h.lineTo(16, -10); h.lineTo(12, 18); h.quadraticCurveTo(-2, 24, -16, 18); h.closePath(); h.fill();
    h.fillStyle = 'rgba(255,248,232,0.6)'; for (i = 0; i < 4; i++) { h.beginPath(); h.arc(-12 + i * 8, 16, 2, 0, TAU); h.fill(); }
    kutu(h, -16, -16, 30, 10, 5, dk(ey, 0.12), { icsiz: true });
    /* gövde ışığı */
    h.fillStyle = 'rgba(255,255,250,0.5)'; elips(h, -6, -2, 18, 4); h.fill();
  }

  var LUNAPARK = {
    nokta: { donmedolap: { x: 1010, y: 325 }, atlikarinca: { x: 1402, y: 500 }, pamukseker: { x: 698, y: 500 }, balonlar: { x: 432, y: 398 }, camur: { x: 930, y: 696 } },
    izYeri: 'camur',
    kenar: '#5E4A63',
    bulut: [[160, 40, 0.8, 4], [760, -60, 0.7, 4.8], [1300, 70, 0.95, 3.6]],
    arka: function (c) {
      gokAksam(c);
      uzakKiyi(c, 434, 70, [{ tip: 'cami', x: 260, s: 0.82 }, { tip: 'kule', x: 640, s: 0.6 }, { tip: 'cami', x: 1490, s: 0.52 }]);
      /* arka planın geri kalanı: çimen (ön katman zaten örter) */
      c.fillStyle = '#AFC08F'; c.fillRect(0, 500, W, ALT - 500);
    },
    on: function (c) {
      var R = rastgele(501), i, x, y;
      /* kıyıdaki uzak ağaç sırası */
      for (i = 0; i < 42; i++) { x = i * 40 + R() * 20 - 10; kure(c, x, 494 - R() * 10, 20 + R() * 14, mix('#9FAE95', '#C9B9C4', 0.35 + R() * 0.15), 0.5); }
      /* çimen */
      c.fillStyle = vg(c, 484, 760, ['#BFC9A0', '#AFC08F', '#A3B786']); c.fillRect(0, 488, W, 290);
      for (i = 0; i < 280; i++) { c.fillStyle = 'rgba(' + (R() < 0.5 ? '255,250,225' : '90,110,70') + ',' + (0.06 + R() * 0.06) + ')'; elips(c, R() * W, 500 + R() * 250, 4 + R() * 10, 1.5 + R() * 2); c.fill(); }
      /* uzak serviler ve yuvarlak ağaçlar */
      servi(c, 560, 520, 120); servi(c, 1226, 520, 140); servi(c, 1258, 522, 104); servi(c, 1576, 520, 120);
      for (i = 0; i < 5; i++) yaprakKume(c, 802 + i * 30, 512 - (i % 2) * 10, 24, mix('#8FA184', '#C9B9C4', 0.3), i);
      /* patika (ön): suçlu sırası bu kumlu düzlükte durur */
      c.beginPath(); c.moveTo(0, 738);
      for (x = 0; x <= W; x += 40) c.lineTo(x, 732 + Math.sin(x * 0.006 + 0.5) * 9);
      c.lineTo(W, ALT); c.lineTo(0, ALT); c.closePath();
      c.fillStyle = vg(c, 720, ALT, ['#E8D3AE', '#DCC199', '#CFB088', '#C4A47E']); c.fill();
      c.save(); c.clip();
      for (i = 0; i < 700; i++) { var px = R() * W, py = 728 + R() * 400, r2 = 1.5 + R() * 3 * (0.6 + (py - 700) / 300); c.fillStyle = R() < 0.5 ? 'rgba(255,248,230,0.35)' : 'rgba(140,105,80,0.18)'; elips(c, px, py, r2 * 1.4, r2 * 0.8); c.fill(); }
      c.fillStyle = vg(c, 726, 756, ['rgba(110,90,60,0.22)', 'rgba(110,90,60,0)']); c.fillRect(0, 716, W, 40);
      /* yere düşmüş birkaç konfeti (soluk) */
      for (i = 0; i < 26; i++) { c.save(); c.translate(R() * W, 790 + R() * 330); c.rotate(R() * 3); c.fillStyle = rgba(['#E9A9B4', '#C7B2DA', '#F3D59E', '#A9CBBE'][i % 4], 0.55); c.fillRect(-4, -2, 8, 4); c.restore(); }
      c.restore();
      for (x = 0; x < W; x += 14) { y = 734 + Math.sin(x * 0.006 + 0.5) * 9; c.fillStyle = '#9FB383'; c.beginPath(); c.moveTo(x - 6, y + 4); c.quadraticCurveTo(x, y - 8 - R() * 6, x + 7, y + 4); c.fill(); }
      /* şenlik çadırı (Feza'nın arkasında) */
      senlikCadiri(c, 150, 600);
      /* dönme dolabın arka ayakları ve tabanı */
      dolapArkaAyak(c);
      dolapTabani(c);
      /* direkler ve ampul dizileri */
      direk(c, 322, 226, 648); direk(c, 562, 224, 646); direk(c, 1588, 242, 650);
      for (i = 0; i < LP_DIZI.length; i++) ampulDizisi(c, LP_DIZI[i], i);
      /* balon arabası */
      balonArabasi(c, BALON.x, 648);
      /* pamuk şekerci (ipucu noktası: konturlu) */
      uzunGolge(c, 700, 646, 200, 140, 0.18); golge(c, 700, 648, 120, 12, 0.3);
      kontur(c, 574, 286, 252, 372, function (k) { pamukSekerci(k, 700, 648); });
      /* atlıkarınca */
      atlikarincaGovde(c);
      /* sağ kenarda alçak çiçekli çalılar */
      for (i = 0; i < 4; i++) yaprakKume(c, 1560 + i * 16, 640 - (i % 2) * 8, 24, i % 2 ? '#7F9673' : '#9CB089', i);
      for (i = 0; i < 9; i++) kure(c, 1546 + R() * 60, 620 + R() * 26, 4, R() < 0.5 ? '#FBF2E4' : '#E8CBD4', 0.5);
      for (i = 0; i < 5; i++) yaprakKume(c, 236 + i * 20, 650 - (i % 2) * 6, 18, i % 2 ? '#7F9673' : '#9CB089', i + 2);
      /* çamur: dolabın önünde, çimende */
      birikinti(c, 930, 698, 56, 15, function (k) {
        k.strokeStyle = 'rgba(180,150,160,0.55)'; k.lineWidth = 2; k.beginPath(); k.arc(960, 700, 30, Math.PI * 1.1, Math.PI * 1.9); k.stroke();
        k.fillStyle = 'rgba(255,240,200,0.7)'; k.beginPath(); k.arc(944, 694, 2, 0, TAU); k.arc(972, 690, 2, 0, TAU); k.fill();
      });
      /* yürünmüş, ezik çimen ve birkaç çamur lekesi */
      c.fillStyle = 'rgba(126,95,71,0.35)'; for (i = 0; i < 6; i++) { elips(c, 868 + R() * 130, 716 + R() * 12, 5 + R() * 6, 2); c.fill(); }
      isikla(c, 736);
    },
    canli: function (c, t, o) {
      var s = canliOlcek(c), P = lunaparkParcalari(s), i, a = DOLAP_ACI(t);
      /* dönme dolap: çember döner, kabinler dik kalır ve hafifçe sallanır */
      c.save(); c.translate(DOLAP.x, DOLAP.y); c.rotate(a); bas(c, P.cark, 0, 0); c.restore();
      for (i = 0; i < DOLAP.kabin; i++) {
        var b = a + i / DOLAP.kabin * TAU, kx = DOLAP.x + Math.cos(b) * DOLAP.r, ky = DOLAP.y + Math.sin(b) * DOLAP.r;
        c.save(); c.translate(kx, ky); c.rotate(Math.sin(t * 0.6 + i * 1.3) * 0.035); bas(c, P.kabin[i % P.kabin.length], 0, 0); c.restore();
      }
      bas(c, P.on, 0, 0);
      /* balonlar: ipler ve yavaş salınım */
      c.strokeStyle = 'rgba(150,120,120,0.7)'; c.lineWidth = 1.4; c.beginPath();
      var bx = [], by = [];
      for (i = 0; i < BALONLAR.length; i++) {
        bx[i] = BALON.x + BALONLAR[i][0] + Math.sin(t * 0.7 + i * 1.1) * 3.5;
        by[i] = BALON.y + BALONLAR[i][1] + Math.sin(t * 0.9 + i * 1.7) * 2.5;
        var ay = by[i] + BALONLAR[i][2] * 1.2 + 6;
        c.moveTo(BALON.ipX, BALON.ipY); c.quadraticCurveTo((BALON.ipX + bx[i]) / 2 + Math.sin(t + i) * 3, (BALON.ipY + ay) / 2, bx[i], ay);
      }
      c.stroke();
      for (i = 0; i < BALONLAR.length; i++) bas(c, P.balon[i], bx[i], by[i]);
      /* atlıkarınca: direkler ve yavaşça inip kalkan atlar */
      for (i = 0; i < ATLAR.length; i++) {
        var A = ATLAR[i], dy = Math.sin(t * 0.9 + A.faz) * 9;
        c.fillStyle = '#E7CF9E'; c.fillRect(A.x - 3, AK.sacak + 40, 6, AK.zemin - AK.sacak - 44);
        c.fillStyle = 'rgba(255,248,230,0.55)'; c.fillRect(A.x - 2, AK.sacak + 40, 2, AK.zemin - AK.sacak - 44);
        c.save(); c.translate(A.x, A.y + dy); c.scale(A.s, A.s); bas(c, P.at[i], 0, 0); c.restore();
        c.fillStyle = '#E7CF9E'; c.fillRect(A.x - 3, A.y + dy - 30 * A.s, 6, 14 * A.s);
      }
      /* bayraklar: çadırın ve atlıkarıncanın tepesinde ağır ağır dalgalanır */
      bayrak(c, 152, 280, t, '#E9B7A8');
      bayrak(c, AK.x + 2, AK.tepe - 32, t + 1.3, '#C9B2DA');
      /* pamuk şeker kâsesinden yükselen ince pembe tüller */
      for (i = 0; i < 3; i++) {
        var k = (t * 0.12 + i / 3) % 1;
        c.fillStyle = 'rgba(247,196,210,' + (0.35 * Math.sin(k * Math.PI)) + ')';
        elips(c, 688 + Math.sin(k * 6 + i) * 18, 470 - k * 40, 10 + k * 14, 4 + k * 3); c.fill();
      }
      /* akşam ampulleri: yumuşak, yavaş nefes alan ışık (yanıp sönmez) */
      c.save(); c.globalCompositeOperation = 'lighter';
      for (i = 0; i < LP_AMPUL.length; i++) parla(c, LP_AMPUL[i][0], LP_AMPUL[i][1], 16, 0.16 + 0.08 * nefes(t, i));
      for (i = 0; i < AK_AMPUL.length; i++) parla(c, AK_AMPUL[i][0], AK_AMPUL[i][1] - 22, 14, 0.14 + 0.07 * nefes(t, i + 3));
      parla(c, 730, 452, 34, 0.1 + 0.05 * nefes(t, 9));
      parla(c, 150, 560, 60, 0.12 + 0.05 * nefes(t, 4));
      c.restore();
      birikintiCanli(c, 930, 698, 56, 15, t);
    },
    /* gece / şenlik: ampuller, kabin pencereleri, atlıkarınca içi, çadır kapısı */
    gece: function (c, t, k) {
      var i, a = DOLAP_ACI(t);
      c.save(); c.globalCompositeOperation = 'lighter';
      parla(c, AK.x, 470, 230, 0.32 * k);
      parla(c, 150, 560, 130, 0.4 * k);
      parla(c, 700, 470, 170, 0.32 * k);
      parla(c, DOLAP.x, DOLAP.y, 120, 0.3 * k);
      for (i = 0; i < 30; i++) {
        var b = a + i / 30 * TAU;
        parla(c, DOLAP.x + Math.cos(b) * DOLAP.r, DOLAP.y + Math.sin(b) * DOLAP.r, 20, k * (0.55 + 0.15 * nefes(t, i)));
      }
      for (i = 0; i < DOLAP.kabin; i++) {
        var d = a + i / DOLAP.kabin * TAU;
        parla(c, DOLAP.x + Math.cos(d) * DOLAP.r, DOLAP.y + Math.sin(d) * DOLAP.r + 38, 30, 0.5 * k);
      }
      for (i = 0; i < LP_AMPUL.length; i++) parla(c, LP_AMPUL[i][0], LP_AMPUL[i][1], 26, k * (0.6 + 0.15 * nefes(t, i)));
      for (i = 0; i < AK_AMPUL.length; i++) parla(c, AK_AMPUL[i][0], AK_AMPUL[i][1] - 22, 22, k * (0.6 + 0.15 * nefes(t, i + 3)));
      parla(c, 730, 452, 46, 0.32 * k);
      c.restore();
      /* ampul ve kabin penceresi çekirdekleri: karanlıkta da yanık görünsün */
      c.save(); c.globalAlpha = Math.min(1, k);
      c.fillStyle = '#FFF4D4';
      for (i = 0; i < 30; i++) { var e = a + i / 30 * TAU; c.beginPath(); c.arc(DOLAP.x + Math.cos(e) * DOLAP.r, DOLAP.y + Math.sin(e) * DOLAP.r, 3.6, 0, TAU); c.fill(); }
      for (i = 0; i < LP_AMPUL.length; i++) { c.beginPath(); c.arc(LP_AMPUL[i][0], LP_AMPUL[i][1], 4.4, 0, TAU); c.fill(); }
      for (i = 0; i < AK_AMPUL.length; i++) { c.beginPath(); c.arc(AK_AMPUL[i][0], AK_AMPUL[i][1] - 22, 3.8, 0, TAU); c.fill(); }
      c.fillStyle = 'rgba(255,224,160,0.75)';
      for (i = 0; i < DOLAP.kabin; i++) { var f = a + i / DOLAP.kabin * TAU; rr(c, DOLAP.x + Math.cos(f) * DOLAP.r - 14, DOLAP.y + Math.sin(f) * DOLAP.r + 32, 28, 12, 5); c.fill(); }
      c.restore();
    },
    onPlan: function (c, t) {
      var col = '#8FA777';
      tutam(c, 40, 1004, 1.1, t, col); tutam(c, 110, 1006, 0.8, t, lit(col, 0.1));
      tutam(c, 1570, 1004, 1.0, t, col); tutam(c, 1500, 1008, 0.8, t, lit(col, 0.08));
      for (var i = 0; i < 4; i++) kure(c, 1478 + i * 30, 970 - (i % 2) * 12, 6, ['#F2B3C3', '#FBF2E4', '#C9B2DA', '#FBF2E4'][i], 0.6);
    }
  };
  function bayrak(c, x, y, t, col) {
    c.fillStyle = col; c.beginPath(); c.moveTo(x, y);
    for (var i = 0; i <= 6; i++) c.lineTo(x + i * 5, y + Math.sin(t * 1.4 - i * 0.7) * 2.2 + i * 0.6);
    c.lineTo(x, y + 18); c.closePath(); c.fill();
  }

  /* ======================================================================== ÇADIR */
  var PERDE = { x: 860, y: 375, w: 108, h: 86 };
  /* fener kümesi: [kanca x, ip boyu, ölçek, cam rengi] — kanca y 150 (tavan) */
  var FENER = [[262, 150, 1.0, '#F1B26E'], [302, 92, 0.8, '#E79A8E'], [346, 172, 1.15, '#F4C27A'], [392, 106, 0.9, '#B7A3D0'], [432, 158, 0.85, '#9CC4B4'], [368, 54, 0.7, '#F1B26E']];
  var FENER_KANCA = 150;
  var CD_DIZI = [[-20, 196, 640, 204, 46, 12], [1000, 204, 1620, 190, 42, 12]];
  var CD_AMPUL = [];
  (function () { for (var i = 0; i < CD_DIZI.length; i++) CD_AMPUL = CD_AMPUL.concat(diziNoktalari(CD_DIZI[i])); })();
  var KAPI = { x: 1482, ust: 318 };

  function cadirGok(c) {
    /* kapıdan görünen dış: gün batımı, uzak kıyı, deniz, uzakta küçük dönme dolap */
    c.fillStyle = vg(c, UST, 540, ['#AE98C2', '#CFAFC4', '#EDC0B6', '#F8D4B0']); c.fillRect(0, UST, W, ALT - UST);
    uzakKiyi(c, 470, 46, [{ tip: 'kule', x: 1530, s: 0.4 }]);
    c.fillStyle = vg(c, 512, 700, ['#B4C096', '#A3B484']); c.fillRect(0, 512, W, ALT - 512);
    c.strokeStyle = 'rgba(232,214,206,0.9)'; c.lineWidth = 2.2;
    c.beginPath(); c.arc(1556, 420, 58, 0, TAU); c.stroke();
    for (var i = 0; i < 8; i++) { var a = i / 8 * TAU; c.beginPath(); c.moveTo(1556, 420); c.lineTo(1556 + Math.cos(a) * 58, 420 + Math.sin(a) * 58); c.stroke(); }
    c.beginPath(); c.moveTo(1556, 420); c.lineTo(1530, 512); c.moveTo(1556, 420); c.lineTo(1582, 512); c.stroke();
    c.fillStyle = 'rgba(255,240,210,0.9)'; for (i = 0; i < 12; i++) { var b = i / 12 * TAU; c.beginPath(); c.arc(1556 + Math.cos(b) * 58, 420 + Math.sin(b) * 58, 2.4, 0, TAU); c.fill(); }
  }
  function tavan(c) {
    /* çizgili çadır tavanı: şeritler çok yukarıdaki tepe noktasından yelpaze gibi açılır */
    var ax = 800, ay = -1000, yb = 290, i, w = 128;
    for (i = -6; i < 20; i++) {
      var x0 = -300 + i * w + 600, x1 = x0 + w, col = i % 2 ? '#F2E0C6' : '#D9958A';
      c.beginPath(); c.moveTo(ax + (x0 - ax) * ((UST - 2 - ay) / (yb - ay)), UST - 2); c.lineTo(x0, yb); c.lineTo(x1, yb); c.lineTo(ax + (x1 - ax) * ((UST - 2 - ay) / (yb - ay)), UST - 2); c.closePath();
      c.fillStyle = hg(c, x0, x1, [dk(col, 0.06), lit(col, 0.12), col, dk(col, 0.1)]); c.fill();
    }
    /* kumaş sarkması: şeritler arası yumuşak kavisli gölgeler */
    c.save(); c.beginPath(); c.rect(0, UST, W, yb - UST); c.clip();
    for (var y = -60; y < yb; y += 110) {
      c.fillStyle = vg(c, y, y + 60, ['rgba(70,40,55,0)', 'rgba(70,40,55,0.08)', 'rgba(70,40,55,0)']);
      c.fillRect(0, y, W, 60);
    }
    c.restore();
    c.fillStyle = vg(c, UST, yb, ['rgba(64,36,54,0.42)', 'rgba(64,36,54,0.16)', 'rgba(64,36,54,0.04)']); c.fillRect(0, UST, W, yb - UST);
    /* dikiş ipleri */
    c.strokeStyle = 'rgba(120,72,64,0.22)'; c.lineWidth = 2;
    for (i = -6; i < 21; i++) { var xs = -300 + i * w + 600; c.beginPath(); c.moveTo(ax + (xs - ax) * ((UST - ay) / (yb - ay)), UST); c.lineTo(xs, yb); c.stroke(); }
    /* tavanda flama dizileri (pastel üçgenler) */
    flamaDizisi(c, -20, 40, 820, 70, 70, 13, 1);
    flamaDizisi(c, 780, 66, 1620, 30, 64, 13, 2);
    flamaDizisi(c, -20, -70, 1620, -64, 60, 24, 3);
  }
  function flamaDizisi(c, x0, y0, x1, y1, sark, n, tohum) {
    var renk = ['#E9A9B4', '#F3D59E', '#A9CBBE', '#C7B2DA', '#F2BFA0'];
    c.strokeStyle = 'rgba(110,72,70,0.5)'; c.lineWidth = 2; c.beginPath(); c.moveTo(x0, y0);
    c.quadraticCurveTo((x0 + x1) / 2, (y0 + y1) / 2 + sark * 2, x1, y1); c.stroke();
    for (var i = 0; i < n; i++) {
      var u = (i + 0.5) / n, x = x0 + (x1 - x0) * u, y = y0 + (y1 - y0) * u + sark * 4 * u * (1 - u);
      var ang = Math.atan2((y1 - y0) + sark * 4 * (1 - 2 * u), x1 - x0);
      c.save(); c.translate(x, y); c.rotate(ang);
      c.fillStyle = renk[(i + tohum) % 5]; c.beginPath(); c.moveTo(-16, 0); c.lineTo(16, 0); c.lineTo(2, 34); c.closePath(); c.fill();
      c.fillStyle = 'rgba(255,246,226,0.3)'; c.beginPath(); c.moveTo(-16, 0); c.lineTo(0, 0); c.lineTo(2, 34); c.closePath(); c.fill();
      c.restore();
    }
  }
  function sacak(c, y) {
    /* tavanla duvar arasında fistolu saçak ve püsküller */
    kutu(c, -10, y - 14, W + 20, 18, 4, '#C98A80', { icsiz: true });
    var n = 20, fw = W / n;
    for (var i = 0; i < n; i++) {
      var fx = i * fw, col = ['#F2E0C6', '#9FBFB6', '#E3A49A'][i % 3];
      golge(c, fx + fw / 2 + 4, y + 30, fw * 0.45, 8, 0.18);
      c.fillStyle = vg(c, y, y + 40, [lit(col, 0.1), col, dk(col, 0.08)]);
      c.beginPath(); c.moveTo(fx, y); c.lineTo(fx + fw, y); c.quadraticCurveTo(fx + fw / 2, y + 52, fx, y); c.fill();
      c.strokeStyle = 'rgba(255,240,214,0.55)'; c.lineWidth = 2; c.beginPath(); c.moveTo(fx + 6, y + 5); c.quadraticCurveTo(fx + fw / 2, y + 42, fx + fw - 6, y + 5); c.stroke();
      /* püskül */
      c.strokeStyle = '#B98A5E'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(fx, y + 2); c.lineTo(fx, y + 18); c.stroke();
      kure(c, fx, y + 20, 4, '#E8C27A', 0.7);
      c.fillStyle = '#E2B86E'; c.beginPath(); c.moveTo(fx - 4, y + 22); c.lineTo(fx + 4, y + 22); c.lineTo(fx + 3, y + 34); c.lineTo(fx - 3, y + 34); c.fill();
    }
  }
  function duvar(c, y0, y1) {
    var i, pw = 96;
    for (i = 0; i * pw < W; i++) {
      var x = i * pw, col = i % 2 ? '#EBCFA8' : '#E4C39B';
      c.fillStyle = hg(c, x, x + pw, [dk(col, 0.07), lit(col, 0.1), col, dk(col, 0.09)]); c.fillRect(x, y0, pw + 1, y1 - y0);
    }
    c.fillStyle = vg(c, y0, y1, ['rgba(70,40,55,0.2)', 'rgba(70,40,55,0)', 'rgba(70,40,55,0.06)']); c.fillRect(0, y0, W, y1 - y0);
    /* alt ahşap lambri */
    kutu(c, -10, y1 - 58, W + 20, 58, 3, '#B68C6E', { icsiz: true, ust: 0.1 });
    c.fillStyle = 'rgba(90,56,48,0.22)'; for (i = 0; i < 34; i++) c.fillRect(i * 50 + 20, y1 - 52, 2, 52);
    kutu(c, -10, y1 - 62, W + 20, 8, 3, '#CDA584', { icsiz: true });
  }
  function zemin(c, y0) {
    c.fillStyle = vg(c, y0, ALT, ['#C99F78', '#BF946C', '#A97E5A']); c.fillRect(0, y0, W, ALT - y0);
    /* tahta döşeme: bakış noktasına doğru daralan derzler */
    var vx = 800, vy = 250, f = (y0 - vy) / (ALT - vy), i, R = rastgele(77);
    c.strokeStyle = 'rgba(110,70,50,0.22)'; c.lineWidth = 2;
    for (i = -14; i <= 14; i++) { var xb = 800 + i * 110; c.beginPath(); c.moveTo(vx + (xb - vx) * f, y0); c.lineTo(xb, ALT); c.stroke(); }
    for (i = 0; i < 40; i++) { var yy = y0 + 20 + R() * (ALT - y0 - 20), xx = R() * W; c.beginPath(); c.moveTo(xx, yy); c.lineTo(xx + 40 + R() * 40, yy); c.stroke(); }
    /* her yerde ince talaş serpintisi */
    for (i = 0; i < 520; i++) { var ty = y0 + R() * (ALT - y0), s = 0.6 + (ty - y0) / 500; c.fillStyle = 'rgba(240,214,160,' + (0.18 + R() * 0.3) + ')'; c.save(); c.translate(R() * W, ty); c.rotate(R() * 3); elips(c, 0, 0, 3 * s, 1.1 * s); c.fill(); c.restore(); }
    c.fillStyle = vg(c, y0, y0 + 40, ['rgba(70,40,40,0.28)', 'rgba(70,40,40,0)']); c.fillRect(0, y0, W, 40);
    /* ortada büyük, sakin bir kilim (düşük karşıtlık) */
    c.save(); c.beginPath(); c.moveTo(560, 728); c.lineTo(1250, 728); c.lineTo(1380, 900); c.lineTo(430, 900); c.closePath();
    c.fillStyle = '#C49280'; c.fill(); c.clip();
    c.fillStyle = 'rgba(255,238,214,0.28)'; c.fillRect(400, 728, 1000, 12); c.fillRect(400, 886, 1000, 14);
    for (i = 0; i < 9; i++) { var kx = 560 + i * 90; c.fillStyle = 'rgba(255,236,206,0.2)'; c.beginPath(); c.moveTo(kx, 790); c.lineTo(kx + 30, 812); c.lineTo(kx, 834); c.lineTo(kx - 30, 812); c.closePath(); c.fill(); }
    c.fillStyle = 'rgba(120,80,90,0.12)'; c.fillRect(400, 760, 1000, 8); c.fillRect(400, 856, 1000, 8);
    c.restore();
    c.fillStyle = 'rgba(255,240,214,0.45)'; for (i = 0; i < 34; i++) { c.fillRect(430 + i * 28.5, 900, 3, 9); }
  }
  function karagozPerdesi(c) {
    var x = PERDE.x, y = PERDE.y, pw = PERDE.w, ph = PERDE.h;
    uzunGolge(c, x, 652, 290, 120, 0.16); golge(c, x, 654, 170, 14, 0.32);
    kontur(c, 690, 236, 340, 430, function (k) {
      /* gövde: koyu erik rengi ahşap, açık oyma çizgileri */
      kutu(k, 724, 300, 272, 352, 10, '#8C6574', { ust: 0.12 });
      k.strokeStyle = 'rgba(255,226,196,0.28)'; k.lineWidth = 2; rr(k, 736, 312, 248, 328, 8); k.stroke();
      /* alt pano: baklava süsleri */
      kutu(k, 748, 478, 224, 150, 8, '#7E5868', { icsiz: true });
      for (var i = 0; i < 3; i++) {
        var dx = 790 + i * 70;
        k.fillStyle = 'rgba(240,196,150,0.42)'; k.beginPath(); k.moveTo(dx, 520); k.lineTo(dx + 24, 552); k.lineTo(dx, 584); k.lineTo(dx - 24, 552); k.closePath(); k.fill();
        k.fillStyle = 'rgba(255,236,206,0.55)'; k.beginPath(); k.arc(dx, 552, 6, 0, TAU); k.fill();
      }
      /* perde çerçevesi ve ışıklı, düz bez */
      kutu(k, x - pw / 2 - 14, y - ph / 2 - 14, pw + 28, ph + 28, 6, '#5E4050', { icsiz: true, ust: 0.2 });
      var gr = k.createRadialGradient(x, y, 6, x, y, pw * 0.75);
      gr.addColorStop(0, '#FCEFCF'); gr.addColorStop(0.6, '#F5DBAA'); gr.addColorStop(1, '#E6BC86');
      k.fillStyle = gr; k.fillRect(x - pw / 2, y - ph / 2, pw, ph);
      k.strokeStyle = 'rgba(200,150,100,0.14)'; k.lineWidth = 1;
      for (i = 1; i < 9; i++) { k.beginPath(); k.moveTo(x - pw / 2, y - ph / 2 + i * ph / 9); k.lineTo(x + pw / 2, y - ph / 2 + i * ph / 9); k.stroke(); }
      k.fillStyle = 'rgba(255,255,250,0.35)'; k.fillRect(x - pw / 2, y - ph / 2, pw, 4);
      /* perde altındaki küçük ışık rafı ve iki kandil */
      kutu(k, x - 70, y + ph / 2 + 16, 140, 10, 4, '#B9926E', { icsiz: true });
      [x - 50, x + 50].forEach(function (lx) {
        k.fillStyle = '#C9A26E'; k.beginPath(); k.ellipse(lx, y + ph / 2 + 14, 10, 4, 0, 0, Math.PI); k.fill();
        k.fillStyle = '#FFE6A8'; elips(k, lx, y + ph / 2 + 6, 3, 6); k.fill();
      });
      /* yanlara toplanmış kadife perdeler */
      [-1, 1].forEach(function (d) {
        var ix = x + d * (pw / 2 + 16), ox = x + d * 136;
        k.fillStyle = hg(k, Math.min(ix, ox), Math.max(ix, ox), d < 0 ? ['#A85E70', '#C8788A', '#D2909C'] : ['#D2909C', '#C8788A', '#A85E70']);
        k.beginPath(); k.moveTo(ox, 314); k.lineTo(ix, 314); k.quadraticCurveTo(x + d * 74, 400, x + d * 118, 446);
        k.quadraticCurveTo(x + d * 104, 470, x + d * 112, 490); k.lineTo(ox, 490); k.closePath(); k.fill();
        k.strokeStyle = 'rgba(255,220,214,0.3)'; k.lineWidth = 2;
        for (var j = 1; j < 4; j++) { k.beginPath(); k.moveTo(ox - d * j * 9, 318); k.quadraticCurveTo(x + d * (100 + j * 8), 420, x + d * (118 + j * 4), 486); k.stroke(); }
        kutu(k, x + d * 118 - 12, 440, 24, 10, 5, '#E2B86E', { icsiz: true });
      });
      /* üst fisto bandı ve lale tepelik (yazısız) */
      kutu(k, 716, 294, 288, 26, 6, '#B66A78', { icsiz: true });
      for (i = 0; i < 9; i++) { k.fillStyle = i % 2 ? '#C98090' : '#E2B86E'; k.beginPath(); k.arc(730 + i * 32.5, 318, 13, 0, Math.PI); k.fill(); }
      k.fillStyle = '#E2B86E';
      k.beginPath(); k.moveTo(x, 246); k.quadraticCurveTo(x + 22, 262, x + 14, 290); k.lineTo(x - 14, 290); k.quadraticCurveTo(x - 22, 262, x, 246); k.fill();
      k.fillStyle = '#F4D79A'; k.beginPath(); k.moveTo(x, 256); k.quadraticCurveTo(x + 9, 270, x, 288); k.quadraticCurveTo(x - 9, 270, x, 256); k.fill();
      /* ayaklar */
      kutu(k, 730, 640, 30, 14, 4, '#6E4E5E', { icsiz: true }); kutu(k, 960, 640, 30, 14, 4, '#6E4E5E', { icsiz: true });
    });
  }
  function minderCiz(c, x, y, w, h, col, aci) {
    c.save(); c.translate(x, y); c.rotate(aci || 0);
    golge(c, 6, h / 2 + 2, w * 0.55, 8, 0.25);
    c.beginPath(); c.moveTo(-w / 2, -h / 2);
    c.quadraticCurveTo(0, -h / 2 - 8, w / 2, -h / 2); c.quadraticCurveTo(w / 2 + 8, 0, w / 2, h / 2);
    c.quadraticCurveTo(0, h / 2 + 8, -w / 2, h / 2); c.quadraticCurveTo(-w / 2 - 8, 0, -w / 2, -h / 2); c.closePath();
    var gr = c.createRadialGradient(-w * 0.2, -h * 0.25, 4, 0, 0, w * 0.7);
    gr.addColorStop(0, lit(col, 0.3)); gr.addColorStop(0.6, col); gr.addColorStop(1, dk(col, 0.2)); c.fillStyle = gr; c.fill();
    c.strokeStyle = rgba(lit(col, 0.45), 0.8); c.lineWidth = 3; c.stroke();
    /* düğme ve dikiş çizgileri */
    c.strokeStyle = rgba(dk(col, 0.3), 0.3); c.lineWidth = 2;
    c.beginPath(); c.moveTo(-w * 0.3, -h * 0.28); c.lineTo(0, 0); c.lineTo(w * 0.3, -h * 0.28); c.moveTo(-w * 0.3, h * 0.28); c.lineTo(0, 0); c.lineTo(w * 0.3, h * 0.28); c.stroke();
    kure(c, 0, 0, 5, dk(col, 0.1), 0.8);
    /* köşe püskülleri */
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(function (p) {
      var px = p[0] * (w / 2 + 2), py = p[1] * (h / 2 + 1);
      c.fillStyle = '#E2B86E'; c.beginPath(); c.moveTo(px, py); c.lineTo(px + p[0] * 10, py + 4); c.lineTo(px + p[0] * 6, py + 12); c.closePath(); c.fill();
    });
    c.restore();
  }
  function minderler(c) {
    uzunGolge(c, 580, 650, 250, 120, 0.15); golge(c, 580, 652, 150, 13, 0.3);
    kontur(c, 440, 470, 290, 196, function (k) {
      /* alçak sedir: ahşap gövde, kilim örtülü üst */
      kutu(k, 456, 590, 248, 60, 10, '#A67B5E');
      kutu(k, 450, 574, 260, 26, 8, '#C9877E', { icsiz: true });
      k.fillStyle = 'rgba(255,236,206,0.45)'; for (var i = 0; i < 8; i++) { k.beginPath(); k.moveTo(468 + i * 32, 600); k.lineTo(478 + i * 32, 612); k.lineTo(468 + i * 32, 624); k.lineTo(458 + i * 32, 612); k.closePath(); k.fill(); }
      k.fillStyle = '#E2B86E'; for (i = 0; i < 14; i++) k.fillRect(454 + i * 18.5, 598, 4, 9);
      /* minderler: duvara yaslı üç büyük, önde bir yuvarlak */
      minderCiz(k, 506, 538, 86, 66, '#D78F86', -0.12);
      minderCiz(k, 654, 538, 86, 66, '#8FB0A6', 0.12);
      minderCiz(k, 580, 528, 92, 72, '#E0B061', 0);
      k.save(); k.translate(612, 570); k.scale(1, 0.5);
      kure(k, 0, 0, 34, '#B88FB2', 0.9);
      k.restore();
      k.strokeStyle = 'rgba(255,236,226,0.6)'; k.lineWidth = 2; k.beginPath(); k.ellipse(612, 570, 30, 14, 0, 0, TAU); k.stroke();
      kure(k, 612, 568, 4, '#E2B86E', 0.7);
    });
  }
  function sandikCiz(c) {
    var x = 1160, yz = 652;
    uzunGolge(c, x, yz, 180, 120, 0.16); golge(c, x, yz, 100, 12, 0.32);
    kontur(c, 1060, 430, 210, 234, function (k) {
      /* açık kapak: arkaya yaslanmış, içi koyu */
      k.fillStyle = '#6E4A3A'; k.beginPath(); k.moveTo(1086, 548); k.lineTo(1234, 548); k.lineTo(1222, 470); k.quadraticCurveTo(1160, 448, 1098, 470); k.closePath(); k.fill();
      k.fillStyle = '#8E5E44'; k.beginPath(); k.moveTo(1098, 470); k.quadraticCurveTo(1160, 448, 1222, 470); k.lineTo(1226, 478); k.quadraticCurveTo(1160, 458, 1094, 478); k.closePath(); k.fill();
      k.fillStyle = 'rgba(255,220,180,0.18)'; k.fillRect(1110, 490, 100, 50);
      k.fillStyle = '#D7A85C'; k.fillRect(1118, 466, 10, 82); k.fillRect(1192, 466, 10, 82);
      /* içinden taşanlar: tüy, renkli toplar, çizgili kumaş */
      k.strokeStyle = '#D9A07E'; k.lineWidth = 3; k.beginPath(); k.moveTo(1196, 546); k.quadraticCurveTo(1206, 500, 1232, 476); k.stroke();
      k.fillStyle = '#F2BFA0'; k.save(); k.translate(1216, 494); k.rotate(-0.8); elips(k, 0, 0, 30, 10); k.fill();
      k.strokeStyle = 'rgba(255,240,226,0.7)'; k.lineWidth = 1.5; for (var i = -3; i <= 3; i++) { k.beginPath(); k.moveTo(i * 7, -8); k.lineTo(i * 7 + 4, 8); k.stroke(); } k.restore();
      kure(k, 1150, 536, 12, '#9CC4B4', 0.9); kure(k, 1170, 532, 11, '#C7A9D6', 0.9);
      kutu(k, 1080, 546, 160, 106, 8, '#A06E4E');
      k.strokeStyle = 'rgba(90,50,40,0.28)'; k.lineWidth = 2; for (i = 1; i < 4; i++) { k.beginPath(); k.moveTo(1082, 546 + i * 26); k.lineTo(1238, 546 + i * 26); k.stroke(); }
      /* pirinç kayışlar ve köşeler */
      kutu(k, 1112, 546, 14, 106, 3, '#D7A85C', { icsiz: true }); kutu(k, 1194, 546, 14, 106, 3, '#D7A85C', { icsiz: true });
      [[1080, 546], [1226, 546], [1080, 638], [1226, 638]].forEach(function (p) { kutu(k, p[0], p[1], 14, 14, 3, '#E2B86E', { icsiz: true }); });
      /* kilit plakası ve anahtar deliği */
      kutu(k, 1146, 560, 28, 32, 6, '#E8C27A', { icsiz: true });
      k.fillStyle = '#5E3E34'; k.beginPath(); k.arc(1160, 572, 4, 0, TAU); k.fill(); k.beginPath(); k.moveTo(1157, 574); k.lineTo(1163, 574); k.lineTo(1161.5, 584); k.lineTo(1158.5, 584); k.closePath(); k.fill();
      /* ön kenara sarkan krem-leylak çizgili kumaş */
      k.save(); k.beginPath(); k.moveTo(1100, 542); k.lineTo(1138, 542); k.quadraticCurveTo(1140, 580, 1132, 606); k.lineTo(1112, 602); k.quadraticCurveTo(1104, 572, 1100, 542); k.closePath(); k.clip();
      for (i = 0; i < 6; i++) { k.fillStyle = i % 2 ? '#F6E8D8' : '#C9B2DA'; k.fillRect(1096 + i * 8, 540, 8, 70); }
      k.restore();
      kutu(k, 1078, 540, 164, 10, 4, '#8A5A40', { icsiz: true });
    });
  }
  function talasYigini(c) {
    /* iz yeri: yerde serpilmiş, düzlenmiş açık sarı talaş (izler buna basar) */
    var x = 1400, y = 696, R = rastgele(909), i;
    golge(c, x + 6, y + 6, 110, 26, 0.12);
    c.fillStyle = 'rgba(240,212,150,0.55)'; elips(c, x, y, 96, 22); c.fill();
    c.fillStyle = 'rgba(248,226,172,0.8)'; elips(c, x - 6, y - 2, 78, 16); c.fill();
    for (i = 0; i < 150; i++) {
      var a = R() * TAU, d = Math.sqrt(R()), px = x + Math.cos(a) * d * 98, py = y + Math.sin(a) * d * 24;
      c.save(); c.translate(px, py); c.rotate(R() * 3);
      c.fillStyle = ['#F6DFA8', '#E9C98A', '#FFF0CC', '#D8B27A'][i % 4]; elips(c, 0, 0, 3 + R() * 3, 1.1 + R() * 0.8); c.fill(); c.restore();
    }
    /* arkada küçük bir talaş tümseği ve tahta kürek */
    c.fillStyle = vg(c, y - 30, y - 6, ['#F6DFA8', '#E0BE84']); c.beginPath(); c.ellipse(x + 64, y - 10, 34, 16, 0, Math.PI, 0); c.fill();
    c.strokeStyle = '#9C7458'; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); c.moveTo(x + 104, y - 18); c.lineTo(x + 150, y - 150); c.stroke();
    c.fillStyle = '#D9B26E'; c.beginPath(); c.moveTo(x + 92, y - 4); c.lineTo(x + 122, y - 4); c.lineTo(x + 114, y - 34); c.lineTo(x + 100, y - 34); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(150,104,60,0.6)'; c.lineWidth = 1.5; for (i = 0; i < 5; i++) { c.beginPath(); c.moveTo(x + 101 + i * 3, y - 32); c.lineTo(x + 95 + i * 6, y - 5); c.stroke(); }
    kutu(c, x + 98, y - 40, 18, 9, 3, '#B98A5E', { icsiz: true });
  }
  function cadirDirek(c, x, y0, y1) {
    kutu(c, x - 13, y0, 26, y1 - y0, 6, '#A9785A', { icsiz: true });
    /* sarmal kurdele */
    c.save(); rr(c, x - 13, y0, 26, y1 - y0, 6); c.clip();
    c.strokeStyle = 'rgba(236,178,170,0.8)'; c.lineWidth = 7;
    for (var y = y0 - 40; y < y1; y += 46) { c.beginPath(); c.moveTo(x - 16, y); c.lineTo(x + 16, y + 26); c.stroke(); }
    c.restore();
    kutu(c, x - 18, y1 - 12, 36, 14, 5, '#8A5E44', { icsiz: true });
  }
  function fenerCiz(h, s, cam) {
    /* Osmanlı feneri: pirinç başlık, mozaik camlı gövde, alt topuz ve damla */
    h.save(); h.scale(s, s);
    kutu(h, -9, 0, 18, 7, 3, '#C9965A', { icsiz: true });
    h.fillStyle = '#D7A85C'; h.beginPath(); h.moveTo(-16, 16); h.quadraticCurveTo(0, -2, 16, 16); h.closePath(); h.fill();
    kutu(h, -18, 14, 36, 6, 3, '#B98A4E', { icsiz: true });
    h.beginPath(); h.moveTo(-17, 20); h.bezierCurveTo(-30, 36, -26, 62, -10, 72); h.lineTo(10, 72); h.bezierCurveTo(26, 62, 30, 36, 17, 20); h.closePath();
    var gr = h.createRadialGradient(-4, 40, 2, 0, 44, 30);
    gr.addColorStop(0, '#FFF6D8'); gr.addColorStop(0.45, lit(cam, 0.35)); gr.addColorStop(1, cam); h.fillStyle = gr; h.fill();
    h.save(); h.clip();
    var R = rastgele(Math.round(s * 100)), renk = [lit(cam, 0.5), '#FFF1CC', dk(cam, 0.12), '#F7D8A8'];
    for (var i = 0; i < 26; i++) { h.fillStyle = rgba(renk[i % 4], 0.55); h.beginPath(); h.arc(-22 + R() * 44, 22 + R() * 50, 2.5 + R() * 2.5, 0, TAU); h.fill(); }
    h.strokeStyle = 'rgba(140,96,60,0.45)'; h.lineWidth = 1.6;
    for (i = -1; i <= 1; i++) { h.beginPath(); h.moveTo(i * 12, 20); h.quadraticCurveTo(i * 20, 46, i * 8, 72); h.stroke(); }
    h.restore();
    kutu(h, -12, 70, 24, 6, 3, '#B98A4E', { icsiz: true });
    h.fillStyle = '#D7A85C'; h.beginPath(); h.moveTo(-8, 76); h.quadraticCurveTo(0, 92, 8, 76); h.closePath(); h.fill();
    kure(h, 0, 92, 3.5, '#E8C27A', 0.7);
    h.restore();
  }
  var CDP = { s: 0 };
  function cadirParcalari(s) {
    if (CDP.s === s) return CDP;
    var P = { s: s };
    P.fener = FENER.map(function (f) {
      var p = parca(-46 * f[2], -6, 92 * f[2], 108 * f[2] + 6, s, function (k) {
        kontur(k, -46 * f[2], -6, 92 * f[2], 108 * f[2] + 6, function (h) { fenerCiz(h, f[2], f[3]); }, true);
      });
      notla(p, f[0], FENER_KANCA + f[1] + 40);
      return p;
    });
    CDP = P; return P;
  }
  function fenerYer(i, t) {
    var f = FENER[i], aci = Math.sin(t * 0.55 + i * 1.9) * 0.035, L = f[1];
    return { x: f[0] + Math.sin(aci) * L, y: FENER_KANCA + Math.cos(aci) * L, aci: aci, s: f[2] };
  }

  var CADIR = {
    nokta: { perde: { x: 860, y: 375 }, minder: { x: 580, y: 532 }, sandik: { x: 1160, y: 560 }, fenerler: { x: 348, y: 318 }, talas: { x: 1400, y: 696 } },
    izYeri: 'talas',
    ic: true, /* kapalı mekân: genel gece örtüsü tavana yıldız/ay çizmemeli */
    kenar: '#5A3E4C',
    bulut: [],
    arka: function (c) { cadirGok(c); },
    on: function (c) {
      var i, R = rastgele(613);
      duvar(c, 280, 652);
      /* kapı: sağda açık çadır kanadı (dışarısı arka katmandan görünür) */
      c.save(); c.globalCompositeOperation = 'destination-out';
      c.beginPath(); c.moveTo(KAPI.x, 652); c.lineTo(KAPI.x, KAPI.ust + 70); c.quadraticCurveTo(KAPI.x + 6, KAPI.ust, KAPI.x + 90, KAPI.ust - 6); c.lineTo(W + 10, KAPI.ust - 6); c.lineTo(W + 10, 652); c.closePath();
      c.fillStyle = '#000'; c.fill(); c.restore();
      /* kapı eşiğinde dışarının sıcak ışığı (zemine düşer) */
      zemin(c, 650);
      var gr = c.createRadialGradient(1560, 660, 10, 1560, 660, 260); gr.addColorStop(0, 'rgba(255,214,160,0.35)'); gr.addColorStop(1, 'rgba(255,214,160,0)');
      c.fillStyle = gr; c.save(); c.translate(1560, 660); c.scale(1, 0.3); c.translate(-1560, -660); c.fillRect(1200, 300, 400, 800); c.restore();
      /* toplanmış kapı kanadı ve bağı */
      c.fillStyle = hg(c, 1440, 1520, ['#C98A80', '#E3A49A', '#B87A72']);
      c.beginPath(); c.moveTo(1446, 300); c.lineTo(1530, 300); c.quadraticCurveTo(1490, 380, 1500, 460); c.quadraticCurveTo(1494, 560, 1520, 652); c.lineTo(1452, 652); c.quadraticCurveTo(1476, 560, 1470, 470); c.quadraticCurveTo(1450, 400, 1446, 300); c.closePath(); c.fill();
      c.strokeStyle = 'rgba(255,224,214,0.35)'; c.lineWidth = 2; for (i = 0; i < 3; i++) { c.beginPath(); c.moveTo(1460 + i * 18, 304); c.quadraticCurveTo(1478 + i * 8, 400, 1482 + i * 6, 466); c.quadraticCurveTo(1478 + i * 10, 560, 1470 + i * 16, 648); c.stroke(); }
      kutu(c, 1462, 456, 46, 12, 6, '#E2B86E', { icsiz: true });
      /* duvar süsleri: sağda kilim duvar örtüsü, solda çerçeveli yuvarlak ayna */
      kutu(c, 1270, 330, 130, 190, 6, '#B87C72', { icsiz: true });
      c.save(); rr(c, 1278, 338, 114, 174, 4); c.clip();
      c.fillStyle = '#CF9A84'; c.fillRect(1278, 338, 114, 174);
      for (i = 0; i < 4; i++) { var dy = 362 + i * 42; c.fillStyle = i % 2 ? 'rgba(255,236,206,0.5)' : 'rgba(150,180,170,0.6)'; c.beginPath(); c.moveTo(1335, dy - 16); c.lineTo(1365, dy); c.lineTo(1335, dy + 16); c.lineTo(1305, dy); c.closePath(); c.fill(); }
      c.fillStyle = 'rgba(255,236,206,0.4)'; c.fillRect(1278, 338, 114, 6); c.fillRect(1278, 506, 114, 6);
      c.restore();
      for (i = 0; i < 9; i++) { c.fillStyle = '#E2B86E'; c.fillRect(1280 + i * 14, 520, 3, 12); }
      kutu(c, 1262, 322, 146, 10, 4, '#8A5E44', { icsiz: true });
      /* sol duvar: çiçekli büyük saksı (Feza'nın arkasında) */
      golge(c, 230, 650, 60, 9, 0.25);
      for (i = 0; i < 10; i++) yaprakKume(c, 210 + (R() - 0.5) * 70, 520 - R() * 70, 22 + R() * 8, i % 2 ? '#7F9673' : '#9CB089', i);
      for (i = 0; i < 9; i++) kure(c, 210 + (R() - 0.5) * 70, 500 - R() * 70, 5.5, i % 3 ? '#F2B3C3' : '#FBF2E4', 0.6);
      c.beginPath(); c.moveTo(180, 566); c.lineTo(240, 566); c.lineTo(232, 650); c.lineTo(188, 650); c.closePath();
      c.fillStyle = hg(c, 180, 240, ['#D9987A', '#C27A5E', '#9F5F4A']); c.fill();
      kutu(c, 176, 558, 68, 12, 4, '#CF8C6E', { icsiz: true });
      /* direkler */
      cadirDirek(c, 112, UST, 652);
      cadirDirek(c, 1440, UST, 652);
      /* tavan, saçak, ampul dizileri */
      tavan(c);
      for (i = 0; i < CD_DIZI.length; i++) ampulDizisi(c, CD_DIZI[i], i + 1);
      sacak(c, 270);
      /* fener ipleri tavandan iner (fenerler canlı katmanda) */
      /* Karagöz perdesi (ipucu noktası) */
      karagozPerdesi(c);
      /* minderler, sandık, talaş */
      minderler(c);
      sandikCiz(c);
      talasYigini(c);
      /* sıcak iç ışık: fenerlerden ve perdeden yayılır (yalnız çizili piksellere) */
      c.save(); c.globalCompositeOperation = 'source-atop';
      gr = c.createRadialGradient(348, 330, 20, 348, 330, 620); gr.addColorStop(0, 'rgba(255,200,130,0.26)'); gr.addColorStop(1, 'rgba(255,200,130,0)'); c.fillStyle = gr; c.fillRect(0, UST, W, ALT - UST);
      gr = c.createRadialGradient(860, 380, 20, 860, 380, 520); gr.addColorStop(0, 'rgba(255,222,160,0.2)'); gr.addColorStop(1, 'rgba(255,222,160,0)'); c.fillStyle = gr; c.fillRect(0, UST, W, ALT - UST);
      c.fillStyle = vg(c, 650, ALT, ['rgba(255,190,130,0.06)', 'rgba(90,50,50,0.2)']); c.fillRect(0, 650, W, ALT - 650);
      c.restore();
    },
    canli: function (c, t, o) {
      var s = canliOlcek(c), P = cadirParcalari(s), i;
      /* perde arkasındaki kandil ışığı: yavaş nefes */
      var n = nefes(t, 0);
      c.save(); c.globalCompositeOperation = 'lighter';
      c.globalAlpha = 0.04 + 0.04 * n;
      c.fillStyle = '#FFE6B4'; c.fillRect(PERDE.x - PERDE.w / 2, PERDE.y - PERDE.h / 2, PERDE.w, PERDE.h);
      parla(c, PERDE.x, PERDE.y, 140, 0.07 + 0.04 * n);
      parla(c, PERDE.x - 50, PERDE.y + PERDE.h / 2 + 6, 22, 0.35 + 0.1 * nefes(t, 2));
      parla(c, PERDE.x + 50, PERDE.y + PERDE.h / 2 + 6, 22, 0.35 + 0.1 * nefes(t, 3));
      c.restore();
      /* fenerler: ipleri ve çok hafif salınım */
      c.strokeStyle = 'rgba(110,72,60,0.7)'; c.lineWidth = 1.8; c.beginPath();
      var Y = [];
      for (i = 0; i < FENER.length; i++) { Y[i] = fenerYer(i, t); c.moveTo(FENER[i][0], FENER_KANCA - 12); c.lineTo(Y[i].x, Y[i].y); }
      c.stroke();
      for (i = 0; i < FENER.length; i++) { kure(c, FENER[i][0], FENER_KANCA - 12, 3, '#C9965A', 0.6); }
      for (i = 0; i < FENER.length; i++) {
        c.save(); c.translate(Y[i].x, Y[i].y); c.rotate(Y[i].aci); bas(c, P.fener[i], 0, 0); c.restore();
      }
      c.save(); c.globalCompositeOperation = 'lighter';
      for (i = 0; i < FENER.length; i++) parla(c, Y[i].x, Y[i].y + 46 * Y[i].s, 56 * Y[i].s, 0.22 + 0.08 * nefes(t, i));
      for (i = 0; i < CD_AMPUL.length; i++) parla(c, CD_AMPUL[i][0], CD_AMPUL[i][1], 16, 0.18 + 0.08 * nefes(t, i + 2));
      c.restore();
      /* ışıkta süzülen toz zerreleri */
      for (i = 0; i < 12; i++) {
        var k = (t * 0.02 + i / 12) % 1, x = 280 + (i * 197) % 900 + Math.sin(t * 0.3 + i) * 20, y = 520 - k * 260;
        c.fillStyle = 'rgba(255,240,206,' + (0.45 * Math.sin(k * Math.PI)) + ')'; c.beginPath(); c.arc(x, y, 1.8 + (i % 3) * 0.6, 0, TAU); c.fill();
      }
    },
    gece: function (c, t, k) {
      var i;
      c.save(); c.globalCompositeOperation = 'lighter';
      parla(c, 348, 320, 300, 0.42 * k);
      parla(c, PERDE.x, PERDE.y, 240, 0.24 * k);
      for (i = 0; i < FENER.length; i++) { var Y = fenerYer(i, t); parla(c, Y.x, Y.y + 46 * Y.s, 80 * Y.s, k * (0.6 + 0.12 * nefes(t, i))); }
      for (i = 0; i < CD_AMPUL.length; i++) parla(c, CD_AMPUL[i][0], CD_AMPUL[i][1], 24, k * (0.6 + 0.12 * nefes(t, i + 2)));
      c.globalAlpha = 0.12 * k; c.fillStyle = '#FFE6B4'; c.fillRect(PERDE.x - PERDE.w / 2, PERDE.y - PERDE.h / 2, PERDE.w, PERDE.h);
      parla(c, PERDE.x - 50, PERDE.y + PERDE.h / 2 + 6, 30, 0.6 * k); parla(c, PERDE.x + 50, PERDE.y + PERDE.h / 2 + 6, 30, 0.6 * k);
      c.restore();
      c.save(); c.globalAlpha = Math.min(1, k); c.fillStyle = '#FFF4D4';
      for (i = 0; i < CD_AMPUL.length; i++) { c.beginPath(); c.arc(CD_AMPUL[i][0], CD_AMPUL[i][1], 4.4, 0, TAU); c.fill(); }
      c.restore();
    },
    onPlan: function (c, t) {
      /* alt köşelerde: solda yumuşak bir yer minderi, sağda talaş serpili tahta kenarı ve küçük bir davul */
      minderCiz(c, 74, 962, 150, 70, '#C98A80', -0.08);
      minderCiz(c, 1534, 966, 140, 64, '#9FBFB6', 0.06);
      kure(c, 1474, 980, 4, '#E2B86E', 0.7);
    }
  };

  g.SAHNE_EK = g.SAHNE_EK || {};
  g.SAHNE_EK.lunapark = LUNAPARK;
  g.SAHNE_EK.cadir = CADIR;
})(typeof window !== 'undefined' ? window : globalThis);
