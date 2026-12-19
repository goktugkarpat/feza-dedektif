/* SAHNE_EK.ada ve SAHNE_EK.plaj — Ada mahallesinin iki sahnesi (PLAN50.md §8, §7.9).
   ada : ada sokağı — pembe ahşap köşk ve verandası, begonvilli bahçe duvarı, dondurma arabası, bisikletler, fıstık çamları,
         uzakta deniz ve karşı ada.
   plaj: küçük koy — kıyıya çekilmiş sandal, plaj şemsiyesi, kumdan kale, kayalıkta deniz feneri, yumuşak dalgalar.
   Biçim src/sahne.js'teki FIRIN/PARK/MEYDAN ile aynı: arka/on bir kez önbelleğe (y −130…1130), canli her karede.
   Yardımcılar sahne.js'ten kopyadır (orada özel). Klasik script; tek global yok, yalnız SAHNE_EK'e iki giriş. */
(function (g) {
  'use strict';
  var W = 1600, UST = -130, ALT = 1130, TAU = Math.PI * 2;
  var GUNES = { x: 330, y: 318 };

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
  function hata(et, e) { try { if (g.DF && g.DF.hata) g.DF.hata(et, e); else if (g.console) console.error(et, e); } catch (e2) { } }

  /* ---------- çizim yardımcıları ---------- */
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
  /* güneş sol üstte: uzun, yumuşak gölge sağa-aşağı düşer */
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
  function olcekAl(c) {
    try { if (c.getTransform) { var m = c.getTransform(), s = Math.sqrt(m.a * m.a + m.b * m.b); if (s > 0) return Math.min(2, s); } } catch (e) { }
    return 1;
  }
  /* ipucu nesnesi: ayrı tuvale çizilir, ince koyu kontur + yumuşak hale ile basılır (sahne.js'teki kontur'un kopyası) */
  function kontur(c, kx, ky, kw, kh, fn, acik) {
    var s = olcekAl(c), cv = document.createElement('canvas');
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
  function sacakGolge(c, x, y, w, boy, a) {
    c.fillStyle = vg(c, y, y + boy, ['rgba(74,40,52,' + a + ')', 'rgba(74,40,52,' + (a * 0.35) + ')', 'rgba(74,40,52,0)']); c.fillRect(x, y, w, boy);
  }
  function yaprakKume(c, x, y, r, col, s) {
    c.fillStyle = col; c.beginPath(); c.arc(x, y, r * 0.8, 0, TAU); c.fill();
    var n = 9 + Math.round(r / 14);
    for (var j = 0; j < n; j++) {
      var a = j / n * TAU + s, rj = r * (0.2 + 0.07 * Math.sin(j * 2.3 + s * 3));
      c.beginPath(); c.arc(x + Math.cos(a) * r * 0.78, y + Math.sin(a) * r * 0.74, rj, 0, TAU); c.fill();
    }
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
    if (!o.pervazsiz) kutu(c, x - 14, y + h + 6, w + 28, 10, 4, lit(cer, 0.1), { icsiz: true });
  }

  /* ---------- gökyüzü (taşma dahil: y −130…1130) ---------- */
  function gok(c) {
    c.fillStyle = vg(c, UST, 760, ['#D9C0CB', '#E4C8C8', '#F1D0BE', '#F9D9B2', '#FCE6C2']); c.fillRect(0, UST, W, ALT - UST);
    var gr = c.createRadialGradient(GUNES.x, GUNES.y, 0, GUNES.x, GUNES.y, 700);
    gr.addColorStop(0, 'rgba(255,240,200,0.95)'); gr.addColorStop(0.12, 'rgba(255,226,178,0.55)'); gr.addColorStop(0.45, 'rgba(250,210,170,0.18)'); gr.addColorStop(1, 'rgba(250,210,170,0)');
    c.fillStyle = gr; c.fillRect(0, UST, W, ALT - UST);
    c.fillStyle = 'rgba(255,248,230,0.96)'; c.beginPath(); c.arc(GUNES.x, GUNES.y, 40, 0, TAU); c.fill();
    c.save(); c.globalCompositeOperation = 'lighter';
    for (var n = 0; n < 6; n++) {
      var a0 = -0.05 + n * 0.24, a1 = a0 + 0.12;
      var gr2 = c.createRadialGradient(GUNES.x, GUNES.y, 0, GUNES.x, GUNES.y, 1200);
      gr2.addColorStop(0, 'rgba(255,225,170,0)'); gr2.addColorStop(0.25, 'rgba(255,225,170,0.035)'); gr2.addColorStop(1, 'rgba(255,225,170,0)');
      c.fillStyle = gr2; c.beginPath(); c.moveTo(GUNES.x, GUNES.y); c.arc(GUNES.x, GUNES.y, 1200, a0, a1); c.closePath(); c.fill();
    }
    c.restore();
    var R = rastgele(17);
    for (var i = 0; i < 9; i++) {
      var y = -90 + R() * 360, x = R() * W, w = 160 + R() * 260;
      c.fillStyle = 'rgba(255,240,228,' + (0.16 + R() * 0.16) + ')'; elips(c, x, y, w, 5 + R() * 5); c.fill();
    }
  }
  /* uzak deniz: yumuşak, sıcak bir camgöbeği (ipucu mavisi değil); güneş yolunda parıltılar */
  function deniz(c, y0, y1, yakin) {
    c.fillStyle = vg(c, y0, y1, ['#CBCBC6', '#B2C6BF', '#A2C0B8', yakin || '#A9C6BC']); c.fillRect(0, y0, W, y1 - y0);
    var R = rastgele(53);
    c.fillStyle = 'rgba(255,240,215,0.5)';
    for (var i = 0; i < 40; i++) {
      var gy = y0 + 4 + R() * Math.min(260, y1 - y0 - 8), gx = GUNES.x - 120 + R() * 240 + (gy - y0) * (R() - 0.5) * 0.9, gw = 14 + R() * 40;
      c.fillRect(gx, gy, gw, 2);
    }
    c.fillStyle = 'rgba(120,150,150,0.10)';
    for (i = 0; i < 60; i++) { var yy = y0 + 10 + R() * (y1 - y0 - 10); c.fillRect(R() * W, yy, 30 + R() * 60, 1.6); }
    c.fillStyle = 'rgba(255,248,236,0.4)'; c.fillRect(0, y0, W, 2);
  }
  /* karşı ada: çamlarla benekli yumuşak tepeler, beyaz evler */
  function karsiAda(c, x0, x1, y0, tepe, tohum, renk) {
    var R = rastgele(tohum), col = renk || '#C3AFC0';
    c.fillStyle = vg(c, y0 - tepe, y0, [lit(col, 0.08), col]);
    c.beginPath(); c.moveTo(x0 - 40, y0 + 2);
    for (var x = x0 - 40; x <= x1 + 40; x += 12) {
      var u = (x - x0) / (x1 - x0), env = Math.sin(Math.max(0, Math.min(1, u)) * Math.PI);
      c.lineTo(x, y0 - tepe * Math.pow(env, 0.7) * (0.78 + 0.22 * Math.sin(u * 9 + tohum)) - 3);
    }
    c.lineTo(x1 + 40, y0 + 2); c.closePath(); c.fill();
    c.save(); c.clip();
    for (var i = 0; i < 70; i++) {
      var px = x0 + R() * (x1 - x0), py = y0 - R() * tepe * 0.9;
      c.fillStyle = rgba(dk(col, 0.18), 0.45); elips(c, px, py, 5 + R() * 6, 3 + R() * 3); c.fill();
    }
    for (i = 0; i < 16; i++) {
      var hxp = x0 + (x1 - x0) * (0.15 + R() * 0.55), hyp = y0 - 4 - R() * tepe * 0.35;
      c.fillStyle = 'rgba(246,234,228,0.8)'; c.fillRect(hxp, hyp - 5, 7, 5);
      c.fillStyle = 'rgba(196,138,128,0.6)'; c.fillRect(hxp - 1, hyp - 7, 9, 2);
    }
    c.restore();
    c.fillStyle = 'rgba(255,246,232,0.35)'; c.fillRect(x0 - 40, y0, x1 - x0 + 80, 2);
  }
  /* akşamüstü ışığı (taşma dahil) */
  function isikla(c, zeminY) {
    c.save(); c.globalCompositeOperation = 'source-atop';
    var gr = c.createRadialGradient(GUNES.x, GUNES.y, 40, GUNES.x, GUNES.y, 1500);
    gr.addColorStop(0, 'rgba(255,190,110,0.2)'); gr.addColorStop(0.45, 'rgba(255,186,112,0.09)'); gr.addColorStop(1, 'rgba(255,186,112,0)');
    c.fillStyle = gr; c.fillRect(0, UST, W, ALT - UST);
    c.fillStyle = hg(c, 700, W, ['rgba(92,52,72,0)', 'rgba(92,52,72,0.08)']); c.fillRect(700, UST, W - 700, zeminY - UST);
    c.fillStyle = vg(c, zeminY, ALT, ['rgba(255,186,120,0.1)', 'rgba(255,176,110,0.08)', 'rgba(104,58,50,0.18)']); c.fillRect(0, zeminY, W, ALT - zeminY);
    c.restore();
  }
  /* fıstık çamı: kıvrık gövde, şemsiye gibi yayvan taç */
  function fistikCami(c, x0, yz, tx, ty, w, h, tohum) {
    var R = rastgele(tohum), i;
    c.lineCap = 'round';
    c.strokeStyle = '#7A5A4C'; c.lineWidth = 28;
    c.beginPath(); c.moveTo(x0, yz); c.quadraticCurveTo(x0 + (tx - x0) * 0.1, (yz + ty) * 0.5, tx, ty + 10); c.stroke();
    c.strokeStyle = 'rgba(255,222,186,0.22)'; c.lineWidth = 7;
    c.beginPath(); c.moveTo(x0 - 5, yz); c.quadraticCurveTo(x0 + (tx - x0) * 0.1 - 5, (yz + ty) * 0.5, tx - 5, ty + 12); c.stroke();
    c.strokeStyle = '#7A5A4C'; c.lineWidth = 14;
    c.beginPath(); c.moveTo(tx, ty + 12); c.quadraticCurveTo(tx - w * 0.12, ty + 2, tx - w * 0.24, ty - h * 0.34); c.stroke();
    c.beginPath(); c.moveTo(tx, ty + 12); c.quadraticCurveTo(tx + w * 0.1, ty + 2, tx + w * 0.22, ty - h * 0.36); c.stroke();
    c.lineWidth = 9; c.beginPath(); c.moveTo(tx, ty + 6); c.lineTo(tx + 4, ty - h * 0.4); c.stroke();
    var K = [];
    for (i = 0; i < 30; i++) {
      var e = i < 26 ? (i / 25) * 2 - 1 + (R() - 0.5) * 0.08 : (R() - 0.5) * 1.4, px = tx + e * w * 0.48;
      var py = ty - h * 0.26 - (1 - e * e) * h * 0.36 + (R() - 0.5) * h * 0.2;
      K.push([px, py, h * (0.22 + R() * 0.1) * (1 - Math.abs(e) * 0.25), R() * 6]);
    }
    for (i = 0; i < K.length; i++) yaprakKume(c, K[i][0] + 6, K[i][1] + 10, K[i][2], '#4F6450', K[i][3]);
    K.sort(function (p, q) { return p[1] - q[1]; });
    for (i = 0; i < K.length; i++) {
      var l = Math.max(0, Math.min(1, ((GUNES.x - K[i][0]) * 0.3 + (ty - h * 0.5 - K[i][1]) * 1.6) / 300 + 0.5));
      yaprakKume(c, K[i][0] - 4, K[i][1] - 6, K[i][2] * 0.84, mix('#62795E', '#8AA078', l), K[i][3] + 1);
    }
    for (i = 0; i < K.length; i++) {
      if (K[i][1] > ty - h * 0.45) continue;
      yaprakKume(c, K[i][0] - 10, K[i][1] - 14, K[i][2] * 0.45, '#A3B585', K[i][3] + 2);
    }
    /* iğne dokusu */
    c.save(); c.globalCompositeOperation = 'source-atop';
    for (i = 0; i < 160; i++) {
      var la = R() * TAU, ld = R(), lx = tx + Math.cos(la) * ld * w * 0.5, ly = ty - h * 0.45 + Math.sin(la) * ld * h * 0.5;
      c.fillStyle = R() < 0.5 ? 'rgba(230,240,200,0.25)' : 'rgba(40,56,40,0.16)';
      c.beginPath(); c.ellipse(lx, ly, 5.5, 2.2, -0.5 + R() * 0.6, 0, TAU); c.fill();
    }
    c.restore();
  }
  function parkFeneri(c, x, yz, gv) {
    gv = gv || '#5E4A5C';
    uzunGolge(c, x, yz, 22, 200, 0.16);
    golge(c, x, yz, 34, 8, 0.3);
    kutu(c, x - 15, yz - 26, 30, 26, 7, gv);
    c.fillStyle = hg(c, x - 6, x + 6, [lit(gv, 0.15), gv, dk(gv, 0.2)]); c.fillRect(x - 6, yz - 214, 12, 192);
    kutu(c, x - 11, yz - 120, 22, 10, 4, lit(gv, 0.08), { icsiz: true });
    kutu(c, x - 18, yz - 222, 36, 10, 4, gv, { icsiz: true });
    var y = yz - 222;
    c.beginPath(); c.moveTo(x - 14, y); c.lineTo(x - 19, y - 36); c.lineTo(x + 19, y - 36); c.lineTo(x + 14, y); c.closePath();
    c.fillStyle = vg(c, y - 36, y, ['#FFF1C8', '#F6CE84']); c.fill();
    c.strokeStyle = gv; c.lineWidth = 2.5; c.stroke(); c.beginPath(); c.moveTo(x, y - 36); c.lineTo(x, y); c.stroke();
    kutu(c, x - 24, y - 46, 48, 11, 5, gv, { icsiz: true });
    c.fillStyle = gv; c.beginPath(); c.moveTo(x - 17, y - 46); c.quadraticCurveTo(x, y - 66, x + 17, y - 46); c.fill();
    kure(c, x, y - 66, 4.5, lit(gv, 0.1));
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
  /* yumuşak ışık halesi (gece/şenlik) */
  function hale(c, x, y, r, a, col) {
    if (a <= 0) return;
    var z = c.createRadialGradient(x, y, 0, x, y, r);
    z.addColorStop(0, 'rgba(' + (col || '255,226,150') + ',' + a + ')'); z.addColorStop(1, 'rgba(' + (col || '255,226,150') + ',0)');
    c.fillStyle = z; c.fillRect(x - r, y - r, r * 2, r * 2);
  }
  function cimTutam(c, x, y, s, t, col) {
    for (var i = -3; i <= 3; i++) {
      var sw = Math.sin(t * 0.9 + x * 0.01 + i) * 3 * s, h = (30 + (3 - Math.abs(i)) * 9) * s;
      c.fillStyle = i % 2 ? col : lit(col, 0.15);
      c.beginPath(); c.moveTo(x + i * 7 * s - 5 * s, y); c.quadraticCurveTo(x + i * 9 * s + sw * 0.5, y - h * 0.6, x + i * 12 * s + sw, y - h); c.quadraticCurveTo(x + i * 8 * s + 2 * s, y - h * 0.5, x + i * 7 * s + 5 * s, y); c.fill();
    }
  }

  /* ======================================================================== ADA SOKAĞI */
  var KOSK_PEMBE = '#E8B2AE', BEYAZ = '#FFF4E6', PANJUR = '#9DB0A0';

  /* ahşap oya (köşk saçağının dantel süsü) */
  function oya(c, x0, x1, y, h, col) {
    var n = Math.max(1, Math.round((x1 - x0) / 18)), w = (x1 - x0) / n;
    c.fillStyle = col;
    c.fillRect(x0, y, x1 - x0, 5);
    for (var i = 0; i < n; i++) {
      var cx = x0 + w * (i + 0.5);
      c.beginPath(); c.moveTo(cx - w / 2, y + 4); c.quadraticCurveTo(cx - w / 2, y + h, cx, y + h); c.quadraticCurveTo(cx + w / 2, y + h, cx + w / 2, y + 4); c.fill();
    }
    c.fillStyle = 'rgba(90,50,60,0.28)';
    for (i = 0; i < n; i++) { elips(c, x0 + w * (i + 0.5), y + h * 0.55, 2.6, 2.6); c.fill(); }
    c.fillStyle = 'rgba(80,40,52,0.12)'; c.fillRect(x0, y + h, x1 - x0, 4);
  }
  /* tornalı beyaz korkuluk */
  function korkuluk(c, x0, x1, yUst, yAlt, col) {
    col = col || BEYAZ;
    var n = Math.max(1, Math.round((x1 - x0) / 15));
    for (var i = 0; i <= n; i++) {
      var bx = x0 + i * (x1 - x0) / n;
      c.beginPath(); c.moveTo(bx - 3.5, yUst + 6); c.quadraticCurveTo(bx - 7, (yUst + yAlt) / 2, bx - 3, yAlt - 4); c.lineTo(bx + 3, yAlt - 4); c.quadraticCurveTo(bx + 7, (yUst + yAlt) / 2, bx + 3.5, yUst + 6); c.closePath();
      c.fillStyle = hg(c, bx - 7, bx + 7, [lit(col, 0.2), col, dk(col, 0.16)]); c.fill();
    }
    kutu(c, x0 - 6, yUst - 2, x1 - x0 + 12, 9, 4, col, { icsiz: true });
    kutu(c, x0 - 4, yAlt - 5, x1 - x0 + 8, 7, 3, dk(col, 0.05), { icsiz: true });
  }
  function direk(c, x, y0, y1, col) {
    col = col || BEYAZ;
    c.fillStyle = hg(c, x - 8, x + 8, [lit(col, 0.2), col, dk(col, 0.18)]);
    c.fillRect(x - 6, y0, 12, y1 - y0);
    kutu(c, x - 10, y0, 20, 10, 3, col, { icsiz: true });
    kutu(c, x - 10, y1 - 12, 20, 12, 3, col, { icsiz: true });
    for (var k = 0; k < 2; k++) { kure(c, x, y0 + 26 + k * ((y1 - y0) - 60), 7.5, col, 0.6); }
  }
  /* begonvil kümesi: kâğıt gibi mor-pembe çiçek yığını */
  var BEGONVIL = ['#C0559F', '#CF6CB2', '#DC86C2', '#A9468C', '#EAA6D4'];
  function begonvilKume(c, x, y, r, R) {
    for (var i = 0; i < 5; i++) yaprakKume(c, x + (R() - 0.5) * r * 1.2, y + (R() - 0.5) * r * 0.7, r * 0.34, i % 2 ? '#6F8A66' : '#86A076', R() * 6);
    for (i = 0; i < 13; i++) {
      var a = R() * TAU, d = Math.sqrt(R()) * r * 0.85, px = x + Math.cos(a) * d, py = y + Math.sin(a) * d * 0.7, pr = r * (0.1 + R() * 0.05);
      var col = BEGONVIL[Math.floor(R() * 4)];
      /* üç kâğıt yaprak + ortada krem çiçekçik */
      for (var j = 0; j < 3; j++) { var b = j / 3 * TAU + a; kure(c, px + Math.cos(b) * pr * 0.75, py + Math.sin(b) * pr * 0.75, pr, j === 0 ? lit(col, 0.12) : col, 0.6); }
      c.fillStyle = '#FBF0DA'; c.beginPath(); c.arc(px, py, pr * 0.28, 0, TAU); c.fill();
    }
  }
  function begonvilDuvar(c) {
    var R = rastgele(303), i;
    /* duvar: sıvalı taş, yer yer görünen taşlar */
    golge(c, 440, 654, 220, 10, 0.25);
    kutu(c, 236, 470, 400, 186, 4, '#EAD5B6', { ust: 0.08 });
    for (i = 0; i < 26; i++) {
      var sx = 250 + R() * 370, sy = 490 + R() * 150, sw = 18 + R() * 26, sh = 10 + R() * 8;
      rr(c, sx, sy, sw, sh, 5); c.fillStyle = mix('#D2B796', '#C7A4A0', R() * 0.5); c.fill();
      c.fillStyle = 'rgba(255,248,232,0.35)'; rr(c, sx + 3, sy + 1.5, sw - 6, sh * 0.35, 3); c.fill();
    }
    for (i = 0; i < 40; i++) { c.fillStyle = 'rgba(190,150,120,' + (0.05 + R() * 0.06) + ')'; elips(c, 250 + R() * 370, 480 + R() * 160, 6 + R() * 12, 3 + R() * 4); c.fill(); }
    kutu(c, 228, 460, 416, 18, 6, '#DCC2A0', { icsiz: true });
    c.fillStyle = 'rgba(70,40,50,0.14)'; c.fillRect(236, 478, 400, 8);
    /* küçük kemerli bahçe kapısı (sağda) */
    golge(c, 590, 654, 50, 6, 0.25);
    kutu(c, 548, 512, 80, 144, 40, '#E6CDA9', { icsiz: true });
    c.save(); rr(c, 558, 522, 60, 134, 30); c.clip();
    c.fillStyle = vg(c, 522, 656, ['#B48C76', '#9C7462']); c.fillRect(558, 522, 60, 134);
    c.strokeStyle = 'rgba(80,46,40,0.3)'; c.lineWidth = 2;
    for (i = 1; i < 4; i++) { c.beginPath(); c.moveTo(558 + i * 15, 522); c.lineTo(558 + i * 15, 656); c.stroke(); }
    c.fillStyle = 'rgba(255,236,210,0.14)'; c.fillRect(558, 522, 10, 134);
    c.restore();
    kure(c, 608, 594, 4, '#E3BA6C');
    /* begonvil gövdesi: duvarın solundan yükselir */
    c.strokeStyle = '#7E5E4A'; c.lineCap = 'round'; c.lineWidth = 9;
    c.beginPath(); c.moveTo(262, 652); c.bezierCurveTo(250, 590, 290, 540, 300, 470); c.stroke();
    c.lineWidth = 6; c.beginPath(); c.moveTo(298, 490); c.quadraticCurveTo(360, 440, 420, 430); c.moveTo(300, 476); c.quadraticCurveTo(330, 420, 300, 400); c.stroke();
    /* duvar üstündeki ana yığın ve aşağı sarkan dallar */
    var yig = [[300, 432, 46], [350, 408, 52], [410, 400, 56], [468, 412, 50], [520, 436, 42], [262, 470, 36], [380, 446, 44], [450, 452, 40], [500, 470, 30], [326, 468, 34]];
    for (i = 0; i < yig.length; i++) begonvilKume(c, yig[i][0], yig[i][1], yig[i][2], R);
    var sark = [[300, 500, 28], [306, 540, 24], [296, 578, 20], [436, 492, 26], [446, 528, 22], [440, 562, 18], [520, 496, 22], [512, 528, 16]];
    for (i = 0; i < sark.length; i++) begonvilKume(c, sark[i][0], sark[i][1], sark[i][2], R);
    /* yere dökülmüş birkaç yaprak */
    for (i = 0; i < 12; i++) { c.fillStyle = rgba(BEGONVIL[i % 4], 0.8); c.save(); c.translate(250 + R() * 360, 662 + R() * 14); c.rotate(R() * 3); elips(c, 0, 0, 5, 2.6); c.fill(); c.restore(); }
  }
  function kosk(c) {
    var R = rastgele(404), i;
    var X0 = 650, X1 = 1120;
    /* --- kule (arkada, sağda) --- */
    kutu(c, 1004, 80, 112, 170, 6, mix(KOSK_PEMBE, '#D9A6A8', 0.4), { ust: 0.1 });
    c.strokeStyle = 'rgba(120,70,70,0.13)'; c.lineWidth = 2;
    for (var yy = 96; yy < 250; yy += 13) { c.beginPath(); c.moveTo(1006, yy); c.lineTo(1114, yy); c.stroke(); }
    for (i = 0; i < 2; i++) pencere(c, 1024 + i * 46, 110, 26, 58, { kemer: true, cerceve: BEYAZ, pervazsiz: true });
    kutu(c, 994, 68, 132, 16, 5, BEYAZ, { icsiz: true });
    oya(c, 998, 1122, 82, 12, BEYAZ);
    c.beginPath(); c.moveTo(990, 72); c.lineTo(1060, -8); c.lineTo(1130, 72); c.closePath();
    c.fillStyle = hg(c, 990, 1130, ['#C98470', '#B5705E', '#9A5C50']); c.fill();
    c.save(); c.clip(); kiremitSirasi(c, 990, 1130, -10, 22, '#C98470', 5); c.fillStyle = hg(c, 990, 1130, ['rgba(255,240,220,0.12)', 'rgba(70,30,40,0.0)', 'rgba(70,30,40,0.2)']); c.fillRect(990, -10, 140, 84); c.restore();
    kure(c, 1060, -12, 7, '#D8B070');
    c.strokeStyle = '#6E5468'; c.lineWidth = 3; c.beginPath(); c.moveTo(1060, -16); c.lineTo(1060, -78); c.stroke();
    kure(c, 1060, -80, 4, '#D8B070');
    /* --- çatı (kırma) --- */
    golge(c, 885, 244, 280, 14, 0.25);
    c.beginPath(); c.moveTo(626, 232); c.lineTo(760, 146); c.lineTo(1010, 146); c.lineTo(1144, 232); c.closePath();
    c.fillStyle = '#A9624F'; c.fill();
    c.save(); c.clip(); kiremitSirasi(c, 620, 1150, 140, 26, '#C98470', 5);
    c.fillStyle = vg(c, 146, 232, ['rgba(255,240,220,0.12)', 'rgba(80,40,50,0.12)']); c.fillRect(620, 140, 530, 96);
    c.fillStyle = hg(c, 626, 1144, ['rgba(255,236,210,0.12)', 'rgba(0,0,0,0)', 'rgba(70,30,50,0.14)']); c.fillRect(620, 140, 530, 96); c.restore();
    kutu(c, 754, 140, 262, 10, 5, '#B06A55', { icsiz: true });
    /* çatı bacası */
    kutu(c, 790, 104, 34, 52, 4, '#D9A69A');
    kutu(c, 784, 98, 46, 10, 4, '#9C6E5C', { icsiz: true });
    /* --- gövde --- */
    kutu(c, X0, 236, X1 - X0, 366, 4, KOSK_PEMBE, { ust: 0.1, alt: 0.06 });
    c.strokeStyle = 'rgba(140,70,80,0.14)'; c.lineWidth = 2;
    for (yy = 250; yy < 600; yy += 14) { c.beginPath(); c.moveTo(X0 + 3, yy); c.lineTo(X1 - 3, yy); c.stroke(); }
    c.strokeStyle = 'rgba(255,240,230,0.16)'; c.lineWidth = 1.5;
    for (yy = 251.5; yy < 600; yy += 14) { c.beginPath(); c.moveTo(X0 + 3, yy); c.lineTo(X1 - 3, yy); c.stroke(); }
    /* köşe pervazları */
    c.fillStyle = BEYAZ; c.fillRect(X0, 236, 10, 366); c.fillRect(X1 - 10, 236, 10, 366); c.fillRect(992, 236, 10, 366);
    /* saçak + oya */
    sacakGolge(c, X0, 240, X1 - X0, 40, 0.3);
    kutu(c, 628, 222, 516, 18, 6, BEYAZ, { icsiz: true });
    oya(c, 634, 1138, 238, 14, BEYAZ);
    /* üst kat: balkon kapıları (verandanın üstü) ve sağda panjurlu pencere */
    for (i = 0; i < 3; i++) pencere(c, 700 + i * 98, 282, 52, 124, { cerceve: BEYAZ, pervazsiz: true, panjur: i === 1 ? null : PANJUR });
    pencere(c, 1032, 290, 50, 92, { cerceve: BEYAZ, panjur: PANJUR });
    /* kat kuşağı = veranda çatısı / balkon döşemesi */
    golge(c, 820, 446, 190, 10, 0.2);
    kutu(c, X0 - 8, 418, 352, 20, 5, BEYAZ, { icsiz: true });
    korkuluk(c, X0 + 4, 990, 384, 420);
    kutu(c, 994, 424, 126, 12, 4, BEYAZ, { icsiz: true });
    /* veranda içi: gölgeli duvar */
    c.save(); c.beginPath(); c.rect(X0 + 10, 438, 330, 164); c.clip();
    c.fillStyle = 'rgba(90,46,64,0.2)'; c.fillRect(X0, 438, 340, 164);
    sacakGolge(c, X0, 438, 340, 70, 0.32);
    c.restore();
    oya(c, X0 - 4, 994, 438, 12, BEYAZ);
    /* veranda arkası: sol pencere, kapı */
    pencere(c, 686, 470, 58, 82, { cerceve: BEYAZ, panjur: null, pervazsiz: true });
    /* çift kanatlı kapı ve yelpaze camı */
    kutu(c, 818, 462, 84, 140, 42, BEYAZ, { icsiz: true });
    c.save(); rr(c, 826, 470, 68, 132, 34); c.clip();
    c.fillStyle = vg(c, 470, 602, ['#93A99C', '#7E968A']); c.fillRect(826, 470, 68, 132);
    c.beginPath(); c.arc(860, 504, 34, Math.PI, 0); c.closePath(); c.fillStyle = vg(c, 470, 504, ['#FFE6B4', '#F0C08A']); c.fill();
    c.strokeStyle = BEYAZ; c.lineWidth = 2.5;
    for (i = 0; i < 5; i++) { var a = Math.PI + (i + 0.5) / 5 * Math.PI; c.beginPath(); c.moveTo(860, 504); c.lineTo(860 + Math.cos(a) * 34, 504 + Math.sin(a) * 34); c.stroke(); }
    c.fillStyle = BEYAZ; c.fillRect(826, 503, 68, 4); c.fillRect(858, 504, 4, 98);
    kutu(c, 832, 516, 22, 76, 4, '#86A092', { icsiz: true, isik: 0.14 }); kutu(c, 866, 516, 22, 76, 4, '#86A092', { icsiz: true, isik: 0.14 });
    c.restore();
    kure(c, 852, 560, 3.5, '#E3BA6C'); kure(c, 868, 560, 3.5, '#E3BA6C');
    /* veranda direkleri */
    direk(c, X0 + 12, 438, 600); direk(c, 790, 438, 600); direk(c, 930, 438, 600); direk(c, 990, 438, 600);
    /* asılı fener (veranda noktası) */
    c.strokeStyle = '#6E5468'; c.lineWidth = 2; c.beginPath(); c.moveTo(860, 450); c.lineTo(860, 466); c.stroke();
    kutu(c, 848, 464, 24, 7, 3, '#6E5468', { icsiz: true });
    c.beginPath(); c.moveTo(849, 471); c.lineTo(845, 500); c.lineTo(875, 500); c.lineTo(871, 471); c.closePath();
    c.fillStyle = vg(c, 471, 500, ['#FFF3CC', '#F6CF88']); c.fill(); c.strokeStyle = '#6E5468'; c.lineWidth = 2; c.stroke();
    kutu(c, 843, 499, 34, 7, 3, '#6E5468', { icsiz: true });
    /* sağ bölüm (veranda dışı): uzun pencere ve çiçek kutusu */
    pencere(c, 1030, 468, 52, 96, { cerceve: BEYAZ, panjur: PANJUR, pervazsiz: true });
    kutu(c, 1014, 566, 84, 18, 5, '#C9876C', { icsiz: true });
    for (i = 0; i < 9; i++) kure(c, 1020 + i * 9 + R() * 3, 562 - R() * 6, 7, i % 2 ? '#86A17E' : '#9AB28E', 0.6);
    for (i = 0; i < 7; i++) kure(c, 1022 + i * 11 + R() * 4, 556 - R() * 8, 5, R() < 0.5 ? '#E59BB0' : '#FBEFE2', 0.6);
    /* taş temel ve veranda döşemesi */
    kutu(c, X0 - 10, 596, X1 - X0 + 20, 60, 4, '#E4D2BA', { ust: 0.1 });
    c.strokeStyle = 'rgba(140,110,90,0.25)'; c.lineWidth = 2;
    for (i = 0; i < 14; i++) { var bx = X0 + 10 + i * 34 + (i % 2) * 8; c.beginPath(); c.moveTo(bx, 616); c.lineTo(bx, 654); c.stroke(); }
    c.beginPath(); c.moveTo(X0 - 8, 616); c.lineTo(X1 + 8, 616); c.stroke();
    kutu(c, X0 - 6, 592, 352, 10, 4, '#D8BC9C', { icsiz: true });
    /* veranda korkuluğu (merdiven boşluğu ortada) */
    korkuluk(c, X0 + 18, 812, 548, 594);
    korkuluk(c, 908, 986, 548, 594);
    /* merdiven */
    for (i = 0; i < 3; i++) kutu(c, 812 - i * 8, 600 + i * 19, 96 + i * 16, 19, 3, mix('#EADCC6', '#D6C1A4', i * 0.3), { icsiz: true });
    kure(c, 812, 540, 7, BEYAZ, 0.6); kure(c, 908, 540, 7, BEYAZ, 0.6);
    /* eğrelti saksısı */
    kutu(c, 944, 560, 34, 34, 8, '#C9876C');
    for (i = 0; i < 9; i++) { c.save(); c.translate(961, 562); c.rotate(-1.4 + i * 0.35); c.fillStyle = i % 2 ? '#7E9A72' : '#93AE83'; elips(c, 0, -20, 6, 22); c.fill(); c.restore(); }
  }
  /* sallanan sandalye (canlı): veranda sol köşesi */
  function sallananSandalye(c, x, yz, a) {
    c.save(); c.translate(x, yz); c.rotate(a);
    var ah = '#B98A64';
    c.strokeStyle = dk(ah, 0.2); c.lineWidth = 5; c.lineCap = 'round';
    c.beginPath(); c.moveTo(-34, -6); c.quadraticCurveTo(0, 6, 34, -8); c.stroke();
    c.strokeStyle = ah; c.lineWidth = 5;
    c.beginPath(); c.moveTo(-22, -2); c.lineTo(-20, -34); c.moveTo(18, -2); c.lineTo(16, -34); c.stroke();
    kutu(c, -26, -40, 48, 10, 4, ah, { icsiz: true });
    c.beginPath(); c.moveTo(-22, -38); c.lineTo(-30, -84); c.moveTo(-6, -38); c.lineTo(-12, -86); c.stroke();
    kutu(c, -34, -92, 28, 8, 4, ah, { icsiz: true });
    kutu(c, -28, -78, 18, 36, 7, '#E7C2B4', { icsiz: true });
    kutu(c, -22, -46, 40, 9, 4, '#EBCBBE', { icsiz: true });
    c.restore();
  }
  function dondurmaArabasi(c, x, yz) {
    var i, R = rastgele(505);
    var tek = function (tx) {
      c.fillStyle = '#6E5468'; c.beginPath(); c.arc(tx, yz - 28, 28, 0, TAU); c.fill();
      kure(c, tx, yz - 28, 21, '#F1E2CB', 0.6);
      c.strokeStyle = '#B59A84'; c.lineWidth = 3;
      for (var k = 0; k < 4; k++) { var a = k * Math.PI / 4; c.beginPath(); c.moveTo(tx - Math.cos(a) * 19, yz - 28 - Math.sin(a) * 19); c.lineTo(tx + Math.cos(a) * 19, yz - 28 + Math.sin(a) * 19); c.stroke(); }
      kure(c, tx, yz - 28, 5, '#6E5468');
    };
    /* direkler */
    c.fillStyle = '#C9B4A0'; c.fillRect(x - 86, 436, 6, 90); c.fillRect(x + 80, 436, 6, 90);
    /* gövde: krem, nane ve şeftali kuşaklı */
    kutu(c, x - 96, yz - 150, 192, 100, 12, '#F7E8D0');
    c.save(); rr(c, x - 96, yz - 150, 192, 100, 12); c.clip();
    c.fillStyle = '#A8D1C2'; c.fillRect(x - 96, yz - 126, 192, 12);
    c.fillStyle = '#F2B49C'; c.fillRect(x - 96, yz - 74, 192, 12);
    c.fillStyle = hg(c, x - 96, x + 96, ['rgba(255,250,235,0.25)', 'rgba(255,250,235,0)', 'rgba(60,35,55,0.12)']); c.fillRect(x - 96, yz - 150, 192, 100);
    c.restore();
    /* önde boyalı külah resmi */
    c.fillStyle = '#FFF6E6'; elips(c, x, yz - 94, 26, 16); c.fill();
    c.beginPath(); c.moveTo(x - 9, yz - 96); c.lineTo(x + 9, yz - 96); c.lineTo(x, yz - 78); c.closePath(); c.fillStyle = '#D9A36A'; c.fill();
    kure(c, x - 5, yz - 101, 7, '#F2A9B8', 0.6); kure(c, x + 5, yz - 101, 7, '#BFD69C', 0.6); kure(c, x, yz - 109, 7, '#FBEBD0', 0.6);
    /* tezgâh ve dondurma kapları */
    kutu(c, x - 104, yz - 160, 208, 14, 6, '#C99A72', { icsiz: true });
    var top = ['#F2A9B8', '#FBEBCF', '#BFD49A', '#A0705A'];
    for (i = 0; i < 4; i++) {
      var kx = x - 66 + i * 44;
      kutu(c, kx - 18, yz - 172, 36, 14, 5, '#D8D2CC', { icsiz: true });
      kure(c, kx - 6, yz - 176, 11, top[i], 0.7); kure(c, kx + 7, yz - 176, 10, top[i], 0.7); kure(c, kx, yz - 184, 10, top[i], 0.7);
    }
    /* külahlık: ters külahlar */
    kutu(c, x + 98, yz - 150, 18, 60, 5, '#C99A72', { icsiz: true });
    for (i = 0; i < 3; i++) { c.beginPath(); c.moveTo(x + 100, yz - 146 + i * 16); c.lineTo(x + 114, yz - 146 + i * 16); c.lineTo(x + 107, yz - 160 + i * 16); c.closePath(); c.fillStyle = '#E0AE74'; c.fill(); }
    /* sap */
    c.strokeStyle = '#8D6A50'; c.lineWidth = 7; c.lineCap = 'round'; c.beginPath(); c.moveTo(x - 96, yz - 80); c.lineTo(x - 134, yz - 92); c.stroke();
    tek(x - 58); tek(x + 58);
    /* tente: şeftali-krem çizgili, fistolu */
    var n = 8, x0 = x - 108, x1 = x + 108, w = (x1 - x0) / n;
    c.beginPath(); c.moveTo(x0, 438); c.quadraticCurveTo(x, 384, x1, 438); c.closePath();
    c.fillStyle = '#F6E2CC'; c.fill();
    for (i = 0; i < n; i++) {
      var a = x0 + i * w, col = i % 2 ? '#F1B29C' : '#FFF2DE';
      c.fillStyle = vg(c, 420, 452, [lit(col, 0.1), dk(col, 0.06)]);
      c.beginPath(); c.moveTo(a, 438); c.lineTo(a + w, 438); c.lineTo(a + w, 446); c.arc(a + w / 2, 446, w / 2, 0, Math.PI); c.closePath(); c.fill();
      c.beginPath(); c.moveTo(x + (a - x) * 0.05, 392); c.lineTo(a, 438); c.lineTo(a + w, 438); c.lineTo(x + (a + w - x) * 0.05, 392); c.closePath(); c.fill();
    }
    c.fillStyle = 'rgba(255,250,240,0.3)'; c.beginPath(); c.moveTo(x0, 438); c.quadraticCurveTo(x - 40, 400, x, 392); c.lineTo(x, 400); c.quadraticCurveTo(x - 40, 408, x0 + 10, 438); c.fill();
    sacakGolge(c, x - 96, 454, 192, 20, 0.18);
    /* tepede kocaman külah */
    c.beginPath(); c.moveTo(x - 20, 362); c.lineTo(x + 20, 362); c.lineTo(x, 404); c.closePath();
    c.fillStyle = hg(c, x - 20, x + 20, ['#EBC08A', '#D9A36A', '#B98250']); c.fill();
    c.strokeStyle = 'rgba(140,90,50,0.45)'; c.lineWidth = 1.5;
    for (i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(x + i * 8 - 4, 362); c.lineTo(x + i * 3 + 6, 392); c.stroke(); c.beginPath(); c.moveTo(x + i * 8 + 4, 362); c.lineTo(x + i * 3 - 6, 392); c.stroke(); }
    kure(c, x - 9, 354, 14, '#F2A9B8', 0.8); kure(c, x + 10, 354, 14, '#BFD69C', 0.8); kure(c, x, 338, 14, '#FBEBD0', 0.8);
  }
  function bisiklet(c, fx, yz, col, s) {
    s = s || 1;
    var r = 40 * s, wy = yz - r, bx = fx + 136 * s;
    var tek = function (tx) {
      c.strokeStyle = '#5E4A5C'; c.lineWidth = 7 * s; c.beginPath(); c.arc(tx, wy, r - 3 * s, 0, TAU); c.stroke();
      c.strokeStyle = '#E3D6CC'; c.lineWidth = 2 * s; c.beginPath(); c.arc(tx, wy, r - 8 * s, 0, TAU); c.stroke();
      c.strokeStyle = 'rgba(214,202,194,0.85)'; c.lineWidth = 1.2 * s;
      for (var k = 0; k < 8; k++) { var a = k / 8 * Math.PI; c.beginPath(); c.moveTo(tx - Math.cos(a) * (r - 8 * s), wy - Math.sin(a) * (r - 8 * s)); c.lineTo(tx + Math.cos(a) * (r - 8 * s), wy + Math.sin(a) * (r - 8 * s)); c.stroke(); }
      kure(c, tx, wy, 5 * s, '#BDB0AA');
      c.strokeStyle = dk(col, 0.05); c.lineWidth = 4 * s; c.beginPath(); c.arc(tx, wy, r + 3 * s, Math.PI * 1.08, Math.PI * 1.9); c.stroke();
    };
    tek(fx); tek(bx);
    var hx0 = fx + 16 * s, hy = wy - 72 * s, alt = { x: fx + 78 * s, y: wy + 2 * s }, sel = { x: bx - 26 * s, y: wy - 70 * s };
    c.lineCap = 'round'; c.lineJoin = 'round';
    c.strokeStyle = col; c.lineWidth = 8 * s;
    c.beginPath(); c.moveTo(hx0, hy + 8 * s); c.quadraticCurveTo(fx + 40 * s, wy - 4 * s, alt.x, alt.y); c.stroke();
    c.beginPath(); c.moveTo(alt.x, alt.y); c.lineTo(bx, wy); c.lineTo(sel.x, sel.y); c.lineTo(alt.x, alt.y); c.stroke();
    c.beginPath(); c.moveTo(fx, wy); c.lineTo(hx0, hy); c.stroke();
    c.strokeStyle = 'rgba(255,248,240,0.35)'; c.lineWidth = 2.5 * s;
    c.beginPath(); c.moveTo(hx0 - 2 * s, hy + 6 * s); c.quadraticCurveTo(fx + 38 * s, wy - 7 * s, alt.x, alt.y - 3 * s); c.stroke();
    /* zincir dişlisi ve pedal */
    kure(c, alt.x, alt.y, 9 * s, '#BDB0AA'); c.strokeStyle = '#8A7884'; c.lineWidth = 4 * s; c.beginPath(); c.moveTo(alt.x, alt.y); c.lineTo(alt.x + 12 * s, alt.y + 14 * s); c.stroke();
    /* sele */
    c.strokeStyle = '#8A7884'; c.lineWidth = 4 * s; c.beginPath(); c.moveTo(sel.x, sel.y); c.lineTo(sel.x - 2 * s, sel.y - 12 * s); c.stroke();
    c.fillStyle = '#7E5E52'; c.beginPath(); c.ellipse(sel.x - 2 * s, sel.y - 15 * s, 16 * s, 6 * s, 0.05, 0, TAU); c.fill();
    /* gidon */
    c.strokeStyle = '#8A7884'; c.lineWidth = 4 * s; c.beginPath(); c.moveTo(hx0, hy); c.lineTo(hx0 + 4 * s, hy - 18 * s); c.quadraticCurveTo(hx0 + 22 * s, hy - 24 * s, hx0 + 34 * s, hy - 14 * s); c.stroke();
    c.strokeStyle = '#7E5E52'; c.lineWidth = 6 * s; c.beginPath(); c.moveTo(hx0 + 28 * s, hy - 16 * s); c.lineTo(hx0 + 38 * s, hy - 12 * s); c.stroke();
    /* arka sepetlik */
    c.strokeStyle = '#8A7884'; c.lineWidth = 3 * s; c.beginPath(); c.moveTo(bx - 8 * s, wy - r - 8 * s); c.lineTo(bx + 30 * s, wy - r - 8 * s); c.moveTo(bx + 24 * s, wy - r - 8 * s); c.lineTo(bx, wy); c.stroke();
  }
  function sepet(c, x, y, w, h, R) {
    kutu(c, x - w / 2, y, w, h, 6, '#C9A274', { icsiz: true });
    c.strokeStyle = 'rgba(120,80,50,0.35)'; c.lineWidth = 1.5;
    for (var i = 1; i < 4; i++) { c.beginPath(); c.moveTo(x - w / 2 + 2, y + i * h / 4); c.lineTo(x + w / 2 - 2, y + i * h / 4); c.stroke(); }
    for (i = 1; i < 6; i++) { c.beginPath(); c.moveTo(x - w / 2 + i * w / 6, y + 2); c.lineTo(x - w / 2 + i * w / 6, y + h - 2); c.stroke(); }
    for (i = 0; i < 7; i++) kure(c, x - w / 2 + 6 + R() * (w - 12), y - 2 - R() * 8, 7, i % 2 ? '#86A17E' : '#9AB28E', 0.6);
    for (i = 0; i < 6; i++) kure(c, x - w / 2 + 6 + R() * (w - 12), y - 6 - R() * 10, 5.5, ['#E59BB0', '#FBEFE2', '#D9A6D0'][i % 3], 0.6);
    kutu(c, x - w / 2 - 2, y - 3, w + 4, 6, 3, '#B98E62', { icsiz: true });
  }
  /* sağdaki yamaç: aşağı inen bahçeler, küçük evler */
  function yamac(c) {
    var R = rastgele(606), i;
    c.fillStyle = vg(c, 420, 660, ['#B7BE9C', '#A9B48F', '#9DAA86']);
    c.beginPath(); c.moveTo(1110, 660); c.lineTo(1110, 560); c.bezierCurveTo(1250, 540, 1400, 470, 1620, 452); c.lineTo(1620, 660); c.closePath(); c.fill();
    var ev = [[1250, 548, '#F1E2CE'], [1360, 512, '#EBCFC6'], [1480, 490, '#F2E4D2'], [1560, 474, '#E3D0D8']];
    for (i = 0; i < ev.length; i++) {
      var e = ev[i], ew = 52 + (i % 2) * 14;
      c.fillStyle = mix(e[2], '#D3C3CC', 0.25); c.fillRect(e[0], e[1] - 30, ew, 34);
      c.fillStyle = mix('#C48A78', '#D3BFCC', 0.3); c.beginPath(); c.moveTo(e[0] - 6, e[1] - 28); c.lineTo(e[0] + ew / 2, e[1] - 46); c.lineTo(e[0] + ew + 6, e[1] - 28); c.fill();
      c.fillStyle = 'rgba(150,120,140,0.45)'; c.fillRect(e[0] + 10, e[1] - 20, 8, 10); c.fillRect(e[0] + ew - 18, e[1] - 20, 8, 10);
    }
    for (i = 0; i < 22; i++) { var px = 1130 + R() * 480, py = 640 - R() * 120 - (px - 1110) * 0.22; yaprakKume(c, px, py, 12 + R() * 12, mix('#7F9673', '#B4BDA0', R() * 0.5), R() * 6); }
    /* serviler */
    [[1200, 560, 90], [1440, 500, 110], [1530, 486, 80]].forEach(function (sv) {
      c.fillStyle = mix('#6F856A', '#B9B4A6', 0.25); c.beginPath(); c.moveTo(sv[0], sv[1] - sv[2]); c.quadraticCurveTo(sv[0] + 16, sv[1] - sv[2] * 0.5, sv[0] + 9, sv[1]); c.lineTo(sv[0] - 9, sv[1]); c.quadraticCurveTo(sv[0] - 16, sv[1] - sv[2] * 0.5, sv[0], sv[1] - sv[2]); c.fill();
    });
  }
  function yolAda(c) {
    var R = rastgele(707), i;
    /* yaya kaldırımı: yuvarlak taşlar */
    c.fillStyle = vg(c, 650, 684, ['#DCC8A8', '#CDB592']); c.fillRect(0, 650, W, 34);
    for (var x = -10; x < W; x += 22 + R() * 8) {
      var w = 18 + R() * 10; rr(c, x, 654 + R() * 3, w, 11, 5); c.fillStyle = mix('#E2CFB0', '#C9AD8E', R() * 0.6); c.fill();
      rr(c, x + 3 + R() * 8, 667 + R() * 2, w, 11, 5); c.fillStyle = mix('#DCC6A4', '#C4A686', R() * 0.6); c.fill();
    }
    c.fillStyle = 'rgba(78,48,62,0.16)'; c.fillRect(0, 650, W, 6);
    kutu(c, -10, 680, W + 20, 10, 4, '#D8C2A2', { icsiz: true });
    /* arnavut kaldırımı: sıcak, sakin tonlu taşlar */
    kaldirim(c, 690, ALT, '#DFC9A6', '#C7AA86', 15);
    c.fillStyle = 'rgba(78,48,62,0.12)'; c.fillRect(0, 690, W, 8);
    /* kenarda çam iğneleri ve birkaç çakıl */
    for (i = 0; i < 70; i++) {
      var nx = (i < 40 ? R() * 420 : 1180 + R() * 420), ny = 700 + R() * 420;
      c.strokeStyle = 'rgba(150,110,80,0.35)'; c.lineWidth = 1.4; c.save(); c.translate(nx, ny); c.rotate(R() * 3); c.beginPath(); c.moveTo(-7, 0); c.lineTo(7, 0); c.moveTo(-7, 0); c.lineTo(5, 4); c.stroke(); c.restore();
    }
    for (i = 0; i < 16; i++) kure(c, R() * W, 720 + R() * 400, 3 + R() * 3, mix('#C9B4A0', '#B4A196', R()), 0.8);
  }
  function kaldirim(c, y0, y1, a, b, tohum) {
    c.fillStyle = vg(c, y0, y1, [a, b]); c.fillRect(0, y0, W, y1 - y0);
    var R = rastgele(tohum || 3), y = y0, sira = 0;
    var TON = ['#FFF3DC', '#FFF3DC', '#A08A7C', '#C99478', '#B4A0AA', '#E2C08E'];
    while (y < y1) {
      var h = (13 + (y - y0) * 0.06) * (0.9 + R() * 0.2), w = h * 1.7, x = (sira % 2) * w * 0.5 - w * R();
      while (x < W) {
        var ww = w * (0.62 + R() * 0.7), tt = Math.min(1, (y - y0) / 340);
        var tas = mix(mix(a, b, tt), TON[Math.floor(R() * TON.length)], 0.04 + R() * 0.1);
        rr(c, x + 2, y + 3, ww - 4, h - 3, h * 0.42); c.fillStyle = 'rgba(96,62,56,' + (0.08 + tt * 0.05) + ')'; c.fill();
        rr(c, x + 2, y + 1.5, ww - 4, h - 4, h * 0.42);
        c.fillStyle = tas; c.fill();
        c.fillStyle = 'rgba(255,248,232,' + (0.13 - tt * 0.04 + R() * 0.05) + ')'; rr(c, x + 5, y + 2.5, ww - 12, h * 0.3, h * 0.2); c.fill();
        x += ww;
      }
      y += h; sira++;
    }
    c.fillStyle = vg(c, y0, y1, ['rgba(250,232,205,0.26)', 'rgba(250,232,205,0.08)']); c.fillRect(0, y0, W, y1 - y0);
  }
  /* izYeri: yumuşak, nemli toprak (iz kalır); yanında bir çam kozalağı */
  function nemliToprak(c, x, y, rx, ry) {
    var R = rastgele(808), i;
    golge(c, x + 4, y + 4, rx + 24, ry + 10, 0.12);
    c.fillStyle = '#C9A882'; elips(c, x, y, rx + 14, ry + 7); c.fill();
    c.fillStyle = '#B48E6A'; elips(c, x, y, rx + 7, ry + 4); c.fill();
    c.fillStyle = vg(c, y - ry, y + ry, ['#93704F', '#A07B58']); elips(c, x, y + 1, rx, ry); c.fill();
    c.fillStyle = 'rgba(255,240,220,0.18)'; elips(c, x - rx * 0.3, y - ry * 0.35, rx * 0.5, ry * 0.25); c.fill();
    for (i = 0; i < 16; i++) { var a = R() * TAU, d = R(); c.fillStyle = R() < 0.5 ? 'rgba(80,56,40,0.3)' : 'rgba(220,190,150,0.3)'; elips(c, x + Math.cos(a) * rx * d, y + Math.sin(a) * ry * d, 3 + R() * 3, 1.4); c.fill(); }
    kure(c, x - rx - 6, y + 2, 4, '#B4A196', 0.8);
    /* kozalak */
    var kx = x + rx + 16, ky = y - 2;
    golge(c, kx + 4, ky + 9, 18, 5, 0.3);
    c.save(); c.translate(kx, ky); c.rotate(-0.35);
    c.fillStyle = '#8A6248'; elips(c, 0, 0, 16, 10); c.fill();
    for (i = 0; i < 4; i++) for (var j = 0; j < 3; j++) { kure(c, -10 + i * 6.5, -5 + j * 5, 3.4, (i + j) % 2 ? '#A97B58' : '#966A4C', 0.7); }
    c.restore();
  }

  var ADA = {
    nokta: { kosk: { x: 860, y: 500 }, bisiklet: { x: 1416, y: 584 }, dondurmaci: { x: 1172, y: 492 }, begonvil: { x: 400, y: 448 }, toprak: { x: 620, y: 696 } },
    izYeri: 'toprak',
    kenar: '#6A5258',
    bulut: [[220, 70, 0.85, 4.2], [900, 40, 0.7, 3.3], [1420, 120, 0.95, 4.8]],
    arka: function (c) {
      gok(c);
      deniz(c, 430, 700);
      karsiAda(c, 760, 1500, 430, 78, 5, '#C4AFC0');
      karsiAda(c, -60, 520, 430, 30, 9, '#CFBEC8');
    },
    on: function (c) {
      var R = rastgele(101), i;
      yamac(c);
      /* sol: deniz manzaralı alçak taş korkuluk */
      kutu(c, -20, 586, 262, 70, 4, '#E6D3B6', { ust: 0.08 });
      for (i = 0; i < 9; i++) { rr(c, -10 + i * 30 + (i % 2) * 6, 604 + (i % 3) * 14, 22, 11, 5); c.fillStyle = mix('#D2B796', '#C7A4A0', (i % 3) * 0.2); c.fill(); }
      kutu(c, -26, 576, 274, 16, 6, '#DCC2A0', { icsiz: true });
      /* sol çam (gövde korkuluğun arkasından yükselir) */
      fistikCami(c, 120, 590, 176, 168, 560, 190, 7);
      /* begonvilli duvar */
      begonvilDuvar(c);
      /* sağdaki ikinci çam: yamaçtan */
      fistikCami(c, 1560, 600, 1508, 190, 440, 160, 23);
      /* köşk */
      golge(c, 885, 660, 300, 16, 0.25);
      kosk(c);
      /* köşk veranda noktası (fener + kapı + korkuluk) hafif konturla vurgulanır */
      kontur(c, 806, 446, 110, 150, function (k) {
        k.strokeStyle = '#6E5468'; k.lineWidth = 2; k.beginPath(); k.moveTo(860, 450); k.lineTo(860, 466); k.stroke();
        kutu(k, 848, 464, 24, 7, 3, '#6E5468', { icsiz: true });
        k.beginPath(); k.moveTo(849, 471); k.lineTo(845, 500); k.lineTo(875, 500); k.lineTo(871, 471); k.closePath();
        k.fillStyle = vg(k, 471, 500, ['#FFF3CC', '#F6CF88']); k.fill(); k.strokeStyle = '#6E5468'; k.lineWidth = 2; k.stroke();
        kutu(k, 843, 499, 34, 7, 3, '#6E5468', { icsiz: true });
        k.fillStyle = 'rgba(255,255,250,0.9)'; k.beginPath(); k.arc(853, 478, 2.4, 0, TAU); k.fill();
      }, true);
      /* yol ve kaldırım */
      yolAda(c);
      /* sokak lambası */
      parkFeneri(c, 1318, 672, '#6A5468');
      /* bisikletler: lambaya ve bahçe çitine yaslı */
      kutu(c, 1300, 590, 320, 10, 4, '#F2E6D2', { icsiz: true });
      for (i = 0; i < 12; i++) { var cx = 1312 + i * 26; c.beginPath(); c.moveTo(cx - 7, 676); c.lineTo(cx - 7, 578); c.lineTo(cx, 568); c.lineTo(cx + 7, 578); c.lineTo(cx + 7, 676); c.closePath(); c.fillStyle = hg(c, cx - 7, cx + 7, ['#FBF2E4', '#EADCC6', '#CDBBA4']); c.fill(); }
      kutu(c, 1300, 630, 320, 9, 4, '#F2E6D2', { icsiz: true });
      uzunGolge(c, 1450, 676, 220, 120, 0.16); golge(c, 1450, 678, 140, 10, 0.3);
      bisiklet(c, 1420, 668, mix('#E9A98C', '#D8C4CC', 0.18), 0.95);
      kontur(c, 1330, 470, 230, 214, function (k) {
        bisiklet(k, 1382, 676, '#A894C2', 1);
        sepet(k, 1386, 548, 52, 30, rastgele(909));
      });
      /* dondurma arabası */
      uzunGolge(c, 1172, 668, 200, 150, 0.18); golge(c, 1172, 670, 120, 12, 0.3);
      kontur(c, 1020, 320, 300, 360, function (k) { dondurmaArabasi(k, 1172, 670); });
      /* nemli toprak (iz yeri) */
      nemliToprak(c, 620, 698, 60, 14);
      /* çam kozalakları ve gölgeli köşe: Feza'nın arkası boş zemin */
      for (i = 0; i < 3; i++) { var gx = 40 + i * 90; golge(c, gx, 700 + i * 6, 40, 6, 0.1); }
      isikla(c, 660);
    },
    canli: function (c, t) {
      /* kule bayrağı: krem-şeftali flama, yavaşça dalgalanır */
      var fx = 1060, fy = -76, i;
      c.save(); c.beginPath(); c.moveTo(fx, fy);
      for (i = 0; i <= 10; i++) { var u = i / 10; c.lineTo(fx + u * 64, fy + 6 + u * 6 + Math.sin(t * 1.6 - u * 4) * 5 * u); }
      for (i = 10; i >= 0; i--) { var u2 = i / 10; c.lineTo(fx + u2 * 64, fy + 6 + u2 * 6 + Math.sin(t * 1.6 - u2 * 4) * 5 * u2 + (1 - u2) * 22 + 1); }
      c.closePath(); c.fillStyle = vg(c, fy, fy + 30, ['#FFF1DC', '#F1B49C']); c.fill(); c.restore();
      /* sallanan sandalye */
      sallananSandalye(c, 722, 596, Math.sin(t * 0.9) * 0.06);
      /* veranda feneri nefes alır */
      var n = 0.5 + 0.5 * Math.sin(t * 0.8);
      hale(c, 860, 486, 60, 0.18 + 0.08 * n);
      /* uzak denizde parıltılar */
      for (i = 0; i < 7; i++) {
        var k = (t * 0.25 + i * 0.37) % 1, gx = (i * 211 + 40) % 1600, gy = 440 + (i * 53) % 120;
        if (gx > 230 && gx < 1110 && gy > 440) continue;
        c.fillStyle = 'rgba(255,250,236,' + (0.6 * Math.sin(k * Math.PI)) + ')'; elips(c, gx, gy, 8 + 6 * k, 1.4); c.fill();
      }
      /* begonvilden süzülen taç yapraklar */
      for (i = 0; i < 4; i++) {
        var kk = (t * 0.05 + i / 4) % 1, x = 300 + i * 70 + Math.sin(kk * 8 + i) * 26 + kk * 60, y = 430 + kk * 250;
        var a = Math.min(1, kk * 8) * Math.min(1, (1 - kk) * 6);
        c.save(); c.globalAlpha = a * 0.9; c.translate(x, y); c.rotate(Math.sin(kk * 9 + i) * 1.2);
        c.fillStyle = BEGONVIL[i % 4]; elips(c, 0, 0, 6, 3.4); c.fill(); c.restore();
      }
      martilar(c, t, 300, 330);
    },
    gece: function (c, t, k) {
      c.save(); c.globalCompositeOperation = 'lighter';
      var n = 0.5 + 0.5 * Math.sin(t * 0.7), i;
      /* köşk pencereleri */
      var P = [[700, 282, 52, 124], [896, 282, 52, 124], [1032, 290, 50, 92], [686, 470, 58, 82], [1030, 468, 52, 96], [1024, 110, 26, 58], [1070, 110, 26, 58]];
      for (i = 0; i < P.length; i++) {
        var p = P[i]; c.fillStyle = 'rgba(255,196,110,' + (0.5 * k) + ')'; rr(c, p[0], p[1], p[2], p[3], 5); c.fill();
        hale(c, p[0] + p[2] / 2, p[1] + p[3] / 2, 90, 0.22 * k);
      }
      hale(c, 860, 486, 130, (0.45 + 0.1 * n) * k);
      hale(c, 1318, 432, 150, (0.42 + 0.08 * n) * k);
      /* dondurma arabasının ampul dizisi */
      for (i = 0; i < 7; i++) { var bx = 1080 + i * 30, by = 448 + Math.sin(i / 6 * Math.PI) * 6; hale(c, bx, by, 22, (0.5 + 0.2 * Math.sin(t * 1.2 + i)) * k, '255,214,160'); }
      c.restore();
    },
    onPlan: function (c, t) {
      cimTutam(c, 36, 1004, 1.05, t, '#8FA777'); cimTutam(c, 104, 1008, 0.75, t, '#9DB283');
      cimTutam(c, 1566, 1004, 1.0, t, '#8FA777');
      var R = rastgele(55);
      for (var i = 0; i < 6; i++) yaprakKume(c, 1470 + i * 20, 990 - (i % 2) * 8, 16, i % 2 ? '#7F9673' : '#93AA84', i);
      for (i = 0; i < 4; i++) begonvilKume(c, 1478 + i * 30, 976 - (i % 2) * 10, 16, R);
    }
  };

  /* ======================================================================== PLAJ (koy) */
  /* kıyı çizgisi: kumun başladığı y */
  function kiyi(x) {
    var u = Math.max(0, Math.min(1, (x - 250) / 1000));
    return 606 + 34 * Math.sin(u * Math.PI);
  }
  var DALGA_HARIC = [[346, 514], [690, 726], [924, 1196]];
  function haricMi(x) { for (var i = 0; i < DALGA_HARIC.length; i++) if (x > DALGA_HARIC[i][0] && x < DALGA_HARIC[i][1]) return true; return false; }

  function kayaYigini(c, K, tohum) {
    var R = rastgele(tohum);
    for (var i = 0; i < K.length; i++) {
      var k = K[i], col = mix('#C9AFA6', '#B39892', R() * 0.6);
      golge(c, k[0] + 10, k[1] + k[3] * 0.6, k[2] * 1.05, k[3] * 0.4, 0.22);
      c.save(); c.translate(k[0], k[1]);
      c.beginPath(); c.ellipse(0, 0, k[2], k[3], 0, 0, TAU);
      var gr = c.createRadialGradient(-k[2] * 0.4, -k[3] * 0.5, 2, 0, 0, Math.max(k[2], k[3]));
      gr.addColorStop(0, lit(col, 0.32)); gr.addColorStop(0.6, col); gr.addColorStop(1, dk(col, 0.22));
      c.fillStyle = gr; c.fill();
      c.clip();
      c.strokeStyle = 'rgba(110,80,80,0.16)'; c.lineWidth = 2;
      for (var j = 0; j < 3; j++) { c.beginPath(); c.moveTo(-k[2], -k[3] * 0.4 + j * k[3] * 0.4 + R() * 6); c.quadraticCurveTo(0, -k[3] * 0.2 + j * k[3] * 0.4, k[2], -k[3] * 0.3 + j * k[3] * 0.4); c.stroke(); }
      c.restore();
    }
  }
  function denizFeneri(c, x, yz) {
    var yu = 332, wb = 46, wu = 32, i;
    /* gövde */
    c.beginPath(); c.moveTo(x - wb, yz); c.lineTo(x - wu, yu); c.lineTo(x + wu, yu); c.lineTo(x + wb, yz); c.closePath();
    c.fillStyle = hg(c, x - wb, x + wb, ['#FFF8EC', '#F6EADA', '#DCCAB8']); c.fill();
    c.save(); c.clip();
    for (i = 0; i < 3; i++) {
      var y0 = yu + 22 + i * 48;
      c.fillStyle = hg(c, x - wb, x + wb, ['#EDB9AA', '#DDA294', '#BE8A80']); c.fillRect(x - wb, y0, wb * 2, 22);
    }
    c.fillStyle = 'rgba(255,250,240,0.3)'; c.beginPath(); c.moveTo(x - wb + 10, yz); c.lineTo(x - wu + 7, yu); c.lineTo(x - wu + 15, yu); c.lineTo(x - wb + 22, yz); c.fill();
    c.restore();
    /* kapı ve pencere */
    kutu(c, x - 12, yz - 40, 24, 40, 12, '#8E6A7E', { icsiz: true });
    kutu(c, x - 7, yu + 60, 14, 18, 7, '#7E6A86', { icsiz: true });
    /* balkon ve korkuluk */
    kutu(c, x - 48, yu - 6, 96, 12, 4, '#7A6478', { icsiz: true });
    c.strokeStyle = '#7A6478'; c.lineWidth = 2.5;
    c.beginPath(); c.moveTo(x - 44, yu - 24); c.lineTo(x + 44, yu - 24); c.stroke();
    for (i = 0; i <= 8; i++) { c.beginPath(); c.moveTo(x - 44 + i * 11, yu - 24); c.lineTo(x - 44 + i * 11, yu - 6); c.stroke(); }
    /* fener odası (cam) */
    c.save(); rr(c, x - 26, yu - 66, 52, 44, 4); c.clip();
    c.fillStyle = vg(c, yu - 66, yu - 22, ['#FFF2C8', '#FFDCA0', '#F2BE7C']); c.fillRect(x - 26, yu - 66, 52, 44);
    c.fillStyle = 'rgba(255,255,250,0.35)'; c.fillRect(x - 20, yu - 66, 8, 44);
    c.restore();
    c.strokeStyle = '#7A6478'; c.lineWidth = 3;
    c.beginPath(); for (i = 0; i <= 3; i++) { c.moveTo(x - 26 + i * 52 / 3, yu - 66); c.lineTo(x - 26 + i * 52 / 3, yu - 22); } c.stroke();
    kure(c, x, yu - 44, 8, '#FFF6DA', 0.4);
    kutu(c, x - 32, yu - 70, 64, 8, 4, '#7A6478', { icsiz: true });
    /* kubbe */
    c.beginPath(); c.ellipse(x, yu - 70, 30, 26, 0, Math.PI, 0); c.closePath();
    c.fillStyle = hg(c, x - 30, x + 30, ['#9A7E98', '#7A6478', '#5E4A5C']); c.fill();
    c.fillStyle = 'rgba(255,240,230,0.22)'; c.beginPath(); c.ellipse(x - 10, yu - 84, 9, 6, -0.5, 0, TAU); c.fill();
    c.strokeStyle = '#6E5468'; c.lineWidth = 3; c.beginPath(); c.moveTo(x, yu - 96); c.lineTo(x, yu - 116); c.stroke();
    kure(c, x, yu - 98, 5.5, '#D8B070');
    kure(c, x, yu - 118, 3.5, '#D8B070');
  }
  function sandal(c, x, yz) {
    /* kıyıya çekilmiş kayık: krem gövde, adaçayı kuşak, şeftali alt; burnu solda biraz kalkık */
    var L = x - 132, Rr = x + 132, i;
    golge(c, x + 20, yz + 2, 170, 16, 0.32);
    c.save(); c.translate(x, yz); c.rotate(-0.035); c.translate(-x, -yz);
    /* iç (karşı borda) */
    c.beginPath(); c.moveTo(L - 4, yz - 74); c.quadraticCurveTo(x, yz - 58, Rr, yz - 66); c.lineTo(Rr, yz - 58); c.quadraticCurveTo(x, yz - 48, L + 8, yz - 64); c.closePath();
    c.fillStyle = '#A9805E'; c.fill();
    /* oturaklar */
    kutu(c, x - 52, yz - 66, 22, 10, 3, '#C8A07A', { icsiz: true }); kutu(c, x + 30, yz - 64, 22, 10, 3, '#C8A07A', { icsiz: true });
    /* gövde */
    c.beginPath(); c.moveTo(L - 6, yz - 76);
    c.quadraticCurveTo(x - 10, yz - 50, Rr, yz - 60);
    c.lineTo(Rr - 6, yz - 14); c.quadraticCurveTo(x + 40, yz + 4, x - 40, yz);
    c.quadraticCurveTo(L + 20, yz - 8, L - 6, yz - 76); c.closePath();
    c.save(); c.clip();
    c.fillStyle = vg(c, yz - 76, yz, ['#FFF7EA', '#F4E6D2', '#E2CFB8']); c.fillRect(L - 10, yz - 80, 280, 90);
    c.fillStyle = '#8DB1A8'; c.beginPath(); c.moveTo(L - 10, yz - 54); c.quadraticCurveTo(x, yz - 36, Rr + 10, yz - 46); c.lineTo(Rr + 10, yz - 34); c.quadraticCurveTo(x, yz - 24, L - 10, yz - 40); c.closePath(); c.fill();
    c.fillStyle = '#DE9F86'; c.beginPath(); c.moveTo(L - 10, yz - 22); c.quadraticCurveTo(x, yz - 10, Rr + 10, yz - 20); c.lineTo(Rr + 10, yz + 10); c.lineTo(L - 10, yz + 10); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(120,90,80,0.16)'; c.lineWidth = 1.6;
    for (i = 0; i < 4; i++) { c.beginPath(); c.moveTo(L - 10, yz - 66 + i * 14); c.quadraticCurveTo(x, yz - 48 + i * 14, Rr + 10, yz - 56 + i * 14); c.stroke(); }
    /* bordada boyalı küçük güneş */
    c.fillStyle = '#F3C77E'; c.beginPath(); c.arc(x + 2, yz - 50, 11, 0, TAU); c.fill();
    c.strokeStyle = '#F3C77E'; c.lineWidth = 3; c.lineCap = 'round';
    for (i = 0; i < 8; i++) { var ga = i / 8 * TAU; c.beginPath(); c.moveTo(x + 2 + Math.cos(ga) * 15, yz - 50 + Math.sin(ga) * 15); c.lineTo(x + 2 + Math.cos(ga) * 20, yz - 50 + Math.sin(ga) * 20); c.stroke(); }
    c.fillStyle = hg(c, L, Rr, ['rgba(255,250,235,0.22)', 'rgba(255,250,235,0)', 'rgba(60,35,55,0.16)']); c.fillRect(L - 10, yz - 80, 280, 90);
    c.restore();
    /* küpeşte */
    c.strokeStyle = '#B48660'; c.lineWidth = 7; c.lineCap = 'round';
    c.beginPath(); c.moveTo(L - 4, yz - 74); c.quadraticCurveTo(x - 10, yz - 50, Rr - 2, yz - 60); c.stroke();
    c.strokeStyle = 'rgba(255,232,200,0.5)'; c.lineWidth = 2; c.beginPath(); c.moveTo(L, yz - 77); c.quadraticCurveTo(x - 10, yz - 53, Rr - 4, yz - 63); c.stroke();
    /* pruva halkası ve kıç halatı */
    c.strokeStyle = '#C9A15A'; c.lineWidth = 3; c.beginPath(); c.arc(L + 6, yz - 60, 5, 0, TAU); c.stroke();
    c.restore();
  }
  function kumKale(c, x, yz) {
    var K = '#E8C996', i;
    golge(c, x + 10, yz + 2, 104, 14, 0.25);
    c.fillStyle = '#D9B47E'; elips(c, x, yz, 96, 14); c.fill();
    function kule(cx, y0, w, h) {
      kutu(c, cx - w / 2, y0 - h, w, h, 6, K, { ust: 0.2 });
      var n = 3, bw = w / (n * 2 - 1);
      for (var j = 0; j < n; j++) kutu(c, cx - w / 2 + j * bw * 2, y0 - h - 12, bw, 14, 3, lit(K, 0.06), { icsiz: true });
      c.fillStyle = 'rgba(150,110,70,0.22)';
      for (j = 0; j < 6; j++) { elips(c, cx - w / 2 + 6 + ((j * 13) % (w - 10)), y0 - h + 10 + j * 9, 2, 1.4); c.fill(); }
      /* tepeden süzülen ıslak kum damlaları */
      c.fillStyle = lit(K, 0.12);
      for (j = 0; j < 3; j++) { var dx = cx - w / 2 + 6 + j * (w - 12) / 2; rr(c, dx - 3, y0 - h - 2, 7, 14 + (j % 2) * 8, 3.5); c.fill(); }
    }
    /* surlar */
    kutu(c, x - 72, yz - 50, 144, 50, 4, mix(K, '#D9B47E', 0.4), { ust: 0.14 });
    for (i = 0; i < 6; i++) kutu(c, x - 70 + i * 26, yz - 62, 14, 14, 3, mix(K, '#D9B47E', 0.3), { icsiz: true });
    kule(x - 66, yz, 42, 78); kule(x + 66, yz, 42, 78);
    kule(x, yz - 30, 50, 82);
    /* sivri tepe (kova biçimi) */
    c.beginPath(); c.moveTo(x - 22, yz - 124); c.quadraticCurveTo(x - 8, yz - 150, x, yz - 170); c.quadraticCurveTo(x + 8, yz - 150, x + 22, yz - 124); c.closePath();
    c.fillStyle = hg(c, x - 22, x + 22, [lit(K, 0.22), K, dk(K, 0.12)]); c.fill();
    /* kapı ve pencereler */
    c.fillStyle = '#9C7650'; c.beginPath(); c.moveTo(x - 13, yz); c.lineTo(x - 13, yz - 20); c.arc(x, yz - 20, 13, Math.PI, 0); c.lineTo(x + 13, yz); c.closePath(); c.fill();
    c.fillStyle = '#A9845C'; rr(c, x - 4, yz - 88, 8, 14, 4); c.fill(); rr(c, x - 70, yz - 54, 8, 12, 4); c.fill(); rr(c, x + 62, yz - 54, 8, 12, 4); c.fill();
    /* çakıl süsleri */
    kure(c, x - 40, yz - 30, 4, '#F4EEE6', 0.7); kure(c, x + 40, yz - 30, 4, '#E9D8E2', 0.7); kure(c, x - 20, yz - 44, 3.5, '#EFE0D0', 0.7); kure(c, x + 20, yz - 44, 3.5, '#F4EEE6', 0.7);
    /* bayrak direği (bayrak canlıda) */
    c.strokeStyle = '#9A7A5E'; c.lineWidth = 3; c.beginPath(); c.moveTo(x, yz - 168); c.lineTo(x, yz - 206); c.stroke();
    /* hendek */
    c.strokeStyle = 'rgba(150,115,80,0.35)'; c.lineWidth = 4; c.beginPath(); c.ellipse(x, yz + 4, 100, 16, 0, 0.1, Math.PI - 0.1); c.stroke();
  }
  function islakKum(c, x, y) {
    var gr = c.createRadialGradient(x, y, 4, x, y, 90);
    gr.addColorStop(0, 'rgba(160,118,80,0.7)'); gr.addColorStop(0.6, 'rgba(170,128,88,0.5)'); gr.addColorStop(1, 'rgba(176,136,96,0)');
    c.save(); c.translate(x, y); c.scale(1, 0.26); c.translate(-x, -y); c.fillStyle = gr; c.fillRect(x - 90, y - 90, 180, 180); c.restore();
    c.save(); c.beginPath();
    c.moveTo(x - 54, y + 2); c.bezierCurveTo(x - 50, y - 12, x - 6, y - 14, x + 18, y - 10); c.bezierCurveTo(x + 50, y - 8, x + 60, y + 4, x + 40, y + 10); c.bezierCurveTo(x + 10, y + 16, x - 46, y + 14, x - 54, y + 2); c.closePath();
    c.clip();
    c.fillStyle = vg(c, y - 14, y + 16, ['#9FB4B0', '#D4D4C6', '#EED9BC']); c.fillRect(x - 60, y - 16, 124, 34);
    c.fillStyle = 'rgba(255,250,240,0.35)'; c.fillRect(x - 40, y - 3, 46, 3);
    c.restore();
    c.strokeStyle = 'rgba(255,250,240,0.6)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(x - 50, y - 2); c.bezierCurveTo(x - 44, y - 11, x - 10, y - 13, x + 14, y - 10); c.stroke();
    kure(c, x - 62, y + 8, 5, '#B4A196', 0.8); kure(c, x + 58, y - 8, 4, '#C9B8C2', 0.8); kure(c, x + 66, y - 2, 3, '#E6D8CC', 0.8);
  }
  function semsiye(c, x, yTepe) {
    /* direk ayrı çizilir; burada yalnız tente */
    var rx = 158, ust = yTepe, kenar = yTepe + 58, n = 10, i;
    for (i = 0; i < n; i++) {
      var a0 = i / n, a1 = (i + 1) / n;
      var x0 = x - rx + a0 * rx * 2, x1 = x - rx + a1 * rx * 2;
      var y0 = kenar - Math.sin(a0 * Math.PI) * 6, y1 = kenar - Math.sin(a1 * Math.PI) * 6;
      var col = i % 2 ? '#F3B39A' : '#FFF1DC';
      c.beginPath(); c.moveTo(x, ust);
      c.quadraticCurveTo(x + (x0 - x) * 0.7, ust + 2, x0, y0);
      c.quadraticCurveTo((x0 + x1) / 2, Math.max(y0, y1) + 12, x1, y1);
      c.quadraticCurveTo(x + (x1 - x) * 0.7, ust + 2, x, ust); c.closePath();
      var l = 1 - Math.abs((a0 + a1) / 2 - 0.32) * 1.4;
      c.fillStyle = vg(c, ust, kenar + 10, [lit(col, 0.12 * l), col, dk(col, 0.14 - l * 0.06)]); c.fill();
    }
    /* sağ taraf hafif gölgeli */
    c.save(); c.beginPath(); c.moveTo(x, ust); c.quadraticCurveTo(x + rx * 0.7, ust + 2, x + rx, kenar); c.lineTo(x, kenar + 14); c.closePath(); c.fillStyle = 'rgba(80,40,60,0.10)'; c.fill(); c.restore();
    /* saçak püskülleri */
    for (i = 0; i <= n; i++) { var px = x - rx + i * rx * 2 / n; kure(c, px, kenar - Math.sin(i / n * Math.PI) * 6 + 5, 4, i % 2 ? '#E9A188' : '#F6E2CA', 0.6); }
    kure(c, x, ust - 6, 8, '#D8B070');
  }

  var PLAJ = {
    nokta: { sandal: { x: 1062, y: 618 }, semsiye: { x: 704, y: 380 }, kale: { x: 430, y: 598 }, denizfeneri: { x: 1392, y: 296 }, kum: { x: 820, y: 700 } },
    izYeri: 'kum',
    kenar: '#5E6A68',
    bulut: [[160, 90, 0.8, 4.0], [820, 30, 0.95, 3.2], [1300, 140, 0.7, 4.6]],
    arka: function (c) {
      gok(c);
      deniz(c, 410, 760, '#A3CCC2');
      karsiAda(c, 520, 1120, 410, 74, 3, '#C4AFC0');
      karsiAda(c, 1140, 1560, 410, 34, 13, '#CFBEC8');
    },
    on: function (c) {
      var R = rastgele(202), i, x;
      /* sığ su: kıyıya yakın açık camgöbeği */
      c.fillStyle = vg(c, 540, 660, ['rgba(170,210,198,0)', 'rgba(184,220,204,0.75)']); c.fillRect(0, 540, W, 120);
      /* kum */
      c.beginPath(); c.moveTo(0, kiyi(0));
      for (x = 0; x <= W; x += 10) c.lineTo(x, kiyi(x));
      c.lineTo(W, ALT); c.lineTo(0, ALT); c.closePath();
      c.fillStyle = vg(c, 600, ALT, ['#E8D0A6', '#F0DCB6', '#EBD3A8', '#E2C597', '#D8B98A']); c.fill();
      c.save(); c.clip();
      /* ıslak kum şeridi */
      c.beginPath(); c.moveTo(0, kiyi(0));
      for (x = 0; x <= W; x += 10) c.lineTo(x, kiyi(x));
      for (x = W; x >= 0; x -= 10) c.lineTo(x, kiyi(x) + 30 + 6 * Math.sin(x * 0.01));
      c.closePath(); c.fillStyle = vg(c, 600, 680, ['rgba(176,140,100,0.38)', 'rgba(176,140,100,0.12)']); c.fill();
      /* kum dokusu */
      for (i = 0; i < 600; i++) {
        var px = R() * W, py = 610 + R() * (ALT - 610), r2 = 1 + R() * 2.2 * (0.6 + (py - 600) / 500);
        c.fillStyle = R() < 0.55 ? 'rgba(255,250,232,0.35)' : 'rgba(150,115,80,0.14)'; elips(c, px, py, r2 * 1.3, r2 * 0.7); c.fill();
      }
      /* rüzgâr dalgacıkları (bandın altında) */
      c.strokeStyle = 'rgba(160,120,80,0.12)'; c.lineWidth = 2.4;
      for (i = 0; i < 22; i++) { var ry = 900 + i * 11 + R() * 6, rx0 = R() * W; c.beginPath(); c.moveTo(rx0 - 160, ry); c.quadraticCurveTo(rx0, ry - 8, rx0 + 160, ry); c.stroke(); }
      c.restore();
      /* kıyıda durgun köpük çizgisi */
      c.strokeStyle = 'rgba(255,252,244,0.7)'; c.lineWidth = 3;
      c.beginPath(); for (x = 260; x <= 1230; x += 10) { var yk = kiyi(x) + 1; if (x === 260) c.moveTo(x, yk); else c.lineTo(x, yk); } c.stroke();
      /* sol burun: kayalık yamaç ve çamlar */
      c.fillStyle = vg(c, 330, 660, ['#B3B48F', '#C9AE92', '#C2A08A']);
      c.beginPath(); c.moveTo(-30, 660); c.lineTo(-30, 330); c.bezierCurveTo(80, 320, 170, 340, 240, 380); c.bezierCurveTo(300, 420, 320, 540, 380, 640); c.lineTo(380, 660); c.closePath(); c.fill();
      c.save(); c.clip();
      c.strokeStyle = 'rgba(120,80,70,0.16)'; c.lineWidth = 3;
      for (i = 0; i < 3; i++) { c.beginPath(); c.moveTo(-30, 450 + i * 60); c.quadraticCurveTo(140, 436 + i * 62, 360, 480 + i * 60); c.stroke(); }
      c.fillStyle = vg(c, 320, 420, ['#A9B68E', 'rgba(169,182,142,0)']); c.fillRect(-30, 320, 420, 100);
      c.restore();
      for (i = 0; i < 16; i++) { var bx = -20 + i * 18 + R() * 8, by = 340 + Math.pow(Math.max(0, bx - 60) / 200, 2) * 60 + R() * 10; yaprakKume(c, bx, by, 18 + R() * 10, i % 2 ? '#8AA078' : '#9DB088', R() * 6); }
      for (i = 0; i < 8; i++) yaprakKume(c, 230 + i * 14, 400 + i * 22 + R() * 8, 14 + R() * 6, i % 2 ? '#8AA078' : '#A3B58C', R() * 6);
      kayaYigini(c, [[300, 616, 60, 34], [362, 640, 40, 20], [40, 620, 70, 40], [150, 640, 60, 26], [240, 590, 46, 30]], 77);
      fistikCami(c, 90, 360, 120, 214, 380, 150, 41);
      fistikCami(c, 250, 392, 280, 262, 260, 110, 43);
      /* sağ kayalık ve deniz feneri */
      kayaYigini(c, [[1290, 560, 90, 70], [1420, 520, 120, 70], [1560, 530, 100, 80], [1240, 620, 60, 34], [1360, 620, 90, 40], [1500, 616, 110, 44], [1600, 600, 60, 60]], 88);
      uzunGolge(c, 1392, 484, 90, 120, 0.12);
      kontur(c, 1334, 196, 116, 300, function (k) { denizFeneri(k, 1392, 488); });
      /* kıyı otları */
      for (i = 0; i < 6; i++) cimTutam(c, 1220 + i * 64, 660 + (i % 2) * 8, 0.55, 0, i % 2 ? '#9FB383' : '#A9B98C');
      for (i = 0; i < 4; i++) cimTutam(c, 20 + i * 90, 666 + (i % 2) * 6, 0.5, 0, '#A9B98C');
      /* ıslak kum (iz yeri): kenarı yumuşak, koyulaşmış kum; ortasında gökyüzünü yansıtan ince su */
      islakKum(c, 820, 700);
      /* plaj havlusu ve hasır çanta (şemsiyenin altı) */
      golge(c, 690, 680, 170, 20, 0.2);
      c.save(); c.beginPath(); c.moveTo(566, 662); c.lineTo(722, 658); c.lineTo(744, 692); c.lineTo(576, 698); c.closePath(); c.clip();
      for (i = 0; i < 8; i++) { c.fillStyle = i % 2 ? '#C9B2D6' : '#FBF1E4'; c.fillRect(560 + i * 24, 650, 24, 52); }
      c.fillStyle = 'rgba(255,250,240,0.2)'; c.fillRect(560, 656, 200, 10);
      c.restore();
      kutu(c, 586, 650, 40, 32, 10, '#C9A274');
      c.strokeStyle = 'rgba(120,80,50,0.35)'; c.lineWidth = 1.5; for (i = 1; i < 4; i++) { c.beginPath(); c.moveTo(588, 650 + i * 8); c.lineTo(624, 650 + i * 8); c.stroke(); }
      c.strokeStyle = '#A9845C'; c.lineWidth = 3; c.beginPath(); c.arc(606, 652, 14, Math.PI, 0); c.stroke();
      /* ön kumda: karaya vurmuş bir dal parçası, dalgacık izleri, küçük çakıl kümesi */
      golge(c, 1356, 980, 110, 12, 0.2);
      c.save(); c.translate(1350, 966); c.rotate(-0.08);
      kutu(c, -96, -12, 192, 22, 11, '#C4A688', { icsiz: true });
      c.strokeStyle = 'rgba(120,90,70,0.3)'; c.lineWidth = 2; c.beginPath(); c.moveTo(-80, -2); c.lineTo(70, -4); c.moveTo(-60, 4); c.lineTo(40, 3); c.stroke();
      c.strokeStyle = '#C4A688'; c.lineWidth = 8; c.lineCap = 'round'; c.beginPath(); c.moveTo(40, -8); c.quadraticCurveTo(60, -30, 84, -34); c.stroke();
      c.restore();
      for (i = 0; i < 5; i++) kure(c, 470 + i * 14 + (i % 2) * 6, 1040 - (i % 3) * 6, 5 + (i % 2) * 2, ['#C9B8C2', '#B4A196', '#E6D8CC'][i % 3], 0.8);
      /* şemsiye direği ve tentesi */
      c.strokeStyle = '#C8B8A8'; c.lineWidth = 10; c.lineCap = 'round'; c.beginPath(); c.moveTo(716, 676); c.lineTo(704, 340); c.stroke();
      c.strokeStyle = 'rgba(255,250,240,0.5)'; c.lineWidth = 2; c.beginPath(); c.moveTo(713, 670); c.lineTo(701, 360); c.stroke();
      kontur(c, 534, 318, 340, 110, function (k) { semsiye(k, 704, 338); });
      /* sandal ve kıç halatı */
      c.strokeStyle = '#B9A08A'; c.lineWidth = 3; c.beginPath(); c.moveTo(1190, 600); c.quadraticCurveTo(1216, 650, 1236, 664); c.stroke();
      kutu(c, 1230, 636, 12, 36, 4, '#9C7A5E');
      kontur(c, 914, 520, 300, 160, function (k) { sandal(k, 1062, 662); });
      /* kumdan kale */
      kontur(c, 324, 410, 220, 284, function (k) { kumKale(k, 430, 670); });
      /* kumda birkaç çakıl */
      for (i = 0; i < 10; i++) kure(c, R() * W, 760 + R() * 360, 3 + R() * 3, mix('#C9B4A0', '#B4A196', R()), 0.8);
      isikla(c, 640);
    },
    canli: function (c, t) {
      var i, x, k;
      /* uzakta süzülen yelkenli */
      var sx = ((t * 5 + 900) % (W + 200)) - 100;
      if (sx < 1200 || sx > 1580) {
        c.save(); c.translate(sx, 424);
        c.fillStyle = 'rgba(120,96,120,0.25)'; elips(c, 0, 2, 20, 2.5); c.fill();
        c.fillStyle = '#8E7488'; c.beginPath(); c.moveTo(-16, -2); c.lineTo(16, -2); c.lineTo(11, 3); c.lineTo(-12, 3); c.closePath(); c.fill();
        c.fillStyle = '#FFF6EA'; c.beginPath(); c.moveTo(0, -30); c.lineTo(0, -4); c.lineTo(-14, -4); c.closePath(); c.fill();
        c.fillStyle = '#F3D9CC'; c.beginPath(); c.moveTo(2, -26); c.lineTo(2, -4); c.lineTo(12, -4); c.closePath(); c.fill();
        c.restore();
      }
      /* güneş yolunda parıltılar */
      for (i = 0; i < 9; i++) {
        k = (t * 0.22 + i * 0.29) % 1; x = GUNES.x - 90 + (i * 47) % 200 + (i % 3) * 20; var y = 440 + (i * 37) % 130;
        c.fillStyle = 'rgba(255,250,236,' + (0.65 * Math.sin(k * Math.PI)) + ')'; elips(c, x + 200, y, 9 + 6 * k, 1.5); c.fill();
      }
      /* dalgalar: kıyıya doğru gelen köpük çizgileri */
      c.lineCap = 'round';
      for (i = 0; i < 3; i++) {
        k = (t * 0.11 + i / 3) % 1;
        var a = Math.sin(k * Math.PI) * 0.55, off = -40 + k * 40;
        c.strokeStyle = 'rgba(255,252,244,' + a + ')'; c.lineWidth = 2.4 + k * 1.2;
        c.beginPath(); var ac = false;
        for (x = 380; x <= 1220; x += 16) {
          if (haricMi(x)) { ac = false; continue; }
          var yy = kiyi(x) + off + Math.sin(x * 0.03 + t * 0.8 + i) * 2;
          if (!ac) { c.moveTo(x, yy); ac = true; } else c.lineTo(x, yy);
        }
        c.stroke();
      }
      /* kıyıyı yalayan ince su (nesnelerin önüne taşmaz) */
      var d = 5 + 5 * Math.sin(t * 0.5), SEG = [[514, 690], [726, 924], [1196, 1220]], s, A, B;
      c.fillStyle = 'rgba(214,236,226,0.35)';
      for (s = 0; s < SEG.length; s++) {
        A = SEG[s][0]; B = SEG[s][1];
        c.beginPath(); c.moveTo(A, kiyi(A) - 2);
        for (x = A; x <= B; x += 12) c.lineTo(x, kiyi(x) + d + Math.sin(x * 0.05 + t) * 1.5);
        c.lineTo(B, kiyi(B) + d);
        for (x = B; x >= A; x -= 12) c.lineTo(x, kiyi(x) - 2);
        c.closePath(); c.fill();
      }
      /* kale bayrağı */
      var fx = 430, fy = 464;
      c.beginPath(); c.moveTo(fx, fy);
      for (i = 0; i <= 8; i++) { var u = i / 8; c.lineTo(fx + u * 34, fy + 2 + Math.sin(t * 2 - u * 4) * 3 * u); }
      for (i = 8; i >= 0; i--) { var u2 = i / 8; c.lineTo(fx + u2 * 34, fy + 2 + Math.sin(t * 2 - u2 * 4) * 3 * u2 + (1 - u2) * 18 + 2); }
      c.closePath(); c.fillStyle = vg(c, fy, fy + 20, ['#FFF1DC', '#F3B39A']); c.fill();
      /* fener odası nefes alır */
      var n = 0.5 + 0.5 * Math.sin(t * 0.7);
      hale(c, 1392, 288, 50, 0.22 + 0.1 * n);
      /* ıslak kum parıltısı */
      c.save(); elips(c, 820, 700, 58, 12); c.clip();
      var sh = Math.sin(t * 0.9) * 10;
      c.fillStyle = 'rgba(255,252,240,' + (0.28 + 0.1 * Math.sin(t * 1.3)) + ')'; rr(c, 800 + sh, 702, 30, 3, 2); c.fill();
      c.restore();
      martilar(c, t, 500, 250);
    },
    gece: function (c, t, k) {
      c.save(); c.globalCompositeOperation = 'lighter';
      var x = 1392, y = 288, i, j;
      hale(c, x, y, 160, 0.55 * k);
      /* çok yavaş dönen, kenarı yumuşak ışık huzmesi (ileri-geri süzülür, yanıp sönmez) */
      var a = Math.sin(t * 0.18) * 0.5 + Math.PI, L = 760;
      for (j = 0; j < 4; j++) {
        var yay = 0.05 + j * 0.035;
        var gr = c.createRadialGradient(x, y, 10, x, y, L);
        gr.addColorStop(0, 'rgba(255,232,170,' + (0.09 * k) + ')'); gr.addColorStop(1, 'rgba(255,232,170,0)');
        c.fillStyle = gr; c.beginPath(); c.moveTo(x, y); c.arc(x, y, L, a - yay, a + yay); c.closePath(); c.fill();
      }
      c.restore();
    },
    onPlan: function (c, t) {
      cimTutam(c, 40, 1004, 1.0, t, '#A9B98C'); cimTutam(c, 108, 1008, 0.7, t, '#B5C29A');
      cimTutam(c, 1562, 1004, 0.95, t, '#A9B98C');
      kure(c, 1500, 990, 7, '#F4EEE6', 0.7); kure(c, 1528, 1000, 5, '#E9D8E2', 0.7);
    }
  };

  try {
    g.SAHNE_EK = g.SAHNE_EK || {};
    g.SAHNE_EK.ada = ADA;
    g.SAHNE_EK.plaj = PLAJ;
  } catch (e) { hata('SAHNE_EK.ada', e); }
})(typeof window !== 'undefined' ? window : globalThis);
