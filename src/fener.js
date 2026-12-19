/* FENER — el feneriyle arama (PLAN50 §4.3, §7.5).
   Sahne yumuşakça loşlaşır (sıcak lacivert örtü, en çok %50); parmağın altında sıcak bir ışık dairesi (yarıçap 150) gezer,
   parmak kalkınca yerinde kalır. Işık doğru noktanın 120 birim yakınındayken orada küçük bir pırıltı belirip büyür; ışık orada
   toplam 0,7 sn kalınca guncelle() o karede bir kez true döner. Yanlış yerlerde hiçbir şey olmaz. Korkutucu değil; hızlı yanıp sönme yok.
   FENER.ac({hedef:{x,y}, r:150, baslangic:{x,y}}) · kapat() · acik · tasi(x,y) · guncelle(dt) · ciz(ctx,t) · yer() · yardim(n) · yakin()
   Karede büyük nesne/tuval yaratılmaz: gradyanlar bir kez kurulur, çizimde yalnız kaydırılır. Klasik script. */
(function (g) {
  'use strict';
  var TAU = Math.PI * 2, sin = Math.sin, cos = Math.cos, min = Math.min, max = Math.max;
  var ALFA = 0.5, YAKIN = 120, ILGI = 240, SURE = 0.7;
  var F = {
    acik: false,
    _hedef: { x: 800, y: 500 }, _r: 150,
    _x: 800, _y: 500, _hx: 800, _hy: 500,      // ışığın yeri ve parmağın istediği yer
    _bekle: 0, _bulundu: false, _yardim: 0, _acT: -9, _kapaT: -9, _bulT: -9, _saat: 0,
    _gr: null, _grR: 0, _isik: null, _isikR: 0, _parla: null
  };
  function hata(e) { try { if (g.DF && DF.hata) DF.hata('FENER', e); } catch (x) {} }
  function yumusat(k) { k = max(0, min(1, k)); return k * k * (3 - 2 * k); }
  function uzak() { return Math.hypot(F._x - F._hedef.x, F._y - F._hedef.y); }

  F.ac = function (o) {
    try {
      o = o || {};
      var h = o.hedef || { x: 800, y: 500 }, b = o.baslangic || { x: 800, y: 560 };
      F._hedef = { x: +h.x || 0, y: +h.y || 0 };
      F._r = o.r > 40 ? +o.r : 150;
      F._x = F._hx = +b.x || 800; F._y = F._hy = +b.y || 560;
      F._bekle = 0; F._bulundu = false; F._yardim = 0;
      F._acT = F._saat; F._kapaT = -9; F._bulT = -9;
      F.acik = true;
    } catch (e) { hata(e); }
  };
  /* hemen=true: sönme geçişi olmadan (vakadan çıkış / yeni vaka) — karartma bir sonraki ekrana taşınmaz */
  F.kapat = function (hemen) { if (hemen) F._kapaT = -9; else if (F.acik) F._kapaT = F._saat; F.acik = false; };
  F.tasi = function (x, y) {
    if (!F.acik || !isFinite(x) || !isFinite(y)) return;
    F._hx = max(-200, min(1800, x)); F._hy = max(-200, min(1200, y));
  };
  F.yer = function () { return { x: F._x, y: F._y }; };
  F.yardim = function (n) { F._yardim = max(F._yardim, n | 0); };
  F.yakin = function () { return F.acik && uzak() < ILGI; };
  F.bilgi = function () { return { acik: F.acik, x: F._x, y: F._y, hedef: F._hedef, bekle: F._bekle, bulundu: F._bulundu, yardim: F._yardim }; };

  F.guncelle = function (dt) {
    try {
      dt = dt > 0 ? min(dt, 0.1) : 0;
      F._saat += dt;
      if (!F.acik) return false;
      // ışık parmağı yumuşakça ama gecikmesiz izler (kare hızından bağımsız)
      var k = 1 - Math.exp(-dt * 22);
      F._x += (F._hx - F._x) * k; F._y += (F._hy - F._y) * k;
      if (F._bulundu) return false;
      if (uzak() < YAKIN) {
        F._bekle += dt;
        if (F._bekle >= SURE) {
          F._bulundu = true; F._bulT = F._saat;
          try { if (g.EFEKT && EFEKT.parilti) { EFEKT.parilti(F._hedef.x, F._hedef.y, 1.6); } } catch (e) { hata(e); }
          try { if (g.EFEKT && EFEKT.yap) EFEKT.yap('pirilti', F._hedef.x, F._hedef.y, { adet: 6, yay: 110 }); } catch (e) { hata(e); }
          return true;
        }
      }
      return false;
    } catch (e) { hata(e); return false; }
  };

  /* ---------- çizim ---------- */
  function hazirla(ctx, r) {
    if (F._gr && F._grR === r) return;
    // loşluk: ortası saydam, kenara doğru yumuşakça kararır; dışarısı gradyanın son rengiyle dolar
    var g1 = ctx.createRadialGradient(0, 0, r * 0.45, 0, 0, r * 1.12);
    g1.addColorStop(0, 'rgba(30,26,66,0)');
    g1.addColorStop(0.45, 'rgba(30,26,66,' + (ALFA * 0.35) + ')');
    g1.addColorStop(0.8, 'rgba(30,26,66,' + (ALFA * 0.85) + ')');
    g1.addColorStop(1, 'rgba(30,26,66,' + ALFA + ')');
    // ışığın sıcak rengi
    var g2 = ctx.createRadialGradient(0, 0, 0, 0, 0, r);
    g2.addColorStop(0, 'rgba(255,236,170,0.26)');
    g2.addColorStop(0.6, 'rgba(255,214,130,0.13)');
    g2.addColorStop(1, 'rgba(255,200,110,0)');
    // pırıltının halesi (birim yarıçap)
    var g3 = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
    g3.addColorStop(0, 'rgba(255,250,220,0.95)');
    g3.addColorStop(0.35, 'rgba(255,232,150,0.5)');
    g3.addColorStop(1, 'rgba(255,210,110,0)');
    F._gr = g1; F._isik = g2; F._parla = g3; F._grR = r;
  }
  function yildiz(ctx, x, y, s, don, a) {
    if (a <= 0.01 || s <= 0.5) return;
    ctx.save(); ctx.translate(x, y); ctx.globalAlpha *= a;
    ctx.save(); ctx.scale(s * 1.9, s * 1.9); ctx.fillStyle = F._parla; ctx.beginPath(); ctx.arc(0, 0, 1, 0, TAU); ctx.fill(); ctx.restore();
    ctx.rotate(don); ctx.fillStyle = '#FFFBEA';
    ctx.beginPath(); ctx.moveTo(0, -s); ctx.quadraticCurveTo(s * .12, -s * .12, s, 0); ctx.quadraticCurveTo(s * .12, s * .12, 0, s);
    ctx.quadraticCurveTo(-s * .12, s * .12, -s, 0); ctx.quadraticCurveTo(-s * .12, -s * .12, 0, -s); ctx.fill();
    ctx.restore();
  }
  F.ciz = function (ctx, t) {
    try {
      var kapaniyor = !F.acik && F._saat - F._kapaT < 0.45;
      if (!F.acik && !kapaniyor) return;
      t = t || F._saat;
      var r = F._r;
      hazirla(ctx, r);
      // açılış/kapanış/bulunca yumuşak geçiş (yavaş; yanıp sönme yok)
      var a = yumusat((F._saat - F._acT) / 0.6);
      if (kapaniyor) a *= 1 - yumusat((F._saat - F._kapaT) / 0.45);
      var buyu = 1;
      if (F._bulundu) { var b = yumusat((F._saat - F._bulT) / 0.9); a *= 1 - 0.55 * b; buyu = 1 + 0.5 * b; }
      ctx.save();
      // 1) loşluk: görünen alanın tamamı (taşma dahil)
      ctx.globalAlpha = a;
      ctx.save(); ctx.translate(F._x, F._y); ctx.scale(buyu, buyu);
      ctx.fillStyle = F._gr;
      var bx = (-400 - F._x) / buyu, by = (-400 - F._y) / buyu, bw = 2800 / buyu, bh = 1800 / buyu;
      ctx.fillRect(bx, by, bw, bh);
      // 2) sıcak ışık
      ctx.fillStyle = F._isik; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fill();
      ctx.restore();
      ctx.globalAlpha = 1;
      // 3) uzak yardım pırıltısı: 2 sn'de bir yavaşça belirir (karanlıkta da)
      var hx = F._hedef.x, hy = F._hedef.y;
      if (F._yardim >= 2 && !F._bulundu && F.acik) {
        var p = (F._saat % 2) / 2, k = sin(p * Math.PI); k = k * k;
        yildiz(ctx, hx, hy, 16 + 10 * k, t * 0.5, 0.75 * k);
      }
      // 4) yakındaki pırıltı: ışık 120 birim içindeyken belirir, beklendikçe büyür
      if (F.acik || kapaniyor) {
        var d = uzak(), yak = d < YAKIN ? 1 - d / (YAKIN * 1.2) : 0;
        var dolu = min(1, F._bekle / SURE);
        if (F._bulundu) { dolu = 1; yak = 1 - yumusat((F._saat - F._bulT) / 1.2); }
        if (yak > 0 && (dolu > 0 || d < YAKIN)) {
          var s = 14 + 30 * yumusat(dolu) + 3 * sin(t * 3);
          yildiz(ctx, hx, hy, s, t * 0.8, min(1, 0.45 + 0.55 * yak) * a);
          if (dolu > 0.35) yildiz(ctx, hx + 26, hy - 22, s * 0.35, -t, (dolu - 0.35) * yak * a);
        }
      }
      ctx.restore();
    } catch (e) { hata(e); try { ctx.restore(); } catch (x) {} }
  };

  g.FENER = F;
})(typeof window !== 'undefined' ? window : this);
