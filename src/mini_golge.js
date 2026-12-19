/* Gölge oyunu (Karagöz perdesi) — araştırma masası eklentisi (PLAN50 §4.4 'golge', §7.4).
   Üstte arkadan ışıklı bez perde; çubuk üstünde hafifçe sallanan SİYAH bir gölge. Altta üç kart.
   İpucu türleri: tur = X (o hayvanın gölgesi) · sapka = var (şapkalı biri) · el = X (elinde X tutan biri).
   Doğru kart → gölge yavaşça renklenir (kod 1, bir kez). Yanlış kart → kart hafifçe sallanır (kod −1, ceza yok).
   Yalnız MERCEK.ALAN içine çizer (x 330–1270, y 262–798). Klasik script; KARAKTER / EFEKT / DF yoksa da çökmez. */
(function (g) {
  'use strict';
  var TAU = Math.PI * 2, sin = Math.sin, cos = Math.cos, min = Math.min, max = Math.max, abs = Math.abs;
  var XLER = [510, 800, 1090], KART_Y = 680, KART_W = 236, KART_H = 222;
  var PERDE = { x: 478, y: 290, w: 644, h: 244 };          // ışıklı bez (çerçeve dışında 18 birim)
  var AYAK_X = 800, AYAK_Y = 522;                          // gölgenin ayak noktası (perdenin içinde)
  var MAX_H = 214, MAX_W = 330;                            // gölge en çok bu kadar yer kaplar
  var R = 1.5;                                             // gölge tuvalinin çözünürlüğü (piksel / birim)
  var EKSI = 8;                                            // eski sekiz tür (gölgeleri birbirinden ayrılsın diye sırayla)
  var ESKI_TURLER = ['kedi', 'tavsan', 'ordek', 'ayi', 'tilki', 'kirpi', 'fare', 'kurbaga'];
  var ESYALAR = ['balon', 'cicek', 'dondurma'];

  function hata(e) { try { if (g.DF && DF.hata) DF.hata('mini_golge', e); } catch (x) {} }
  function simdi() { return g.DF && typeof DF.zaman === 'number' ? DF.zaman : 0; }
  function K() { return g.KARAKTER || null; }
  function rr(c, x, y, w, h, r) {
    c.beginPath();
    if (c.roundRect) c.roundRect(x, y, w, h, r);
    else { c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  }
  function daire(c, x, y, rx, ry, renk) { c.beginPath(); c.ellipse(x, y, max(.01, rx), max(.01, ry), 0, 0, TAU); c.fillStyle = renk; c.fill(); }
  function yumusat(k) { k = max(0, min(1, k)); return k * k * (3 - 2 * k); }

  /* ---------- ipucundan gölgenin ne olduğunu çıkar ---------- */
  function tek(ip) {                       // ilk değer (dizi ise)
    var d = ip && ip.deger;
    return Array.isArray(d) ? d[0] : d;
  }
  function turler(o) {
    var Kr = K(), hepsi = (Kr && Kr.TURLER && Kr.TURLER.length) ? Kr.TURLER : ESKI_TURLER;
    return hepsi;
  }
  // gölge türü: {cesit:'tur', tur} | {cesit:'kukla', sapka:bool, atki:bool, el:null|ad}
  function golgeNe(ip) {
    var oz = ip && ip.ozellik, d = tek(ip), degil = !!(ip && ip.degil);
    if (oz === 'tur') return { cesit: 'tur', tur: d || 'kedi' };
    if (oz === 'sapka') return { cesit: 'kukla', sapka: !degil, atki: false, el: null };
    if (oz === 'atki') return { cesit: 'kukla', sapka: false, atki: !degil, el: null };
    if (oz === 'el') {
      var ad = d === 'var' || ESYALAR.indexOf(d) < 0 ? 'balon' : d;
      return { cesit: 'kukla', sapka: false, atki: false, el: degil ? null : ad };
    }
    return { cesit: 'kukla', sapka: true, atki: false, el: null };
  }
  // kartlar: dizi; her biri {tip:'tur'|'sapka'|'yok'|'atki'|'el', ad}
  function kartlar(o) {
    var ip = o.ip || {}, oz = ip.ozellik, n = o.golge, dogru, yanlis = [];
    if (n.cesit === 'tur') {
      dogru = { tip: 'tur', ad: n.tur };
      var sup = (o.v && o.v.supheliler) || [], i, t;
      for (i = 0; i < sup.length && yanlis.length < 2; i++) {
        t = sup[i] && sup[i].tur;
        if (t && t !== n.tur && !yanlis.some(function (y) { return y.ad === t; })) yanlis.push({ tip: 'tur', ad: t });
      }
      var hepsi = turler(o), bas = (o.no * 3 + o.i) % hepsi.length;
      for (i = 0; i < hepsi.length && yanlis.length < 2; i++) {
        t = hepsi[(bas + i) % hepsi.length];
        if (t !== n.tur && !yanlis.some(function (y) { return y.ad === t; })) yanlis.push({ tip: 'tur', ad: t });
      }
    } else if (oz === 'el') {
      dogru = n.el ? { tip: 'el', ad: n.el } : { tip: 'yok' };
      ESYALAR.forEach(function (a) { if (a !== n.el && yanlis.length < 2) yanlis.push({ tip: 'el', ad: a }); });
    } else {
      var hep = [{ tip: 'sapka' }, { tip: 'yok' }, { tip: 'atki' }];
      var dt = n.sapka ? 'sapka' : n.atki ? 'atki' : 'yok';
      hep.forEach(function (k) { if (k.tip === dt) dogru = k; else yanlis.push(k); });
    }
    var cevap = (o.no * 7 + o.i * 5 + 1) % 3;
    var liste = yanlis.slice(0, 2);
    liste.splice(cevap, 0, dogru);
    return { liste: liste, cevap: cevap };
  }

  /* ---------- kukla (türü belli olmayan "biri"; Karagöz kuklası gibi) ---------- */
  var KUKLA = { ten: '#F3C9A2', tenK: '#D9A27A', giysi: '#B9784F', giysiK: '#8E5638', yanak: 'rgba(236,120,110,.45)' };
  function esyaCiz(c, ad, x, y, s, t) {            // (x,y) = elin yeri; eşya elden yukarı uzanır
    c.save(); c.translate(x, y); c.scale(s, s);
    if (ad === 'balon') {
      var by = -112, bx = 14 + 3 * sin(t * 1.3);
      c.strokeStyle = '#8B6B73'; c.lineWidth = 3; c.lineCap = 'round';
      c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(8, -30, -6, -60, bx, by + 40); c.stroke();
      c.beginPath(); c.moveTo(bx, by + 33); c.lineTo(bx - 7, by + 44); c.lineTo(bx + 7, by + 44); c.closePath(); c.fillStyle = '#B4599E'; c.fill();
      var gr = c.createRadialGradient(bx - 10, by - 14, 4, bx, by, 40);
      gr.addColorStop(0, '#F6B6E4'); gr.addColorStop(.6, '#D77FC3'); gr.addColorStop(1, '#A9529A');
      c.fillStyle = gr; c.beginPath(); c.ellipse(bx, by, 30, 36, 0, 0, TAU); c.fill();
      daire(c, bx - 11, by - 13, 6, 10, 'rgba(255,255,255,.55)');
    } else if (ad === 'cicek') {
      c.strokeStyle = '#5E8E4E'; c.lineWidth = 6; c.lineCap = 'round';
      c.beginPath(); c.moveTo(0, 4); c.quadraticCurveTo(-6, -30, 0, -58); c.stroke();
      c.fillStyle = '#6FA25C'; c.beginPath(); c.ellipse(-12, -26, 13, 6, -.6, 0, TAU); c.fill();
      for (var k = 0; k < 6; k++) {
        var a = k / 6 * TAU + .3;
        daire(c, cos(a) * 17, -74 + sin(a) * 17, 13, 13, k % 2 ? '#F29BC4' : '#EE86B6');
      }
      daire(c, 0, -74, 11, 11, '#F3A247'); daire(c, -3, -77, 4, 4, 'rgba(255,240,200,.8)');
    } else if (ad === 'dondurma') {
      c.beginPath(); c.moveTo(-22, -44); c.lineTo(22, -44); c.lineTo(0, 8); c.closePath();
      c.fillStyle = '#DDA15E'; c.fill();
      c.save(); c.clip(); c.strokeStyle = '#B97A3E'; c.lineWidth = 2.5;
      for (var j = -50; j < 60; j += 12) { c.beginPath(); c.moveTo(j, -50); c.lineTo(j + 40, 10); c.moveTo(j + 40, -50); c.lineTo(j, 10); c.stroke(); }
      c.restore();
      daire(c, 0, -58, 25, 23, '#F6A9C4');
      daire(c, -14, -46, 9, 7, '#F6A9C4'); daire(c, 3, -44, 9, 7, '#F6A9C4'); daire(c, 16, -47, 8, 7, '#F6A9C4');
      daire(c, -8, -66, 7, 5, 'rgba(255,255,255,.6)');
      daire(c, 0, -84, 6, 6, '#D9534F');
    }
    c.restore();
  }
  function sapkaKoy(c, x, y, r, t) {
    var Kr = K();
    if (Kr && Kr.ozellikCiz) { Kr.ozellikCiz(c, 'sapka', 'var', x, y, r, t); return; }
    c.save(); c.translate(x, y); var u = r / 50;
    rr(c, -44 * u, 6 * u, 88 * u, 14 * u, 7 * u); c.fillStyle = '#8D6E52'; c.fill();
    rr(c, -28 * u, -34 * u, 56 * u, 44 * u, 12 * u); c.fillStyle = '#9E8063'; c.fill();
    c.restore();
  }
  function atkiKoy(c, y, w, t) {                    // boyunda yumuşak, nötr kahve atkı
    c.save(); c.lineCap = 'round';
    c.strokeStyle = '#7C5E45'; c.lineWidth = 20; c.beginPath(); c.moveTo(-w, y - 4); c.quadraticCurveTo(0, y + 14, w, y - 4); c.stroke();
    c.strokeStyle = '#A88566'; c.lineWidth = 14; c.stroke();
    c.save(); c.translate(w * .45, y + 4); c.rotate(.12 + .04 * sin(t * 1.7));
    rr(c, -8, 0, 17, 46, 6); c.fillStyle = '#7C5E45'; c.fill(); rr(c, -6, 0, 13, 44, 5); c.fillStyle = '#A88566'; c.fill();
    c.restore(); c.restore();
  }
  // Kukla: ayak (0,0); boy ≈ 200. n: {sapka, atki, el}
  function kuklaCiz(c, n, t) {
    var kolKalk = !!n.el;
    c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
    // bacaklar
    c.strokeStyle = KUKLA.giysiK; c.lineWidth = 17;
    c.beginPath(); c.moveTo(-15, -40); c.lineTo(-17, -8); c.moveTo(15, -40); c.lineTo(17, -8); c.stroke();
    daire(c, -20, -6, 14, 8, '#6E4A35'); daire(c, 20, -6, 14, 8, '#6E4A35');
    // kollar
    c.strokeStyle = KUKLA.giysiK; c.lineWidth = 15;
    c.beginPath(); c.moveTo(-30, -102); c.quadraticCurveTo(-50, -80, -48, -56); c.stroke();
    daire(c, -48, -52, 10, 10, KUKLA.ten);
    var hx = kolKalk ? 58 : 48, hy = kolKalk ? -128 : -52;
    c.beginPath(); c.moveTo(30, -102); if (kolKalk) c.quadraticCurveTo(52, -104, hx, hy + 6); else c.quadraticCurveTo(50, -80, hx, hy - 4); c.stroke();
    // gövde (giysi)
    var gr = c.createLinearGradient(-40, -120, 40, -30);
    gr.addColorStop(0, '#D2946A'); gr.addColorStop(1, KUKLA.giysiK);
    c.fillStyle = gr; c.beginPath();
    c.moveTo(-26, -118); c.quadraticCurveTo(-48, -60, -40, -34); c.quadraticCurveTo(0, -24, 40, -34); c.quadraticCurveTo(48, -60, 26, -118); c.closePath(); c.fill();
    c.fillStyle = 'rgba(255,236,200,.5)'; for (var b = 0; b < 3; b++) daire(c, 0, -98 + b * 20, 4, 4, 'rgba(255,236,200,.6)');
    // baş
    var hgr = c.createRadialGradient(-12, -166, 6, 0, -150, 44);
    hgr.addColorStop(0, '#FBDCBD'); hgr.addColorStop(.7, KUKLA.ten); hgr.addColorStop(1, KUKLA.tenK);
    c.fillStyle = hgr; c.beginPath(); c.ellipse(0, -152, 38, 40, 0, 0, TAU); c.fill();
    // saç perçemi (şapka yoksa görünür)
    if (!n.sapka) { c.fillStyle = '#6B4A3A'; c.beginPath(); c.ellipse(0, -186, 26, 10, 0, 0, TAU); c.fill(); daire(c, 0, -196, 9, 9, '#6B4A3A'); }
    daire(c, -14, -152, 4.8, 5.6, '#35221F'); daire(c, 14, -152, 4.8, 5.6, '#35221F');
    daire(c, -12.6, -154, 1.6, 1.6, '#fff'); daire(c, 15.4, -154, 1.6, 1.6, '#fff');
    daire(c, -24, -138, 7, 4.5, KUKLA.yanak); daire(c, 24, -138, 7, 4.5, KUKLA.yanak);
    daire(c, 0, -143, 4.5, 3.6, '#D98A73');
    c.strokeStyle = '#7A4A3C'; c.lineWidth = 2.6; c.beginPath(); c.arc(0, -136, 8, .35, Math.PI - .35); c.stroke();
    if (n.atki) atkiKoy(c, -114, 34, t);
    if (n.sapka) sapkaKoy(c, 0, -196, 46, t);
    // el + eşya (el eşyanın önünde kalsın)
    if (n.el) esyaCiz(c, n.el, hx, hy, n.el === 'balon' ? 1 : 1.35, t);
    daire(c, hx, hy, 10, 10, KUKLA.ten);
    c.restore();
  }

  /* ---------- renkli figür (gölgenin "gerçeği") ---------- */
  var BOS_S = { sapka: null, atki: null, gozluk: false, boy: 'kucuk' };
  function figurCiz(c, n, t) {               // ayak (0,0)
    var Kr = K();
    if (n.cesit === 'tur' && Kr && Kr.ciz) {
      Kr.ciz(c, { tur: n.tur, boy: 'kucuk', sapka: null, atki: null, gozluk: false, cizme: null, el: null, id: 'golge' }, 0, 0, t, { poz: 'bekle', k: 0, yon: 1 });
    } else if (n.cesit === 'tur') {
      kuklaCiz(c, { sapka: false, atki: false, el: null }, t);
    } else kuklaCiz(c, n, t);
  }

  /* ---------- gölge tuvali (bir kez çizilir, sonra yalnız döndürülüp kopyalanır) ---------- */
  var ONBELLEK = {}, OB_SAY = 0;
  var GW = 380, GH = 340, GAYAK = 316;           // birim: genişlik, yükseklik, ayak çizgisi
  function golgeAnahtar(n) { return n.cesit === 'tur' ? 'tur:' + n.tur : 'k:' + (n.sapka ? 1 : 0) + (n.atki ? 1 : 0) + (n.el || '-'); }
  function golgeYap(n) {
    var key = golgeAnahtar(n);
    if (ONBELLEK[key]) return ONBELLEK[key];
    if (OB_SAY > 24) { ONBELLEK = {}; OB_SAY = 0; }
    var doc = g.document; if (!doc || !doc.createElement) return null;
    var cv = doc.createElement('canvas'); cv.width = Math.round(GW * R); cv.height = Math.round(GH * R);
    var c = cv.getContext('2d'); if (!c) return null;
    c.save(); c.scale(R, R); c.translate(GW / 2, GAYAK);
    try { figurCiz(c, n, 0.6); } catch (e) { hata(e); }
    // önden çizilen ördeğin gagası gölgede görünmez: gölgeye yandan bir gaga ekle (tanınsın)
    if (n.cesit === 'tur' && n.tur === 'ordek') {
      c.fillStyle = '#000'; c.beginPath(); c.ellipse(46, -101, 30, 10, 0.08, 0, TAU); c.fill();
      c.beginPath(); c.ellipse(42, -93, 24, 7, 0.12, 0, TAU); c.fill();
    }
    c.restore();
    // yer gölgesi ve yarı saydam yumuşak kenarlar gölgeye karışmasın: saydamlığı keskinleştir
    var kutu = { x0: GW, y0: GH, x1: 0, y1: 0 };
    try {
      var img = c.getImageData(0, 0, cv.width, cv.height), d = img.data, w = cv.width, px, a;
      for (var i = 0, p = 0; i < d.length; i += 4, p++) {
        a = d[i + 3];
        a = a <= 105 ? 0 : a >= 165 ? 255 : Math.round((a - 105) / 60 * 255);
        d[i] = 22; d[i + 1] = 14; d[i + 2] = 20; d[i + 3] = a;
        if (a > 128) {
          px = p % w; var py = (p / w) | 0;
          if (px < kutu.x0) kutu.x0 = px; if (px > kutu.x1) kutu.x1 = px;
          if (py < kutu.y0) kutu.y0 = py; if (py > kutu.y1) kutu.y1 = py;
        }
      }
      c.putImageData(img, 0, 0);
      kutu.x0 /= R; kutu.x1 /= R; kutu.y0 /= R; kutu.y1 /= R;
    } catch (e) {
      // getImageData olmazsa: düz siyaha boya (source-in)
      c.globalCompositeOperation = 'source-in'; c.fillStyle = '#16101a'; c.fillRect(0, 0, cv.width, cv.height);
      c.globalCompositeOperation = 'source-over';
      kutu = { x0: 0, y0: GAYAK - 230, x1: GW, y1: GAYAK };
    }
    if (kutu.x1 <= kutu.x0) kutu = { x0: GW / 2 - 60, y0: GAYAK - 200, x1: GW / 2 + 60, y1: GAYAK };
    // perdeye sığacak ölçek (ayak çizgisinden tepeye)
    var yuks = max(40, GAYAK - kutu.y0), gen = max(40, 2 * max(GW / 2 - kutu.x0, kutu.x1 - GW / 2));
    var olc = min(1.22, MAX_H / yuks, MAX_W / gen);
    var sonuc = { cv: cv, olc: olc, ust: kutu.y0 - GAYAK };
    ONBELLEK[key] = sonuc; OB_SAY++;
    return sonuc;
  }

  /* ---------- kart resimleri ---------- */
  function kartResim(c, k, t, r) {            // (0,0) kart ortası
    var Kr = K();
    if (k.tip === 'tur') {
      if (Kr && Kr.ozellikCiz) Kr.ozellikCiz(c, 'tur', k.ad, 0, 4, r, t);
      else kuklaBas(c, {}, r, t);
    } else if (k.tip === 'el') {
      c.save(); c.translate(0, 70); var s = k.ad === 'balon' ? .95 : 1.35; esyaCiz(c, k.ad, 0, 0, s, t); c.restore();
    } else if (k.tip === 'sapka') kuklaBas(c, { sapka: true }, r, t);
    else if (k.tip === 'atki') kuklaBas(c, { atki: true }, r, t);
    else kuklaBas(c, {}, r, t);
  }
  function kuklaBas(c, n, r, t) {           // omuzdan yukarı kukla; şapkalı / atkılı / sade
    c.save(); var s = r / 62; c.scale(s, s); c.translate(0, 150);
    c.save(); c.beginPath(); c.rect(-120, -260, 240, 206); c.clip();
    kuklaCiz(c, { sapka: !!n.sapka, atki: !!n.atki, el: null }, t);
    c.restore(); c.restore();
  }

  /* ---------- perde ---------- */
  var PERDE_GR = null, PERDE_KENAR = null;
  function perdeCiz(c, o, t, isik) {
    var P = PERDE;
    // ahşap çerçeve
    c.save();
    c.shadowColor = 'rgba(90,50,30,.35)'; c.shadowBlur = 14; c.shadowOffsetY = 6;
    rr(c, P.x - 22, P.y - 20, P.w + 44, P.h + 40, 22); c.fillStyle = '#8A5638'; c.fill();
    c.restore();
    rr(c, P.x - 14, P.y - 13, P.w + 28, P.h + 26, 16); c.fillStyle = '#A86B45'; c.fill();
    // ışıklı bez
    if (!PERDE_GR) {
      PERDE_GR = c.createRadialGradient(800, 400, 30, 800, 412, 380);
      PERDE_GR.addColorStop(0, '#FFF8DC'); PERDE_GR.addColorStop(.55, '#FFE8B0'); PERDE_GR.addColorStop(1, '#F1B86C');
    }
    rr(c, P.x, P.y, P.w, P.h, 8); c.fillStyle = PERDE_GR; c.fill();
    // arkadaki lambanın yumuşak titreşmesi (yavaş, hafif)
    c.save(); rr(c, P.x, P.y, P.w, P.h, 8); c.clip();
    c.globalAlpha = .10 + .05 * sin(t * 1.1) + .12 * isik;
    daire(c, 800, 400, 260, 140, '#FFFDF0');
    c.globalAlpha = 1;
    // bez dokusu
    c.strokeStyle = 'rgba(190,130,70,.10)'; c.lineWidth = 2;
    c.beginPath(); for (var x = P.x + 24; x < P.x + P.w; x += 32) { c.moveTo(x, P.y); c.lineTo(x, P.y + P.h); } c.stroke();
    c.restore();
    // üst saçak: mor-kahve kumaş fistolar
    for (var i = 0; i < 6; i++) {
      var x0 = P.x - 14 + i * (P.w + 28) / 6, w = (P.w + 28) / 6;
      c.beginPath(); c.moveTo(x0, P.y - 13); c.quadraticCurveTo(x0 + w / 2, P.y + 22, x0 + w, P.y - 13); c.closePath();
      c.fillStyle = i % 2 ? '#8E4F6E' : '#9C5A7B'; c.fill();
      if (i < 5) daire(c, x0 + w, P.y - 8, 7, 7, '#E7B35E');
    }
    // yan perdeler
    for (var s = -1; s <= 1; s += 2) {
      var kx = s < 0 ? P.x - 14 : P.x + P.w + 14;
      c.beginPath(); c.moveTo(kx, P.y - 13); c.lineTo(kx + s * -58, P.y - 13);
      c.quadraticCurveTo(kx + s * -18, P.y + 90, kx + s * -6, P.y + P.h * .78);
      c.lineTo(kx, P.y + P.h * .78); c.closePath();
      c.fillStyle = '#8E4F6E'; c.fill();
      c.strokeStyle = 'rgba(255,220,200,.25)'; c.lineWidth = 3; c.beginPath(); c.moveTo(kx + s * -40, P.y - 8); c.quadraticCurveTo(kx + s * -12, P.y + 70, kx + s * -4, P.y + P.h * .7); c.stroke();
      daire(c, kx + s * -6, P.y + P.h * .78, 8, 8, '#E7B35E');
    }
  }

  /* ---------- sözleşme ---------- */
  var EK = {
    soz: 'mini_golge',
    kur: function (o) {
      try {
        o.golge = golgeNe(o.ip || {});
        var k = kartlar(o);
        o.kartlar = k.liste; o.cevap = k.cevap; o.answer = k.cevap;
        o.secti = -1; o.yanlis = -1; o.yanlisT = -9; o.bitisT = -9; o.dokunT = -9; o.bitti = false;
        if (o.at === undefined) o.at = simdi();
        o.gol = golgeYap(o.golge);             // bir kez
      } catch (e) { hata(e); }
      return o;
    },
    ciz: function (c, o, t) {
      try {
        if (!o.golge) EK.kur(o);
        var n = o.golge, bit = o.bitti ? yumusat((t - o.bitisT) / 0.9) : 0;
        perdeCiz(c, o, t, bit);
        // gölge: çubukta hafifçe sallanır; perdeye kırpılır
        var P = PERDE, dk = t - o.dokunT;
        var aci = .055 * sin(t * 1.5) + (dk < 1 ? .09 * sin(dk * 9) * (1 - dk) : 0);
        var zip = 4 * sin(t * 2.1) - (dk < .5 ? 10 * sin(dk / .5 * Math.PI) : 0);
        c.save(); rr(c, P.x, P.y, P.w, P.h, 8); c.clip();
        c.translate(AYAK_X, AYAK_Y + zip);
        // çubuk (perdenin arkasında, gölgesi görünür)
        c.globalAlpha = 1 - bit * .6;
        c.strokeStyle = 'rgba(30,18,24,.85)'; c.lineWidth = 7; c.lineCap = 'round';
        c.beginPath(); c.moveTo(0, -60); c.lineTo(26, P.y + P.h - AYAK_Y + 30); c.stroke();
        c.globalAlpha = 1;
        c.rotate(aci);
        var G = o.gol || (o.gol = golgeYap(n));
        var olc = G ? G.olc : 1;
        // yerdeki ışık havuzu (renklenince)
        if (bit > 0) { c.globalAlpha = bit * .5; daire(c, 0, 0, 90 * olc, 14, 'rgba(160,100,60,.35)'); c.globalAlpha = 1; }
        if (G && bit < 1) {
          c.save(); c.globalAlpha = 1 - bit;
          c.shadowColor = 'rgba(40,20,30,.45)'; c.shadowBlur = 6;
          c.scale(olc, olc);
          c.drawImage(G.cv, -GW / 2, -GAYAK, GW, GH);
          c.restore();
        }
        if (bit > 0 || !G) {
          c.save(); c.globalAlpha = G ? bit : 1; c.scale(olc, olc); figurCiz(c, n, t); c.restore();
        }
        c.restore();
        // kartlar
        for (var i = 0; i < 3; i++) {
          var k = o.kartlar[i]; if (!k) continue;
          var d = t - o.yanlisT, bad = i === o.yanlis && d < .7, ok = o.bitti && i === o.cevap;
          c.save(); c.translate(XLER[i], KART_Y);
          if (bad) c.rotate(.07 * sin(d * 16) * (1 - d / .7));
          if (ok) { var z = 1 + .06 * yumusat((t - o.bitisT) / .4); c.scale(z, z); }
          rr(c, -KART_W / 2, -KART_H / 2 + 10, KART_W, KART_H, 28); c.fillStyle = '#BD855C'; c.fill();
          rr(c, -KART_W / 2, -KART_H / 2, KART_W, KART_H - 1, 28); c.fillStyle = ok ? '#D3EFD0' : '#FFFFF5'; c.fill();
          c.strokeStyle = bad ? '#D17A55' : ok ? '#489770' : '#DFA776'; c.lineWidth = 6; c.stroke();
          c.save(); rr(c, -KART_W / 2 + 6, -KART_H / 2 + 6, KART_W - 12, KART_H - 13, 22); c.clip();
          kartResim(c, k, t, 78);
          c.restore();
          if (o.bitti && i !== o.cevap) { c.globalAlpha = .45 * yumusat((t - o.bitisT) / .6); rr(c, -KART_W / 2, -KART_H / 2, KART_W, KART_H - 1, 28); c.fillStyle = '#FFF3DC'; c.fill(); c.globalAlpha = 1; }
          c.restore();
        }
      } catch (e) { hata(e); }
    },
    dokun: function (o, x, y, surukle) {
      try {
        if (!o.golge) EK.kur(o);
        if (surukle || o.bitti) return 0;
        var t = simdi();
        for (var i = 0; i < 3; i++) {
          if (abs(x - XLER[i]) < 128 && abs(y - KART_Y) < 124) {
            if (i === o.cevap) {
              o.bitti = true; o.secti = i; o.bitisT = t;
              try { if (g.EFEKT && EFEKT.yap) EFEKT.yap('pirilti', AYAK_X, AYAK_Y - 120, { adet: 7, yay: 220 }); } catch (e) { hata(e); }
              return 1;
            }
            o.yanlis = i; o.yanlisT = t;
            return -1;
          }
        }
        // perdedeki kuklaya dokunmak: kukla küçük bir zıplama yapar (oyunluk; kod yok)
        if (x > PERDE.x && x < PERDE.x + PERDE.w && y > PERDE.y && y < PERDE.y + PERDE.h && t - o.dokunT > .6) o.dokunT = t;
      } catch (e) { hata(e); }
      return 0;
    },
    birak: function () { return 0; },
    sonraki: function (o) {
      if (!o.golge) EK.kur(o);
      return { x: XLER[o.cevap | 0], y: KART_Y };
    }
  };

  g.MASA_EK = g.MASA_EK || {};
  g.MASA_EK.golge = EK;
  EK._golgeNe = golgeNe; EK._kartlar = kartlar;     // testler için
})(typeof window !== 'undefined' ? window : this);
