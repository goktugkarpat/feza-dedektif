/* SAHNE eklentisi — Kapalı Çarşı mahallesinin iki sahnesi (PLAN50 §8, §7.9):
   carsi : kemerli, tonozlu çarşı sokağı; asılı mozaik lambalar, halıcı, baharatçı, bakırcı.
   avlu  : eski han avlusu / çay bahçesi; şadırvan, koca çınar, alçak masa, kemerli kapı, sardunyalar.
   Biçim src/sahne.js içindeki FIRIN/PARK/MEYDAN ile aynıdır. Her şey kodla çizilir; arka/on/tac bir kez önbelleğe,
   canli her karede (ucuz ve yavaş). Bütün çizimler x 0…1600, y −130…1130 alanını eksiksiz boyar.
   Yazı, harf, rakam yok; kalın siyah kontur yok; dört ipucu rengi baskın değil. */
(function (g) {
  'use strict';
  var W = 1600, Y0 = -130, Y1 = 1130, TAU = Math.PI * 2;
  var GUNES = { x: 330, y: 318 };

  /* ---------- renk yardımcıları (sahne.js'ten kopya) ---------- */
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
  function hata(et, e) { try { if (g.DF && g.DF.hata) g.DF.hata(et, e); else if (g.console) console.error(et, e); } catch (x) { /* sessiz */ } }

  /* ---------- çizim yardımcıları (sahne.js'ten kopya) ---------- */
  function rr(c, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2); c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r);
    c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
  }
  function vg(c, y0, y1, cols) { var gr = c.createLinearGradient(0, y0, 0, y1); for (var i = 0; i < cols.length; i++) gr.addColorStop(i / (cols.length - 1), cols[i]); return gr; }
  function hg(c, x0, x1, cols) { var gr = c.createLinearGradient(x0, 0, x1, 0); for (var i = 0; i < cols.length; i++) gr.addColorStop(i / (cols.length - 1), cols[i]); return gr; }
  function elips(c, x, y, rx, ry) { c.beginPath(); c.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), 0, 0, TAU); }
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
  /* ipucu yeri: ayrı tuvale çizilir, ince sıcak kontur + yumuşak hale ile basılır (sahne.js'teki kontur ile aynı;
     ölçek o anki dönüşümden okunur, çünkü sahne.js'in iç OLC değişkenine erişilemez). */
  function kontur(c, kx, ky, kw, kh, fn, acik) {
    var s = 1;
    try { var m = c.getTransform(); s = Math.sqrt(m.a * m.a + m.b * m.b) || 1; } catch (e) { s = 1; }
    var cv = document.createElement('canvas');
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
  function hale(c, x, y, r, col, a) {
    var gr = c.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, rgba(col, a)); gr.addColorStop(0.45, rgba(col, a * 0.4)); gr.addColorStop(1, rgba(col, 0));
    c.fillStyle = gr; c.fillRect(x - r, y - r, r * 2, r * 2);
  }
  /* düz yassı kemer açıklığı: x0…x1, omuz ys, kemer yüksekliği ry, alt yb */
  function kemerYol(c, x0, x1, ys, ry, yb) {
    var cx = (x0 + x1) / 2, rx = (x1 - x0) / 2;
    c.beginPath(); c.moveTo(x0, yb); c.lineTo(x0, ys); c.ellipse(cx, ys, rx, ry, 0, Math.PI, 0); c.lineTo(x1, yb); c.closePath();
  }
  /* ablak (iki renkli) kemer taşları: iç elips rx/ry, kalınlık kal, n taş */
  function ablak(c, cx, ys, rx, ry, kal, n, a, b) {
    for (var i = 0; i < n; i++) {
      var a0 = Math.PI + i * Math.PI / n, a1 = a0 + Math.PI / n;
      c.beginPath(); c.ellipse(cx, ys, rx + kal, ry + kal, 0, a0, a1); c.ellipse(cx, ys, rx, ry, 0, a1, a0, true); c.closePath();
      c.fillStyle = i % 2 ? a : b; c.fill();
    }
    c.lineWidth = 1.6; c.strokeStyle = 'rgba(90,55,50,0.22)';
    for (i = 0; i <= n; i++) {
      var an = Math.PI + i * Math.PI / n;
      c.beginPath(); c.moveTo(cx + Math.cos(an) * rx, ys + Math.sin(an) * ry); c.lineTo(cx + Math.cos(an) * (rx + kal), ys + Math.sin(an) * (ry + kal)); c.stroke();
    }
    /* soldan ışık, sağ omuz gölgede */
    c.save(); c.beginPath(); c.ellipse(cx, ys, rx + kal, ry + kal, 0, Math.PI, 0); c.ellipse(cx, ys, rx, ry, 0, 0, Math.PI, true); c.closePath(); c.clip();
    c.fillStyle = hg(c, cx - rx - kal, cx + rx + kal, ['rgba(255,248,230,0.22)', 'rgba(255,248,230,0)', 'rgba(70,40,55,0.16)']);
    c.fillRect(cx - rx - kal, ys - ry - kal, 2 * (rx + kal), ry + kal);
    c.restore();
    c.strokeStyle = 'rgba(255,246,226,0.55)'; c.lineWidth = 2; c.beginPath(); c.ellipse(cx, ys, rx + kal, ry + kal, 0, Math.PI * 1.05, Math.PI * 1.5); c.stroke();
  }
  /* geniş, sakin taş döşeme (sahne.js'teki kaldırımın büyük taşlı hâli) */
  function dosem(c, y0, y1, a, b, tohum, buyuk) {
    c.fillStyle = vg(c, y0, y1, [a, b]); c.fillRect(0, y0, W, y1 - y0);
    var R = rastgele(tohum || 3), y = y0, sira = 0;
    var TON = ['#FFF3DC', '#FFF3DC', '#8F7A70', '#C99478', '#B4A0AA', '#E2C08E'];
    while (y < y1) {
      var h = (16 + (y - y0) * 0.075) * buyuk * (0.92 + R() * 0.16), w = h * 1.9, x = (sira % 2) * w * 0.5 - w * R();
      while (x < W) {
        var ww = w * (0.7 + R() * 0.6), tt = Math.min(1, (y - y0) / (y1 - y0));
        var tas = mix(mix(a, b, tt), TON[Math.floor(R() * TON.length)], 0.06 + R() * 0.16);
        rr(c, x + 2, y + 3, ww - 4, h - 3, h * 0.3); c.fillStyle = 'rgba(96,62,56,' + (0.17 + tt * 0.06) + ')'; c.fill();
        rr(c, x + 2, y + 1.5, ww - 4, h - 4, h * 0.3);
        c.fillStyle = tas; c.fill();
        c.fillStyle = 'rgba(255,248,232,' + (0.12 - tt * 0.05 + R() * 0.05) + ')'; rr(c, x + 6, y + 3, ww - 14, h * 0.26, h * 0.14); c.fill();
        x += ww;
      }
      y += h; sira++;
    }
    c.fillStyle = vg(c, y0, y1, ['rgba(250,232,205,0.16)', 'rgba(250,232,205,0.03)']); c.fillRect(0, y0, W, y1 - y0);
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
  function yaprakKume(c, x, y, r, col, s) {
    c.fillStyle = col; c.beginPath(); c.arc(x, y, r * 0.8, 0, TAU); c.fill();
    var n = 9 + Math.round(r / 14);
    for (var j = 0; j < n; j++) {
      var a = j / n * TAU + s, rj = r * (0.2 + 0.07 * Math.sin(j * 2.3 + s * 3));
      c.beginPath(); c.arc(x + Math.cos(a) * r * 0.78, y + Math.sin(a) * r * 0.74, rj, 0, TAU); c.fill();
    }
  }
  /* çamurlu ıslak toprak (sahne.js birikinti'nin çamurlu hâli) */
  function camurlu(c, x, y, rx, ry, yansima) {
    golge(c, x + 4, y + 4, rx + 22, ry + 10, 0.14);
    c.fillStyle = '#9C7A5E'; elips(c, x, y, rx + 10, ry + 5.5); c.fill();
    c.fillStyle = '#7E5F47'; elips(c, x, y + 1, rx + 3.5, ry + 2.2); c.fill();
    c.save(); elips(c, x, y, rx, ry); c.clip();
    c.fillStyle = vg(c, y - ry, y + ry, ['#9A8AA6', '#C8B2B8', '#E8CFB4']); c.fillRect(x - rx, y - ry, rx * 2, ry * 2);
    if (yansima) yansima(c);
    c.fillStyle = vg(c, y - ry, y - ry * 0.2, ['rgba(70,45,60,0.3)', 'rgba(70,45,60,0)']); c.fillRect(x - rx, y - ry, rx * 2, ry);
    c.restore();
    c.strokeStyle = 'rgba(255,250,238,0.75)'; c.lineWidth = 1.6; c.beginPath(); c.ellipse(x, y, rx - 1, ry - 0.6, 0, Math.PI * 0.12, Math.PI * 0.62); c.stroke();
    var R = rastgele(Math.round(x + y)), i;
    c.fillStyle = 'rgba(126,95,71,0.7)';
    for (i = 0; i < 9; i++) { var a = R() * TAU; elips(c, x + Math.cos(a) * (rx + 14 + R() * 16), y + Math.sin(a) * (ry + 6 + R() * 6), 3 + R() * 5, 1.4 + R()); c.fill(); }
  }
  function camurCanli(c, x, y, rx, ry, t) {
    c.save(); elips(c, x, y, rx, ry); c.clip();
    for (var i = 0; i < 2; i++) {
      var k = (t * 0.16 + i * 0.5) % 1;
      c.strokeStyle = 'rgba(255,250,240,' + (0.4 * (1 - k)) + ')'; c.lineWidth = 2;
      elips(c, x + (i ? rx * 0.28 : -rx * 0.22), y + (i ? 2 : -2), 6 + k * rx * 0.6, 2 + k * ry * 0.6); c.stroke();
    }
    var s = Math.sin(t * 0.9) * rx * 0.15;
    c.fillStyle = 'rgba(255,252,240,' + (0.22 + 0.1 * Math.sin(t * 1.3)) + ')';
    rr(c, x + s - rx * 0.1, y + ry * 0.2, rx * 0.5, 3, 2); c.fill();
    c.restore();
  }

  /* ======================================================================== ÇARŞI */
  var BAKIR = '#C27A4E';
  /* asılı lambalar: [x, küre merkezi y, yarıçap, renk] — renkler karışık ve yumuşak (saf ipucu renkleri değil) */
  var LAMBALAR = [[566, 296, 24, '#6E9E9A'], [612, 352, 31, '#D99A52'], [662, 290, 22, '#C27C82'], [580, 404, 19, '#9A7AA6'],
    [648, 398, 21, '#C9AA5E'], [534, 362, 17, '#86A488']];
  var HALKA = { x: 606, y: 150 };
  var ISIKLIK = [[470, 34], [1120, 24]];

  function tonoz(c) {
    var i, R = rastgele(5);
    c.fillStyle = vg(c, Y0, 250, ['#8E6A5E', '#A9806A', '#C9A27E', '#DDBB92']); c.fillRect(0, Y0, W, 380);
    /* tonozun eğrisi: ortası (tepe) yukarıda, yanlara doğru inen sıcak gölge */
    c.fillStyle = hg(c, 0, W, ['rgba(70,40,50,0.18)', 'rgba(70,40,50,0)', 'rgba(70,40,50,0)', 'rgba(70,40,50,0.2)']); c.fillRect(0, Y0, W, 380);
    /* kalem işi bantlar (perspektifte yukarı doğru kalınlaşır) */
    var BANT = [[196, 12], [118, 16], [24, 21], [-86, 28]];
    for (i = 0; i < BANT.length; i++) {
      var by = BANT[i][0], bh = BANT[i][1];
      c.fillStyle = 'rgba(244,226,192,0.55)'; c.fillRect(0, by, W, bh);
      c.fillStyle = 'rgba(150,84,64,0.35)'; c.fillRect(0, by, W, 2); c.fillRect(0, by + bh - 2, W, 2);
      for (var x = (i % 2) * bh; x < W; x += bh * 2.2) {
        c.fillStyle = i % 2 ? 'rgba(112,126,150,0.45)' : 'rgba(168,92,70,0.42)';
        c.beginPath(); c.moveTo(x, by + bh / 2); c.lineTo(x + bh * 0.45, by + 3); c.lineTo(x + bh * 0.9, by + bh / 2); c.lineTo(x + bh * 0.45, by + bh - 3); c.closePath(); c.fill();
        c.fillStyle = 'rgba(214,170,100,0.5)'; c.beginPath(); c.arc(x + bh * 1.55, by + bh / 2, bh * 0.14, 0, TAU); c.fill();
      }
    }
    /* sıva lekeleri */
    for (i = 0; i < 70; i++) { c.fillStyle = 'rgba(255,240,215,' + (0.04 + R() * 0.05) + ')'; elips(c, R() * W, Y0 + R() * 360, 10 + R() * 30, 4 + R() * 8); c.fill(); }
    /* tepe pencereleri (yuvarlak ışıklık) */
    for (i = 0; i < ISIKLIK.length; i++) {
      var ox = ISIKLIK[i][0], oy = ISIKLIK[i][1];
      hale(c, ox, oy, 150, '#FFE9C0', 0.5);
      c.fillStyle = '#B88E72'; elips(c, ox, oy, 54, 32); c.fill();
      c.fillStyle = vg(c, oy - 26, oy + 26, ['#FFF8E4', '#FCE4B8']); elips(c, ox, oy, 44, 25); c.fill();
      c.strokeStyle = 'rgba(176,130,100,0.7)'; c.lineWidth = 3;
      for (var k = 0; k < 6; k++) { var a = k / 6 * Math.PI; c.beginPath(); c.moveTo(ox + Math.cos(a) * 44, oy + Math.sin(a) * 25); c.lineTo(ox - Math.cos(a) * 44, oy - Math.sin(a) * 25); c.stroke(); }
      c.strokeStyle = 'rgba(255,246,226,0.6)'; c.lineWidth = 2; c.beginPath(); c.ellipse(ox, oy, 52, 30, 0, Math.PI * 1.05, Math.PI * 1.6); c.stroke();
    }
    /* kuşak kemerleri (ablak, perspektifte yukarı doğru genişler) */
    var AYAK = [250, 675, 985, 1255];
    for (i = 0; i < AYAK.length; i++) {
      var px = AYAK[i], tx = px + (px - 800) * 0.42, w0 = 30, w1 = 74;
      c.save(); c.beginPath(); c.moveTo(px - w0, 248); c.quadraticCurveTo(px - w0 + (tx - px) * 0.3, 60, tx - w1, Y0); c.lineTo(tx + w1, Y0); c.quadraticCurveTo(px + w0 + (tx - px) * 0.3, 60, px + w0, 248); c.closePath();
      c.fillStyle = '#E4CBA4'; c.fill(); c.clip();
      var yy = 248, n = 0;
      while (yy > Y0 - 10) { var hh = 18 + (248 - yy) * 0.06; if (n % 2) { c.fillStyle = '#C38A6C'; c.fillRect(0, yy - hh, W, hh); } yy -= hh; n++; }
      c.fillStyle = hg(c, Math.min(px, tx) - w1, Math.max(px, tx) + w1, ['rgba(255,248,232,0.25)', 'rgba(255,248,232,0)', 'rgba(70,40,55,0.22)']); c.fillRect(0, Y0, W, 400);
      c.restore();
      c.fillStyle = 'rgba(70,40,55,0.14)'; c.beginPath(); c.moveTo(px + w0, 248); c.quadraticCurveTo(px + w0 + (tx - px) * 0.3, 60, tx + w1, Y0); c.lineTo(tx + w1 + 16, Y0); c.quadraticCurveTo(px + w0 + 10 + (tx - px) * 0.3, 60, px + w0 + 6, 248); c.fill();
    }
    /* korniş ve altındaki küçük mukarnas sırası */
    kutu(c, -10, 232, W + 20, 18, 4, '#E3C79F', { icsiz: true });
    c.fillStyle = 'rgba(70,40,55,0.2)'; c.fillRect(0, 250, W, 6);
    for (x = 0; x < W; x += 26) {
      c.fillStyle = '#E8D0A8'; c.beginPath(); c.moveTo(x, 250); c.lineTo(x + 26, 250); c.lineTo(x + 26, 256); c.arc(x + 13, 256, 13, 0, Math.PI); c.closePath(); c.fill();
      c.fillStyle = 'rgba(120,70,60,0.18)'; c.beginPath(); c.arc(x + 13, 258, 7, 0, Math.PI); c.fill();
    }
  }
  /* uzaklara giden çarşı sokağı (orta kemerin içinde görünür) */
  function uzakSokak(c, x0, x1, ys, ry, yb) {
    var vx = 830, vy = 486, i;
    c.save(); kemerYol(c, x0, x1, ys, ry, yb); c.clip();
    c.fillStyle = vg(c, ys - ry, yb, ['#8E6656', '#A47A62', '#B98C6C']); c.fillRect(x0, ys - ry, x1 - x0, yb - ys + ry);
    /* zemin */
    c.fillStyle = vg(c, vy, yb, ['#D9BE98', '#C9A783']); c.beginPath(); c.moveTo(x0, yb); c.lineTo(vx - 16, vy + 10); c.lineTo(vx + 16, vy + 10); c.lineTo(x1, yb); c.closePath(); c.fill();
    /* yan dükkânların ışıkları */
    for (i = 0; i < 5; i++) {
      var u = 1 - i / 5.5, lx = vx + (x0 + 10 - vx) * u, rx2 = vx + (x1 - 10 - vx) * u, ly = vy + (yb - 40 - vy) * u, h = 120 * u;
      c.fillStyle = rgba('#FFD9A0', 0.55 - i * 0.06);
      rr(c, lx, ly - h, 26 * u, h, 8 * u); c.fill();
      rr(c, rx2 - 26 * u, ly - h, 26 * u, h, 8 * u); c.fill();
    }
    /* iç içe kemerler (uzaklaştıkça küçülür, ablak) */
    for (i = 4; i >= 1; i--) {
      var s = i / 5, ax0 = vx + (x0 - vx) * s, ax1 = vx + (x1 - vx) * s, ay = vy + (ys - vy) * s, ary = ry * s, ab = vy + (yb - vy) * s;
      c.save(); c.beginPath(); c.rect(x0 - 50, ys - ry - 50, x1 - x0 + 100, yb - ys + ry + 60);
      c.moveTo(ax0 + 8 * s, ab); c.lineTo(ax0 + 8 * s, ay); c.ellipse((ax0 + ax1) / 2, ay, (ax1 - ax0) / 2 - 8 * s, ary - 8 * s, 0, Math.PI, 0, false); c.lineTo(ax1 - 8 * s, ab); c.closePath();
      c.restore();
      c.strokeStyle = mix('#C98A66', '#EBD3AE', 0.5 + 0.1 * (4 - i)); c.lineWidth = 14 * s;
      c.beginPath(); c.moveTo(ax0, ab); c.lineTo(ax0, ay); c.ellipse((ax0 + ax1) / 2, ay, (ax1 - ax0) / 2, ary, 0, Math.PI, 0); c.lineTo(ax1, ab); c.stroke();
      c.strokeStyle = 'rgba(184,116,88,0.6)'; c.setLineDash([7 * s, 7 * s]); c.lineWidth = 8 * s;
      c.beginPath(); c.ellipse((ax0 + ax1) / 2, ay, (ax1 - ax0) / 2, ary, 0, Math.PI, 0); c.stroke(); c.setLineDash([]);
      /* küçük asılı fener */
      kure(c, (ax0 + ax1) / 2, ay - ary * 0.35, 6 * s + 1, '#F2C070', 0.6);
    }
    /* sokağın ucunda gün ışığı */
    hale(c, vx, vy - 8, 140, '#FFF0CC', 0.85);
    c.fillStyle = '#FFF6DE'; kemerYol(c, vx - 20, vx + 20, vy - 14, 18, vy + 12); c.fill();
    /* hafif sis: derinlik */
    c.fillStyle = vg(c, ys - ry, yb, ['rgba(255,228,190,0.12)', 'rgba(255,228,190,0.05)', 'rgba(80,50,50,0.08)']); c.fillRect(x0, ys - ry, x1 - x0, yb - ys + ry);
    c.restore();
  }
  function ayak(c, px) {
    /* taş ayak: başlık, gövde, kaide */
    kutu(c, px - 28, 256, 56, 404, 4, '#DEC39C', { ust: 0.06 });
    c.strokeStyle = 'rgba(130,95,75,0.2)'; c.lineWidth = 2;
    for (var y = 300; y < 640; y += 44) { c.beginPath(); c.moveTo(px - 28, y); c.lineTo(px + 28, y); c.stroke(); }
    kutu(c, px - 36, 252, 72, 22, 5, '#E8D0A8', { icsiz: true });
    kutu(c, px - 34, 626, 68, 34, 4, '#CDAF88');
  }
  /* rulo halı, uçtan görünüş: sarmal desen ve kenar şeridi */
  function rulo(c, x, y, r, col, ikinci) {
    golge(c, x + 3, y + r * 0.9, r, r * 0.22, 0.22);
    var gr = c.createRadialGradient(x - r * 0.3, y - r * 0.35, r * 0.1, x, y, r);
    gr.addColorStop(0, lit(col, 0.3)); gr.addColorStop(0.7, col); gr.addColorStop(1, dk(col, 0.25));
    c.fillStyle = gr; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
    c.save(); c.beginPath(); c.arc(x, y, r, 0, TAU); c.clip();
    c.strokeStyle = rgba(ikinci, 0.75); c.lineWidth = r * 0.09; c.beginPath();
    var tur = 4.2, adim = 70;
    for (var i = 0; i <= adim; i++) { var u = i / adim, a = u * tur * TAU, rd = r * (0.14 + 0.8 * u); if (i === 0) c.moveTo(x + Math.cos(a) * rd, y + Math.sin(a) * rd); else c.lineTo(x + Math.cos(a) * rd, y + Math.sin(a) * rd); }
    c.stroke();
    c.restore();
    /* dış kat: kenar şeridi (püsküllü kenar gibi kesik çizgi) */
    c.strokeStyle = lit(col, 0.45); c.lineWidth = r * 0.1; c.setLineDash([r * 0.12, r * 0.1]);
    c.beginPath(); c.arc(x, y, r * 0.93, 0, TAU); c.stroke(); c.setLineDash([]);
    c.fillStyle = dk(col, 0.5); elips(c, x, y, r * 0.11, r * 0.11); c.fill();
    c.fillStyle = 'rgba(255,248,232,0.35)'; c.beginPath(); c.arc(x - r * 0.35, y - r * 0.4, r * 0.18, 0, TAU); c.fill();
  }
  /* asılı halı: kenarlık, orta göbek, püsküller */
  function asiliHali(c, x, y, w, h, zemin, kenar, gobek) {
    golge(c, x + w / 2 + 6, y + h + 4, w * 0.5, 6, 0.15);
    kutu(c, x, y, w, h, 3, zemin, { icsiz: true, isik: 0.12 });
    c.strokeStyle = kenar; c.lineWidth = w * 0.09; c.strokeRect(x + w * 0.08, y + w * 0.08, w * 0.84, h - w * 0.16);
    c.strokeStyle = rgba(lit(kenar, 0.5), 0.8); c.lineWidth = 2; c.setLineDash([5, 5]); c.strokeRect(x + w * 0.08, y + w * 0.08, w * 0.84, h - w * 0.16); c.setLineDash([]);
    var cx = x + w / 2, cy = y + h / 2;
    c.fillStyle = gobek; c.beginPath(); c.moveTo(cx, cy - h * 0.28); c.lineTo(cx + w * 0.28, cy); c.lineTo(cx, cy + h * 0.28); c.lineTo(cx - w * 0.28, cy); c.closePath(); c.fill();
    c.fillStyle = kenar; c.beginPath(); c.moveTo(cx, cy - h * 0.13); c.lineTo(cx + w * 0.13, cy); c.lineTo(cx, cy + h * 0.13); c.lineTo(cx - w * 0.13, cy); c.closePath(); c.fill();
    c.fillStyle = lit(zemin, 0.5); elips(c, cx, cy, 3, 3); c.fill();
    c.strokeStyle = '#EFE0C4'; c.lineWidth = 2;
    for (var i = 0; i <= w; i += 6) { c.beginPath(); c.moveTo(x + i, y + h); c.lineTo(x + i, y + h + 7); c.stroke(); }
    c.strokeStyle = '#8A6A50'; c.lineWidth = 4; c.beginPath(); c.moveTo(x - 6, y); c.lineTo(x + w + 6, y); c.stroke();
  }
  function lambaCiz(c, x, y, r, col) {
    var tepe = y - r * 1.08;
    /* küre */
    c.save(); elips(c, x, y, r * 0.96, r * 1.08);
    var gr = c.createRadialGradient(x - r * 0.15, y - r * 0.1, r * 0.08, x, y, r * 1.1);
    gr.addColorStop(0, '#FFF4D2'); gr.addColorStop(0.35, lit(col, 0.45)); gr.addColorStop(0.8, col); gr.addColorStop(1, dk(col, 0.25));
    c.fillStyle = gr; c.fill(); c.clip();
    /* mozaik camlar: küçük baklavalar */
    var P = [lit(col, 0.55), '#F6DDA4', dk(col, 0.12), mix(col, '#C9865E', 0.5), mix(col, '#8E9EB6', 0.4)], s = r * 0.27, n = 0;
    for (var j = -5; j <= 5; j++) for (var i = -5; i <= 5; i++) {
      var mx = x + i * s + (j % 2 ? s / 2 : 0), my = y + j * s * 0.8;
      c.fillStyle = rgba(P[(((n++ * 7 + j * 3) % P.length) + P.length) % P.length], 0.55);
      c.beginPath(); c.moveTo(mx, my - s * 0.38); c.lineTo(mx + s * 0.4, my); c.lineTo(mx, my + s * 0.38); c.lineTo(mx - s * 0.4, my); c.closePath(); c.fill();
    }
    c.fillStyle = 'rgba(255,248,220,0.35)'; elips(c, x - r * 0.1, y - r * 0.05, r * 0.42, r * 0.5); c.fill();
    c.fillStyle = hg(c, x - r, x + r, ['rgba(255,250,235,0.18)', 'rgba(255,250,235,0)', 'rgba(60,35,55,0.18)']); c.fillRect(x - r, y - r * 1.1, r * 2, r * 2.2);
    c.restore();
    /* pirinç halkalar, kapak, alt uç */
    c.strokeStyle = '#B48A4E'; c.lineWidth = Math.max(1.5, r * 0.09);
    c.beginPath(); c.ellipse(x, y - r * 0.55, r * 0.82, r * 0.12, 0, 0, Math.PI); c.stroke();
    c.beginPath(); c.ellipse(x, y + r * 0.55, r * 0.82, r * 0.12, 0, 0, Math.PI); c.stroke();
    c.fillStyle = hg(c, x - r * 0.4, x + r * 0.4, ['#E2BC7A', '#B48A4E', '#8C6438']);
    c.beginPath(); c.ellipse(x, tepe + r * 0.12, r * 0.42, r * 0.22, 0, Math.PI, 0); c.closePath(); c.fill();
    c.fillRect(x - r * 0.08, tepe - r * 0.3, r * 0.16, r * 0.3);
    c.beginPath(); c.moveTo(x - r * 0.3, y + r * 1.02); c.quadraticCurveTo(x, y + r * 1.25, x + r * 0.3, y + r * 1.02); c.closePath(); c.fill();
    c.fillRect(x - r * 0.06, y + r * 1.12, r * 0.12, r * 0.3);
    kure(c, x, y + r * 1.48, r * 0.14, '#D9AE66', 0.8);
  }
  function lambaKumesi(c) {
    var i, L;
    /* tonozdan halkaya, halkadan her lambaya inen zincirler */
    c.strokeStyle = '#7A5A44'; c.lineWidth = 3;
    c.beginPath(); c.moveTo(HALKA.x, Y0); c.lineTo(HALKA.x, HALKA.y); c.stroke();
    c.setLineDash([5, 3]); c.lineWidth = 2.2; c.strokeStyle = '#8E6A4C';
    for (i = 0; i < LAMBALAR.length; i++) { L = LAMBALAR[i]; c.beginPath(); c.moveTo(HALKA.x, HALKA.y + 8); c.lineTo(L[0], L[1] - L[2] * 1.4); c.stroke(); }
    c.setLineDash([]);
    c.strokeStyle = '#C49A5A'; c.lineWidth = 4; c.beginPath(); c.arc(HALKA.x, HALKA.y, 9, 0, TAU); c.stroke();
    var sira = LAMBALAR.slice().sort(function (a, b) { return a[2] - b[2]; });
    for (i = 0; i < sira.length; i++) { L = sira[i]; hale(c, L[0], L[1], L[2] * 2.6, '#FFD9A0', 0.32); }
    for (i = 0; i < sira.length; i++) { L = sira[i]; lambaCiz(c, L[0], L[1], L[2], L[3]); }
  }
  /* açık ağızlı baharat çuvalı, tepesinde yığın */
  function baharatCuval(c, x, yAlt, w, h, toz, kepce) {
    var y = yAlt - h;
    golge(c, x + 5, yAlt - 2, w * 0.62, 8, 0.26);
    c.beginPath();
    c.moveTo(x - w * 0.46, y + 8); c.quadraticCurveTo(x - w * 0.56, y + h * 0.6, x - w * 0.48, yAlt - 4); c.quadraticCurveTo(x, yAlt + 4, x + w * 0.48, yAlt - 4);
    c.quadraticCurveTo(x + w * 0.56, y + h * 0.6, x + w * 0.46, y + 8); c.closePath();
    c.fillStyle = hg(c, x - w / 2, x + w / 2, ['#EAD7B4', '#D9C29C', '#B79C78']); c.fill();
    c.save(); c.clip(); c.strokeStyle = 'rgba(150,115,80,0.16)'; c.lineWidth = 1.5;
    for (var i = -4; i < 10; i++) { c.beginPath(); c.moveTo(x - w, y + i * 9); c.lineTo(x + w, y + i * 9 + 3); c.stroke(); }
    c.restore();
    /* kıvrılmış ağız */
    c.fillStyle = '#E3CEA8'; elips(c, x, y + 8, w * 0.5, 11); c.fill();
    c.strokeStyle = 'rgba(140,105,75,0.35)'; c.lineWidth = 2; c.beginPath(); c.ellipse(x, y + 8, w * 0.5, 11, 0, 0, Math.PI); c.stroke();
    /* yığın */
    c.beginPath(); c.moveTo(x - w * 0.43, y + 8); c.quadraticCurveTo(x - w * 0.2, y - h * 0.32, x, y - h * 0.36); c.quadraticCurveTo(x + w * 0.2, y - h * 0.32, x + w * 0.43, y + 8);
    c.ellipse(x, y + 8, w * 0.43, 8, 0, 0, Math.PI); c.closePath();
    var gr = c.createRadialGradient(x - w * 0.14, y - h * 0.22, 2, x, y, w * 0.55);
    gr.addColorStop(0, lit(toz, 0.3)); gr.addColorStop(0.6, toz); gr.addColorStop(1, dk(toz, 0.22)); c.fillStyle = gr; c.fill();
    var R = rastgele(Math.round(x * 3 + yAlt));
    c.fillStyle = rgba(lit(toz, 0.45), 0.7);
    for (i = 0; i < 14; i++) { elips(c, x + (R() - 0.5) * w * 0.6, y - h * 0.2 + R() * h * 0.3, 1.8, 1.2); c.fill(); }
    if (kepce) {
      c.save(); c.translate(x + w * 0.14, y - h * 0.18); c.rotate(-0.7);
      c.fillStyle = '#B98A5C'; rr(c, -3, -46, 6, 40, 3); c.fill();
      c.fillStyle = hg(c, -12, 12, ['#D6A874', '#B98A5C']); c.beginPath(); c.ellipse(0, -2, 12, 9, 0, 0, TAU); c.fill();
      c.restore();
    }
  }
  function kavanoz(c, x, yAlt, w, h, ic) {
    c.save();
    rr(c, x - w / 2, yAlt - h, w, h, w * 0.25); c.fillStyle = 'rgba(250,244,232,0.45)'; c.fill();
    rr(c, x - w / 2 + 2, yAlt - h * 0.72, w - 4, h * 0.72 - 2, w * 0.2); c.fillStyle = ic; c.fill();
    kutu(c, x - w / 2 - 1, yAlt - h - 5, w + 2, 8, 3, '#B48A5E', { icsiz: true });
    c.fillStyle = 'rgba(255,255,250,0.5)'; c.fillRect(x - w / 2 + 3, yAlt - h + 4, 3, h - 10);
    c.restore();
  }
  /* bakır eşyalar */
  function bakirRenk(c, x0, x1, koyu) { return hg(c, x0, x1, [lit(BAKIR, 0.38), BAKIR, dk(BAKIR, koyu || 0.32)]); }
  function tepsi(c, x, y, r) {
    golge(c, x + 6, y + 6, r, r, 0.2);
    var gr = c.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.05, x, y, r);
    gr.addColorStop(0, '#F6C495'); gr.addColorStop(0.5, BAKIR); gr.addColorStop(1, dk(BAKIR, 0.3));
    c.fillStyle = gr; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
    c.strokeStyle = 'rgba(120,60,40,0.35)'; c.lineWidth = 2;
    c.beginPath(); c.arc(x, y, r * 0.86, 0, TAU); c.stroke(); c.beginPath(); c.arc(x, y, r * 0.45, 0, TAU); c.stroke();
    /* dövme izleri ve çiçek oyması */
    var R = rastgele(Math.round(x + y * 3));
    c.fillStyle = 'rgba(255,226,190,0.35)';
    for (var i = 0; i < 26; i++) { var a = R() * TAU, d = r * (0.5 + R() * 0.32); elips(c, x + Math.cos(a) * d, y + Math.sin(a) * d, 2.4, 1.6); c.fill(); }
    c.strokeStyle = 'rgba(120,60,40,0.3)';
    for (i = 0; i < 8; i++) { var b = i / 8 * TAU; c.beginPath(); c.ellipse(x + Math.cos(b) * r * 0.22, y + Math.sin(b) * r * 0.22, r * 0.13, r * 0.06, b, 0, TAU); c.stroke(); }
    c.fillStyle = 'rgba(255,248,232,0.55)'; c.beginPath(); c.ellipse(x - r * 0.38, y - r * 0.42, r * 0.2, r * 0.08, -0.7, 0, TAU); c.fill();
    c.fillStyle = '#6A4A3C'; elips(c, x, y - r - 6, 4, 4); c.fill();
  }
  function tencere(c, x, yAlt, w, h, kapakli) {
    golge(c, x + 4, yAlt, w * 0.55, 6, 0.22);
    c.beginPath(); c.moveTo(x - w / 2, yAlt - h); c.lineTo(x + w / 2, yAlt - h); c.quadraticCurveTo(x + w * 0.54, yAlt - 4, x + w * 0.4, yAlt);
    c.lineTo(x - w * 0.4, yAlt); c.quadraticCurveTo(x - w * 0.54, yAlt - 4, x - w / 2, yAlt - h); c.closePath();
    c.fillStyle = bakirRenk(c, x - w / 2, x + w / 2); c.fill();
    c.strokeStyle = 'rgba(255,224,190,0.45)'; c.lineWidth = 2; c.beginPath(); c.moveTo(x - w * 0.36, yAlt - h + 6); c.lineTo(x - w * 0.36, yAlt - 6); c.stroke();
    c.fillStyle = '#A86440'; elips(c, x, yAlt - h, w / 2, w * 0.1); c.fill();
    /* kulplar */
    c.strokeStyle = '#9A5A3A'; c.lineWidth = 4;
    c.beginPath(); c.arc(x - w / 2 - 4, yAlt - h + 10, 6, Math.PI * 0.5, Math.PI * 1.5); c.stroke();
    c.beginPath(); c.arc(x + w / 2 + 4, yAlt - h + 10, 6, -Math.PI * 0.5, Math.PI * 0.5); c.stroke();
    if (kapakli) {
      c.fillStyle = bakirRenk(c, x - w / 2, x + w / 2, 0.2); c.beginPath(); c.ellipse(x, yAlt - h, w * 0.5, w * 0.22, 0, Math.PI, 0); c.closePath(); c.fill();
      kure(c, x, yAlt - h - w * 0.24, 4.5, '#D99A68', 0.8);
    }
  }
  function cezve(c, x, y, s) {
    c.save(); c.translate(x, y); c.scale(s, s);
    c.beginPath(); c.moveTo(-11, -22); c.lineTo(11, -22); c.lineTo(14, 0); c.quadraticCurveTo(0, 4, -14, 0); c.closePath();
    c.fillStyle = bakirRenk(c, -14, 14); c.fill();
    c.fillStyle = '#A86440'; elips(c, 0, -22, 12, 3); c.fill();
    c.fillStyle = '#9A5A3A'; c.beginPath(); c.moveTo(11, -18); c.lineTo(40, -30); c.lineTo(42, -26); c.lineTo(13, -13); c.closePath(); c.fill();
    c.fillStyle = 'rgba(255,224,190,0.5)'; c.fillRect(-8, -19, 3, 16);
    c.restore();
  }
  function ibrik(c, x, yAlt, s) {
    c.save(); c.translate(x, yAlt); c.scale(s, s);
    golge(c, 4, 0, 26, 5, 0.22);
    c.beginPath(); c.moveTo(-8, -70); c.lineTo(8, -70); c.quadraticCurveTo(6, -52, 18, -38); c.quadraticCurveTo(30, -18, 16, 0); c.lineTo(-16, 0); c.quadraticCurveTo(-30, -18, -18, -38); c.quadraticCurveTo(-6, -52, -8, -70); c.closePath();
    c.fillStyle = bakirRenk(c, -26, 26); c.fill();
    c.strokeStyle = '#9A5A3A'; c.lineWidth = 4; c.beginPath(); c.moveTo(18, -36); c.quadraticCurveTo(38, -40, 42, -64); c.stroke();
    c.beginPath(); c.moveTo(-18, -54); c.quadraticCurveTo(-36, -44, -20, -22); c.stroke();
    c.fillStyle = bakirRenk(c, -10, 10, 0.2); c.beginPath(); c.ellipse(0, -70, 10, 6, 0, Math.PI, 0); c.closePath(); c.fill();
    kure(c, 0, -78, 3.5, '#D99A68', 0.8);
    c.fillStyle = 'rgba(255,230,200,0.5)'; c.beginPath(); c.ellipse(-10, -24, 4, 12, 0.2, 0, TAU); c.fill();
    c.restore();
  }
  /* yere dökülmüş baharat (iz yeri) */
  function dokuntuCiz(c, x, y) {
    var R = rastgele(77), i;
    golge(c, x + 4, y + 6, 80, 18, 0.14);
    /* yumuşak, toz gibi dağılmış yığınlar: üst üste yuvarlak lekeler */
    var L = [[-34, 2, 34, 11, '#C98E48'], [6, 0, 46, 13, '#D39A4E'], [40, 3, 30, 9, '#B4643E'], [-8, -2, 30, 8, '#DCA858'], [26, 1, 20, 6, '#BF6E44']];
    for (i = 0; i < L.length; i++) {
      var l = L[i], gr = c.createRadialGradient(x + l[0], y + l[1], 1, x + l[0], y + l[1], l[2]);
      gr.addColorStop(0, l[4]); gr.addColorStop(0.7, rgba(l[4], 0.9)); gr.addColorStop(1, rgba(l[4], 0));
      c.save(); c.translate(x + l[0], y + l[1]); c.scale(1, l[3] / l[2]); c.translate(-(x + l[0]), -(y + l[1]));
      c.fillStyle = gr; c.beginPath(); c.arc(x + l[0], y + l[1], l[2], 0, TAU); c.fill(); c.restore();
    }
    /* küçük tepecik */
    c.fillStyle = '#D29A4C'; c.beginPath(); c.moveTo(x - 26, y + 3); c.quadraticCurveTo(x - 6, y - 18, x + 14, y + 3); c.quadraticCurveTo(x - 6, y + 7, x - 26, y + 3); c.fill();
    c.fillStyle = 'rgba(255,240,210,0.45)'; c.beginPath(); c.moveTo(x - 20, y); c.quadraticCurveTo(x - 10, y - 12, x - 3, y - 3); c.quadraticCurveTo(x - 10, y + 1, x - 20, y); c.fill();
    /* serpintiler */
    for (i = 0; i < 40; i++) { var a2 = R() * TAU, d2 = 0.9 + R() * 0.6; c.fillStyle = R() < 0.5 ? '#C98E48' : '#B4643E'; elips(c, x + Math.cos(a2) * 64 * d2, y + Math.sin(a2) * 16 * d2, 1.5 + R() * 2.5, 1 + R()); c.fill(); }
    /* devrilmiş tahta kepçe */
    c.save(); c.translate(x + 66, y - 2); c.rotate(0.18);
    golge(c, 4, 8, 30, 5, 0.2);
    c.fillStyle = hg(c, -14, 14, ['#E0B47E', '#C2915E', '#9E7046']); c.beginPath(); c.ellipse(0, 0, 15, 10, 0, 0, TAU); c.fill();
    c.fillStyle = '#7A5238'; elips(c, -3, -1, 9, 5.5); c.fill();
    c.fillStyle = '#D29A4C'; elips(c, -5, 0, 6, 3); c.fill();
    c.fillStyle = '#B98A5C'; rr(c, 12, -3, 36, 6, 3); c.fill();
    c.restore();
  }

  var CARSI = {
    nokta: { hali: { x: 442, y: 520 }, lamba: { x: 606, y: 342 }, dokuntu: { x: 862, y: 700 }, baharat: { x: 1118, y: 556 }, bakir: { x: 1372, y: 450 } },
    izYeri: 'dokuntu',
    kenar: '#5E4450',
    ic: true, /* kapalı çarşı: genel gece/yağmur örtüsü tavana yıldız, ay, yağmur çizmez */
    bulut: [],
    arka: function (c) {
      /* kapalı mekân: arka plan ön katmanın altında kalır; yine de bütün alan sıcak bir tonla boyanır */
      c.fillStyle = vg(c, Y0, Y1, ['#8E6A5E', '#C9A27E', '#D8BC98', '#C4A383']); c.fillRect(0, Y0, W, Y1 - Y0);
    },
    on: function (c) {
      var R = rastgele(13), i;
      /* arka duvar */
      c.fillStyle = vg(c, 250, 660, ['#E6CBA2', '#EBD3AE', '#E2C69E']); c.fillRect(0, 250, W, 412);
      for (i = 0; i < 90; i++) { c.fillStyle = 'rgba(190,150,110,' + (0.04 + R() * 0.05) + ')'; elips(c, R() * W, 270 + R() * 380, 6 + R() * 16, 3 + R() * 6); c.fill(); }
      tonoz(c);
      /* ---- A bölmesi (Feza'nın arkası): kapalı ahşap kepenkli küçük dükkân ---- */
      kutu(c, 14, 330, 196, 330, 90, '#E8D3AE', { icsiz: true });
      c.save(); kemerYol(c, 28, 196, 410, 70, 660); c.clip();
      c.fillStyle = vg(c, 340, 660, ['#9C8A86', '#8C7C7C']); c.fillRect(28, 330, 168, 330);
      for (i = 0; i < 4; i++) { kutu(c, 34 + i * 40, 420, 36, 230, 4, i % 2 ? '#A6B0A4' : '#9FA99C', { icsiz: true, isik: 0.14 }); }
      c.fillStyle = 'rgba(70,50,60,0.14)'; for (var yy = 440; yy < 650; yy += 22) c.fillRect(30, yy, 166, 3);
      c.fillStyle = vg(c, 340, 420, ['#EED8AE', '#DDBF94']); c.fillRect(28, 330, 168, 90);
      c.strokeStyle = 'rgba(150,100,70,0.45)'; c.lineWidth = 3;
      for (i = 0; i < 7; i++) { c.beginPath(); c.moveTo(112, 418); c.lineTo(112 + Math.cos(Math.PI + i * Math.PI / 6) * 80, 418 + Math.sin(Math.PI + i * Math.PI / 6) * 66); c.stroke(); }
      c.restore();
      kutu(c, 20, 410, 184, 12, 4, '#C9A57E', { icsiz: true });
      ablak(c, 112, 410, 84, 70, 16, 11, '#EAD3AE', '#BE7C5E');
      /* ---- B bölmesi: halıcı ---- */
      var bx0 = 292, bx1 = 632;
      ablak(c, (bx0 + bx1) / 2, 408, (bx1 - bx0) / 2, 112, 20, 15, '#EAD3AE', '#BE7C5E');
      c.save(); kemerYol(c, bx0, bx1, 408, 112, 662); c.clip();
      c.fillStyle = vg(c, 296, 662, ['#8E5E4C', '#A06E56', '#B07E62']); c.fillRect(bx0, 296, bx1 - bx0, 366);
      asiliHali(c, 318, 330, 92, 150, '#B4675C', '#E2C08C', '#6F7698');
      asiliHali(c, 420, 312, 104, 170, '#6F7698', '#D9B48A', '#B8796A');
      asiliHali(c, 536, 330, 88, 150, '#C99A5A', '#8A5E6A', '#F0DDB8');
      /* içerideki sıcak ışık */
      hale(c, 462, 360, 200, '#FFD9A0', 0.22);
      c.restore();
      /* önde, ahşap sedir üstünde uçtan görünen halı ruloları (nokta: hali) */
      golge(c, 462, 662, 170, 12, 0.28);
      kontur(c, 330, 410, 270, 260, function (c) {
        kutu(c, 352, 604, 220, 56, 6, '#A87A56');
        c.strokeStyle = 'rgba(90,60,40,0.3)'; c.lineWidth = 2; c.strokeRect(364, 614, 196, 36);
        kure(c, 380, 632, 5, '#D2A86A', 0.7); kure(c, 544, 632, 5, '#D2A86A', 0.7);
        var RN = [['#B4675C', '#F0D9B0'], ['#6F7698', '#E9D2A6'], ['#C99A5A', '#8A5E6A'], ['#8E9A70', '#F2E0BE'], ['#A86F86', '#F2DDB4'], ['#D8B48E', '#9A5E52']];
        rulo(c, 400, 574, 31, RN[0][0], RN[0][1]); rulo(c, 462, 574, 31, RN[1][0], RN[1][1]); rulo(c, 524, 574, 31, RN[2][0], RN[2][1]);
        rulo(c, 431, 521, 30, RN[3][0], RN[3][1]); rulo(c, 493, 521, 30, RN[4][0], RN[4][1]);
        rulo(c, 462, 469, 29, RN[5][0], RN[5][1]);
      });
      /* kapı yanında dik duran iki rulo */
      for (i = 0; i < 2; i++) {
        var ux = 304 + i * 22;
        kutu(c, ux, 430 + i * 20, 22, 230 - i * 20, 10, i ? '#9A7A9A' : '#B88A62', { icsiz: true, isik: 0.25, koyu: 0.25 });
        c.fillStyle = rgba(i ? '#E8D4B0' : '#6F7698', 0.6); c.fillRect(ux, 470 + i * 20, 22, 8); c.fillRect(ux, 600, 22, 8);
        c.fillStyle = dk(i ? '#9A7A9A' : '#B88A62', 0.2); elips(c, ux + 11, 432 + i * 20, 11, 4); c.fill();
      }
      /* ---- orta: uzaklara giden çarşı sokağı ---- */
      uzakSokak(c, 717, 943, 400, 116, 662);
      ablak(c, 830, 400, 113, 116, 24, 15, '#EFDCB8', '#B87458');
      kutu(c, 717 - 12, 396, 14, 266, 3, '#DCC09A', { icsiz: true });
      kutu(c, 943 - 2, 396, 14, 266, 3, '#D2B48E', { icsiz: true });
      /* ---- taş ayaklar ---- */
      [250, 675, 985, 1255].forEach(function (px) { ayak(c, px); });
      /* ayaklardaki küçük pirinç aplikler */
      [[250, 440], [1255, 430]].forEach(function (p) {
        c.strokeStyle = '#8E6A4C'; c.lineWidth = 3; c.beginPath(); c.moveTo(p[0], p[1] + 30); c.quadraticCurveTo(p[0] + 16, p[1] + 30, p[0] + 16, p[1] + 12); c.stroke();
        hale(c, p[0] + 16, p[1], 46, '#FFDDA0', 0.45);
        kutu(c, p[0] + 8, p[1] - 12, 16, 22, 5, '#F4D394', { icsiz: true }); kutu(c, p[0] + 6, p[1] - 16, 20, 6, 3, '#9A7046', { icsiz: true });
      });
      /* ---- D bölmesi: baharatçı ---- */
      var dx0 = 1013, dx1 = 1227;
      ablak(c, (dx0 + dx1) / 2, 410, (dx1 - dx0) / 2, 90, 18, 11, '#EAD3AE', '#BE7C5E');
      c.save(); kemerYol(c, dx0, dx1, 410, 90, 662); c.clip();
      c.fillStyle = vg(c, 320, 662, ['#946450', '#A87458', '#B68462']); c.fillRect(dx0, 320, dx1 - dx0, 342);
      hale(c, 1120, 380, 170, '#FFD9A0', 0.24);
      var KV = ['#B4643E', '#D9A441', '#8A4A5A', '#8E9E6A', '#9C6A44', '#E0C08A', '#7C5A4A'];
      for (var raf = 0; raf < 3; raf++) {
        var ry = 404 + raf * 58;
        kutu(c, dx0, ry, dx1 - dx0, 8, 2, '#B8835A', { icsiz: true });
        c.fillStyle = 'rgba(90,50,40,0.2)'; c.fillRect(dx0, ry + 8, dx1 - dx0, 7);
        for (var k = 0; k < 6; k++) kavanoz(c, dx0 + 24 + k * 34, ry, 24, 34 - (k % 2) * 4, KV[(k + raf * 2) % KV.length]);
      }
      /* asılı kuru biber ve kekik demetleri */
      c.strokeStyle = '#8E6A4C'; c.lineWidth = 2;
      [[1040, 0], [1200, 1]].forEach(function (d) {
        c.beginPath(); c.moveTo(d[0], 330); c.lineTo(d[0], 392); c.stroke();
        for (var j = 0; j < 6; j++) {
          if (d[1]) { c.fillStyle = j % 2 ? '#94A070' : '#7E8E62'; elips(c, d[0] + (j % 2 ? 5 : -5), 340 + j * 9, 7, 5); c.fill(); }
          else { c.fillStyle = j % 2 ? '#A6503C' : '#B8664A'; c.beginPath(); c.ellipse(d[0] + (j % 2 ? 5 : -5), 340 + j * 9, 3.5, 8, j % 2 ? 0.4 : -0.4, 0, TAU); c.fill(); }
        }
      });
      c.restore();
      /* çuvallar (nokta: baharat): arkada basamak üstünde üç, önde üç */
      golge(c, 1120, 664, 150, 12, 0.3);
      kontur(c, 980, 420, 290, 260, function (c) {
        kutu(c, 1014, 596, 214, 66, 5, '#A87A56');
        c.strokeStyle = 'rgba(90,60,40,0.28)'; c.lineWidth = 2; for (i = 0; i < 3; i++) { c.beginPath(); c.moveTo(1014, 614 + i * 16); c.lineTo(1228, 614 + i * 16); c.stroke(); }
        baharatCuval(c, 1052, 600, 70, 70, '#D9A441', false);
        baharatCuval(c, 1124, 600, 72, 76, '#8A4A5A', true);
        baharatCuval(c, 1194, 600, 68, 68, '#8E9E6A', false);
        baharatCuval(c, 1018, 664, 66, 60, '#B4643E', false);
        baharatCuval(c, 1088, 666, 70, 62, '#E0BE7A', false);
        baharatCuval(c, 1160, 664, 68, 60, '#9C6A44', false);
        baharatCuval(c, 1230, 664, 64, 58, '#C98450', false);
      });
      /* ---- E bölmesi: bakırcı ---- */
      var ex0 = 1283;
      kutu(c, ex0 - 2, 300, 340, 362, 4, '#9C7058', { icsiz: true, isik: 0.08 });
      c.fillStyle = vg(c, 300, 662, ['#8A604E', '#A27660', '#B28468']); c.fillRect(ex0 + 12, 318, 320, 344);
      c.strokeStyle = 'rgba(70,40,40,0.18)'; c.lineWidth = 2;
      for (i = 0; i < 9; i++) { c.beginPath(); c.moveTo(ex0 + 12 + i * 38, 318); c.lineTo(ex0 + 12 + i * 38, 662); c.stroke(); }
      kutu(c, ex0 - 10, 292, 352, 20, 6, '#B47E60', { icsiz: true });
      hale(c, 1420, 420, 210, '#FFD9A0', 0.2);
      /* duvarda asılı bakırlar (nokta: bakir) */
      kontur(c, 1290, 330, 310, 250, function (c) {
        tepsi(c, 1340, 418, 44);
        tencere(c, 1418, 470, 62, 46, false);
        tepsi(c, 1498, 400, 34);
        cezve(c, 1306, 506, 1); cezve(c, 1352, 524, 0.9);
        tencere(c, 1408, 540, 46, 34, true);
        ibrik(c, 1500, 560, 0.9);
        c.fillStyle = '#6A4A3C'; [[1418, 418], [1306, 478], [1352, 498], [1408, 500]].forEach(function (p) { elips(c, p[0], p[1], 3.5, 3.5); c.fill(); });
      });
      /* önde alçak tezgâh, üstünde iç içe kazanlar; yerde büyük kazan */
      golge(c, 1440, 664, 180, 12, 0.3);
      kutu(c, 1300, 600, 230, 62, 5, '#9E7254');
      tencere(c, 1340, 600, 58, 40, true); tencere(c, 1402, 600, 50, 30, false); tencere(c, 1402, 570, 40, 24, true); tencere(c, 1470, 600, 56, 44, false);
      tencere(c, 1562, 664, 70, 66, false);
      /* ---- zemin: büyük taş döşeme ---- */
      dosem(c, 724, Y1, '#CFB08C', '#B39276', 17, 1.25);
      /* dükkân eşikleri: açık renkli uzun taş şerit */
      c.fillStyle = vg(c, 660, 724, ['#E6D0AE', '#D8BE9A']); c.fillRect(0, 660, W, 64);
      c.strokeStyle = 'rgba(120,85,70,0.22)'; c.lineWidth = 2;
      for (i = 0; i < 14; i++) { c.beginPath(); c.moveTo(40 + i * 118, 662); c.lineTo(28 + i * 118, 722); c.stroke(); }
      c.fillStyle = vg(c, 722, 736, ['rgba(255,244,224,0.5)', 'rgba(110,70,60,0.22)']); c.fillRect(0, 720, W, 14);
      c.fillStyle = vg(c, 660, 700, ['rgba(78,48,62,0.24)', 'rgba(78,48,62,0)']); c.fillRect(0, 660, W, 40);
      /* lambaların ve sokağın zemine düşen ışığı */
      c.save(); c.translate(0, 700); c.scale(1, 0.28);
      hale(c, 610, 0, 300, '#FFD7A0', 0.3); hale(c, 830, 40, 260, '#FFF0CC', 0.35); hale(c, 1120, 0, 240, '#FFD7A0', 0.18); hale(c, 1420, 0, 240, '#FFD7A0', 0.18);
      c.restore();
      /* baharatçıdan dökülen ince iz ve dökülmüş yığın (iz yeri) */
      for (i = 0; i < 16; i++) { var tx = 1000 - i * 6.5 + R() * 6, ty = 668 + i * 1.8 + R() * 6; c.fillStyle = i % 2 ? '#C98E48' : '#B4643E'; elips(c, tx, ty, 2 + R() * 2, 1.2); c.fill(); }
      dokuntuCiz(c, 862, 702);
      /* tepe pencerelerinden süzülen ışık hüzmeleri */
      for (i = 0; i < ISIKLIK.length; i++) {
        var ox = ISIKLIK[i][0], oy = ISIKLIK[i][1];
        c.save(); c.globalCompositeOperation = 'lighter';
        c.beginPath(); c.moveTo(ox - 36, oy + 10); c.lineTo(ox + 30, oy + 10); c.lineTo(ox + 270, 720); c.lineTo(ox + 110, 720); c.closePath();
        c.fillStyle = vg(c, oy, 720, ['rgba(255,226,170,0.16)', 'rgba(255,226,170,0.07)', 'rgba(255,226,170,0)']); c.fill();
        c.restore();
      }
      /* lambalar en önde */
      lambaKumesi(c);
      kontur(c, 500, 240, 200, 210, function (c) { for (var j = 0; j < LAMBALAR.length; j++) lambaCiz(c, LAMBALAR[j][0], LAMBALAR[j][1], LAMBALAR[j][2], LAMBALAR[j][3]); }, true);
      /* mekân ışığı: tavan tarafı loş, alt köşeler hafif koyu */
      c.save(); c.globalCompositeOperation = 'source-atop';
      c.fillStyle = vg(c, Y0, 300, ['rgba(70,40,55,0.22)', 'rgba(70,40,55,0)']); c.fillRect(0, Y0, W, 430);
      c.fillStyle = vg(c, 880, Y1, ['rgba(90,52,50,0)', 'rgba(90,52,50,0.16)']); c.fillRect(0, 880, W, Y1 - 880);
      c.restore();
    },
    canli: function (c, t) {
      /* lambaların yumuşak nefesi */
      var n = 0.5 + 0.5 * Math.sin(t * 0.6);
      for (var i = 0; i < LAMBALAR.length; i++) {
        var L = LAMBALAR[i], m = 0.5 + 0.5 * Math.sin(t * 0.5 + i * 1.3);
        hale(c, L[0], L[1], L[2] * 1.7, '#FFE6B4', 0.1 + 0.08 * m);
      }
      hale(c, 830, 470, 120, '#FFF0CC', 0.08 + 0.05 * n);
      /* ışık hüzmelerinde ağır ağır süzülen toz */
      c.fillStyle = 'rgba(255,244,220,0.7)';
      for (i = 0; i < 10; i++) {
        var o = ISIKLIK[i % 2], k = (t * 0.02 + i * 0.137) % 1;
        var y = o[1] + 60 + k * 600, x = o[0] + (y - o[1]) * 0.27 + Math.sin(t * 0.4 + i * 2.1) * 30 + (i % 3) * 18 - 10;
        c.globalAlpha = Math.sin(k * Math.PI) * 0.8; c.beginPath(); c.arc(x, y, 1.8 + (i % 3) * 0.6, 0, TAU); c.fill();
      }
      c.globalAlpha = 1;
    },
    gece: function (c, t, k) {
      if (!(k > 0)) return;
      var n = 0.5 + 0.5 * Math.sin(t * 0.6);
      c.save(); c.globalCompositeOperation = 'lighter';
      hale(c, 606, 350, 260, '#FFC98A', 0.32 * k);
      for (var i = 0; i < LAMBALAR.length; i++) { var L = LAMBALAR[i]; hale(c, L[0], L[1], L[2] * 2.2, '#FFD9A0', (0.28 + 0.06 * n) * k); }
      hale(c, 266, 440, 70, '#FFD9A0', 0.35 * k); hale(c, 1271, 430, 70, '#FFD9A0', 0.35 * k);
      hale(c, 462, 400, 170, '#FFC98A', 0.14 * k); hale(c, 1120, 420, 150, '#FFC98A', 0.14 * k); hale(c, 1420, 440, 170, '#FFC98A', 0.12 * k);
      c.restore();
    }
  };

  /* ======================================================================== AVLU */
  function gok(c) {
    c.fillStyle = vg(c, Y0, 760, ['#DCC0C6', '#E8C9C2', '#F3D2BA', '#F9DDB6', '#FCE6C2']); c.fillRect(0, Y0, W, Y1 - Y0);
    var gr = c.createRadialGradient(GUNES.x, GUNES.y, 0, GUNES.x, GUNES.y, 760);
    gr.addColorStop(0, 'rgba(255,240,200,0.95)'); gr.addColorStop(0.12, 'rgba(255,226,178,0.55)'); gr.addColorStop(0.45, 'rgba(250,210,170,0.18)'); gr.addColorStop(1, 'rgba(250,210,170,0)');
    c.fillStyle = gr; c.fillRect(0, Y0, W, Y1 - Y0);
    var R = rastgele(9);
    for (var i = 0; i < 8; i++) {
      var y = -90 + R() * 290, x = R() * W, w = 160 + R() * 260;
      c.fillStyle = 'rgba(255,240,228,' + (0.16 + R() * 0.16) + ')'; elips(c, x, y, w, 5 + R() * 5); c.fill();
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
  function kursunKubbe(c, x, y, r) {
    c.beginPath(); c.ellipse(x, y, r, r * 0.8, 0, Math.PI, 0); c.closePath();
    c.fillStyle = hg(c, x - r, x + r, ['#C9C0D0', '#A89DB6', '#857A98']); c.fill();
    c.strokeStyle = 'rgba(80,70,100,0.25)'; c.lineWidth = 1.5;
    for (var i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(x + i * r * 0.36, y); c.quadraticCurveTo(x + i * r * 0.3, y - r * 0.6, x, y - r * 0.8); c.stroke(); }
    c.fillStyle = 'rgba(255,248,236,0.35)'; c.beginPath(); c.ellipse(x - r * 0.4, y - r * 0.45, r * 0.18, r * 0.3, -0.5, 0, TAU); c.fill();
    kutu(c, x - r - 3, y - 3, 2 * r + 6, 8, 3, '#E3CDAA', { icsiz: true });
    c.fillStyle = '#B69A6A'; c.fillRect(x - 1.5, y - r * 0.8 - 14, 3, 14); kure(c, x, y - r * 0.8 - 16, 3.5, '#D9B26A', 0.7);
  }
  function sardunya(c, x, y, s, renk, seed) {
    var R = rastgele(seed), i;
    for (i = 0; i < 7; i++) yaprakKume(c, x + (R() - 0.5) * 40 * s, y - 10 * s - R() * 18 * s, (9 + R() * 5) * s, i % 2 ? '#7E9A6E' : '#93AE80', R() * 6);
    for (i = 0; i < 4; i++) {
      var fx = x + (R() - 0.5) * 38 * s, fy = y - 26 * s - R() * 16 * s;
      for (var j = 0; j < 6; j++) { var a = j / 6 * TAU + R(); kure(c, fx + Math.cos(a) * 5 * s, fy + Math.sin(a) * 4 * s, 4.2 * s, j % 3 ? renk : lit(renk, 0.3), 0.6); }
    }
  }
  function saksi(c, x, y, s, renk, seed) {
    golge(c, x + 6 * s, y + 2, 26 * s, 6 * s, 0.22);
    sardunya(c, x, y - 26 * s, s, renk, seed);
    c.beginPath(); c.moveTo(x - 18 * s, y - 28 * s); c.lineTo(x + 18 * s, y - 28 * s); c.lineTo(x + 13 * s, y); c.lineTo(x - 13 * s, y); c.closePath();
    c.fillStyle = hg(c, x - 18 * s, x + 18 * s, ['#D9987A', '#C27A5E', '#9F5F4A']); c.fill();
    kutu(c, x - 20 * s, y - 32 * s, 40 * s, 7 * s, 3 * s, '#CF8C6E', { icsiz: true });
  }
  function revakKemeri(c, x0, x1, ys, ry, yb, ic, renk) {
    c.save(); kemerYol(c, x0, x1, ys, ry, yb); c.clip();
    c.fillStyle = vg(c, ys - ry, yb, ic); c.fillRect(x0, ys - ry, x1 - x0, yb - ys + ry);
    c.fillStyle = vg(c, ys - ry, ys + 30, ['rgba(60,35,50,0.3)', 'rgba(60,35,50,0)']); c.fillRect(x0, ys - ry, x1 - x0, ry + 30);
    c.restore();
    ablak(c, (x0 + x1) / 2, ys, (x1 - x0) / 2, ry, 12, 9, '#EFDDBC', renk || '#C58468');
  }
  /* han kapısı (nokta: kemer): taş çerçeve, ablak kemer, çivili ahşap kanatlar, üstte fener */
  function hanKapisi(c, cx) {
    var x0 = cx - 96, x1 = cx + 96;
    kutu(c, x0 - 34, 268, 260, 394, 4, '#E9D4AE', { ust: 0.1 });
    c.fillStyle = 'rgba(70,40,55,0.18)'; c.fillRect(x0 - 34, 268, 260, 10);
    kutu(c, x0 - 42, 258, 276, 18, 5, '#D9BC94', { icsiz: true });
    /* çerçeve içi süs şeridi */
    c.strokeStyle = 'rgba(176,118,90,0.5)'; c.lineWidth = 4; c.strokeRect(x0 - 20, 290, 232, 372);
    c.strokeStyle = 'rgba(120,130,150,0.35)'; c.lineWidth = 2; c.setLineDash([6, 6]); c.strokeRect(x0 - 12, 298, 216, 364); c.setLineDash([]);
    /* kapı açıklığı */
    var ys = 450, ry = 118;
    c.save(); kemerYol(c, x0, x1, ys, ry, 662); c.clip();
    c.fillStyle = vg(c, ys - ry, 662, ['#6E4E58', '#5E4450']); c.fillRect(x0, ys - ry, x1 - x0, 662 - ys + ry);
    /* kemer alnı: kafesli tepe penceresi */
    c.fillStyle = vg(c, ys - ry, ys, ['#FCE3B4', '#EEC38A']); c.beginPath(); c.ellipse(cx, ys, 96, ry, 0, Math.PI, 0); c.closePath(); c.fill();
    c.strokeStyle = '#7A5A4A'; c.lineWidth = 4;
    for (var i = 1; i < 6; i++) { var a = Math.PI + i * Math.PI / 6; c.beginPath(); c.moveTo(cx, ys); c.lineTo(cx + Math.cos(a) * 96, ys + Math.sin(a) * ry); c.stroke(); }
    c.beginPath(); c.ellipse(cx, ys, 40, 48, 0, Math.PI, 0); c.stroke();
    kutu(c, x0, ys - 4, 192, 12, 3, '#7A5A4A', { icsiz: true });
    /* kanatlar: biri hafif aralık, aradan sıcak ışık */
    kutu(c, x0 + 4, ys + 8, 92, 654 - ys, 4, '#8E6248', { icsiz: true, isik: 0.16 });
    c.fillStyle = vg(c, ys + 8, 662, ['#FFE2AE', '#F0BE80']); c.fillRect(cx - 4, ys + 8, 14, 654 - ys);
    kutu(c, cx + 10, ys + 8, 86, 654 - ys, 4, '#83583F', { icsiz: true, isik: 0.1 });
    c.strokeStyle = 'rgba(60,35,30,0.28)'; c.lineWidth = 3;
    [x0 + 14, cx + 20].forEach(function (px) { c.strokeRect(px, ys + 24, 70, 76); c.strokeRect(px, ys + 116, 70, 80); });
    c.fillStyle = '#D6AE68';
    for (i = 0; i < 4; i++) for (var j = 0; j < 3; j++) { kure(c, x0 + 24 + j * 25, ys + 40 + i * 48, 3.4, '#D6AE68', 0.8); kure(c, cx + 30 + j * 25, ys + 40 + i * 48, 3.4, '#D6AE68', 0.8); }
    kure(c, cx - 10, ys + 120, 6, '#D8B06A'); kure(c, cx + 22, ys + 120, 6, '#D8B06A');
    c.restore();
    ablak(c, cx, ys, 96, ry, 24, 13, '#F2E2C2', '#BF7A5C');
    /* kilit taşı */
    kutu(c, cx - 14, ys - ry - 30, 28, 34, 4, '#E8D3AE');
    c.fillStyle = 'rgba(176,118,90,0.6)'; c.beginPath(); c.arc(cx, ys - ry - 13, 7, 0, TAU); c.fill();
    /* basamak */
    kutu(c, x0 - 14, 650, 220, 14, 4, '#D9C2A0', { icsiz: true });
  }
  function hanFeneri(c, x, y) {
    c.strokeStyle = '#5E4A5C'; c.lineWidth = 4; c.beginPath(); c.moveTo(x, y - 46); c.lineTo(x, y - 30); c.stroke();
    c.fillStyle = '#5E4A5C'; c.beginPath(); c.moveTo(x - 14, y - 22); c.quadraticCurveTo(x, y - 40, x + 14, y - 22); c.fill();
    c.beginPath(); c.moveTo(x - 11, y - 22); c.lineTo(x - 14, y + 12); c.lineTo(x + 14, y + 12); c.lineTo(x + 11, y - 22); c.closePath();
    c.fillStyle = vg(c, y - 22, y + 12, ['#FFF1C8', '#F6CE84']); c.fill();
    c.strokeStyle = '#5E4A5C'; c.lineWidth = 2; c.stroke(); c.beginPath(); c.moveTo(x, y - 22); c.lineTo(x, y + 12); c.stroke();
    kutu(c, x - 16, y + 12, 32, 6, 3, '#5E4A5C', { icsiz: true });
  }
  function sadirvan(c, x, yz) {
    var i, su = yz - 60, ust = yz - 176, tb = yz - 52;
    /* çatı direkleri (arkadaki yarısı) ve havuz duvarı */
    [-150, 150].forEach(function (d) {
      kutu(c, x + d - 8, ust - 150, 16, yz - 26 - ust + 150, 6, '#E9D6B2', { icsiz: true });
      kutu(c, x + d - 13, yz - 36, 26, 14, 4, '#D8C09A', { icsiz: true });
      kutu(c, x + d - 13, ust - 156, 26, 12, 4, '#D8C09A', { icsiz: true });
    });
    c.beginPath(); c.moveTo(x - 132, su); c.lineTo(x - 132, yz - 20); c.ellipse(x, yz - 20, 132, 20, 0, Math.PI, 0, true); c.lineTo(x + 132, su); c.closePath();
    c.fillStyle = hg(c, x - 132, x + 132, ['#F6EBD8', '#E8D7BC', '#CDB696']); c.fill();
    c.strokeStyle = 'rgba(140,110,90,0.22)'; c.lineWidth = 2;
    for (i = -3; i <= 3; i++) { var px = x + i * 38; c.beginPath(); c.moveTo(px, su + 14); c.lineTo(px, yz - 20 + 20 * Math.sqrt(Math.max(0, 1 - Math.pow((px - x) / 132, 2)))); c.stroke(); }
    elips(c, x, su, 138, 22); c.fillStyle = '#F4E9D6'; c.fill();
    elips(c, x, su, 122, 16); c.fillStyle = vg(c, su - 16, su + 16, ['#A9AEC6', '#C6C3D3', '#D8CED2']); c.fill();
    /* sekizgen hazne: dört görünen yüz, kafesli */
    var yuz = [[-84, -48], [-48, 0], [0, 48], [48, 84]];
    for (i = 0; i < yuz.length; i++) {
      var a = x + yuz[i][0], b = x + yuz[i][1], ka = Math.abs(yuz[i][0]) > 50 || Math.abs(yuz[i][1]) > 50 ? -4 : 0;
      var ton = i === 0 ? '#F2E4CA' : i === 3 ? '#CDB592' : i === 1 ? '#EAD8B8' : '#DFC9A6';
      c.fillStyle = ton; c.fillRect(a, ust, b - a, tb + ka - ust);
      c.save(); c.beginPath(); c.rect(a + 7, ust + 16, b - a - 14, tb - ust - 52); c.clip();
      c.fillStyle = dk(ton, 0.45); c.fillRect(a, ust, b - a, tb - ust);
      c.strokeStyle = lit(ton, 0.15); c.lineWidth = 3.2;
      for (var k = -6; k < 10; k++) { c.beginPath(); c.moveTo(a + k * 12, ust); c.lineTo(a + k * 12 + 90, ust + 90); c.moveTo(a + k * 12 + 90, ust); c.lineTo(a + k * 12, ust + 90); c.stroke(); }
      c.restore();
      var mx = (a + b) / 2;
      kutu(c, mx - 9, tb - 34, 18, 10, 3, '#E8D3AE', { icsiz: true });
      c.fillStyle = '#C9A15A'; rr(c, mx - 4, tb - 26, 8, 7, 3); c.fill();
      c.fillStyle = '#B8904E'; rr(c, mx - 2, tb - 21, 4, 6, 2); c.fill();
    }
    /* haznenin suya değdiği yer */
    c.fillStyle = 'rgba(255,252,245,0.45)'; elips(c, x, tb, 90, 4); c.fill();
    kutu(c, x - 94, ust - 14, 188, 16, 5, '#E8D3AE', { icsiz: true });
    c.fillStyle = 'rgba(70,40,55,0.2)'; c.fillRect(x - 86, ust + 2, 172, 6);
    kursunKubbe(c, x, ust - 14, 56);
    /* oturma taşları önde */
    [-100, -34, 34, 100].forEach(function (d) { kutu(c, x + d - 16, yz - 26 + (Math.abs(d) > 50 ? -6 : 4), 32, 18, 6, '#E6D2B0'); });
    /* çatı: geniş saçaklı kurşun külah */
    var cy = ust - 150;
    c.beginPath(); c.moveTo(x - 190, cy + 10); c.quadraticCurveTo(x - 120, cy - 4, x - 70, cy - 60); c.quadraticCurveTo(x, cy - 104, x + 70, cy - 60); c.quadraticCurveTo(x + 120, cy - 4, x + 190, cy + 10); c.closePath();
    c.fillStyle = hg(c, x - 190, x + 190, ['#CFC6D6', '#A99EB8', '#867B9A']); c.fill();
    c.strokeStyle = 'rgba(80,70,100,0.22)'; c.lineWidth = 1.6;
    for (i = -4; i <= 4; i++) { c.beginPath(); c.moveTo(x + i * 44, cy + 8); c.quadraticCurveTo(x + i * 22, cy - 50, x, cy - 96); c.stroke(); }
    kutu(c, x - 196, cy + 4, 392, 14, 5, '#B9A884', { icsiz: true });
    c.fillStyle = 'rgba(70,40,55,0.22)'; c.fillRect(x - 180, cy + 18, 360, 8);
    c.fillStyle = '#B69A6A'; c.fillRect(x - 2, cy - 118, 4, 22); kure(c, x, cy - 120, 6, '#D9B26A', 0.7);
  }
  function sadirvanSu(c, x, yz, t) {
    var tb = yz - 52, i, d = [-66, -24, 24, 66];
    c.save(); c.lineCap = 'round';
    for (i = 0; i < 4; i++) {
      var mx = x + d[i], y0 = tb - 15;
      c.strokeStyle = 'rgba(236,242,252,0.7)'; c.lineWidth = 3;
      c.beginPath(); c.moveTo(mx, y0); c.lineTo(mx, tb + 2); c.stroke();
      c.setLineDash([3, 5]); c.lineDashOffset = -t * 26 - i * 3; c.strokeStyle = 'rgba(255,255,255,0.9)'; c.lineWidth = 1.5; c.stroke(); c.setLineDash([]);
      var k = (t * 0.5 + i * 0.27) % 1;
      c.strokeStyle = 'rgba(255,252,245,' + (0.55 * (1 - k)) + ')'; c.lineWidth = 1.5; elips(c, mx, tb + 3, 3 + k * 12, 1 + k * 3); c.stroke();
    }
    for (i = 0; i < 2; i++) {
      var k2 = (t * 0.22 + i / 2) % 1;
      c.strokeStyle = 'rgba(255,252,245,' + (0.4 * Math.sin(k2 * Math.PI)) + ')'; c.lineWidth = 2;
      elips(c, x + (i ? 104 : -104), yz - 60, 4 + k2 * 10, 1.5 + k2 * 3); c.stroke();
    }
    c.restore();
  }
  /* çınar gövdesi (nokta: cinar): alacalı kabuk, çatal ve kovuk */
  function cinarGovde(c) {
    var R = rastgele(81), i;
    c.save();
    c.beginPath();
    c.moveTo(1330, 664); c.quadraticCurveTo(1372, 640, 1378, 560); c.lineTo(1384, 420);
    c.quadraticCurveTo(1360, 360, 1316, 300); c.lineTo(1342, 286); c.quadraticCurveTo(1396, 340, 1416, 380);
    c.quadraticCurveTo(1440, 330, 1490, 280); c.lineTo(1512, 298); c.quadraticCurveTo(1460, 356, 1452, 420);
    c.lineTo(1458, 560); c.quadraticCurveTo(1466, 640, 1512, 664); c.closePath();
    c.fillStyle = hg(c, 1340, 1500, ['#D8CDB2', '#BDB394', '#9C9478']); c.fill();
    c.clip();
    /* alacalı kabuk lekeleri */
    var L = ['#E9E1C8', '#A9A58A', '#C9B98E', '#8E8A72', '#DCD3B4'];
    for (i = 0; i < 70; i++) {
      var px = 1320 + R() * 200, py = 280 + R() * 390;
      c.fillStyle = rgba(L[i % L.length], 0.75);
      c.beginPath(); c.ellipse(px, py, 8 + R() * 16, 6 + R() * 12, R() * 3, 0, TAU); c.fill();
    }
    c.fillStyle = hg(c, 1330, 1510, ['rgba(255,244,220,0.24)', 'rgba(255,244,220,0)', 'rgba(60,50,50,0.26)']); c.fillRect(1300, 270, 240, 400);
    c.restore();
    /* kovuk */
    c.fillStyle = '#7A6656'; elips(c, 1420, 470, 17, 25); c.fill();
    c.fillStyle = '#4E3E3A'; elips(c, 1421, 472, 12, 19); c.fill();
    c.strokeStyle = 'rgba(255,244,220,0.5)'; c.lineWidth = 2; c.beginPath(); c.ellipse(1420, 470, 17, 25, 0, Math.PI * 0.9, Math.PI * 1.5); c.stroke();
    /* kökler */
    c.fillStyle = '#B4AA8C';
    c.beginPath(); c.moveTo(1336, 664); c.quadraticCurveTo(1300, 668, 1286, 676); c.quadraticCurveTo(1330, 676, 1360, 660); c.fill();
    c.beginPath(); c.moveTo(1500, 664); c.quadraticCurveTo(1540, 668, 1556, 678); c.quadraticCurveTo(1510, 678, 1480, 660); c.fill();
  }
  /* çınar tacı (tac katmanı) */
  function cinarTac(c) {
    var R = rastgele(93), i, K = [];
    /* dallar yaprakların altında */
    c.strokeStyle = '#8E8670'; c.lineCap = 'round'; c.lineWidth = 16;
    c.beginPath(); c.moveTo(1330, 300); c.quadraticCurveTo(1250, 230, 1150, 200); c.stroke();
    c.beginPath(); c.moveTo(1500, 296); c.quadraticCurveTo(1560, 240, 1610, 220); c.stroke();
    c.lineWidth = 11; c.beginPath(); c.moveTo(1420, 300); c.quadraticCurveTo(1420, 200, 1380, 120); c.stroke();
    for (i = 0; i < 40; i++) {
      var x = 1000 + R() * 640, y = Y0 + 20 + R() * 300 - Math.max(0, 1300 - x) * 0.3;
      K.push([x, y, 60 + R() * 46, R() * 6]);
    }
    /* alt kenar kümeleri: dalların üstünü saran yumuşak bir etek */
    for (i = 0; i < 8; i++) K.push([1080 + i * 72, 250 + (i % 2) * 22 - Math.abs(i - 4) * 6, 46 + R() * 16, R() * 6]);
    K.sort(function (p, q) { return p[1] - q[1]; });
    function isik(k) { return Math.max(0, Math.min(1, ((1300 - k[0]) * 0.4 + (100 - k[1])) / 360 + 0.45)); }
    for (i = 0; i < K.length; i++) yaprakKume(c, K[i][0] + 8, K[i][1] + 10, K[i][2], '#5E7458', K[i][3]);
    for (i = 0; i < K.length; i++) yaprakKume(c, K[i][0] - 4, K[i][1] - 6, K[i][2] * 0.84, mix('#738C66', '#97AE80', isik(K[i])), K[i][3] + 1);
    for (i = 0; i < K.length; i++) { var l = isik(K[i]); if (l > 0.4) yaprakKume(c, K[i][0] - 16, K[i][1] - 22, K[i][2] * 0.42, mix('#9DB283', '#B8C690', l), K[i][3] + 2); }
    /* çınar yaprağı biçimli küçük vurgular */
    c.save(); c.globalCompositeOperation = 'source-atop';
    for (i = 0; i < 90; i++) {
      var lx = 1000 + R() * 600, ly = Y0 + R() * 420;
      c.save(); c.translate(lx, ly); c.rotate(R() * TAU); c.fillStyle = R() < 0.5 ? 'rgba(236,244,206,0.3)' : 'rgba(50,66,46,0.18)';
      c.beginPath(); for (var j = 0; j < 5; j++) { var a = -Math.PI / 2 + (j - 2) * 0.62; c.lineTo(Math.cos(a) * 9, Math.sin(a) * 9); c.lineTo(Math.cos(a + 0.31) * 4, Math.sin(a + 0.31) * 4); } c.closePath(); c.fill();
      c.restore();
    }
    c.restore();
  }
  /* alçak masa, sedir ve tabureler (nokta: masa) */
  function cayKosesi(c) {
    /* sedir */
    kutu(c, 1008, 596, 270, 66, 6, '#A87A56');
    c.strokeStyle = 'rgba(90,60,40,0.3)'; c.lineWidth = 2;
    for (var i = 0; i < 4; i++) c.strokeRect(1020 + i * 64, 608, 54, 42);
    /* sedir üstü kilim */
    c.fillStyle = '#B4675C'; c.fillRect(1014, 590, 258, 12);
    c.fillStyle = '#E8D3AA'; for (i = 0; i < 12; i++) { c.beginPath(); c.moveTo(1022 + i * 21, 602); c.lineTo(1032 + i * 21, 592); c.lineTo(1042 + i * 21, 602); c.fill(); }
    c.strokeStyle = '#EFE0C4'; c.lineWidth = 2; for (i = 0; i < 44; i++) { c.beginPath(); c.moveTo(1014 + i * 6, 602); c.lineTo(1014 + i * 6, 608); c.stroke(); }
    /* hasır tabureler */
    [1052, 1232].forEach(function (tx) {
      golge(c, tx + 3, 592, 24, 4, 0.25);
      c.strokeStyle = '#8E6248'; c.lineWidth = 5;
      c.beginPath(); c.moveTo(tx - 16, 590); c.lineTo(tx - 13, 556); c.moveTo(tx + 16, 590); c.lineTo(tx + 13, 556); c.stroke();
      kutu(c, tx - 22, 548, 44, 12, 4, '#D8B474', { icsiz: true });
      c.strokeStyle = 'rgba(140,100,60,0.45)'; c.lineWidth = 1.4; for (var j = 0; j < 7; j++) { c.beginPath(); c.moveTo(tx - 20 + j * 6.5, 549); c.lineTo(tx - 17 + j * 6.5, 559); c.stroke(); }
    });
    /* yuvarlak alçak masa (sini) */
    golge(c, 1142, 592, 64, 7, 0.3);
    c.fillStyle = '#7E5642'; [-34, 0, 34].forEach(function (d) { rr(c, 1142 + d - 4, 544, 8, 48, 3); c.fill(); });
    elips(c, 1142, 544, 74, 15); c.fillStyle = '#9E6E50'; c.fill();
    elips(c, 1142, 540, 72, 13); c.fillStyle = vg(c, 527, 553, ['#E0A878', '#C4865A']); c.fill();
    c.strokeStyle = 'rgba(120,70,45,0.35)'; c.lineWidth = 2; c.beginPath(); c.ellipse(1142, 540, 60, 10, 0, 0, TAU); c.stroke();
    /* çaydanlık (iki katlı) */
    c.save(); c.translate(1112, 538);
    golge(c, 4, 0, 22, 4, 0.25);
    c.fillStyle = hg(c, -18, 18, ['#EAE2D6', '#C9BFB2', '#A39A90']);
    c.beginPath(); c.moveTo(-17, 0); c.quadraticCurveTo(-22, -20, -12, -26); c.lineTo(12, -26); c.quadraticCurveTo(22, -20, 17, 0); c.closePath(); c.fill();
    c.beginPath(); c.moveTo(-11, -28); c.quadraticCurveTo(-14, -42, -6, -46); c.lineTo(6, -46); c.quadraticCurveTo(14, -42, 11, -28); c.closePath(); c.fill();
    c.strokeStyle = '#A39A90'; c.lineWidth = 3; c.beginPath(); c.moveTo(16, -12); c.quadraticCurveTo(28, -14, 30, -26); c.stroke();
    c.beginPath(); c.arc(0, -46, 10, Math.PI, 0); c.stroke();
    kure(c, 0, -50, 3.5, '#C9BFB2', 0.8);
    c.fillStyle = 'rgba(255,255,250,0.6)'; c.fillRect(-12, -20, 3, 14);
    c.restore();
    cayBardagi(c, 1156, 544, 1); cayBardagi(c, 1184, 548, 0.95);
    /* şeker kâsesi */
    c.fillStyle = '#E8DCC8'; c.beginPath(); c.ellipse(1168, 530, 10, 4, 0, 0, Math.PI); c.lineTo(1158, 530); c.fill();
    c.fillStyle = '#FFF8EC'; elips(c, 1168, 528, 8, 2.6); c.fill();
  }
  function sardunyaTarhi(c) {
    /* duvar dibinde taş kenarlı tarh */
    kutu(c, 584, 626, 172, 36, 6, '#D9C2A0');
    c.fillStyle = '#8E6A52'; elips(c, 670, 628, 82, 8); c.fill();
    var R = rastgele(55);
    for (var i = 0; i < 6; i++) sardunya(c, 600 + i * 28 + R() * 6, 628, 0.95, ['#E28A82', '#D97A86', '#EEA08C', '#F0C2C2'][i % 4], 60 + i);
  }
  function sulamaKabi(c, x, y) {
    c.save(); c.translate(x, y); c.rotate(0.5);
    golge(c, 2, 14, 30, 5, 0.2);
    c.fillStyle = hg(c, -20, 20, ['#C8D0CC', '#9AA8A4', '#788684']);
    rr(c, -20, -18, 40, 32, 8); c.fill();
    c.strokeStyle = '#788684'; c.lineWidth = 5; c.lineCap = 'round';
    c.beginPath(); c.moveTo(18, 6); c.lineTo(42, -14); c.stroke();
    c.beginPath(); c.arc(0, -22, 14, Math.PI, 0); c.stroke();
    c.fillStyle = '#8E9C98'; c.beginPath(); c.ellipse(44, -16, 6, 4, -0.7, 0, TAU); c.fill();
    c.fillStyle = 'rgba(255,255,250,0.45)'; c.fillRect(-14, -14, 4, 24);
    c.restore();
  }

  var AVLU = {
    nokta: { kemer: { x: 495, y: 360 }, camur: { x: 662, y: 698 }, sadirvan: { x: 880, y: 565 }, masa: { x: 1138, y: 530 }, cinar: { x: 1420, y: 440 } },
    izYeri: 'camur',
    kenar: '#5F5446',
    bulut: [[140, 40, 0.8, 4], [760, 10, 0.95, 3.2], [1250, 70, 0.7, 4.6]],
    arka: function (c) {
      gok(c);
      /* han damlarının üstünde uzak kubbe ve minareler */
      cami(c, 820, 236, 1.05, '#C9B0BE');
      cami(c, 260, 232, 0.6, '#CFB8C4');
    },
    on: function (c) {
      var R = rastgele(29), i, x;
      /* ---- han binası: iki katlı revak ---- */
      c.fillStyle = vg(c, 230, 662, ['#EAD3AA', '#E6CBA0']); c.fillRect(0, 236, W, 428);
      for (i = 0; i < 90; i++) { c.fillStyle = 'rgba(190,150,110,' + (0.04 + R() * 0.05) + ')'; elips(c, R() * W, 250 + R() * 400, 6 + R() * 16, 3 + R() * 6); c.fill(); }
      /* dam: kurşun kubbeler ve külahlı bacalar */
      for (x = 40; x < W + 60; x += 132) kursunKubbe(c, x, 236, 42);
      [[106, 236], [1030, 236]].forEach(function (b) {
        kutu(c, b[0] - 9, b[1] - 66, 18, 66, 4, '#DCC4A0');
        c.fillStyle = '#A89DB6'; c.beginPath(); c.moveTo(b[0] - 12, b[1] - 66); c.lineTo(b[0], b[1] - 92); c.lineTo(b[0] + 12, b[1] - 66); c.closePath(); c.fill();
      });
      kutu(c, -10, 230, W + 20, 16, 4, '#E3CCA4', { icsiz: true });
      c.fillStyle = 'rgba(70,40,55,0.2)'; c.fillRect(0, 246, W, 7);
      /* üst kat revakları */
      for (x = 0; x < W; x += 132) {
        revakKemeri(c, x + 16, x + 116, 318, 50, 440, ['#9E7A6A', '#8A6A62'], '#C58468');
        /* içeride küçük ahşap kapı ve ışıklı pencere */
        kutu(c, x + 40, 340, 24, 34, 10, (x / 132) % 3 === 1 ? '#F6D69A' : '#B8A094', { icsiz: true });
        kutu(c, x + 70, 330, 30, 110, 12, '#8A604A', { icsiz: true, isik: 0.14 });
      }
      for (x = 0; x <= W; x += 132) kutu(c, x - 12, 268, 24, 172, 3, '#E2C9A2', { icsiz: true });
      /* korkuluk ve saksılar */
      kutu(c, -10, 404, W + 20, 12, 4, '#E2CCA8', { icsiz: true });
      c.strokeStyle = 'rgba(150,110,80,0.5)'; c.lineWidth = 4;
      for (x = 6; x < W; x += 18) { c.beginPath(); c.moveTo(x, 416); c.lineTo(x, 436); c.stroke(); }
      kutu(c, -10, 434, W + 20, 26, 4, '#E8D2AC');
      c.fillStyle = 'rgba(70,40,55,0.18)'; c.fillRect(0, 460, W, 8);
      [[86, 0], [218, 1], [702, 2], [968, 3], [1218, 4]].forEach(function (p, j) { saksi(c, p[0], 404, 0.85, ['#E28A82', '#EEA08C', '#D97A86', '#F0C2C2', '#E28A82'][j], 30 + j); });
      /* alt kat revakları (Feza'nın arkası sakin) */
      [[14, 190], [210, 386], [612, 768], [1000, 1176]].forEach(function (k, j) {
        revakKemeri(c, k[0], k[1], 530, 62, 662, ['#8C6A60', '#7A5E58'], '#C58468');
        if (j === 1) { kutu(c, 260, 560, 76, 102, 6, '#8E6248', { icsiz: true }); c.strokeStyle = 'rgba(60,35,30,0.25)'; c.lineWidth = 3; c.strokeRect(270, 572, 56, 36); c.strokeRect(270, 616, 56, 36); }
        if (j === 0) { kutu(c, 40, 556, 124, 106, 4, '#B8A090', { icsiz: true }); c.fillStyle = 'rgba(255,230,190,0.35)'; c.fillRect(48, 566, 108, 40); }
      });
      [0, 200, 598, 782, 988, 1190].forEach(function (px) { kutu(c, px - 12, 470, 24, 192, 3, '#E2C9A2', { icsiz: true }); });
      /* ---- han kapısı ---- */
      hanKapisi(c, 495);
      kontur(c, 360, 280, 270, 260, function (c) {
        /* kontur yalnız kemer taşlarına ve kilit taşına: kapının üst yarısını yeniden çiz */
        ablak(c, 495, 450, 96, 118, 24, 13, '#F2E2C2', '#BF7A5C');
        kutu(c, 481, 302, 28, 34, 4, '#E8D3AE');
        c.fillStyle = 'rgba(176,118,90,0.6)'; c.beginPath(); c.arc(495, 319, 7, 0, TAU); c.fill();
      });
      hanFeneri(c, 495, 380);
      /* ---- avlu zemini ---- */
      dosem(c, 726, Y1, '#D8BC96', '#BE9E7E', 23, 1.3);
      /* revak önü taş şerit ve bordür */
      c.fillStyle = vg(c, 660, 726, ['#EAD6B4', '#DCC4A0']); c.fillRect(0, 660, W, 66);
      c.strokeStyle = 'rgba(120,85,70,0.2)'; c.lineWidth = 2;
      for (i = 0; i < 16; i++) { c.beginPath(); c.moveTo(20 + i * 104, 662); c.lineTo(10 + i * 104, 724); c.stroke(); }
      c.fillStyle = vg(c, 722, 738, ['rgba(255,244,224,0.5)', 'rgba(110,70,60,0.22)']); c.fillRect(0, 722, W, 14);
      /* taş aralarında ufak ot tutamları */
      for (i = 0; i < 26; i++) { var ox = R() * W, oy = 760 + R() * 360; c.fillStyle = R() < 0.5 ? 'rgba(130,150,100,0.5)' : 'rgba(150,168,112,0.45)'; for (var j = -2; j <= 2; j++) { c.beginPath(); c.ellipse(ox + j * 3, oy - 3, 1.6, 5, j * 0.3, 0, TAU); c.fill(); } }
      c.fillStyle = vg(c, 660, 696, ['rgba(78,48,62,0.22)', 'rgba(78,48,62,0)']); c.fillRect(0, 660, W, 36);
      /* sardunya tarhı ve çamur (iz yeri) */
      golge(c, 670, 664, 100, 8, 0.25);
      sardunyaTarhi(c);
      camurlu(c, 662, 700, 56, 13, function (c) {
        c.fillStyle = 'rgba(214,122,120,0.45)'; elips(c, 650, 694, 14, 3); c.fill();
        c.fillStyle = 'rgba(110,140,96,0.4)'; elips(c, 676, 696, 18, 3); c.fill();
      });
      sulamaKabi(c, 748, 690);
      /* düşmüş iki sardunya yaprağı */
      c.fillStyle = '#E28A82'; elips(c, 610, 712, 5, 2.4); c.fill(); elips(c, 704, 716, 4, 2); c.fill();
      /* ---- şadırvan ---- */
      uzunGolge(c, 880, 652, 260, 200, 0.16); golge(c, 880, 652, 160, 20, 0.3);
      kontur(c, 670, 140, 420, 530, function (c) { sadirvan(c, 880, 662); });
      /* ---- çınar gövdesi ---- */
      uzunGolge(c, 1420, 662, 150, 260, 0.2); golge(c, 1420, 664, 120, 16, 0.32);
      kontur(c, 1270, 270, 300, 420, cinarGovde);
      /* çınar gölgesi avluda */
      c.save(); c.translate(1240, 760); c.scale(1, 0.2); golge(c, 0, 0, 420, 420, 0.16); c.restore();
      /* ---- çay köşesi ---- */
      uzunGolge(c, 1142, 662, 270, 150, 0.16);
      kontur(c, 990, 470, 300, 200, cayKosesi);
      /* sol köşede, Feza'nın ayağında küçük saksı */
      saksi(c, 30, 670, 1.0, '#EEA08C', 71);
      /* akşamüstü ışığı */
      c.save(); c.globalCompositeOperation = 'source-atop';
      var gr = c.createRadialGradient(GUNES.x, GUNES.y, 40, GUNES.x, GUNES.y, 1500);
      gr.addColorStop(0, 'rgba(255,190,110,0.18)'); gr.addColorStop(0.45, 'rgba(255,186,112,0.08)'); gr.addColorStop(1, 'rgba(255,186,112,0)');
      c.fillStyle = gr; c.fillRect(0, Y0, W, Y1 - Y0);
      c.fillStyle = vg(c, 660, Y1, ['rgba(255,186,120,0.08)', 'rgba(255,176,110,0.06)', 'rgba(104,58,50,0.16)']); c.fillRect(0, 660, W, Y1 - 660);
      c.restore();
    },
    tac: function (c) {
      cinarTac(c);
    },
    canli: function (c, t, o) {
      /* çınar tacı hafifçe salınır */
      if (o && o.tac) {
        c.save(); c.translate(1420, 660); c.rotate(Math.sin(t * 0.5) * 0.004); c.translate(-1420, -660);
        c.drawImage(o.tac, 0, Y0, W, Y1 - Y0);
        c.restore();
        o.tacCizildi = true;
      }
      sadirvanSu(c, 880, 662, t);
      buhar(c, 1158, 518, t, 0.7);
      camurCanli(c, 662, 700, 56, 13, t);
      /* süzülen çınar yaprakları */
      for (var i = 0; i < 3; i++) {
        var k = (t * 0.04 + i / 3) % 1, x = 1180 + i * 120 + Math.sin(k * 8 + i) * 36 - k * 120, y = 280 + k * 380;
        var a = Math.min(1, k * 8) * Math.min(1, (1 - k) * 6);
        c.save(); c.globalAlpha = a * 0.9; c.translate(x, y); c.rotate(Math.sin(k * 7 + i) * 1.1);
        c.fillStyle = i === 1 ? '#D9B56E' : '#A9B784';
        c.beginPath(); for (var j = 0; j < 5; j++) { var an = -Math.PI / 2 + (j - 2) * 0.62; c.lineTo(Math.cos(an) * 9, Math.sin(an) * 9); c.lineTo(Math.cos(an + 0.31) * 4, Math.sin(an + 0.31) * 4); } c.closePath(); c.fill();
        c.restore();
      }
    },
    gece: function (c, t, k) {
      if (!(k > 0)) return;
      var n = 0.5 + 0.5 * Math.sin(t * 0.7);
      c.save(); c.globalCompositeOperation = 'lighter';
      hale(c, 495, 384, 110, '#FFD9A0', (0.4 + 0.06 * n) * k);
      hale(c, 495, 560, 90, '#FFC98A', 0.22 * k);
      for (var x = 0; x < W; x += 132) if ((x / 132) % 3 === 1) hale(c, x + 52, 357, 46, '#FFD9A0', 0.4 * k);
      hale(c, 98, 590, 80, '#FFD9A0', 0.2 * k);
      hale(c, 1142, 520, 120, '#FFC98A', 0.14 * k);
      c.restore();
    }
  };

  try {
    g.SAHNE_EK = g.SAHNE_EK || {};
    g.SAHNE_EK.carsi = CARSI;
    g.SAHNE_EK.avlu = AVLU;
  } catch (e) { hata('SAHNE_EK.carsi', e); }
})(typeof window !== 'undefined' ? window : globalThis);
