/* DF — Dedektif Feza çekirdeği (SPEC.md › DF)
   Tuval + "contain" sığdırma (1600×1000 sahne), URL bayrakları, oyun saati (hiz ile), zamanlayıcılar, yumuşatma eğrileri,
   belirlenimci rastgele, kayıt, ekran geçişi, kare döngüsü, dokunma dağıtımı, hata toplama, service worker, ilk dokunuşta SES.ac().
   PLAN50 §5/§7.2: görünen alan DF.gorus (+ güvenli alan), DF.ustKenar/altKenar, DF.TASMA, dik tutuş resmi,
   dokunmaya kapalı üst/alt şerit (DF.yasakPx, DF.dokunUst/dokunAlt), sürükle/bırak (OYUN|PANO .surukle/.birak),
   bayraklar vaka 1–50 · 901–999, alan, bolum, deneme, ust, alt. */
(function (g) {
  'use strict';
  var DF = { G: 1600, Y: 1000, zaman: 0, hatalar: [], ekranAdi: null };
  g.DF = DF;

  /* ---------- hatalar ---------- */
  DF.hata = function (etiket, e) {
    try {
      var m = String(etiket) + ': ' + (e && (e.stack || e.message) ? (e.message || String(e)) : String(e));
      if (DF.hatalar.length < 60) DF.hatalar.push(m);
      if (g.console && console.warn) console.warn('[DF]', m, e && e.stack ? e.stack : '');
    } catch (x) {}
  };
  g.addEventListener('error', function (ev) {
    try { DF.hata('window', ev && (ev.error || ev.message) || 'hata'); } catch (x) {}
  });
  g.addEventListener('unhandledrejection', function (ev) {
    try { DF.hata('promise', ev && ev.reason || 'red'); } catch (x) {}
  });

  /* ---------- URL bayrakları ---------- */
  function bayraklar() {
    var b = { sessiz: false, sw0: false, vaka: 0, oto: false, otoHepsi: false, hepsiAcik: false, hiz: 1,
              alan: 0, bolum: 1, deneme: false, ust: null, alt: null };
    try {
      var q = (g.location && g.location.search || '').replace(/^\?/, '').split('&');
      q.forEach(function (p) {
        if (!p) return;
        var i = p.indexOf('='), ad = decodeURIComponent(i < 0 ? p : p.slice(0, i)), d = i < 0 ? null : decodeURIComponent(p.slice(i + 1));
        if (ad === 'sessiz') b.sessiz = true;
        else if (ad === 'sw0') b.sw0 = true;
        else if (ad === 'oto') { b.oto = true; if (d === 'hepsi') b.otoHepsi = true; }
        else if (ad === 'hepsiAcik') b.hepsiAcik = true;
        else if (ad === 'vaka') { var n = parseInt(d, 10); b.vaka = ((n >= 1 && n <= 50) || (n >= 901 && n <= 999)) ? n : 0; }
        else if (ad === 'hiz') { var h = parseFloat(d); b.hiz = (h > 0 && h <= 20) ? h : 1; }
        else if (ad === 'alan') { var a = parseInt(d, 10); b.alan = (a >= 1 && a <= 5) ? a : 0; }
        else if (ad === 'bolum') { b.bolum = parseInt(d, 10) === 2 ? 2 : 1; }
        else if (ad === 'deneme') b.deneme = true;
        else if (ad === 'ust' || ad === 'alt') { var px = parseFloat(d); b[ad] = (px >= 0 && px <= 400) ? px : null; }
      });
    } catch (e) { DF.hata('bayrak', e); }
    return b;
  }
  DF.bayrak = bayraklar();

  /* ---------- kayıt ---------- */
  var ANAHTAR = 'feza-dedektif/v1';
  DF.kayit = { bitenler: {}, gorulen: {} };
  try {
    var ham = g.localStorage && localStorage.getItem(ANAHTAR);
    if (ham) { var k = JSON.parse(ham); if (k && typeof k === 'object' && !Array.isArray(k)) DF.kayit = k; }
  } catch (e) { DF.kayit = { bitenler: {}, gorulen: {} }; }
  /* eski kayıtlar (yalnız bitenler 1–10) aynen korunur; yeni alanlar boşsa kurulur */
  function obje(x) { return x && typeof x === 'object' && !Array.isArray(x); }
  if (!obje(DF.kayit.bitenler)) DF.kayit.bitenler = {};
  if (!obje(DF.kayit.gorulen)) DF.kayit.gorulen = {};
  DF.kaydet = function () {
    try { g.localStorage && localStorage.setItem(ANAHTAR, JSON.stringify(DF.kayit)); } catch (e) { /* özel gezinme: sessizce geç */ }
  };

  /* ---------- eğriler ve rastgele ---------- */
  function sinir(k) { return k < 0 ? 0 : k > 1 ? 1 : k; }
  DF.sinir = sinir;
  DF.yumusak = function (k) { k = sinir(k); return k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; };
  DF.sek = function (k) { k = sinir(k); var c1 = 1.25, c3 = c1 + 1; return 1 + c3 * Math.pow(k - 1, 3) + c1 * Math.pow(k - 1, 2); };
  DF.rastgele = function (tohum) {
    var n = Math.floor((Number(tohum) || 0) * 9973 + 12345) >>> 0;
    n = Math.imul(n ^ (n >>> 16), 0x45d9f3b) >>> 0; n = Math.imul(n ^ (n >>> 16), 0x45d9f3b) >>> 0; n = (n ^ (n >>> 16)) >>> 0;
    return n / 4294967296;
  };

  /* ---------- zamanlayıcılar (oyun saatine bağlı) ---------- */
  var isler = [];   // {tur:'bekle'|'gecis', kalan|sure, gecen, fn, bitince, iptal}
  DF.bekle = function (sn, fn) {
    var o = { tur: 'bekle', kalan: Math.max(0, +sn || 0), fn: fn, iptal: false };
    isler.push(o);
    return function () { o.iptal = true; };
  };
  DF.gecis = function (sn, fn, bitince) {
    var o = { tur: 'gecis', sure: Math.max(0.0001, +sn || 0), gecen: 0, fn: fn, bitince: bitince, iptal: false };
    isler.push(o);
    try { fn && fn(0); } catch (e) { DF.hata('gecis', e); }
    return function () { o.iptal = true; };
  };
  DF.temizleZaman = function () { isler.forEach(function (o) { o.iptal = true; }); isler = []; };
  function zamanGuncelle(dt) {
    var liste = isler.slice();
    for (var i = 0; i < liste.length; i++) {
      var o = liste[i];
      if (o.iptal) continue;
      try {
        if (o.tur === 'bekle') {
          o.kalan -= dt;
          if (o.kalan <= 0) { o.iptal = true; o.fn && o.fn(); }
        } else {
          o.gecen += dt;
          var k = sinir(o.gecen / o.sure);
          o.fn && o.fn(k);
          if (k >= 1) { o.iptal = true; o.bitince && o.bitince(); }
        }
      } catch (e) { o.iptal = true; DF.hata('zaman', e); }
    }
    isler = isler.filter(function (o) { return !o.iptal; });
  }

  /* ---------- tuval ve ölçek ---------- */
  var tuval = document.getElementById('tuval');
  if (!tuval) { tuval = document.createElement('canvas'); tuval.id = 'tuval'; document.body.appendChild(tuval); }
  DF.tuval = tuval;
  DF.ctx = tuval.getContext('2d');
  DF.olcek = { s: 1, ox: 0, oy: 0, dpr: 1, w: 1, h: 1 };
  /* Görünen alan (PLAN50 §5): çekirdek 1600×1000 her zaman tam görünür ("sığdır"); 16:10'dan kare ekranlarda artan yer
     üstte ve altta eşit açılır. Sahneler y ∈ [−TASMA, 1000+TASMA] aralığını kendileri boyar (burada kırpma yok). */
  DF.TASMA = 130;
  DF.gorus = { x0: 0, y0: 0, x1: DF.G, y1: DF.Y, ust: 0, alt: 0, sol: 0, sag: 0 };
  DF.dikey = false;
  DF.guvenli = { ust: 0, alt: 0, sol: 0, sag: 0 };   // güvenli alan payları, CSS px
  /* güvenli alan ölçer: dolgusu env(safe-area-inset-*) olan görünmez kutu */
  var olcer = null;
  function guvenliOlc() {
    var r = { ust: 0, alt: 0, sol: 0, sag: 0 };
    try {
      if (!olcer && document.body) {
        olcer = document.createElement('div');
        olcer.setAttribute('aria-hidden', 'true');
        olcer.style.cssText = 'position:fixed;left:0;top:0;width:0;height:0;visibility:hidden;pointer-events:none;' +
          'padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px);' +
          'padding-left:env(safe-area-inset-left,0px);padding-right:env(safe-area-inset-right,0px);';
        document.body.appendChild(olcer);
      }
      if (olcer) {
        var cs = g.getComputedStyle(olcer);
        r.ust = parseFloat(cs.paddingTop) || 0; r.alt = parseFloat(cs.paddingBottom) || 0;
        r.sol = parseFloat(cs.paddingLeft) || 0; r.sag = parseFloat(cs.paddingRight) || 0;
      }
    } catch (e) { DF.hata('guvenli', e); }
    if (DF.bayrak.ust != null) r.ust = DF.bayrak.ust;   // test taklidi (?ust=px&alt=px)
    if (DF.bayrak.alt != null) r.alt = DF.bayrak.alt;
    return r;
  }
  function boyutla() {
    try {
      var de = document.documentElement;
      var w = Math.max(1, tuval.clientWidth || g.innerWidth || (de && de.clientWidth) || 1600);
      var h = Math.max(1, tuval.clientHeight || g.innerHeight || (de && de.clientHeight) || 1000);
      var dpr = Math.min(2, Math.max(1, g.devicePixelRatio || 1));
      var pw = Math.round(w * dpr), ph = Math.round(h * dpr);
      if (tuval.width !== pw) tuval.width = pw;
      if (tuval.height !== ph) tuval.height = ph;
      var s = Math.min(w / DF.G, h / DF.Y);
      var ox = (w - DF.G * s) / 2, oy = (h - DF.Y * s) / 2;
      DF.olcek = { s: s, ox: ox, oy: oy, dpr: dpr, w: w, h: h };
      var gv = guvenliOlc();
      DF.guvenli = gv;
      DF.gorus = { x0: -ox / s, y0: -oy / s, x1: DF.G + ox / s, y1: DF.Y + oy / s,
                   ust: gv.ust / s, alt: gv.alt / s, sol: gv.sol / s, sag: gv.sag / s };
      DF.dikey = h > w;
    } catch (e) { DF.hata('boyut', e); }
  }
  /* Sahnenin görünen üst/alt kenarı (taşma sınırında kesilir, güvenli alan düşülür), sahne birimi */
  DF.ustKenar = function () { var o = DF.gorus; return Math.max(o.y0, -DF.TASMA) + o.ust; };
  DF.altKenar = function () { var o = DF.gorus; return Math.min(o.y1, DF.Y + DF.TASMA) - o.alt; };
  /* Ebeveyn şartı (PLAN50 §5.10): ekranın en üst max(güvenli üst+20, 44) px ve en alt max(güvenli alt+48, 64) px şeridi
     dokunmaya kapalı. Piksel ve sahne birimi karşılıkları; bu şeritlere gelen dokunuşlar yok sayılır. */
  DF.yasakPx = function () {
    var gv = DF.guvenli || {};
    return { ust: Math.max((gv.ust || 0) + 20, 44), alt: Math.max((gv.alt || 0) + 48, 64) };
  };
  DF.dokunUst = function () { var o = DF.olcek; return (DF.yasakPx().ust - o.oy) / o.s; };          // en küçük dokunulabilir y
  DF.dokunAlt = function () { var o = DF.olcek; return (o.h - DF.yasakPx().alt - o.oy) / o.s; };    // en büyük dokunulabilir y
  boyutla();
  g.addEventListener('resize', boyutla);
  g.addEventListener('orientationchange', function () { boyutla(); setTimeout(boyutla, 300); });
  try { if (g.visualViewport) g.visualViewport.addEventListener('resize', boyutla); } catch (e) {}
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boyutla);
  DF.boyutla = boyutla;
  /* ekran (CSS px) → sahne birimi */
  DF.sahneye = function (cx, cy) {
    var r = tuval.getBoundingClientRect(), o = DF.olcek;
    return { x: (cx - r.left - o.ox) / o.s, y: (cy - r.top - o.oy) / o.s };
  };

  /* ---------- ekranlar ---------- */
  function aktif() { return DF.ekranAdi === 'vaka' ? g.OYUN : DF.ekranAdi === 'pano' ? g.PANO : null; }
  /* Ekran geçişi: eski ekranın son karesi yerinde kalır, son dokunulan yerden büyüyen yumuşak bir daire
     (kağıt kenarlı iris) yeni ekranı açar. Yanıp sönme yok; ~0,85 sn. */
  var iris = null, sonDokunus = null;
  function irisBasla() {
    try {
      if (!DF.ekranAdi || !tuval.width) return;
      var c = iris && iris.c || document.createElement('canvas');
      c.width = tuval.width; c.height = tuval.height;
      var cx = c.getContext('2d'); cx.setTransform(1, 0, 0, 1, 0, 0); cx.clearRect(0, 0, c.width, c.height); cx.drawImage(tuval, 0, 0);
      var o = DF.olcek, m = sonDokunus || { x: o.w / 2, y: o.h / 2 };
      iris = { c: c, bas: DF.zaman, x: m.x, y: m.y, w: o.w, h: o.h };
    } catch (e) { iris = null; DF.hata('iris', e); }
  }
  function irisCiz(ctx) {
    if (!iris) return;
    var SURE = 0.85, k = (DF.zaman - iris.bas) / SURE;
    if (k >= 1) { iris = null; return; }
    if (!(k >= 0)) k = 0;
    var o = DF.olcek;
    var R = Math.hypot(Math.max(iris.x, o.w - iris.x), Math.max(iris.y, o.h - iris.y)) + 40;
    var e = DF.yumusak(k), r = 6 + R * e;
    ctx.save();
    ctx.setTransform(o.dpr, 0, 0, o.dpr, 0, 0);
    ctx.beginPath(); ctx.rect(0, 0, o.w, o.h); ctx.arc(iris.x, iris.y, r, 0, Math.PI * 2, true);
    ctx.save(); ctx.clip('evenodd');
    ctx.drawImage(iris.c, 0, 0, iris.c.width, iris.c.height, 0, 0, iris.w, iris.h);
    ctx.restore();
    // sıcak kağıt kenarı
    ctx.globalAlpha = 1 - k * 0.6;
    ctx.strokeStyle = 'rgba(255,243,220,0.95)'; ctx.lineWidth = 16 * (1 - k) + 6;
    ctx.beginPath(); ctx.arc(iris.x, iris.y, r, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = 'rgba(242,184,75,0.55)'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(iris.x, iris.y, r + 12 * (1 - k) + 5, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
  }
  DF.ekran = function (ad) {
    try {
      irisBasla();
      DF.temizleZaman();
      try { g.EFEKT && EFEKT.temizle && EFEKT.temizle(); } catch (e) { DF.hata('EFEKT.temizle', e); }
      DF.ekranAdi = ad;
      try { g.ARAYUZ && ARAYUZ.kur && ARAYUZ.kur(ad); } catch (e) { DF.hata('ARAYUZ.kur', e); }
      try { g.SES && SES.muzik && SES.muzik(ad); } catch (e) { DF.hata('SES.muzik', e); }
    } catch (e) { DF.hata('ekran', e); }
  };

  /* ---------- kare döngüsü ---------- */
  var onceki = 0;
  function kenarRengi() {
    try {
      var ad = null;
      if (DF.ekranAdi === 'vaka' && g.OYUN && OYUN.sahneAdi) ad = OYUN.sahneAdi();
      if (ad && g.SAHNE && SAHNE.kenarRenk) { var r = SAHNE.kenarRenk(ad); if (r) return r; }
    } catch (e) { DF.hata('kenarRenk', e); }
    return '#2E3A5C';
  }
  /* Taşma sınırının (y −130 / 1130) ötesi — yalnız dik tutuşta ya da çok uzun pencerede görünür: sahnenin kenar rengiyle
     doldurulur ve sınırda yumuşak bir sayfa kenarı (hafif gölge + ince açık çizgi) çizilir. Sahne dönüşümü içinde çağrılır. */
  function bantCiz(ctx) {
    var o = DF.gorus, T = DF.TASMA, ust = o.y0 < -T - 0.5, alt = o.y1 > DF.Y + T + 0.5;
    if (!ust && !alt) return;
    var renk = kenarRengi(), x0 = o.x0 - 2, gw = o.x1 - o.x0 + 4;
    ctx.save();
    ctx.globalAlpha = 1;
    function kenar(y, yon) {               // yon: +1 aşağıdaki bant, −1 yukarıdaki bant
      var gr = ctx.createLinearGradient(0, y, 0, y + yon * 34);
      gr.addColorStop(0, 'rgba(20,24,40,0.30)'); gr.addColorStop(1, 'rgba(20,24,40,0)');
      ctx.fillStyle = gr;
      ctx.fillRect(x0, yon > 0 ? y : y - 34, gw, 34);
      ctx.fillStyle = 'rgba(255,243,220,0.35)';
      ctx.fillRect(x0, yon > 0 ? y : y - 3, gw, 3);
    }
    if (ust) { ctx.fillStyle = renk; ctx.fillRect(x0, o.y0 - 2, gw, -T - o.y0 + 2); kenar(-T, -1); }
    if (alt) { ctx.fillStyle = renk; ctx.fillRect(x0, DF.Y + T, gw, o.y1 - DF.Y - T + 2); kenar(DF.Y + T, 1); }
    ctx.restore();
  }
  /* Dik tutuşta alt bantta yazısız, yavaş "iPad'i çevir" resmi (ekran uzayında, arayüzün üstünde). Dokunma hedefi değildir;
     alttaki dokunmaya kapalı şeridin üstünde durur. Hareket yavaş ve yumuşak: dik tablet ~1,6 sn'de yatar, bekler, geri döner. */
  function cevirCiz(ctx) {
    var gr = DF.gorus, o = DF.olcek;
    if (!(gr.y1 > DF.Y + DF.TASMA + 120)) return;
    var bas = o.oy + (DF.Y + DF.TASMA) * o.s;           // bandın üst kenarı (px)
    var son = o.h - DF.yasakPx().alt;                     // dokunmaya kapalı şeridin üstü
    if (son - bas < 60) son = o.h - 8;
    var bandH = son - bas; if (bandH < 50) return;
    var cx = o.w / 2, cy = bas + bandH / 2;
    var R = Math.min(bandH * 0.42, o.w * 0.14, 120);     // daire yarıçapı
    var P = 6.4, k = (DF.zaman % P) / P, aci;
    // 0–0.2 dik bekle · 0.2–0.45 yatır · 0.45–0.8 yatık bekle · 0.8–1 geri dön
    if (k < 0.2) aci = 0;
    else if (k < 0.45) aci = DF.yumusak((k - 0.2) / 0.25);
    else if (k < 0.8) aci = 1;
    else aci = 1 - DF.yumusak((k - 0.8) / 0.2);
    ctx.save();
    ctx.setTransform(o.dpr, 0, 0, o.dpr, 0, 0);
    ctx.globalAlpha = 1;
    // yumuşak yuvarlak zemin
    ctx.fillStyle = 'rgba(255,243,220,0.16)';
    ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(255,243,220,0.35)'; ctx.lineWidth = Math.max(2, R * 0.03);
    ctx.stroke();
    // dönme oku (saat yönünde çeyrek yay)
    var ar = R * 0.78, a0 = -Math.PI * 0.95, a1 = -Math.PI * 0.45;
    ctx.strokeStyle = 'rgba(242,184,75,0.95)'; ctx.lineWidth = Math.max(3, R * 0.07); ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(cx, cy, ar, a0, a1); ctx.stroke();
    var ux = cx + Math.cos(a1) * ar, uy = cy + Math.sin(a1) * ar, ok = R * 0.16;
    var tx = -Math.sin(a1), ty = Math.cos(a1);                     // yay teğeti (ilerleme yönü)
    ctx.fillStyle = 'rgba(242,184,75,0.95)';
    ctx.beginPath();
    ctx.moveTo(ux + tx * ok, uy + ty * ok);
    ctx.lineTo(ux - tx * ok * 0.4 + ty * ok * 0.9, uy - ty * ok * 0.4 - tx * ok * 0.9);
    ctx.lineTo(ux - tx * ok * 0.4 - ty * ok * 0.9, uy - ty * ok * 0.4 + tx * ok * 0.9);
    ctx.closePath(); ctx.fill();
    // tablet
    ctx.translate(cx, cy);
    ctx.rotate(-aci * Math.PI / 2);
    var tw = R * 0.62, th = R * 0.9, rr = R * 0.1;
    function kutu(x, y, w, h, r) {
      ctx.beginPath(); ctx.moveTo(x + r, y); ctx.lineTo(x + w - r, y); ctx.quadraticCurveTo(x + w, y, x + w, y + r);
      ctx.lineTo(x + w, y + h - r); ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h); ctx.lineTo(x + r, y + h);
      ctx.quadraticCurveTo(x, y + h, x, y + h - r); ctx.lineTo(x, y + r); ctx.quadraticCurveTo(x, y, x + r, y); ctx.closePath();
    }
    ctx.fillStyle = '#F4EBDD'; kutu(-tw / 2, -th / 2, tw, th, rr); ctx.fill();
    ctx.fillStyle = 'rgba(46,58,92,0.9)'; kutu(-tw / 2 + R * 0.06, -th / 2 + R * 0.06, tw - R * 0.12, th - R * 0.12, rr * 0.5); ctx.fill();
    // ekranda küçük bir manzara: yatınca doğru duran tepe ve güneş (yatık hâlin "doğru" olduğunu gösterir)
    ctx.save();
    kutu(-tw / 2 + R * 0.06, -th / 2 + R * 0.06, tw - R * 0.12, th - R * 0.12, rr * 0.5); ctx.clip();
    ctx.rotate(Math.PI / 2);                                   // manzara yatık tablete göre çizilir
    ctx.fillStyle = '#8CC084';
    ctx.beginPath(); ctx.ellipse(0, th * 0.42, th * 0.62, th * 0.3, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#F2B84B';
    ctx.beginPath(); ctx.arc(th * 0.2, -tw * 0.12, R * 0.09, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    ctx.restore();
  }
  function kare(simdi) {
    try {
      var gercek = onceki ? (simdi - onceki) / 1000 : 0;
      onceki = simdi;
      if (!(gercek >= 0)) gercek = 0;
      if (gizlendi) gercek = 0;                         // sayfa gizliyken oyun saati durur
      var dt = Math.min(gercek, 0.05) * (DF.bayrak.hiz || 1);
      DF.zaman += dt;
      zamanGuncelle(dt);
      // mantık çizimden önce: ekran değişirse tuvalde hâlâ önceki tam kare durur (iris onu kullanır)
      var ekr0 = aktif();
      try { ekr0 && ekr0.guncelle && ekr0.guncelle(dt); } catch (e) { DF.hata(DF.ekranAdi + '.guncelle', e); }
      var ctx = DF.ctx, o = DF.olcek, ekr = aktif();
      ctx.setTransform(o.dpr, 0, 0, o.dpr, 0, 0);
      ctx.globalAlpha = 1;
      ctx.fillStyle = kenarRengi();
      ctx.fillRect(0, 0, o.w, o.h);
      ctx.save();
      ctx.translate(o.ox, o.oy); ctx.scale(o.s, o.s);
      ctx.save();
      try { ekr && ekr.ciz && ekr.ciz(ctx); } catch (e) { DF.hata(DF.ekranAdi + '.ciz', e); }
      ctx.restore();
      try { bantCiz(ctx); } catch (e) { DF.hata('bant', e); }
      ctx.save();
      try { g.EFEKT && EFEKT.guncelle && EFEKT.guncelle(dt); } catch (e) { DF.hata('EFEKT.guncelle', e); }
      try { g.EFEKT && EFEKT.ciz && EFEKT.ciz(ctx); } catch (e) { DF.hata('EFEKT.ciz', e); }
      ctx.restore();
      ctx.save();
      try { g.ARAYUZ && ARAYUZ.ciz && ARAYUZ.ciz(ctx, DF.zaman); } catch (e) { DF.hata('ARAYUZ.ciz', e); }
      ctx.restore();
      ctx.restore();
      try { cevirCiz(ctx); } catch (e) { DF.hata('cevir', e); }
      try { irisCiz(ctx); } catch (e) { iris = null; DF.hata('irisCiz', e); }
    } catch (e) { DF.hata('kare', e); }
    g.requestAnimationFrame(kare);
  }

  /* ---------- dokunma ---------- */
  var sesAcildi = false;
  /* Basılı parmak: yalnız ilk parmak izlenir (ikincisi yok sayılır). Sürükleme ve bırakma, basıldığı andaki ekrana gider. */
  var basili = null;   // {id, ekran}
  function yasakta(ev) {
    try {
      var r0 = tuval.getBoundingClientRect(), y = ev.clientY - r0.top, ys = DF.yasakPx();
      return y < ys.ust || y > DF.olcek.h - ys.alt;
    } catch (e) { return false; }
  }
  function ekranAl(ad) { return ad === 'vaka' ? g.OYUN : ad === 'pano' ? g.PANO : null; }
  function dokunma(ev) {
    try {
      if (ev.cancelable) ev.preventDefault();
      if (ev.isPrimary === false) return;          // ikinci parmak yok sayılır
      if (basili && ev.pointerId != null && basili.id !== ev.pointerId) return;
      try { if (g.SES && SES.ac) SES.ac(); sesAcildi = true; } catch (e) { DF.hata('SES.ac', e); }
      if (yasakta(ev)) return;                     // en üst / en alt şerit dokunmaya kapalı (PLAN50 §5.10)
      try { var r0 = tuval.getBoundingClientRect(); sonDokunus = { x: ev.clientX - r0.left, y: ev.clientY - r0.top }; } catch (e) {}
      if (ev.pointerId != null) {
        basili = { id: ev.pointerId, ekran: DF.ekranAdi };
        try { tuval.setPointerCapture && tuval.setPointerCapture(ev.pointerId); } catch (e) {}
      }
      var p = DF.sahneye(ev.clientX, ev.clientY);
      var tuk = false;
      try { tuk = !!(g.ARAYUZ && ARAYUZ.dokun && ARAYUZ.dokun(p.x, p.y)); } catch (e) { DF.hata('ARAYUZ.dokun', e); }
      if (tuk) { basili = null; return; }          // arayüz düğmesi: sürükleme/bırakma oyuna gitmez
      var ekr = aktif();
      try { ekr && ekr.dokun && ekr.dokun(p.x, p.y); } catch (e) { DF.hata(DF.ekranAdi + '.dokun', e); }
    } catch (e) { DF.hata('dokunma', e); }
  }
  function surukle(ev) {
    try {
      if (!basili || ev.pointerId !== basili.id) return;
      if (ev.cancelable) ev.preventDefault();
      if (DF.ekranAdi !== basili.ekran) return;    // ekran değiştiyse eski sürükleme yeni ekrana taşınmaz
      var ekr = ekranAl(basili.ekran), p = DF.sahneye(ev.clientX, ev.clientY);
      try { ekr && ekr.surukle && ekr.surukle(p.x, p.y); } catch (e) { DF.hata(basili.ekran + '.surukle', e); }
    } catch (e) { DF.hata('surukle', e); }
  }
  function birak(ev) {
    try {
      if (!basili || ev.pointerId !== basili.id) return;
      var b = basili; basili = null;               // bir kez: pointerup'tan sonra gelen lostpointercapture boşa düşer
      try { tuval.releasePointerCapture && tuval.hasPointerCapture && tuval.hasPointerCapture(ev.pointerId) && tuval.releasePointerCapture(ev.pointerId); } catch (e) {}
      if (DF.ekranAdi !== b.ekran) return;
      var ekr = ekranAl(b.ekran), p = DF.sahneye(ev.clientX, ev.clientY);
      try { ekr && ekr.birak && ekr.birak(p.x, p.y); } catch (e) { DF.hata(b.ekran + '.birak', e); }
    } catch (e) { DF.hata('birak', e); }
  }
  if (g.PointerEvent) {
    tuval.addEventListener('pointerdown', dokunma);
    tuval.addEventListener('pointermove', surukle);
    tuval.addEventListener('pointerup', birak);
    tuval.addEventListener('pointercancel', birak);
    tuval.addEventListener('lostpointercapture', birak);
  }
  else {
    var dokunId = null;
    function sahte(t, ev) { return { clientX: t.clientX, clientY: t.clientY, pointerId: 'd' + t.identifier, isPrimary: true, cancelable: ev.cancelable, preventDefault: function () { ev.preventDefault(); } }; }
    tuval.addEventListener('touchstart', function (ev) { var t = ev.changedTouches[0]; if (t && !basili) dokunma(sahte(t, ev)); }, { passive: false });
    tuval.addEventListener('touchmove', function (ev) { for (var i = 0; i < ev.changedTouches.length; i++) surukle(sahte(ev.changedTouches[i], ev)); }, { passive: false });
    ['touchend', 'touchcancel'].forEach(function (ad) {
      tuval.addEventListener(ad, function (ev) { for (var i = 0; i < ev.changedTouches.length; i++) birak(sahte(ev.changedTouches[i], ev)); }, { passive: false });
    });
    var fare = function (ev) { return { clientX: ev.clientX, clientY: ev.clientY, pointerId: 'fare', isPrimary: true, cancelable: ev.cancelable, preventDefault: function () { ev.preventDefault(); } }; };
    tuval.addEventListener('mousedown', function (ev) { dokunma(fare(ev)); });
    g.addEventListener('mousemove', function (ev) { surukle(fare(ev)); });
    g.addEventListener('mouseup', function (ev) { birak(fare(ev)); });
  }
  ['touchmove', 'gesturestart', 'contextmenu', 'dblclick', 'selectstart'].forEach(function (t) {
    document.addEventListener(t, function (e) { if (e.cancelable) e.preventDefault(); }, { passive: false });
  });

  /* ---------- sayfa gizlenince dur, dönünce temiz devam ----------
     Oyun saati kare döngüsüyle ilerler; gizliyken kare gelmediği için saat zaten durur. Anlatıcı susturulur
     (yarım cümle arkada çalmasın); geri dönünce o anki talimat yeniden söylenir. */
  var gizlendi = false;
  function gorunurluk() {
    try {
      if (document.hidden) {
        if (gizlendi) return;
        gizlendi = true;
        // vaka ekranı yarım kalan cümleleri saklar (geri dönünce baştan söyler), sonra susturulur
        try { if (DF.ekranAdi === 'vaka' && g.OYUN && OYUN.duraklat) OYUN.duraklat(); } catch (e) { DF.hata('gizle.duraklat', e); }
        try { if (g.SES && SES.konusuyor && SES.sus) SES.sus(); } catch (e) { DF.hata('gizle.sus', e); }
      } else if (gizlendi) {
        gizlendi = false;
        onceki = 0;                                       // ilk karede büyük dt olmasın
        setTimeout(function () {
          try {
            if (DF.ekranAdi === 'vaka' && g.OYUN) {
              if (OYUN.surdur) OYUN.surdur();
              else if (OYUN.tekrarla && !(g.SES && SES.konusuyor)) OYUN.tekrarla();
            }
          } catch (e) { DF.hata('goster.tekrar', e); }
        }, 500);
      }
    } catch (e) { DF.hata('gorunurluk', e); }
  }
  document.addEventListener('visibilitychange', gorunurluk);
  g.addEventListener('pagehide', function () {
    try { if (DF.ekranAdi === 'vaka' && g.OYUN && OYUN.duraklat) OYUN.duraklat(); } catch (e) {}
    try { if (g.SES && SES.sus) SES.sus(); } catch (e) {}
  });
  g.addEventListener('pageshow', function (ev) {
    try { if (ev && ev.persisted && DF.ekranAdi === 'vaka' && g.OYUN && OYUN.surdur) setTimeout(function () { OYUN.surdur(); }, 500); } catch (e) {}
  });
  /* Cihaz döndürülünce: o anki talimat konuşma bitince bir kez daha söylenir (OYUN karar verir). */
  var sonYatay = null;
  function yonKontrol() {
    try {
      var o = DF.olcek, yatay = o.w >= o.h;
      if (sonYatay !== null && yatay !== sonYatay && DF.ekranAdi === 'vaka' && g.OYUN && OYUN.yonDegisti) OYUN.yonDegisti();
      sonYatay = yatay;
    } catch (e) { DF.hata('yon', e); }
  }
  g.addEventListener('resize', function () { setTimeout(yonKontrol, 50); });
  g.addEventListener('orientationchange', function () { setTimeout(yonKontrol, 350); });

  /* ---------- service worker ---------- */
  try {
    var pr = g.location && g.location.protocol;
    if (!DF.bayrak.sw0 && (pr === 'http:' || pr === 'https:') && g.navigator && navigator.serviceWorker) {
      g.addEventListener('load', function () {
        navigator.serviceWorker.register('sw.js').catch(function (e) { DF.hata('sw', e); });
      });
    }
  } catch (e) { DF.hata('sw', e); }

  /* ---------- başlangıç (bütün scriptler yüklendikten sonra) ---------- */
  /* ?deneme: tests/deneme_vakalar.js (yalnız test) başlamadan önce yüklenir; dosya yoksa ya da hata verirse oyun yine başlar. */
  var basladi = false, denemeBekle = false, sayfaHazir = false;
  if (DF.bayrak.deneme) {
    try {
      denemeBekle = true;
      var dn = document.createElement('script');
      var bitti = function () { if (!denemeBekle) return; denemeBekle = false; dene(); };
      dn.onload = bitti; dn.onerror = bitti;
      dn.src = 'tests/deneme_vakalar.js';
      (document.body || document.head || document.documentElement).appendChild(dn);
      setTimeout(bitti, 4000);                         // ne yükleme ne hata gelirse: takılmadan başla
    } catch (e) { denemeBekle = false; DF.hata('deneme', e); }
  }
  function basla() {
    if (basladi) return; basladi = true;
    boyutla();
    try {
      var n = DF.bayrak.vaka;
      if (n && g.OYUN && OYUN.baslat) OYUN.baslat(n);
      else DF.ekran('pano');
    } catch (e) { DF.hata('basla', e); DF.ekran('pano'); }
    g.requestAnimationFrame(kare);
  }
  function dene() { if (sayfaHazir && !denemeBekle) basla(); }
  function hazir() { sayfaHazir = true; dene(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', hazir);
  else setTimeout(hazir, 0);
})(window);
