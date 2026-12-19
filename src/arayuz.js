/* ARAYUZ — üst katman (SPEC.md › ARAYUZ)
   ARAYUZ.ciz(ctx,t), ARAYUZ.dokun(x,y) → bool, ARAYUZ.kur('pano'|'vaka')
   ARAYUZ.defter.ekle(ipucu) / .temizle() / .yer(i) → {x,y}   (dedektif defteri, üst orta)
   ARAYUZ.buyutec.ac(ipucu, {x,y}, bitince) / .kapat() / .acik
   ARAYUZ.el.goster(x,y) / .gizle()            ARAYUZ.balon(x,y,cizFn,sn) → {kapat()}
   ARAYUZ.ok.goster(fn) / .gizle()             Ev → OYUN.cik(), ampul → OYUN.tekrarla()
   Not: buyutec.kapat() kartı deftere kendisi ekler; aynı ipucu ardından defter.ekle ile yine gelirse ikinci kez eklenmez.
   PLAN50 §7.10 ekleri:
   ARAYUZ.ust() → üst çubuğun bugünkü düzene göre y kayması (ustY − 24; 0 = bugünkü). ustY = DF.ustKenar()+12 (−118…60),
     ayrıca ebeveyn şartı (§5.10): düğmeler ekranın üstünden max(güvenli alan + 20, 44) px'lik dokunulmaz şeridin altında kalır.
   ARAYUZ.defter: 1–4 yuva (bölümün ipuçları − 'duzelt' ile yerine geçenler); IPUCU.genis(ip) → 1,5 yuva; resim IPUCU.kart.
     .degistir(i, ip) → i. kart çevrilip yeni ipucu olur (0,6 sn, SES 'kart'). 'duzelt' ipucu büyüteçten gelirse aynısı kendiliğinden olur.
     .buyut() / .kucult() / .buyuk → kartlar ekranın ortasında büyük; karta dokunuş → OYUN.ipucuTekrar(i).
   ARAYUZ.bolum(n, toplam) → defterin yanında pati noktaları (toplam < 2 ise gizli; kur() temizler).
   Büyüteç resmi IPUCU.buyutec (çizdiyse true), yoksa SAHNE.ipucuCiz. Bütün örtüler görünen alanın tamamını kaplar. */
