/* IPUCU — ipucu resimleri (PLAN50 §7.6). Klasik script (IIFE), file:// ile çalışır; başka modül yoksa da çökmez.
   Çocuk okuyamaz: bu resimler ipucunun KENDİSİDİR. Yazı, harf, rakam yok.

   IPUCU.kart(ctx, ip, x, y, r, t)
     İpucunun ANLAM resmi (kart zemini olmadan). Tek resim r yarıçaplı daireye sığar.
     IPUCU.genis(ip) true ise (ve / ya da / aynı renk) resim yatayda x ± 1.5r, dikeyde y ± r kutusuna sığar
     (defterde 1,5 yuva genişliğinde kart için).
   IPUCU.genis(ip) → true: 've', iki değerli 'ya da', 'ayni'.
   IPUCU.buyutec(ctx, ip, x, y, r, t) → true (çizdiyse)
     Büyüteçteki KANIT resmi; r yarıçaplı daireye kırpılır, zemin noktaya göre seçilir.
     Bilinmeyen bulus türünde false döner; çağıran SAHNE.ipucuCiz yedeğine geçer. */
(function (g) {
  'use strict';
  var PI = Math.PI, TAU = PI * 2, sin = Math.sin, cos = Math.cos, max = Math.max, min = Math.min;

  function hata(etiket, e) { try { if (g.DF && g.DF.hata) g.DF.hata(etiket, e); } catch (x) {} }

  /* ---------- renk yardımcıları ---------- */
  var YEDEK_RENK = { kirmizi: '#E0493F', mavi: '#3F7FD9', sari: '#F4C430', yesil: '#4FA65B' };
  function renkTablo() { try { if (g.KARAKTER && g.KARAKTER.RENK) return g.KARAKTER.RENK; } catch (e) {} return YEDEK_RENK; }
  function hex(h) { h = String(h).replace('#', ''); if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2]; var n = parseInt(h, 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
  function hx(a) { return '#' + a.map(function (v) { v = Math.round(max(0, min(255, v))); return (v < 16 ? '0' : '') + v.toString(16); }).join(''); }
  function karis(a, b, k) { var A = hex(a), B = hex(b); return hx([A[0] + (B[0] - A[0]) * k, A[1] + (B[1] - A[1]) * k, A[2] + (B[2] - A[2]) * k]); }
  function lit(c, k) { return karis(c, '#FFFFFF', k); }
  function dk(c, k) { return karis(c, '#2A1A22', k); }
  function rgba(c, a) { var A = hex(c); return 'rgba(' + A[0] + ',' + A[1] + ',' + A[2] + ',' + a + ')'; }
  function ton(b) { return { l: lit(b, 0.36), b: b, d: dk(b, 0.3) }; }
  var NOTR = ton('#9E8063');                 // 'var' (renk söylenmeyen) eşya: sıcak kahve
  var GRI = { l: '#E4E1DD', b: '#ABA6A1', d: '#7A7570' };  // 'ayni' için renksiz eşya
  function renkTon(d) {
    if (d === '_gri') return GRI;
    var R = renkTablo(); var c = R[d] || YEDEK_RENK[d];
    return c ? ton(c) : NOTR;
  }
  var BALON = '#D97FBF', DONDURMA = '#F4A2BC';

  /* ---------- çizim yardımcıları ---------- */
  function el(c, x, y, rx, ry, a) { c.beginPath(); c.ellipse(x, y, max(0.01, rx), max(0.01, ry), a || 0, 0, TAU); }
  function rr(c, x, y, w, h, r) {
    r = min(r, w / 2, h / 2); c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
  }
  function golge(c, x, y, rx, ry, a) {
    c.save(); c.translate(x, y); c.scale(rx, ry);
    var gr = c.createRadialGradient(0, 0, 0, 0, 0, 1);
    gr.addColorStop(0, 'rgba(70,40,30,' + a + ')'); gr.addColorStop(1, 'rgba(70,40,30,0)');
    c.fillStyle = gr; c.beginPath(); c.arc(0, 0, 1, 0, TAU); c.fill(); c.restore();
  }
  function kure(c, x, y, r, col) {
    var gr = c.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.05, x, y, r);
    gr.addColorStop(0, lit(col, 0.4)); gr.addColorStop(0.6, col); gr.addColorStop(1, dk(col, 0.28));
    c.fillStyle = gr; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
  }
  function vg(c, y0, y1, renkler) { var gr = c.createLinearGradient(0, y0, 0, y1); renkler.forEach(function (r, i) { gr.addColorStop(i / (renkler.length - 1), r); }); return gr; }
  function hg(c, x0, x1, renkler) { var gr = c.createLinearGradient(x0, 0, x1, 0); renkler.forEach(function (r, i) { gr.addColorStop(i / (renkler.length - 1), r); }); return gr; }
  function rastgele(s) { return function () { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }

  /* ======================================================================
     EŞYA RESİMLERİ (birim: −50…50 kutusu; çağıran translate + scale(u) yapar)
     ====================================================================== */
  /* çizme: yandan lastik çizme, burnu sağa */
  function cizmeYol(c) {
    c.beginPath(); c.moveTo(-22, -36); c.lineTo(6, -36); c.lineTo(7, 6);
    c.quadraticCurveTo(9, 13, 22, 15); c.quadraticCurveTo(36, 18, 36, 30); c.lineTo(36, 33); c.lineTo(-24, 33);
    c.quadraticCurveTo(-25, 0, -22, -36); c.closePath();
  }
  function cizmeCiz(c, T) {
    golge(c, 4, 40, 40, 7, 0.32);
    cizmeYol(c); c.fillStyle = hg(c, -24, 36, [T.l, T.b, T.b, T.d]); c.fill();
    c.save(); cizmeYol(c); c.clip();
    c.fillStyle = rgba(T.d, 0.5); c.beginPath(); c.moveTo(-24, 33); c.lineTo(36, 33); c.lineTo(36, 22); c.quadraticCurveTo(10, 26, -24, 24); c.fill();
    c.fillStyle = 'rgba(255,255,255,0.35)'; rr(c, -17, -30, 5, 40, 2.5); c.fill();
    c.restore();
    /* taban */
    rr(c, -26, 31, 64, 9, 4); c.fillStyle = '#5E4A44'; c.fill();
    c.fillStyle = 'rgba(255,240,230,0.25)'; c.fillRect(-22, 32, 56, 2);
    /* üst kıvrık bant */
    rr(c, -25, -44, 34, 11, 5); c.fillStyle = T.d; c.fill();
    rr(c, -24, -43.5, 32, 7, 3.5); c.fillStyle = T.l; c.globalAlpha = 0.55; c.fill(); c.globalAlpha = 1;
  }
  /* şapka (KARAKTER yoksa / gri için) */
  function sapkaCiz(c, T) {
    golge(c, 0, 28, 42, 7, 0.3);
    c.save(); c.translate(0, 16); c.rotate(-0.08); c.scale(44, 44);
    c.fillStyle = T.d; el(c, 0, 0.02, 1, 0.27); c.fill();
    c.beginPath(); c.moveTo(-0.62, 0); c.bezierCurveTo(-0.68, -0.56, -0.44, -0.9, 0, -0.9); c.bezierCurveTo(0.44, -0.9, 0.68, -0.56, 0.62, 0); c.closePath();
    var gr = c.createRadialGradient(-0.26, -0.66, 0.04, 0, -0.32, 0.86); gr.addColorStop(0, T.l); gr.addColorStop(0.55, T.b); gr.addColorStop(1, T.d);
    c.fillStyle = gr; c.fill();
    c.beginPath(); c.moveTo(-0.628, -0.03); c.quadraticCurveTo(0, 0.08, 0.628, -0.03); c.lineTo(0.648, -0.25); c.quadraticCurveTo(0, -0.15, -0.648, -0.25); c.closePath();
    c.fillStyle = T.d; c.fill();
    c.fillStyle = T.b; c.beginPath(); c.ellipse(0, -0.02, 0.96, 0.22, 0, 0, PI); c.lineTo(-0.96, -0.02); c.ellipse(0, 0.02, 1, 0.27, 0, PI, 0, true); c.fill();
    c.fillStyle = 'rgba(255,255,255,0.38)'; el(c, -0.3, -0.6, 0.11, 0.2, -0.55); c.fill();
    c.restore();
  }
  /* atkı (KARAKTER yoksa / gri için) */
  function atkiCiz(c, T) {
    c.lineCap = 'round'; c.lineJoin = 'round';
    c.strokeStyle = T.d; c.lineWidth = 16; c.beginPath(); c.ellipse(0, -16, 30, 14, 0, PI * 1.02, PI * 1.98); c.stroke();
    c.strokeStyle = T.b; c.lineWidth = 11; c.stroke();
    c.strokeStyle = T.d; c.lineWidth = 16; c.beginPath(); c.ellipse(0, -16, 30, 14, 0, 0.02, PI * 0.98); c.stroke();
    c.strokeStyle = T.b; c.lineWidth = 12; c.stroke();
    for (var i = 0; i < 2; i++) {
      c.save(); c.translate(i ? 10 : -2, -4); c.rotate(i ? -0.18 : 0.12);
      c.fillStyle = T.d; c.fillRect(-8, 0, 16, 38); c.fillStyle = T.b; c.fillRect(-6.5, 0, 13, 37);
      c.strokeStyle = T.d; c.lineWidth = 2.6; c.beginPath(); c.moveTo(-7, 14); c.lineTo(7, 14); c.moveTo(-7, 24); c.lineTo(7, 24);
      for (var j = -1; j <= 1; j++) { c.moveTo(j * 5, 38); c.lineTo(j * 5.5, 46); }
      c.stroke(); c.restore();
    }
    c.fillStyle = T.b; el(c, 4, -3, 10, 8); c.fill();
  }
  function gozlukCiz(c) {
    c.strokeStyle = '#4E3E52'; c.lineWidth = 5.5; c.fillStyle = 'rgba(220,236,250,0.65)';
    [-1, 1].forEach(function (d) { c.beginPath(); c.arc(d * 19, 0, 15, 0, TAU); c.fill(); c.stroke(); });
    c.beginPath(); c.moveTo(-5, -3); c.quadraticCurveTo(0, -9, 5, -3); c.stroke();
    c.strokeStyle = 'rgba(255,255,255,0.8)'; c.lineWidth = 3; c.lineCap = 'round';
    [-1, 1].forEach(function (d) { c.beginPath(); c.arc(d * 19, 0, 9, PI * 1.15, PI * 1.45); c.stroke(); });
  }
  function patiIzi(c, s, col) {
    c.save(); c.scale(s, s); c.fillStyle = col || '#8A5E46';
    el(c, 0, 18, 30, 25); c.fill();
    [[-30, -14, -0.35], [-11, -30, -0.1], [11, -30, 0.1], [30, -14, 0.35]].forEach(function (p) { el(c, p[0], p[1], 11, 14.5, p[2]); c.fill(); });
    c.restore();
  }
  /* balon (pembe-mor; ipucu rengi değil) */
  function balonCiz(c, t) {
    var s = sin((t || 0) * 1.3) * 1.5;
    c.lineCap = 'round'; c.strokeStyle = '#8C7280'; c.lineWidth = 2.4;
    c.beginPath(); c.moveTo(0, 20 + s * 0.3); c.bezierCurveTo(-8, 30, 9, 38, 2, 48); c.stroke();
    c.save(); c.translate(s * 0.3, s * 0.4);
    var gr = c.createRadialGradient(-10, -26, 3, 0, -12, 34); gr.addColorStop(0, lit(BALON, 0.45)); gr.addColorStop(0.6, BALON); gr.addColorStop(1, dk(BALON, 0.3));
    c.fillStyle = gr; c.beginPath(); c.moveTo(0, 18);
    c.bezierCurveTo(-18, 12, -28, -2, -27, -16); c.bezierCurveTo(-26, -36, -12, -46, 0, -46); c.bezierCurveTo(12, -46, 26, -36, 27, -16);
    c.bezierCurveTo(28, -2, 18, 12, 0, 18); c.fill();
    c.fillStyle = dk(BALON, 0.15); c.beginPath(); c.moveTo(0, 16); c.lineTo(-5, 23); c.lineTo(5, 23); c.closePath(); c.fill();
    c.fillStyle = 'rgba(255,255,255,0.6)'; el(c, -12, -28, 5, 9, 0.5); c.fill();
    c.restore();
  }
  /* papatya */
  function cicekCiz(c, t) {
    var s = sin((t || 0) * 1.1) * 0.04;
    c.lineCap = 'round'; c.strokeStyle = '#5E9A52'; c.lineWidth = 4.5;
    c.beginPath(); c.moveTo(2, 48); c.quadraticCurveTo(-4, 20, 0, -8); c.stroke();
    c.fillStyle = '#6DAA5C'; c.beginPath(); c.moveTo(0, 28); c.quadraticCurveTo(18, 14, 26, 22); c.quadraticCurveTo(16, 34, 0, 28); c.fill();
    c.save(); c.translate(0, -16); c.rotate(s);
    for (var i = 0; i < 12; i++) {
      c.save(); c.rotate(i * TAU / 12);
      c.fillStyle = '#FFFFFF'; el(c, 0, -17, 6, 13); c.fill();
      c.strokeStyle = 'rgba(170,150,160,0.55)'; c.lineWidth = 1.4; c.stroke();
      c.restore();
    }
    kure(c, 0, 0, 10, '#F5BE3A');
    c.restore();
  }
  /* dondurma külahı */
  function dondurmaCiz(c) {
    golge(c, 0, 46, 14, 4, 0.25);
    c.beginPath(); c.moveTo(-18, -4); c.lineTo(18, -4); c.lineTo(1.5, 46); c.lineTo(-1.5, 46); c.closePath();
    c.fillStyle = hg(c, -18, 18, ['#F0C485', '#DDA35F', '#C08446']); c.fill();
    c.save(); c.clip(); c.strokeStyle = 'rgba(140,90,40,0.55)'; c.lineWidth = 2;
    for (var i = -40; i < 40; i += 8) { c.beginPath(); c.moveTo(i, -6); c.lineTo(i + 40, 50); c.stroke(); c.beginPath(); c.moveTo(i + 30, -6); c.lineTo(i - 10, 50); c.stroke(); }
    c.restore();
    var gr = c.createRadialGradient(-8, -26, 3, 0, -14, 28); gr.addColorStop(0, lit(DONDURMA, 0.5)); gr.addColorStop(0.6, DONDURMA); gr.addColorStop(1, dk(DONDURMA, 0.25));
    c.fillStyle = gr; c.beginPath(); c.moveTo(-22, -4);
    c.bezierCurveTo(-26, -24, -14, -38, 0, -38); c.bezierCurveTo(14, -38, 26, -24, 22, -4);
    c.quadraticCurveTo(18, 2, 14, -2); c.quadraticCurveTo(10, 8, 6, -1); c.quadraticCurveTo(0, 4, -6, -1); c.quadraticCurveTo(-11, 3, -14, -2); c.quadraticCurveTo(-19, 1, -22, -4);
    c.closePath(); c.fill();
    c.fillStyle = DONDURMA; el(c, 8, 4, 3, 5); c.fill();
    c.fillStyle = 'rgba(255,255,255,0.6)'; el(c, -9, -26, 4, 7, 0.6); c.fill();
  }
  /* tüy */
  function tuyCiz(c, t) {
    var s = sin((t || 0) * 1.2) * 0.04;
    c.save(); c.rotate(0.65 + s);
    golge(c, 6, 10, 18, 46, 0.18);
    c.beginPath(); c.moveTo(0, -46);
    c.bezierCurveTo(16, -36, 18, -6, 12, 22); c.quadraticCurveTo(6, 30, 2, 32);
    c.lineTo(-2, 32); c.quadraticCurveTo(-10, 26, -13, 12); c.bezierCurveTo(-18, -10, -12, -36, 0, -46); c.closePath();
    c.fillStyle = hg(c, -16, 16, ['#C9B6A6', '#F4ECE2', '#D2BFAE']); c.fill();
    c.strokeStyle = 'rgba(140,105,85,0.55)'; c.lineWidth = 2; c.stroke();
    c.save(); c.clip();
    c.fillStyle = 'rgba(150,105,75,0.8)'; c.beginPath(); c.moveTo(-20, -46); c.lineTo(20, -46); c.lineTo(20, -30); c.quadraticCurveTo(0, -22, -20, -32); c.fill();
    c.strokeStyle = 'rgba(130,100,85,0.6)'; c.lineWidth = 1.8;
    for (var i = -36; i < 28; i += 7) { c.beginPath(); c.moveTo(0, i); c.lineTo(-16, i + 8); c.moveTo(0, i + 3); c.lineTo(16, i + 10); c.stroke(); }
    c.restore();
    /* çentikler */
    c.fillStyle = 'rgba(255,253,248,0.9)';
    c.beginPath(); c.moveTo(14, -8); c.lineTo(5, -2); c.lineTo(15, -3); c.fill();
    c.beginPath(); c.moveTo(-13, 4); c.lineTo(-4, 9); c.lineTo(-13, 10); c.fill();
    c.strokeStyle = '#9A7660'; c.lineWidth = 3.6; c.lineCap = 'round';
    c.beginPath(); c.moveTo(0, -40); c.quadraticCurveTo(2, 0, 0, 48); c.stroke();
    c.restore();
  }
  /* boş eller: iki açık pati, avuçlar yukarı */
  function bosElCiz(c, t) {
    var k = sin((t || 0) * 1.6) * 0.05;
    [-1, 1].forEach(function (d) {
      c.save(); c.translate(d * 20, 8); c.rotate(d * (0.28 + k));
      /* kol yeni (kolluk) */
      rr(c, -11, 18, 22, 22, 6); c.fillStyle = '#B79C86'; c.fill();
      c.fillStyle = 'rgba(255,255,255,0.25)'; c.fillRect(-9, 20, 18, 3);
      /* avuç */
      var gr = c.createRadialGradient(-5, -8, 2, 0, 0, 24); gr.addColorStop(0, '#E2C3A3'); gr.addColorStop(0.7, '#C79D78'); gr.addColorStop(1, '#A57C5B');
      c.fillStyle = gr; el(c, 0, 4, 16, 18); c.fill();
      [[-12, -12], [-4, -17], [5, -17], [13, -12]].forEach(function (p) { el(c, p[0], p[1], 5.5, 7.5); c.fill(); });
      el(c, d * -17, 6, 5.5, 8, d * -0.6); c.fill();
      /* pembe yastıklar */
      c.fillStyle = '#EFA9A6'; el(c, 0, 6, 8.5, 7); c.fill();
      [[-12, -13], [-4, -18], [5, -18], [13, -13]].forEach(function (p) { el(c, p[0], p[1], 3, 3.6); c.fill(); });
      c.restore();
    });
    /* "bir şey yok" ışıltısı: avuçların üstünde iki küçük yıldızcık */
    c.fillStyle = 'rgba(255,244,200,0.95)';
    [[-20, -32], [20, -32]].forEach(function (p, i) {
      var a = 0.6 + 0.4 * sin((t || 0) * 1.4 + i * 2);
      c.save(); c.translate(p[0], p[1]); c.scale(a, a); c.beginPath();
      for (var j = 0; j < 8; j++) { var rr2 = j % 2 ? 2 : 6, an = j * PI / 4; c.lineTo(cos(an) * rr2, sin(an) * rr2); }
      c.closePath(); c.fill(); c.restore();
    });
  }
  /* tür yedeği (KARAKTER yoksa ya da türü tanımıyorsa): basit yüz */
  var TUR_YEDEK = {
    kedi: ['#B9AFA6', 'kulakSivri'], tavsan: ['#EFE6DA', 'kulakUzun'], ordek: ['#F4D35E', 'gaga'], ayi: ['#8A5A3C', 'kulakYuvarlak'],
    tilki: ['#E07B39', 'kulakSivri'], kirpi: ['#9A7B62', 'diken'], fare: ['#B9B2AD', 'kulakBuyuk'], kurbaga: ['#7FB069', 'gozUst'],
    marti: ['#F4F1EC', 'gaga'], kaplumbaga: ['#8DBB78', 'yok'], baykus: ['#9C7656', 'baykus'], sincap: ['#C0703E', 'kulakSivri'],
    kuzu: ['#F3EBDD', 'yun'], inek: ['#F6F2EC', 'inek']
  };
  function turYedek(c, tur) {
    var y = TUR_YEDEK[tur] || TUR_YEDEK.kedi, col = y[0], f = y[1];
    c.fillStyle = col;
    if (f === 'kulakSivri') { c.beginPath(); c.moveTo(-30, -8); c.lineTo(-24, -42); c.lineTo(-6, -26); c.moveTo(30, -8); c.lineTo(24, -42); c.lineTo(6, -26); c.fill(); }
    else if (f === 'kulakUzun') { el(c, -12, -38, 7, 20, -0.15); c.fill(); el(c, 12, -38, 7, 20, 0.15); c.fill(); }
    else if (f === 'kulakYuvarlak') { kure(c, -22, -22, 10, col); kure(c, 22, -22, 10, col); }
    else if (f === 'kulakBuyuk') { kure(c, -24, -20, 14, col); kure(c, 24, -20, 14, col); }
    else if (f === 'diken') { c.fillStyle = dk(col, 0.3); for (var i = 0; i < 9; i++) { var a = PI + i * PI / 8; c.beginPath(); c.moveTo(cos(a) * 24, sin(a) * 24); c.lineTo(cos(a + 0.18) * 40, sin(a + 0.18) * 40); c.lineTo(cos(a + 0.36) * 24, sin(a + 0.36) * 24); c.fill(); } }
    else if (f === 'yun') { for (var j = 0; j < 8; j++) kure(c, cos(j * TAU / 8) * 26, sin(j * TAU / 8) * 24 - 4, 11, col); }
    else if (f === 'inek') { c.fillStyle = '#E8D9B8'; c.beginPath(); c.moveTo(-20, -24); c.lineTo(-28, -40); c.lineTo(-14, -28); c.moveTo(20, -24); c.lineTo(28, -40); c.lineTo(14, -28); c.fill(); }
    else if (f === 'baykus') { c.fillStyle = dk(col, 0.2); c.beginPath(); c.moveTo(-24, -14); c.lineTo(-26, -38); c.lineTo(-10, -24); c.moveTo(24, -14); c.lineTo(26, -38); c.lineTo(10, -24); c.fill(); }
    kure(c, 0, 0, 28, col);
    if (f === 'inek') { c.fillStyle = '#8A5A3C'; el(c, -14, -10, 9, 7, 0.4); c.fill(); el(c, 0, 16, 16, 9); c.fillStyle = '#F1B7B4'; c.fill(); }
    if (f === 'baykus') { c.fillStyle = '#F3E3C6'; el(c, -10, -2, 11, 11); c.fill(); el(c, 10, -2, 11, 11); c.fill(); }
    if (f === 'gozUst') { kure(c, -13, -20, 9, col); kure(c, 13, -20, 9, col); }
    var gy = f === 'gozUst' ? -20 : -4, gr = f === 'baykus' ? 5 : 3.6;
    c.fillStyle = '#35221F'; c.beginPath(); c.arc(-11, gy, gr, 0, TAU); c.arc(11, gy, gr, 0, TAU); c.fill();
    if (f === 'gaga' || f === 'baykus') {
      c.fillStyle = tur === 'marti' ? '#F2B83B' : '#E99A3C';
      if (tur === 'ordek') { el(c, 0, 10, 13, 6); c.fill(); } else { c.beginPath(); c.moveTo(-6, 6); c.lineTo(6, 6); c.lineTo(0, 16); c.closePath(); c.fill(); }
    } else if (f !== 'inek') { c.fillStyle = '#5A3B33'; el(c, 0, 8, 3.5, 2.6); c.fill(); }
    if (tur === 'kaplumbaga') { c.strokeStyle = 'rgba(60,100,50,0.4)'; c.lineWidth = 2; c.beginPath(); c.arc(0, 10, 9, 0.2, PI - 0.2); c.stroke(); }
  }

  /* ---------- tek değerin resmi ---------- */
  function karakterTurBiliyor(tur) {
    try { var L = g.KARAKTER && g.KARAKTER.TURLER; return !!(L && L.indexOf(tur) >= 0); } catch (e) { return false; }
  }
  function karakterCiz(c, oz, d, x, y, r, t) {
    var K = g.KARAKTER;
    if (!K || typeof K.ozellikCiz !== 'function') return false;
    try { c.save(); K.ozellikCiz(c, oz, d, x, y, r, t); c.restore(); return true; }
    catch (e) { try { c.restore(); } catch (x2) {} hata('IPUCU.karakter', e); return false; }
  }
  /* oz/d: tek bir özellik ve tek bir değer; d === '_gri' → renksiz (aynı renk resmi için) */
  function tekResim(c, oz, d, x, y, r, t) {
    var u = r / 50;
    if ((oz === 'sapka' || oz === 'atki' || oz === 'gozluk' || oz === 'boy') && d !== '_gri') {
      if (karakterCiz(c, oz, d, x, y, r, t)) return;
    }
    if (oz === 'tur' && karakterTurBiliyor(d)) { if (karakterCiz(c, oz, d, x, y, r, t)) return; }
    c.save(); c.translate(x, y); c.scale(u, u);
    try {
      if (oz === 'sapka') sapkaCiz(c, renkTon(d));
      else if (oz === 'atki') atkiCiz(c, renkTon(d));
      else if (oz === 'gozluk') gozlukCiz(c);
      else if (oz === 'cizme') { c.scale(0.95, 0.95); cizmeCiz(c, renkTon(d)); }
      else if (oz === 'boy') patiIzi(c, d === 'kucuk' ? 0.42 : 1.0);
      else if (oz === 'tur') turYedek(c, d);
      else if (oz === 'el') {
        if (d === 'balon') balonCiz(c, t);
        else if (d === 'cicek') cicekCiz(c, t);
        else if (d === 'dondurma') dondurmaCiz(c);
        else bosElCiz(c, t);
      } else if (oz === 'tuy') tuyCiz(c, t);
    } catch (e) { hata('IPUCU.tek', e); }
    c.restore();
  }

  /* ---------- işaretler ---------- */
  function degilCiz(c, x, y, r) {
    c.save(); c.lineCap = 'round';
    c.strokeStyle = 'rgba(255,251,242,0.9)'; c.lineWidth = r * 0.26;
    c.beginPath(); c.moveTo(x - r * 0.78, y - r * 0.78); c.lineTo(x + r * 0.78, y + r * 0.78); c.stroke();
    c.strokeStyle = 'rgba(224,73,63,0.88)'; c.lineWidth = r * 0.16; c.stroke();
    c.restore();
  }
  function ciftOk(c, x, y, r) {
    var w = r * 0.2, h = r * 0.11;
    c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
    function yol() { c.beginPath(); c.moveTo(x - w + h, y - h); c.lineTo(x - w, y); c.lineTo(x - w + h, y + h); c.moveTo(x - w, y); c.lineTo(x + w, y); c.moveTo(x + w - h, y - h); c.lineTo(x + w, y); c.lineTo(x + w - h, y + h); }
    yol(); c.strokeStyle = 'rgba(255,251,242,0.95)'; c.lineWidth = r * 0.12; c.stroke();
    yol(); c.strokeStyle = '#8A6450'; c.lineWidth = r * 0.06; c.stroke();
    c.restore();
  }
  function atas(c, x, y, r) {
    c.save(); c.translate(x, y); c.rotate(0.22); var s = r / 50; c.scale(s, s);
    c.lineCap = 'round'; c.lineJoin = 'round';
    function yol() {
      c.beginPath(); c.moveTo(4, 14); c.lineTo(4, -20); c.arc(-1, -20, 5, 0, PI, true); c.lineTo(-6, 22); c.arc(1, 22, 7, PI, 0, true);
      c.lineTo(8, -26); c.arc(-1, -26, 9, 0, PI, true); c.lineTo(-10, 10);
    }
    yol(); c.strokeStyle = 'rgba(255,251,242,0.95)'; c.lineWidth = 9; c.stroke();
    yol(); c.strokeStyle = '#66717F'; c.lineWidth = 5; c.stroke();
    yol(); c.strokeStyle = 'rgba(255,255,255,0.6)'; c.lineWidth = 1.6; c.stroke();
    c.restore();
  }
  function uykuluAy(c, x, y, r) {
    c.save(); c.translate(x, y);
    var zem = '#FFFBF2';
    c.save(); c.shadowColor = 'rgba(70,40,60,0.25)'; c.shadowBlur = r * 0.25;
    c.fillStyle = zem; c.beginPath(); c.arc(0, 0, r * 1.25, 0, TAU); c.fill(); c.restore();
    kure(c, 0, 0, r, '#F2C14E');
    c.fillStyle = zem; c.beginPath(); c.arc(r * 0.5, -r * 0.38, r * 0.8, 0, TAU); c.fill();
    /* uykulu kapalı göz */
    c.strokeStyle = '#7A5A30'; c.lineWidth = max(1, r * 0.13); c.lineCap = 'round';
    c.beginPath(); c.arc(-r * 0.5, r * 0.12, r * 0.2, 0.1 * PI, 0.9 * PI); c.stroke();
    c.restore();
  }
  /* aynı renk: iki eşya gri, üstlerinde AYNI renk benek; benek yavaşça dört renk arasında birlikte döner */
  function ayniRenk(t) {
    var L = ['kirmizi', 'mavi', 'sari', 'yesil'], R = renkTablo();
    var f = ((t || 0) / 2.2) % 4, i = Math.floor(f), k = f - i;
    var a = R[L[i]] || YEDEK_RENK[L[i]], b = R[L[(i + 1) % 4]] || YEDEK_RENK[L[(i + 1) % 4]];
    var gec = k < 0.75 ? 0 : (k - 0.75) / 0.25;   // çoğu zaman sabit, kısa yumuşak geçiş
    gec = gec * gec * (3 - 2 * gec);
    return karis(a, b, gec);
  }
  /* aynı renk kartı: iki eşya BİRLİKTE aynı renkte; renk yavaşça (2,2 sn'de bir, kısa yumuşak geçişle) dört renk arasında döner */
  function ayniAdim(t) {
    var L = ['kirmizi', 'mavi', 'sari', 'yesil'];
    var f = ((t || 0) / 2.2) % 4, i = Math.floor(f), k = f - i;
    var gec = k < 0.75 ? 0 : (k - 0.75) / 0.25; gec = gec * gec * (3 - 2 * gec);
    return { a: L[i], b: L[(i + 1) % 4], gec: gec };
  }
  function ayniCift(c, d, x, y, dx, ir, t, adim, ad) {
    tekResim(c, d[0], ad, x - dx, y, ir, t);
    tekResim(c, d[1], ad, x + dx, y, ir, t);
  }
  function benek(c, x, y, r, col) {
    c.fillStyle = 'rgba(255,251,242,0.95)'; c.beginPath(); c.arc(x, y, r * 1.28, 0, TAU); c.fill();
    kure(c, x, y, r, col);
  }

  /* ======================================================================
     KART
     ====================================================================== */
  function iki(ip) { return Array.isArray(ip.deger) && ip.kart !== 'tuy' && ip.ozellik !== 'ayni'; }
  function genis(ip) {
    if (!ip) return false;
    return ip.ozellik === 've' || ip.ozellik === 'ayni' || iki(ip);
  }
  function kartCiz(c, ip, x, y, r, t) {
    var oz = ip.ozellik, dx = r * 0.8, ir = r * 0.7;
    if (oz === 've' && ip.ve && ip.ve.length) {
      var A = ip.ve[0], B = ip.ve[1] || ip.ve[0];
      tekResim(c, A.ozellik, A.deger, x - dx, y, ir, t); if (A.degil) degilCiz(c, x - dx, y, ir);
      tekResim(c, B.ozellik, B.deger, x + dx, y, ir, t); if (B.degil) degilCiz(c, x + dx, y, ir);
      atas(c, x, y - r * 0.05, r * 0.62);
    } else if (oz === 'ayni') {
      var d = Array.isArray(ip.deger) ? ip.deger : ['sapka', 'atki'], col = ayniRenk(t);
      /* bağlayan kurdele */
      c.save(); c.lineCap = 'round';
      var yk = y + r * 0.62;
      c.beginPath(); c.moveTo(x - dx, yk - r * 0.12); c.bezierCurveTo(x - dx * 0.4, yk + r * 0.3, x + dx * 0.4, yk - r * 0.36, x + dx, yk - r * 0.12);
      c.strokeStyle = 'rgba(255,251,242,0.9)'; c.lineWidth = r * 0.2; c.stroke();
      c.strokeStyle = '#C9A0C8'; c.lineWidth = r * 0.12; c.stroke();
      c.restore();
      /* iki eşya da aynı renkte boyanır ve renk birlikte değişir: "hangi renk olursa olsun, ikisi aynı" */
      var ad = ayniAdim(t);
      ayniCift(c, d, x, y - r * 0.08, dx, ir, t, ad, ad.a);
      if (ad.gec > 0.001) { c.save(); c.globalAlpha *= ad.gec; ayniCift(c, d, x, y - r * 0.08, dx, ir, t, ad, ad.b); c.restore(); }
      var br = r * 0.11;
      benek(c, x - dx, yk - r * 0.12, br, col);
      benek(c, x + dx, yk - r * 0.12, br, col);
    } else if (oz === 'tur' && ip.kart === 'tuy') {
      tekResim(c, 'tuy', null, x, y, r * 0.95, t);
    } else if (iki(ip)) {
      tekResim(c, oz, ip.deger[0], x - dx, y, ir, t);
      tekResim(c, oz, ip.deger[1], x + dx, y, ir, t);
      ciftOk(c, x, y, r);
      if (ip.degil) { degilCiz(c, x - dx, y, ir); degilCiz(c, x + dx, y, ir); }
    } else if (oz === 'el' && ip.deger === 'var' && ip.degil) {
      tekResim(c, 'el', 'bos', x, y, r * 0.92, t);
    } else {
      tekResim(c, oz, ip.deger, x, y, r * 0.92, t);
      if (ip.degil) degilCiz(c, x, y, r * 0.92);
    }
    if (ip.emin === false) {
      var gx = genis(ip) ? r * 1.25 : r * 0.72;
      uykuluAy(c, x + gx, y - r * 0.7, r * 0.25);
    }
  }
  function kart(ctx, ip, x, y, r, t) {
    if (!ctx || !ip) return;
    t = t || 0;
    ctx.save();
    try { kartCiz(ctx, ip, x, y, r, t); } catch (e) { hata('IPUCU.kart', e); }
    ctx.restore();
  }

  /* ======================================================================
     BÜYÜTEÇ (kanıt)
     ====================================================================== */
  var ZEMIN = {
    tezgah: 'tahta', kapi: 'tahta', bank: 'tahta', cit: 'tahta', cuval: 'cuval', cali: 'cimen', agac: 'cimen', begonvil: 'cimen', cinar: 'cimen',
    saat: 'tas', posta: 'tas', cesme: 'tas', sadirvan: 'tas', kale: 'tas', kemer: 'tas', lamba: 'tas', bakir: 'tas',
    gise: 'tahta', kamara: 'tahta', filika: 'tahta', sandal: 'tahta', sandik: 'tahta', masa: 'tahta', cay: 'tahta', baba: 'tahta',
    cansimidi: 'tahta', direk: 'tahta', atlikarinca: 'tahta',
    hali: 'kumas', minder: 'kumas', baharat: 'baharat', dokuntu: 'baharat', talas: 'talas',
    birikinti: 'camur', camur: 'camur', toprak: 'camur', kum: 'kum', guverte: 'islak',
    balonlar: 'tas', dondurmaci: 'tas', pamukseker: 'tas', bisiklet: 'tas'
  };
  function zemin(c, tur, x, y, r) {
    var R = rastgele(97), i;
    c.save();
    if (tur === 'tahta' || tur === 'islak') {
      var islak = tur === 'islak';
      c.fillStyle = islak ? '#B08C6C' : '#D9B48A'; c.fillRect(x - r, y - r, 2 * r, 2 * r);
      for (i = -3; i < 3; i++) {
        var yy = y + i * r * 0.34;
        c.fillStyle = vg(c, yy, yy + r * 0.34, islak ? [i % 2 ? '#B9967A' : '#AC8869', i % 2 ? '#A8846A' : '#9C7A5E'] : [i % 2 ? '#E2BF95' : '#D6AF84', i % 2 ? '#D4AD82' : '#C9A077']);
        c.fillRect(x - r, yy, 2 * r, r * 0.34);
        c.fillStyle = 'rgba(90,55,35,0.3)'; c.fillRect(x - r, yy, 2 * r, max(1.5, r * 0.012));
        c.strokeStyle = 'rgba(120,80,50,0.18)'; c.lineWidth = max(1, r * 0.009);
        for (var k = 0; k < 3; k++) { c.beginPath(); var sy = yy + r * 0.04 + R() * r * 0.26; c.moveTo(x - r, sy); c.bezierCurveTo(x - r * 0.3, sy - r * 0.03, x + r * 0.3, sy + r * 0.03, x + r, sy); c.stroke(); }
      }
      if (islak) {
        for (i = 0; i < 6; i++) {
          var px = x + (R() - 0.5) * 1.6 * r, py = y + (R() - 0.5) * 1.6 * r, pr = r * (0.08 + R() * 0.12);
          c.fillStyle = 'rgba(170,205,225,0.35)'; el(c, px, py, pr * 1.6, pr * 0.6); c.fill();
          c.fillStyle = 'rgba(255,255,255,0.45)'; el(c, px - pr * 0.5, py - pr * 0.15, pr * 0.5, pr * 0.15); c.fill();
        }
      }
    } else if (tur === 'cuval') {
      c.fillStyle = '#E4CFA9'; c.fillRect(x - r, y - r, 2 * r, 2 * r);
      c.strokeStyle = 'rgba(160,120,80,0.22)'; c.lineWidth = max(1, r * 0.009); var st = max(4, r * 0.032);
      for (i = -r; i < r; i += st) { c.beginPath(); c.moveTo(x - r, y + i); c.lineTo(x + r, y + i); c.stroke(); c.beginPath(); c.moveTo(x + i, y - r); c.lineTo(x + i, y + r); c.stroke(); }
    } else if (tur === 'cimen') {
      c.fillStyle = vg(c, y - r, y + r, ['#BCCB9F', '#A6BA88']); c.fillRect(x - r, y - r, 2 * r, 2 * r);
      for (i = 0; i < 46; i++) {
        c.save(); c.translate(x + (R() - 0.5) * 2 * r, y + (R() - 0.5) * 2 * r); c.rotate(R() * TAU);
        c.fillStyle = R() < 0.5 ? 'rgba(120,150,100,0.55)' : 'rgba(210,220,180,0.6)'; el(c, 0, 0, r * 0.09, r * 0.04); c.fill(); c.restore();
      }
    } else if (tur === 'camur') {
      c.fillStyle = vg(c, y - r, y + r, ['#B08D6E', '#977458']); c.fillRect(x - r, y - r, 2 * r, 2 * r);
      for (i = 0; i < 26; i++) { c.fillStyle = R() < 0.5 ? 'rgba(255,240,220,0.12)' : 'rgba(70,45,30,0.14)'; el(c, x + (R() - 0.5) * 2 * r, y + (R() - 0.5) * 2 * r, r * (0.05 + R() * 0.12), r * (0.02 + R() * 0.05)); c.fill(); }
      c.fillStyle = 'rgba(220,210,225,0.3)'; el(c, x + r * 0.55, y - r * 0.6, r * 0.4, r * 0.14); c.fill();
    } else if (tur === 'kum') {
      c.fillStyle = vg(c, y - r, y + r, ['#F2DDB0', '#E5C892']); c.fillRect(x - r, y - r, 2 * r, 2 * r);
      for (i = 0; i < 160; i++) { c.fillStyle = R() < 0.5 ? 'rgba(190,150,95,0.35)' : 'rgba(255,250,235,0.5)'; c.beginPath(); c.arc(x + (R() - 0.5) * 2 * r, y + (R() - 0.5) * 2 * r, r * (0.006 + R() * 0.01), 0, TAU); c.fill(); }
      c.strokeStyle = 'rgba(200,160,105,0.3)'; c.lineWidth = max(1, r * 0.012);
      for (i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(x - r, y + i * r * 0.4); c.bezierCurveTo(x - r * 0.4, y + i * r * 0.4 - r * 0.08, x + r * 0.3, y + i * r * 0.4 + r * 0.08, x + r, y + i * r * 0.4); c.stroke(); }
    } else if (tur === 'baharat') {
      c.fillStyle = '#E8CFA4'; c.fillRect(x - r, y - r, 2 * r, 2 * r);
      var BR = ['rgba(214,120,50,0.55)', 'rgba(190,70,45,0.45)', 'rgba(232,180,60,0.55)'];
      for (i = 0; i < 14; i++) { c.fillStyle = BR[i % 3]; el(c, x + (R() - 0.5) * 1.8 * r, y + (R() - 0.5) * 1.8 * r, r * (0.12 + R() * 0.2), r * (0.06 + R() * 0.1), R() * PI); c.fill(); }
      for (i = 0; i < 120; i++) { c.fillStyle = BR[i % 3]; c.beginPath(); c.arc(x + (R() - 0.5) * 2 * r, y + (R() - 0.5) * 2 * r, r * (0.005 + R() * 0.008), 0, TAU); c.fill(); }
    } else if (tur === 'talas') {
      c.fillStyle = '#E9D2A6'; c.fillRect(x - r, y - r, 2 * r, 2 * r);
      for (i = 0; i < 40; i++) {
        c.save(); c.translate(x + (R() - 0.5) * 2 * r, y + (R() - 0.5) * 2 * r); c.rotate(R() * TAU);
        c.strokeStyle = R() < 0.5 ? 'rgba(200,150,90,0.6)' : 'rgba(250,230,190,0.8)'; c.lineWidth = max(1, r * 0.018); c.lineCap = 'round';
        c.beginPath(); c.arc(0, 0, r * (0.03 + R() * 0.04), 0, PI * (1 + R())); c.stroke(); c.restore();
      }
    } else if (tur === 'kumas') {
      c.fillStyle = '#B8574A'; c.fillRect(x - r, y - r, 2 * r, 2 * r);
      c.save(); c.translate(x, y); c.rotate(PI / 4); var a2 = r * 0.42;
      for (var ix = -4; ix <= 4; ix++) for (var iy = -4; iy <= 4; iy++) {
        c.fillStyle = (ix + iy) % 2 ? '#C9744F' : '#A94A44'; c.fillRect(ix * a2, iy * a2, a2 * 0.92, a2 * 0.92);
        c.fillStyle = 'rgba(245,215,150,0.55)'; c.fillRect(ix * a2 + a2 * 0.36, iy * a2 + a2 * 0.36, a2 * 0.2, a2 * 0.2);
      }
      c.restore();
      c.fillStyle = 'rgba(255,240,220,0.12)'; c.fillRect(x - r, y - r, 2 * r, 2 * r);
    } else if (tur === 'gok') {
      c.fillStyle = vg(c, y - r, y + r, ['#E3CFDD', '#F5DCC8', '#FBE9D2']); c.fillRect(x - r, y - r, 2 * r, 2 * r);
      bulut(c, x - r * 0.45, y - r * 0.62, r * 0.32); bulut(c, x + r * 0.62, y - r * 0.08, r * 0.24);
    } else if (tur === 'oda') {
      c.fillStyle = vg(c, y - r, y + r, ['#6E5266', '#5A4256', '#4C3848']); c.fillRect(x - r, y - r, 2 * r, 2 * r);
    } else {
      c.fillStyle = '#E2D0B4'; c.fillRect(x - r, y - r, 2 * r, 2 * r);
      var h = r * 0.36;
      for (var row = -3; row < 3; row++) for (var col = -3; col < 3; col++) {
        var sx = x + col * h * 1.5 + (row % 2) * h * 0.75, sy2 = y + row * h;
        rr(c, sx + h * 0.05, sy2 + h * 0.05, h * 1.4, h * 0.9, h * 0.35); c.fillStyle = karis('#E9D9BF', '#CDB596', R() * 0.6); c.fill();
      }
    }
    c.restore();
  }
  function bulut(c, x, y, s) {
    c.fillStyle = 'rgba(255,253,248,0.85)';
    el(c, x, y, s, s * 0.42); c.fill(); el(c, x - s * 0.45, y + s * 0.08, s * 0.5, s * 0.32); c.fill(); el(c, x + s * 0.2, y - s * 0.22, s * 0.5, s * 0.38); c.fill();
  }

  /* --- kanıt resimleri (x,y merkez, r mercek yarıçapı) --- */
  function hayaletCizgi(c, r) { c.setLineDash([r * 0.06, r * 0.045]); c.strokeStyle = 'rgba(255,253,246,0.9)'; c.lineWidth = r * 0.024; }
  /* şapka kurdelesi: kesik çizgili hayalet şapka + şapka renginde bant ve fiyonk */
  function kurdeleKanit(c, x, y, r, col, t) {
    var T = ton(col), sal = sin(t * 1.4) * 0.025, by = r * 0.18, rx = r * 0.47, ry = r * 0.13, bh = r * 0.22;
    c.save(); c.translate(x, y); c.rotate(-0.06 + sal);
    golge(c, 0, by + r * 0.32, r * 0.86, r * 0.12, 0.28);
    el(c, 0, by + bh * 0.5 + r * 0.03, r * 0.84, r * 0.25); c.fillStyle = 'rgba(255,250,240,0.22)'; c.fill();
    hayaletCizgi(c, r); c.stroke(); c.setLineDash([]);
    c.beginPath(); c.moveTo(-rx, by - bh / 2);
    c.bezierCurveTo(-rx * 1.02, by - r * 0.62, -rx * 0.5, by - r * 0.7, 0, by - r * 0.68);
    c.bezierCurveTo(rx * 0.5, by - r * 0.7, rx * 1.02, by - r * 0.62, rx, by - bh / 2);
    c.fillStyle = 'rgba(255,250,240,0.28)'; c.fill(); hayaletCizgi(c, r); c.stroke(); c.setLineDash([]);
    /* renkli bant */
    c.beginPath(); c.ellipse(0, by - bh / 2, rx, ry, 0, PI, 0, true); c.lineTo(rx, by + bh / 2); c.ellipse(0, by + bh / 2, rx, ry, 0, 0, PI, false); c.closePath();
    c.fillStyle = hg(c, -rx, rx, [T.b, T.l, T.b, T.d]); c.fill();
    c.strokeStyle = 'rgba(255,255,250,0.5)'; c.lineWidth = r * 0.02; c.beginPath(); c.ellipse(0, by - bh * 0.15, rx * 0.98, ry, 0, PI * 0.55, PI * 0.85); c.stroke();
    /* fiyonk */
    c.translate(-rx * 0.5, by + ry * 0.55); var s = r * 0.0042; c.scale(s, s);
    [-1, 1].forEach(function (d) {
      c.beginPath(); c.moveTo(d * 8, 4); c.bezierCurveTo(d * 24, 30, d * 34, 52, d * 50, 74); c.lineTo(d * 36, 72); c.lineTo(d * 28, 84); c.bezierCurveTo(d * 18, 56, d * 6, 30, -d * 6, 8); c.closePath();
      c.fillStyle = T.d; c.fill();
      c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(d * 24, -48, d * 84, -42, d * 77, 0); c.bezierCurveTo(d * 72, 30, d * 30, 24, 0, 0); c.closePath();
      c.fillStyle = vg(c, -42, 24, [T.l, T.b, T.d]); c.fill();
    });
    rr(c, -13, -16, 26, 30, 10); c.fillStyle = vg(c, -16, 14, [T.l, T.b, T.d]); c.fill();
    c.restore();
  }
  /* atkı: örgü parça + sökülen yün ipliği */
  function yunKanit(c, x, y, r, col, t) {
    var T = ton(col), w = r * 0.54, v0 = -r * 0.38, v1 = r * 0.36, i, j;
    var aci = -0.45 + sin(t * 1.2) * 0.02;
    c.save(); c.translate(x - r * 0.12, y + r * 0.12); c.rotate(aci);
    golge(c, r * 0.06, r * 0.1, r * 0.42, r * 0.6, 0.3);
    c.lineCap = 'round';
    for (i = 0; i < 6; i++) {
      var px = -w / 2 + w * (i + 0.5) / 6;
      c.strokeStyle = T.d; c.lineWidth = r * 0.05; c.beginPath(); c.moveTo(px, v1 - r * 0.02); c.lineTo(px + (i - 2.5) * r * 0.012, v1 + r * 0.2); c.stroke();
      c.strokeStyle = T.b; c.lineWidth = r * 0.032; c.stroke();
    }
    c.beginPath(); c.moveTo(-w / 2, v1); c.lineTo(-w / 2, v0 + r * 0.03);
    for (i = 0; i <= 6; i++) c.lineTo(-w / 2 + w * i / 6, v0 + (i % 2 ? -r * 0.03 : r * 0.025));
    c.lineTo(w / 2, v1); c.closePath();
    c.fillStyle = hg(c, -w / 2, w / 2, [T.l, T.b, T.b, T.d]); c.fill();
    c.save(); c.clip();
    var sat = r * 0.1, sut = w / 3;
    for (j = 0; j < 3; j++) for (i = 0; v0 + i * sat < v1 + sat; i++) {
      var cx2 = -w / 2 + sut * (j + 0.5), cy2 = v0 + i * sat;
      c.strokeStyle = rgba(T.d, 0.75); c.lineWidth = sut * 0.2;
      c.beginPath(); c.moveTo(cx2 - sut * 0.4, cy2 - sat * 0.2); c.quadraticCurveTo(cx2 - sut * 0.1, cy2 + sat * 0.25, cx2, cy2 + sat * 0.5); c.quadraticCurveTo(cx2 + sut * 0.1, cy2 + sat * 0.25, cx2 + sut * 0.4, cy2 - sat * 0.2); c.stroke();
    }
    c.restore();
    c.restore();
    /* sökülen iplik */
    var sx = x - r * 0.1, sy = y - r * 0.32;
    c.lineCap = 'round';
    function yol() { c.beginPath(); c.moveTo(sx, sy); c.bezierCurveTo(sx + r * 0.1, sy - r * 0.36, x + r * 0.3, y - r * 0.8, x + r * 0.4, y - r * 0.52); c.bezierCurveTo(x + r * 0.48, y - r * 0.3, x + r * 0.2, y - r * 0.32, x + r * 0.3, y - r * 0.5); c.bezierCurveTo(x + r * 0.4, y - r * 0.68, x + r * 0.62, y - r * 0.46, x + r * 0.7, y - r * 0.22); }
    yol(); c.strokeStyle = T.d; c.lineWidth = r * 0.06; c.stroke();
    yol(); c.strokeStyle = T.b; c.lineWidth = r * 0.042; c.stroke();
  }
  /* gözlük camı */
  function camKanit(c, x, y, r, t) {
    var cx = x - r * 0.06, cy = y + r * 0.04, R = r * 0.34;
    golge(c, cx + r * 0.05, cy + R * 0.95, R * 1.2, R * 0.25, 0.3);
    c.save(); c.translate(cx, cy); c.scale(1, 0.92);
    c.fillStyle = 'rgba(215,235,250,0.55)'; c.beginPath(); c.arc(0, 0, R, 0, TAU); c.fill();
    c.strokeStyle = '#4E3E52'; c.lineWidth = R * 0.2; c.stroke();
    c.strokeStyle = 'rgba(255,255,255,0.35)'; c.lineWidth = R * 0.05; c.beginPath(); c.arc(0, 0, R * 0.93, PI * 1.05, PI * 1.6); c.stroke();
    /* köprü parçası */
    c.strokeStyle = '#4E3E52'; c.lineWidth = R * 0.16; c.lineCap = 'round';
    c.beginPath(); c.moveTo(R * 0.94, -R * 0.2); c.quadraticCurveTo(R * 1.25, -R * 0.42, R * 1.5, -R * 0.24); c.stroke();
    /* sap */
    c.beginPath(); c.moveTo(-R * 0.98, -R * 0.15); c.lineTo(-R * 1.6, -R * 0.05); c.stroke();
    /* parıltı */
    var p = 0.55 + 0.25 * sin(t * 1.3);
    c.strokeStyle = 'rgba(255,255,255,' + p + ')'; c.lineWidth = R * 0.12;
    c.beginPath(); c.arc(0, 0, R * 0.62, PI * 1.15, PI * 1.45); c.stroke();
    c.beginPath(); c.moveTo(R * 0.15, R * 0.35); c.lineTo(R * 0.35, R * 0.15); c.stroke();
    c.restore();
  }
  /* çizme bağcığı: hayalet çizme + o renkte bağcık */
  function bagcikKanit(c, x, y, r, col, t) {
    var T = ton(col), s = r / 72;
    c.save(); c.translate(x - r * 0.12, y - r * 0.02); c.scale(s, s);
    cizmeYol(c); c.fillStyle = 'rgba(255,250,240,0.38)'; c.fill();
    c.setLineDash([5, 3.6]); c.strokeStyle = 'rgba(255,253,246,0.9)'; c.lineWidth = 1.8; c.stroke(); c.setLineDash([]);
    c.restore();
    /* bağcık: fiyonk + iki uç + ucunda beyaz kılıf */
    var bx = x + r * 0.02, by = y + r * 0.06, sal = sin(t * 1.5) * r * 0.01;
    c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
    function yol() {
      c.beginPath();
      c.moveTo(bx, by); c.bezierCurveTo(bx - r * 0.2, by - r * 0.34, bx - r * 0.44, by - r * 0.1, bx, by);
      c.moveTo(bx, by); c.bezierCurveTo(bx + r * 0.22, by - r * 0.36, bx + r * 0.46, by - r * 0.06, bx, by);
      c.moveTo(bx, by); c.bezierCurveTo(bx - r * 0.08, by + r * 0.2, bx - r * 0.3, by + r * 0.28, bx - r * 0.36 + sal, by + r * 0.5);
      c.moveTo(bx, by); c.bezierCurveTo(bx + r * 0.12, by + r * 0.16, bx + r * 0.36, by + r * 0.22, bx + r * 0.5, by + r * 0.42 + sal);
    }
    c.save(); c.translate(r * 0.012, r * 0.02); yol(); c.strokeStyle = 'rgba(70,40,30,0.22)'; c.lineWidth = r * 0.06; c.stroke(); c.restore();
    yol(); c.strokeStyle = T.d; c.lineWidth = r * 0.075; c.stroke();
    yol(); c.strokeStyle = T.b; c.lineWidth = r * 0.054; c.stroke();
    c.translate(-r * 0.006, -r * 0.008); yol(); c.strokeStyle = rgba(T.l, 0.7); c.lineWidth = r * 0.012; c.stroke();
    c.restore();
    [[bx - r * 0.36 + sal, by + r * 0.5, 0.9], [bx + r * 0.5, by + r * 0.42 + sal, 0.6]].forEach(function (p) {
      c.save(); c.translate(p[0], p[1]); c.rotate(p[2]); rr(c, -r * 0.025, -r * 0.02, r * 0.05, r * 0.1, r * 0.02); c.fillStyle = '#F4EFE8'; c.fill(); c.restore();
    });
    kure(c, bx, by, r * 0.06, T.b);
  }
  /* dondurma damlası */
  function damlaKanit(c, x, y, r, t) {
    var cx = x, cy = y + r * 0.08;
    golge(c, cx, cy + r * 0.12, r * 0.5, r * 0.2, 0.18);
    c.save(); c.translate(cx, cy); var s = r / 100; c.scale(s, s);
    c.fillStyle = DONDURMA; c.beginPath(); c.moveTo(-34, 0);
    c.bezierCurveTo(-40, -22, -12, -30, 4, -24); c.bezierCurveTo(26, -32, 46, -14, 38, 4); c.bezierCurveTo(46, 22, 18, 30, 4, 22); c.bezierCurveTo(-14, 32, -42, 22, -34, 0); c.fill();
    c.fillStyle = lit(DONDURMA, 0.25); el(c, -6, -6, 22, 10, -0.15); c.fill();
    c.fillStyle = 'rgba(255,255,255,0.7)'; el(c, -14, -12, 9, 4, -0.2); c.fill(); el(c, 22, -10, 4, 2.5); c.fill();
    c.fillStyle = DONDURMA; el(c, 54, -24, 8, 7); c.fill(); el(c, -54, 22, 6, 5); c.fill(); el(c, 40, 36, 5, 4); c.fill();
    c.fillStyle = 'rgba(255,255,255,0.7)'; el(c, 52, -26, 2.5, 2); c.fill();
    /* külah kırıntıları */
    [[-36, -46, 0.3], [-18, 52, -0.4], [62, 14, 0.8]].forEach(function (p) {
      c.save(); c.translate(p[0], p[1]); c.rotate(p[2]); rr(c, -7, -6, 14, 12, 2); c.fillStyle = '#E0A960'; c.fill();
      c.strokeStyle = 'rgba(140,90,40,0.6)'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(-7, 0); c.lineTo(7, 0); c.moveTo(0, -6); c.lineTo(0, 6); c.stroke(); c.restore();
    });
    c.restore();
  }
  /* çiçek yaprakları */
  function yaprakKanit(c, x, y, r, t) {
    var P = [[-0.38, -0.3, 0.4], [-0.1, -0.42, -0.6], [0.3, -0.26, 1.2], [-0.42, 0.22, 2.2], [0.06, 0.34, -1.4], [0.42, 0.2, 0.2], [-0.12, 0.02, 2.8]];
    P.forEach(function (p, i) {
      var px = x + p[0] * r, py = y + p[1] * r + sin(t * 1.1 + i) * r * 0.008;
      c.save(); c.translate(px, py); c.rotate(p[2] + sin(t * 0.8 + i) * 0.04);
      golge(c, r * 0.02, r * 0.03, r * 0.12, r * 0.05, 0.25);
      c.fillStyle = '#FFFFFF'; el(c, 0, 0, r * 0.13, r * 0.055); c.fill();
      c.strokeStyle = 'rgba(170,150,160,0.5)'; c.lineWidth = r * 0.008; c.stroke();
      c.strokeStyle = 'rgba(200,190,195,0.6)'; c.beginPath(); c.moveTo(-r * 0.1, 0); c.lineTo(r * 0.08, 0); c.stroke();
      c.restore();
    });
    /* sarı göbek parçası (papatya olduğu anlaşılsın) */
    kure(c, x + r * 0.12, y - r * 0.02, r * 0.075, '#F5BE3A');
    c.fillStyle = 'rgba(200,140,30,0.6)';
    for (var i = 0; i < 6; i++) { c.beginPath(); c.arc(x + r * 0.12 + cos(i) * r * 0.035, y - r * 0.02 + sin(i) * r * 0.035, r * 0.009, 0, TAU); c.fill(); }
  }
  /* balon ipi ve düğümü */
  function ipKanit(c, x, y, r, t) {
    var dal = sin(t * 1.3) * r * 0.02;
    var kx = x + r * 0.28, ky = y - r * 0.4;
    c.save(); c.lineCap = 'round';
    function yol() { c.beginPath(); c.moveTo(kx, ky + r * 0.05); c.bezierCurveTo(x + r * 0.5, y - r * 0.05 + dal, x - r * 0.1, y - r * 0.1, x - r * 0.02, y + r * 0.2); c.bezierCurveTo(x + r * 0.06, y + r * 0.46, x - r * 0.4, y + r * 0.4, x - r * 0.52, y + r * 0.58 + dal); }
    c.save(); c.translate(r * 0.012, r * 0.025); yol(); c.strokeStyle = 'rgba(70,40,30,0.2)'; c.lineWidth = r * 0.03; c.stroke(); c.restore();
    yol(); c.strokeStyle = '#7E6672'; c.lineWidth = r * 0.032; c.stroke();
    yol(); c.strokeStyle = 'rgba(255,255,255,0.35)'; c.lineWidth = r * 0.007; c.stroke();
    c.restore();
    /* düğüm: balonun ağız lastiği (balon renginde) */
    c.save(); c.translate(kx, ky); c.rotate(-0.3); c.scale(1.8, 1.8);
    c.fillStyle = dk(BALON, 0.1); c.beginPath(); c.moveTo(-r * 0.1, -r * 0.13); c.quadraticCurveTo(0, -r * 0.02, r * 0.1, -r * 0.13); c.lineTo(r * 0.05, r * 0.02); c.lineTo(-r * 0.05, r * 0.02); c.closePath(); c.fill();
    kure(c, 0, r * 0.04, r * 0.06, BALON);
    c.fillStyle = 'rgba(255,255,255,0.6)'; el(c, -r * 0.02, -r * 0.08, r * 0.025, r * 0.012); c.fill();
    c.restore();
  }
  /* tüy (yerde) */
  function tuyKanit(c, x, y, r, t) {
    c.save(); c.translate(x, y); var s = r / 62; c.scale(s, s); tuyCiz(c, t); c.restore();
  }
  /* çamurda basılmış çukur */
  function cukur(c, yolFn) {
    c.save(); c.translate(0, 3); yolFn(); c.fillStyle = 'rgba(235,205,175,0.5)'; c.fill(); c.restore();
    yolFn(); c.fillStyle = 'rgba(70,45,32,0.75)'; c.fill();
    c.save(); yolFn(); c.clip(); c.translate(0, 6); yolFn(); c.fillStyle = 'rgba(122,90,68,0.8)'; c.fill(); c.restore();
  }
  function patiCukur(c, x, y, s, a) {
    c.save(); c.translate(x, y); c.rotate(a || 0); c.scale(s, s);
    cukur(c, function () { c.beginPath(); c.moveTo(-36, 22); c.bezierCurveTo(-44, -6, -18, -22, 0, -22); c.bezierCurveTo(18, -22, 44, -6, 36, 22); c.bezierCurveTo(30, 40, -30, 40, -36, 22); c.closePath(); });
    [[-42, -44, -0.45], [-15, -64, -0.14], [15, -64, 0.14], [42, -44, 0.45]].forEach(function (p) {
      cukur(c, function () { c.beginPath(); c.ellipse(p[0], p[1], 12.5, 16, p[2], 0, TAU); });
    });
    c.restore();
  }
  function cizmeIzi(c, x, y, s, a) {
    c.save(); c.translate(x, y); c.rotate(a || 0); c.scale(s, s);
    /* çizme tabanı: geniş burun, dar bel, ayrı topuk */
    var on = function () { c.beginPath(); c.moveTo(-26, 0); c.bezierCurveTo(-34, -40, -22, -78, 0, -80); c.bezierCurveTo(24, -78, 34, -40, 26, 0); c.quadraticCurveTo(18, 14, 0, 14); c.quadraticCurveTo(-18, 14, -26, 0); c.closePath(); };
    var top = function () { c.beginPath(); c.moveTo(-21, 34); c.quadraticCurveTo(-23, 74, 0, 76); c.quadraticCurveTo(23, 74, 21, 34); c.quadraticCurveTo(0, 28, -21, 34); c.closePath(); };
    cukur(c, on); cukur(c, top);
    c.save(); on(); c.clip();
    c.strokeStyle = 'rgba(175,140,108,0.95)'; c.lineWidth = 6.5; c.lineCap = 'round';
    for (var i = 0; i < 6; i++) { var yy = -66 + i * 13; c.beginPath(); c.moveTo(-30, yy + 6); c.lineTo(0, yy - 2); c.lineTo(30, yy + 6); c.stroke(); }
    c.restore();
    c.save(); top(); c.clip();
    c.strokeStyle = 'rgba(175,140,108,0.95)'; c.lineWidth = 6.5; c.lineCap = 'round';
    for (i = 0; i < 3; i++) { c.beginPath(); c.moveTo(-24, 44 + i * 11); c.lineTo(24, 44 + i * 11); c.stroke(); }
    c.restore();
    c.restore();
  }
  function yaprak(c, x, y, s, a) {
    c.save(); c.translate(x, y); c.rotate(a); c.scale(s, s);
    c.beginPath(); c.moveTo(-34, 0); c.quadraticCurveTo(-6, -22, 34, 0); c.quadraticCurveTo(-6, 22, -34, 0); c.closePath();
    c.fillStyle = hg(c, -34, 34, ['#D9B865', '#C9993E', '#B07E34']); c.fill();
    c.strokeStyle = 'rgba(120,80,30,0.7)'; c.lineWidth = 2.2; c.beginPath(); c.moveTo(-40, 1); c.lineTo(28, 0); c.stroke();
    c.restore();
  }
  function izKanit(c, ip, x, y, r, t) {
    var s = r / 190;
    if (ip.ozellik === 'cizme' && ip.deger === 'var' && !ip.degil) {
      /* iki çizme izi, adım adım */
      cizmeIzi(c, x - r * 0.3, y + r * 0.2, 1.35 * s, 0.3);
      cizmeIzi(c, x + r * 0.3, y - r * 0.12, 1.35 * s, 0.3);
    } else if (ip.ozellik === 'cizme') {
      /* çizmesi yok: çıplak pati izleri yürüyor */
      var IZ = [[-0.5, 0.48], [-0.16, 0.24], [0.16, -0.06], [0.5, -0.3]];
      IZ.forEach(function (p, i) { patiCukur(c, x + p[0] * r, y + p[1] * r + (i % 2 ? -r * 0.1 : r * 0.1), 0.85 * s, 0.95); });
    } else if (ip.deger === 'buyuk') {
      patiCukur(c, x + 6 * s, y + 30 * s, 2.25 * s, -0.08);
      yaprak(c, x - 120 * s, y - 112 * s, s, -0.5);
      kure(c, x + 128 * s, y + 104 * s, 11 * s, '#B9A898');
    } else {
      yaprak(c, x - 30 * s, y - 6 * s, s, -0.5);
      kure(c, x + 66 * s, y - 70 * s, 11 * s, '#B9A898');
      [[-96, 92], [-52, 96], [30, 50], [64, 36]].forEach(function (p, i) { patiCukur(c, x + p[0] * s, y + p[1] * s - (i % 2) * 18 * s, 0.3 * s, 1.1); });
    }
    c.fillStyle = 'rgba(255,248,235,' + (0.16 + 0.07 * sin(t * 1.5)) + ')'; el(c, x - r * 0.5, y + r * 0.6, r * 0.22, r * 0.05); c.fill();
  }

  /* --- tanık kuş --- */
  var uykuluDestek = null;
  function kusUykuluBiliyor() {
    if (uykuluDestek === null) { try { uykuluDestek = String(g.KARAKTER.kus).indexOf('uykulu') >= 0; } catch (e) { uykuluDestek = false; } }
    return uykuluDestek;
  }
  function kendiKus(c, x, y, s, t, poz, uykulu) {
    c.save(); c.translate(x, y); c.scale(s, s);
    var n = sin(t * 2.2) * 1.5, ag = poz === 'konus' ? (sin(t * 9) * 0.5 + 0.5) * 4 : 0;
    golge(c, 0, 0, 30, 6, 0.25);
    c.fillStyle = '#8C6448'; c.beginPath(); c.moveTo(-20, -26); c.lineTo(-44, -40); c.lineTo(-40, -24); c.lineTo(-18, -16); c.fill();
    kure(c, 0, -28 + n, 26, '#B88560');
    c.fillStyle = '#F6E6CC'; el(c, 8, -20 + n, 15, 13); c.fill();
    c.fillStyle = '#9A6A4A'; el(c, -6, -30 + n, 16, 10, -0.35); c.fill();
    kure(c, 12, -52 + n, 18, '#B88560');
    c.fillStyle = '#E9B45C'; c.beginPath(); c.moveTo(27, -55 + n); c.lineTo(38, -52 + n - ag * 0.3); c.lineTo(27, -48 + n); c.fill();
    c.fillStyle = '#E9B45C'; c.beginPath(); c.moveTo(27, -49 + n); c.lineTo(35, -48 + n + ag); c.lineTo(27, -46 + n); c.fill();
    if (uykulu) { c.strokeStyle = '#2E2430'; c.lineWidth = 2.4; c.lineCap = 'round'; c.beginPath(); c.arc(18, -56 + n, 4, 0.15 * PI, 0.85 * PI); c.stroke(); }
    else { c.fillStyle = '#2E2430'; c.beginPath(); c.arc(18, -55 + n, 4, 0, TAU); c.fill(); c.fillStyle = '#FFF'; c.beginPath(); c.arc(19.5, -56.5 + n, 1.4, 0, TAU); c.fill(); }
    c.strokeStyle = '#C98E54'; c.lineWidth = 3; c.lineCap = 'round';
    c.beginPath(); c.moveTo(-5, -4); c.lineTo(-6, 1); c.moveTo(6, -4); c.lineTo(6, 1); c.stroke();
    c.restore();
  }
  function kusCiz(c, x, y, s, t, poz, uykulu) {
    var K = g.KARAKTER;
    if (K && typeof K.kus === 'function') {
      try {
        c.save(); c.translate(x, y); c.scale(s, s);
        K.kus(c, 0, 0, t, { poz: poz, k: 0, yon: 1, uykulu: !!uykulu });
        if (uykulu && !kusUykuluBiliyor()) {
          /* eski KARAKTER: göz kapağını biz indiririz (baş merkezi ~ (11,-51), göz ~ (+7.5,-2)) */
          c.translate(11, -51); c.fillStyle = '#A97852';
          c.beginPath(); c.ellipse(7.5, -3.6, 6.2, 4.6, 0, PI, TAU); c.closePath(); c.fill();
          c.strokeStyle = '#35221F'; c.lineWidth = 1.8; c.beginPath(); c.moveTo(1.6, -2.4); c.lineTo(13.4, -2.4); c.stroke();
        }
        c.restore(); return;
      } catch (e) { try { c.restore(); } catch (x2) {} hata('IPUCU.kus', e); }
    }
    kendiKus(c, x, y, s * 1.1, t, poz, uykulu);
  }
  function konusmaBalonu(c, x, y, rx, ry, kx, ky) {
    c.save();
    c.shadowColor = 'rgba(70,40,60,0.22)'; c.shadowBlur = ry * 0.18; c.shadowOffsetY = ry * 0.06;
    c.fillStyle = '#FFFBF2';
    el(c, x, y, rx, ry); c.fill();
    c.beginPath(); c.moveTo(x - rx * 0.5, y + ry * 0.66); c.quadraticCurveTo(x - rx * 0.7, y + ry * 1.0, kx, ky); c.quadraticCurveTo(x - rx * 0.2, y + ry * 0.95, x - rx * 0.1, y + ry * 0.9); c.fill();
    c.restore();
    c.strokeStyle = 'rgba(200,170,150,0.35)'; c.lineWidth = max(1.5, ry * 0.03); el(c, x, y, rx - ry * 0.06, ry * 0.94); c.stroke();
  }
  function tanikKanit(c, ip, x, y, r, t) {
    var gn = genis(ip), uyk = ip.emin === false;
    var bx = x + r * (gn ? 0.1 : 0.2), by = y - r * (gn ? 0.24 : 0.2), brx = r * (gn ? 0.66 : 0.5), bry = r * (gn ? 0.44 : 0.5);
    kusCiz(c, x - r * 0.52, y + r * 0.68, r / 122, t, uyk ? 'otur' : 'konus', uyk);
    konusmaBalonu(c, bx, by, brx, bry, x - r * 0.3, y + r * 0.1);
    var kr = gn ? brx / 1.6 : bry * 0.7;
    kartCiz(c, sadeKopya(ip), bx, by, kr, t);
    if (uyk) uykuluAy(c, x - r * 0.5, y - r * 0.02, r * 0.1);
  }
  function sadeKopya(ip) { var o = {}; for (var k in ip) o[k] = ip[k]; delete o.emin; return o; }
  /* ses: kuş dinler, notalar kulağına akar */
  function nota(c, x, y, s, col, cift) {
    c.save(); c.translate(x, y); c.scale(s, s); c.fillStyle = col; c.strokeStyle = col; c.lineWidth = 5; c.lineCap = 'round';
    c.beginPath(); c.ellipse(0, 0, 11, 8, -0.4, 0, TAU); c.fill();
    c.beginPath(); c.moveTo(9, -3); c.lineTo(9, -46); c.stroke();
    if (cift) { c.beginPath(); c.ellipse(34, -8, 11, 8, -0.4, 0, TAU); c.fill(); c.beginPath(); c.moveTo(43, -11); c.lineTo(43, -54); c.stroke(); c.lineWidth = 8; c.beginPath(); c.moveTo(9, -46); c.lineTo(43, -54); c.stroke(); }
    else { c.beginPath(); c.moveTo(9, -46); c.quadraticCurveTo(26, -38, 22, -22); c.stroke(); }
    c.restore();
  }
  function sesKanit(c, ip, x, y, r, t) {
    var bs = r / 100, kx = x - r * 0.46, ky = y + r * 0.66, egim = 0.17, i;
    var hx2 = kx + (9 * cos(egim) + 51 * sin(egim)) * bs, hy2 = ky + (9 * sin(egim) - 51 * cos(egim)) * bs;
    var sx = x + r * 0.86, sy = y - r * 0.42, yon = Math.atan2(sy - hy2, sx - hx2);
    var gr = c.createRadialGradient(hx2, hy2, 2, hx2, hy2, r * 0.34);
    gr.addColorStop(0, 'rgba(255,240,200,0.6)'); gr.addColorStop(1, 'rgba(255,240,200,0)');
    c.fillStyle = gr; c.beginPath(); c.arc(hx2, hy2, r * 0.34, 0, TAU); c.fill();
    c.save(); c.translate(kx, ky); c.rotate(egim); kusCiz(c, 0, 0, bs, t, 'otur', false); c.restore();
    c.save(); c.lineCap = 'round';
    for (i = 0; i < 3; i++) {
      var k = 1 - ((t * 0.35 + i / 3) % 1), rad = 18 * bs * 0.95 + k * r * 0.6;
      var a = min(1, (1 - k) * 4) * min(1, k * 14);
      c.strokeStyle = 'rgba(122,78,126,' + (0.8 * a) + ')'; c.lineWidth = r * (0.03 + 0.012 * k);
      var yay = 0.38 + 0.12 * k;
      c.beginPath(); c.arc(hx2, hy2, rad, yon - yay, yon + yay); c.stroke();
    }
    c.restore();
    var N = [['#7A4E7E', false, 1.2], ['#B3824A', true, 1.0], ['#9C6AA0', false, 0.95]];
    for (i = 0; i < 3; i++) {
      var k2 = (t * 0.2 + i / 3) % 1, a2 = sin(k2 * PI);
      var nx0 = x + r * 0.86, ny0 = y - r * (0.62 - i * 0.2), ex = hx2 + cos(yon) * r * 0.36, ey = hy2 + sin(yon) * r * 0.36;
      var nx = nx0 + (ex - nx0) * k2, ny = ny0 + (ey - ny0) * k2 + sin(k2 * TAU + i) * r * 0.04;
      c.save(); c.globalAlpha = min(1, a2 * 1.4); nota(c, nx, ny, r / 190 * N[i][2] * (0.8 + 0.2 * a2), N[i][0], N[i][1]); c.restore();
    }
  }
  /* fotoğraf: bantlı polaroid, içinde kart */
  function fotoKanit(c, ip, x, y, r, t) {
    var gn = genis(ip), w = r * (gn ? 1.5 : 1.12), h = r * (gn ? 1.12 : 1.3), alt = h * 0.16, ic = w * 0.07;
    c.save(); c.translate(x, y + r * 0.02); c.rotate(-0.06 + sin(t * 0.9) * 0.01);
    c.save(); c.shadowColor = 'rgba(60,35,30,0.35)'; c.shadowBlur = r * 0.08; c.shadowOffsetY = r * 0.03;
    rr(c, -w / 2, -h / 2, w, h, r * 0.025); c.fillStyle = '#FFFDF8'; c.fill(); c.restore();
    var fx = -w / 2 + ic, fy = -h / 2 + ic, fw = w - 2 * ic, fh = h - ic - alt - ic;
    c.fillStyle = vg(c, fy, fy + fh, ['#CFE3EE', '#EAF0E6', '#E8DCC2']); c.fillRect(fx, fy, fw, fh);
    c.fillStyle = 'rgba(190,170,130,0.35)'; c.fillRect(fx, fy + fh * 0.72, fw, fh * 0.28);
    c.save(); c.beginPath(); c.rect(fx, fy, fw, fh); c.clip();
    var kr = gn ? min(fh * 0.5, fw / 3.1) : min(fw, fh) * 0.42;
    kartCiz(c, ip, 0, fy + fh / 2, kr, t);
    var gr = c.createLinearGradient(fx, fy, fx + fw, fy + fh); gr.addColorStop(0, 'rgba(255,255,255,0.22)'); gr.addColorStop(0.4, 'rgba(255,255,255,0)'); c.fillStyle = gr; c.fillRect(fx, fy, fw, fh);
    c.restore();
    /* bant */
    c.save(); c.translate(0, -h / 2); c.rotate(0.05); c.fillStyle = 'rgba(245,232,200,0.75)'; c.fillRect(-w * 0.16, -r * 0.05, w * 0.32, r * 0.11); c.restore();
    c.restore();
  }
  /* gölge: ışıklı perde, üstünde küçük koyu şekil (kart resminin gölgesi) + renkli kart rozeti */
  var golgeOnbellek = {};
  function golgeResmi(ip, R, olc) {
    var d = typeof document !== 'undefined' && document.createElement ? document : null;
    if (!d) return null;
    var key = JSON.stringify([ip.ozellik, ip.deger, ip.ve || 0, ip.kart || 0, Math.round(R), Math.round(olc * 10)]);
    if (golgeOnbellek[key]) return golgeOnbellek[key];
    var W = genis(ip) ? 3.4 * R : 2.2 * R, H = 2.2 * R;
    var cv = d.createElement('canvas'); cv.width = Math.ceil(W * olc); cv.height = Math.ceil(H * olc);
    var c = cv.getContext('2d'); c.scale(olc, olc);
    var o = sadeKopya(ip); delete o.degil;
    kartCiz(c, o, W / 2, H / 2, R, 0);
    c.globalCompositeOperation = 'source-in'; c.fillStyle = 'rgba(58,40,52,0.88)'; c.fillRect(0, 0, W, H);
    var s = { cv: cv, w: W, h: H };
    golgeOnbellek[key] = s; return s;
  }
  function golgeKanit(c, ip, x, y, r, t) {
    var sw = r * 1.36, sh = r * 1.0, sx = x - r * 0.04, sy = y - r * 0.16;
    /* perde çerçevesi */
    rr(c, sx - sw / 2 - r * 0.06, sy - sh / 2 - r * 0.06, sw + r * 0.12, sh + r * 0.12, r * 0.05); c.fillStyle = '#8A5A3C'; c.fill();
    var gr = c.createRadialGradient(sx, sy, r * 0.05, sx, sy, sw * 0.7);
    gr.addColorStop(0, '#FFF6D8'); gr.addColorStop(0.7, '#F7DFA6'); gr.addColorStop(1, '#E7BE78');
    c.fillStyle = gr; c.fillRect(sx - sw / 2, sy - sh / 2, sw, sh);
    c.strokeStyle = 'rgba(200,150,90,0.25)'; c.lineWidth = max(1, r * 0.01);
    for (var i = 1; i < 6; i++) { c.beginPath(); c.moveTo(sx - sw / 2 + sw * i / 6, sy - sh / 2); c.lineTo(sx - sw / 2 + sw * i / 6, sy + sh / 2); c.stroke(); }
    /* gölge şekli (hafif sallanır) */
    var m = null, olc = 2;
    try { var tr = c.getTransform && c.getTransform(); if (tr) olc = max(1, min(4, Math.sqrt(tr.a * tr.a + tr.b * tr.b))); } catch (e) {}
    var R = r * 0.3;
    m = golgeResmi(ip, R, olc);
    c.save(); c.translate(sx, sy + sin(t * 1.2) * r * 0.01); c.rotate(sin(t * 0.9) * 0.03);
    if (m) c.drawImage(m.cv, -m.w / 2, -m.h / 2, m.w, m.h);
    c.restore();
    /* renkli rozet */
    var rx = x + r * 0.46, ry = y + r * 0.56, rr2 = r * (genis(ip) ? 0.3 : 0.24);
    c.save(); c.shadowColor = 'rgba(40,25,30,0.35)'; c.shadowBlur = r * 0.04;
    c.fillStyle = '#FFFBF2';
    if (genis(ip)) { rr(c, rx - rr2 * 1.75, ry - rr2, rr2 * 3.5, rr2 * 2, rr2); c.fill(); }
    else { c.beginPath(); c.arc(rx, ry, rr2, 0, TAU); c.fill(); }
    c.restore();
    kartCiz(c, ip, rx, ry, rr2 * 0.78, t);
  }
  function buyutec(ctx, ip, x, y, r, t) {
    if (!ctx || !ip) return false;
    var b = ip.bulus;
    if (b !== 'buyutec' && b !== 'bilbo' && b !== 'iz' && b !== 'tanik' && b !== 'ses' && b !== 'foto' && b !== 'golge') return false;
    t = t || 0;
    ctx.save();
    try {
      ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.clip();
      var z = ZEMIN[ip.nokta] || 'tas';
      if (b === 'bilbo' && (z === 'tas' || z === 'cimen')) z = 'toprak';
      if (z === 'toprak') z = 'toprak2';
      if (b === 'iz' && z !== 'camur' && z !== 'kum' && z !== 'islak' && z !== 'baharat' && z !== 'talas') z = 'camur';
      if (b === 'tanik' || b === 'ses') z = 'gok';
      if (b === 'golge') z = 'oda';
      if (z === 'toprak2') toprak(ctx, x, y, r); else zemin(ctx, z, x, y, r);
      var oz = ip.ozellik, d = ip.deger;
      var col = (renkTablo()[d]) || YEDEK_RENK[d] || '#9E8063';
      if (b === 'tanik') tanikKanit(ctx, ip, x, y, r, t);
      else if (b === 'ses') sesKanit(ctx, ip, x, y, r, t);
      else if (b === 'iz') izKanit(ctx, ip, x, y, r, t);
      else if (b === 'foto') fotoKanit(ctx, ip, x, y, r, t);
      else if (b === 'golge') golgeKanit(ctx, ip, x, y, r, t);
      else if (oz === 'sapka' && !Array.isArray(d) && d !== 'var' && !ip.degil) kurdeleKanit(ctx, x, y, r, col, t);
      else if (oz === 'atki' && !Array.isArray(d) && d !== 'var' && !ip.degil) yunKanit(ctx, x, y, r, col, t);
      else if (oz === 'cizme' && !Array.isArray(d) && d !== 'var' && !ip.degil) bagcikKanit(ctx, x, y, r, col, t);
      else if (oz === 'gozluk' && !ip.degil) camKanit(ctx, x, y, r, t);
      else if (oz === 'el' && d === 'dondurma' && !ip.degil) damlaKanit(ctx, x, y, r, t);
      else if (oz === 'el' && d === 'cicek' && !ip.degil) yaprakKanit(ctx, x, y, r, t);
      else if (oz === 'el' && d === 'balon' && !ip.degil) ipKanit(ctx, x, y, r, t);
      else if (oz === 'tur' && ip.kart === 'tuy') tuyKanit(ctx, x, y, r, t);
      else {
        /* başka bir şey yerde bulunduysa: anlam resmi yerde yatar */
        golge(ctx, x, y + r * 0.42, r * 0.5, r * 0.08, 0.25);
        kartCiz(ctx, ip, x, y, genis(ip) ? r * 0.44 : r * 0.55, t);
      }
      var gg = ctx.createRadialGradient(x, y, r * 0.7, x, y, r);
      gg.addColorStop(0, 'rgba(70,40,60,0)'); gg.addColorStop(1, 'rgba(70,40,60,0.22)');
      ctx.fillStyle = gg; ctx.fillRect(x - r, y - r, 2 * r, 2 * r);
    } catch (e) { hata('IPUCU.buyutec', e); }
    ctx.restore();
    return true;
  }
  function toprak(c, x, y, r) {
    var R = rastgele(55);
    c.fillStyle = vg(c, y - r, y + r, ['#C9A57E', '#B28D69']); c.fillRect(x - r, y - r, 2 * r, 2 * r);
    for (var i = 0; i < 40; i++) kure(c, x + (R() - 0.5) * 2 * r, y + (R() - 0.5) * 2 * r, r * (0.015 + R() * 0.03), R() < 0.5 ? '#D8BC98' : '#A88462');
  }

  g.IPUCU = { kart: kart, genis: genis, buyutec: buyutec, _zemin: ZEMIN };
})(typeof window !== 'undefined' ? window : globalThis);
