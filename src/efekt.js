/* EFEKT — yumuşak parçacık efektleri (SPEC.md › EFEKT)
   EFEKT.parilti(x,y,guc)  ipucu noktasında yavaş göz kırpan yıldızcıklar (her kare çağrılabilir; kendi hızını ayarlar)
   EFEKT.konfeti(x,y)      sıcak paletli, yavaş süzülen konfeti
   EFEKT.yildiz(x,y)       küçük yıldız patlaması + yumuşak halka
   EFEKT.toz(x,y)          küçük toz bulutu
   EFEKT.yap(tur,x,y,o)    ek: 'kalp' | 'pirilti' | 'parilti' | 'konfeti' | 'yildiz' | 'toz' (feza.js bunu çağırır)
                           kutlamalar (o.adet tane, varsayılan 3): 'balon' yavaş yükselen pastel balonlar,
                           'fener' sıcak, nefes alır gibi parlayan kağıt dilek fenerleri, 'kabarcik' sabun köpüğü,
                           'isik' gökte yavaşça açıp solan ışık çiçekleri (havai fişek yerine; yanıp sönme yok)
   EFEKT.temizle(), EFEKT.guncelle(dt), EFEKT.ciz(ctx)
   Parçacıklar havuzdan gelir (sabit sayı, karede yeni nesne yok). Hızlı yanıp sönme yok: saydamlık hep yumuşak eğrilerle. */
