/* PANO — başlık + vaka panosu (PLAN50 §7.11)
   PANO.guncelle(dt), PANO.ciz(ctx), PANO.dokun(x,y), PANO.kutla(alan), PANO.bilgi(), PANO.kartYer(no), PANO.alanYer(alan)
   Sıcak bir dedektif odası duvarı; mantar panoda bir mahallenin 10 vaka dosyası (kayıp eşyanın resmi + numara 1–50).
   Sağda beş mahalle rozeti (simit, vapur, mozaik lamba, bisiklet, dönme dolap): açık rozete dokununca dosyalar çevrilip o
   mahalle gelir. Biten vakada altın yıldız damgası, sıradaki açık vaka hafifçe zıplar, kilitliler soluk ve asma kilitli
   (DF.bayrak.hepsiAcik ile hepsi açık; ?alan=N o mahalleyi açar). Verisi henüz olmayan vaka "yakında" (kilitli) görünür.
   İlk açılışta SES.soyle('baslik'). Açık karta dokununca basma animasyonu, sonra OYUN.baslat(no). */
(function (g) {
  'use strict';
  var P = g.PANO = g.PANO || {};
  var PI = Math.PI, TAU = PI * 2;
  var kendiSaat = 0, T = 0;
  var soylendi = false, sonCiz = -9;
  var bas = null;                 // { no, t0 }
  var sonKilit = -99, sallan = {};                // kilitli kart sallanması: no → t0
  var damga = {};                 // no → damga animasyonu başlangıcı
  var gorulen = null;             // ilk görüşte bitmiş olanlar (animasyonsuz)
  var elBitis = -1, bosT = 0, sonGiris = -9;

  var ESYA = ['sepet', 'top', 'ucurtma', 'bal', 'zil', 'tren', 'semsiye', 'pasta', 'davul', 'yildiz'];
  // Kartlar: iç çizim 192×228 biriminde kurulur, KS ile 176×210'a küçültülür (5×2, sağda rozet sütununa yer kalsın).
  var KS = 0.92, KW = 176, KH = 210;
  var KOL = [500, 700, 900, 1100, 1300], SATIR = [362, 650];
  var PB = { x: 378, y: 190, w: 1044, h: 616 };            // mantar pano (çerçeve dışarı 22 taşar)
  var RX = 1512, RY = [270, 410, 550, 690, 830], RR = 62; // mahalle rozetleri (çap 124; dokunma kutusu 140×140)
  // VAKALAR.ALANLAR yoksa (ya da eskiyse) kullanılan yedek tablo (PLAN50 §6)
  var ALAN_YEDEK = [
    { no: 1, id: 'simit', ilk: 1, son: 10, simge: 'simit', bitti: 'hepsi_bitti' },
    { no: 2, id: 'iskele', ilk: 11, son: 20, simge: 'vapur', giris: 'alan2_giris', bitti: 'alan2_bitti' },
    { no: 3, id: 'carsi', ilk: 21, son: 30, simge: 'lamba', giris: 'alan3_giris', bitti: 'alan3_bitti' },
    { no: 4, id: 'ada', ilk: 31, son: 40, simge: 'bisiklet', giris: 'alan4_giris', bitti: 'alan4_bitti' },
    { no: 5, id: 'lunapark', ilk: 41, son: 50, simge: 'donmedolap', giris: 'alan5_giris', bitti: 'final_bitti' }
  ];
  var ESKI_ESYA = { sepet: 1, top: 1, ucurtma: 1, bal: 1, zil: 1, tren: 1, semsiye: 1, pasta: 1, davul: 1, yildiz: 1 };
  var YAZI = '"Arial Rounded MT Bold", "Chalkboard SE", "Varela Round", "Nunito", "Trebuchet MS", "Segoe UI", sans-serif';

  function hata(k, e) { try { if (g.DF && DF.hata) DF.hata(k, e); } catch (x) {} }
  function sinir(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerp(a, b, k) { return a + (b - a) * k; }
  function sek(k) { k = sinir(k, 0, 1); var c = 1.55, m = k - 1; return 1 + (c + 1) * m * m * m + c * m * m; }
  function cikis(k) { k = sinir(k, 0, 1); return 1 - Math.pow(1 - k, 3); }
  function tohum(n) { n = (n * 2654435761) >>> 0; n ^= n >>> 15; n = (n * 2246822519) >>> 0; return (n >>> 8) / 16777216; }
  function rr(ctx, x, y, w, h, r) {
    if (g.ARAYUZ && ARAYUZ.rr) return ARAYUZ.rr(ctx, x, y, w, h, r);
    ctx.beginPath(); ctx.rect(x, y, w, h);
  }
  function sprite(w, h, fn) { try { var c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); return c; } catch (e) { return null; } }
  var GOLGE = sprite(128, 128, function (x, w) {
    var gr = x.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
    gr.addColorStop(0, 'rgba(60,32,14,0.5)'); gr.addColorStop(0.55, 'rgba(60,32,14,0.2)'); gr.addColorStop(1, 'rgba(60,32,14,0)');
    x.fillStyle = gr; x.fillRect(0, 0, w, w);
  });
  var ISIK = sprite(128, 128, function (x, w) {
    var gr = x.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
    gr.addColorStop(0, 'rgba(255,236,180,0.85)'); gr.addColorStop(0.45, 'rgba(255,214,130,0.3)'); gr.addColorStop(1, 'rgba(255,214,130,0)');
    x.fillStyle = gr; x.fillRect(0, 0, w, w);
  });
  function golge(ctx, x, y, rx, ry, a) { if (GOLGE) { ctx.save(); ctx.globalAlpha *= a; ctx.drawImage(GOLGE, x - rx, y - ry, rx * 2, ry * 2); ctx.restore(); } }
  function isik(ctx, x, y, r, a) { if (ISIK) { ctx.save(); ctx.globalAlpha *= a; ctx.drawImage(ISIK, x - r, y - r, r * 2, r * 2); ctx.restore(); } }

  // Mantar dokusu (bir kez)
  var MANTAR = sprite(500, 300, function (x, w, h) {
    x.fillStyle = '#C99560'; x.fillRect(0, 0, w, h);
    for (var i = 0; i < 2600; i++) {
      var r1 = tohum(i * 3 + 1), r2 = tohum(i * 3 + 2), r3 = tohum(i * 3 + 3);
      x.fillStyle = r3 < 0.5 ? 'rgba(120,72,34,' + (0.12 + r3 * 0.25).toFixed(2) + ')' : 'rgba(236,196,140,' + (0.1 + (r3 - 0.5) * 0.4).toFixed(2) + ')';
      x.beginPath(); x.arc(r1 * w, r2 * h, 0.6 + tohum(i + 9999) * 1.6, 0, TAU); x.fill();
    }
  });

  /* ---------- Durum ---------- */
  function kayit() { try { return (g.DF && DF.kayit && DF.kayit.bitenler) || {}; } catch (e) { return {}; } }
  function hepsiAcik() { try { return !!(g.DF && DF.bayrak && DF.bayrak.hepsiAcik); } catch (e) { return false; } }
  function bitti(no) { var b = kayit(); return !!(b[no] || b[String(no)]); }
  function alanlar() {
    try {
      var A = g.VAKALAR && VAKALAR.ALANLAR;
      if (A && A.length >= 5 && A[4] && A[4].ilk) return A;
    } catch (e) {}
    return ALAN_YEDEK;
  }
  function alanBilgi(a) { return alanlar()[a - 1] || ALAN_YEDEK[a - 1] || ALAN_YEDEK[0]; }
  function alanSayi() { return 5; }
  function alanOf(no) { var L = alanlar(); for (var i = 0; i < L.length; i++) if (no >= L[i].ilk && no <= L[i].son) return i + 1; return Math.max(1, Math.min(5, Math.ceil(no / 10))); }
  function alanNolar(a) { var b = alanBilgi(a), r = []; for (var n = b.ilk; n <= b.son; n++) r.push(n); return r; }
  var varOnb = {}, varOnbT = -9;
  function vakaVar(no) {
    if (T - varOnbT > 1 || T < varOnbT) { varOnb = {}; varOnbT = T; }           // veri dosyaları sonradan gelebilir: saniyede bir tazelenir
    if (varOnb[no] !== undefined) return varOnb[no];
    var r;
    try {
      if (g.VAKALAR && VAKALAR.bul) r = !!VAKALAR.bul(no);
      else r = no >= 1 && no <= 10;
    } catch (e) { r = no >= 1 && no <= 10; }
    varOnb[no] = r; return r;
  }
  function alanBitti(a) { var b = alanBilgi(a); for (var n = b.ilk; n <= b.son; n++) if (!bitti(n)) return false; return true; }
  function alanAcikGercek(a) { return a === 1 || hepsiAcik() || (a >= 2 && a <= 5 && alanBitti(a - 1)); }
  // Kutlama sırasında, kilidin açılma animasyonuna kadar yeni mahalle kapalı görünür.
  var acilis = null;                                      // { alan, t } — t: kilidin açıldığı an (gelecekteyse kapalı)
  function alanAcik(a) { if (acilis && acilis.alan === a && T < acilis.t) return false; return alanAcikGercek(a); }
  function alanSiradaki(a) {
    if (!alanAcik(a)) return 0;
    var b = alanBilgi(a);
    for (var n = b.ilk; n <= b.son; n++) if (vakaVar(n) && !bitti(n)) return n;
    return 0;
  }
  function siradaki() { for (var a = 1; a <= 5; a++) { var s = alanSiradaki(a); if (s) return s; } return 0; }
  function acikMi(no) {
    if (!vakaVar(no)) return false;
    if (hepsiAcik() || bitti(no)) return true;
    var a = alanOf(no); if (!alanAcik(a)) return false;
    var s = alanSiradaki(a);
    return s === 0 || no <= s;
  }
  function kartYer(no) { var i = (no - 1) % 10; return { x: KOL[i % KOL.length], y: SATIR[(i / KOL.length) | 0] }; }
  function alanYer(a) { a = Math.max(1, Math.min(5, a | 0)); return { x: RX, y: RY[a - 1] }; }
  function esyaAdi(no) {
    try { var v = g.VAKALAR && VAKALAR.bul && VAKALAR.bul(no); if (v && v.esya) return v.esya; } catch (e) {}
    return ESYA[no - 1] || null;
  }
  function esyaBilinir(ad) {
    if (!ad) return false;
    if (ESKI_ESYA[ad]) return true;
    try { return !!(g.ESYA_EK && typeof ESYA_EK[ad] === 'function'); } catch (e) { return false; }
  }
  // gösterilen mahalle
  var alan = 0;
  function bayrakAlan() {
    try {
      var n = g.DF && DF.bayrak && +DF.bayrak.alan;
      if (!(n >= 1 && n <= 5)) { var m = /[?&]alan=(\d+)/.exec((g.location && g.location.search) || ''); n = m ? +m[1] : 0; }
      return n >= 1 && n <= 5 ? n : 0;
    } catch (e) { return 0; }
  }
  function sonAlanKaydet(a) {
    try { if (g.DF && DF.kayit) { if (DF.kayit.sonAlan !== a) { DF.kayit.sonAlan = a; if (DF.kaydet) DF.kaydet(); } } } catch (e) {}
  }
  function ilkAlan() {
    var b = bayrakAlan(); if (b) return b;
    try { var v = g.DF && DF.bayrak && +DF.bayrak.vaka; if (v >= 1 && v <= 50) return alanOf(v); } catch (e) {}
    try { var s = g.DF && DF.kayit && +DF.kayit.sonAlan; if (s >= 1 && s <= 5 && alanAcik(s)) return s; } catch (e) {}
    var n = siradaki(); if (n) return alanOf(n);
    for (var a = 5; a >= 1; a--) if (alanAcik(a)) return a;
    return 1;
  }
  function gorulenMi(an) { try { return !!(DF.kayit.gorulen && DF.kayit.gorulen[an]); } catch (e) { return false; } }
  function gorulduYap(an) {
    try { if (g.DF && DF.kayit) { DF.kayit.gorulen = DF.kayit.gorulen || {}; DF.kayit.gorulen[an] = true; if (DF.kaydet) DF.kaydet(); } } catch (e) {}
  }

  /* ---------- Yedek çizimler ---------- */
  function yedekEsya(ctx, ad, x, y, r) {
    ctx.save(); ctx.translate(x, y);
    var gr;
    if (ad === 'sepet') {
      ctx.strokeStyle = '#8E5A2C'; ctx.lineWidth = r * 0.1; ctx.beginPath(); ctx.arc(0, -r * 0.05, r * 0.55, PI, TAU); ctx.stroke();
      gr = ctx.createLinearGradient(0, 0, 0, r * 0.7); gr.addColorStop(0, '#D49A5A'); gr.addColorStop(1, '#A86C36');
      ctx.fillStyle = gr; ctx.beginPath(); ctx.moveTo(-r * 0.75, -r * 0.05); ctx.lineTo(r * 0.75, -r * 0.05); ctx.lineTo(r * 0.55, r * 0.65); ctx.lineTo(-r * 0.55, r * 0.65); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(110,64,26,0.45)'; ctx.lineWidth = 3;
      for (var i = 1; i < 4; i++) { ctx.beginPath(); ctx.moveTo(-r * 0.7 + i * 0.03 * r, -r * 0.05 + i * r * 0.17); ctx.lineTo(r * 0.7 - i * 0.03 * r, -r * 0.05 + i * r * 0.17); ctx.stroke(); }
      ctx.fillStyle = '#E8B86A'; ctx.beginPath(); ctx.ellipse(-r * 0.2, -r * 0.12, r * 0.28, r * 0.14, -0.2, 0, TAU); ctx.fill();
      ctx.fillStyle = '#F2C985'; ctx.beginPath(); ctx.ellipse(r * 0.2, -r * 0.14, r * 0.26, r * 0.13, 0.25, 0, TAU); ctx.fill();
    } else if (ad === 'top') {
      gr = ctx.createRadialGradient(-r * 0.2, -r * 0.25, r * 0.1, 0, 0, r * 0.65);
      gr.addColorStop(0, '#FFF6E2'); gr.addColorStop(1, '#EBD7B5');
      ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(0, 0, r * 0.62, 0, TAU); ctx.fill();
      ctx.save(); ctx.clip(); ctx.fillStyle = '#D9674A'; ctx.fillRect(-r, -r * 0.18, r * 2, r * 0.36);
      ctx.fillStyle = '#7A4E7E'; ctx.beginPath(); ctx.arc(0, 0, r * 0.18, 0, TAU); ctx.fill(); ctx.restore();
      ctx.fillStyle = 'rgba(255,255,255,0.6)'; ctx.beginPath(); ctx.ellipse(-r * 0.25, -r * 0.32, r * 0.14, r * 0.08, -0.5, 0, TAU); ctx.fill();
    } else if (ad === 'ucurtma') {
      ctx.rotate(-0.15);
      ctx.fillStyle = '#7A4E7E'; ctx.beginPath(); ctx.moveTo(0, -r * 0.72); ctx.lineTo(r * 0.5, -r * 0.05); ctx.lineTo(0, r * 0.45); ctx.lineTo(-r * 0.5, -r * 0.05); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#F2B84B'; ctx.beginPath(); ctx.moveTo(0, -r * 0.72); ctx.lineTo(r * 0.5, -r * 0.05); ctx.lineTo(0, -r * 0.05); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(0, r * 0.45); ctx.lineTo(-r * 0.5, -r * 0.05); ctx.lineTo(0, -r * 0.05); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#8E5A2C'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(0, r * 0.45); ctx.bezierCurveTo(r * 0.2, r * 0.6, -r * 0.2, r * 0.75, r * 0.1, r * 0.9); ctx.stroke();
      ctx.fillStyle = '#D9674A'; ctx.beginPath(); ctx.arc(r * 0.08, r * 0.65, r * 0.07, 0, TAU); ctx.fill();
    } else if (ad === 'bal') {
      gr = ctx.createLinearGradient(-r * 0.5, 0, r * 0.5, 0); gr.addColorStop(0, '#E6A02E'); gr.addColorStop(0.4, '#F7C860'); gr.addColorStop(1, '#C9831E');
      ctx.fillStyle = gr; rr(ctx, -r * 0.5, -r * 0.35, r, r * 0.95, r * 0.28); ctx.fill();
      ctx.fillStyle = '#D9674A'; rr(ctx, -r * 0.55, -r * 0.55, r * 1.1, r * 0.26, r * 0.1); ctx.fill();
      ctx.fillStyle = '#FFF3DC'; rr(ctx, -r * 0.3, -r * 0.05, r * 0.6, r * 0.36, r * 0.08); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.4)'; ctx.fillRect(-r * 0.4, -r * 0.25, r * 0.08, r * 0.7);
    } else if (ad === 'zil') {
      gr = ctx.createLinearGradient(-r * 0.5, 0, r * 0.5, 0); gr.addColorStop(0, '#C8902E'); gr.addColorStop(0.4, '#FFE39A'); gr.addColorStop(1, '#A87526');
      ctx.fillStyle = gr; ctx.beginPath(); ctx.moveTo(-r * 0.55, r * 0.35); ctx.quadraticCurveTo(-r * 0.45, -r * 0.6, 0, -r * 0.6); ctx.quadraticCurveTo(r * 0.45, -r * 0.6, r * 0.55, r * 0.35); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#B98128'; rr(ctx, -r * 0.62, r * 0.3, r * 1.24, r * 0.14, r * 0.07); ctx.fill();
      ctx.beginPath(); ctx.arc(0, r * 0.5, r * 0.1, 0, TAU); ctx.fill();
      ctx.strokeStyle = '#B98128'; ctx.lineWidth = r * 0.07; ctx.beginPath(); ctx.arc(0, -r * 0.68, r * 0.1, 0, TAU); ctx.stroke();
    } else if (ad !== 'tren') {
      // çizimi henüz olmayan eşya: kurdeleli küçük bir kutu (kayıp eşya paketi)
      golge(ctx, 0, r * 0.62, r * 0.7, r * 0.14, 0.7);
      gr = ctx.createLinearGradient(0, -r * 0.3, 0, r * 0.6); gr.addColorStop(0, '#8FB7D9'); gr.addColorStop(1, '#5F8DB8');
      ctx.fillStyle = gr; rr(ctx, -r * 0.55, -r * 0.22, r * 1.1, r * 0.82, r * 0.1); ctx.fill();
      ctx.fillStyle = '#A9CBE6'; rr(ctx, -r * 0.62, -r * 0.4, r * 1.24, r * 0.26, r * 0.08); ctx.fill();
      ctx.fillStyle = '#F2B84B'; ctx.fillRect(-r * 0.09, -r * 0.4, r * 0.18, r * 1.0); ctx.fillRect(-r * 0.55, r * 0.12, r * 1.1, r * 0.16);
      ctx.beginPath(); ctx.ellipse(-r * 0.2, -r * 0.5, r * 0.2, r * 0.12, 0.5, 0, TAU); ctx.ellipse(r * 0.2, -r * 0.5, r * 0.2, r * 0.12, -0.5, 0, TAU); ctx.fill();
      ctx.fillStyle = '#D99A2E'; ctx.beginPath(); ctx.arc(0, -r * 0.42, r * 0.08, 0, TAU); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.3)'; ctx.fillRect(-r * 0.48, -r * 0.16, r * 0.08, r * 0.6);
    } else {
      ctx.fillStyle = '#D9674A'; rr(ctx, -r * 0.65, -r * 0.2, r * 0.8, r * 0.5, r * 0.08); ctx.fill();
      ctx.fillStyle = '#B4523A'; rr(ctx, -r * 0.6, -r * 0.55, r * 0.42, r * 0.38, r * 0.06); ctx.fill();
      ctx.fillStyle = '#8DB38B'; rr(ctx, r * 0.15, -r * 0.05, r * 0.5, r * 0.35, r * 0.06); ctx.fill();
      ctx.fillStyle = '#2E3A5C'; [-0.45, -0.05, 0.42].forEach(function (k) { ctx.beginPath(); ctx.arc(k * r, r * 0.36, r * 0.14, 0, TAU); ctx.fill(); });
      ctx.fillStyle = '#F2B84B'; rr(ctx, -r * 0.5, -r * 0.48, r * 0.22, r * 0.16, 3); ctx.fill();
    }
    ctx.restore();
  }
  function esyaCiz(ctx, ad, x, y, r, t) {
    // yeni eşyalar (ESYA_EK): KARAKTER.esya ile aynı kutu (−100…100) — KARAKTER eski olsa da çizilsin
    if (ad && !ESKI_ESYA[ad] && esyaBilinir(ad)) {
      try { ctx.save(); ctx.translate(x, y); ctx.scale(r / 100, r / 100); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ESYA_EK[ad](ctx, t || 0); ctx.restore(); return; }
      catch (e0) { hata('PANO.esyaEk', e0); try { ctx.restore(); } catch (x0) {} }
    }
    try { if (g.KARAKTER && KARAKTER.esya && esyaBilinir(ad)) { ctx.save(); KARAKTER.esya(ctx, ad, x, y, r, t); ctx.restore(); return; } }
    catch (e) { hata('PANO.esya', e); try { ctx.restore(); } catch (x2) {} }
    yedekEsya(ctx, ad, x, y, r);
  }
  function yedekBilbo(ctx, x, y, t) {
    ctx.save(); ctx.translate(x, y);
    var n = Math.sin(t * TAU / 3) * 0.01;
    golge(ctx, 0, 0, 80, 14, 0.8);
    ctx.scale(1, 1 + n);
    var gr = ctx.createLinearGradient(0, -150, 0, 0); gr.addColorStop(0, '#8A5634'); gr.addColorStop(1, '#5E3520');
    ctx.fillStyle = gr;
    ctx.beginPath(); ctx.ellipse(10, -50, 50, 52, 0, 0, TAU); ctx.fill();                  // gövde
    ctx.beginPath(); ctx.ellipse(-28, -12, 18, 12, 0, 0, TAU); ctx.ellipse(36, -12, 26, 13, 0, 0, TAU); ctx.fill();
    ctx.save(); ctx.translate(58, -22); ctx.rotate(-0.6 + Math.sin(t * 8) * 0.25); rr(ctx, 0, -6, 44, 12, 6); ctx.fill(); ctx.restore();
    ctx.beginPath(); ctx.ellipse(-12, -118, 40, 36, 0, 0, TAU); ctx.fill();                // baş
    ctx.beginPath(); ctx.ellipse(-44, -102, 22, 16, 0.1, 0, TAU); ctx.fill();               // burun
    ctx.fillStyle = '#4A2817'; ctx.beginPath(); ctx.ellipse(18, -110, 14, 30, -0.2, 0, TAU); ctx.fill();
    ctx.fillStyle = '#2B1A12'; ctx.beginPath(); ctx.arc(-62, -106, 7, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.arc(-22, -126, 5, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.7)'; ctx.beginPath(); ctx.arc(-20, -128, 1.8, 0, TAU); ctx.fill();
    ctx.fillStyle = '#D9674A'; rr(ctx, -40, -86, 56, 10, 5); ctx.fill();
    ctx.fillStyle = '#F2B84B'; ctx.beginPath(); ctx.arc(-14, -72, 7, 0, TAU); ctx.fill();
    ctx.restore();
  }

  /* ---------- Oda ---------- */
  function odaCiz(ctx, t) {
    // duvar
    var gr = ctx.createLinearGradient(0, 0, 0, 900);
    gr.addColorStop(0, '#EED3A6'); gr.addColorStop(1, '#F6E2BE');
    ctx.fillStyle = gr; ctx.fillRect(-400, -400, 2400, 1300);
    ctx.fillStyle = 'rgba(217,103,74,0.05)';
    for (var sx = -400; sx < 2000; sx += 92) ctx.fillRect(sx, -400, 38, 1300);
    ctx.fillStyle = 'rgba(122,78,126,0.07)';
    for (var dy = 60; dy < 860; dy += 92) for (var dx = -400 + 65; dx < 2000; dx += 92) { ctx.beginPath(); ctx.arc(dx + ((dy / 92) % 2) * 46, dy, 4, 0, TAU); ctx.fill(); }
    // lamba ışığı (sol üst aplik)
    var lx = 157, ly = 236;
    var gl = ctx.createRadialGradient(lx, ly + 40, 10, lx, ly + 120, 420);
    gl.addColorStop(0, 'rgba(255,230,160,0.55)'); gl.addColorStop(1, 'rgba(255,230,160,0)');
    ctx.fillStyle = gl; ctx.fillRect(-400, -200, 1100, 1100);
    // süpürgelik + zemin
    ctx.fillStyle = '#9C5E36'; ctx.fillRect(-400, 856, 2400, 30);
    ctx.fillStyle = '#B87446'; ctx.fillRect(-400, 856, 2400, 8);
    gr = ctx.createLinearGradient(0, 886, 0, 1000); gr.addColorStop(0, '#A8693F'); gr.addColorStop(1, '#8A5230');
    ctx.fillStyle = gr; ctx.fillRect(-400, 886, 2400, 600);
    ctx.strokeStyle = 'rgba(70,36,16,0.25)'; ctx.lineWidth = 2;
    for (var f = 0; f < 4; f++) { var fy = 886 + 22 + f * 30; ctx.beginPath(); ctx.moveTo(-400, fy); ctx.lineTo(2000, fy); ctx.stroke(); }
    for (f = 0; f < 22; f++) { var fx = -400 + ((f * 173) % 2400), fr = 886 + (f % 4) * 30; ctx.beginPath(); ctx.moveTo(fx, fr); ctx.lineTo(fx, fr + 22); ctx.stroke(); }
    // Bilbo'nun cilalı tahtada kalan pati izleri
    for (var p = 0; p < 12; p++) {
      ctx.save();ctx.translate(570 + p * 90, 949 + (p % 2 ? 13 : -13) + Math.sin(p * 0.88) * 16);
      ctx.scale(1, 0.64); ctx.rotate(1.57 + 0.24 * Math.cos(p * 0.88));
      ctx.fillStyle = 'rgba(73,37,26,' + (0.4 - p * 0.02) + ')';
      ctx.beginPath();ctx.ellipse(0,8,13,10,0,0,TAU);ctx.fill();
      for(var toe = -1.5; toe <= 1.5; toe++) {
        ctx.beginPath();ctx.ellipse(toe * 10,-13 + toe * toe * 3,4.4,6.4,toe * 0.28,0,TAU);ctx.fill();
      }
      ctx.restore();
    }
    // halı
    ctx.save(); ctx.translate(275, 952); ctx.scale(1, 0.24);
    ctx.fillStyle = '#7A4E7E'; ctx.beginPath(); ctx.arc(0, 0, 250, 0, TAU); ctx.fill();
    ctx.fillStyle = '#9A6A9C'; ctx.beginPath(); ctx.arc(0, 0, 205, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(255,243,220,0.45)'; ctx.lineWidth = 9; ctx.setLineDash([20, 14]); ctx.beginPath(); ctx.arc(0, 0, 160, 0, TAU); ctx.stroke(); ctx.setLineDash([]);
    ctx.restore();
    // tavandan sarkan lamba: çok yavaş sallanır; ışığında toz zerrecikleri süzülür
    var sal = 0.04 * Math.sin(t * 0.75) + 0.012 * Math.sin(t * 1.9);
    var px = lx, py = -110, boy = ly - 34 - py;
    var ax = px + Math.sin(sal) * (boy + 40), ay = py + Math.cos(sal) * (boy + 40);   // abajurun alt orta noktası (yaklaşık)
    // ışık konisi (abajurla birlikte kayar)
    ctx.save(); ctx.globalAlpha = 0.5 + 0.04 * Math.sin(t * 1.3);
    var gk = ctx.createLinearGradient(0, ay, 0, ay + 520);
    gk.addColorStop(0, 'rgba(255,232,170,0.55)'); gk.addColorStop(1, 'rgba(255,232,170,0)');
    ctx.fillStyle = gk; ctx.beginPath(); ctx.moveTo(ax - 46, ay - 6); ctx.lineTo(ax + 46, ay - 6); ctx.lineTo(ax + 210, ay + 520); ctx.lineTo(ax - 210, ay + 520); ctx.closePath(); ctx.fill();
    ctx.restore();
    // toz zerrecikleri (yer ayırmadan: konum zamandan hesaplanır)
    for (var z = 0; z < 16; z++) {
      var r1 = tohum(z * 13 + 1), r2 = tohum(z * 13 + 2), r3 = tohum(z * 13 + 3);
      var per = 9 + r3 * 7, f2 = ((t / per) + r1) % 1;
      var zy = ay + 30 + f2 * 430, yay = 40 + (zy - ay) * 0.36;
      var zx = ax + (r2 - 0.5) * 2 * yay * 0.85 + Math.sin(t * 0.5 + z) * 14;
      var za = Math.sin(PI * f2) * (0.35 + 0.35 * Math.sin(t * 1.1 + z * 2.3));
      if (za > 0.02) { ctx.fillStyle = 'rgba(255,248,220,' + za.toFixed(3) + ')'; ctx.beginPath(); ctx.arc(zx, zy, 1.6 + r3 * 2.2, 0, TAU); ctx.fill(); }
    }
    ctx.save(); ctx.translate(px, py); ctx.rotate(-sal);
    ctx.strokeStyle = '#7A5418'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, boy - 8); ctx.stroke();
    ctx.fillStyle = '#C8902E'; rr(ctx, -10, boy - 14, 20, 16, 5); ctx.fill();
    ctx.translate(0, boy - 2 - ly + 34);
    isik(ctx, 0, ly + 2, 110, 0.85 + 0.05 * Math.sin(t * 1.3));
    var ga = ctx.createLinearGradient(0, ly - 34, 0, ly + 30); ga.addColorStop(0, '#E9845F'); ga.addColorStop(1, '#C9583E');
    ctx.fillStyle = ga; ctx.beginPath(); ctx.moveTo(-30, ly - 34); ctx.lineTo(30, ly - 34); ctx.lineTo(52, ly + 22); ctx.quadraticCurveTo(0, ly + 34, -52, ly + 22); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.18)'; ctx.beginPath(); ctx.moveTo(-24, ly - 30); ctx.lineTo(-12, ly - 30); ctx.lineTo(-26, ly + 20); ctx.lineTo(-42, ly + 18); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,240,200,0.9)'; ctx.beginPath(); ctx.ellipse(0, ly + 22, 50, 9, 0, 0, TAU); ctx.fill();
    ctx.restore();
    // raf
    var rx = 43, ry = 520, rw = 301;
    golge(ctx, rx + rw / 2, ry + 26, rw * 0.6, 18, 0.6);
    ctx.fillStyle = '#8A5230'; rr(ctx, rx, ry, rw, 20, 6); ctx.fill();
    ctx.fillStyle = '#B07A4E'; rr(ctx, rx, ry, rw, 9, 4); ctx.fill();
    ctx.fillStyle = '#7A4527'; ctx.beginPath(); ctx.moveTo(rx + 30, ry + 20); ctx.lineTo(rx + 30, ry + 58); ctx.lineTo(rx + 64, ry + 20); ctx.fill();
    ctx.beginPath(); ctx.moveTo(rx + rw - 30, ry + 20); ctx.lineTo(rx + rw - 30, ry + 58); ctx.lineTo(rx + rw - 64, ry + 20); ctx.fill();
    // kitaplar
    var kitap = [['#2E3A5C', 30, 96], ['#8DB38B', 26, 84], ['#D9674A', 34, 104], ['#7A4E7E', 24, 78]], kx = rx + 18;
    kitap.forEach(function (k, i) {
      ctx.save(); ctx.translate(kx + k[1] / 2, ry); if (i === 3) ctx.rotate(0.22);
      ctx.fillStyle = k[0]; rr(ctx, -k[1] / 2, -k[2], k[1], k[2], 5); ctx.fill();
      ctx.fillStyle = 'rgba(255,243,220,0.55)'; ctx.fillRect(-k[1] / 2 + 4, -k[2] + 14, k[1] - 8, 5); ctx.fillRect(-k[1] / 2 + 4, -26, k[1] - 8, 4);
      ctx.fillStyle = 'rgba(255,255,255,0.15)'; ctx.fillRect(-k[1] / 2 + 3, -k[2] + 3, 5, k[2] - 6);
      ctx.restore(); kx += k[1] + 4;
    });
    // raftaki büyüteç
    ctx.save(); ctx.translate(rx + 209, ry - 34); ctx.rotate(0.26);
    ctx.fillStyle = '#7A3E22'; rr(ctx, 30, -9, 70, 18, 9); ctx.fill();
    ctx.fillStyle = '#C8902E'; rr(ctx, 26, -11, 16, 22, 4); ctx.fill();
    ctx.lineWidth = 9; ctx.strokeStyle = '#D9A441'; ctx.fillStyle = 'rgba(220,236,240,0.55)';
    ctx.beginPath(); ctx.arc(0, 0, 30, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(0, 0, 20, PI * 1.1, PI * 1.45); ctx.stroke();
    ctx.restore();
    // dedektif şapkası askıda (duvarda)
    ctx.fillStyle = '#7A4527'; ctx.beginPath(); ctx.arc(276, 150, 7, 0, TAU); ctx.fill();
    ctx.save(); ctx.translate(276, 186); ctx.rotate(0.12);
    golge(ctx, 8, 38, 70, 18, 0.45);
    var gs = ctx.createLinearGradient(0, -40, 0, 30); gs.addColorStop(0, '#B79A72'); gs.addColorStop(1, '#8E7352');
    ctx.fillStyle = gs; ctx.beginPath(); ctx.ellipse(0, 18, 66, 16, 0, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-44, 18); ctx.bezierCurveTo(-48, -46, 48, -46, 44, 18); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#7A4E7E'; ctx.fillRect(-44, 2, 88, 12);
    ctx.strokeStyle = 'rgba(90,70,45,0.35)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, -30); ctx.lineTo(0, 2); ctx.stroke();
    ctx.restore();
  }

  function panoCerceve(ctx) {
    var x = PB.x, y = PB.y, w = PB.w, h = PB.h;
    golge(ctx, x + w / 2 + 10, y + h + 10, w * 0.58, 40, 0.8);
    rr(ctx, x - 6, y + 6, w + 12, h + 12, 26); ctx.fillStyle = 'rgba(70,36,16,0.3)'; ctx.fill();
    rr(ctx, x - 22, y - 22, w + 44, h + 44, 26);
    var gr = ctx.createLinearGradient(0, y - 22, 0, y + h + 22); gr.addColorStop(0, '#B87446'); gr.addColorStop(1, '#8A5230');
    ctx.fillStyle = gr; ctx.fill();
    rr(ctx, x - 14, y - 16, w + 28, 10, 5); ctx.fillStyle = 'rgba(255,220,170,0.25)'; ctx.fill();
    // Ceviz çerçevede altın kakmalar ve köşe perçinleri
    rr(ctx,x-10,y-10,w+20,h+20,16);
    ctx.lineWidth=2;ctx.strokeStyle='rgba(252,199,115,0.64)';ctx.stroke();
    for (var i=0;i<4;i++){
      var px=x+(i%2?w+9:-9),py=y+(i>1?h+9:-9);
      ctx.fillStyle='#7A421D';ctx.beginPath();ctx.arc(px,py+1,9,0,TAU);ctx.fill();
      ctx.fillStyle='#F2B84B';ctx.beginPath();ctx.arc(px,py,7,0,TAU);ctx.fill();
      ctx.fillStyle='#FFEEAE';ctx.beginPath();ctx.arc(px-2,py-2,3,0,TAU);ctx.fill();
    }
    // mantar
    ctx.save(); rr(ctx, x, y, w, h, 12); ctx.clip();
    if (MANTAR) ctx.drawImage(MANTAR, x, y, w, h); else { ctx.fillStyle = '#C99560'; ctx.fillRect(x, y, w, h); }
    var gi = ctx.createLinearGradient(0, y, 0, y + h); gi.addColorStop(0, 'rgba(70,36,16,0.22)'); gi.addColorStop(0.08, 'rgba(70,36,16,0)'); gi.addColorStop(0.9, 'rgba(70,36,16,0)'); gi.addColorStop(1, 'rgba(70,36,16,0.15)');
    ctx.fillStyle = gi; ctx.fillRect(x, y, w, h);
    ctx.restore();
  }

  /* ---------- Kendi çizdiğimiz harfler ve rakamlar ----------
     Cihazın yazı tipine bağlı değil: her harf, yuvarlak uçlu kalın çizgilerden (em biriminde; taban çizgisi y=0, büyük harf
     yüksekliği 1, küçük harf 0.62) kurulmuş bir yol. Oyuncak tahta harf gibi: koyu yan yüz (3B kalkış), açık ön yüz,
     sol üstten ince bir parlama. Her harf bir kez sprite'a çizilir. */
  var SW = 0.2;                       // çizgi kalınlığı (em)
  var GLIF = {
    'D': [0.6, function (c) { c.moveTo(0, 0); c.lineTo(0, -1); c.lineTo(0.2, -1); c.bezierCurveTo(0.74, -1, 0.74, 0, 0.2, 0); c.closePath(); }],
    'F': [0.48, function (c) { c.moveTo(0, 0); c.lineTo(0, -1); c.lineTo(0.48, -1); c.moveTo(0, -0.53); c.lineTo(0.38, -0.53); }],
    'e': [0.6, function (c) { c.moveTo(0.03, -0.31); c.lineTo(0.58, -0.31); c.arc(0.3, -0.31, 0.29, 0, PI * 0.28, true); }],
    'd': [0.6, function (c) { c.moveTo(0.58, -0.31); c.arc(0.29, -0.31, 0.29, 0, TAU); c.moveTo(0.6, -1); c.lineTo(0.6, 0); }],
    'k': [0.48, function (c) { c.moveTo(0, -1); c.lineTo(0, 0); c.moveTo(0.46, -0.62); c.lineTo(0.05, -0.25); c.moveTo(0.17, -0.36); c.lineTo(0.48, 0); }],
    't': [0.38, function (c) { c.moveTo(0.12, -0.9); c.lineTo(0.12, -0.18); c.quadraticCurveTo(0.12, 0, 0.36, -0.02); c.moveTo(-0.03, -0.6); c.lineTo(0.35, -0.6); }],
    'i': [0, function (c) { c.moveTo(0, -0.6); c.lineTo(0, 0); c.moveTo(0, -0.87); c.lineTo(0, -0.869); }],
    'f': [0.4, function (c) { c.moveTo(0.12, 0); c.lineTo(0.12, -0.7); c.quadraticCurveTo(0.12, -1, 0.42, -0.97); c.moveTo(-0.04, -0.6); c.lineTo(0.36, -0.6); }],
    'z': [0.5, function (c) { c.moveTo(0.02, -0.6); c.lineTo(0.49, -0.6); c.lineTo(0.02, 0); c.lineTo(0.51, 0); }],
    'a': [0.58, function (c) { c.moveTo(0.57, -0.31); c.arc(0.28, -0.31, 0.29, 0, TAU); c.moveTo(0.57, -0.6); c.lineTo(0.57, 0); }],
    '1': [0.34, function (c) { c.moveTo(0.02, -0.74); c.lineTo(0.28, -1); c.lineTo(0.28, 0); }],
    '2': [0.56, function (c) { c.moveTo(0.03, -0.72); c.arc(0.28, -0.72, 0.25, PI, PI * 2.2); c.lineTo(0.03, 0); c.lineTo(0.57, 0); }],
    '3': [0.54, function (c) {
      c.moveTo(0.046, -0.849); c.arc(0.26, -0.74, 0.24, PI * 1.15, PI * 2.5); c.lineTo(0.15, -0.51);
      c.moveTo(0.15, -0.525); c.lineTo(0.27, -0.54); c.arc(0.27, -0.27, 0.27, -PI / 2, PI * 0.85);
    }],
    '4': [0.58, function (c) { c.moveTo(0.43, 0); c.lineTo(0.43, -1); c.lineTo(0, -0.32); c.lineTo(0.6, -0.32); }],
    '5': [0.56, function (c) { c.moveTo(0.5, -1); c.lineTo(0.1, -1); c.lineTo(0.08, -0.51); c.arc(0.28, -0.31, 0.28, -PI * 0.75, PI * 0.8); }],
    '6': [0.58, function (c) { c.moveTo(0.58, -0.3); c.arc(0.29, -0.3, 0.29, 0, TAU); c.moveTo(0.0, -0.3); c.bezierCurveTo(0.0, -0.82, 0.2, -1, 0.5, -0.97); }]
  };
  GLIF['7'] = [0.57, function(c){ c.moveTo(0,-1);c.lineTo(0.57,-1);c.lineTo(0.13,0); }];
  GLIF['8'] = [0.56, function(c){ c.arc(0.28,-0.76,0.24,0,TAU); c.moveTo(0.56,-0.27);c.ellipse(0.28,-0.27,0.28,0.27,0,0,TAU); }];
  GLIF['9'] = [0.58, function(c){ c.save();c.translate(0.58,-1);c.rotate(PI);GLIF['6'][1](c);c.restore(); }];
  GLIF['0'] = [0.58, function(c){ c.moveTo(0.58,-0.5); c.ellipse(0.29,-0.5,0.29,0.5,0,0,TAU); }];
  var glifOnbellek = {};
  /* renk: [ön yüz üst, ön yüz alt, yan yüz/kenar] ; em: birim cinsinden boy ; res: piksel/birim */
  function glifSprite(ch, em, renk, res) {
    var key = ch + em + renk.join('') + res;
    if (glifOnbellek[key] !== undefined) return glifOnbellek[key];
    var gl = GLIF[ch];
    if (!gl) { glifOnbellek[key] = null; return null; }
    var pad = 0.32, w = (gl[0] + pad * 2) * em, h = (1 + pad * 2 + 0.12) * em;
    var sp = sprite(Math.ceil(w * res), Math.ceil(h * res), function (c) {
      c.scale(res * em, res * em); c.translate(pad, 1 + pad);
      c.lineCap = 'round'; c.lineJoin = 'round';
      function yol() { c.beginPath(); gl[1](c); }
      // yumuşak yer gölgesi
      c.save(); c.translate(0.05, 0.13); yol(); c.lineWidth = SW + 0.06; c.strokeStyle = 'rgba(70,36,16,0.16)'; c.stroke(); c.restore();
      // yan yüz (kalınlık): aşağı doğru üst üste
      c.strokeStyle = renk[2]; c.lineWidth = SW + 0.035;
      for (var k = 6; k >= 0; k--) { c.save(); c.translate(0.006 * k, 0.013 * k); yol(); c.stroke(); c.restore(); }
      // ön yüz
      var gr = c.createLinearGradient(0, -1, 0, 0.1); gr.addColorStop(0, renk[0]); gr.addColorStop(1, renk[1]);
      yol(); c.lineWidth = SW; c.strokeStyle = gr; c.stroke();
      // sol üstten ince parlama
      c.save(); c.translate(-0.028, -0.036); yol(); c.lineWidth = SW * 0.26; c.strokeStyle = 'rgba(255,255,255,0.42)'; c.stroke(); c.restore();
    });
    glifOnbellek[key] = sp ? { c: sp, w: w, h: h, px: pad * em, py: (1 + pad) * em } : null;
    return glifOnbellek[key];
  }
  /* (x, taban) noktasına bir glif çiz; ölçek s */
  function glifCiz(ctx, ch, x, y, em, renk, res, s) {
    var g2 = glifSprite(ch, em, renk, res); if (!g2) return 0;
    s = s || 1;
    ctx.drawImage(g2.c, x - g2.px * s, y - g2.py * s, g2.w * s, g2.h * s);
    return (GLIF[ch][0]) * em * s;
  }
  function glifGen(ch, em) { return ch === ' ' ? em * 0.28 : (GLIF[ch] ? GLIF[ch][0] * em + (SW + 0.12) * em : 0); }

  /* ---------- Başlık ---------- */
  var BASLIK = 'Dedektif Feza';
  var BAS_EM = 60, BAS_RENK1 = ['#EE8A66', '#D2593C', '#A9472F'], BAS_RENK2 = ['#4A5A84', '#2E3A5C', '#1A223A'];
  function baslikCiz(ctx, t) {
    var cx = PB.x + PB.w / 2, cy = 92, bw = 760, bh = 118;
    // ip ve raptiye
    ctx.strokeStyle = 'rgba(120,80,40,0.55)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(cx - bw * 0.42, cy - bh / 2 + 6); ctx.lineTo(cx, -10); ctx.lineTo(cx + bw * 0.42, cy - bh / 2 + 6); ctx.stroke();
    var s = 1 + 0.006 * Math.sin(t * TAU / 4);
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(-0.012 + 0.006 * Math.sin(t * TAU / 5.5)); ctx.scale(s, s);
    golge(ctx, 6, bh * 0.55, bw * 0.55, 26, 0.7);
    // kurdele uçları
    ctx.fillStyle = '#C95A3F';
    [-1, 1].forEach(function (k) {
      ctx.beginPath(); ctx.moveTo(k * (bw / 2 - 20), -bh * 0.18); ctx.lineTo(k * (bw / 2 + 70), -bh * 0.18); ctx.lineTo(k * (bw / 2 + 40), bh * 0.18); ctx.lineTo(k * (bw / 2 + 70), bh * 0.54); ctx.lineTo(k * (bw / 2 - 20), bh * 0.54); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#9E4430'; ctx.beginPath(); ctx.moveTo(k * (bw / 2 - 20), bh * 0.54); ctx.lineTo(k * (bw / 2), bh * 0.54); ctx.lineTo(k * (bw / 2), bh * 0.4); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#C95A3F';
    });
    // kağıt bant
    rr(ctx, -bw / 2, -bh / 2 + 6, bw, bh, 30); ctx.fillStyle = '#D6B07C'; ctx.fill();
    rr(ctx, -bw / 2, -bh / 2, bw, bh, 30);
    var gr = ctx.createLinearGradient(0, -bh / 2, 0, bh / 2); gr.addColorStop(0, '#FFF8E6'); gr.addColorStop(1, '#F7E2B8');
    ctx.fillStyle = gr; ctx.fill();
    ctx.strokeStyle = 'rgba(217,103,74,0.45)'; ctx.lineWidth = 3; ctx.setLineDash([12, 9]);
    rr(ctx, -bw / 2 + 12, -bh / 2 + 12, bw - 24, bh - 24, 20); ctx.stroke(); ctx.setLineDash([]);
    // harfler: elle kurulmuş, hafif zıplak taban çizgisi, yavaş bir dalga
    var top = 0, i;
    for (i = 0; i < BASLIK.length; i++) top += glifGen(BASLIK[i], BAS_EM);
    top -= 0.12 * BAS_EM;
    var x = -top / 2 + SW * BAS_EM / 2, taban = BAS_EM * 0.46;
    for (i = 0; i < BASLIK.length; i++) {
      var h = BASLIK[i];
      if (h !== ' ') {
        var feza = i >= 9, buyuk = h === 'D' || h === 'F';
        var dy = (tohum(i * 5 + 3) - 0.5) * 7 + Math.sin(t * 1.7 - i * 0.6) * 2.6;
        var rot = (tohum(i + 11) - 0.5) * 0.12 + Math.sin(t * 1.3 - i * 0.8) * 0.012;
        var gw = GLIF[h] ? GLIF[h][0] * BAS_EM : 0;
        ctx.save(); ctx.translate(x + gw / 2, taban + dy); ctx.rotate(rot);
        glifCiz(ctx, h, -gw / 2, 0, buyuk ? BAS_EM * 1.06 : BAS_EM, feza ? BAS_RENK2 : BAS_RENK1, 2.4, 1);
        ctx.restore();
      }
      x += glifGen(h, BAS_EM);
    }
    ctx.restore();
  }

  /* ---------- Vaka kartları ---------- */
  function raptiye(ctx, x, y, renk) {
    golge(ctx, x + 5, y + 9, 16, 10, 0.7);
    var gr = ctx.createRadialGradient(x - 4, y - 5, 1, x, y, 13);
    gr.addColorStop(0, '#FFFFFF'); gr.addColorStop(0.25, renk); gr.addColorStop(1, renk);
    ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(x, y, 12, 0, TAU); ctx.fill();
  }
  function kilit(ctx, x, y, t0) {
    var u = T - t0, sal = u >= 0 && u < 0.8 ? Math.sin(u * 22) * 0.25 * (1 - u / 0.8) : 0;
    ctx.save(); ctx.translate(x, y); ctx.rotate(sal);
    golge(ctx, 3, 30, 34, 10, 0.6);
    ctx.strokeStyle = '#8A8090'; ctx.lineWidth = 8; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(0, -8, 15, PI, TAU); ctx.lineTo(15, 2); ctx.moveTo(-15, -8); ctx.lineTo(-15, 2); ctx.stroke();
    var gr = ctx.createLinearGradient(0, -6, 0, 30); gr.addColorStop(0, '#F2C46A'); gr.addColorStop(1, '#C8902E');
    ctx.fillStyle = gr; rr(ctx, -24, -4, 48, 36, 10); ctx.fill();
    ctx.fillStyle = '#7A5418'; ctx.beginPath(); ctx.arc(0, 10, 5, 0, TAU); ctx.fill(); ctx.fillRect(-2, 10, 4, 10);
    ctx.fillStyle = 'rgba(255,255,255,0.35)'; rr(ctx, -20, -1, 40, 7, 3); ctx.fill();
    ctx.restore();
  }
  function yildizDamga(ctx, x, y, r, t0) {
    var u = T - t0;
    if (u < 0) return;
    var k = sinir(u / 0.5, 0, 1), s = lerp(2.2, 1, sek(k)), a = sinir(u / 0.2, 0, 1);
    ctx.save(); ctx.translate(x, y); ctx.rotate(-0.22 + (1 - k) * 0.5); ctx.scale(s, s); ctx.globalAlpha *= a;
    golge(ctx, 4, 8, r * 1.1, r * 1.0, 0.6);
    yildizYol(ctx, r * 1.08); ctx.fillStyle = '#C98A1E'; ctx.fill();
    yildizYol(ctx, r);
    var gr = ctx.createRadialGradient(-r * 0.3, -r * 0.35, r * 0.1, 0, 0, r);
    gr.addColorStop(0, '#FFF0B8'); gr.addColorStop(0.6, '#F2B84B'); gr.addColorStop(1, '#E09E36');
    ctx.fillStyle = gr; ctx.fill();
    yildizYol(ctx, r * 0.62); ctx.strokeStyle = 'rgba(255,251,242,0.6)'; ctx.lineWidth = 3; ctx.stroke();
    ctx.restore();
  }
  function yildizYol(ctx, r) {
    ctx.beginPath();
    for (var i = 0; i < 10; i++) {
      var a = -PI / 2 + i * PI / 5, q = i % 2 ? r * 0.5 : r;
      var px = Math.cos(a) * q, py = Math.sin(a) * q;
      if (i) ctx.lineTo(px, py); else ctx.moveTo(px, py);
    }
    ctx.closePath();
  }
  // Albümdeki her polaroid farklı bir saat ve mahalle köşesini gösteriyor; arka plan mahalleye göre değişir
  // (1 sokak · 2 deniz mavisi iskele · 3 sıcak çarşı · 4 yeşil-mavi ada · 5 gece ışıklı lunapark).
  var fonlar = {}, fonSay = 0;
  function fonSokak(c, no) {
    var aksam = no === 10, park = no === 2 || no === 3 || no === 7;
    var gr = c.createLinearGradient(0,0,0,130);
    gr.addColorStop(0, ['#CFDDD8','#B7D8EA','#B6D2E3','#F7D9AA','#D5CEE5','#EEC0A4','#B2C7DD','#F7C1BD','#A5D6D5','#394575'][no-1]);
    gr.addColorStop(1,aksam ? '#BD7F97' : '#FFF1D7'); c.fillStyle=gr;c.fillRect(0,0,144,130);
    var i;
    if(aksam) {
      for(i=0;i<30;i++) {
        c.fillStyle='#FFF4D4'; c.beginPath(); c.arc(tohum(i+17)*144,tohum(i+89)*101,1+tohum(i+33),0,TAU); c.fill();
      }
    } else {
      c.fillStyle='rgba(255,255,255,0.5)';
      for(var j=0;j<2;j++) {
        var cx=20+109*j,cy=17+((no+j)%3)*10;
        c.beginPath();c.ellipse(cx,cy,25,6,0,0,TAU);c.fill();
        c.beginPath();c.arc(cx+5,cy-4,8,0,TAU);c.fill();
      }
    }
    for(i=0;i<7;i++){
      var x=i*23-6,y=69+tohum(no*40+i)*25;
      if(park){
        c.fillStyle=i%2?'#9EB899':'#B2C5A3';c.beginPath();c.arc(x,y+18,24,0,TAU);c.fill();
      } else {
        c.fillStyle=aksam?'#655875':(i%2?'#DEC7AA':'#EBC8AB');
        c.fillRect(x,y,22,129-y);c.fillStyle=aksam?'#514360':'#D9AA95';
        c.beginPath();c.moveTo(x-2,y);c.lineTo(x+10,y-10);c.lineTo(x+24,y);c.fill();
        c.fillStyle=aksam?'#FFD990':'#FFF1D5';c.fillRect(x+4,y+5,5,8);c.fillRect(x+13,y+5,5,8);
      }
    }
    c.fillStyle=aksam?'#564765':park?'#96B284':'#DCB485';
    c.beginPath(); c.ellipse(72,130,122,28,0,PI,TAU);c.fill();
  }
  function fonIskele(c, no) {
    var i = (no - 1) % 10, aksam = i === 9, gr = c.createLinearGradient(0, 0, 0, 80);
    gr.addColorStop(0, aksam ? '#E9A58C' : ['#A9D3EE', '#B9DDF0', '#9FCBE8', '#C4E2EE', '#A7D0E8', '#B2D9EC', '#9CC6E4', '#BCDDED', '#A4CFEA'][i]);
    gr.addColorStop(1, aksam ? '#FBD9A6' : '#EEF7F8'); c.fillStyle = gr; c.fillRect(0, 0, 144, 130);
    // uzak kıyı: kubbeler ve iki ince kule
    c.fillStyle = aksam ? '#B7849A' : '#A9B9CC';
    c.fillRect(0, 62, 144, 12);
    var kx = 20 + (no * 13) % 60;
    c.beginPath(); c.arc(kx, 62, 12, PI, TAU); c.fill(); c.beginPath(); c.arc(kx + 20, 64, 7, PI, TAU); c.fill();
    c.fillRect(kx - 22, 42, 3, 22); c.fillRect(kx + 30, 44, 3, 20);
    c.beginPath(); c.moveTo(kx - 23, 43); c.lineTo(kx - 20.5, 35); c.lineTo(kx - 18, 43); c.fill();
    c.beginPath(); c.moveTo(kx + 29, 45); c.lineTo(kx + 31.5, 37); c.lineTo(kx + 34, 45); c.fill();
    // deniz
    gr = c.createLinearGradient(0, 72, 0, 130); gr.addColorStop(0, aksam ? '#7C8FC0' : '#5FA3D2'); gr.addColorStop(1, aksam ? '#4D5F96' : '#2F72A8');
    c.fillStyle = gr; c.fillRect(0, 72, 144, 58);
    c.strokeStyle = 'rgba(255,255,255,0.55)'; c.lineWidth = 1.6; c.lineCap = 'round';
    for (var d = 0; d < 6; d++) { var dx = tohum(no * 9 + d) * 130, dy = 80 + d * 7; c.beginPath(); c.moveTo(dx, dy); c.quadraticCurveTo(dx + 5, dy - 3, dx + 10, dy); c.quadraticCurveTo(dx + 15, dy + 3, dx + 20, dy); c.stroke(); }
    // martı (uzakta, iki yay)
    c.strokeStyle = 'rgba(70,80,100,0.55)'; c.lineWidth = 1.4;
    var mx = 100 - (no * 7) % 50, my = 20 + (no % 3) * 6;
    c.beginPath(); c.moveTo(mx - 6, my); c.quadraticCurveTo(mx - 3, my - 4, mx, my); c.quadraticCurveTo(mx + 3, my - 4, mx + 6, my); c.stroke();
    // iskele tahtası
    c.fillStyle = '#B98A5C'; c.beginPath(); c.ellipse(72, 136, 120, 26, 0, PI, TAU); c.fill();
    c.strokeStyle = 'rgba(90,55,30,0.35)'; c.lineWidth = 1;
    for (var t2 = -3; t2 <= 3; t2++) { c.beginPath(); c.moveTo(72 + t2 * 18, 112); c.lineTo(72 + t2 * 24, 130); c.stroke(); }
  }
  function fonCarsi(c, no) {
    var i = (no - 1) % 10, gr = c.createLinearGradient(0, 0, 0, 130);
    gr.addColorStop(0, ['#E7B27A', '#E9A76E', '#EDB985', '#E3A473', '#EAB07C', '#E6AA70', '#EDB47F', '#E2A26A', '#E8AE78', '#D99A6A'][i]); gr.addColorStop(1, '#F8DDB6');
    c.fillStyle = gr; c.fillRect(0, 0, 144, 130);
    // kemerler
    for (var k = 0; k < 4; k++) {
      var x = -10 + k * 44 + (no % 2) * 10;
      c.fillStyle = '#B8663E'; c.beginPath(); c.moveTo(x, 110); c.lineTo(x, 46); c.arc(x + 17, 46, 17, PI, TAU); c.lineTo(x + 34, 110); c.closePath(); c.fill();
      gr = c.createLinearGradient(0, 30, 0, 110); gr.addColorStop(0, '#FFD98E'); gr.addColorStop(1, '#F3B566');
      c.fillStyle = gr; c.beginPath(); c.moveTo(x + 5, 110); c.lineTo(x + 5, 48); c.arc(x + 17, 48, 12, PI, TAU); c.lineTo(x + 29, 110); c.closePath(); c.fill();
      // kemer şeritleri (taş)
      c.strokeStyle = 'rgba(255,240,215,0.55)'; c.lineWidth = 1.5; c.beginPath(); c.arc(x + 17, 46, 15, PI, TAU); c.stroke();
    }
    // asılı renkli lambalar
    var R = ['#D9674A', '#3F7FD9', '#F2B84B', '#4FA65B', '#7A4E7E'];
    for (var l = 0; l < 5; l++) {
      var lx = 14 + l * 29, ly = 18 + ((l + no) % 3) * 5;
      c.strokeStyle = 'rgba(90,50,30,0.6)'; c.lineWidth = 1; c.beginPath(); c.moveTo(lx, 0); c.lineTo(lx, ly - 6); c.stroke();
      c.fillStyle = 'rgba(255,230,160,0.45)'; c.beginPath(); c.arc(lx, ly, 10, 0, TAU); c.fill();
      c.fillStyle = R[(l + no) % 5]; c.beginPath(); c.arc(lx, ly, 5.5, 0, TAU); c.fill();
      c.fillStyle = '#C8902E'; c.fillRect(lx - 2.5, ly - 8, 5, 3);
    }
    // halı desenli zemin
    c.fillStyle = '#A8553A'; c.beginPath(); c.ellipse(72, 134, 122, 26, 0, PI, TAU); c.fill();
    c.strokeStyle = 'rgba(255,220,150,0.6)'; c.lineWidth = 1.5; c.setLineDash([4, 3]);
    c.beginPath(); c.ellipse(72, 134, 100, 18, 0, PI, TAU); c.stroke(); c.setLineDash([]);
  }
  function fonAda(c, no) {
    var i = (no - 1) % 10, gr = c.createLinearGradient(0, 0, 0, 70);
    gr.addColorStop(0, ['#9FD8EC', '#A7DCEE', '#94D1E8', '#B0E0EF', '#9ED6EA', '#A3D9EC', '#98D3E9', '#ABDEEE', '#9AD4E8', '#F5C59A'][i]); gr.addColorStop(1, '#ECF8F4');
    c.fillStyle = gr; c.fillRect(0, 0, 144, 130);
    c.fillStyle = 'rgba(255,255,255,0.7)';
    var bx = 30 + (no * 17) % 80; c.beginPath(); c.ellipse(bx, 18, 18, 5, 0, 0, TAU); c.fill(); c.beginPath(); c.arc(bx + 4, 14, 6, 0, TAU); c.fill();
    // deniz
    gr = c.createLinearGradient(0, 64, 0, 100); gr.addColorStop(0, '#6CCBCB'); gr.addColorStop(1, '#3FA7B4');
    c.fillStyle = gr; c.fillRect(0, 64, 144, 40);
    // yeşil tepe + çamlar
    var tx = (no % 2) ? 30 : 110;
    c.fillStyle = '#86BD6E'; c.beginPath(); c.ellipse(tx, 72, 60, 22, 0, PI, TAU); c.fill();
    for (var p = 0; p < 3; p++) {
      var px = tx - 26 + p * 22, py = 60 - (p === 1 ? 8 : 0);
      c.fillStyle = '#7A5534'; c.fillRect(px - 1.5, py, 3, 8);
      c.fillStyle = '#4F8E58'; c.beginPath(); c.moveTo(px - 9, py + 2); c.lineTo(px, py - 16); c.lineTo(px + 9, py + 2); c.closePath(); c.fill();
    }
    c.strokeStyle = 'rgba(255,255,255,0.6)'; c.lineWidth = 1.4; c.lineCap = 'round';
    for (var d = 0; d < 4; d++) { var dx = tohum(no * 5 + d) * 120, dy = 78 + d * 6; c.beginPath(); c.moveTo(dx, dy); c.lineTo(dx + 14, dy); c.stroke(); }
    // kum
    c.fillStyle = '#F1DDAE'; c.beginPath(); c.ellipse(72, 134, 124, 34, 0, PI, TAU); c.fill();
    c.fillStyle = 'rgba(200,160,100,0.35)';
    for (var k = 0; k < 10; k++) { c.beginPath(); c.arc(tohum(no * 11 + k) * 144, 108 + tohum(no * 13 + k) * 20, 1, 0, TAU); c.fill(); }
  }
  function fonLunapark(c, no) {
    var i = (no - 1) % 10, gr = c.createLinearGradient(0, 0, 0, 130);
    gr.addColorStop(0, ['#2B3366', '#2E3A6C', '#30346A', '#283163', '#2C376B', '#2F3568', '#293265', '#2D396D', '#2A3467', '#3A2E66'][i]); gr.addColorStop(1, '#6A5A94');
    c.fillStyle = gr; c.fillRect(0, 0, 144, 130);
    for (var s = 0; s < 18; s++) { c.fillStyle = 'rgba(255,244,212,' + (0.5 + tohum(no + s * 3) * 0.5).toFixed(2) + ')'; c.beginPath(); c.arc(tohum(no * 7 + s) * 144, tohum(no * 3 + s + 50) * 60, 0.8 + tohum(s + 9) * 0.8, 0, TAU); c.fill(); }
    // dönme dolap silueti
    var wx = (no % 2) ? 104 : 40, wy = 58, wr = 34;
    c.strokeStyle = 'rgba(190,180,230,0.55)'; c.lineWidth = 1.6;
    c.beginPath(); c.arc(wx, wy, wr, 0, TAU); c.stroke();
    for (var k = 0; k < 8; k++) { var a = k * PI / 4 + no * 0.2; c.beginPath(); c.moveTo(wx, wy); c.lineTo(wx + Math.cos(a) * wr, wy + Math.sin(a) * wr); c.stroke(); }
    c.beginPath(); c.moveTo(wx, wy); c.lineTo(wx - 18, 112); c.moveTo(wx, wy); c.lineTo(wx + 18, 112); c.stroke();
    var L = ['#FFD36E', '#FF8F7A', '#8FD3FF', '#B8F28A', '#F7A6E0'];
    for (k = 0; k < 8; k++) { var b = k * PI / 4 + no * 0.2; c.fillStyle = L[k % 5]; c.beginPath(); c.arc(wx + Math.cos(b) * wr, wy + Math.sin(b) * wr, 2.6, 0, TAU); c.fill(); }
    // ışık dizisi
    c.strokeStyle = 'rgba(255,240,200,0.35)'; c.lineWidth = 1; c.beginPath(); c.moveTo(0, 12); c.quadraticCurveTo(72, 34, 144, 12); c.stroke();
    for (k = 0; k < 9; k++) {
      var u = (k + 0.5) / 9, m = 1 - u, lx = m * m * 0 + 2 * m * u * 72 + u * u * 144, ly = m * m * 12 + 2 * m * u * 34 + u * u * 12;
      c.fillStyle = 'rgba(255,230,160,0.35)'; c.beginPath(); c.arc(lx, ly + 3, 5, 0, TAU); c.fill();
      c.fillStyle = L[(k + no) % 5]; c.beginPath(); c.arc(lx, ly + 3, 2.4, 0, TAU); c.fill();
    }
    c.fillStyle = '#463A6E'; c.beginPath(); c.ellipse(72, 134, 124, 28, 0, PI, TAU); c.fill();
    c.fillStyle = 'rgba(255,220,150,0.18)'; c.beginPath(); c.ellipse(72, 112, 40, 6, 0, 0, TAU); c.fill();
  }
  function fotoFon(ctx, no) {
    if (!fonlar[no]) {
      if (fonSay > 24) { fonlar = {}; fonSay = 0; }                 // bellek: en çok ~2,5 mahallenin resimleri
      fonlar[no] = sprite(288, 260, function (c) {
        c.scale(2, 2);
        var a = alanOf(no);
        if (a === 2) fonIskele(c, no); else if (a === 3) fonCarsi(c, no); else if (a === 4) fonAda(c, no);
        else if (a === 5) fonLunapark(c, no); else fonSokak(c, no >= 1 && no <= 10 ? no : 1);
        c.fillStyle = 'rgba(69,40,40,0.15)'; c.beginPath(); c.ellipse(72, 111, 39, 7, 0, 0, TAU); c.fill();
      });
      fonSay++;
    }
    if (fonlar[no]) ctx.drawImage(fonlar[no], -72, -80, 144, 130);
  }
  /* Sayı rozeti: tek hane yuvarlak, iki hane yumuşak hap biçimi; rakamlar elle kurulmuş glifler. */
  function sayiCiz(ctx, no, nx, ny, acik) {
    var str = String(no), iki = str.length > 1, NR = 37;
    var w = iki ? 92 : NR * 2, h = NR * 2, cx = nx + (iki ? 6 : 0);
    golge(ctx, cx + 3, ny + 9, w / 2 + 6, NR - 2, 0.6);
    ctx.fillStyle = acik ? '#1F2843' : '#6F7488'; rr(ctx, cx - w / 2, ny - h / 2 + 5, w, h, NR); ctx.fill();
    var gn = ctx.createRadialGradient(cx - 12, ny - 16, 4, cx, ny, w / 2);
    gn.addColorStop(0, acik ? '#4C5D8A' : '#A3A8B8'); gn.addColorStop(1, acik ? '#2E3A5C' : '#8B90A3');
    ctx.fillStyle = gn; rr(ctx, cx - w / 2, ny - h / 2, w, h, NR); ctx.fill();
    ctx.strokeStyle = acik ? 'rgba(242,184,75,0.75)' : 'rgba(255,255,255,0.3)'; ctx.lineWidth = 3;
    rr(ctx, cx - w / 2 + 4, ny - h / 2 + 4, w - 8, h - 8, NR - 4); ctx.stroke();
    var RK = acik ? ['#FFFBF0', '#FFE7B0', '#C79A4A'] : ['#F2EEE6', '#DCD6CC', '#8F8A80'];
    var em = iki ? 34 : 39, ara = 0.16 * em, top = 0, i;
    for (i = 0; i < str.length; i++) top += GLIF[str[i]][0] * em + (i ? ara : 0);
    var x = cx - top / 2;
    for (i = 0; i < str.length; i++) {
      glifCiz(ctx, str[i], x, ny + em * 0.46, em, RK, 2.6, 1);
      x += GLIF[str[i]][0] * em + ara;
    }
  }
  /* Bir vaka dosyası. sx: çevirme sırasında yatay ölçek (1 = düz). */
  function kartCiz(ctx, no, t, sx) {
    if (sx == null) sx = 1;
    var y0 = kartYer(no), x = y0.x, y = y0.y;
    var var_ = vakaVar(no), acik = acikMi(no), biten = bitti(no), sira = alanSiradaki(alanOf(no)) === no;
    var egim = (tohum(no * 7) - 0.5) * 0.07, zip = 0, s = 1;
    if (sira && acik && sx > 0.999) {
      var f = (t * 0.9 + no * 0.1) % 1, z = Math.sin(PI * Math.min(1, f / 0.4)); zip = f < 0.4 ? z * z * 12 : 0;
      s = 1 + 0.012 * Math.sin(t * TAU / 2);
    }
    if (bas && bas.no === no) {
      var u = (T - bas.t0) / 0.14;
      if (u >= 0 && u <= 1) s *= 1 - 0.08 * Math.sin(PI * u);
    }
    if (zipla[no] != null) { var zu = T - zipla[no]; if (zu > 0 && zu < 0.6) zip += Math.sin(PI * zu / 0.6) * 30; }
    var sal = sallan[no] != null ? T - sallan[no] : 9;
    if (sal < 0.7) egim += Math.sin(sal * 24) * 0.045 * (1 - sal / 0.7);
    ctx.save();
    ctx.translate(x, y - zip); ctx.rotate(egim * sx); ctx.scale(s * KS * sx, s * KS);
    var w = 192, h = 228;
    golge(ctx, 8, h / 2 + 6 + zip * 0.4, w * 0.56, 24 - zip * 0.5, 0.75);
    golge(ctx, 10, 14, w * 0.62, h * 0.6, 0.35);
    if (sira && acik && sx > 0.999) {
      // açık vaka: sıcak bir ışık + dosyanın çevresinde yavaş nefes alan bal rengi hale
      var nf = 0.5 + 0.5 * Math.sin(t * TAU / 2);
      isik(ctx, 0, 0, w * 0.95, 0.6 + 0.25 * nf);
      ctx.save();
      rr(ctx, -w / 2 - 9, -h / 2 - 31, w + 18, h + 40, 26);
      ctx.strokeStyle = 'rgba(255,222,140,' + (0.45 + 0.4 * nf).toFixed(3) + ')'; ctx.lineWidth = 8 + 4 * nf; ctx.stroke();
      ctx.restore();
    }
    ctx.save();
    if (!acik) ctx.globalAlpha *= var_ ? 0.89 : 0.8;
    // dosya arka yüzü + sekme (mahalleye göre renk ailesi)
    var SEKME = [['#AE7050','#698E93','#9B6989','#BF874D','#6D7798'], ['#4F86AE','#6C9BB8','#3F7396','#7FA6C2','#58819E'],
                 ['#B0603E','#C0784A','#9C4F3A','#B86E50','#A65C46'], ['#5E9E86','#4E8C7E','#79AE8A','#5A9A9C','#6FA68C'],
                 ['#5C4E8E','#6E5A9C','#4E4680','#7A5E9A','#584A88']][alanOf(no) - 1] || ['#AE7050'];
    ctx.fillStyle = SEKME[(no - 1) % SEKME.length];
    rr(ctx, -w / 2 + 14, -h / 2 - 22, 110, 40, 12); ctx.fill();
    rr(ctx, -w / 2, -h / 2 - 4, w, h + 4, 18); ctx.fill();
    // ön yüz
    rr(ctx, -w / 2, -h / 2 + 10, w, h - 10, 18);
    var gr = ctx.createLinearGradient(0, -h / 2, 0, h / 2);
    gr.addColorStop(0, acik ? '#F8DA9C' : '#E8D7B6'); gr.addColorStop(1, acik ? '#EDC27A' : '#D8C3A0');
    ctx.fillStyle = gr; ctx.fill();
    rr(ctx, -w / 2 + 6, -h / 2 + 14, w - 12, 10, 5); ctx.fillStyle = 'rgba(255,255,255,0.3)'; ctx.fill();
    // fotoğraf (polaroid)
    ctx.save(); ctx.translate(0, -4); ctx.rotate(-egim * 1.8 + (no % 2 ? 0.03 : -0.03));
    golge(ctx, 4, 8, 96, 92, 0.45);
    ctx.fillStyle = '#FFFDF6'; rr(ctx, -84, -92, 168, 176, 8); ctx.fill();
    ctx.save(); rr(ctx, -72, -80, 144, 130, 5); ctx.clip();
    fotoFon(ctx, no);
    if (var_) esyaCiz(ctx, esyaAdi(no), 0, -15, 54, t);
    ctx.restore();
    if (!acik) { ctx.fillStyle = var_ ? 'rgba(240,228,206,0.22)' : 'rgba(240,232,216,0.55)'; rr(ctx, -72, -80, 144, 130, 5); ctx.fill(); }
    ctx.restore();
    sayiCiz(ctx, no, -w / 2 + 41, h / 2 - 36, acik);
    ctx.restore();
    raptiye(ctx, 0, -h / 2 - 2, ['#7A4E7E', '#8DB38B', '#F2B84B', '#D9674A', '#7A4E7E', '#8DB38B'][(no - 1) % 6]);
    if (biten) yildizDamga(ctx, w / 2 - 28, -h / 2 + 35, 37, damga[no] != null ? damga[no] : -99);
    if (!acik) kilit(ctx, w / 2 - 38, h / 2 - 36, sallan[no] != null ? sallan[no] : -99);
    // çevrilirken kenara yaklaşan yüz hafifçe gölgelenir
    if (sx < 0.999) { ctx.fillStyle = 'rgba(70,36,16,' + (0.35 * (1 - sx)).toFixed(3) + ')'; rr(ctx, -w / 2, -h / 2 - 22, w, h + 22, 18); ctx.fill(); }
    ctx.restore();
  }

  /* ---------- Mahalle rozetleri ----------
     Beş yuvarlak rozet (çap 124) panonun sağında hep görünür: simit · vapur · mozaik lamba · bisiklet · dönme dolap.
     Kilitli: soluk + asma kilit. Açık: canlı. O anki: biraz büyük, yumuşak ışık. Biten: altın yıldız. */
  var ROZ_RENK = [['#F6C27C', '#E39A4E'], ['#8CC6EA', '#4E8FC4'], ['#A77AB8', '#6E4486'], ['#9AD9B8', '#4FA488'], ['#4F5A9C', '#2A3166']];
  var sallanAlan = {}, rozetZip = {};
  function simgeCiz(ctx, ad, t) {
    var i, a;
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    if (ad === 'simit') {
      golge(ctx, 2, 30, 36, 8, 0.5);
      ctx.lineWidth = 19; ctx.strokeStyle = '#B5682C'; ctx.beginPath(); ctx.ellipse(0, 2, 27, 25, 0, 0, TAU); ctx.stroke();
      ctx.lineWidth = 13; ctx.strokeStyle = '#D98F45'; ctx.beginPath(); ctx.ellipse(0, 0, 27, 25, 0, 0, TAU); ctx.stroke();
      ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(255,230,180,0.6)'; ctx.beginPath(); ctx.ellipse(0, -2, 27, 25, 0, PI * 1.1, PI * 1.6); ctx.stroke();
      ctx.fillStyle = '#FFF1CF';
      for (i = 0; i < 22; i++) { a = i * TAU / 22 + tohum(i) * 0.2; var rr2 = 27 + (tohum(i + 40) - 0.5) * 12; ctx.save(); ctx.translate(Math.cos(a) * rr2, Math.sin(a) * rr2 * 0.93); ctx.rotate(a); ctx.beginPath(); ctx.ellipse(0, 0, 2.6, 1.4, 0, 0, TAU); ctx.fill(); ctx.restore(); }
    } else if (ad === 'vapur') {
      // dalgalar
      ctx.strokeStyle = '#E8F6FF'; ctx.lineWidth = 3.5;
      ctx.beginPath(); for (i = -2; i < 2; i++) { ctx.moveTo(i * 20 - 4, 30); ctx.quadraticCurveTo(i * 20 + 5, 25, i * 20 + 14, 30); } ctx.stroke();
      var sal = Math.sin(t * 1.4) * 1.5;
      ctx.save(); ctx.translate(0, sal);
      ctx.fillStyle = '#2E3A5C'; ctx.beginPath(); ctx.moveTo(-40, 8); ctx.lineTo(40, 8); ctx.lineTo(31, 24); ctx.lineTo(-33, 24); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.moveTo(-40, 8); ctx.lineTo(40, 8); ctx.lineTo(37, 15); ctx.lineTo(-38, 15); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#FFFDF6'; rr(ctx, -28, -8, 52, 17, 4); ctx.fill();
      ctx.fillStyle = '#4E8FC4'; for (i = 0; i < 5; i++) { ctx.beginPath(); ctx.arc(-21 + i * 10, 0, 3, 0, TAU); ctx.fill(); }
      ctx.fillStyle = '#FFFDF6'; rr(ctx, -16, -20, 30, 13, 3); ctx.fill();
      ctx.fillStyle = '#F2B84B'; rr(ctx, 0, -36, 11, 18, 2); ctx.fill();
      ctx.fillStyle = '#2E3A5C'; ctx.fillRect(0, -36, 11, 5);
      ctx.restore();
      ctx.fillStyle = 'rgba(255,255,255,0.75)';
      for (i = 0; i < 3; i++) { var k = ((t * 0.25 + i / 3) % 1); ctx.globalAlpha = (1 - k) * 0.8; ctx.beginPath(); ctx.arc(8 + k * 16, -42 - k * 14, 4 + k * 5, 0, TAU); ctx.fill(); }
      ctx.globalAlpha = 1;
    } else if (ad === 'lamba') {
      isik(ctx, 0, 6, 54, 0.75 + 0.1 * Math.sin(t * 1.2));
      ctx.strokeStyle = '#E2B65A'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, -48); ctx.lineTo(0, -28); ctx.stroke();
      ctx.fillStyle = '#E2B65A'; ctx.beginPath(); ctx.moveTo(-10, -22); ctx.quadraticCurveTo(0, -36, 10, -22); ctx.closePath(); ctx.fill();
      ctx.save(); ctx.beginPath(); ctx.ellipse(0, 2, 25, 27, 0, 0, TAU); ctx.clip();
      var MZ = ['#E0493F', '#3F7FD9', '#F4C430', '#4FA65B', '#B44FC4', '#FF8A3D'];
      for (var yy = 0; yy < 5; yy++) for (var xx = 0; xx < 6; xx++) {
        var px = -30 + xx * 11 + (yy % 2) * 5.5, py = -26 + yy * 12;
        ctx.fillStyle = MZ[(xx * 2 + yy * 3) % MZ.length];
        ctx.beginPath(); ctx.moveTo(px, py - 6); ctx.lineTo(px + 6, py); ctx.lineTo(px, py + 6); ctx.lineTo(px - 6, py); ctx.closePath(); ctx.fill();
      }
      var gl = ctx.createRadialGradient(-6, -6, 2, 0, 2, 28); gl.addColorStop(0, 'rgba(255,250,220,0.7)'); gl.addColorStop(1, 'rgba(255,250,220,0)');
      ctx.fillStyle = gl; ctx.fillRect(-30, -30, 60, 60);
      ctx.restore();
      ctx.strokeStyle = '#E2B65A'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.ellipse(0, 2, 25, 27, 0, 0, TAU); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-24, 2); ctx.lineTo(24, 2); ctx.stroke();
      ctx.fillStyle = '#E2B65A'; ctx.beginPath(); ctx.moveTo(-8, 27); ctx.lineTo(8, 27); ctx.lineTo(0, 40); ctx.closePath(); ctx.fill();
    } else if (ad === 'bisiklet') {
      golge(ctx, 0, 34, 44, 7, 0.5);
      var don = t * 1.2;
      [-22, 22].forEach(function (wx) {
        ctx.strokeStyle = '#2E3A5C'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(wx, 14, 16, 0, TAU); ctx.stroke();
        ctx.strokeStyle = 'rgba(46,58,92,0.55)'; ctx.lineWidth = 1.4;
        for (var s2 = 0; s2 < 4; s2++) { var b = don + s2 * PI / 4; ctx.beginPath(); ctx.moveTo(wx - Math.cos(b) * 14, 14 - Math.sin(b) * 14); ctx.lineTo(wx + Math.cos(b) * 14, 14 + Math.sin(b) * 14); ctx.stroke(); }
      });
      ctx.strokeStyle = '#D9674A'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(-22, 14); ctx.lineTo(-6, -8); ctx.lineTo(14, -8); ctx.lineTo(22, 14);
      ctx.moveTo(-22, 14); ctx.lineTo(0, 14); ctx.lineTo(-6, -8); ctx.moveTo(0, 14); ctx.lineTo(14, -8); ctx.stroke();
      ctx.strokeStyle = '#2E3A5C'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(14, -8); ctx.lineTo(11, -20); ctx.lineTo(20, -22); ctx.moveTo(-6, -8); ctx.lineTo(-8, -15); ctx.stroke();
      ctx.fillStyle = '#7A4527'; ctx.beginPath(); ctx.ellipse(-9, -17, 8, 3.5, 0, 0, TAU); ctx.fill();
      // önde küçük sepet + çiçek
      ctx.fillStyle = '#C8902E'; rr(ctx, 17, -30, 15, 10, 3); ctx.fill();
      ctx.fillStyle = '#FF8FB0'; ctx.beginPath(); ctx.arc(24, -33, 3.5, 0, TAU); ctx.fill();
      ctx.fillStyle = '#2E3A5C'; ctx.beginPath(); ctx.arc(0, 14, 3, 0, TAU); ctx.fill();
    } else {   // dönme dolap
      var wy = -6, wr = 30;
      ctx.strokeStyle = '#D9DDF2'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(0, wy); ctx.lineTo(-22, 38); ctx.moveTo(0, wy); ctx.lineTo(22, 38); ctx.stroke();
      ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, wy, wr, 0, TAU); ctx.stroke();
      var don2 = t * 0.35;
      ctx.lineWidth = 1.6; ctx.strokeStyle = 'rgba(217,221,242,0.8)';
      for (i = 0; i < 8; i++) { a = don2 + i * PI / 4; ctx.beginPath(); ctx.moveTo(0, wy); ctx.lineTo(Math.cos(a) * wr, wy + Math.sin(a) * wr); ctx.stroke(); }
      var KR = ['#FF8F7A', '#FFD36E', '#8FD3FF', '#B8F28A', '#F7A6E0', '#FFB35C', '#A6B8FF', '#7FE0C0'];
      for (i = 0; i < 8; i++) {
        a = don2 + i * PI / 4; var cx2 = Math.cos(a) * wr, cy2 = wy + Math.sin(a) * wr;
        ctx.fillStyle = 'rgba(255,240,190,0.3)'; ctx.beginPath(); ctx.arc(cx2, cy2 + 5, 9, 0, TAU); ctx.fill();
        ctx.fillStyle = KR[i]; rr(ctx, cx2 - 6, cy2 + 1, 12, 9, 3); ctx.fill();
      }
      ctx.fillStyle = '#FFE7A0'; ctx.beginPath(); ctx.arc(0, wy, 4.5, 0, TAU); ctx.fill();
    }
  }
  function rozetCiz(ctx, a, t) {
    var p = alanYer(a), b = alanBilgi(a);
    var acik = alanAcik(a), simdi = a === alan, biten = alanBitti(a);
    var s = simdi ? 1.12 : 1, egim = 0, dy = 0;
    var sal = sallanAlan[a] != null ? T - sallanAlan[a] : 9;
    if (sal < 0.7) egim = Math.sin(sal * 22) * 0.12 * (1 - sal / 0.7);
    var zp = rozetZip[a] != null ? T - rozetZip[a] : 9;
    if (zp >= 0 && zp < 0.45) s *= 1 + 0.1 * Math.sin(PI * zp / 0.45);
    // kilidin açılışı: hafif büyüyüp yerine oturur, asma kilit yukarı süzülüp kaybolur
    var ak = acilis && acilis.alan === a && isFinite(acilis.t) ? T - acilis.t : 9;
    if (ak >= 0 && ak < 0.9) s *= 1 + 0.22 * Math.sin(PI * Math.min(1, ak / 0.9));
    ctx.save(); ctx.translate(p.x, p.y + dy); ctx.rotate(egim); ctx.scale(s, s);
    golge(ctx, 6, 16, RR * 1.2, RR * 1.1, 0.55);
    if (simdi) {
      var nf = 0.5 + 0.5 * Math.sin(t * TAU / 2.6);
      isik(ctx, 0, 0, RR * 1.75, 0.55 + 0.2 * nf);
    }
    ctx.save();
    if (!acik) ctx.globalAlpha *= 0.78;
    // altın kenar + renkli disk
    var gk = ctx.createLinearGradient(0, -RR, 0, RR); gk.addColorStop(0, acik ? '#F8D27A' : '#DCD2C0'); gk.addColorStop(1, acik ? '#C8902E' : '#A99F90');
    ctx.fillStyle = acik ? '#8A5A1E' : '#8C8478'; ctx.beginPath(); ctx.arc(0, 4, RR, 0, TAU); ctx.fill();
    ctx.fillStyle = gk; ctx.beginPath(); ctx.arc(0, 0, RR, 0, TAU); ctx.fill();
    var rk = ROZ_RENK[a - 1] || ROZ_RENK[0];
    var gd = ctx.createRadialGradient(-14, -18, 4, 0, 0, RR - 8);
    gd.addColorStop(0, acik ? rk[0] : '#E4DDD2'); gd.addColorStop(1, acik ? rk[1] : '#BDB4A6');
    ctx.fillStyle = gd; ctx.beginPath(); ctx.arc(0, 0, RR - 9, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(255,248,225,' + (acik ? 0.55 : 0.35) + ')'; ctx.lineWidth = 2.5; ctx.setLineDash([5, 5]);
    ctx.beginPath(); ctx.arc(0, 0, RR - 14, 0, TAU); ctx.stroke(); ctx.setLineDash([]);
    ctx.save(); ctx.beginPath(); ctx.arc(0, 0, RR - 9, 0, TAU); ctx.clip();
    if (!acik) ctx.globalAlpha *= 0.55;
    try { simgeCiz(ctx, b.simge || ['simit', 'vapur', 'lamba', 'bisiklet', 'donmedolap'][a - 1], acik ? t : 0); } catch (e) { hata('PANO.simge', e); }
    ctx.restore();
    if (!acik) { ctx.fillStyle = 'rgba(236,228,214,0.35)'; ctx.beginPath(); ctx.arc(0, 0, RR - 9, 0, TAU); ctx.fill(); }
    // parlama
    ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(0, 0, RR - 4, PI * 1.12, PI * 1.42); ctx.stroke();
    ctx.restore();
    if (simdi) {
      ctx.strokeStyle = 'rgba(255,222,140,' + (0.55 + 0.3 * Math.sin(t * TAU / 2.6)).toFixed(3) + ')'; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.arc(0, 0, RR + 7, 0, TAU); ctx.stroke();
    }
    if (biten) yildizDamga(ctx, RR * 0.62, -RR * 0.62, 21, -99);
    if (!acik) { ctx.save(); ctx.translate(RR * 0.5, RR * 0.48); ctx.scale(0.8, 0.8); kilit(ctx, 0, 0, sallanAlan[a] != null ? sallanAlan[a] : -99); ctx.restore(); }
    else if (ak >= 0 && ak < 0.9) {
      ctx.save(); ctx.globalAlpha *= 1 - ak / 0.9; ctx.translate(RR * 0.5, RR * 0.48 - ak * 70); ctx.rotate(ak * 0.6); ctx.scale(0.8, 0.8); kilit(ctx, 0, 0, -99); ctx.restore();
    }
    ctx.restore();
  }
  /* Baş Dedektif rozeti: 50 vaka bitince panonun sağ üst köşesine iğnelenir (kalıcı). */
  var basRozetT = -99;
  function basRozet(ctx, t) {
    var hepsi = true; for (var n = 1; n <= 50; n++) if (!bitti(n)) { hepsi = false; break; }
    if (!hepsi) return;
    var u = T - basRozetT; if (u < 0) return;
    var k = sinir(u / 0.6, 0, 1), s = lerp(2.4, 1, sek(k)), a = sinir(u / 0.25, 0, 1);
    var x = PB.x + PB.w + 14, y = PB.y - 66;
    ctx.save(); ctx.translate(x, y); ctx.rotate(0.12 + (1 - k) * 0.4 + Math.sin(t * 0.9) * 0.02); ctx.scale(s, s); ctx.globalAlpha *= a;
    golge(ctx, 6, 14, 70, 64, 0.6);
    // kurdele uçları
    ctx.fillStyle = '#C95A3F';
    ctx.beginPath(); ctx.moveTo(-22, 20); ctx.lineTo(-36, 70); ctx.lineTo(-24, 62); ctx.lineTo(-14, 74); ctx.lineTo(-4, 26); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#3F6FB8';
    ctx.beginPath(); ctx.moveTo(22, 20); ctx.lineTo(36, 70); ctx.lineTo(24, 62); ctx.lineTo(14, 74); ctx.lineTo(4, 26); ctx.closePath(); ctx.fill();
    // altın yıldız
    yildizYol(ctx, 56); ctx.fillStyle = '#A8701A'; ctx.save(); ctx.translate(0, 4); ctx.fill(); ctx.restore();
    yildizYol(ctx, 56);
    var gr = ctx.createRadialGradient(-16, -18, 4, 0, 0, 56); gr.addColorStop(0, '#FFF3C2'); gr.addColorStop(0.55, '#F2B84B'); gr.addColorStop(1, '#D2902A');
    ctx.fillStyle = gr; ctx.fill();
    ctx.fillStyle = '#FFF4D6'; ctx.beginPath(); ctx.arc(0, 2, 24, 0, TAU); ctx.fill();
    // ortada büyüteç
    ctx.save(); ctx.translate(-3, 0); ctx.rotate(-0.6);
    ctx.fillStyle = '#7A3E22'; rr(ctx, 9, -3.5, 16, 7, 3.5); ctx.fill();
    ctx.lineWidth = 4; ctx.strokeStyle = '#C8902E'; ctx.fillStyle = 'rgba(200,228,240,0.9)';
    ctx.beginPath(); ctx.arc(0, 0, 10, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.restore();
    ctx.restore();
    raptiye(ctx, x + 2, y - 44, '#D9674A');
  }

  /* ---------- Feza ve Bilbo ---------- */
  function karakterler(ctx, t) {
    // Feza'nın küçük poz döngüsü: bekler → panoyu gösterir → bekler → düşünür (hepsi bitince çoğunlukla sevinir)
    var poz = 'bekle', d = t % 15;
    var parti = kutlaT >= 0 && T - kutlaT > 1.4 && T - kutlaT < 9;
    if (siradaki() === 0) poz = parti || d < 9 ? 'sevin' : 'bekle';
    else if (d > 4.5 && d < 7.8) poz = 'goster';
    else if (d > 11 && d < 13.4) poz = 'dusun';
    var cizildi = false;
    try { if (g.FEZA && FEZA.cizAt) { FEZA.cizAt(ctx, 180, 930, 340, poz, t); cizildi = true; } } catch (e) { hata('PANO.feza', e); }
    var bx = 306, bpoz = parti ? 'sevin' : 'otur';
    try {
      if (g.KARAKTER && KARAKTER.bilbo) {
        ctx.save(); KARAKTER.bilbo(ctx, bx, 940, t, { poz: bpoz, k: (t % 2) / 2, yon: 1 }); ctx.restore();
      } else yedekBilbo(ctx, bx, 940, t);
    } catch (e2) { hata('PANO.bilbo', e2); try { ctx.restore(); } catch (x) {} yedekBilbo(ctx, bx, 940, t); }
    return cizildi;
  }

  function elGoster(no, sn) {
    var q = kartYer(no);
    try { if (g.ARAYUZ && ARAYUZ.el) { ARAYUZ.el.goster(q.x, q.y + 10); elBitis = T + sn; } } catch (e) {}
  }
  function elRozet(a, sn) {
    var q = alanYer(a);
    try { if (g.ARAYUZ && ARAYUZ.el) { ARAYUZ.el.goster(q.x, q.y); elBitis = T + sn; } } catch (e) {}
  }
  /* Sıradaki işi göster: gösterilen mahallede çözülecek dosya varsa onu, yoksa sıradaki vakanın mahalle rozetini. */
  function sirayiGoster(sn) {
    var s = alanSiradaki(alan);
    if (s) { elGoster(s, sn); return true; }
    var g2 = siradaki();
    if (g2) { elRozet(alanOf(g2), sn); return true; }
    return false;
  }

  /* ---------- Genel ---------- */
  function saat() { return (g.DF && typeof DF.zaman === 'number') ? DF.zaman : kendiSaat; }

  /* ---------- Mahalle değiştirme: dosyalar sırayla çevrilir (~0,55 sn) ---------- */
  var gecis = null;                                   // { eski, yeni, t0 }
  var CEVIR = 0.3, ARALIK = 0.028;
  function gecisBitti() { return !gecis || T - gecis.t0 > CEVIR + ARALIK * 9 + 0.02; }
  function alanaGec(a, sesli) {
    if (!(a >= 1 && a <= 5) || a === alan) return;
    var eski = alan;
    alan = a;
    sonAlanKaydet(a);
    if (eski) gecis = { eski: eski, yeni: a, t0: T };
    rozetZip[a] = T;
    if (sesli !== false) { try { if (g.SES && SES.efekt) SES.efekt('kart'); } catch (e) {} }
    try { g.ARAYUZ && ARAYUZ.el && ARAYUZ.el.gizle(); elBitis = -1; } catch (e) {}
  }

  /* ---------- Panonun sesi ----------
     İlk açılış: baslik. Kilitli dosya: kilitli; kilitli mahalle: mahalle_kilitli (20 sn'de en çok bir kez, konuşma sürerken
     söylenmez). İkinci mahalle ilk kez açıkken bir kez pano_mahalle. Mahalle bitince kutla(): bitti → (varsa) yeni mahallenin
     giris cümlesi; 50 bitince final_bitti → pano_tekrar. Cümleler hiç üst üste binmez: SES.soyle sıraya koyar, konuşurken
     yeni cümle başlatılmaz; bitişler bitince ile izlenir (bitince hiç gelmezse yedek süre işi sürdürür). */
  var kutlaniyor = false;
  function konusuyor() { try { return !!(g.SES && SES.konusuyor); } catch (e) { return false; } }
  function soyle(an, sonra) {
    var oldu = false;
    function bir() { if (oldu) return; oldu = true; bosT = 0; if (sonra) { try { sonra(); } catch (e) { hata('PANO.sonra', e); } } }
    try {
      if (g.SES && SES.soyle) {
        SES.soyle(an, bir);
        if (sonra) {
          var sure = 4; try { if (SES.sure) { var s0 = +SES.sure(an); if (s0 > 0) sure = s0; } } catch (e) {}
          bekleyen.push({ z: T + sure + 2.5, fn: bir });           // SES.sus bitişi yutarsa iş yine sürsün
        }
        return true;
      }
    } catch (e) { hata('PANO.ses', e); }
    bir();
    return false;
  }
  function panoMahalleGerek() {
    if (gorulenMi('pano_mahalle')) return false;
    var n = 0; for (var a = 1; a <= 5; a++) if (alanAcik(a)) n++;
    return n >= 2;
  }
  function panoMahalleSoyle() {
    gorulduYap('pano_mahalle');
    soyle('pano_mahalle', function () {
      // başka bir açık rozeti kısaca göster
      for (var a = 1; a <= 5; a++) if (a !== alan && alanAcik(a)) { elRozet(a, 2.6); break; }
    });
  }
  function ilkGoster() {
    var tazeKutla = kutlaniyor && T - kutlaT < 1;
    var ilk = !alan;
    if (!tazeKutla) {
      bekleyen.length = 0; kutlaniyor = false; acilis = null; gecis = null; if (basRozetT === Infinity) basRozetT = -99;   // önceki ziyaretten kalan işler (ör. yarım kutlama) atılır
      var hedef = ilk ? ilkAlan() : 0;
      if (!ilk) { try { var sa = +DF.kayit.sonAlan; if (sa >= 1 && sa <= 5) hedef = sa; } catch (e) {} }
      if (hedef && hedef !== alan) { alan = hedef; sonAlanKaydet(alan); }
      if (!alan) alan = 1;
    }
    if (tazeKutla) { /* kutla() kendi cümlelerini söyler */ }
    else if (!soylendi) {
      soylendi = true;
      if (panoMahalleGerek()) soyle('baslik', function () { bekleyen.push({ z: T + 0.6, fn: function () { if (!konusuyor()) panoMahalleSoyle(); } }); });
      else soyle('baslik');
    } else if (panoMahalleGerek()) {
      bekleyen.push({ z: T + 1.2, fn: function () { if (!konusuyor() && !kutlaniyor) panoMahalleSoyle(); } });
    }

    try { if (g.ARAYUZ && ARAYUZ.mod && ARAYUZ.kur && ARAYUZ.mod() !== 'pano') ARAYUZ.kur('pano'); } catch (e) { hata('PANO.arayuz', e); }
    // yeni biten vakalara yıldız damgası animasyonu
    var b = kayit();
    if (gorulen === null) { gorulen = {}; for (var k in b) if (b[k]) gorulen[k] = true; }
    else {
      var gecik = 0.7;
      for (var n = 1; n <= 50; n++) if (bitti(n) && !gorulen[n]) {
        gorulen[n] = true;
        if (alanOf(n) !== alan) continue;
        damga[n] = T + gecik; gecik += 0.35;
        (function (no, z) { bekleyen.push({ z: z + 0.12, fn: function () { if (alanOf(no) !== alan) return; var p = kartYer(no); try { if (g.EFEKT && EFEKT.yildiz) EFEKT.yildiz(p.x + (KW / 2 - 26), p.y - KH / 2 + 32); if (g.SES && SES.efekt) SES.efekt('bul'); } catch (e) {} } }); })(n, damga[n]);
      }
    }
    bas = null; bosT = 0; sonGiris = T;
  }
  var bekleyen = [];

  P.guncelle = function (dt) {
    try {
      dt = Math.max(0, Math.min(0.1, +dt || 0));
      kendiSaat += dt;
      T = saat();
      if (T - sonCiz > 0.5 || sonCiz < 0) ilkGoster();
      sonCiz = T;
      for (var i = bekleyen.length - 1; i >= 0; i--) if (i < bekleyen.length && T >= bekleyen[i].z) { var f = bekleyen[i].fn; bekleyen.splice(i, 1); try { f(); } catch (e1) { hata('PANO.is', e1); } }
      if (gecis && gecisBitti()) gecis = null;
      // gösterilen mahallede sıradaki kartta yavaş pırıltı
      var s = alanSiradaki(alan);
      if (s && !bas && !gecis && g.EFEKT && EFEKT.parilti) { var p = kartYer(s); EFEKT.parilti(p.x + KW / 2 - 20, p.y - KH / 2 + 13, 0.6); }
      if (elBitis > 0 && T > elBitis) { elBitis = -1; try { g.ARAYUZ && ARAYUZ.el && ARAYUZ.el.gizle(); } catch (e) {} }
      // kimse dokunmazsa: 6 sn'de el sıradaki dosyayı (ya da o mahallenin rozetini) gösterir; sonra yalnız sessiz işaret
      var konus = konusuyor();
      if (!bas && !konus && !kutlaniyor) bosT += dt; else if (konus || bas) bosT = Math.min(bosT, 0);
      if (bosT > 6 && elBitis < 0 && siradaki()) {
        bosT = -6;
        sirayiGoster(3.2);
      }
      // ?oto=hepsi: sıradaki vakayı kendisi açar (gerekirse önce o mahalleye geçer; kutlama bitmeden açmaz)
      var gs = siradaki();
      if (g.DF && DF.bayrak && DF.bayrak.oto && DF.bayrak.otoHepsi && gs && !bas && !kutlaniyor && !gecis && T - sonGiris > 1.5) {
        if (alanOf(gs) !== alan) { alanaGec(alanOf(gs)); sonGiris = T - 0.9; }
        else bas = { no: gs, t0: T, gitti: false };
      }
      if (bas && T - bas.t0 > 0.15 && !bas.gitti) {
        bas.gitti = true;
        var no = bas.no;
        sonAlanKaydet(alanOf(no));
        try { if (g.SES && SES.sus) SES.sus(); } catch (e) {}
        try {
          if (g.OYUN && OYUN.baslat) OYUN.baslat(no);
          else if (g.DF && DF.ekran) DF.ekran('vaka');
        } catch (e) { hata('PANO.baslat', e); }
      }
    } catch (e) { hata('PANO.guncelle', e); }
  };

  function kartlariCiz(ctx, t) {
    var sAlan = alanSiradaki(alan), i, no, sx, ust = null;
    for (i = 0; i < 10; i++) {
      var a = alan, d, k;
      sx = 1;
      if (gecis) {
        d = T - gecis.t0 - i * ARALIK; k = d / CEVIR;
        if (k <= 0) { a = gecis.eski; }
        else if (k < 1) { if (k < 0.5) { a = gecis.eski; sx = Math.cos(k * PI); } else sx = -Math.cos(k * PI); sx = Math.max(0.02, sx); }
      }
      no = alanBilgi(a).ilk + i;
      if (a === alan && no === sAlan && sx > 0.999) { ust = no; continue; }   // açık vaka en üstte (ışığı komşularının altında kalmasın)
      kartCiz(ctx, no, t, sx);
    }
    if (ust) kartCiz(ctx, ust, t, 1);
  }

  P.ciz = function (ctx) {
    try {
      if (!ctx) return;
      T = saat();
      if (T - sonCiz > 0.5 || sonCiz < 0) { ilkGoster(); sonCiz = T; }
      var t = T;
      ctx.save();
      odaCiz(ctx, t);
      panoCerceve(ctx);
      kartlariCiz(ctx, t);
      bayraklar(ctx, t);
      baslikCiz(ctx, t);
      for (var a = 1; a <= 5; a++) if (a !== alan) rozetCiz(ctx, a, t);
      if (alan) rozetCiz(ctx, alan, t);
      basRozet(ctx, t);
      karakterler(ctx, t);
      ctx.restore();
    } catch (e) { hata('PANO.ciz', e); try { ctx.restore(); } catch (x) {} }
  };

  function kilitliMahalle(a) {
    sallanAlan[a] = T;
    try { if (g.SES && SES.efekt) SES.efekt('hayir'); } catch (e) {}
    sirayiGoster(3.6);
    // "O mahalle daha kapalı. Önce buradaki vakaları çözelim." — başka bir cümle sürerken söylenmez (kesmez, binmez)
    if (!konusuyor() && !kutlaniyor && T - sonMahKilit > 20) { sonMahKilit = T; soyle('mahalle_kilitli'); }
  }
  var sonMahKilit = -99;

  P.dokun = function (x, y) {
    try {
      if (bas && !bas.gitti) return true;
      bosT = 0;
      // mahalle rozetleri (dokunma kutusu 140×140)
      for (var a = 1; a <= 5; a++) {
        var q = alanYer(a);
        if (Math.abs(x - q.x) <= 70 && Math.abs(y - q.y) <= 70) {
          if (!alanAcik(a)) kilitliMahalle(a);
          else if (a === alan) { rozetZip[a] = T; try { if (g.SES && SES.efekt) SES.efekt('dokun'); } catch (e) {} }
          else alanaGec(a);
          return true;
        }
      }
      if (gecis) return true;                          // dosyalar çevrilirken kartlara dokunulmaz
      var ilk = alanBilgi(alan).ilk;
      for (var i = 0; i < 10; i++) {
        var n = ilk + i, p = kartYer(n);
        if (Math.abs(x - p.x) <= KW / 2 + 8 && y >= p.y - KH / 2 - 24 && y <= p.y + KH / 2 + 8) {
          if (acikMi(n)) {
            bas = { no: n, t0: T, gitti: false };
            try { if (g.SES && SES.efekt) SES.efekt('dokun'); } catch (e) {}
            try { if (g.EFEKT && EFEKT.yildiz) EFEKT.yildiz(p.x, p.y); } catch (e) {}
            try { g.ARAYUZ && ARAYUZ.el && ARAYUZ.el.gizle(); } catch (e) {}
          } else if (!alanAcik(alan)) {
            sallan[n] = T; kilitliMahalle(alan);
          } else {
            sallan[n] = T;
            try { if (g.SES && SES.efekt) SES.efekt('hayir'); } catch (e) {}
            sirayiGoster(3.6);
            // "O dosya daha kilitli. Önce parlayan dosyayı çözelim." — başka bir cümle sürerken söylenmez (kesmez, binmez)
            if (!konusuyor() && !kutlaniyor && T - sonKilit > 20 && alanSiradaki(alan)) { sonKilit = T; soyle('kilitli'); }
          }
          bosT = 0;
          return true;
        }
      }
      return false;
    } catch (e) { hata('PANO.dokun', e); return false; }
  };

  /* Mahalle kutlaması: damgalar basılır → bayrak dizisi iner, konfeti süzülür, dosyalar sırayla zıplar, Feza sevinir →
     ALANLAR[alan].bitti → (varsa) sıradaki rozetin kilidi açılır, giris cümlesi, pano yeni mahalleye çevrilir ve el ilk dosyayı
     gösterir. 5. mahallede (50 vaka): final_bitti ile Baş Dedektif rozeti iğnelenir, sonra pano_tekrar. */
  var kutlaT = -1, bayrakT = -1;
  P.kutla = function (aNo) {
    try {
      T = saat();
      var a = +aNo;
      if (!(a >= 1 && a <= 5)) {               // eski çağrı (argümansız): bitmiş en son mahalle
        a = 0;
        try { var sa = +DF.kayit.sonAlan; if (sa >= 1 && sa <= 5 && alanBitti(sa)) a = sa; } catch (e) {}
        if (!a) for (var x = 5; x >= 1; x--) if (alanBitti(x)) { a = x; break; }
        if (!a) a = 1;
      }
      kutlaT = T; soylendi = true; kutlaniyor = true; gecis = null;
      if (alan !== a) { alan = a; sonAlanKaydet(a); }
      var bilgiA = alanBilgi(a), sonrakiA = a < 5 ? a + 1 : 0;
      if (sonrakiA && !alanAcikGercek(sonrakiA)) sonrakiA = 0;
      // yeni mahallenin kilidi kutlamanın ortasında açılır
      acilis = sonrakiA && !hepsiAcik() ? { alan: sonrakiA, t: Infinity } : null;
      if (a === 5) basRozetT = Infinity;
      var z0 = T + 1.65;                                              // son damganın üstüne
      bayrakT = z0 - 0.2;
      var noktalar = [[900, 250], [600, 320], [1200, 320], [900, 560]];
      noktalar.forEach(function (p, i) {
        bekleyen.push({ z: z0 + i * 0.55, fn: function () {
          try { if (g.EFEKT && EFEKT.konfeti) EFEKT.konfeti(p[0], p[1]); if (i < 3 && g.EFEKT && EFEKT.yildiz) EFEKT.yildiz(p[0], p[1] + 40); } catch (e) {}
        } });
      });
      bekleyen.push({ z: z0, fn: function () { try { if (g.SES && SES.efekt) SES.efekt('kutlama'); } catch (e) {} } });
      // bütün kartlar sırayla küçük bir sevinç zıplaması
      for (var n = bilgiA.ilk; n <= bilgiA.son; n++) zipla[n] = z0 + 0.25 + (n - bilgiA.ilk) * 0.11;
      bekleyen.push({ z: z0 + 0.6, fn: function () {
        if (a === 5) bekleyen.push({ z: T + 1.0, fn: function () {
          basRozetT = T;
          try { if (g.EFEKT && EFEKT.konfeti) EFEKT.konfeti(PB.x + PB.w + 14, PB.y - 66); if (g.SES && SES.efekt) SES.efekt('bul'); } catch (e) {}
        } });
        soyle(bilgiA.bitti || (a === 1 ? 'hepsi_bitti' : a === 5 ? 'final_bitti' : 'alan' + a + '_bitti'), function () {
          if (g.DF && DF.ekranAdi && DF.ekranAdi !== 'pano') { kutlaniyor = false; return; }
          if (!sonrakiA) {
            if (basRozetT === Infinity) basRozetT = T;
            bekleyen.push({ z: T + 1.2, fn: function () { kutlaniyor = false; soyle('pano_tekrar'); } });
            return;
          }
          // kilit açılır
          bekleyen.push({ z: T + 0.5, fn: function () {
            if (acilis) acilis.t = T; else acilis = { alan: sonrakiA, t: T };
            var q = alanYer(sonrakiA);
            try { if (g.EFEKT && EFEKT.yildiz) EFEKT.yildiz(q.x, q.y); if (g.SES && SES.efekt) SES.efekt('bul'); } catch (e) {}
          } });
          // giris cümlesi + pano yeni mahalleye çevrilir; bitince el ilk dosyayı gösterir
          bekleyen.push({ z: T + 1.5, fn: function () {
            alanaGec(sonrakiA);
            soyle(alanBilgi(sonrakiA).giris || ('alan' + sonrakiA + '_giris'), function () {
              kutlaniyor = false; bosT = 0;
              var s = alanSiradaki(sonrakiA) || alanBilgi(sonrakiA).ilk;
              elGoster(s, 3.5);
            });
          } });
        });
      } });
    } catch (e) { hata('PANO.kutla', e); kutlaniyor = false; }
  };
  /* Bayrak dizisi: gösterilen mahalle bitince panonun üst kenarında (kutlamada yukarıdan iner) */
  var BAYRAK_RENK = ['#E0493F', '#F4C430', '#3F7FD9', '#4FA65B', '#D9674A', '#F2B84B', '#7A4E7E', '#8DB38B'];
  function bayraklar(ctx, t) {
    if (!alan || !alanBitti(alan) || gecis) return;
    var k = bayrakT < 0 || T - kutlaT > 30 ? 1 : sinir((T - bayrakT) / 1.1, 0, 1);
    if (k <= 0) return;
    var x0 = PB.x, x1 = PB.x + PB.w, y0 = 178, sark = 22, n = 14, in_ = (1 - sek(k)) * 90;
    ctx.save(); ctx.translate(0, -in_); ctx.globalAlpha *= sinir(k * 3, 0, 1);
    ctx.strokeStyle = 'rgba(110,70,40,0.7)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo((x0 + x1) / 2, y0 + sark * 2, x1, y0); ctx.stroke();
    for (var i = 0; i < n; i++) {
      var u = (i + 0.5) / n, m = 1 - u;
      var px = m * m * x0 + 2 * m * u * (x0 + x1) / 2 + u * u * x1, py = m * m * y0 + 2 * m * u * (y0 + sark * 2) + u * u * y0;
      var sal = Math.sin(t * 1.6 + i * 0.9) * 0.08;
      ctx.save(); ctx.translate(px, py); ctx.rotate(sal + (u - 0.5) * 0.25);
      golge(ctx, 4, 30, 20, 16, 0.35);
      ctx.fillStyle = BAYRAK_RENK[i % BAYRAK_RENK.length];
      ctx.beginPath(); ctx.moveTo(-20, 0); ctx.lineTo(20, 0); ctx.quadraticCurveTo(4, 24, 0, 44); ctx.quadraticCurveTo(-4, 24, -20, 0); ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.beginPath(); ctx.moveTo(-17, 2); ctx.lineTo(-2, 2); ctx.lineTo(-4, 26); ctx.closePath(); ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }
  var zipla = {};

  P.bilgi = function () {
    var acik = [], biten = [], acikAlan = [];
    for (var n = 1; n <= 50; n++) { if (acikMi(n)) acik.push(n); if (bitti(n)) biten.push(n); }
    for (var a = 1; a <= 5; a++) if (alanAcik(a)) acikAlan.push(a);
    return { alan: alan || ilkAlan(), siradaki: siradaki(), acik: acik, bitenler: biten, acikAlanlar: acikAlan,
             gecis: !!gecis, kutlaniyor: kutlaniyor, basDedektif: biten.length >= 50 };
  };
  P.kartYer = kartYer;
  P.alanYer = alanYer;
  P.alan = function () { return alan; };
  P.alanaGec = function (a) { if (alanAcik(a)) alanaGec(a); };
})(window);