(function (g) {
  'use strict';
  var A = g.ARAYUZ = g.ARAYUZ || {};
  var W = 1600, H = 1000, PI = Math.PI, TAU = PI * 2;
  var RENK = { kirmizi: '#E0493F', mavi: '#3F7FD9', sari: '#F4C430', yesil: '#4FA65B' };
  var T = 0;                 // son bilinen saat (sn)
  var mod = null;            // 'pano' | 'vaka'

  function hata(k, e) { try { if (g.DF && DF.hata) DF.hata(k, e); } catch (x) {} }
  function sinir(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerp(a, b, k) { return a + (b - a) * k; }
  function yum(k) { k = sinir(k, 0, 1); return k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; }
  function cikis(k) { k = sinir(k, 0, 1); return 1 - Math.pow(1 - k, 3); }
  function sek(k) { k = sinir(k, 0, 1); var c = 1.55, c3 = c + 1, m = k - 1; return 1 + c3 * m * m * m + c * m * m; }
  function efekt(ad) { try { if (g.SES && SES.efekt) SES.efekt(ad); } catch (e) {} }
  function yap(tur, x, y, o) { try { if (g.EFEKT && EFEKT.yap) EFEKT.yap(tur, x, y, o); } catch (e) {} }
  function rr(ctx, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + r, y); ctx.lineTo(x + w - r, y); ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r); ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h); ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r); ctx.quadraticCurveTo(x, y, x + r, y); ctx.closePath();
  }
  A.rr = rr;
  function sprite(boy, fn) {
    try { var c = document.createElement('canvas'); c.width = c.height = boy; fn(c.getContext('2d'), boy); return c; } catch (e) { return null; }
  }
  var ISIK = sprite(128, function (x, b) {
    var gr = x.createRadialGradient(b / 2, b / 2, 0, b / 2, b / 2, b / 2);
    gr.addColorStop(0, 'rgba(255,232,160,0.9)'); gr.addColorStop(0.45, 'rgba(242,184,75,0.35)'); gr.addColorStop(1, 'rgba(242,184,75,0)');
    x.fillStyle = gr; x.fillRect(0, 0, b, b);
  });
  var GOLGE = sprite(128, function (x, b) {
    var gr = x.createRadialGradient(b / 2, b / 2, 0, b / 2, b / 2, b / 2);
    gr.addColorStop(0, 'rgba(40,24,10,0.5)'); gr.addColorStop(0.55, 'rgba(40,24,10,0.22)'); gr.addColorStop(1, 'rgba(40,24,10,0)');
    x.fillStyle = gr; x.fillRect(0, 0, b, b);
  });
  function isik(ctx, x, y, r, a) { if (ISIK && a > 0) { ctx.save(); ctx.globalAlpha *= a; ctx.drawImage(ISIK, x - r, y - r, 2 * r, 2 * r); ctx.restore(); } }
  function golge(ctx, x, y, rx, ry, a) { if (GOLGE && a > 0) { ctx.save(); ctx.globalAlpha *= a; ctx.drawImage(GOLGE, x - rx, y - ry, 2 * rx, 2 * ry); ctx.restore(); } }

  /* ---------- Özellik resmi (defter kartı) ---------- */
  function renkAl(d) { try { if (g.KARAKTER && KARAKTER.RENK && KARAKTER.RENK[d]) return KARAKTER.RENK[d]; } catch (e) {} return RENK[d] || '#B9875A'; }
  function koyu(hex, k) {
    var n = parseInt(hex.slice(1), 16), r = (n >> 16) & 255, gg = (n >> 8) & 255, b = n & 255;
    return 'rgb(' + ((r * k) | 0) + ',' + ((gg * k) | 0) + ',' + ((b * k) | 0) + ')';
  }
  function yedekOzellik(ctx, oz, d, x, y, r) {
    ctx.save(); ctx.translate(x, y);
    var c = renkAl(d), gr;
    if (oz === 'sapka') {
      if (d === 'var') c = '#9C6B4A';
      golge(ctx, 0, r * 0.62, r * 0.85, r * 0.16, 0.8);
      ctx.fillStyle = koyu(c, 0.78); ctx.beginPath(); ctx.ellipse(0, r * 0.42, r * 0.92, r * 0.22, 0, 0, TAU); ctx.fill();
      gr = ctx.createLinearGradient(-r * 0.6, -r * 0.5, r * 0.6, r * 0.4);
      gr.addColorStop(0, koyu(c, 1)); gr.addColorStop(1, koyu(c, 0.8));
      ctx.fillStyle = gr; ctx.beginPath(); ctx.moveTo(-r * 0.58, r * 0.42); ctx.bezierCurveTo(-r * 0.62, -r * 0.62, r * 0.62, -r * 0.62, r * 0.58, r * 0.42); ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(255,251,242,0.85)'; ctx.fillRect(-r * 0.58, r * 0.16, r * 1.16, r * 0.16);
      ctx.fillStyle = 'rgba(255,255,255,0.3)'; ctx.beginPath(); ctx.ellipse(-r * 0.25, -r * 0.18, r * 0.12, r * 0.22, -0.4, 0, TAU); ctx.fill();
    } else if (oz === 'atki') {
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.strokeStyle = koyu(c, 0.8); ctx.lineWidth = r * 0.42;
      ctx.beginPath(); ctx.moveTo(-r * 0.75, -r * 0.25); ctx.bezierCurveTo(-r * 0.25, r * 0.15, r * 0.25, -r * 0.55, r * 0.72, -r * 0.2); ctx.stroke();
      ctx.strokeStyle = c; ctx.lineWidth = r * 0.34; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(r * 0.3, -r * 0.2); ctx.quadraticCurveTo(r * 0.38, r * 0.3, r * 0.2, r * 0.72); ctx.strokeStyle = koyu(c, 0.88); ctx.lineWidth = r * 0.3; ctx.stroke();
      ctx.strokeStyle = 'rgba(255,251,242,0.55)'; ctx.lineWidth = r * 0.06;
      for (var s = -2; s <= 2; s++) { ctx.beginPath(); ctx.moveTo(r * 0.12 + s * r * 0.07, r * 0.78); ctx.lineTo(r * 0.12 + s * r * 0.09, r * 0.95); ctx.stroke(); }
    } else if (oz === 'gozluk') {
      ctx.strokeStyle = '#4A3A35'; ctx.lineWidth = r * 0.12;
      ctx.fillStyle = 'rgba(190,225,240,0.55)';
      ctx.beginPath(); ctx.arc(-r * 0.42, 0, r * 0.33, 0, TAU); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(r * 0.42, 0, r * 0.33, 0, TAU); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-r * 0.1, -r * 0.04); ctx.quadraticCurveTo(0, -r * 0.14, r * 0.1, -r * 0.04); ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.7)';
      ctx.beginPath(); ctx.arc(-r * 0.52, -r * 0.1, r * 0.07, 0, TAU); ctx.arc(r * 0.32, -r * 0.1, r * 0.07, 0, TAU); ctx.fill();
    } else if (oz === 'boy') {
      var b = d === 'buyuk' ? 1 : 0.55;
      ctx.fillStyle = '#7A5238';
      ctx.beginPath(); ctx.ellipse(0, r * 0.15 * b, r * 0.36 * b, r * 0.5 * b, 0, 0, TAU); ctx.fill();
      for (var p = 0; p < 4; p++) { var a = -2.3 + p * 0.5; ctx.beginPath(); ctx.arc(Math.cos(a) * r * 0.62 * b, Math.sin(a) * r * 0.62 * b - r * 0.08 * b, r * 0.13 * b, 0, TAU); ctx.fill(); }
    } else {
      var yuz = { kedi: '#E9A25A', tavsan: '#EDE3D6', ordek: '#F6D36A', ayi: '#9A6A45', tilki: '#E08A45', kirpi: '#A8876A', fare: '#B9B3B0', kurbaga: '#8CC06A' }[d] || '#C9A27A';
      ctx.fillStyle = yuz;
      if (d === 'kedi' || d === 'tilki') { ctx.beginPath(); ctx.moveTo(-r * 0.6, -r * 0.1); ctx.lineTo(-r * 0.5, -r * 0.8); ctx.lineTo(-r * 0.1, -r * 0.45); ctx.moveTo(r * 0.6, -r * 0.1); ctx.lineTo(r * 0.5, -r * 0.8); ctx.lineTo(r * 0.1, -r * 0.45); ctx.fill(); }
      else if (d === 'tavsan') { ctx.beginPath(); ctx.ellipse(-r * 0.25, -r * 0.7, r * 0.14, r * 0.38, -0.15, 0, TAU); ctx.ellipse(r * 0.25, -r * 0.7, r * 0.14, r * 0.38, 0.15, 0, TAU); ctx.fill(); }
      else { ctx.beginPath(); ctx.arc(-r * 0.45, -r * 0.45, r * 0.2, 0, TAU); ctx.arc(r * 0.45, -r * 0.45, r * 0.2, 0, TAU); ctx.fill(); }
      ctx.beginPath(); ctx.arc(0, 0, r * 0.6, 0, TAU); ctx.fill();
      ctx.fillStyle = '#3A2A26'; ctx.beginPath(); ctx.arc(-r * 0.22, -r * 0.05, r * 0.07, 0, TAU); ctx.arc(r * 0.22, -r * 0.05, r * 0.07, 0, TAU); ctx.fill();
      ctx.beginPath(); ctx.arc(0, r * 0.15, r * 0.06, 0, TAU); ctx.fill();
    }
    ctx.restore();
  }
  function degilCiz(ctx, x, y, r) {
    ctx.save(); ctx.lineCap = 'round';
    ctx.strokeStyle = 'rgba(255,251,242,0.9)'; ctx.lineWidth = r * 0.26;
    ctx.beginPath(); ctx.moveTo(x - r * 0.78, y - r * 0.78); ctx.lineTo(x + r * 0.78, y + r * 0.78); ctx.stroke();
    ctx.strokeStyle = 'rgba(224,73,63,0.88)'; ctx.lineWidth = r * 0.16; ctx.stroke();
    ctx.restore();
  }
  function ozellikResmi(ctx, ip, x, y, r, t) {
    if (!ip) return;
    var ok = false;
    try { if (g.KARAKTER && KARAKTER.ozellikCiz) { ctx.save(); KARAKTER.ozellikCiz(ctx, ip.ozellik, ip.deger, x, y, r, t); ctx.restore(); ok = true; } }
    catch (e) { hata('ARAYUZ.ozellikCiz', e); try { ctx.restore(); } catch (x2) {} }
    if (!ok) yedekOzellik(ctx, ip.ozellik, ip.deger, x, y, r);
    if (ip.degil) degilCiz(ctx, x, y, r);
  }
  A.ozellikResmi = ozellikResmi;
  /* geniş kart mı (ve / ya da / ayni): IPUCU.genis, yoksa veriden */
  function genisMi(ip) {
    if (!ip) return false;
    try { if (g.IPUCU && typeof IPUCU.genis === 'function') return !!IPUCU.genis(ip); } catch (e) { hata('ARAYUZ.genis', e); }
    return ip.ozellik === 've' || ip.ozellik === 'ayni' || (Array.isArray(ip.deger) && !ip.kart);
  }
  A.genisMi = genisMi;
  function tuyCiz(ctx, x, y, r) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(-0.6);
    golge(ctx, r * 0.1, r * 0.5, r * 0.7, r * 0.18, 0.6);
    ctx.fillStyle = '#F3E9DA'; ctx.strokeStyle = 'rgba(150,120,90,0.6)'; ctx.lineWidth = r * 0.05;
    ctx.beginPath(); ctx.moveTo(0, -r * 0.85); ctx.bezierCurveTo(r * 0.42, -r * 0.4, r * 0.32, r * 0.3, 0, r * 0.62);
    ctx.bezierCurveTo(-r * 0.32, r * 0.3, -r * 0.42, -r * 0.4, 0, -r * 0.85); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#9C7A58'; ctx.lineWidth = r * 0.06; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0, -r * 0.7); ctx.lineTo(0, r * 0.9); ctx.stroke();
    ctx.restore();
  }
  function uykuluAy(ctx, x, y, r) {
    ctx.save(); ctx.fillStyle = '#F2D27A';
    ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.arc(x + r * 0.45, y - r * 0.25, r * 0.85, 0, TAU, true); ctx.fill('evenodd');
    ctx.restore();
  }
  /* IPUCU yokken kartın anlam resmi (yedek) */
  function yedekKart(ctx, ip, x, y, r, t) {
    if (ip.ozellik === 've' && Array.isArray(ip.ve) && ip.ve.length >= 2) {
      ozellikResmi(ctx, ip.ve[0], x - r * 0.82, y, r * 0.58, t);
      ozellikResmi(ctx, ip.ve[1], x + r * 0.82, y, r * 0.58, t);
      // ataş
      ctx.save(); ctx.strokeStyle = '#9AA3AE'; ctx.lineWidth = r * 0.07; ctx.lineCap = 'round';
      rr(ctx, x - r * 0.12, y - r * 0.42, r * 0.24, r * 0.84, r * 0.12); ctx.stroke(); ctx.restore();
    } else if (ip.ozellik === 'ayni' && Array.isArray(ip.deger)) {
      var c0 = '#A9A2A0';
      ozellikResmi(ctx, { ozellik: ip.deger[0], deger: 'var' }, x - r * 0.82, y, r * 0.58, t);
      ozellikResmi(ctx, { ozellik: ip.deger[1], deger: 'var' }, x + r * 0.82, y, r * 0.58, t);
      ctx.save(); ctx.fillStyle = '#F2B84B'; ctx.strokeStyle = c0; ctx.lineWidth = r * 0.05;
      ctx.beginPath(); ctx.moveTo(x - r * 0.4, y + r * 0.55); ctx.lineTo(x + r * 0.4, y + r * 0.55); ctx.stroke();
      ctx.beginPath(); ctx.arc(x, y + r * 0.55, r * 0.14, 0, TAU); ctx.fill(); ctx.restore();
    } else if (ip.kart === 'tuy') {
      tuyCiz(ctx, x, y, r);
    } else if (Array.isArray(ip.deger) && ip.deger.length >= 2) {
      ozellikResmi(ctx, { ozellik: ip.ozellik, deger: ip.deger[0], degil: ip.degil }, x - r * 0.82, y, r * 0.58, t);
      ozellikResmi(ctx, { ozellik: ip.ozellik, deger: ip.deger[1], degil: ip.degil }, x + r * 0.82, y, r * 0.58, t);
      ctx.save(); ctx.strokeStyle = 'rgba(150,100,55,0.7)'; ctx.lineWidth = r * 0.06; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      var a = r * 0.16;
      ctx.beginPath(); ctx.moveTo(x - a, y - a * 0.6); ctx.lineTo(x + a, y - a * 0.6); ctx.lineTo(x + a * 0.5, y - a * 1.1);
      ctx.moveTo(x + a, y + a * 0.6); ctx.lineTo(x - a, y + a * 0.6); ctx.lineTo(x - a * 0.5, y + a * 1.1); ctx.stroke(); ctx.restore();
    } else ozellikResmi(ctx, ip, x, y, r, t);
    if (ip.emin === false) uykuluAy(ctx, x + r * 0.95, y - r * 0.85, r * 0.2);
  }
  /* defter kartının resmi: IPUCU.kart (kart zemini olmadan, r'ye sığar), yoksa yedek */
  function kartResmi(ctx, ip, x, y, r, t) {
    if (!ip) return;
    if (g.IPUCU && typeof IPUCU.kart === 'function') {
      ctx.save();
      try { IPUCU.kart(ctx, ip, x, y, r, t); ctx.restore(); return; }
      catch (e) { hata('ARAYUZ.IPUCU.kart', e); try { ctx.restore(); } catch (x2) {} }
    }
    yedekKart(ctx, ip, x, y, r, t);
  }
  A.kartResmi = kartResmi;
  function ipucuResmi(ctx, ip, x, y, r, t) {
    var ok = false;
    if (g.IPUCU && typeof IPUCU.buyutec === 'function') {
      ctx.save();
      try { ok = IPUCU.buyutec(ctx, ip, x, y, r, t) === true; ctx.restore(); }
      catch (e) { ok = false; hata('ARAYUZ.IPUCU.buyutec', e); try { ctx.restore(); } catch (x2) {} }
    }
    if (!ok) {
      try { if (g.SAHNE && SAHNE.ipucuCiz) { ctx.save(); SAHNE.ipucuCiz(ctx, ip, x, y, r, t); ctx.restore(); ok = true; } }
      catch (e) { hata('ARAYUZ.ipucuCiz', e); try { ctx.restore(); } catch (x2) {} }
    }
    if (!ok) kartResmi(ctx, ip, x, y, r * 0.8, t);
  }

  /* ---------- Kart (defterdeki ve uçan) ---------- */
  /* Defter kartı: defter sayfasına bantla yapıştırılmış küçük fotoğraf kartı (108 birim; bant sayfanın içinde kalır). */
  var KART = 108, ARALIK = 128, KART_G = KART + ARALIK / 2;   // geniş kart 1,5 yuva: 172 birim
  /* genis: geniş kart · sx: yatay ölçek (kart çevirme; 0 = yan duruyor) */
  function kartCiz(ctx, ip, x, y, olcek, aci, t, vurgu, bantYok, genis, sx) {
    if (sx == null) sx = 1;
    ctx.save(); ctx.translate(x, y); ctx.rotate(aci); ctx.scale(olcek * Math.max(0.02, sx), olcek);
    var h = KART / 2, kw = genis ? KART_G : KART, hw = kw / 2;
    if (vurgu > 0) isik(ctx, 0, 0, hw * 1.55 + h * 0.2, vurgu * 0.85);
    golge(ctx, 3, 7, hw * 1.12, h * 1.08, 0.5);
    rr(ctx, -hw, -h + 3, kw, KART, 12); ctx.fillStyle = '#E2CFA8'; ctx.fill();          // kart kalınlığı
    rr(ctx, -hw, -h, kw, KART, 12);
    var gr = ctx.createLinearGradient(-hw, -h, hw, h); gr.addColorStop(0, '#FFFEF8'); gr.addColorStop(1, '#F6EAD2');
    ctx.fillStyle = gr; ctx.fill();
    // fotoğraf alanı (hafif sıcak zemin, polaroid gibi altta biraz daha pay)
    rr(ctx, -hw + 7, -h + 7, kw - 14, KART - 20, 8); ctx.fillStyle = 'rgba(242,184,75,0.13)'; ctx.fill();
    kartResmi(ctx, ip, 0, -5, genis ? 54 : 38, t);
    if (vurgu > 0) {
      rr(ctx, -hw - 2, -h - 2, kw + 4, KART + 4, 14);
      ctx.strokeStyle = 'rgba(242,184,75,' + (0.9 * vurgu).toFixed(3) + ')'; ctx.lineWidth = 3 + 2 * vurgu; ctx.stroke();
    }
    if (!bantYok) {
      // yarı saydam kağıt bant (iki ucu tırtıklı)
      ctx.save(); ctx.translate(-4, -h + 1); ctx.rotate(-0.07);
      ctx.beginPath(); ctx.moveTo(-24, -8);
      for (var b = 0; b <= 4; b++) ctx.lineTo(24 - (b % 2) * 2.5, -8 + b * 4);
      for (b = 0; b <= 4; b++) ctx.lineTo(-24 + (b % 2) * 2.5, 8 - b * 4);
      ctx.closePath();
      ctx.fillStyle = 'rgba(160,196,156,0.82)'; ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.3)'; ctx.fillRect(-22, -8, 44, 4);
      ctx.restore();
    }
    ctx.restore();
  }

  /* ---------- Üst çubuk konumu (PLAN50 §5.3, §5.10) ---------- */
  var USTY = 24;
  // ekranın en üstündeki dokunulmaz şeridin alt sınırı (sahne birimi): max(güvenli alan üst + 20, 44) px
  function yasakUst() {
    try {
      if (g.DF && typeof DF.dokunUst === 'function') { var du = +DF.dokunUst(); if (isFinite(du)) return du; }
      var o = g.DF && DF.olcek; if (!o || !(o.s > 0)) return -1e9;
      var ustPx = 0, gr = DF.gorus;
      if (gr && isFinite(gr.ust)) ustPx = gr.ust * o.s;
      else if (DF.bayrak && isFinite(+DF.bayrak.ust)) ustPx = +DF.bayrak.ust;
      return (-(o.oy || 0) + Math.max(ustPx + 20, 44)) / o.s;
    } catch (e) { return -1e9; }
  }
  function ustHesap() {
    var u = 24;
    try {
      if (g.DF && typeof DF.ustKenar === 'function') { var k = +DF.ustKenar(); if (isFinite(k)) u = sinir(k + 12, -118, 60); }
      var y = yasakUst();
      if (u < y + 4) u = Math.min(y + 4, 140);
    } catch (e) { hata('ARAYUZ.ust', e); }
    USTY = Math.round(u);
    EV.y = USTY; AMPUL.y = USTY;
    return USTY;
  }
  A.ust = function () { return ustHesap() - 24; };

  /* ---------- Defter ---------- */
  var kartlar = [], vakaNo = null, bolumNo = 1, bilgiT = -9, vurguT = -9, asamaSon = null, sonKart = -1;
  var plan = null;            // { liste: bölümün ipuçları, n: yuva sayısı, slot: {ipucuSirasi → yuva}, genis: [bool] }
  var genGor = [];            // yuvaların görünen genişliği (1 … 1.5), yumuşak geçiş
  var EGIM = [-0.05, 0.035, -0.025, 0.045, -0.04];
  var CEVIR = 0.6;
  function planKur(liste) {
    if (!liste || !liste.length) { plan = null; return; }
    var slot = {}, gen = [], n = 0, i;
    for (i = 0; i < liste.length; i++) {
      var ip = liste[i];
      if (ip && typeof ip.duzelt === 'number' && ip.duzelt >= 0 && ip.duzelt < i) {
        var s = slot[ip.duzelt]; slot[i] = s;
        if (s != null && genisMi(ip)) gen[s] = true;
      } else { slot[i] = n; gen[n] = gen[n] || genisMi(ip); n++; }
    }
    plan = { liste: liste, n: Math.max(1, Math.min(4, n)), slot: slot, genis: gen };
  }
  function slotSayisi() { return Math.max(1, plan ? plan.n : 3, kartlar.length); }
  function slotGenisHedef(i) {
    var k = kartlar[i], gen = !!(plan && plan.genis[i]);
    if (k && !gen) gen = genisMi(k.cevirT != null && T - k.cevirT < CEVIR / 2 && k.eski ? k.eski : k.ip);
    return gen ? 1.5 : 1;
  }
  var genSonT = -1;
  function genTazele() {
    var n = slotSayisi(), dt = genSonT < 0 ? 1 : sinir(T - genSonT, 0, 0.1); genSonT = T;
    genGor.length = n;
    for (var i = 0; i < n; i++) {
      var h = slotGenisHedef(i);
      if (!(genGor[i] > 0)) genGor[i] = h;
      else genGor[i] += (h - genGor[i]) * sinir(dt * 9, 0, 1);
    }
  }
  function defterKutu() {
    var n = slotSayisi(), top = 0;
    for (var i = 0; i < n; i++) top += genGor[i] > 0 ? genGor[i] : slotGenisHedef(i);
    var w = top * ARALIK + 72;
    return { x: 800 - w / 2, y: USTY - 2, w: w, h: 142, n: n };
  }
  // yuva merkezi (birinci yuva bugünkü gibi k.x + 116)
  function yuvaYer(i) {
    var k = defterKutu(), sol = k.x + 52;
    for (var j = 0; j < i; j++) sol += (genGor[j] > 0 ? genGor[j] : slotGenisHedef(j)) * ARALIK;
    var gw = (genGor[i] > 0 ? genGor[i] : slotGenisHedef(i)) * ARALIK;
    return { x: sol + gw / 2, y: k.y + 74 };
  }
  // 'duzelt' ipucu hangi kartın yerine geçer (yoksa −1)
  function degisYuva(ip) {
    if (!ip || typeof ip.duzelt !== 'number') return -1;
    var i;
    if (plan) {
      var eski = plan.liste[ip.duzelt];
      for (i = 0; i < kartlar.length; i++) if (kartlar[i].ip === eski) return i;
      var s = plan.slot[ip.duzelt];
      if (s != null && s < kartlar.length) return s;
      return -1;
    }
    return ip.duzelt >= 0 && ip.duzelt < kartlar.length ? ip.duzelt : -1;
  }
  function kartVar(ip) { for (var i = 0; i < kartlar.length; i++) if (kartlar[i].ip === ip) return true; return false; }
  function cevir(i, ip, sesli) {
    var k = kartlar[i]; if (!k || !ip) return;
    if (k.ip === ip) return;
    k.eski = k.ip; k.ip = ip; k.cevirT = T; k.t0 = T; k.indi = true; sonKart = i;
    if (sesli !== false) efekt('kart');
  }
  function defterEkle(ip, indi) {
    if (!ip) return;
    if (kartVar(ip)) return;                                                  // kapat() zaten ekledi
    var d = degisYuva(ip);
    if (d >= 0) { cevir(d, ip, true); return; }
    kartlar.push({ ip: ip, t0: T, indi: !!indi });
    sonKart = kartlar.length - 1;
    if (!indi) efekt('pop');
  }
  var defter = A.defter = {
    ekle: function (ip) { try { defterEkle(ip, false); } catch (e) { hata('ARAYUZ.defter.ekle', e); } },
    temizle: function () { kartlar.length = 0; vurguT = -9; sonKart = -1; BY.acik = false; BY.kapanT = -9; defter.buyuk = false; },
    /* yanlış dokunuşta: "şuna bak" — en yeni kart bir an büyür ve ışıldar */
    vurgula: function () { vurguT = T; },
    /* i'nin gösterdiği kart çevrilir ve yeni ipucu olur. OYUN i olarak yerine geçilen ipucunun sırasını (ip.duzelt) verir;
       defterdeki kart o ipucuyla eşleştirilir (eşleşmezse i kart sırası sayılır). Kart zaten yeniyse (büyüteçten
       uçarken çevrildiyse) bir şey olmaz. */
    degistir: function (i, ip) {
      try {
        if (!ip || kartVar(ip)) return;
        i = i | 0;
        var d = -1, j;
        if (plan && plan.liste[i]) for (j = 0; j < kartlar.length; j++) if (kartlar[j].ip === plan.liste[i]) { d = j; break; }
        if (d < 0 && plan && plan.slot[i] != null && plan.slot[i] < kartlar.length) d = plan.slot[i];
        if (d < 0 && i >= 0 && i < kartlar.length) d = i;
        if (d < 0) { defterEkle(ip, false); return; }
        cevir(d, ip, true);
      } catch (e) { hata('ARAYUZ.defter.degistir', e); }
    },
    yer: function (i) {
      if (!genGor.length) genTazele();
      i = i == null ? kartlar.length : i;
      return yuvaYer(i);
    },
    sayi: function () { return kartlar.length; },
    buyuk: false,
    buyut: function () { return buyukAc(); },
    kucult: function () { buyukKapat(); }
  };
  function vakaBilgisiTazele() {
    if (T - bilgiT < 0.3 && bilgiT <= T) return;
    bilgiT = T;
    try {
      if (!(g.OYUN && OYUN.bilgi)) return;
      var b = OYUN.bilgi(); if (!b) return;
      asamaSon = b.asama;
      var bn = b.bolum === 2 ? 2 : 1;
      if (b.vaka !== vakaNo || bn !== bolumNo) {
        if (vakaNo !== null) { kartlar.length = 0; sonKart = -1; }
        vakaNo = b.vaka; bolumNo = bn;
      }
      if (b.bolumSayisi >= 2) { BOLUM.oto = { n: bn, toplam: b.bolumSayisi }; } else BOLUM.oto = null;
      var v = g.VAKALAR && VAKALAR.bul ? VAKALAR.bul(b.vaka) : null, p = v;
      if (v && typeof VAKALAR.bolum === 'function') { try { p = VAKALAR.bolum(v, bn) || v; } catch (e) { p = v; hata('ARAYUZ.VAKALAR.bolum', e); } }
      else if (v && bn === 2 && v.bolum2) p = v.bolum2;
      planKur(p && p.ipuclari);
    } catch (e) { hata('ARAYUZ.bilgi', e); }
  }
  /* ---------- Bölüm noktaları (iki bölümlü vaka) ---------- */
  var BOLUM = { n: 0, toplam: 0, t0: -9, oto: null };
  A.bolum = function (n, toplam) {
    try {
      n = n | 0; toplam = toplam | 0;
      if (n !== BOLUM.n) BOLUM.t0 = T;
      BOLUM.n = n; BOLUM.toplam = toplam;
    } catch (e) { hata('ARAYUZ.bolum', e); }
  };
  function patiCiz(ctx, x, y, r, dolu, a) {
    ctx.save(); ctx.globalAlpha *= a;
    if (dolu) isik(ctx, x, y, r * 2.4, 0.55);
    ctx.fillStyle = dolu ? '#F2B84B' : 'rgba(255,248,232,0.55)';
    ctx.strokeStyle = dolu ? 'rgba(150,96,30,0.7)' : 'rgba(120,80,40,0.45)'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.ellipse(x, y + r * 0.25, r * 0.62, r * 0.5, 0, 0, TAU); ctx.fill(); ctx.stroke();
    var P = [[-0.62, -0.38], [-0.22, -0.72], [0.22, -0.72], [0.62, -0.38]];
    for (var i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(x + P[i][0] * r, y + P[i][1] * r, r * 0.22, 0, TAU); ctx.fill(); ctx.stroke(); }
    ctx.restore();
  }
  function bolumCiz(ctx) {
    var n = BOLUM.n, top = BOLUM.toplam;
    if (!(top >= 2) && BOLUM.oto) { n = BOLUM.oto.n; top = BOLUM.oto.toplam; }
    if (!(top >= 2)) return;
    var k = defterKutu(), x = k.x + k.w + 44;
    for (var i = 0; i < top && i < 4; i++) {
      var y = k.y + 38 + i * (k.h - 60) / Math.max(1, top - 1);
      var su = T - BOLUM.t0, s = (i + 1 === n && su >= 0 && su < 0.6) ? lerp(0.4, 1, sek(su / 0.6)) : 1;
      ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
      patiCiz(ctx, 0, 0, 22, i + 1 <= n, 1);
      ctx.restore();
    }
  }
  function defterCiz(ctx, t) {
    genTazele();
    var k = defterKutu(), x = k.x, y = k.y, w = k.w, h = k.h;
    var bs = basma(DEF), dy = 5 * bs;
    if (dy) { ctx.save(); ctx.translate(800, y + h / 2 + dy); ctx.scale(1 - 0.02 * bs, 1 - 0.02 * bs); ctx.translate(-800, -(y + h / 2)); }
    golge(ctx, 800, y + h + 4, w * 0.56, 22, 0.7);
    // kalınlık ve kapak (kraft)
    rr(ctx, x, y + 7, w, h, 22); ctx.fillStyle = '#8E5F33'; ctx.fill();
    rr(ctx, x, y, w, h, 22);
    var gr = ctx.createLinearGradient(0, y, 0, y + h); gr.addColorStop(0, '#D7A56A'); gr.addColorStop(1, '#BC8650');
    ctx.fillStyle = gr; ctx.fill();
    // kraft dokusu: sabit tohumlu ince lifler
    ctx.save(); rr(ctx, x, y, w, h, 22); ctx.clip();
    ctx.strokeStyle = 'rgba(120,78,38,0.10)'; ctx.lineWidth = 2;
    for (var f = 0; f < 26; f++) { var fx = x + ((f * 97) % w), fy = y + ((f * 53) % h); ctx.beginPath(); ctx.moveTo(fx, fy); ctx.lineTo(fx + 18, fy + 3); ctx.stroke(); }
    ctx.restore();
    // sayfa
    var px = x + 44, py = y + 9, pw = w - 58, ph = h - 18;
    rr(ctx, px + 3, py + 4, pw, ph, 14); ctx.fillStyle = 'rgba(110,70,30,0.25)'; ctx.fill();
    rr(ctx, px, py, pw, ph, 14);
    gr = ctx.createLinearGradient(0, py, 0, py + ph); gr.addColorStop(0, '#FFF8E8'); gr.addColorStop(1, '#F6E8CC');
    ctx.fillStyle = gr; ctx.fill();
    ctx.save(); rr(ctx, px, py, pw, ph, 14); ctx.clip();
    ctx.strokeStyle = 'rgba(122,78,126,0.10)'; ctx.lineWidth = 2;
    for (var l = 1; l < 5; l++) { ctx.beginPath(); ctx.moveTo(px, py + l * ph / 5); ctx.lineTo(px + pw, py + l * ph / 5); ctx.stroke(); }
    ctx.strokeStyle = 'rgba(217,103,74,0.18)'; ctx.beginPath(); ctx.moveTo(px + 16, py); ctx.lineTo(px + 16, py + ph); ctx.stroke();
    ctx.restore();
    // spiral
    for (var s = 0; s < 6; s++) {
      var sy = y + 20 + s * ((h - 34) / 5);
      ctx.fillStyle = 'rgba(70,45,25,0.45)'; ctx.beginPath(); ctx.arc(px + 4, sy, 4.5, 0, TAU); ctx.fill();
      ctx.lineWidth = 6; ctx.lineCap = 'round';
      ctx.strokeStyle = '#6F6470'; ctx.beginPath(); ctx.moveTo(x + 14, sy + 3); ctx.quadraticCurveTo(x + 26, sy - 11, px + 4, sy); ctx.stroke();
      ctx.lineWidth = 2.5; ctx.strokeStyle = '#C9C1CC'; ctx.beginPath(); ctx.moveTo(x + 17, sy - 1); ctx.quadraticCurveTo(x + 26, sy - 9, px, sy - 3); ctx.stroke();
    }
    // lastik bant
    var bx = x + w - 13;
    ctx.fillStyle = '#6F9A6D'; ctx.fillRect(bx - 5, y - 1, 10, h + 9);
    ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.fillRect(bx - 5, y - 1, 3, h + 9);
    // yuvalar
    var n = k.n, yeni = sonKart >= 0 && sonKart < kartlar.length ? sonKart : kartlar.length - 1;
    var by = BY.acik || T - BY.kapanT < BY_KAPAN;          // büyük görünüm açıkken kartlar defterde değil, ortada
    for (var i = 0; i < n; i++) {
      var c = yuvaYer(i);
      if (i >= kartlar.length) { bosYuva(ctx, c.x, c.y, i === kartlar.length && !(B.durum === 'ucuyor'), genGor[i] > 1.01 ? genGor[i] : 1); continue; }
      if (by) { bosYuva(ctx, c.x, c.y, false, genGor[i] > 1.01 ? genGor[i] : 1); continue; }
      var kt = kartlar[i], yas = T - kt.t0, ol = 1, egimEk = 0, sx = 1, gIp = kt.ip;
      if (kt.cevirT != null) {
        var cu = (T - kt.cevirT) / CEVIR;
        if (cu < 1) {
          sx = Math.abs(Math.cos(PI * cu)); ol *= 1 + 0.12 * Math.sin(PI * cu); egimEk = 0.06 * Math.sin(PI * cu);
          if (cu < 0.5 && kt.eski) gIp = kt.eski;
          if (cu >= 0.5 && !kt.piril) { kt.piril = true; yap('pirilti', c.x, c.y, { adet: 5, yay: 110 }); }
        } else { kt.cevirT = null; kt.eski = null; kt.piril = false; }
      } else if (kt.indi) {                       // büyüteçten uçup kondu: küçük, sönümlü bir yaylanma
        if (yas < 0.9) { ol = 1 + 0.075 * Math.sin(yas * TAU * 1.7) * Math.exp(-yas * 5.5); egimEk = 0.05 * Math.sin(yas * TAU * 1.3) * Math.exp(-yas * 5); }
      } else if (yas < 0.5) { ol = lerp(0.3, 1, sek(yas / 0.5)); egimEk = (1 - yas / 0.5) * 0.12; }
      var v = 0;
      if (i === yeni) {
        // en yeni kart "şimdi buna bakıyoruz": belirgin ama yumuşak, yavaş nefes alan bal rengi ışık
        var nf = 0.5 + 0.5 * Math.sin(yas * TAU / 2.4 - PI / 2);
        // öğretici vakada kart ara/elede sürekli nefes alır; sonra yalnız yeni geldiğinde kısa bir süre (kendiliğinden yardım yok)
        if (ogreticiMi()) { if (asamaSon === 'ele' || asamaSon === 'ara' || yas < 6) v = (0.38 + 0.5 * nf) * sinir((yas - 0.25) / 0.5, 0, 1); }
        else if (yas < 4) v = (0.38 + 0.5 * nf) * sinir((yas - 0.25) / 0.5, 0, 1) * sinir((4 - yas) / 1.2, 0, 1);
        if (v > 0) ol *= 1 + 0.025 * nf;
        var vy = T - vurguT;
        if (vy >= 0 && vy < 2.2) {
          var vk = Math.sin(PI * Math.min(1, vy / 2.2));
          v = Math.max(v, vk); ol *= 1 + 0.07 * vk;
        }
      }
      kartCiz(ctx, gIp, c.x, c.y, ol, EGIM[i % EGIM.length] + egimEk, t, v, false, genisMi(gIp), sx);
    }
    if (dy) ctx.restore();
    bolumCiz(ctx);
  }
  function ogreticiMi() {
    try { var v = g.VAKALAR && VAKALAR.bul && vakaNo ? VAKALAR.bul(vakaNo) : null; if (v && 'ogretici' in v) return !!v.ogretici; } catch (e) {}
    return vakaNo === 1;
  }
  /* Boş yuva: "buraya bir ipucu gelecek" — fotoğraf köşelikleri + soluk büyüteç; sıradaki yuva yavaşça nefes alır. */
  function bosYuva(ctx, x, y, sirada, gen) {
    var h = KART / 2 - 2, hw = h + (KART_G - KART) / 2 * sinir(((gen || 1) - 1) * 2, 0, 1), nf = sirada ? 0.5 + 0.5 * Math.sin(T * TAU / 2.6) : 0;
    ctx.save();
    rr(ctx, x - hw, y - h, hw * 2, h * 2, 12);
    ctx.fillStyle = 'rgba(190,140,80,' + (0.08 + 0.05 * nf).toFixed(3) + ')'; ctx.fill();
    ctx.setLineDash([10, 8]); ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(176,124,69,' + (0.32 + 0.2 * nf).toFixed(3) + ')'; ctx.stroke();
    ctx.setLineDash([]);
    // dört köşelik
    ctx.fillStyle = 'rgba(150,100,55,' + (0.35 + 0.15 * nf).toFixed(3) + ')';
    for (var k = 0; k < 4; k++) {
      var sx = k % 2 ? 1 : -1, sy = k < 2 ? -1 : 1, cx = x + sx * (hw - 2), cy = y + sy * (h - 2);
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx - sx * 22, cy); ctx.lineTo(cx, cy - sy * 22); ctx.closePath(); ctx.fill();
    }
    // soluk büyüteç
    ctx.globalAlpha = 0.2 + 0.1 * nf; ctx.lineCap = 'round';
    ctx.strokeStyle = '#8E5F33'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(x - 5, y - 6, 17, 0, TAU); ctx.stroke();
    ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(x + 8, y + 7); ctx.lineTo(x + 22, y + 21); ctx.stroke();
    ctx.restore();
  }

  /* ---------- Düğmeler ---------- */
  var EV = { x: 28, y: 24, w: 132, h: 132, bas: -9 }, AMPUL = { x: 1440, y: 24, w: 132, h: 132, bas: -9 }, DEF = { bas: -9 };
  // basma: hızlı in (0.08 sn), kısa dur, küçük bir esneyerek kalkış (0.08–0.4 sn)
  function basma(d) {
    var u = T - d.bas; if (u < 0 || u > 0.42) return 0;
    if (u < 0.08) return yum(u / 0.08);
    if (u < 0.14) return 1;
    var k = (u - 0.14) / 0.28; return (1 - cikis(k)) - 0.18 * Math.sin(PI * k) * (1 - k);
  }
  function basHalka(ctx, cx, cy, r, d) {
    var u = (T - d.bas) / 0.55; if (u < 0 || u > 1) return;
    ctx.save(); ctx.globalAlpha = 0.5 * (1 - u) * (1 - u); ctx.strokeStyle = '#FFFBF2'; ctx.lineWidth = 6 * (1 - u) + 2;
    ctx.beginPath(); ctx.arc(cx, cy, r * (0.9 + 0.35 * cikis(u)), 0, TAU); ctx.stroke(); ctx.restore();
  }
  function oyuncakDugme(ctx, d, govde, koyuR, ikon, t, nabiz) {
    var p = basma(d), dy = 10 * p, s = 1 - 0.04 * p + 0.045 * (nabiz || 0);
    var x = d.x, y = d.y, w = d.w, h = d.h - 10;
    if (nabiz > 0) isik(ctx, x + w / 2, y + h / 2, w * 1.05, 0.65 * nabiz);
    golge(ctx, x + w / 2, y + h + 12, w * 0.6 * (1 - 0.1 * p), 16, 0.75 - 0.25 * p);
    rr(ctx, x, y + 10, w, h, 34); ctx.fillStyle = koyuR; ctx.fill();
    basHalka(ctx, x + w / 2, y + h / 2 + 5, w * 0.62, d);
    ctx.save(); ctx.translate(x + w / 2, y + h / 2 + dy); ctx.scale(s, s);
    rr(ctx, -w / 2, -h / 2, w, h, 34);
    var gr = ctx.createLinearGradient(0, -h / 2, 0, h / 2); gr.addColorStop(0, govde[0]); gr.addColorStop(1, govde[1]);
    ctx.fillStyle = gr; ctx.fill();
    // üst parlaklık
    rr(ctx, -w / 2 + 12, -h / 2 + 8, w - 24, h * 0.36, 22); ctx.fillStyle = 'rgba(255,255,255,0.20)'; ctx.fill();
    // iç alt gölge
    ctx.save(); rr(ctx, -w / 2, -h / 2, w, h, 34); ctx.clip();
    ctx.fillStyle = 'rgba(0,0,0,0.08)'; ctx.beginPath(); ctx.ellipse(0, h / 2 + 10, w * 0.6, 26, 0, 0, TAU); ctx.fill();
    ctx.restore();
    ikon(ctx, t);
    ctx.restore();
  }
  function evIkon(ctx) {
    ctx.save(); ctx.translate(0, 4);
    ctx.fillStyle = 'rgba(40,60,40,0.25)'; ctx.beginPath(); ctx.moveTo(-34, -2 + 4); ctx.lineTo(0, -34 + 4); ctx.lineTo(34, -2 + 4); ctx.lineTo(34, 34); ctx.lineTo(-34, 34); ctx.fill();
    ctx.fillStyle = '#FFF6E2'; rr(ctx, -27, -8, 54, 40, 8); ctx.fill();
    ctx.fillStyle = '#D9674A'; ctx.beginPath(); ctx.moveTo(-40, -2); ctx.quadraticCurveTo(-42, -6, -36, -10); ctx.lineTo(-4, -36); ctx.quadraticCurveTo(0, -39, 4, -36); ctx.lineTo(36, -10); ctx.quadraticCurveTo(42, -6, 40, -2); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.beginPath(); ctx.moveTo(-30, -9); ctx.lineTo(-2, -31); ctx.lineTo(0, -27); ctx.lineTo(-26, -6); ctx.fill();
    ctx.fillStyle = '#B46A44'; rr(ctx, -9, 8, 18, 24, 7); ctx.fill();
    ctx.fillStyle = '#F2B84B'; ctx.beginPath(); ctx.arc(5, 21, 2.2, 0, TAU); ctx.fill();
    ctx.restore();
  }
  function ampulIkon(ctx, t) {
    var nf = 0.5 + 0.5 * Math.sin(t * TAU / 3);
    isik(ctx, 0, -8, 62, 0.55 + 0.25 * nf);
    ctx.fillStyle = '#FFE7A3';
    ctx.beginPath(); ctx.arc(0, -10, 27, PI * 0.78, PI * 2.22); ctx.lineTo(11, 18); ctx.lineTo(-11, 18); ctx.closePath(); ctx.fill();
    var gr = ctx.createRadialGradient(-8, -20, 2, 0, -8, 30); gr.addColorStop(0, '#FFFBEA'); gr.addColorStop(1, 'rgba(242,184,75,0.6)');
    ctx.fillStyle = gr; ctx.fill();
    ctx.strokeStyle = 'rgba(201,138,30,0.7)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-5, 16); ctx.lineTo(-5, 2); ctx.moveTo(5, 16); ctx.lineTo(5, 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-6, 2);
    for (var c = 0; c <= 12; c++) ctx.lineTo(-6 + c, -2 - Math.abs(Math.sin(c * PI / 4)) * 5);
    ctx.stroke();
    ctx.fillStyle = '#C9C1CC'; rr(ctx, -13, 18, 26, 9, 4); ctx.fill(); rr(ctx, -11, 28, 22, 8, 4); ctx.fill();
    ctx.fillStyle = '#9A8FA0'; rr(ctx, -6, 36, 12, 5, 3); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.8)'; ctx.beginPath(); ctx.ellipse(-12, -20, 4, 8, 0.5, 0, TAU); ctx.fill();
    // kullanılan yardım basamakları: düğmenin altında üç küçük nokta (yalnız basıldıysa görünür)
    if (ampulBasamak > 0) {
      for (var d = 0; d < 3; d++) {
        var dx = (d - 1) * 15, dy = 50, yan = d < ampulBasamak;
        if (yan) isik(ctx, dx, dy, 13, 0.7);
        ctx.fillStyle = yan ? '#FFE7A3' : 'rgba(255,251,242,0.22)';
        ctx.beginPath(); ctx.arc(dx, dy, yan ? 4.6 : 3.6, 0, TAU); ctx.fill();
      }
    }
  }
  var ampulBasamak = 0;

  /* ---------- Büyüteç ---------- */
  var B = { durum: 'kapali', ip: null, nx: 800, ny: 500, t0: 0, bitince: null, vardi: false };
  var MERKEZ = { x: 800, y: 440 }, RB = 218;
  var SAP = 0.5;               // sap açısı: yatığa yakın, sıradaki yüzleri örtmesin
  var buyutec = A.buyutec = {
    acik: false,
    ac: function (ip, nokta, bitince) {
      try {
        B.durum = 'aciliyor'; B.ip = ip; B.nx = nokta && isFinite(nokta.x) ? nokta.x : 800; B.ny = nokta && isFinite(nokta.y) ? nokta.y : 500;
        B.t0 = T; B.bitince = bitince || null; B.vardi = false; buyutec.acik = true;
      } catch (e) { hata('ARAYUZ.buyutec.ac', e); }
    },
    kapat: function () {
      try {
        if (B.durum === 'kapali' || B.durum === 'kapaniyor' || B.durum === 'ucuyor') return;
        B.durum = 'kapaniyor'; B.t0 = T; B.hedef = null;
      } catch (e) { hata('ARAYUZ.buyutec.kapat', e); }
    },
    sifirla: function () { B.durum = 'kapali'; B.ip = null; B.bitince = null; B.yuva = null; buyutec.acik = false; BB = null; },
    /* Boş nokta: küçük büyüteç noktanın üstünde "pop" yapar, içinde yalnız oranın yüzeyi (sahnenin o parçası, büyütülmüş)
       sağa sola bakar; bir yaprak süzülüp düşer; büyüteç küçülüp kaybolur → bitince. Sahne kararmaz, dokunuş tüketilmez. */
    bos: function (nokta, bitince) {
      try {
        BB = { x: nokta && isFinite(nokta.x) ? nokta.x : 800, y: nokta && isFinite(nokta.y) ? nokta.y : 500,
               t0: T, bitince: bitince || null, foto: null, al: true, bitti: false };
        efekt('pop');
      } catch (e) { hata('ARAYUZ.buyutec.bos', e); }
    }
  };
  /* ---------- Boş nokta büyüteci ---------- */
  var BB = null, BOS_SURE = 0.65, BOS_R = 82, BOS_ALAN = 52;
  // sahnenin o anki görüntüsünden noktanın çevresini bir kez alır (ARAYUZ çizmeden önce; büyüteç içinde büyütülmüş yüzey)
  function bosFoto() {
    BB.al = false;
    try {
      var c = g.DF && DF.tuval, o = g.DF && DF.olcek; if (!c || !o) return;
      var px = o.s * o.dpr, sx = (o.ox + (BB.x - BOS_ALAN) * o.s) * o.dpr, sy = (o.oy + (BB.y - BOS_ALAN) * o.s) * o.dpr, sw = 2 * BOS_ALAN * px;
      var f = document.createElement('canvas'); f.width = f.height = Math.max(8, Math.round(sw));
      f.getContext('2d').drawImage(c, sx, sy, sw, sw, 0, 0, f.width, f.height);
      BB.foto = f;
    } catch (e) { BB.foto = null; }
  }
  function yaprakCiz(ctx, x, y, aci, a) {
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.rotate(aci);
    golge(ctx, 3, 5, 15, 9, 0.35);
    ctx.beginPath(); ctx.moveTo(-16, 0); ctx.quadraticCurveTo(0, -12, 16, 0); ctx.quadraticCurveTo(0, 12, -16, 0); ctx.closePath();
    var gr = ctx.createLinearGradient(0, -10, 0, 10); gr.addColorStop(0, '#E7B04E'); gr.addColorStop(1, '#C9773A');
    ctx.fillStyle = gr; ctx.fill();
    ctx.strokeStyle = 'rgba(140,74,30,0.55)'; ctx.lineWidth = 1.6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-14, 0); ctx.lineTo(13, 0); ctx.moveTo(-3, 0); ctx.lineTo(3, -5); ctx.moveTo(4, 0); ctx.lineTo(9, -4); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-16, 0); ctx.lineTo(-22, 2); ctx.stroke();
    ctx.restore();
  }
  function bosCiz(ctx) {
    var u = (T - BB.t0) * 2 / BOS_SURE;
    var gir = sek(sinir(u / 0.38, 0, 1)), cik = yum(sinir((u - 1.55) / 0.4, 0, 1));
    var r = lerp(26, BOS_R, gir) * (1 - 0.55 * cik), a = 1 - cik;
    var cx = BB.x + 6 * Math.sin(sinir((u - 0.35) / 1.2, 0, 1) * TAU) * (1 - cik), cy = BB.y - lerp(0, 34, yum(sinir(u / 0.4, 0, 1)));
    if (a > 0.01) {
      ctx.save(); ctx.globalAlpha *= a;
      var bak = sinir((u - 0.35) / 1.2, 0, 1);          // içerideki yüzey yavaşça sağa-sola kayar: "bakıyoruz…"
      var foto = BB.foto, x0 = BB.x, y0 = BB.y;
      mercekCiz(ctx, { cx: cx, cy: cy, r: r, halka: 1, resim: 0, kart: 0, aci: SAP + 0.35 - 0.25 * gir,
        icCiz: function (c, mx, my, ri) {
          if (foto) {
            var z = ri * 2 / (BOS_ALAN * 2) * 1.12, ox = 14 * Math.sin(bak * TAU);
            c.save(); c.translate(mx + ox, my); c.scale(z, z);
            c.drawImage(foto, -BOS_ALAN, -BOS_ALAN, BOS_ALAN * 2, BOS_ALAN * 2);
            c.restore();
            c.fillStyle = 'rgba(255,246,226,0.16)'; c.fillRect(mx - ri, my - ri, ri * 2, ri * 2);
          }
        } });
      ctx.restore();
    }
    // yaprak: merceğin üstünden süzülür, sallanarak noktanın yanına düşer
    var yu = sinir((u - 0.45) / 1.5, 0, 1);
    if (yu > 0 && yu < 1) {
      var ya = sinir(yu / 0.15, 0, 1) * (1 - sinir((yu - 0.8) / 0.2, 0, 1));
      ctx.save(); ctx.translate(BB.x + 70 + 34 * Math.sin(yu * TAU * 1.2), BB.y - 70 + 150 * yum(yu)); ctx.scale(1.7, 1.7);
      yaprakCiz(ctx, 0, 0, 0.55 * Math.sin(yu * TAU * 1.2 + 0.6), ya);
      ctx.restore();
    }
    if (u >= 2 && !BB.bitti) {
      BB.bitti = true;
      var fn = BB.bitince; BB = null;
      if (fn) { try { fn(); } catch (e) { hata('ARAYUZ.buyutec.bos.bitince', e); } }
    }
  }
  var ACILIS = 0.31, KUCUL = 0.14, UCUS = 0.33;
  function buyutecDurum() {
    var u = T - B.t0, o = { cx: 800, cy: 440, r: RB, halka: 1, resim: 1, kart: 0, karart: 0.34, aci: SAP };
    if (B.durum === 'aciliyor') {
      var k = u / ACILIS, kp = yum(sinir(k / 0.85, 0, 1));
      o.cx = lerp(B.nx, MERKEZ.x, kp); o.cy = lerp(B.ny, MERKEZ.y, kp);
      o.r = lerp(42, RB, sek(k)); o.resim = sinir((k - 0.3) / 0.45, 0, 1); o.karart = 0.34 * yum(k);
      o.aci = SAP + (1 - cikis(k)) * 0.55;
      if (k >= 1) { B.durum = 'acik'; B.t0 += ACILIS; }
    } else if (B.durum === 'acik') {
      o.r = RB * (1 + 0.008 * Math.sin(u * TAU / 2.8)); o.cy = MERKEZ.y + 3 * Math.sin(u * TAU / 3.4);
      o.aci = SAP + 0.03 * Math.sin(u * TAU / 4.1);
    } else if (B.durum === 'kapaniyor') {
      var q = sinir(u / KUCUL, 0, 1), qy = yum(q);
      o.r = lerp(RB, 100, qy); o.halka = 1 - cikis(q); o.resim = 1 - q; o.kart = qy; o.karart = lerp(0.34, 0.14, q);
      o.aci = SAP - 0.3 * q;
      if (q >= 1) { B.durum = 'ucuyor'; B.t0 += KUCUL; ucusBasla(); }
    } else if (B.durum === 'ucuyor') {
      o.halka = 0; o.resim = 0; o.kart = 1; o.karart = 0.14 * (1 - sinir(u / UCUS, 0, 1));
    }
    return o;
  }
  // büyüteç açıkken: hafif sıcak karartma + merceğin çevresinde açılan yumuşak "spot" (kenarlar biraz daha koyu)
  var VINYET = sprite(256, function (x, b) {
    var gr = x.createRadialGradient(b / 2, b / 2, 0, b / 2, b / 2, b / 2);
    gr.addColorStop(0, 'rgba(255,236,190,0.55)'); gr.addColorStop(0.1, 'rgba(255,236,190,0.18)'); gr.addColorStop(0.16, 'rgba(62,38,26,0)');
    gr.addColorStop(0.5, 'rgba(62,38,26,0.5)'); gr.addColorStop(1, 'rgba(62,38,26,0.9)');
    x.fillStyle = gr; x.fillRect(0, 0, b, b);
  });
  function karartCiz(ctx, a, cx, cy) {
    if (a <= 0.003) return;
    ctx.save();
    ctx.fillStyle = 'rgba(62,38,26,' + (a * 0.7).toFixed(3) + ')';
    ortuDoldur(ctx);
    if (VINYET) { var R = 1500; ctx.globalAlpha = Math.min(1, a * 1.3); ctx.drawImage(VINYET, cx - R, cy - R, 2 * R, 2 * R); }
    ctx.restore();
  }
  // tam ekran örtü: görünen alanın tamamı (en az −400…2400; dik tutuşta daha fazlası)
  function ortuDoldur(ctx) {
    var x0 = -400, y0 = -400, x1 = 2400, y1 = 2400;
    try {
      var o = g.DF && DF.olcek;
      if (o && o.s > 0) {
        x0 = Math.min(x0, -o.ox / o.s - 20); y0 = Math.min(y0, -o.oy / o.s - 20);
        x1 = Math.max(x1, (o.w - o.ox) / o.s + 20); y1 = Math.max(y1, (o.h - o.oy) / o.s + 20);
      }
    } catch (e) {}
    ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
  }
  A.ortuDoldur = ortuDoldur;
  function sapCiz(ctx, r) {
    // yerel: +x boyunca sap
    var a0 = r * 0.96, kl = r * 0.24, sl = r * 0.78, kw = r * 0.27, sw = r * 0.25;
    var gr = ctx.createLinearGradient(0, -kw / 2, 0, kw / 2);
    gr.addColorStop(0, '#8A5E1C'); gr.addColorStop(0.3, '#F7D98A'); gr.addColorStop(0.55, '#D9A441'); gr.addColorStop(1, '#7A5418');
    var gw = ctx.createLinearGradient(0, -sw / 2, 0, sw / 2);
    gw.addColorStop(0, '#6A3520'); gw.addColorStop(0.22, '#C98552'); gw.addColorStop(0.45, '#A55E33'); gw.addColorStop(1, '#5A2C18');
    rr(ctx, a0 + kl - 6, -sw / 2, sl + 4, sw, sw / 2); ctx.fillStyle = gw; ctx.fill();
    // ahşap damarı: sapın boyunca ince, hafif dalgalı çizgiler
    ctx.save(); rr(ctx, a0 + kl - 6, -sw / 2, sl + 4, sw, sw / 2); ctx.clip();
    ctx.lineWidth = 1.6; ctx.lineCap = 'round';
    for (var d = 0; d < 3; d++) {
      var yy = -sw * 0.18 + d * sw * 0.2;
      ctx.strokeStyle = d === 0 ? 'rgba(255,214,170,0.22)' : 'rgba(70,32,14,0.22)';
      ctx.beginPath(); ctx.moveTo(a0 + kl, yy);
      ctx.bezierCurveTo(a0 + kl + sl * 0.3, yy - sw * 0.06, a0 + kl + sl * 0.55, yy + sw * 0.07, a0 + kl + sl, yy); ctx.stroke();
    }
    ctx.restore();
    ctx.strokeStyle = 'rgba(255,226,190,0.3)'; ctx.lineWidth = sw * 0.09; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(a0 + kl + 10, -sw * 0.26); ctx.lineTo(a0 + kl + sl - sw * 0.6, -sw * 0.27); ctx.stroke();
    // pirinç bilezik (iki halkalı)
    rr(ctx, a0, -kw / 2, kl, kw, kw * 0.25); ctx.fillStyle = gr; ctx.fill();
    ctx.fillStyle = 'rgba(120,80,24,0.45)'; ctx.fillRect(a0 + kl * 0.3, -kw / 2, 2.5, kw); ctx.fillRect(a0 + kl * 0.7, -kw / 2, 2.5, kw);
    ctx.fillStyle = 'rgba(255,246,206,0.6)'; ctx.fillRect(a0 + kl * 0.3 + 2.5, -kw / 2 + 2, 1.5, kw - 4); ctx.fillRect(a0 + kl * 0.7 + 2.5, -kw / 2 + 2, 1.5, kw - 4);
    ctx.fillStyle = '#C8902E'; ctx.beginPath(); ctx.arc(a0 + kl + sl - 4, 0, sw * 0.32, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(255,240,190,0.6)'; ctx.beginPath(); ctx.arc(a0 + kl + sl - 7, -sw * 0.1, sw * 0.1, 0, TAU); ctx.fill();
  }
  function mercekCiz(ctx, o, t) {
    var cx = o.cx, cy = o.cy, r = o.r, ri = r * 0.86;
    ctx.save();
    // yer gölgesi + sıcak ışık
    if (o.halka > 0) {
      isik(ctx, cx, cy, r * 1.9, 0.45 * o.halka);
      golge(ctx, cx + r * 0.12, cy + r * 0.2, r * 1.25, r * 1.2, 0.55 * o.halka);
    }
    // sap
    if (o.halka > 0) {
      ctx.save(); ctx.globalAlpha *= o.halka; ctx.translate(cx, cy); ctx.rotate(o.aci);
      ctx.save(); ctx.translate(8, 14); ctx.globalAlpha *= 0.25; ctx.fillStyle = '#2a1808'; rr(ctx, r * 0.96, -r * 0.13, r, r * 0.26, r * 0.13); ctx.fill(); ctx.restore();
      sapCiz(ctx, r);
      ctx.restore();
    }
    // cam içi
    ctx.save();
    if (o.kart > 0) rr(ctx, cx - ri, cy - ri, ri * 2, ri * 2, lerp(ri, 18, o.kart));
    else { ctx.beginPath(); ctx.arc(cx, cy, ri, 0, TAU); }
    ctx.clip();
    var gc = ctx.createRadialGradient(cx - ri * 0.2, cy - ri * 0.25, ri * 0.1, cx, cy, ri);
    gc.addColorStop(0, '#FFFDF6'); gc.addColorStop(0.7, '#FBF0DA'); gc.addColorStop(1, '#EED9B4');
    ctx.fillStyle = gc; ctx.fillRect(cx - ri, cy - ri, ri * 2, ri * 2);
    if (o.icCiz) { try { o.icCiz(ctx, cx, cy, ri, t); } catch (e) { hata('ARAYUZ.mercek.ic', e); } }
    else if (o.resim > 0 && B.ip) {
      ctx.save(); ctx.globalAlpha *= o.resim;
      var ps = 0.85 + 0.15 * o.resim;
      ctx.translate(cx, cy); ctx.scale(ps, ps); ctx.translate(-cx, -cy);
      ipucuResmi(ctx, B.ip, cx, cy, ri * 0.8, t);
      ctx.restore();
    }
    // kartın belirmesi (kapanırken)
    if (o.kart > 0 && B.ip) {
      ctx.save(); ctx.globalAlpha *= o.kart; ctx.fillStyle = '#FFFBF2'; ctx.fillRect(cx - ri, cy - ri, ri * 2, ri * 2);
      kartResmi(ctx, B.ip, cx, cy - 3, ri * (genisMi(B.ip) ? 0.62 : 0.71), t); ctx.restore();
    }
    // cam kalınlığı ve parlaklık
    var ge = ctx.createRadialGradient(cx, cy, ri * 0.72, cx, cy, ri);
    ge.addColorStop(0, 'rgba(120,80,30,0)'); ge.addColorStop(1, 'rgba(120,80,30,' + (0.22 * o.halka).toFixed(3) + ')');
    ctx.fillStyle = ge; ctx.fillRect(cx - ri, cy - ri, ri * 2, ri * 2);
    if (o.halka > 0) {
      ctx.globalAlpha = 0.42 * o.halka; ctx.strokeStyle = '#FFFFFF'; ctx.lineCap = 'round'; ctx.lineWidth = ri * 0.075;
      ctx.beginPath(); ctx.arc(cx, cy, ri * 0.8, PI * 1.08, PI * 1.42); ctx.stroke();
      ctx.lineWidth = ri * 0.05; ctx.beginPath(); ctx.arc(cx, cy, ri * 0.8, PI * 1.5, PI * 1.56); ctx.stroke();
      ctx.globalAlpha = 0.16 * o.halka; ctx.lineWidth = ri * 0.05; ctx.beginPath(); ctx.arc(cx, cy, ri * 0.82, PI * 0.15, PI * 0.38); ctx.stroke();
      // yavaş kayan cam yansıması
      var sw = ((T * 0.22) % 1.6) - 0.3;
      if (sw > 0 && sw < 1) {
        ctx.globalAlpha = 0.13 * o.halka * Math.sin(PI * sw);
        ctx.fillStyle = '#FFFFFF'; ctx.save(); ctx.translate(cx + lerp(-ri * 1.3, ri * 1.3, sw), cy); ctx.rotate(0.6);
        ctx.fillRect(-ri * 0.12, -ri * 1.5, ri * 0.24, ri * 3); ctx.restore();
      }
    }
    ctx.restore();
    // pirinç halka
    if (o.halka > 0) {
      ctx.save(); ctx.globalAlpha *= o.halka;
      ctx.beginPath(); ctx.arc(cx, cy, r, 0, TAU); ctx.arc(cx, cy, ri, 0, TAU, true);
      var gh = ctx.createLinearGradient(cx - r, cy - r, cx + r, cy + r);
      gh.addColorStop(0, '#FFF0B8'); gh.addColorStop(0.25, '#E9BE5C'); gh.addColorStop(0.55, '#C8902E'); gh.addColorStop(0.8, '#8A5E1C'); gh.addColorStop(1, '#A87526');
      ctx.fillStyle = gh; ctx.fill();
      // oluk (halkanın ortasında ince bir yiv) ve eğimli kenarlar
      var rm = (r + ri) / 2;
      ctx.lineWidth = r * 0.018; ctx.strokeStyle = 'rgba(122,82,24,0.45)';
      ctx.beginPath(); ctx.arc(cx, cy, rm + r * 0.012, 0, TAU); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,240,196,0.35)'; ctx.beginPath(); ctx.arc(cx, cy, rm - r * 0.012, 0, TAU); ctx.stroke();
      ctx.lineWidth = 2.5; ctx.strokeStyle = 'rgba(110,72,20,0.6)';
      ctx.beginPath(); ctx.arc(cx, cy, ri, 0, TAU); ctx.stroke();
      ctx.strokeStyle = 'rgba(110,72,20,0.55)'; ctx.beginPath(); ctx.arc(cx, cy, r - 1, 0, TAU); ctx.stroke();
      ctx.lineCap = 'round';
      ctx.strokeStyle = 'rgba(255,248,222,0.8)'; ctx.lineWidth = r * 0.03;
      ctx.beginPath(); ctx.arc(cx, cy, r - r * 0.035, PI * 1.02, PI * 1.48); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,240,200,0.35)'; ctx.lineWidth = r * 0.02;
      ctx.beginPath(); ctx.arc(cx, cy, ri + r * 0.025, PI * 0.1, PI * 0.42); ctx.stroke();
      // halkadaki küçük ışık noktası
      ctx.fillStyle = 'rgba(255,252,236,0.85)';
      ctx.beginPath(); ctx.arc(cx + Math.cos(PI * 1.28) * rm, cy + Math.sin(PI * 1.28) * rm, r * 0.028, 0, TAU); ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }
  // uçuş başlarken hedef yuva: 'duzelt' ipucuysa eski kartın yeri (eski kart uçuş boyunca yan döner, kart konunca yenisi açılır)
  function ucusBasla() {
    try {
      var d = kartVar(B.ip) ? -1 : degisYuva(B.ip);
      B.yuva = d >= 0 ? d : kartlar.length;
      B.hedef = defter.yer(B.yuva);
      if (d >= 0) { cevir(d, B.ip, false); kartlar[d].cevirT = T - 0.02; }
    } catch (e) { hata('ARAYUZ.ucus', e); B.hedef = defter.yer(kartlar.length); }
  }
  function ucanKart(ctx, t) {
    var u = sinir((T - B.t0) / UCUS, 0, 1), k = yum(u);
    var h = B.hedef || defter.yer(kartlar.length), sx = MERKEZ.x, sy = MERKEZ.y;
    if (B.yuva != null) h = defter.yer(B.yuva);           // üst çubuk kayarsa hedef de kayar
    // yumuşak bir yay: önce biraz yukarı-yana kalkar, sonra yuvasına süzülür
    var cx = (sx + h.x) / 2 + (h.x >= sx ? 260 : -260), cy = Math.min(sy, h.y) + 40;
    var m = 1 - k, x = m * m * sx + 2 * m * k * cx + k * k * h.x, y = m * m * sy + 2 * m * k * cy + k * k * h.y;
    var ol = lerp(1.62, 1, k) * (1 + 0.08 * Math.sin(PI * u));
    var i = B.yuva != null ? B.yuva : kartlar.length, yon = h.x >= sx ? 1 : -1, gen = genisMi(B.ip);
    // arkada iki-üç soluk iz (havuzsuz: aynı eğri üzerinde geriden)
    for (var z = 3; z >= 1; z--) {
      var kz = yum(sinir(u - z * 0.045, 0, 1)), mz = 1 - kz;
      var zx = mz * mz * sx + 2 * mz * kz * cx + kz * kz * h.x, zy = mz * mz * sy + 2 * mz * kz * cy + kz * kz * h.y;
      isik(ctx, zx, zy, 46 - z * 8, 0.22 * (1 - u) * (4 - z) / 3);
    }
    // 'duzelt' kartı: son bölümde yuvadaki çevrilen kartın içine erir
    var erit = B.yuva != null && B.yuva < kartlar.length && kartlar[B.yuva].ip === B.ip ? sinir((u - 0.8) / 0.2, 0, 1) : 0;
    ctx.save(); ctx.globalAlpha *= 1 - erit;
    kartCiz(ctx, B.ip, x, y, ol, lerp(-0.1 * yon, EGIM[i % EGIM.length], k) + 0.14 * yon * Math.sin(PI * u), t, 0.6 * (1 - k), false, gen);
    ctx.restore();
    if (u >= 1) {
      var ip = B.ip, fn = B.bitince;
      B.durum = 'kapali'; B.ip = null; B.bitince = null; B.yuva = null; buyutec.acik = false;
      defterEkle(ip, true);
      efekt('kart');
      yap('pirilti', h.x, h.y, { adet: 5, yay: 110 });
      if (fn) { try { fn(); } catch (e) { hata('ARAYUZ.buyutec.bitince', e); } }
    }
  }

  /* ---------- El ---------- */
  var EL = { acik: false, x: 0, y: 0, t0: -9, kapanT: -9 };
  A.el = {
    goster: function (x, y) {
      if (!EL.acik || Math.abs(EL.x - x) > 2 || Math.abs(EL.y - y) > 2) { EL.t0 = T; EL.aci = elAci(x, y); }
      EL.acik = true; EL.x = x; EL.y = y;
    },
    gizle: function () { if (EL.acik) { EL.acik = false; EL.kapanT = T; } },
    get acik() { return EL.acik; }
  };
  /* Yardım eli: temiz, sevimli beyaz çizgi-film eldiveni + bal rengi manşet.
     Yerel çizim: parmak ucu (0,0), +x bileğe doğru, başparmak -y tarafında. Işık her yönde DÜNYADA sol üstten gelir:
     her parçanın gradyanı, dünya ışık yönü yerel eksene geri çevrilerek kurulur. Dört yön için bir kez sprite'a çizilir. */
  var EL_RES = 2, EL_YAR = 190, elSprite = {};
  function elParca(ctx, yolFn, cx, cy, r, ca, sa, ters, renk) {
    // dünya (-0.42, -0.5)·r → yerel
    var wx = -0.42 * r, wy = -0.5 * r;
    var lx = ca * wx + sa * wy, ly = -sa * wx + ca * wy; if (ters) ly = -ly;
    var gr = ctx.createRadialGradient(cx + lx, cy + ly, r * 0.08, cx + lx * 0.3, cy + ly * 0.3, r * 1.35);
    gr.addColorStop(0, renk[0]); gr.addColorStop(0.5, renk[1]); gr.addColorStop(1, renk[2]);
    yolFn(ctx); ctx.fillStyle = gr; ctx.fill();
    ctx.lineWidth = 2.2; ctx.strokeStyle = renk[3]; ctx.stroke();
  }
  function eldivenCiz(ctx, aci, ters) {
    var ca = Math.cos(aci), sa = Math.sin(aci);
    var BEYAZ = ['#FFFFFF', '#FAF4EA', '#DFD0BA', 'rgba(170,140,106,0.55)'];
    var BAL = ['#FFE3A0', '#F2B84B', '#C98A2E', 'rgba(150,96,30,0.55)'];
    // avuç / yumruk
    elParca(ctx, function (c) { rr(c, 46, -26, 90, 86, 36); }, 92, 16, 48, ca, sa, ters, BEYAZ);
    // kıvrık üç parmak (işaret parmağının altında, öne doğru)
    for (var i = 2; i >= 0; i--) {
      (function (i) { elParca(ctx, function (c) { rr(c, 42 + i * 3, 4 + i * 17, 50, 22, 11); }, 67 + i * 3, 15 + i * 17, 26, ca, sa, ters, BEYAZ); })(i);
    }
    // işaret parmağı
    elParca(ctx, function (c) { rr(c, -2, -16, 86, 32, 16); }, 40, 0, 42, ca, sa, ters, BEYAZ);
    // başparmak: yumruğun üstünü sarar
    elParca(ctx, function (c) { c.beginPath(); c.ellipse(84, -24, 29, 14, -0.1, 0, TAU); }, 84, -24, 28, ca, sa, ters, BEYAZ);
    // eldiven sırtındaki iki dikiş çizgisi
    ctx.strokeStyle = 'rgba(176,146,110,0.45)'; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(104, 0); ctx.lineTo(124, -2); ctx.moveTo(106, 18); ctx.lineTo(125, 17); ctx.stroke();
    // manşet (bal rengi, kıvrık kenarlı)
    elParca(ctx, function (c) { rr(c, 128, -34, 36, 102, 16); }, 146, 17, 52, ca, sa, ters, BAL);
    elParca(ctx, function (c) { rr(c, 124, -36, 14, 106, 7); }, 131, 17, 50, ca, sa, ters, ['#FFF0C4', '#F7CB6A', '#D89A3A', 'rgba(150,96,30,0.5)']);
    ctx.strokeStyle = 'rgba(160,100,30,0.45)'; ctx.lineWidth = 2.2; ctx.setLineDash([5, 5]);
    ctx.beginPath(); ctx.moveTo(151, -26); ctx.lineTo(151, 60); ctx.stroke(); ctx.setLineDash([]);
  }
  function elResmi(aci) {
    var ters = Math.cos(aci) < 0, key = aci.toFixed(3);
    if (elSprite[key] !== undefined) return elSprite[key];
    elSprite[key] = sprite(EL_YAR * 2 * EL_RES, function (c) {
      c.scale(EL_RES, EL_RES); c.translate(EL_YAR, EL_YAR); c.rotate(aci);
      if (ters) c.scale(1, -1);                 // başparmak hep üstte kalsın (ayna) — ışık yukarıda dünya yönüne göre düzeltildi
      eldivenCiz(c, aci, ters);
    });
    return elSprite[key];
  }
  /* El hangi yönden gelsin: dört çaprazdan, karakterleri (ve gösterdiği kişiyi) en az örten. */
  function elAci(x, y) {
    var adaylar = [PI / 4, -PI / 4, PI * 3 / 4, -PI * 3 / 4];
    var engel = [];
    try {
      if (A.mod() === 'vaka' && g.OYUN && OYUN._hedefler) {
        var h = OYUN._hedefler();
        if (h) {
          (h.supheliler || []).forEach(function (s) { engel.push({ x: s.x, y0: s.ust, y1: s.y + (s.y - s.ust) }); });
          engel.push({ x: 150, y0: 560, y1: 860 });                       // Feza
          if (h.bilbo) engel.push({ x: h.bilbo.x + 40, y0: h.bilbo.y - 200, y1: h.bilbo.y });
        }
      }
    } catch (e) { hata('ARAYUZ.elAci', e); }
    var en = null, enP = 1e9;
    adaylar.forEach(function (a, i) {
      var p = i * 0.01;                                                  // eşitlikte sıradaki tercih
      for (var k = 1; k <= 4; k++) {                                     // elin parmaktan bileğe noktaları
        var px = x + Math.cos(a) * (40 + k * 45), py = y + Math.sin(a) * (40 + k * 45);
        if (px < 20 || px > W - 20 || py < USTY + 146 || py > H) p += 2;
        engel.forEach(function (o) {
          if (Math.abs(px - o.x) < 70 && py > o.y0 - 20 && py < o.y1) p += 1;
        });
      }
      if (p < enP) { enP = p; en = a; }
    });
    return en;
  }
  function elCiz(ctx) {
    var gor;
    if (EL.acik) gor = sinir((T - EL.t0) / 0.35, 0, 1); else gor = 1 - sinir((T - EL.kapanT) / 0.25, 0, 1);
    if (gor <= 0) return;
    var x = EL.x, y = EL.y;
    var aci = EL.aci;
    if (aci == null) {
      aci = PI / 4;                                     // bilek hedefin sağ altında
      if (x > 1300) aci = PI * 3 / 4;
      if (y > 790) aci = x > 1300 ? -PI * 3 / 4 : -PI / 4;
    }
    // net, iki vuruşlu dokunuş: hızlı in (0.11 sn), kısa dur, yumuşak kalk; her vuruşta yumuşak bir dalga halkası
    var u = (T - EL.t0) % 2.4, it = 0;
    var VUR = [0.42, 0.9];
    for (var d = 0; d < 2; d++) {
      var q = u - VUR[d];
      if (q >= 0 && q < 0.11) it = Math.max(it, yum(q / 0.11));
      else if (q >= 0.11 && q < 0.17) it = 1;
      else if (q >= 0.17 && q < 0.42) it = Math.max(it, 1 - yum((q - 0.17) / 0.25));
    }
    if (EL.acik) {
      for (d = 0; d < 2; d++) {
        var hq = (u - VUR[d] - 0.1) / 0.75;
        if (hq < 0 || hq > 1) continue;
        var e = cikis(hq);
        ctx.save();
        ctx.globalAlpha = 0.5 * (1 - hq) * gor; ctx.fillStyle = '#FFFBF2';
        ctx.beginPath(); ctx.arc(x, y, 16 + 22 * e, 0, TAU); ctx.globalAlpha *= 0.35; ctx.fill();
        ctx.globalAlpha = 0.6 * (1 - hq) * (1 - hq) * gor; ctx.strokeStyle = '#FFFBF2'; ctx.lineWidth = 7 * (1 - hq) + 2;
        ctx.beginPath(); ctx.arc(x, y, 24 + 54 * e, 0, TAU); ctx.stroke();
        ctx.globalAlpha = 0.35 * (1 - hq) * gor; ctx.strokeStyle = '#F2B84B'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(x, y, 30 + 54 * e, 0, TAU); ctx.stroke();
        ctx.restore();
      }
    }
    // parmak ucu hedefin merkezinden hep uzak kalır (merkez görünür): dururken 78, vuruşta 50
    var uzak = 78 - it * 28 + (1 - cikis(gor)) * 80;
    var tx = x + Math.cos(aci) * uzak, ty = y + Math.sin(aci) * uzak;
    var s = 1.18 - it * 0.05;
    var spr = elResmi(aci);
    ctx.save(); ctx.globalAlpha *= cikis(gor);
    // yer gölgesi: el yükseldikçe biraz açılır ve uzaklaşır
    var gx = tx + Math.cos(aci) * 92 * s + 14 + (1 - it) * 10, gy = ty + Math.sin(aci) * 92 * s + 22 + (1 - it) * 10;
    golge(ctx, gx, gy, 92 * s, 62 * s, 0.32 - it * 0.06);
    if (spr) { var R = EL_YAR * s; ctx.drawImage(spr, tx - R, ty - R, R * 2, R * 2); }
    ctx.restore();
  }

  /* ---------- Balonlar ---------- */
  var balonlar = [];
  A.balonlariKapat = function () { balonlar.length = 0; };
  A.balon = function (x, y, fn, sn) {
    var b = { x: x, y: y, fn: fn, t0: T, sn: sn > 0 ? sn : 3, bit: -1 };
    b.kapat = function () { if (b.bit < 0) b.bit = T; };
    balonlar.push(b);
    if (balonlar.length > 6) balonlar.shift();
    return b;
  };
  function bulutYol(ctx, R) {
    var n = 9; ctx.beginPath();
    for (var i = 0; i <= n; i++) {
      var a = i / n * TAU - PI / 2, a2 = (i + 0.5) / n * TAU - PI / 2;
      var px = Math.cos(a) * R * 1.12, py = Math.sin(a) * R * 0.92;
      if (!i) { ctx.moveTo(px, py); continue; }
      ctx.quadraticCurveTo(Math.cos(a2 - TAU / n) * R * 1.42, Math.sin(a2 - TAU / n) * R * 1.18, px, py);
    }
    ctx.closePath();
  }
  function balonCiz(ctx, b, t) {
    var u = T - b.t0, sonu = b.bit >= 0 ? b.bit : b.t0 + b.sn;
    var cik = sinir((T - sonu) / 0.3, 0, 1);
    if (cik >= 1) { b.olu = true; return; }
    var gir = sinir(u / 0.42, 0, 1);
    var s = lerp(0.2, 1, sek(gir)) * (1 - 0.3 * cik) * (1 + 0.012 * Math.sin(u * TAU / 2.4));
    var R = 92;
    ctx.save(); ctx.globalAlpha *= sinir(gir * 3, 0, 1) * (1 - cik);
    // kuyruk baloncukları (aşağı-sola)
    var kb = [[-0.38, 1.28, 0.2], [-0.6, 1.62, 0.13], [-0.78, 1.88, 0.08]];
    for (var i = 0; i < 3; i++) {
      var ki = sinir((u - 0.05 * i) / 0.3, 0, 1);
      var kx = b.x + kb[i][0] * R, ky = b.y + kb[i][1] * R, kr = kb[i][2] * R * sek(ki);
      golge(ctx, kx + 3, ky + 6, kr * 1.3, kr * 1.1, 0.5);
      ctx.fillStyle = '#FFFBF2'; ctx.beginPath(); ctx.arc(kx, ky, kr, 0, TAU); ctx.fill();
    }
    ctx.translate(b.x, b.y); ctx.scale(s, s);
    golge(ctx, 8, 16, R * 1.55, R * 1.3, 0.55);
    bulutYol(ctx, R);
    var gr = ctx.createLinearGradient(0, -R, 0, R * 1.1); gr.addColorStop(0, '#FFFFFF'); gr.addColorStop(1, '#F3E6CF');
    ctx.fillStyle = gr; ctx.fill();
    ctx.strokeStyle = 'rgba(214,190,150,0.55)'; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.7)'; ctx.beginPath(); ctx.ellipse(-R * 0.55, -R * 0.62, R * 0.2, R * 0.08, -0.35, 0, TAU); ctx.fill();
    if (b.fn) {
      try { ctx.save(); b.fn(ctx, 0, 0, R * 0.72, t); ctx.restore(); } catch (e) { hata('ARAYUZ.balon', e); try { ctx.restore(); } catch (x) {} }
    }
    ctx.restore();
  }

  /* ---------- Büyük ileri oku ---------- */
  var OK = { acik: false, fn: null, t0: -9, bas: -9, kapanT: -9, x: 1420, y: 480, r: 80 };   // ebeveyn: "çok büyük" → 112'den 80'e (dokunma çapı 160 birim, ≥120 kuralı korunur)
  A.ok = {
    goster: function (fn) { OK.acik = true; OK.fn = fn || null; OK.t0 = T; OK.bas = -9; yap('pirilti', OK.x, OK.y, { adet: 7, yay: 220 }); },
    gizle: function () { if (OK.acik) { OK.acik = false; OK.kapanT = T; } },
    get acik() { return OK.acik; },
    yer: function () { return { x: OK.x, y: OK.y }; }
  };
  function okCiz(ctx, t) {
    var gor = OK.acik ? sek(sinir((T - OK.t0) / 0.55, 0, 1)) : 1 - cikis(sinir((T - OK.kapanT) / 0.3, 0, 1));
    if (gor <= 0.001) return;
    var u = T - OK.t0, p = basma(OK), r = OK.r;
    var nf = Math.sin(u * TAU / 2.2);
    var s = gor * (1 + 0.035 * nf) * (1 - 0.07 * p);
    ctx.save(); ctx.translate(OK.x, OK.y);
    isik(ctx, 0, 0, r * 2.3, (0.45 + 0.15 * nf) * gor);
    // "bana dokun": her 2.2 sn'de kenarından yavaşça açılan yumuşak bir halka (basılmadıysa)
    if (OK.acik && T - OK.bas > 1) {
      var hk = ((u + 1.1) % 2.2) / 1.6;
      if (hk < 1) {
        ctx.save(); ctx.globalAlpha = 0.45 * (1 - hk) * (1 - hk) * gor; ctx.strokeStyle = '#FFF3DC'; ctx.lineWidth = 8 * (1 - hk) + 2;
        ctx.beginPath(); ctx.arc(0, 4, r * (1.04 + 0.42 * cikis(hk)), 0, TAU); ctx.stroke(); ctx.restore();
      }
    }
    basHalka(ctx, 0, 4, r * 1.05, OK);
    golge(ctx, 0, r * 0.98, r * 0.95 * (1 - 0.08 * p), r * 0.22, (0.8 - 0.25 * p) * gor);
    ctx.scale(s, s);
    ctx.fillStyle = '#B8741F'; ctx.beginPath(); ctx.arc(0, 12, r, 0, TAU); ctx.fill();
    ctx.translate(0, 11 * p);
    var gr = ctx.createRadialGradient(-r * 0.3, -r * 0.4, r * 0.1, 0, 0, r);
    gr.addColorStop(0, '#FFD98A'); gr.addColorStop(0.7, '#F2B84B'); gr.addColorStop(1, '#DE9A33');
    ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.22)'; ctx.beginPath(); ctx.ellipse(-r * 0.12, -r * 0.55, r * 0.6, r * 0.28, 0, 0, TAU); ctx.fill();
    // ok
    var it = (u % 2.2) / 2.2, dx = it < 0.25 ? Math.sin(PI * it / 0.25) * r * 0.1 : 0;
    ctx.translate(dx, 0);
    ctx.fillStyle = 'rgba(150,90,20,0.35)';
    okYol(ctx, r, 5); ctx.fill();
    ctx.fillStyle = '#FFFBF2'; okYol(ctx, r, 0); ctx.fill();
    ctx.restore();
  }
  function okYol(ctx, r, oy) {
    ctx.beginPath();
    ctx.moveTo(-r * 0.5, -r * 0.16 + oy); ctx.lineTo(r * 0.02, -r * 0.16 + oy); ctx.lineTo(r * 0.02, -r * 0.44 + oy);
    ctx.quadraticCurveTo(r * 0.05, -r * 0.5 + oy, r * 0.12, -r * 0.44 + oy);
    ctx.lineTo(r * 0.56, -r * 0.06 + oy); ctx.quadraticCurveTo(r * 0.62, oy, r * 0.56, r * 0.06 + oy);
    ctx.lineTo(r * 0.12, r * 0.44 + oy); ctx.quadraticCurveTo(r * 0.05, r * 0.5 + oy, r * 0.02, r * 0.44 + oy);
    ctx.lineTo(r * 0.02, r * 0.16 + oy); ctx.lineTo(-r * 0.5, r * 0.16 + oy);
    ctx.quadraticCurveTo(-r * 0.58, oy, -r * 0.5, -r * 0.16 + oy); ctx.closePath();
  }

  /* ---------- Büyük defter (PLAN50 §4.7) ----------
     Deftere dokununca kartlar ortada büyür (kart ≈ 260 birim), arkada açık bir defter sayfası ve görünen alanın tamamını
     örten yumuşak karartma. Karta dokunuş → OYUN.ipucuTekrar(i) + kart nabız atar. Başka yere dokunuş → kapanır. */
  var BY = { acik: false, t0: -9, kapanT: -9, bas: [] }, BY_AC = 0.42, BY_KAPAN = 0.28, BY_KART = 260, BY_ARA = 46, BY_Y = 500;
  function buyukSerbest() {
    try {
      if (A.mod() !== 'vaka' || !kartlar.length) return false;
      if (B.durum !== 'kapali' || BB) return false;
      if (!(g.OYUN && OYUN.bilgi)) return true;                    // oyun yoksa (deneme sayfası) serbest
      var b = OYUN.bilgi(); if (!b || (b.asama !== 'ara' && b.asama !== 'ele')) return false;
      if (OYUN._hedefler) { var h = OYUN._hedefler(); if (h && (h.inceleme || h.buyutec)) return false; }
      if (g.MERCEK && MERCEK.acik) return false;
      return true;
    } catch (e) { hata('ARAYUZ.buyukSerbest', e); return false; }
  }
  function buyukAc() {
    try {
      if (BY.acik) return true;
      if (!buyukSerbest()) return false;
      BY.acik = true; BY.t0 = T; BY.bas = []; defter.buyuk = true;
      efekt('kart');
      return true;
    } catch (e) { hata('ARAYUZ.defter.buyut', e); return false; }
  }
  function buyukKapat() {
    if (!BY.acik) return;
    BY.acik = false; BY.kapanT = T; defter.buyuk = false;
  }
  function buyukDuzen() {
    var n = kartlar.length, gw = [], top = 0, i;
    for (i = 0; i < n; i++) { gw[i] = genisMi(kartlar[i].ip) ? BY_KART * KART_G / KART : BY_KART; top += gw[i]; }
    top += BY_ARA * Math.max(0, n - 1);
    var olc = top > 1360 ? 1360 / top : 1, x = 800 - top * olc / 2, d = [];
    for (i = 0; i < n; i++) { d.push({ x: x + gw[i] * olc / 2, y: BY_Y, w: gw[i] * olc, h: BY_KART * olc, s: BY_KART * olc / KART }); x += (gw[i] + BY_ARA) * olc; }
    return { kartlar: d, w: top * olc, h: BY_KART * olc };
  }
  function buyukK() {
    if (BY.acik) return sinir((T - BY.t0) / BY_AC, 0, 1);
    return 1 - sinir((T - BY.kapanT) / BY_KAPAN, 0, 1);
  }
  function buyukCiz(ctx, t) {
    var ham = buyukK(); if (ham <= 0) return;
    // açıkken koşul bozulursa (aşama değişti, büyüteç açıldı …) kendiliğinden kapanır
    if (BY.acik && !buyukSerbest()) buyukKapat();
    var ka = yum(ham), kk = BY.acik ? sek(ham) : yum(ham);
    var D = buyukDuzen();
    ctx.save();
    ctx.fillStyle = 'rgba(52,34,24,' + (0.55 * ka).toFixed(3) + ')';
    ortuDoldur(ctx);
    // arkadaki açık defter sayfası
    var pw = D.w + 110, ph = D.h + 110, px = 800 - pw / 2, py = BY_Y - ph / 2;
    ctx.save(); ctx.globalAlpha *= ka;
    ctx.translate(800, BY_Y); var ps = lerp(0.6, 1, kk); ctx.scale(ps, ps); ctx.translate(-800, -BY_Y);
    golge(ctx, 800, py + ph + 10, pw * 0.55, 40, 0.8);
    rr(ctx, px - 16, py - 12, pw + 32, ph + 30, 30); ctx.fillStyle = '#8E5F33'; ctx.fill();
    rr(ctx, px - 16, py - 16, pw + 32, ph + 28, 30);
    var gr = ctx.createLinearGradient(0, py, 0, py + ph); gr.addColorStop(0, '#D7A56A'); gr.addColorStop(1, '#BC8650'); ctx.fillStyle = gr; ctx.fill();
    rr(ctx, px, py, pw, ph, 22);
    gr = ctx.createLinearGradient(0, py, 0, py + ph); gr.addColorStop(0, '#FFF8E8'); gr.addColorStop(1, '#F6E8CC'); ctx.fillStyle = gr; ctx.fill();
    ctx.save(); rr(ctx, px, py, pw, ph, 22); ctx.clip();
    ctx.strokeStyle = 'rgba(122,78,126,0.10)'; ctx.lineWidth = 3;
    for (var l = 1; l < 6; l++) { ctx.beginPath(); ctx.moveTo(px, py + l * ph / 6); ctx.lineTo(px + pw, py + l * ph / 6); ctx.stroke(); }
    ctx.restore();
    // üstte spiral halkalar
    for (var s = 0; s < 9; s++) {
      var sxp = px + 50 + s * (pw - 100) / 8;
      ctx.fillStyle = 'rgba(70,45,25,0.45)'; ctx.beginPath(); ctx.arc(sxp, py + 12, 6, 0, TAU); ctx.fill();
      ctx.lineWidth = 8; ctx.lineCap = 'round'; ctx.strokeStyle = '#6F6470';
      ctx.beginPath(); ctx.moveTo(sxp - 3, py + 12); ctx.quadraticCurveTo(sxp - 14, py - 14, sxp + 4, py - 26); ctx.stroke();
      ctx.lineWidth = 3; ctx.strokeStyle = '#C9C1CC';
      ctx.beginPath(); ctx.moveTo(sxp - 6, py + 6); ctx.quadraticCurveTo(sxp - 14, py - 12, sxp + 1, py - 23); ctx.stroke();
    }
    ctx.restore();
    // kartlar: defterdeki yerlerinden ortaya süzülür
    for (var i = 0; i < D.kartlar.length; i++) {
      var d = D.kartlar[i], c = yuvaYer(i), gk = kk;
      var x = lerp(c.x, d.x, gk), y = lerp(c.y, d.y, gk), ol = lerp(1, d.s, gk);
      var bu = BY.bas[i] != null ? (T - BY.bas[i]) : 9, nab = bu < 1.2 ? Math.sin(PI * sinir(bu / 1.2, 0, 1)) : 0;
      if (bu < 0.5) ol *= 1 + 0.07 * Math.sin(PI * bu / 0.5);
      var kt = kartlar[i];
      kartCiz(ctx, kt.ip, x, y, ol, lerp(EGIM[i % EGIM.length], EGIM[i % EGIM.length] * 0.4, gk), t, nab, false, genisMi(kt.ip));
    }
    ctx.restore();
  }
  function buyukDokun(x, y) {
    if (!BY.acik) return T - BY.kapanT < BY_KAPAN;          // kapanırken gelen dokunuşu yut
    if (T - BY.t0 < 0.15) return true;
    var D = buyukDuzen();
    for (var i = 0; i < D.kartlar.length; i++) {
      var d = D.kartlar[i], pay = 14;
      if (x >= d.x - d.w / 2 - pay && x <= d.x + d.w / 2 + pay && y >= d.y - d.h / 2 - pay && y <= d.y + d.h / 2 + pay) {
        BY.bas[i] = T; efekt('dokun');
        try { if (g.OYUN && typeof OYUN.ipucuTekrar === 'function') OYUN.ipucuTekrar(i); } catch (e) { hata('ARAYUZ.ipucuTekrar', e); }
        return true;
      }
    }
    buyukKapat();
    return true;
  }

  /* ---------- Bekleyen işler (basma animasyonu bitince) ---------- */
  var isler = [];
  function sonra(sn, fn) { isler.push({ z: T + sn, fn: fn }); }
  function islerCalis() {
    for (var i = isler.length - 1; i >= 0; i--) {
      if (T >= isler[i].z) { var fn = isler[i].fn; isler.splice(i, 1); try { fn(); } catch (e) { hata('ARAYUZ.is', e); } }
    }
  }

  /* ---------- Genel ---------- */
  var perdeIste = false, perdeT = -9, sonDokun = 0, ampulNabiz = 0;
  A.kur = function (m) {
    mod = m; perdeIste = true; sonDokun = T;
    EL.acik = false; EL.kapanT = -9;
    OK.acik = false; OK.kapanT = -9;
    balonlar.length = 0;
    buyutec.sifirla();
    BY.acik = false; BY.kapanT = -9; defter.buyuk = false;
    BOLUM.n = 0; BOLUM.toplam = 0; BOLUM.oto = null;
    if (m === 'pano') { kartlar.length = 0; vakaNo = null; plan = null; sonKart = -1; }
    else { bilgiT = -9; }
  };
  A.mod = function () { return mod || (g.DF && DF.ekranAdi) || null; };

  function saatAl(t) {
    if (typeof t === 'number' && isFinite(t)) return t;
    if (g.DF && typeof DF.zaman === 'number') return DF.zaman;
    return (g.performance ? performance.now() : Date.now()) / 1000;
  }

  A.ciz = function (ctx, t) {
    try {
      if (!ctx) return;
      var yeni = saatAl(t);
      if (yeni < T - 5) { EL.t0 = yeni; OK.t0 = yeni; }   // saat sıfırlandıysa
      T = yeni;
      islerCalis();
      // ekran değiştiyse ve kur() çağrılmadıysa yumuşak eşitle (balon/el/büyüteç silinmez)
      if (g.DF && (DF.ekranAdi === 'pano' || DF.ekranAdi === 'vaka') && DF.ekranAdi !== mod) {
        if (DF.ekranAdi === 'pano') { kartlar.length = 0; vakaNo = null; plan = null; sonKart = -1; buyutec.sifirla(); OK.acik = false; BY.acik = false; BY.kapanT = -9; defter.buyuk = false; }
        else bilgiT = -9;
        mod = DF.ekranAdi;
      }
      var m = A.mod();
      if (perdeIste) { perdeIste = false; perdeT = T; }
      if (sonDokun > T) sonDokun = T;
      ustHesap();
      ctx.save();
      if (m === 'vaka') {
        if (BB && BB.al) bosFoto();
        for (var i = 0; i < balonlar.length; i++) balonCiz(ctx, balonlar[i], T);
        if (BB) bosCiz(ctx);
        for (i = balonlar.length - 1; i >= 0; i--) if (balonlar[i].olu) balonlar.splice(i, 1);
        vakaBilgisiTazele();
        var o = B.durum !== 'kapali' ? buyutecDurum() : null;
        if (o) karartCiz(ctx, o.karart, B.durum === 'ucuyor' ? MERKEZ.x : o.cx, B.durum === 'ucuyor' ? MERKEZ.y : o.cy);
        defterCiz(ctx, T);
        // ampul: yalnız OYUN isteyince (45 sn bekleyiş, vaka 1 sonundaki "ampule dokun") yavaşça, yumuşakça parlar;
        // altındaki üç küçük nokta kullanılan yardım basamağını sözsüzce gösterir
        var ad = null; try { ad = g.OYUN && OYUN.ampulDurum ? OYUN.ampulDurum() : null; } catch (e) { hata('ARAYUZ.ampulDurum', e); }
        var parla = !!(ad && ad.parla) && B.durum === 'kapali';
        ampulNabiz = sinir(ampulNabiz + (parla ? 0.015 : -0.03), 0, 1);
        var nb = ampulNabiz * (0.8 + 0.2 * Math.sin(T * TAU / 2.6)) * 1.25;
        ampulBasamak = ad ? (ad.basamak | 0) : 0;
        oyuncakDugme(ctx, EV, ['#A6C9A2', '#7FA77C'], '#5E8A5C', evIkon, T, 0);
        oyuncakDugme(ctx, AMPUL, ['#4A5A84', '#2E3A5C'], '#1F2843', ampulIkon, T, nb);
        okCiz(ctx, T);
        if (o) {
          if (B.durum === 'ucuyor') ucanKart(ctx, T);
          else {
            mercekCiz(ctx, o, T);
            if (B.durum === 'acik' && !B.vardi) { B.vardi = true; yap('pirilti', o.cx, o.cy - RB * 0.2, { adet: 7, yay: RB * 1.8 }); }
          }
        }
      }
      // panoda yalnız yardım eli çizilir (defter, düğmeler, ok, balon asla görünmez)
      elCiz(ctx);
      if (m === 'vaka') buyukCiz(ctx, T);
      // ekran geçişi: sıcak kremden yumuşakça açılış (0.45 sn)
      var pk = (T - perdeT) / 0.45;
      if (pk >= 0 && pk < 1) {
        ctx.globalAlpha = 1 - yum(pk); ctx.fillStyle = '#FFF3DC';
        ortuDoldur(ctx); ctx.globalAlpha = 1;
      }
      ctx.restore();
    } catch (e) { hata('ARAYUZ.ciz', e); try { ctx.restore(); } catch (x) {} }
  };

  function icinde(d, x, y, pay) { return x >= d.x - pay && x <= d.x + d.w + pay && y >= d.y - pay && y <= d.y + d.h + pay; }
  // düğme isabeti: pay en çok 12, ama ekranın üstündeki dokunulmaz şeride taşmaz (§5.10)
  function dugmede(d, x, y) { return icinde(d, x, y, 12) && y >= Math.max(d.y - 12, yasakUst()); }
  A.dokun = function (x, y) {
    try {
      sonDokun = T;
      ustHesap();
      // büyük defter açıkken her dokunuş ona gider
      if (A.mod() === 'vaka' && (BY.acik || T - BY.kapanT < BY_KAPAN)) return buyukDokun(x, y);
      // ev düğmesi her zaman çalışır (büyüteç açıkken de); büyüteç temizce kaldırılır
      if (A.mod() === 'vaka' && B.durum !== 'kapali' && dugmede(EV, x, y)) {
        EV.bas = T; efekt('dokun'); buyutec.sifirla();
        sonra(0.18, function () { if (g.OYUN && OYUN.cik) OYUN.cik(); else if (g.DF && DF.ekran) DF.ekran('pano'); });
        return true;
      }
      if (B.durum !== 'kapali') return true;
      if (OK.acik && Math.hypot(x - OK.x, y - OK.y) < OK.r * 1.25) {
        OK.bas = T; efekt('dokun');
        var fn = OK.fn;
        sonra(0.2, function () { OK.acik = false; OK.kapanT = T; if (fn) fn(); });
        return true;
      }
      if (A.mod() !== 'vaka') return false;
      if (dugmede(EV, x, y)) {
        EV.bas = T; efekt('dokun');
        sonra(0.18, function () {
          if (g.OYUN && OYUN.cik) OYUN.cik();
          else if (g.DF && DF.ekran) DF.ekran('pano');
        });
        return true;
      }
      if (dugmede(AMPUL, x, y)) {
        AMPUL.bas = T; efekt('dokun');
        if (g.OYUN && OYUN.tekrarla) OYUN.tekrarla();
        return true;
      }
      // deftere dokunuş → büyük defter (yalnız ara/ele, başka bir şey açık değilken)
      var k = defterKutu();
      if (kartlar.length && icinde(k, x, y, 8) && y >= yasakUst() && buyukSerbest()) {
        DEF.bas = T; buyukAc();
        return true;
      }
      return false;
    } catch (e) { hata('ARAYUZ.dokun', e); return false; }
  };
  /* test için: üst çubuk hedefleri (sahne birimi) */
  A._hedefler = function () {
    ustHesap();
    var k = defterKutu();
    return { ust: USTY, yasak: yasakUst(), ev: { x: EV.x, y: EV.y, w: EV.w, h: EV.h }, ampul: { x: AMPUL.x, y: AMPUL.y, w: AMPUL.w, h: AMPUL.h },
             defter: { x: k.x, y: k.y, w: k.w, h: k.h, n: k.n }, kartlar: kartlar.length, buyuk: BY.acik, buyukGor: +buyukK().toFixed(3), T: T,
             buyukKartlar: BY.acik ? buyukDuzen().kartlar : [] };
  };
})(window);