(function (g) {
  'use strict';
  var MAX = 520;
  var TUR_PARILTI = 1, TUR_KONFETI = 2, TUR_YILDIZ = 3, TUR_HALKA = 4, TUR_TOZ = 5, TUR_KALP = 6, TUR_BALON = 7, TUR_FENER = 8, TUR_KABARCIK = 9, TUR_ISIK = 10;
  // balonlar pastel (dört ipucu rengi değil): pembe, leylak, şeftali, lavanta, açık mercan
  var BALON_RENK = ['#F4B6C8', '#C7B3E6', '#F9CFA6', '#E0C3EE', '#F7B9A8'];
  var BALON_KOYU = ['#D98FA6', '#A48CC8', '#DDA97E', '#BE9ED2', '#DB9384'];
  var ISIK_RENK = ['#FFE7A8', '#FFC9C2', '#E6D2FF', '#FFF3DC', '#FFD9A0'];
  // sıcak palet + dört ipucu rengi; her rengin kağıdın arka yüzü için biraz koyusu
  var KONFETI_RENK = ['#F2B84B', '#D9674A', '#8DB38B', '#7A4E7E', '#FFF3DC', '#E0493F', '#3F7FD9', '#F4C430', '#4FA65B', '#F2B84B', '#FFF3DC'];
  var KONFETI_ARKA = [];
  (function () {
    for (var c = 0; c < KONFETI_RENK.length; c++) {
      var n = parseInt(KONFETI_RENK[c].slice(1), 16);
      KONFETI_ARKA.push('rgb(' + (((n >> 16) & 255) * 0.78 | 0) + ',' + (((n >> 8) & 255) * 0.76 | 0) + ',' + ((n & 255) * 0.74 | 0) + ')');
    }
  })();
  var havuz = [], i;
  for (i = 0; i < MAX; i++) havuz.push({ ok: false, tur: 0, x: 0, y: 0, vx: 0, vy: 0, yas: 0, omur: 1, r: 1, don: 0, dv: 0, renk: '#fff', renk2: '#fff', faz: 0, sek: 0, zemin: 0, indi: -1, cevir: 0 });
  var sira = 0, saat = 0;

  // Nokta kayıtları (parilti tekrar tekrar çağrılır): yer, son çağrı, son doğum, güç
  var NOKTA = 8, noktalar = [];
  for (i = 0; i < NOKTA; i++) noktalar.push({ x: 0, y: 0, son: -99, dogum: -99, guc: 1, bas: -99 });

  function hata(k, e) { try { if (g.DF && DF.hata) DF.hata(k, e); } catch (x) {} }
  function rnd() { return Math.random(); }

  // Hazır yumuşak sprite'lar (bir kez çizilir; karede gradyan üretilmez)
  function sprite(boy, fn) {
    try {
      var c = document.createElement('canvas'); c.width = c.height = boy;
      fn(c.getContext('2d'), boy); return c;
    } catch (e) { return null; }
  }
  var ISIK = sprite(128, function (x, b) {
    var gr = x.createRadialGradient(b / 2, b / 2, 0, b / 2, b / 2, b / 2);
    gr.addColorStop(0, 'rgba(255,246,214,1)'); gr.addColorStop(0.25, 'rgba(255,226,150,0.65)');
    gr.addColorStop(0.6, 'rgba(242,184,75,0.18)'); gr.addColorStop(1, 'rgba(242,184,75,0)');
    x.fillStyle = gr; x.fillRect(0, 0, b, b);
  });
  var PUF = sprite(96, function (x, b) {
    var gr = x.createRadialGradient(b * 0.45, b * 0.42, 0, b / 2, b / 2, b / 2);
    gr.addColorStop(0, 'rgba(236,220,196,0.95)'); gr.addColorStop(0.55, 'rgba(214,192,160,0.55)');
    gr.addColorStop(1, 'rgba(200,176,140,0)');
    x.fillStyle = gr; x.fillRect(0, 0, b, b);
  });
  var HALKA = sprite(160, function (x, b) {
    var gr = x.createRadialGradient(b / 2, b / 2, b * 0.3, b / 2, b / 2, b / 2);
    gr.addColorStop(0, 'rgba(255,236,170,0)'); gr.addColorStop(0.55, 'rgba(255,236,170,0.75)');
    gr.addColorStop(1, 'rgba(255,236,170,0)');
    x.fillStyle = gr; x.fillRect(0, 0, b, b);
  });

  function al() {
    for (var n = 0; n < MAX; n++) {
      var j = (sira + n) % MAX;
      if (!havuz[j].ok) { sira = (j + 1) % MAX; return havuz[j]; }
    }
    // havuz dolu: en yaşlıyı yeniden kullan
    var en = 0, ek = -1;
    for (var m = 0; m < MAX; m++) { var o = havuz[m].yas / havuz[m].omur; if (o > ek) { ek = o; en = m; } }
    return havuz[en];
  }
  function kur(p, tur, x, y, vx, vy, omur, r) {
    p.ok = true; p.tur = tur; p.x = x; p.y = y; p.vx = vx; p.vy = vy; p.yas = 0; p.omur = omur; p.r = r;
    p.don = rnd() * 6.283; p.dv = 0; p.faz = rnd() * 6.283; p.sek = 0; p.renk = '#FFF6D6'; p.renk2 = '#E8D9B0';
    p.indi = -1; p.zemin = 99999; p.cevir = 0;
    return p;
  }

  var E = g.EFEKT = g.EFEKT || {};

  E.parilti = function (x, y, guc) {
    try {
      guc = guc > 0 ? Math.min(2, guc) : 1;
      var nk = null, bos = null, eski = null, j;
      for (j = 0; j < NOKTA; j++) {
        var q = noktalar[j];
        if (saat - q.son < 0.5 && Math.abs(q.x - x) < 40 && Math.abs(q.y - y) < 40) { nk = q; break; }
        if (!bos && saat - q.son >= 0.5) bos = q;
        if (!eski || q.son < eski.son) eski = q;
      }
      if (!nk) { nk = bos || eski; nk.dogum = -99; nk.bas = saat; }
      nk.x = x; nk.y = y; nk.son = saat; nk.guc = guc;
      // yavaş: aynı anda 4-5 büyük, net, dört köşeli ışıltı; her biri ~2.4 sn'de yavaşça açılıp kapanır
      var aralik = 0.52 / guc;
      if (saat - nk.dogum < aralik) return;
      nk.dogum = saat;
      var a = rnd() * 6.283, d = (0.3 + rnd() * 0.7) * 78 * Math.sqrt(guc);
      var p = kur(al(), TUR_PARILTI, x + Math.cos(a) * d, y + Math.sin(a) * d * 0.8, 0, -4 - rnd() * 5, 2.1 + rnd() * 0.6, (20 + rnd() * 13) * (0.8 + 0.2 * guc));
      p.dv = (rnd() < 0.5 ? -1 : 1) * 0.35;
      p.renk = rnd() < 0.6 ? '#FFFBEA' : '#FFE7A8';
    } catch (e) { hata('EFEKT.parilti', e); }
  };

  E.konfeti = function (x, y) {
    try {
      // kağıt parçaları: şerit, daire, yıldız, minik simit halkası; yavaşça döner, ışığı yakalar, yere süzülüp yatar
      for (var n = 0; n < 44; n++) {
        var a = -Math.PI / 2 + (rnd() - 0.5) * 2.0, h = 330 + rnd() * 380;
        var p = kur(al(), TUR_KONFETI, x + (rnd() - 0.5) * 50, y + (rnd() - 0.5) * 24, Math.cos(a) * h, Math.sin(a) * h, 14, 15 + rnd() * 9);
        var ci = (rnd() * KONFETI_RENK.length) | 0;
        p.renk = KONFETI_RENK[ci]; p.renk2 = KONFETI_ARKA[ci];
        p.dv = (rnd() - 0.5) * 3.2;
        p.cevir = 2.2 + rnd() * 2.6;                                   // takla hızı (yavaş)
        var s = rnd(); p.sek = s < 0.34 ? 0 : s < 0.58 ? 1 : s < 0.8 ? 2 : 3;   // 0 şerit, 1 daire, 2 yıldız, 3 simit
        if (p.sek >= 2) p.r *= 1.15;
        p.zemin = 915 + rnd() * 70;
        if (p.zemin < y + 140) p.zemin = y + 140 + rnd() * 60;
      }
    } catch (e) { hata('EFEKT.konfeti', e); }
  };

  E.yildiz = function (x, y) {
    try {
      kur(al(), TUR_HALKA, x, y, 0, 0, 0.9, 30);
      var n = 8, k, p;
      for (k = 0; k < n; k++) {
        var a = k / n * 6.283 + rnd() * 0.35, h = 200 + rnd() * 110;
        p = kur(al(), TUR_YILDIZ, x, y, Math.cos(a) * h, Math.sin(a) * h, 1.15 + rnd() * 0.4, 17 + rnd() * 9);
        p.renk = k % 3 === 0 ? '#FFF3DC' : '#F2B84B'; p.dv = (rnd() - 0.5) * 2.4;
      }
      for (k = 0; k < 4; k++) {
        var b = rnd() * 6.283, d = 50 + rnd() * 60;
        p = kur(al(), TUR_PARILTI, x + Math.cos(b) * d, y + Math.sin(b) * d, 0, -10, 1.1 + rnd() * 0.4, 14 + rnd() * 8);
        p.renk = '#FFFBEA';
      }
    } catch (e) { hata('EFEKT.yildiz', e); }
  };

  E.toz = function (x, y) {
    try {
      for (var k = 0; k < 7; k++) {
        var a = Math.PI + (k / 6) * Math.PI + (rnd() - 0.5) * 0.3, h = 40 + rnd() * 50;
        kur(al(), TUR_TOZ, x + Math.cos(a) * 12, y - 6, Math.cos(a) * h, Math.sin(a) * h * 0.45 - 12, 0.8 + rnd() * 0.4, 26 + rnd() * 18);
      }
    } catch (e) { hata('EFEKT.toz', e); }
  };

  function kalp(x, y, adet, yay) {
    for (var k = 0; k < adet; k++) {
      var p = kur(al(), TUR_KALP, x + (rnd() - 0.5) * yay, y + (rnd() - 0.5) * 20, (rnd() - 0.5) * 30, -50 - rnd() * 40, 1.6 + rnd() * 0.5, 18 + rnd() * 8);
      p.renk = rnd() < 0.6 ? '#E8806A' : '#F2A2A0';
    }
  }
  function pirilti(x, y, adet, yay) {
    for (var k = 0; k < adet; k++) {
      var p = kur(al(), TUR_PARILTI, x + (rnd() - 0.5) * yay, y + (rnd() - 0.5) * yay * 0.6, 0, -18 - rnd() * 14, 0.9 + rnd() * 0.5, 12 + rnd() * 9);
      p.renk = rnd() < 0.5 ? '#FFF8E2' : '#FFE09A';
    }
  }
  /* Şenlik süsleri (balon / fener / köpük) verilen yer noktasından değil, kafaların ÜSTÜNDEN doğar:
     sıradakilerin yüzlerinin önünden geçip onları örtmesinler. (Büyük karakterin başı ≈ yer − 280.) */
  function ustten(y, pay) { return Math.min(y, Math.max(160, y - pay)); }
  function balon(x, y, adet, yay) {
    y = ustten(y, 320);
    for (var k = 0; k < adet; k++) {
      var p = kur(al(), TUR_BALON, x + (rnd() - 0.5) * yay * 2, y + rnd() * 40, (rnd() - 0.5) * 10, -(55 + rnd() * 25), 14, 30 + rnd() * 8);
      var c = (rnd() * BALON_RENK.length) | 0; p.renk = BALON_RENK[c]; p.renk2 = BALON_KOYU[c];
      p.dv = 0.6 + rnd() * 0.4;
    }
  }
  function fener(x, y, adet, yay) {
    y = ustten(y, 330);
    for (var k = 0; k < adet; k++) {
      var p = kur(al(), TUR_FENER, x + (rnd() - 0.5) * yay * 2, y + rnd() * 30, (rnd() - 0.5) * 8, -(34 + rnd() * 16), 18, 21 + rnd() * 6);
      p.renk = rnd() < 0.5 ? '#F2B36E' : '#EFA47A'; p.dv = 0.4 + rnd() * 0.3;
    }
  }
  function kabarcik(x, y, adet, yay) {
    y = ustten(y, 260);
    var n = adet * 3;   // köpükler küçük: biraz daha çok
    for (var k = 0; k < n; k++) {
      var p = kur(al(), TUR_KABARCIK, x + (rnd() - 0.5) * yay * 2, y - rnd() * 60, (rnd() - 0.5) * 30, -(40 + rnd() * 35), 5.5 + rnd() * 2.5, 12 + rnd() * 22);
      p.dv = 0.8 + rnd() * 0.8;
    }
  }
  function isikCicek(x, y, adet, yay) {
    for (var k = 0; k < adet; k++) {
      // yerden verilen noktanın üstündeki gökte açar
      var yy = Math.max(120, y - 300 - rnd() * 300), gec = k * 0.45;   // tek tek, sırayla açarlar
      var omr = 3.6 + rnd() * 0.6;
      var p = kur(al(), TUR_ISIK, x + (rnd() - 0.5) * yay * 6, yy, 0, -4, omr, 65 + rnd() * 40);
      p.yas = -gec; p.zemin = omr;
      var c = (rnd() * ISIK_RENK.length) | 0; p.renk = ISIK_RENK[c]; p.renk2 = ISIK_RENK[(c + 2) % ISIK_RENK.length];
      p.sek = 6 + ((rnd() * 3) | 0);          // yaprak sayısı 6-8
      p.dv = (rnd() - 0.5) * 0.25;            // çok yavaş dönüş
      // açılırken ve solarken birkaç yavaş ışıltı
      for (var j = 0; j < 3; j++) {
        var a = rnd() * 6.283, d = p.r * (0.6 + rnd() * 0.5);
        var q = kur(al(), TUR_PARILTI, p.x + Math.cos(a) * d, p.y + Math.sin(a) * d, 0, 6 + rnd() * 8, 2.2 + rnd() * 0.8, 10 + rnd() * 6);
        q.yas = -(gec + 0.8 + j * 0.45);              // biraz gecikmeli doğar
        q.renk = '#FFFBEA';
      }
    }
  }
  E.yap = function (tur, x, y, o) {
    try {
      o = o || {};
      var adet = o.adet || 4, yay = o.yay || 80;
      if (tur === 'kalp') kalp(x, y, adet, yay);
      else if (tur === 'pirilti') pirilti(x, y, adet, yay);
      else if (tur === 'parilti') E.parilti(x, y, o.guc);
      else if (tur === 'konfeti') E.konfeti(x, y);
      else if (tur === 'yildiz') E.yildiz(x, y);
      else if (tur === 'toz') E.toz(x, y);
      else if (tur === 'balon') balon(x, y, o.adet || 3, o.yay || 60);
      else if (tur === 'fener') fener(x, y, o.adet || 3, o.yay || 60);
      else if (tur === 'kabarcik') kabarcik(x, y, o.adet || 3, o.yay || 60);
      else if (tur === 'isik') isikCicek(x, y, Math.min(2, o.adet || 2), o.yay || 60);   // gök kalabalık olmasın
    } catch (e) { hata('EFEKT.yap', e); }
  };

  E.temizle = function () {
    for (var k = 0; k < MAX; k++) havuz[k].ok = false;
    for (k = 0; k < NOKTA; k++) noktalar[k].son = -99;
  };
  E.sayi = function () { var s = 0; for (var k = 0; k < MAX; k++) if (havuz[k].ok) s++; return s; };

  E.guncelle = function (dt) {
    try {
      dt = Math.max(0, Math.min(0.1, +dt || 0));
      saat += dt;
      for (var k = 0; k < MAX; k++) {
        var p = havuz[k]; if (!p.ok) continue;
        p.yas += dt;
        if (p.yas >= p.omur) { p.ok = false; continue; }
        if (p.yas < 0) continue;                                        // gecikmeli doğum
        if (p.tur === TUR_BALON || p.tur === TUR_FENER || p.tur === TUR_KABARCIK) {
          // yavaş yükselme + yumuşak sağa sola salınım
          p.x += (p.vx + Math.sin(p.yas * p.dv + p.faz) * (p.tur === TUR_KABARCIK ? 22 : 14)) * dt;
          p.y += p.vy * dt;
          if (p.y < -160) p.ok = false;
          continue;
        }
        if (p.tur === TUR_ISIK) { p.y += p.vy * dt; p.don += p.dv * dt; continue; }
        if (p.tur === TUR_KONFETI) {
          if (p.indi >= 0) continue;                                    // yere yattı: yalnız yavaşça solar
          var sur = Math.exp(-dt * 2.4);
          p.vx *= sur; p.vy = p.vy * sur + 520 * dt;
          if (p.vy > 105) p.vy = 105;                                   // yavaş süzülme
          p.x += (p.vx + Math.sin(p.yas * 1.9 + p.faz) * 46) * dt; p.y += p.vy * dt;
          p.don += p.dv * dt;
          if (p.y >= p.zemin && p.vy > 0) { p.y = p.zemin; p.indi = p.yas; p.omur = p.yas + 2.2; }
        } else if (p.tur === TUR_YILDIZ) {
          var s2 = Math.exp(-dt * 4.5); p.vx *= s2; p.vy = p.vy * s2 + 40 * dt;
          p.x += p.vx * dt; p.y += p.vy * dt; p.don += p.dv * dt;
        } else if (p.tur === TUR_TOZ) {
          var s3 = Math.exp(-dt * 3); p.vx *= s3; p.vy *= s3;
          p.x += p.vx * dt; p.y += (p.vy - 10) * dt;
        } else {
          p.x += p.vx * dt; p.y += p.vy * dt; p.don += p.dv * dt;
          if (p.tur === TUR_KALP) p.x += Math.sin(p.yas * 4 + p.faz) * 18 * dt;
        }
      }
    } catch (e) { hata('EFEKT.guncelle', e); }
  };

  function yildizYol(ctx, r, ic) {
    ctx.beginPath();
    for (var k = 0; k < 10; k++) {
      var a = -Math.PI / 2 + k * Math.PI / 5, rr = k % 2 ? r * ic : r;
      if (k) ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); else ctx.moveTo(Math.cos(a) * rr, Math.sin(a) * rr);
    }
    ctx.closePath();
  }
  // Dört köşeli yumuşak ışıltı (içbükey kenarlı)
  function isiltiYol(ctx, r, ince) {
    var w = r * (ince || 0.2);
    ctx.beginPath();
    ctx.moveTo(0, -r);
    ctx.quadraticCurveTo(w, -w, r, 0);
    ctx.quadraticCurveTo(w, w, 0, r);
    ctx.quadraticCurveTo(-w, w, -r, 0);
    ctx.quadraticCurveTo(-w, -w, 0, -r);
    ctx.closePath();
  }
  function konfetiYol(ctx, p) {
    var r = p.r;
    ctx.beginPath();
    if (p.sek === 0) {                                      // kağıt şerit (yuvarlatılmış)
      var w = r * 0.8, h = r * 0.36, c = r * 0.14;
      ctx.moveTo(-w + c, -h); ctx.lineTo(w - c, -h); ctx.quadraticCurveTo(w, -h, w, -h + c); ctx.lineTo(w, h - c); ctx.quadraticCurveTo(w, h, w - c, h);
      ctx.lineTo(-w + c, h); ctx.quadraticCurveTo(-w, h, -w, h - c); ctx.lineTo(-w, -h + c); ctx.quadraticCurveTo(-w, -h, -w + c, -h); ctx.closePath();
    } else if (p.sek === 1) { ctx.arc(0, 0, r * 0.5, 0, 6.283); }
    else if (p.sek === 2) {                                 // tombul yıldız
      for (var k = 0; k < 10; k++) {
        var a = -Math.PI / 2 + k * Math.PI / 5, q = k % 2 ? r * 0.3 : r * 0.62;
        if (k) ctx.lineTo(Math.cos(a) * q, Math.sin(a) * q); else ctx.moveTo(Math.cos(a) * q, Math.sin(a) * q);
      }
      ctx.closePath();
    } else { ctx.lineWidth = r * 0.22; ctx.arc(0, 0, r * 0.4, 0, 6.283); }   // minik simit halkası
  }
  function kalpYol(ctx, r) {
    ctx.beginPath();
    ctx.moveTo(0, r * 0.9);
    ctx.bezierCurveTo(-r * 1.3, 0, -r * 0.9, -r * 1.05, 0, -r * 0.4);
    ctx.bezierCurveTo(r * 0.9, -r * 1.05, r * 1.3, 0, 0, r * 0.9);
    ctx.closePath();
  }
  function zarf(k, giris, cikis) { // yumuşak aç/kapa 0..1
    var a = k < giris ? k / giris : (k > 1 - cikis ? (1 - k) / cikis : 1);
    a = Math.max(0, Math.min(1, a));
    return a * a * (3 - 2 * a);
  }

  function balonCiz(ctx, p, u) {
    var a = zarf(u, 0.05, 0.12), r = p.r;
    if (a <= 0.004) return;
    ctx.save(); ctx.globalAlpha = a; ctx.translate(p.x, p.y);
    ctx.rotate(Math.sin(p.yas * p.dv + p.faz) * 0.12);
    // ip: yumuşak dalgalı
    ctx.strokeStyle = 'rgba(120,96,110,0.7)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, r * 1.22);
    var sw = Math.sin(p.yas * 2 + p.faz) * 7;
    ctx.bezierCurveTo(sw, r * 1.7, -sw, r * 2.2, sw * 0.6, r * 2.8); ctx.stroke();
    // düğüm
    ctx.fillStyle = p.renk2; ctx.beginPath(); ctx.moveTo(-r * 0.13, r * 1.26); ctx.lineTo(r * 0.13, r * 1.26); ctx.lineTo(0, r * 1.1); ctx.closePath(); ctx.fill();
    // gövde (alttan hafif sivri)
    ctx.beginPath(); ctx.moveTo(0, r * 1.12);
    ctx.bezierCurveTo(-r * 1.1, r * 0.7, -r * 1.02, -r * 1.12, 0, -r * 1.12);
    ctx.bezierCurveTo(r * 1.02, -r * 1.12, r * 1.1, r * 0.7, 0, r * 1.12); ctx.closePath();
    ctx.fillStyle = p.renk; ctx.fill();
    ctx.lineWidth = 2.5; ctx.strokeStyle = p.renk2; ctx.stroke();
    // gölgeli yan + parlak nokta
    ctx.globalAlpha = a * 0.25; ctx.fillStyle = p.renk2; ctx.beginPath(); ctx.ellipse(r * 0.38, r * 0.2, r * 0.42, r * 0.8, 0, 0, 6.283); ctx.fill();
    ctx.globalAlpha = a * 0.75; ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.ellipse(-r * 0.42, -r * 0.5, r * 0.16, r * 0.3, 0.5, 0, 6.283); ctx.fill();
    ctx.restore();
  }
  function fenerCiz(ctx, p, u) {
    var a = zarf(u, 0.06, 0.15), r = p.r;
    if (a <= 0.004) return;
    var nf = 0.5 + 0.5 * Math.sin(p.yas * 2 * Math.PI / 3.2 + p.faz);   // 3,2 sn'lik yavaş nefes
    ctx.save(); ctx.translate(p.x, p.y);
    if (ISIK) {   // sıcak hale
      var rh = r * (3.1 + 0.35 * nf);
      ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = a * (0.26 + 0.1 * nf);
      ctx.drawImage(ISIK, -rh, -rh, rh * 2, rh * 2);
      ctx.globalCompositeOperation = 'source-over';
    }
    ctx.rotate(Math.sin(p.yas * p.dv + p.faz) * 0.08);
    ctx.globalAlpha = a;
    // kağıt gövde: üstte geniş, altta dar, yuvarlak köşeli
    var w1 = r * 0.95, w2 = r * 0.7, h = r * 1.25;
    ctx.beginPath(); ctx.moveTo(-w1, -h + 8); ctx.quadraticCurveTo(-w1, -h, -w1 + 8, -h); ctx.lineTo(w1 - 8, -h); ctx.quadraticCurveTo(w1, -h, w1, -h + 8);
    ctx.lineTo(w2, h); ctx.lineTo(-w2, h); ctx.closePath();
    var gr = ctx.createLinearGradient(0, -h, 0, h);
    gr.addColorStop(0, p.renk); gr.addColorStop(1, 'rgb(255,' + (226 + 20 * nf | 0) + ',' + (150 + 40 * nf | 0) + ')');
    ctx.fillStyle = gr; ctx.fill();
    ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(196,128,70,0.7)'; ctx.stroke();
    // kağıt kıvrım çizgileri
    ctx.globalAlpha = a * 0.35; ctx.beginPath();
    ctx.moveTo(-w1 * 0.33, -h); ctx.lineTo(-w2 * 0.33, h); ctx.moveTo(w1 * 0.33, -h); ctx.lineTo(w2 * 0.33, h); ctx.stroke();
    // alttaki küçük alev ışığı
    ctx.globalAlpha = a * (0.7 + 0.3 * nf); ctx.fillStyle = '#FFF6D6';
    ctx.beginPath(); ctx.ellipse(0, h - 4, w2 * 0.55, 6, 0, 0, 6.283); ctx.fill();
    ctx.restore();
  }
  function kabarcikCiz(ctx, p, u) {
    var a = zarf(u, 0.08, 0.3), r = p.r;
    if (a <= 0.004) return;
    ctx.save(); ctx.translate(p.x, p.y);
    ctx.globalAlpha = a * 0.16; ctx.fillStyle = '#E8F4FF'; ctx.beginPath(); ctx.arc(0, 0, r, 0, 6.283); ctx.fill();
    // yanardöner kenar: renk çok yavaş kayar
    var h = (p.faz * 57 + p.yas * 25) % 360;
    ctx.globalAlpha = a * 0.75; ctx.lineWidth = Math.max(1.5, r * 0.09);
    ctx.strokeStyle = 'hsl(' + (h | 0) + ',70%,80%)'; ctx.beginPath(); ctx.arc(0, 0, r, 0.4, 3.6); ctx.stroke();
    ctx.strokeStyle = 'hsl(' + ((h + 140) % 360 | 0) + ',70%,82%)'; ctx.beginPath(); ctx.arc(0, 0, r, 3.6, 6.683); ctx.stroke();
    ctx.globalAlpha = a * 0.85; ctx.fillStyle = '#FFFFFF';
    ctx.beginPath(); ctx.ellipse(-r * 0.4, -r * 0.42, r * 0.22, r * 0.12, -0.7, 0, 6.283); ctx.fill();
    ctx.globalAlpha = a * 0.5; ctx.beginPath(); ctx.arc(r * 0.45, r * 0.4, r * 0.08, 0, 6.283); ctx.fill();
    ctx.restore();
  }
  function isikCiz(ctx, p, u) {
    // 0 → 0,45: yavaşça açılır; 0,45 → 0,65: durur; sonra 1,2+ sn'de solar. Saydamlık yalnız yumuşak eğrilerle.
    u = Math.min(1, p.yas / p.zemin);   // zemin = gecikmesiz ömür (yas, gecikmede eksiden başlar)
    var ac = Math.min(1, u / 0.45); ac = 1 - (1 - ac) * (1 - ac) * (1 - ac);
    var a = u < 0.65 ? Math.min(1, u / 0.12) : 1 - (u - 0.65) / 0.35;
    a = Math.max(0, Math.min(1, a)); a = a * a * (3 - 2 * a);
    if (a <= 0.004) return;
    var R = p.r * (0.25 + 0.75 * ac), n = p.sek;
    ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.don);
    ctx.globalCompositeOperation = 'lighter';
    if (ISIK) { ctx.globalAlpha = a * 0.3; ctx.drawImage(ISIK, -R * 1.5, -R * 1.5, R * 3, R * 3); }
    for (var k = 0; k < n; k++) {
      var an = k / n * 6.283;
      ctx.save(); ctx.rotate(an);
      ctx.globalAlpha = a * 0.42; ctx.fillStyle = p.renk;
      ctx.beginPath(); ctx.ellipse(0, -R * 0.55, R * 0.2, R * 0.5, 0, 0, 6.283); ctx.fill();
      ctx.globalAlpha = a * 0.5; ctx.fillStyle = p.renk2;
      ctx.beginPath(); ctx.arc(0, -R * 1.08, R * 0.07 + 2, 0, 6.283); ctx.fill();
      ctx.restore();
    }
    ctx.globalAlpha = a * 0.8; ctx.fillStyle = '#FFFBEA';
    ctx.beginPath(); ctx.arc(0, 0, R * 0.16, 0, 6.283); ctx.fill();
    ctx.globalCompositeOperation = 'source-over';
    ctx.restore();
  }
  E.ciz = function (ctx) {
    try {
      if (!ctx) return;
      var k, p, j;
      ctx.save();
      // Parlayan noktaların yumuşak nefes alan ışığı
      if (ISIK) {
        for (j = 0; j < NOKTA; j++) {
          var q = noktalar[j], bekle = saat - q.son;
          if (bekle > 0.6) continue;
          var gir = Math.min(1, (saat - q.bas) / 0.8), cik = 1 - Math.max(0, bekle - 0.15) / 0.45;
          var nf = 0.5 + 0.5 * Math.sin((saat - q.bas) * 2 * Math.PI / 2.6);
          var r = (78 + 12 * nf) * Math.sqrt(q.guc);
          ctx.globalCompositeOperation = 'lighter';
          ctx.globalAlpha = (0.32 + 0.16 * nf) * gir * Math.max(0, cik);
          ctx.drawImage(ISIK, q.x - r, q.y - r, r * 2, r * 2);
          ctx.globalCompositeOperation = 'source-over';
        }
      }
      ctx.globalAlpha = 1;
      for (k = 0; k < MAX; k++) {
        p = havuz[k]; if (!p.ok || p.yas < 0) continue;
        var u = p.yas / p.omur;
        if (p.tur === TUR_PARILTI) {
          var e = Math.sin(Math.PI * u); e = e * e * (3 - 2 * e);
          var rr = p.r * (0.35 + 0.65 * e);
          if (ISIK) { ctx.globalAlpha = 0.5 * e; ctx.drawImage(ISIK, p.x - rr * 1.6, p.y - rr * 1.6, rr * 3.2, rr * 3.2); }
          ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.don * 0.25);
          // sıcak kenar (okunaklılık için), sonra parlak dört köşeli ışıltı, araya kısa çapraz ışınlar
          ctx.globalAlpha = 0.55 * e; ctx.fillStyle = '#F2B84B'; isiltiYol(ctx, rr * 1.12, 0.15); ctx.fill();
          ctx.globalAlpha = e; ctx.fillStyle = p.renk; isiltiYol(ctx, rr, 0.13); ctx.fill();
          ctx.rotate(Math.PI / 4); ctx.globalAlpha = 0.8 * e; isiltiYol(ctx, rr * 0.48, 0.2); ctx.fill();
          ctx.globalAlpha = e; ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.arc(0, 0, rr * 0.16, 0, 6.283); ctx.fill();
          ctx.restore();
        } else if (p.tur === TUR_KONFETI) {
          var ka = Math.min(1, p.yas / 0.12);
          var fl;
          if (p.indi >= 0) { ka *= Math.max(0, 1 - Math.max(0, p.yas - p.indi - 0.9) / 1.3); fl = 0.42 + 0.1 * Math.cos(p.faz); }
          else fl = Math.cos(p.yas * p.cevir + p.faz);
          if (ka <= 0.004) continue;
          var af = fl < 0 ? -fl : fl, on = fl >= 0 || p.indi >= 0;
          ctx.globalAlpha = ka;
          ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.don);
          ctx.scale(1, 0.14 + 0.86 * af);
          ctx.fillStyle = on ? p.renk : p.renk2; ctx.strokeStyle = ctx.fillStyle;
          konfetiYol(ctx, p);
          if (p.sek === 3) ctx.stroke(); else ctx.fill();
          // ışığı yakalama: yüz tam bize döndüğünde yumuşak bir parlama
          if (on && p.indi < 0) {
            var par = af * af; par = par * par * par;
            if (par > 0.02) { ctx.globalAlpha = ka * 0.5 * par; ctx.fillStyle = '#FFFFFF'; ctx.strokeStyle = '#FFFFFF'; if (p.sek === 3) ctx.stroke(); else ctx.fill(); }
          }
          ctx.restore();
        } else if (p.tur === TUR_YILDIZ) {
          var ey = zarf(u, 0.1, 0.45), ry = p.r * (0.7 + 0.3 * Math.sin(Math.PI * Math.min(1, u * 2)));
          ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.don);
          ctx.lineJoin = 'round';
          ctx.globalAlpha = ey * 0.9; ctx.fillStyle = '#C98A1E'; ctx.strokeStyle = '#C98A1E'; ctx.lineWidth = ry * 0.3;
          ctx.save(); ctx.translate(ry * 0.06, ry * 0.12); yildizYol(ctx, ry * 0.92, 0.5); ctx.fill(); ctx.stroke(); ctx.restore();
          ctx.fillStyle = p.renk; ctx.strokeStyle = p.renk; ctx.lineWidth = ry * 0.26; yildizYol(ctx, ry * 0.9, 0.5); ctx.fill(); ctx.stroke();
          ctx.globalAlpha = ey * 0.55; ctx.fillStyle = '#FFFBF2'; ctx.beginPath(); ctx.arc(-ry * 0.18, -ry * 0.22, ry * 0.22, 0, 6.283); ctx.fill();
          ctx.restore();
        } else if (p.tur === TUR_HALKA) {
          if (!HALKA) continue;
          var eh = 1 - u, rh = 40 + 150 * (1 - (1 - u) * (1 - u));
          ctx.globalAlpha = 0.7 * eh * eh;
          ctx.drawImage(HALKA, p.x - rh, p.y - rh, rh * 2, rh * 2);
        } else if (p.tur === TUR_TOZ) {
          if (!PUF) continue;
          var et = zarf(u, 0.12, 0.6), rt = p.r * (0.7 + 0.8 * u);
          ctx.globalAlpha = 0.85 * et;
          ctx.drawImage(PUF, p.x - rt, p.y - rt, rt * 2, rt * 2);
        } else if (p.tur === TUR_BALON) {
          balonCiz(ctx, p, u);
        } else if (p.tur === TUR_FENER) {
          fenerCiz(ctx, p, u);
        } else if (p.tur === TUR_KABARCIK) {
          kabarcikCiz(ctx, p, u);
        } else if (p.tur === TUR_ISIK) {
          isikCiz(ctx, p, u);
        } else if (p.tur === TUR_KALP) {
          var ek = zarf(u, 0.15, 0.4), rk = p.r * (0.8 + 0.2 * Math.sin(p.yas * 5));
          ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(Math.sin(p.yas * 3 + p.faz) * 0.2);
          ctx.globalAlpha = ek; ctx.fillStyle = p.renk; kalpYol(ctx, rk); ctx.fill();
          ctx.globalAlpha = ek * 0.5; ctx.fillStyle = '#FFFBF2'; ctx.beginPath(); ctx.arc(-rk * 0.4, -rk * 0.35, rk * 0.18, 0, 6.283); ctx.fill();
          ctx.restore();
        }
      }
      ctx.restore();
    } catch (e) { hata('EFEKT.ciz', e); try { ctx.restore(); } catch (x) {} }
  };
})(window);
