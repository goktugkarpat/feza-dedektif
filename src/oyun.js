/* OYUN — Dedektif Feza vaka ekranı (SPEC.md › OYUN, "Bir vakanın akışı")
   olay → ara → ele → (ara → ele …) → buldun → bitti. Hiçbir aşama başka bir modülün geri çağrısına muhtaç değildir:
   her bekleyişin SES.sure tabanlı bir yedek zamanlayıcısı vardır. Başka modüller yoksa basit yedek çizimler kullanılır. */
(function (g) {
  'use strict';
  var OYUN = {};
  g.OYUN = OYUN;

  var AYAK = 840, FEZA_X = 150, FEZA_Y = 860, FEZA_BOY = 300, BILBO_X = 300, BILBO_Y = 870;
  var SIRA_SOL = 520, SIRA_SAG = 1440, DOKUN_R = 120;
  var YEDEK_SES = { kedi: 'miyav', ordek: 'vak', kurbaga: 'vrak', fare: 'cik', ayi: 'homur', tavsan: 'hop', kirpi: 'hisir', tilki: 'tiss' };
  var YEDEK_NOKTA = {
    firin: { tezgah: { x: 560, y: 520 }, cuval: { x: 1240, y: 600 }, cati: { x: 980, y: 290 }, kapi: { x: 800, y: 560 }, birikinti: { x: 1100, y: 680 } },
    park: { agac: { x: 1200, y: 330 }, cali: { x: 640, y: 600 }, bank: { x: 980, y: 560 }, birikinti: { x: 1300, y: 680 }, cit: { x: 420, y: 500 } },
    meydan: { cesme: { x: 800, y: 520 }, saat: { x: 1150, y: 300 }, posta: { x: 1350, y: 560 }, birikinti: { x: 700, y: 680 }, fener: { x: 500, y: 380 } }
  };
  var DONGU = { bekle: 3.2, yuru: 0.55, konus: 0.5, sevin: 0.8, kokla: 0.9, kos: 0.45, kaz: 0.5, otur: 3.2 };
  // PLAN50 §6 — VAKALAR.ALANLAR yoksa (eski veri) aynı tablo
  var ALAN_YEDEK = [
    { no: 1, id: 'simit', ilk: 1, son: 10, bitti: 'hepsi_bitti' },
    { no: 2, id: 'iskele', ilk: 11, son: 20, bitti: 'alan2_bitti' },
    { no: 3, id: 'carsi', ilk: 21, son: 30, bitti: 'alan3_bitti' },
    { no: 4, id: 'ada', ilk: 31, son: 40, bitti: 'alan4_bitti' },
    { no: 5, id: 'lunapark', ilk: 41, son: 50, bitti: 'final_bitti' }
  ];

  var S = null;          // vaka durumu
  var oturum = 0;        // her baslat/cik'ta artar; eski geri çağrılar sessizce düşer
  var bolumBayragiKullanildi = false;           // ?bolum=2 yalnız ilk açılışta
  var bitisSayac = 0, ovguBitis = -9, ovguSon = 0; // övgü: ara sıra, art arda iki vakada değil

  /* ---------- küçük yardımcılar ---------- */
  function hata(k, e) { try { g.DF && DF.hata ? DF.hata('OYUN ' + k, e) : console.warn(k, e); } catch (x) {} }
  function Z() { return g.DF ? DF.zaman : 0; }
  function bag(fn) {
    var t = oturum;
    return function () { if (t !== oturum) return; try { return fn && fn.apply(null, arguments); } catch (e) { hata('geri', e); } };
  }
  function tek(fn) { var oldu = false; return function () { if (oldu) return; oldu = true; fn && fn.apply(null, arguments); }; }
  function bekle(sn, fn) { return DF.bekle(sn, bag(fn)); }
  function gecis(sn, fn, bitince) { return DF.gecis(sn, bag(fn), bag(bitince)); }
  function sinir(k) { return k < 0 ? 0 : k > 1 ? 1 : k; }
  function rnd() { return Math.random(); }
  function efekt(ad) { try { if (ad && g.SES && SES.efekt) SES.efekt(ad); } catch (e) { hata('SES.efekt', e); } }
  function fx(ad, a, b, c) { try { if (g.EFEKT && EFEKT[ad]) EFEKT[ad](a, b, c); } catch (e) { hata('EFEKT.' + ad, e); } }
  function konusuyor() { try { return !!(g.SES && SES.konusuyor); } catch (e) { return false; } }
  /* Anlatıcıyı keser: bekleyen bütün isteklerimiz "kesildi" diye işaretlenir (talimat tam duyulmadı sayılır). */
  function sus() {
    if (S && S.istekler) S.istekler.forEach(function (r) { r.kesildi = true; });
    kuyrukBit = 0;
    try { g.SES && SES.sus && SES.sus(); } catch (e) { hata('SES.sus', e); }
  }
  function sure1(k) {
    if (!k) return 0;
    if (k.charAt(0) === '#') return 0.7;
    try { var s = g.SES && SES.sure ? +SES.sure(k) : 0; if (s > 0) return s; } catch (e) {}
    return 2.5;
  }
  function sure(keys) { var t = 0; [].concat(keys).forEach(function (k) { t += sure1(k); }); return t; }

  /* Anlatıcı: SES.soyle sıraya koyar (iki cümle asla üst üste binmez). Her istek kayıt altındadır:
     - cb(r) bir kez çağrılır; r.kesildi → cümle bizim sus() ile kesildi (tam duyulmadı).
     - Sayfa gizlenince (OYUN.duraklat) yarım kalan istekler bekletilir; OYUN.surdur onları baştan, aynı sırayla söyler.
     - Yedek zamanlayıcı sıradaki her şeyin tahmini süresine göre kurulur (sıra arkasındaki cümle erken "bitti" sayılmasın). */
  var kuyrukBit = 0, istekNo = 0;
  function soyle(keys, cb, tur) {
    keys = [].concat(keys).filter(Boolean);
    if (!keys.length) { if (cb) bekle(0.05, function () { cb({ kesildi: false, bos: true }); }); return null; }
    var r = { keys: keys, cb: cb, tur: tur || '', id: ++istekNo, bitti: false, kesildi: false, iptal: null };
    var bit = bag(function () {
      if (r.bitti) return;
      if (S && S.durdu) { r.bekliyor = true; return; }   // gizlenme: sonra baştan söylenecek
      r.bitti = true;
      if (r.iptal) { r.iptal(); r.iptal = null; }
      if (S && S.istekler) { var i = S.istekler.indexOf(r); if (i >= 0) S.istekler.splice(i, 1); }
      if (r.cb) r.cb(r);
    });
    r.bit = bit;
    if (S) S.istekler.push(r);
    gonder(r);
    return r;
  }
  function gonder(r) {
    var t = Z(), tahmin = sure(r.keys);
    kuyrukBit = Math.max(kuyrukBit, t) + tahmin;
    try {
      if (g.SES && SES.soyle) {
        r.iptal = DF.bekle(kuyrukBit - t + 2.5, r.bit);
        SES.soyle(r.keys.length === 1 ? r.keys[0] : r.keys, r.bit);
      } else r.iptal = DF.bekle(Math.max(0.3, tahmin * 0.6), r.bit);
    } catch (e) { hata('SES.soyle', e); r.iptal = DF.bekle(0.5, r.bit); }
  }
  function faz() { return S ? S.bolum + S.asama + S.ipucuNo : ''; }

  /* ---------- veri (PLAN50 §6): yeni VAKALAR yardımcıları yoksa aynı tanımın yerel kopyası ---------- */
  function yeniVeri() { return !!(g.VAKALAR && VAKALAR.etkin && VAKALAR.hatOnce); }
  function tekUyar(s, p) {
    var es;
    if (p.ozellik === 'ayni') { var a = s[p.deger[0]], b = s[p.deger[1]]; es = a != null && a !== false && a === b; }
    else {
      var d = s[p.ozellik];
      es = p.deger === 'var' ? (d !== null && d !== false && d !== undefined)
         : Array.isArray(p.deger) ? p.deger.indexOf(d) >= 0 : d === p.deger;
    }
    return p.degil ? !es : es;
  }
  function uyar(s, ip) {
    if (!ip) return true;
    if (yeniVeri() && VAKALAR.uyar) { try { return !!VAKALAR.uyar(s, ip); } catch (e) { hata('VAKALAR.uyar', e); } }
    return ip.ozellik === 've' && ip.ve ? ip.ve.every(function (p) { return tekUyar(s, p); }) : tekUyar(s, ip);
  }
  function etkin(ips, k) {
    if (yeniVeri()) { try { return VAKALAR.etkin(ips, k); } catch (e) { hata('VAKALAR.etkin', e); } }
    var l = [];
    for (var i = 0; i <= k && i < ips.length; i++) {
      var gecildi = false;
      for (var j = i + 1; j <= k && j < ips.length; j++) if (ips[j].duzelt === i) gecildi = true;
      if (!gecildi) l.push(ips[i]);
    }
    return l;
  }
  function hatOnce(sup, ips, k) {
    if (yeniVeri()) { try { return VAKALAR.hatOnce(sup, ips, k); } catch (e) { hata('VAKALAR.hatOnce', e); } }
    var l = etkin(ips, k).filter(function (p) { return p !== ips[k]; });
    return sup.filter(function (s) { return l.every(function (p) { return uyar(s, p); }); });
  }
  function bolumAl(v, n) {
    if (n === 2 && v.bolum2) {
      if (g.VAKALAR && VAKALAR.bolum) { try { var b = VAKALAR.bolum(v, 2); if (b && b.supheliler) return b; } catch (e) { hata('VAKALAR.bolum', e); } }
      var o = {};
      Object.keys(v.bolum2).forEach(function (k) { o[k] = v.bolum2[k]; });
      ['no', 'alan', 'id', 'esya', 'magdur', 'son', 'kutlama', 'sonFeza'].forEach(function (k) { if (v[k] !== undefined) o[k] = v[k]; });
      return o;
    }
    return v;
  }
  function alanlar() {
    try { if (g.VAKALAR && VAKALAR.ALANLAR && VAKALAR.ALANLAR.length) return VAKALAR.ALANLAR; } catch (e) {}
    return ALAN_YEDEK;
  }
  /* Vakanın mahallesi (deneme vakaları alan:0 → null) */
  function alanBul(v) {
    if (!v) return null;
    var l = alanlar(), i;
    if (v.alan != null) {
      for (i = 0; i < l.length; i++) if (l[i].no === v.alan) return l[i];
      return null;
    }
    for (i = 0; i < l.length; i++) if (v.no >= l[i].ilk && v.no <= l[i].son) return l[i];
    return null;
  }
  function alanNo() { var a = S && alanBul(S.v); return a ? a.no : 0; }
  function alanTamam(a) {
    if (!a) return false;
    var b = (g.DF && DF.kayit && DF.kayit.bitenler) || {};
    for (var i = a.ilk; i <= a.son; i++) if (!b[i]) return false;
    return true;
  }
  function vakaVar(no) { try { return !!(g.VAKALAR && VAKALAR.bul && VAKALAR.bul(no)); } catch (e) { return false; } }
  /* Sıradaki vaka: aynı mahallede no+1; mahallenin sonunda (ya da mahalle şimdi tamamlandıysa) 0 → pano */
  function sonrakiNo() {
    if (!S) return 0;
    var a = alanBul(S.v), no = S.no;
    if (S.alanYeniBitti) return 0;
    if (a) return (no < a.son && vakaVar(no + 1)) ? no + 1 : 0;
    return (no >= 900 && vakaVar(no + 1)) ? no + 1 : 0;   // deneme vakaları
  }
  function bolumBayragi() {
    if (bolumBayragiKullanildi) return false;
    bolumBayragiKullanildi = true;
    try {
      if (g.DF && DF.bayrak && DF.bayrak.bolum != null) return +DF.bayrak.bolum === 2;
      return /(?:^|[?&])bolum=2(?:&|$)/.test(g.location && g.location.search || '');
    } catch (e) { return false; }
  }
  function muzikAc() {
    try {
      if (!g.SES || !SES.muzik) return;
      var a = alanNo();
      if (a < 2) return;                         // DF.ekran('vaka') zaten 'vaka' (= vaka1) çalar
      SES.muzik('vaka' + a);
      if (SES.muzikAdi && !SES.muzikAdi()) SES.muzik('vaka');
    } catch (e) { hata('SES.muzik', e); }
  }
  function fenerVar() { return !!(g.FENER && FENER.ac && FENER.tasi && FENER.guncelle); }
  /* hemen: vakadan çıkışta / yeni vakada sönme geçişi de kalmasın (karartma sonraki ekrana taşınmaz) */
  function fenerKapat(hemen) {
    if (S) { S.fener = false; S.fenerBuldu = false; }
    try { if (g.FENER && FENER.kapat && (FENER.acik || hemen)) FENER.kapat(!!hemen); } catch (e) { hata('FENER.kapat', e); }
  }
  function yeniKarakter() { try { return !!(g.KARAKTER && KARAKTER.TURLER && KARAKTER.TURLER.length > 8); } catch (e) { return false; } }
  /* Yanlış dokunuşta parlayacak özellik(ler): 've' → iki özellik, 'ayni' → iki eşya */
  function vurguOz(ip) {
    if (!ip) return null;
    if (ip.ozellik === 've' && ip.ve) {
      var l = []; ip.ve.forEach(function (p) { if (l.indexOf(p.ozellik) < 0) l.push(p.ozellik); });
      return l.length > 1 ? l : l[0];
    }
    if (ip.ozellik === 'ayni' && Array.isArray(ip.deger)) return ip.deger.slice(0, 2);
    return ip.ozellik;
  }
  /* O anki talimatı söyler; tam duyulursa o aşama için "duyuldu" işaretlenir.
     `anahtar` verilirse (ampul basamakları: ipucu_bak / açık eleme cümlesi) talimatın yerine o söylenir, aynı güvencelerle. */
  function talimatSoyle(kes, anahtar) {
    var k = anahtar || talimat(); if (!k) return;
    if (kes) sus();
    var f = faz(); S.talimatBekliyor = f;
    soyle(k, function (r) {
      if (!S) return;
      if (S.talimatBekliyor === f) S.talimatBekliyor = null;
      if (!r.kesildi) S.talimatDuydu[f] = true;
    }, 'talimat');
  }
  function etkilesim() {
    if (!S || S.durdu) return false;
    if (S.asama === 'ara' || S.asama === 'ele') return !S.mesgul && !buyutecAcik() && !S.yerelBuyutec;
    return S.asama === 'bitti' && !S.gecildi && !(DF.bayrak.oto && DF.bayrak.otoHepsi);
  }
  /* Hem ses bitsin hem de en az `en_az` sn geçsin. */
  function ikisi(enAz, keys, cb) {
    var n = 2, f = function () { if (--n === 0) cb && cb(); };
    soyle(keys, f); bekle(enAz, f);
  }

  function nokta(ad) {
    try {
      if (g.SAHNE && SAHNE.nokta) { var m = SAHNE.nokta(S.sahne); if (m && m[ad] && isFinite(m[ad].x)) return { x: m[ad].x, y: m[ad].y }; }
    } catch (e) { hata('SAHNE.nokta', e); }
    var y = YEDEK_NOKTA[S.sahne] && YEDEK_NOKTA[S.sahne][ad];
    return y ? { x: y.x, y: y.y } : { x: 900, y: 500 };
  }
  /* Sahnenin beş adlandırılmış noktası (serbest arama için) */
  function noktaListe() {
    var m = null;
    try { if (g.SAHNE && SAHNE.nokta) m = SAHNE.nokta(S.sahne); } catch (e) { hata('SAHNE.nokta', e); }
    if (!m) m = YEDEK_NOKTA[S.sahne] || {};
    var l = [];
    Object.keys(m).forEach(function (ad) { var p = m[ad]; if (p && isFinite(p.x) && isFinite(p.y)) l.push({ ad: ad, x: p.x, y: p.y }); });
    return l;
  }
  /* Vaka 1 öğreticidir: doğru nokta parlar, el kendiliğinden gelir. Sonrasında arama serbest, yardım yalnız ampulle. */
  function ogretici() {
    if (!S) return false;
    if (S.v.ogretici != null) return !!S.v.ogretici && S.bolum === 1;
    return S.no === 1 && !(g.VAKALAR && VAKALAR.ALANLAR);     // eski veri: vaka 1
  }
  function aranabilir() {
    if (!S || S.asama !== 'ara' || !S.hedef || S.hedef.tur !== 'nokta' || ogretici() || S.fener) return [];
    return S.noktalar.filter(function (n) { return !S.bitenNokta[n.ad]; });
  }
  function sesi(a) {
    var t = a.s.tur;
    try { if (g.KARAKTER && KARAKTER.SES && KARAKTER.SES[t]) return KARAKTER.SES[t]; } catch (e) {}
    return YEDEK_SES[t];
  }
  function boyu(a) { return (a.s.boy === 'buyuk' ? 250 : 170) * (a.olcek || 1); }
  function kutu(a) {
    var k = null, o = a.olcek || 1;
    try { k = g.KARAKTER && KARAKTER.kutu ? KARAKTER.kutu(a.s) : null; } catch (e) { hata('KARAKTER.kutu', e); }
    var gen = ((k && k.g > 0) ? k.g : (a.s.boy === 'buyuk' ? 200 : 150)) * o;
    var yuk = ((k && k.y > 0) ? k.y : (a.s.boy === 'buyuk' ? 250 : 170)) * o;
    gen = Math.max(gen, 130) + 24; yuk = Math.max(yuk, 150) + 24;
    return { x0: a.x - gen / 2, x1: a.x + gen / 2, y0: a.y - yuk, y1: a.y + 30, h: yuk };
  }
  /* Sıra yerleşimi: kalabalık sıralar (5–6 kişi) Bilbo'dan uzaklaşır, sağa yayılır; 6 kişide iki hafif sıra
     (öndekiler biraz aşağıda, arkadakiler biraz yukarıda) ve hafifçe küçük çizim — herkes tam görünür ve dokunulur. */
  var DIZI = { 1: [960, 960], 2: [760, 1180], 3: [600, 1340], 4: [560, 1400], 5: [580, 1460], 6: [610, 1500] };
  function yuvalar(n) {
    var r = [], d = DIZI[Math.max(1, Math.min(6, n))] || [SIRA_SOL, SIRA_SAG];
    if (n <= 1) return [{ x: d[0], y: AYAK, o: 1 }];
    if (n >= 7) {
      // PLAN50 §4.6: zikzak — 1., 3., 5. … önde (biraz aşağıda), 2., 4. … arkada (biraz yukarıda, küçük)
      var a = n === 7 ? [470, 1500] : [440, 1518];
      for (var j = 0; j < n; j++) {
        var on = j % 2 === 0;
        r.push({ x: a[0] + j * (a[1] - a[0]) / (n - 1), y: on ? AYAK + 18 : AYAK - 50, o: on ? 0.92 : 0.84 });
      }
      return r;
    }
    for (var i = 0; i < n; i++) {
      var x = d[0] + i * (d[1] - d[0]) / (n - 1), y = AYAK, o = 1;
      if (n >= 6) { y = i % 2 ? AYAK - 30 : AYAK + 14; o = i % 2 ? 0.9 : 0.95; }
      r.push({ x: x, y: y, o: o });
    }
    return r;
  }

  /* ---------- aktörler ---------- */
  function aktor(s, x, y) {
    return { s: s, x: x, y: y, olcek: 1, hop: 0, poz: 'bekle', pozBas: Z(), pozSure: 0, yon: 1, soluk: 0, vurgu: null, vurguBit: 0,
             durum: 'sira', gorunur: true, pozIptal: null, gitIptal: null, hayirBit: 0 };
  }
  /* poz: sure verilirse tek seferlik (k 0→1), bitince 'bekle'ye (ya da `sonra`) döner; verilmezse döngü. */
  function poz(a, p, sn, sonra) {
    if (!a) return;
    if (a.pozIptal) { a.pozIptal(); a.pozIptal = null; }
    a.poz = p; a.pozBas = Z(); a.pozSure = sn || 0;
    if (sn) a.pozIptal = bekle(sn, function () { a.pozIptal = null; if (a.poz === p) poz(a, sonra || 'bekle'); });
  }
  function pozK(a) {
    var e = Z() - a.pozBas;
    if (a.pozSure) return sinir(e / a.pozSure);
    var d = DONGU[a.poz] || 1;
    return (e / d) % 1;
  }
  /* git: (x,y)'ye taşı; opt {zipla, sayi, dogrusal, bitince} */
  function git(a, x1, y1, sn, opt) {
    opt = opt || {};
    if (a.gitIptal) { a.gitIptal(); a.gitIptal = null; }
    var x0 = a.x, y0 = a.y;
    a.gitIptal = gecis(sn, function (k) {
      var e = opt.dogrusal ? k : DF.yumusak(k);
      a.x = x0 + (x1 - x0) * e; a.y = y0 + (y1 - y0) * e;
      a.hop = opt.zipla ? opt.zipla * Math.abs(Math.sin(k * Math.PI * (opt.sayi || 3))) : 0;
      if (opt.her) opt.her(k);
    }, function () { a.hop = 0; a.gitIptal = null; a.x = x1; a.y = y1; opt.bitince && opt.bitince(); });
  }
  function siradakiler() { return S.supheliler.filter(function (a) { return a.durum === 'sira'; }).sort(function (p, q) { return p.x - q.x; }); }

  /* ---------- arayüz sarmalayıcıları ---------- */
  function elGoster(x, y) { S.el = { x: x, y: y }; try { g.ARAYUZ && ARAYUZ.el && ARAYUZ.el.goster(x, y); } catch (e) { hata('el.goster', e); } }
  function elGizle() { if (S) { S.el = null; S.elSur = null; } try { g.ARAYUZ && ARAYUZ.el && ARAYUZ.el.gizle(); } catch (e) { hata('el.gizle', e); } }
  function buyutecAcik() { try { return !!(g.ARAYUZ && ARAYUZ.buyutec && ARAYUZ.buyutec.acik); } catch (e) { return false; } }

  /* ---------- akış ---------- */
  OYUN.baslat = function (no) {
    var v = null;
    try { v = g.VAKALAR && VAKALAR.bul(+no); } catch (e) { hata('VAKALAR.bul', e); }
    oturum++;
    sus();
    fenerKapat(true);
    if (!v) { S = null; DF.ekran('pano'); return; }
    DF.ekran('vaka');
    try { g.ARAYUZ && ARAYUZ.defter && ARAYUZ.defter.temizle(); } catch (e) { hata('defter.temizle', e); }
    try { g.ARAYUZ && ARAYUZ.ok && ARAYUZ.ok.gizle(); } catch (e) { hata('ok.gizle', e); }
    var bol = v.bolum2 && bolumBayragi() ? 2 : 1;
    S = {
      v: v, no: v.no, B: v, bolum: bol, bolumSayisi: v.bolum2 ? 2 : 1,
      sahne: v.sahne, asama: 'olay', ipucuNo: 0, bulunan: [], yanlis: 0, mesgul: true,
      supheliler: [],
      magdur: aktor(v.magdur, -200, AYAK),
      kus: null, feza: 'bekle', fezaIptal: null, hedef: null, iz: null, esya: null,
      isik: 0, isikX: 980, isikY: 700, yardimT: 0, yardimSay: 0, el: null, parT: 0, otoT: 0,
      yerelBuyutec: null, yerelBalon: null, yerelOk: false, gecildi: false, ilkEleme: true,
      istekler: [], durdu: false, talimatDuydu: {}, talimatBekliyor: null, baskaT: -1, yonTekrar: false,
      acilis: null, donenler: [], anlatildi: {}, fener: false, fenerBuldu: false, otoSur: null, alanYeniBitti: false,
      // zorluk basamakları (SPEC › "Zorluk ve yardım basamakları")
      basamak: 0, ipucuKullanim: 0, bosArama: 0, bitenNokta: {}, ardisik: 0, ekYardim: false,
      ampulParla: false, hatirla: false, isildaT: -9, kiprT: 0, kiprSay: 0, bilboHatT: 0, ampulOgretT: 0, noktalar: []
    };
    bolumKur(bol);
    muzikAc();
    kuyrukBit = 0;
    elGizle();
    olay();
  };
  /* Bölümün verisi (1: vakanın kendisi, 2: bolum2) ile sahne, sıra, Feza/Bilbo yerleri kurulur. */
  function bolumKur(n) {
    var B = S.B = bolumAl(S.v, n);
    S.bolum = n; S.sahne = B.sahne || S.v.sahne;
    S.ipucuNo = 0; S.bulunan = []; S.bitenNokta = {}; S.hedef = null; S.kus = null; S.iz = null; S.esya = null;
    S.isik = 0; S.mini = null; S.otoSur = null; S.fener = false; S.fenerBuldu = false; S.yerelBuyutec = null;
    S.supheliler = (B.supheliler || []).map(function (s) { var a = aktor(s, 1800, AYAK); a.gorunur = false; a.yon = -1; return a; });
    var cok = S.supheliler.length >= 7;
    S.fx = cok ? 120 : FEZA_X; S.bx = cok ? 262 : BILBO_X;
    S.bilbo = { x: S.bx, y: BILBO_Y, hop: 0, poz: 'otur', pozBas: Z(), pozSure: 0, yon: 1 };
    S.bilboKenar = false;
    S.noktalar = noktaListe();
    try { g.ARAYUZ && ARAYUZ.bolum && ARAYUZ.bolum(n, S.bolumSayisi); } catch (e) { hata('ARAYUZ.bolum', e); }
  }
  function ipuclari() { return (S && S.B && S.B.ipuclari) || []; }

  function fezaPoz(p, sn, sonra) {
    S.feza = p;
    if (S.fezaIptal) { S.fezaIptal(); S.fezaIptal = null; }
    if (sn) S.fezaIptal = bekle(sn, function () { S.fezaIptal = null; S.feza = sonra || 'bekle'; });
  }

  /* 1. olay — açılış: (çekirdeğin iris geçişi) → kayıp eşya ortada büyükçe belirir ve bir an durur
     → mağdur gelir → eşya süzülüp mağdurun düşünce balonuna girer → anlatıcı olayı anlatır. */
  var ACILIS = { x: 800, y: 380, r: 118 };
  function olay() {
    S.asama = 'olay'; S.mesgul = true;
    var m = S.magdur, v = S.v;
    var A = S.acilis = { x: ACILIS.x, y: ACILIS.y, r: ACILIS.r, olcek: 0, alfa: 1, hale: 0 };
    fezaPoz('dusun');
    efekt('pop'); soyle(v.olay);
    gecis(0.38, function (k) { A.olcek = DF.sek(k); A.hale = DF.yumusak(k); });
    m.x = 425; m.yon = 1; poz(m, 'konus');
    bekle(0.56, function () {
      balonAc(m, 1);
      var b = balonYeri(m);
      gecis(0.38, function (k) {
        var e = DF.yumusak(k);
        A.x = ACILIS.x + (b.x - ACILIS.x) * e; A.y = ACILIS.y + (b.y - ACILIS.y) * e - Math.sin(Math.PI*k)*46;
        A.olcek = 1 - e * 0.5; A.alfa = 1 - e;
      }, function () { S.acilis = null; });
    });
    bekle(1.06, olayBitti);
  }
  function balonYeri(m) { return { x: m.x + 150, y: m.y - boyu(m) - 95 }; }
  function acilisCiz(ctx, t) {
    var A = S.acilis; if (!A || A.olcek <= 0.01 || A.alfa <= 0.01) return;
    ctx.save();
    ctx.globalAlpha *= A.alfa;
    if (A.hale > 0.01) {
      var r = A.r * 1.75, nf = 0.92 + 0.08 * Math.sin(t * Math.PI * 2 / 2.2);
      var gr = ctx.createRadialGradient(A.x, A.y, 8, A.x, A.y, r * nf);
      gr.addColorStop(0, 'rgba(255,251,242,' + (0.95 * A.hale).toFixed(3) + ')');
      gr.addColorStop(0.55, 'rgba(255,236,190,' + (0.65 * A.hale).toFixed(3) + ')');
      gr.addColorStop(1, 'rgba(255,214,120,0)');
      ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(A.x, A.y, r * nf, 0, Math.PI * 2); ctx.fill();
    }
    esyaCiz(ctx, S.v.esya, A.x, A.y - 6 * Math.sin(t * 2.2), A.r * A.olcek, t);
    ctx.restore();
  }
  function balonAc(m, sn) {
    var x = m.x + 150, y = m.y - boyu(m) - 95;
    var ciz = function (ctx, cx, cy, r, t) { esyaCiz(ctx, S && S.v.esya, cx, cy, r * 0.72, t); };
    try {
      if (g.ARAYUZ && ARAYUZ.balon) { ARAYUZ.balon(x, y, ciz, sn); return; }
    } catch (e) { hata('ARAYUZ.balon', e); }
    S.yerelBalon = { x: x, y: y, ciz: ciz, bas: Z(), sn: sn };
  }
  function olayBitti() {
    var m = S.magdur;
    poz(m, 'yuru'); m.yon = -1; fezaPoz('bekle');
    git(m, -155, AYAK, 0.87, { zipla: 6, sayi: 3, bitince: function () { m.gorunur = false; poz(m, 'bekle'); } });
    siraGelsin(0.08);
  }
  /* Şüpheliler sağdan zıplayarak yuvalarına gelir, sonra arama başlar. */
  function siraGelsin(gec) {
    var slot = yuvalar(S.supheliler.length);
    S.supheliler.forEach(function (a, i) {
      bekle(gec + i * 0.105, function () {
        a.gorunur = true; a.x = slot[i].x + 86; a.y = slot[i].y; a.yon = -1; a.olcek = slot[i].o;
        poz(a, 'gel', 0.48);
        git(a, slot[i].x, slot[i].y, 0.48, { zipla: 29, sayi: 1, bitince: function () {
          poz(a, 'selam', 0.6); a.yon = 1;
        } });
      });
    });
    bekle(gec + 0.59 + S.supheliler.length * 0.105, ara);
  }
  function ipucu() { return ipuclari()[S.ipucuNo]; }
  function talimat() {
    if (S.asama === 'bitti') return sonrakiNo() ? 'ok_sonraki' : 'ok_pano';
    var ip = ipucu(); if (!ip) return null;
    if (S.asama === 'ara') {
      if (ip.bulus === 'bilbo') return 'bilbo_kokla';
      if (S.fener) return 'fener_ara';
      if (ogretici()) return S.ipucuNo === 0 ? 'ara_1' : 'ara_2';
      if (S.ipucuNo === 0) return S.no >= 4 ? 'ara_serbest_3' : 'ara_serbest_1';
      return 'ara_serbest_2';
    }
    // vaka 1–3: açık cümle ("kırmızı şapkası olmayanlar…"); 4–6: genel cümle, Feza deftere kendisi bakar
    if (S.asama === 'ele') return S.no >= 4 ? (S.ipucuNo % 2 ? 'ele_genel_2' : 'ele_genel_1') : ip.ele;
    return null;
  }

  /* 2. ara */
  function ara() {
    var ip = ipucu();
    S.asama = 'ara'; S.mesgul = false; S.yardimT = 0; S.yardimSay = 0; S.otoT = 0; S.durtT = 0; elGizle();
    yardimSifirla();
    // her arama adımında noktalar yeniden aranabilir; yalnız ipucu zaten bulunmuş noktalar boş kalır
    S.bitenNokta = {};
    S.bulunan.forEach(function (b) { if (b.nokta && b.nokta !== ip.nokta) S.bitenNokta[b.nokta] = true; });
    S.fener = false; S.fenerBuldu = false;
    if (ip.bulus === 'bilbo') {
      S.hedef = { x: S.bx, y: BILBO_Y - 55, r: 110, tur: 'bilbo' };
      // öğreticide burnu havada sürekli koklar; sonra yalnız ara sıra kıpırdanıp koklar (guncelle)
      if (ogretici()) bilboPoz('kokla'); else { bilboPoz('otur'); S.kiprT = 1.5; S.kiprSay = 0; }
    } else {
      var n = nokta(ip.nokta);
      S.hedef = { x: n.x, y: n.y, r: 95, tur: 'nokta' };
      // öğreticide parlayan nokta açıkta kalsın diye yakındakiler yana açılır; serbest aramada (§4.7) bütün
      // aranabilir noktaların önü açılır — böylece hangisinin doğru olduğu belli olmaz
      if (ogretici()) yerAc([n]);
      else yerAc(S.noktalar.filter(function (q) { return !S.bitenNokta[q.ad]; }), true);
      // Tanık kuş doğru noktayı ele vermesin: yalnız öğreticide önceden konar; serbest aramada nokta bulununca uçup gelir (incele)
      if ((ip.bulus === 'tanik' || ip.bulus === 'ses') && ogretici()) kusGel(n);
      // el feneriyle arama (§4.3): FENER yoksa fotoğraflı serbest arama
      if (ip.ara === 'fener' && !ogretici() && fenerVar()) {
        try {
          FENER.ac({ hedef: { x: n.x, y: n.y }, r: 150, baslangic: { x: 800, y: 470 } });
          S.fener = true;
        } catch (e) { hata('FENER.ac', e); S.fener = false; }
      }
    }
    // Feza önce yeni ipucunu gösterir, sonra düşünerek arar
    fezaPoz('goster', 1.2, 'dusun');
    if (S.fener) { efekt('fenerac'); talimatSoyle(); return; }
    S.talimatDuydu[faz()] = true;
    if (ip.bulus === 'bilbo') {
      bilboPoz('kokla',1.3,'otur');
      if (!konusuyor()) talimatSoyle();
    }
  }

  /* Parlayan nokta kimsenin arkasında kalmasın: yakın şüpheliler yana açılır, Bilbo bir adım sola-öne geçer. */
  function cakisir(n, x0, x1, y0, y1, pay) {
    var cx = Math.max(x0, Math.min(n.x, x1)), cy = Math.max(y0, Math.min(n.y, y1));
    return Math.hypot(n.x - cx, n.y - cy) < pay;
  }
  function yerAc(liste, serbest) {
    // öğreticide parlayan halenin hepsi açıkta kalsın (geniş pay); serbest aramada noktanın dokunulur kısmı yeter
    var PAY = serbest ? 46 : 88;
    if (!liste || !liste.length) return;
    var l = siradakiler(), hx = [], hw = [], cek = [];
    l.forEach(function (a, i) {
      var k = kutu(a), yari = (k.x1 - k.x0) / 2 - 12, x = a.x;
      // iki tur: bir noktadan kaçan, öteki noktanın önüne düşmesin
      for (var tur = 0; tur < 2; tur++) liste.forEach(function (n) {
        if (!cakisir(n, x - yari, x + yari, a.y - k.h + 12, a.y, PAY)) return;
        var sag = x >= n.x, hedefX = sag ? n.x + PAY + yari : n.x - PAY - yari;
        x += Math.max(-150, Math.min(150, hedefX - x));
      });
      hw[i] = yari; hx[i] = Math.max(400, Math.min(1592 - yari * 0.8, x)); cek[i] = Math.abs(hx[i] - a.x) >= 2;
    });
    var cap = cek.slice();     // noktadan kaçanlar (çapa): itilmez, komşuları itilir
    // yana çekilen biri komşusunun üstüne binmesin: komşu da aynı yöne kayar (kenarlarda sınırlı)
    for (var tekrar = 0; tekrar < 12; tekrar++) {
      var degisti = false;
      for (var i = 0; i + 1 < l.length; i++) {
        var ayriSira = Math.abs(l[i].y - l[i + 1].y) > 30;
        if (!cek[i] && !cek[i + 1]) continue;                 // yerinden oynamayanların düzeni aynen kalır
        var en = Math.min((hw[i] + hw[i + 1]) * (ayriSira ? 0.85 : 0.95), l[i + 1].x - l[i].x);
        var ac = en - (hx[i + 1] - hx[i]);
        if (ac <= 1) continue;
        degisti = true;
        var sol = cap[i] && !cap[i + 1] ? 0 : !cap[i] && cap[i + 1] ? 1 : 0.5;
        hx[i] = Math.max(400, hx[i] - ac * sol); hx[i + 1] = Math.min(Math.max(l[i + 1].x, 1592 - hw[i + 1] * 0.8), hx[i + 1] + ac * (1 - sol));
        cek[i] = cek[i] || sol > 0; cek[i + 1] = cek[i + 1] || sol < 1;
      }
      if (!degisti) break;
    }
    // son güvence: kalabalık sırada iki uçtaki noktalar arasında sıkışan biri komşusunun arkasında kaybolmasın
    // (vaka 35: ördek kaplumbağanın tam arkasında kalıyordu). Gerekirse bir arama noktasının önüne biraz taşar;
    // noktanın dokunulacak kısmı yine açıkta kalır, ama her şüpheli mutlaka görünür.
    function enAz(i) { return (hw[i - 1] + hw[i]) * (Math.abs(l[i - 1].y - l[i].y) > 30 ? 0.72 : 0.9); }
    for (var i2 = 1; i2 < l.length; i2++) if (hx[i2] - hx[i2 - 1] < enAz(i2)) hx[i2] = hx[i2 - 1] + enAz(i2);
    for (var i3 = l.length - 1; i3 >= 0; i3--) {
      var sinir = i3 === l.length - 1 ? 1592 - hw[i3] * 0.8 : hx[i3 + 1] - enAz(i3 + 1);
      if (hx[i3] > sinir) hx[i3] = Math.max(400, sinir);
    }
    l.forEach(function (a, i) {
      var d = hx[i] - a.x;
      if (Math.abs(d) < 2) return;
      a.yon = d < 0 ? -1 : 1; poz(a, 'yuru');
      git(a, hx[i], a.y, 0.8, { zipla: 10, sayi: 2, bitince: function () { a.yon = 1; poz(a, 'bekle'); } });
    });
    var b = S.bilbo;
    if (liste.some(function (n) { return cakisir(n, b.x - 70, b.x + 165, b.y - 215, b.y, PAY); })) {
      S.bilboKenar = true;
      b.yon = -1; bilboPoz('kos');
      git(b, S.bx - 60, BILBO_Y + 95, 0.9, { zipla: 8, sayi: 3, bitince: function () { b.yon = 1; bilboPoz('otur'); } });
    }
  }
  /* Sıra yeniden düzenli yuvalarına; Bilbo yerine. */
  function yerlestir(sn) {
    var l = siradakiler(), slot = yuvalar(l.length);
    l.forEach(function (a, i) {
      var y = slot[i];
      if (Math.abs(a.x - y.x) < 2 && Math.abs(a.y - y.y) < 2) return;
      a.yon = y.x < a.x ? -1 : 1; poz(a, 'yuru');
      var o0 = a.olcek;
      git(a, y.x, y.y, sn || 1.1, { zipla: 14, sayi: 3, her: function (k) { a.olcek = o0 + (y.o - o0) * k; }, bitince: function () { a.yon = 1; poz(a, 'bekle'); } });
    });
    var b = S.bilbo;
    if (S.bilboKenar && !S.iz) {
      S.bilboKenar = false;
      b.yon = 1; bilboPoz('kos');
      git(b, S.bx, BILBO_Y, 0.9, { zipla: 8, sayi: 3, bitince: function () { b.yon = 1; bilboPoz('otur'); } });
    }
  }
  function bilboPoz(p, sn, sonra) {
    var b = S.bilbo; b.poz = p; b.pozBas = Z(); b.pozSure = sn || 0;
    if (b.iptal) { b.iptal(); b.iptal = null; }
    if (sn) b.iptal = bekle(sn, function () { b.iptal = null; if (b.poz === p) bilboPoz(sonra || 'otur'); });
  }

  function kusGel(n) {
    var k = { x: n.x + 520, y: n.y - 420, hop: 0, poz: 'sevin', pozBas: Z(), pozSure: 0, yon: -1, soluk: 0, inis: true };
    S.kus = k;
    var x0 = k.x, y0 = k.y;
    gecis(1.5, function (t) {
      var e = DF.yumusak(t);
      k.x = x0 + (n.x - x0) * e; k.y = y0 + (n.y - y0) * e - Math.sin(Math.PI * t) * 60;
    }, function () { k.x = n.x; k.y = n.y; k.inis = false; k.poz = 'otur'; k.pozBas = Z(); efekt('cik'); });
  }
  function kusGit() {
    var k = S.kus; if (!k || k.gidiyor) return;
    k.gidiyor = true; k.poz = 'sevin'; k.pozBas = Z(); k.yon = 1;
    var x0 = k.x, y0 = k.y;
    gecis(1.6, function (t) {
      var e = DF.yumusak(t);
      k.x = x0 + 600 * e; k.y = y0 - 520 * e + Math.sin(Math.PI * t) * -40; k.soluk = sinir((t - 0.6) / 0.4);
    }, function () { if (S.kus === k) S.kus = null; });
  }

  function dokunAra(x, y) {
    var h = S.hedef; if (!h) return;
    var cx = h.x, cy = h.tur === 'bilbo' ? BILBO_Y - 55 : h.y;
    var isabet = Math.hypot(x - cx, y - cy) <= Math.max(DOKUN_R, h.r + 20);
    if (S.fener) {
      // fenerde dokunuş ışığı oraya taşır; bulmak ışığın orada durmasıyla olur (guncelle)
      S.talimatDuydu[faz()] = true;
      try { FENER.tasi(x, y); } catch (e) { hata('FENER.tasi', e); }
      return;
    }
    if (!ogretici()) {
      if (h.tur === 'bilbo') {
        // Bilbo ipucunda noktalar aranmaz: "Bilbo'nun burnunu izleyelim"
        if (!isabet) { if (yakinNokta(x, y, true)) bilboHatirlat(); return; }
      } else {
        var n = yakinNokta(x, y, false); if (!n) return;
        S.talimatDuydu[faz()] = true;            // çocuk aramaya başladı: talimat yeniden dayatılmaz
        if (n.ad !== ipucu().nokta) { bosAra(n); return; }
      }
    } else if (!isabet) return;
    noktaBuldu();
  }
  /* Doğru yer bulundu (dokunuş, Bilbo ya da fener): masa oyunu varsa o, yoksa doğrudan büyüteç. */
  function noktaBuldu() {
    S.mesgul = true; S.hedef = null; elGizle();
    yardimSifirla();
    if (konusuyor()) sus();          // çocuk zaten buldu: talimatı sürdürmeye gerek yok
    efekt('dokun');
    var ip = ipucu();
    S.mini = miniYap(ip);
    if (S.mini) {
      S.asama = 'incele'; S.mesgul = false; S.otoT = 0; S.otoSur = null;
      miniAnlat();
    } else bulgu(ip);
  }
  function miniYap(ip) {
    if (!g.MERCEK || !MERCEK.make) return null;
    try {
      // yeni sözleşme: MERCEK.make(v, i, ip) (turVar ile tanınır); eskisi vaka numarası bekler
      return (MERCEK.turVar ? MERCEK.make(S.B, S.ipucuNo, ip) : MERCEK.make(S.no, S.ipucuNo, ip)) || null;
    } catch (e) { hata('MERCEK.make', e); return null; }
  }

  function miniAnlat(){
    var o = S.mini;
    if (!o) return;
    sus();
    soyle(o.sfx ? [o.soz, '#' + o.sfx] : o.soz);
  }
  function miniDokun(x,y,move) {
    var o = S.mini;
    if (!o || o.done) return;
    var r = 0;
    try { r = MERCEK.tap(o,x,y,move); } catch (e) { hata('MERCEK.tap', e); return; }
    miniSonuc(r, x, y);
  }
  /* Masa oyunu dönüş kodu: 0 bir şey yok · 2 doğru ara adım · 1 bitti · −1 yanlış (yumuşak) · 3 sesi yeniden çal */
  function miniSonuc(r, x, y) {
    var o = S.mini;
    if (!r || !o) return;
    elGizle(); S.elSur = null; S.yardimT=0;
    if (r===3) { sus(); efekt(o.sfx); return; }
    if (r<0) {
      var hs = null;
      try { if (o.sfx && o.list && g.KARAKTER && KARAKTER.SES) hs = KARAKTER.SES[o.list[o.which]]; } catch (e) {}
      efekt(hs || 'hayir'); return;
    }
    // kendi sesini çalan masa oyunlarında (tak/klik/netle/kilit…) ev sahibi aynı anda ikinci bir ses çalmaz
    if (!(KENDI_SES[o.type] && KENDI_SES[o.type].indexOf(r) >= 0)) efekt(r===1?'bul':'dokun');
    if (isFinite(x) && isFinite(y)) fx('parilti',x,y,0.45);
    if (r===1) {
      S.mesgul=true; S.otoSur = null; S.elSur = null;
      if (o.sfx) { S.dinledi = true; efekt(o.sfx); }
      sus();
      // eklenti bitiş gösterisini (kapak açılır, görüntü netleşir…) o.bekle kadar gösterir; en çok 1.6 sn
      var bk = o.type==='yol' ? 0.46 : (o.bekle > 0 ? Math.min(1.6, o.bekle) : 0.36);
      if (MASA_SEVINC[o.type]) bk = Math.max(bk, MASA_SEVINC[o.type]);
      bekle(bk,function(){
        S.mini=null; S.asama='ara'; yardimSifirla(); bulgu(ipucu());
      });
    }
  }
  // dönüş kodu → eklentinin kendi çaldığı ses (ev sahibi ayrıca 'dokun'/'bul' çalmaz)
  var KENDI_SES = { yapboz: [1, 2], fark: [1, 2], sandik: [1, 2], net: [1] };
  // bitiş gösterisi olan eklentiler: kapanmadan önce en az bu kadar görünsün
  var MASA_SEVINC = { yapboz: 1.0, fark: 0.9, golge: 1.0 };
  OYUN.surukle=function(x,y){
    if (!S || S.durdu) return;
    try {
      if (S.mini) miniDokun(x,y,true);
      else if (S.fener && S.asama === 'ara' && !S.mesgul) { S.talimatDuydu[faz()] = true; FENER.tasi(x, y); }
    } catch (e) { hata('surukle', e); }
  };
  /* Parmak kalktı: sürüklemeli masa oyunları bırakılan yeri öğrenir (fenerde ışık yerinde kalır). */
  OYUN.birak = function (x, y) {
    if (!S || S.durdu) return;
    try {
      var o = S.mini;
      if (o && !o.done && g.MERCEK && MERCEK.release) miniSonuc(MERCEK.release(o, x, y), x, y);
    } catch (e) { hata('birak', e); }
  };
  /* Fenerin ışığı doğru yerde yeterince kaldı */
  function fenerBuldu() {
    var h = S.hedef;
    fenerKapat();
    if (h) fx('parilti', h.x, h.y, 1);
    noktaBuldu();
  }
  function bulgu(ip) {
    if (ip.bulus === 'bilbo') bilboIz(ip);
    else incele(ip, nokta(ip.nokta));
  }

  /* En yakın aranabilir nokta (dokunma yarıçapı içinde). hepsi: bitmişler de sayılır. */
  function yakinNokta(x, y, hepsi) {
    var en = null, d = DOKUN_R;
    S.noktalar.forEach(function (n) {
      if (!hepsi && S.bitenNokta[n.ad]) return;
      var dd = Math.hypot(x - n.x, y - n.y);
      if (dd <= d) { d = dd; en = n; }
    });
    return en;
  }
  /* Yardım basamağı ve uzun bekleyiş sayaçları: yeni adımda ve her doğru dokunuştan sonra sıfırlanır. */
  function yardimSifirla() {
    if (!S) return;
    S.basamak = 0; S.ardisik = 0; S.hatirla = false; S.ampulParla = false; S.yardimT = 0;
  }
  /* Boş nokta: küçük büyüteç kısa görünür (içinde yalnız oranın yüzeyi), bir yaprak süzülür, toz kalkar,
     Feza omuz silker ("dusun"), anlatıcı tatlı bir "burası boş" der; nokta söner. Ceza yok. */
  var bosSira = 0;
  function bosAra(n) {
    S.mesgul = true; S.bitenNokta[n.ad] = true; S.bosArama++;
    efekt('dokun'); fezaPoz('dusun', 2.6, 'bekle');
    var bitti = tek(bag(function () { S.mesgul = false; }));
    var acildi = false;
    try { if (g.ARAYUZ && ARAYUZ.buyutec && ARAYUZ.buyutec.bos) { ARAYUZ.buyutec.bos({ x: n.x, y: n.y }, bitti); acildi = true; } } catch (e) { hata('buyutec.bos', e); }
    bekle(acildi ? 2.6 : 1.4, bitti);          // yedek
    bekle(0.55, function () { fx('toz', n.x - 18, n.y + 26); });
    bekle(0.8, function () { fx('toz', n.x + 22, n.y + 30); });
    if (S.bosArama === 1 && !konusuyor()) {
      bosSira = (bosSira % 3) + 1; soyle('bos_' + bosSira);
    }
  }
  /* Bilbo ipucunda başka yere dokunulursa: Bilbo burnunu kaldırıp koklar, anlatıcı "Bilbo'ya dokun" der (sık değil). */
  function bilboHatirlat() {
    if (Z() < S.bilboHatT) return;
    S.bilboHatT = Z() + 3.2;
    efekt('kokla'); bilboPoz('kokla', 1.6, 'otur'); fezaPoz('dusun', 2.0, 'bekle');
    if (!S.talimatBekliyor) talimatSoyle(true);
  }

  /* Büyüteç → anlatıcı → kart deftere */
  function incele(ip, n) {
    efekt('bul'); fezaPoz('sasir');
    fx('parilti', n.x, n.y, 1);
    if ((ip.bulus === 'tanik' || ip.bulus === 'ses') && !S.kus) kusGel(n);
    if (S.kus && !S.kus.inis) { S.kus.poz = 'konus'; S.kus.pozBas = Z(); }
    var kartBitti = tek(bag(function () {
      if (S.kus) { S.kus.poz = 'otur'; S.kus.pozBas = Z(); }
      S.yerelBuyutec = null;
      if (ip.duzelt != null && isFinite(ip.duzelt)) { duzeltDon(ip, +ip.duzelt); return; }
      try { g.ARAYUZ && ARAYUZ.defter && ARAYUZ.defter.ekle(ip); } catch (e) { hata('defter.ekle', e); }
      S.bulunan.push(ip);
      fezaPoz('bekle');
      if (ogretici() && g.ARAYUZ && ARAYUZ.defter) ARAYUZ.defter.vurgula();
      ele();
    }));
    var acildi = false;
    try {
      if (g.ARAYUZ && ARAYUZ.buyutec && ARAYUZ.buyutec.ac) { ARAYUZ.buyutec.ac(ip, { x: n.x, y: n.y }, kartBitti); acildi = true; }
    } catch (e) { hata('buyutec.ac', e); }
    if (!acildi) S.yerelBuyutec = { ip: ip, x: n.x, y: n.y, bas: Z(), kapan: 0 };
    bekle(0.15, function () {
      if (!S.dinledi) soyle(ip.ses);
      S.dinledi = false;
      bekle(0.95, function () {
        var kapandi = false;
        try { if (acildi && ARAYUZ.buyutec.kapat) { ARAYUZ.buyutec.kapat(); kapandi = true; } } catch (e) { hata('buyutec.kapat', e); }
        if (!kapandi && S.yerelBuyutec) S.yerelBuyutec.kapan = Z();
        bekle(kapandi ? 3.2 : 0.9, function () {
          if (buyutecAcik()) { try { ARAYUZ.buyutec.kapat(); } catch (e) { hata('buyutec.kapat2', e); } }
          kartBitti();
        });
      });
    });
  }

  /* Bilbo koku izi: eğri, noktalı iz → burnu yerde koşar → kazar → ipucu çıkar */
  function bez(p, t) {
    var u = 1 - t;
    return { x: u * u * u * p[0].x + 3 * u * u * t * p[1].x + 3 * u * t * t * p[2].x + t * t * t * p[3].x,
             y: u * u * u * p[0].y + 3 * u * u * t * p[1].y + 3 * u * t * t * p[2].y + t * t * t * p[3].y };
  }
  function bilboIz(ip) {
    var n = nokta(ip.nokta), b = S.bilbo;
    var hx = n.x - 70, hy = Math.min(n.y + 40, 760);
    var p = [{ x: b.x + 30, y: b.y }, { x: b.x + 340, y: b.y + 30 }, { x: hx - 300, y: hy + 170 }, { x: hx, y: hy }];
    S.iz = { p: p, acik: 0, bilbo: 0, soluk: 0 };
    efekt('kokla'); bilboPoz('kokla'); fezaPoz('goster');
    fx('parilti', b.x, b.y - 60, 0.7);
    gecis(0.35, function (k) { S.iz.acik = DF.yumusak(k); }, function () {
      var koklandi = false;
      gecis(1.15, function (k) {
        var e = DF.yumusak(k), q = bez(p, e), q2 = bez(p, Math.min(1, e + 0.01));
        b.x = q.x; b.y = q.y; b.yon = q2.x >= q.x ? 1 : -1; S.iz.bilbo = e;
        b.hop = 5 * Math.abs(Math.sin(k * Math.PI * 9));
        if (!koklandi && k > 0.5) { koklandi = true; efekt('kokla'); }
      }, function () {
        b.hop = 0; b.yon = 1; bilboPoz('kaz'); efekt('kaz');
        fx('toz', hx + 40, hy); bekle(0.5, function () { fx('toz', hx + 50, hy); efekt('kaz'); });
        bekle(0.64, function () {
          efekt('pop'); fx('parilti', n.x, n.y, 1.2);
          bilboPoz('sevin', 1.2, 'otur');
          incele(ip, n);
          bilboDon();
        });
      });
    });
  }
  function bilboDon() {
    var b = S.bilbo;
    bekle(0.32, function () {
      var x0 = b.x;
      b.yon = S.bx < x0 ? -1 : 1; bilboPoz('kos');
      gecis(1.0, function (k) { if (S.iz) S.iz.soluk = k; }, function () { S.iz = null; });
      git(b, S.bx, BILBO_Y, 0.88, { zipla: 10, sayi: 6, bitince: function () { b.yon = 1; bilboPoz('sevin', 1.0, 'otur'); } });
    });
  }

  /* 3. ele */
  function uymayanlar(ip) { return siradakiler().filter(function (b) { return !uyar(b.s, ip); }); }
  function ele() {
    var ip = ipucu();
    S.asama = 'ele'; S.mesgul = true; S.yardimT = 0; S.yardimSay = 0; S.otoT = 0; S.ilkEleme = true; S.durtT = 0; S.baskaT = -1;
    yardimSifirla();
    yerlestir(0.8);
    S.mesgul = false; S.talimatDuydu[faz()] = true;
    fezaPoz('goster', 1.1, 'dusun'); kusGit();
    if (ogretici()) talimatSoyle();
    else if (ip.anlat && !S.anlatildi[S.bolum + '_' + S.ipucuNo]) {
      // yeni bir düşünce biçimi ilk kez geliyor: açık eleme cümlesi kendiliğinden bir kez
      S.anlatildi[S.bolum + '_' + S.ipucuNo] = true;
      talimatSoyle(false, ip.ele);
    }
    defterOgret();
    if (!uymayanlar(ip).length) { S.mesgul = true; bekle(0.4, kapanis); }
  }
  /* 11. vakadan sonra, 3+ ipuçlu bir vakanın ilk elemesinde bir kez (bütün oyunda bir kez): "Unutursan deftere dokun." */
  function defterOgret() {
    try {
      if (ogretici() || S.no < 11 || S.bolum !== 1 || S.ipucuNo !== 0 || ipuclari().length < 3) return;
      var k = DF.kayit || (DF.kayit = { bitenler: {} });
      k.gorulen = k.gorulen || {};
      if (k.gorulen.defter) return;
      k.gorulen.defter = true;
      try { DF.kaydet && DF.kaydet(); } catch (e) { hata('kaydet', e); }
      soyle('defter_ogren');
    } catch (e) { hata('defterOgret', e); }
  }
  /* Yanıltan ipucu düzeltildi (§4.2): defterde eski kart yenisine döner, yanlışlıkla evine gidenler sevinçle geri gelir,
     sonra yeni ipucuyla eleme. Kimse suçlanmaz. (Cümle: ip.ses → … 'duzelt_don' — veride.) */
  function duzeltDon(ip, j) {
    var eski = ipuclari()[j];
    var i = S.bulunan.indexOf(eski); if (i < 0) i = Math.min(j, S.bulunan.length);
    S.bulunan[i] = ip;
    var cevrildi = false;
    try { if (g.ARAYUZ && ARAYUZ.defter && ARAYUZ.defter.degistir) { ARAYUZ.defter.degistir(j, ip); cevrildi = true; } } catch (e) { hata('defter.degistir', e); }
    if (!cevrildi) {
      try {
        if (g.ARAYUZ && ARAYUZ.defter) { ARAYUZ.defter.temizle(); S.bulunan.forEach(function (b) { ARAYUZ.defter.ekle(b); }); }
      } catch (e) { hata('defter.yenile', e); }
    }
    fezaPoz('sevin', 1.4, 'bekle'); bilboPoz('sevin', 1.2, 'otur');
    var don = {};
    hatOnce(S.B.supheliler, ipuclari(), S.ipucuNo).forEach(function (s) { don[s.id] = true; });
    var gelen = S.supheliler.filter(function (a) { return (a.durum === 'gitti' || a.durum === 'gidiyor') && don[a.s.id]; });
    S.donenler = gelen.map(function (a) { return a.s.id; });
    if (gelen.length) {
      efekt('geri');
      gelen.forEach(function (a, k) {
        if (a.gitIptal) { a.gitIptal(); a.gitIptal = null; }
        a.durum = 'sira'; a.gorunur = true; a.vurgu = null; a.hop = 0;
        a.x = 1700 + k * 110; a.y = AYAK; a.olcek = 0.92; a.yon = -1;
      });
      // herkes yeni sırasına zıplayarak yerleşir (dönenler sağdan gelir)
      yerlestir(1.25);
      gelen.forEach(function (a, k) {
        bekle(1.3 + k * 0.08, function () { if (a.durum === 'sira') { poz(a, 'sevin', 1.0); fx('parilti', a.x, a.y - boyu(a) * 0.7, 0.5); } });
      });
    }
    bekle(gelen.length ? 2.1 : 0.4, ele);
  }

  function vurulan(x, y) {
    var en = null, d = 1e9;
    siradakiler().forEach(function (a) {
      var k = kutu(a);
      if (x >= k.x0 && x <= k.x1 && y >= k.y0 && y <= k.y1) { var dd = Math.abs(x - a.x) + Math.abs(y - (a.y - k.h / 2)) * 0.25; if (dd < d) { d = dd; en = a; } }
    });
    return en;
  }
  function dokunEle(x, y) {
    var a = vurulan(x, y); if (!a) return;
    var ip = ipucu();
    if (!uyar(a.s, ip)) elemeYap(a, ip); else yanlisDokunus(a, ip);
  }
  var temizSira = 0, baskaSira = 0;
  function baskaSoyle() { baskaSira = (baskaSira % 3) + 1; S.baskaDedi = true; soyle('baska_' + baskaSira); }
  function elemeYap(a, ip) {
    a.durum = 'gidiyor'; a.vurgu = null;
    S.yardimT = 0; S.yardimSay = 0; elGizle();
    yardimSifirla();
    efekt(sesi(a)); poz(a, 'selam', 1.0); a.yon = -1;
    fx('parilti', a.x, a.y - boyu(a) * 0.6, 0.6);
    fezaPoz('sevin', 1.0, 'dusun');
    var kalan = uymayanlar(ip).length;
    if (kalan) {
      // hızlı dokunuşlarda ara sıra kısa bir söz; çocuk durursa (guncelle) "Başka kim uymuyor?"
      S.baskaT = 0; S.baskaDedi = false;
      if (!konusuyor()) {
        var r = rnd();
        if (S.ilkEleme || r < 0.25) { temizSira = (temizSira % 3) + 1; soyle('temiz_' + temizSira); }
        else if (r < 0.5) baskaSoyle();
      }
    } else S.baskaT = -1;
    S.ilkEleme = false;
    bekle(0.26, function () {
      a.yon = 1; poz(a, 'yuru'); efekt('gec');
      var d = 1820 - a.x;
      git(a, 1820, AYAK + 28, 0.24 + d / 1050, { dogrusal: true, zipla: 7, sayi: Math.max(3, Math.round(d / 85)), bitince: function () { a.durum = 'gitti'; a.gorunur = false; } });
    });
    if (!kalan) { S.mesgul = true; elGizle(); bekle(0.32, kapanis); }
  }
  var kalsinSira = 0;
  function yanlisDokunus(a, ip) {
    if (a.hayirBit > Z()) return;
    S.yanlis++; S.ardisik++;
    a.hayirBit = Z() + 1.3;
    poz(a, 'hayir', 1.3);
    efekt('hayir'); fezaPoz('dusun');
    if (ogretici()) S.yardimT = Math.min(S.yardimT, 3);
    // uyan özelliğin parlaması (ve defter kartının "şuna bak"ı): öğreticide hep, sonra yalnız ardışık ikinci yanlışta
    if (ogretici() || S.ardisik >= 2) {
      a.vurgu = vurguOz(ip); a.vurguBas = Z(); a.vurguBit = Z() + 2.8;
      try { g.ARAYUZ && ARAYUZ.defter && ARAYUZ.defter.vurgula && ARAYUZ.defter.vurgula(); } catch (e) { hata('defter.vurgula', e); }
    }
    // art arda yanlış dokunuşlarda anlatıcı kendini kesip durmasın
    if (S.kalsinBit && Z() < S.kalsinBit) return;
    // talimat sürüyorsa kesilmez (çocuk henüz duymadı): görsel "hayır" + parlayan özellik yeter
    if (S.talimatBekliyor || konusuyor()) return;
    S.kalsinBit = Z() + 2.4;
    if (konusuyor()) sus();          // yalnız kısa sözler (temiz/başka/kalsın) kesilebilir
    kalsinSira = (kalsinSira % 2) + 1;
    soyle('kalsin_' + kalsinSira);
  }

  /* Yardım anında gitmesi gerekenler sırayla hafifçe zıplar (hemen değil; el gecikmesinden sonra). */
  function durt() {
    if (!S || S.asama !== 'ele' || S.mesgul) return;
    var ip = ipucu();
    uymayanlar(ip).forEach(function (a, i) {
      bekle(0.15 + i * 0.4, function () {
        if (a.durum !== 'sira' || a.gitIptal) return;
        fx('parilti', a.x, a.y - boyu(a) - 16, 0.4);
        git(a, a.x, a.y, 0.55, { zipla: 16, sayi: 1 });
      });
    });
  }

  /* Kalanlar arayı kapatır; sıradaki ipucu ya da son. Ölü an olmasın: söz hemen, yeni nokta sıra yerleşince. */
  function kapanis() {
    elGizle(); S.mesgul = true; S.baskaT = -1;
    yerlestir(0.43);
    var sonIpucu = S.ipucuNo + 1 >= ipuclari().length;
    if (!sonIpucu) {
      fezaPoz('sevin', 1.0, 'bekle');
      bekle(0.48, function () { S.ipucuNo++; ara(); });
    } else if (S.bolum === 1 && S.bolumSayisi === 2) bekle(0.46, function () { S.ipucuNo++; bolumSonu(); });
    else bekle(0.46, function () { S.ipucuNo++; buldun(); });
  }

  /* İki bölümlü vaka (§4.2): 1. bölümde kalan kişi eşyayı çıkarmaz; el sallar, anlatıcı geçiş cümlesini söyler,
     iris geçişiyle 2. sahne açılır, defter boşalır, yeni şüpheliler gelir. Yıldız yalnız 2. bölümün sonunda. */
  function bolumSonu() {
    S.asama = 'gecis'; S.mesgul = true; S.hedef = null; S.baskaT = -1; elGizle(); kusGit();
    var a = siradakiler()[0];
    fezaPoz('sasir', 1.2, 'goster'); bilboPoz('sevin', 1.2, 'otur');
    if (a) {
      S.isikX = a.x; S.isikY = a.y - boyu(a) * 0.5;
      gecis(1.2, function (k) { S.isik = 0.3 * DF.yumusak(k); });
      a.yon = -1;
      bekle(0.3, function () { poz(a, 'selam'); fx('parilti', a.x, a.y - boyu(a) - 20, 0.6); });
    }
    var gec = S.v.bolum2 && S.v.bolum2.gecis;
    ikisi(2.6, gec ? [gec] : [], function () { bekle(0.35, bolum2Basla); });
  }
  function bolum2Basla() {
    if (!S) return;
    sus(); S.istekler = []; kuyrukBit = 0;
    fenerKapat(true); elGizle();
    S.isik = 0;
    DF.ekran('vaka');                 // iris geçişi; eski zamanlayıcılar temizlenir
    muzikAc();
    try { g.ARAYUZ && ARAYUZ.defter && ARAYUZ.defter.temizle(); } catch (e) { hata('defter.temizle', e); }
    try { g.ARAYUZ && ARAYUZ.ok && ARAYUZ.ok.gizle(); } catch (e) { hata('ok.gizle', e); }
    if (S.fezaIptal) S.fezaIptal = null;
    bolumKur(2);
    S.asama = 'olay'; S.mesgul = true; S.ilkEleme = true; S.talimatDuydu = {};
    fezaPoz('goster', 1.2, 'dusun');
    siraGelsin(0.55);
  }

  /* 4. buldun — duygusal doruk: "Geriye tek kişi kaldı!" → ışık toplanır, kısa bir bekleyiş (utangaç bakış)
     → öne çıkar → eşya parıltıyla belirir → mağdur koşar, sevinçle zıplar, eşyasını alır → herkes (evine gidenler de) geri gelip kutlar. */
  function buldun() {
    S.asama = 'buldun'; S.mesgul = true; S.hedef = null; elGizle(); kusGit();
    var a = siradakiler()[0], m = S.magdur;
    if (!a) { bitti(); return; }
    S.isikX = a.x; S.isikY = a.y - boyu(a) * 0.5;
    fezaPoz('sasir'); bilboPoz('otur');
    gecis(1.4, function (k) { S.isik = 0.42 * DF.yumusak(k); });
    sus(); poz(a, 'utan', 0.32, 'bekle');
    bekle(0.28, adimAt);
    function adimAt() {
      a.yon = -1; poz(a, 'yuru');
      var o0 = a.olcek;
      git(a, 960, AYAK, 0.42, { zipla: 10, sayi: 3, her: function (k) { a.olcek = o0 + (1 - o0) * k; S.isikX = a.x; S.isikY = a.y - boyu(a) * 0.5; }, bitince: esyaCikar });
    }
    function esyaCikar() {
      a.olcek = 1; poz(a, 'utan', 2.6, 'utan');
      var e = S.esya = { x: a.x - 105, y: a.y - boyu(a) * 0.5, r: 62, olcek: 0, hale: 0 };
      efekt('pop'); fx('parilti', e.x, e.y, 1.3);
      bekle(0.4, function () { fx('parilti', e.x, e.y - 20, 0.8); });
      gecis(0.8, function (k) { e.olcek = DF.sek(k); e.hale = DF.yumusak(k); });
      fezaPoz('sevin', 1.4, 'bekle'); bilboPoz('sevin', 1.2, 'otur');
      soyle(S.v.son); bekle(0.46, magdurGelir);
    }
    function magdurGelir() {
      m.gorunur = true; m.x = -180; m.y = AYAK; m.yon = 1; m.olcek = 1; poz(m, 'yuru');
      git(m, 640, AYAK, 0.87, { zipla: 8, sayi: 5, bitince: function () {
        poz(m, 'sevin'); efekt(sesi(m));
        git(m, 640, AYAK, 0.6, { zipla: 46, sayi: 1 });
        bekle(0.1, function () {
          var e = S.esya, x0 = e.x, y0 = e.y;
          // sonFeza: eşya (ör. Baş Dedektif rozeti) Feza'ya süzülür
          var fz = !!S.v.sonFeza, hx = fz ? S.fx + 70 : m.x + 88, hy = fz ? FEZA_Y - FEZA_BOY * 0.55 : m.y - boyu(m) * 0.45;
          if (fz) fezaPoz('sevin');
          gecis(fz ? 1.3 : 0.9, function (k) {
            var q = DF.yumusak(k);
            e.x = x0 + (hx - x0) * q; e.y = y0 + (hy - y0) * q - Math.sin(Math.PI * k) * (fz ? 140 : 60);
            e.hale = 1 - 0.55 * q;
          }, function () { fx('parilti', e.x, e.y, 0.9); efekt('bul'); });
          gecis(1.2, function (k) { S.isik = 0.42 * (1 - DF.yumusak(k)); });
          bekle(0.8, kutla);
          bekle(0.94, bitti);
        });
      } });
    }
  }
  /* Kutlamaya dönenler: sağda, arka sırada (mağdur ve kalan kişi önde rahat görünsün) */
  function donusX(i, n) {
    if (n <= 1) return 1150;
    var a = n === 2 ? 670 : 470, b = n === 2 ? 1010 : 1210;
    return a + i * (b - a) / (n - 1);
  }
  function kutla() {
    var a = siradakiler()[0];
    fx('konfeti', 800, 360); efekt('kutlama');
    fezaPoz('sevin'); bilboPoz('sevin');
    if (a) poz(a, 'sevin');
    poz(S.magdur, 'sevin');
    var alan = alanBul(S.v), onceTamam = alanTamam(alan);
    try { DF.kayit.bitenler = DF.kayit.bitenler || {}; DF.kayit.bitenler[S.no] = true; DF.kaydet(); } catch (e) { hata('kaydet', e); }
    S.alanYeniBitti = !!alan && !onceTamam && alanTamam(alan);
    bekle(1.4, function () { fx('yildiz', 800, 300); });
    // şenlik vakaları: yavaş yükselen balon / dilek feneri / baloncuk / ışık çiçeği (hızlı yanıp sönme yok)
    if (S.v.kutlama && g.EFEKT && EFEKT.yap) {
      [[430, 0.5], [1170, 1.3], [800, 2.2], [600, 3.2], [1000, 4.1]].forEach(function (p, i) {
        bekle(p[1], function () { try { EFEKT.yap(S.v.kutlama, p[0], 760 - (i % 2) * 60, { adet: 3 }); } catch (e) { hata('EFEKT.yap', e); } });
      });
    }
    ovgu();
    // kendi başına düşündüyse (ampulde 1. basamağı geçmedi, yanlış dokunuş yok) küçük bir ek sevinç; tersi asla gösterilmez
    if (!ogretici() && !S.ekYardim && !S.yanlis) bekle(2.0, ekSevinc);
    // evine gidenler de kutlamaya gelir (arka sırada, biraz küçük)
    var gidenler = S.supheliler.filter(function (b) { return b.durum === 'gitti' || b.durum === 'gidiyor'; });
    gidenler.forEach(function (b, i) {
      var hx = donusX(i, gidenler.length);
      bekle(0.1 + i * 0.14, function () {
        if (b.gitIptal) { b.gitIptal(); b.gitIptal = null; }
        b.durum = 'kutla'; b.gorunur = true; b.vurgu = null; b.x = hx + 116; b.y = AYAK - 214 + (i % 2) * 17; b.olcek = 0.72; b.yon = -1;
        poz(b, 'yuru');
        git(b, hx, b.y, 0.5, { zipla: 24, sayi: 1, dogrusal: true, bitince: function () {
          b.yon = hx > 800 ? -1 : 1; poz(b, 'sevin');
        } });
      });
    });
  }
  /* Övgü ara sıra: vaka sonlarının yaklaşık üçte birinde, art arda iki vakada asla; aynı övgü üst üste gelmez. */
  function ovgu() {
    bitisSayac++;
    if (ogretici() || bitisSayac - ovguBitis < 2 || rnd() >= 0.5) return;
    var l = [];
    for (var i = 1; i <= 8; i++) {
      if (i === ovguSon) continue;
      var kayitli = i <= 4;
      try { if (g.SES && SES.sure && +SES.sure("ovgu_" + i) > 0) kayitli = true; } catch (e) {}
      if (kayitli) l.push(i);
    }
    if (!l.length) return;
    ovguBitis = bitisSayac;
    ovguSon = l[Math.floor(rnd() * l.length)];
    soyle('ovgu_' + ovguSon);           // son cümlesinin ardına sıralanır
  }
  function ekSevinc() {
    var b = S.bilbo;
    S.bagimsiz = true;
    bilboPoz('sevin'); efekt('pop');
    gecis(1.4, function (k) {
      b.hop = 30 * Math.abs(Math.sin(k * Math.PI * 2));
      b.yon = Math.floor(k * 4) % 2 ? -1 : 1;              // olduğu yerde mutlu bir dönüş
    }, function () { b.hop = 0; b.yon = 1; bilboPoz('sevin', 1.0, 'otur'); });
    fx('parilti', b.x, b.y - 90, 0.9);
    bekle(0.3, function () { fx('yildiz', 470, 300); });
    bekle(0.7, function () { fx('yildiz', 1130, 270); });
    bekle(1.1, function () { fx('parilti', S.fx + 20, FEZA_Y - 250, 0.8); });
  }
  function bitti() {
    S.asama = 'bitti'; S.mesgul = false; elGizle(); S.yardimT = 0; S.yardimSay = 0;
    var ok = false;
    try { if (g.ARAYUZ && ARAYUZ.ok && ARAYUZ.ok.goster) { ARAYUZ.ok.goster(bag(sonraki)); ok = true; } } catch (e) { hata('ok.goster', e); }
    S.yerelOk = !ok;
    if (DF.bayrak.oto && DF.bayrak.otoHepsi) { bekle(1.6, function () { try { if (g.ARAYUZ && ARAYUZ.ok) ARAYUZ.ok.gizle(); } catch (e) {} sonraki(); }); return; }
    S.talimatDuydu[faz()] = true;
    if (ogretici()) S.ampulOgretT = Z() + 3;
  }
  function sonraki() {
    if (!S || S.asama !== 'bitti' || S.gecildi) return;
    S.gecildi = true;
    try { g.ARAYUZ && ARAYUZ.ok && ARAYUZ.ok.gizle(); } catch (e) { hata('ok.gizle', e); }
    efekt('dokun');
    sus();
    var n = sonrakiNo();
    if (n) { OYUN.baslat(n); return; }
    // mahallenin son vakası (ya da mahalle şimdi tamamlandı): pano; mahalle tamamsa PANO.kutla(alan)
    var alan = alanBul(S.v), tamam = alanTamam(alan);
    oturum++; S = null;
    DF.ekran('pano');
    if (tamam) {
      try {
        if (g.PANO && PANO.kutla) PANO.kutla(alan.no);
        else if (g.SES && SES.soyle) SES.soyle(alan.bitti || 'hepsi_bitti');
      } catch (e) { hata('alan_bitti', e); }
    }
  }
  OYUN.sonraki = sonraki;

  /* ---------- genel ---------- */
  OYUN.dokun = function (x, y) {
    if (!S) return;
    try {
      if (S.hedef && S.hedef.resim && fotoIsabet(x, y)) {
        efekt('dokun'); isilda(); return;
      }
      if (S.mini) { miniDokun(x,y,false); return; }
      if (S.asama === 'bitti') {
        if (S.yerelOk && Math.hypot(x - 1440, y - 500) < 120) sonraki();
        return;
      }
      if (S.mesgul) return;
      if (S.yerelBuyutec) return;
      if (S.asama === 'ara') dokunAra(x, y);
      else if (S.asama === 'ele') dokunEle(x, y);
    } catch (e) { hata('dokun', e); }
  };

  OYUN.tekrarla = function () {
    if (!S) return;
    try {
      S.ipucuKullanim++;
      if(S.mini){
        if(S.mini.done||S.mesgul)return;
        S.basamak=Math.min(3,S.basamak+1);
        // 1: talimat yeniden · 2: talimat + doğru yerde yumuşak bir ışıltı · 3: el gösterir (sürüklemede kaynaktan hedefe gider)
        miniAnlat();
        var v=miniSonraki();
        if(S.basamak===2&&v){ S.ekYardim=true; fx('parilti',v.x,v.y,0.7); if(v.x2!=null) bekle(0.5,function(){ fx('parilti',v.x2,v.y2,0.6); }); }
        if(S.basamak>=3&&v){ S.ekYardim=true; elGoster(v.x,v.y); S.elSur = v.x2!=null ? { x:v.x, y:v.y, x2:v.x2, y2:v.y2, t:0 } : null; }
        return;
      }
      S.ampulParla = false;
      if (etkilesim() && !ogretici() && (S.asama === 'ara' || S.asama === 'ele')) { yardimBasamak(); return; }
      if (etkilesim()) {
        // o anki talimat: ara → nokta/Bilbo cümlesi, ele → ipucunun eleme cümlesi, bitti → ok cümlesi
        talimatSoyle(true);
        var h = yardimHedef(); if (h) elGoster(h.x, h.y);
        if (S.asama === 'ele') bekle(0.6, durt);
        S.yardimT = esikBul();
      } else if (!konusuyor() && !S.durdu) {
        if (S.asama === 'olay') soyle(S.v.olay);
        else if (S.asama === 'ara' && (buyutecAcik() || S.yerelBuyutec) && ipucu()) soyle(ipucu().ses);
        else if (S.asama === 'buldun') soyle(S.v.son);
        else if (S.asama === 'gecis' && S.v.bolum2 && S.v.bolum2.gecis) soyle(S.v.bolum2.gecis);
      }
    } catch (e) { hata('tekrarla', e); }
  };
  /* Defterdeki i. kartın cümlesini yeniden söyler (defter büyütülünce karta dokunuş). */
  OYUN.ipucuTekrar = function (i) {
    if (!S || S.durdu) return;
    try {
      var ip = S.bulunan[i]; if (!ip) return;
      var l = [].concat(ip.ses || []).filter(function (k) { return k && k !== 'duzelt_don' && k.charAt(0) !== '#'; });
      if (!l.length) return;
      sus(); soyle(l);
    } catch (e) { hata('ipucuTekrar', e); }
  };

  /* Ampul yardımı basamak basamak (vaka 2+; o anki adım için; doğru dokunuştan sonra sıfırlanır):
     1 talimat yeniden (elemede vaka 4–6: "Deftere bak…" + yeni kart parlar) · 2 daha açık söz (eleme: ipucunun açık cümlesi;
     arama: aranmamış noktalar bir kez ışıldar) · 3 el tek bir hedefi gösterir. */
  function yardimBasamak() {
    S.basamak = Math.min(3, S.basamak + 1);
    var b = S.basamak, ip = ipucu();
    S.yardimT = 0;
    if (b >= 2) S.ekYardim = true;
    if (S.asama === 'ele') {
      var anahtar = b === 1 ? (S.no >= 4 ? 'ipucu_bak' : null) : ip.ele;
      talimatSoyle(true, anahtar);
      if (b <= 2) { try { g.ARAYUZ && ARAYUZ.defter && ARAYUZ.defter.vurgula && ARAYUZ.defter.vurgula(); } catch (e) { hata('defter.vurgula', e); } }
    } else if (S.fener) {
      // fener (§4.3): 1 talimat yeniden · 2 doğru yer karanlıkta ara sıra hafifçe pırıldar (ışık yakınsa "Işığı orada tut")
      // · 3 el işareti
      if (b === 1) talimatSoyle(true);
      else {
        try { FENER.yardim && FENER.yardim(b); } catch (e) { hata('FENER.yardim', e); }
        var yakin = false; try { yakin = !!(FENER.yakin && FENER.yakin()); } catch (e) {}
        if (b === 2 && yakin) talimatSoyle(true, 'fener_tut');
      }
    } else {
      talimatSoyle(true);
      if (b === 2) isilda();
    }
    if (b >= 3) { var h = yardimHedef(); if (h) elGoster(h.x, h.y); }
  }
  /* Aranmamış bütün noktalar bir kez, aynı biçimde ışıldar (Bilbo ipucunda: Bilbo burnunu kaldırıp koklar). */
  function isilda() {
    S.isildaT = Z();
    var ip = ipucu();
    if (ip && ip.bulus === 'bilbo') { efekt('kokla'); bilboPoz('kokla', 1.8, 'otur'); fx('parilti', S.bilbo.x + 40, S.bilbo.y - 90, 0.6); return; }
    aranabilir().forEach(function (n, i) { bekle(i * 0.12, function () { fx('parilti', n.x, n.y, 0.6); }); });
  }

  OYUN.cik = function () {
    oturum++;
    sus();
    fenerKapat(true);
    var vardi = !!S;
    // büyüteç açıksa kartı deftere uçurma: sessizce kaldır
    try { if (g.ARAYUZ && ARAYUZ.buyutec) { if (ARAYUZ.buyutec.sifirla) ARAYUZ.buyutec.sifirla(); else if (buyutecAcik()) ARAYUZ.buyutec.kapat(); } } catch (e) { hata('cik.buyutec', e); }
    try { g.ARAYUZ && ARAYUZ.balonlariKapat && ARAYUZ.balonlariKapat(); } catch (e) { hata('cik.balon', e); }
    try { g.ARAYUZ && ARAYUZ.defter && ARAYUZ.defter.temizle(); } catch (e) { hata('cik.defter', e); }
    try { g.ARAYUZ && ARAYUZ.ok && ARAYUZ.ok.gizle(); } catch (e) { hata('cik.ok', e); }
    try { g.ARAYUZ && ARAYUZ.el && ARAYUZ.el.gizle(); } catch (e) { hata('cik.el', e); }
    S = null;
    DF.ekran('pano');
    // kısa "Panoya dönüyoruz." — çıkışı geciktirmez (pano kendi cümlesini bunun ardına sıralar)
    try { if (vardi && g.SES && SES.soyle) SES.soyle('ev_don'); } catch (e) { hata('ev_don', e); }
  };

  /* Sayfa gizlenince (çekirdek çağırır): yarım kalan cümleler bekletilir; gösterilince baştan söylenir. */
  OYUN.duraklat = function () {
    if (!S || S.durdu) return;
    S.durdu = true;
    S.istekler.forEach(function (r) { if (r.iptal) { r.iptal(); r.iptal = null; } });
    kuyrukBit = 0;
  };
  OYUN.surdur = function () {
    if (!S || !S.durdu) return;
    S.durdu = false; kuyrukBit = 0;
    var l = S.istekler.filter(function (r) { return !r.bitti; });
    if (l.length) l.forEach(function (r) { r.bekliyor = false; r.kesildi = false; gonder(r); });
    else if (etkilesim()) talimatSoyle();
    S.yardimT = Math.min(S.yardimT, 2);
  };
  /* Cihaz döndürülünce: etkileşim anındaysak o anki talimat konuşma bitince bir kez daha söylenir. */
  OYUN.yonDegisti = function () {
    if (!S) return;
    if (etkilesim() || S.talimatBekliyor) S.yonTekrar = faz();
  };

  OYUN.sahneAdi = function () { return S ? S.sahne : null; };

  OYUN.bilgi = function () {
    if (!S) return { vaka: 0, asama: 'yok', ipucuNo: 0, kalan: [], bulunan: [], yanlis: 0, hatalar: g.DF ? DF.hatalar : [] };
    return {
      vaka: S.no, asama: S.asama, ipucuNo: S.ipucuNo, mesgul: S.mesgul,
      kalan: siradakiler().map(function (a) { return a.s.id; }),
      bulunan: S.bulunan.map(function (ip) { return { ozellik: ip.ozellik, deger: ip.deger, degil: !!ip.degil, bulus: ip.bulus }; }),
      yanlis: S.yanlis, hatalar: DF.hatalar,
      ipucuKullanim: S.ipucuKullanim, bosArama: S.bosArama, basamak: S.basamak, bagimsiz: !!S.bagimsiz,
      alan: alanNo(), bolum: S.bolum, bolumSayisi: S.bolumSayisi, fener: !!S.fener,
      ipucuSayisi: ipuclari().length, sahne: S.sahne, donenler: S.donenler.slice()
    };
  };
  /* Test için: sızıntı denetimi (bir vakadan ötekine taşınmaması gereken iç durum). Oyun akışını değiştirmez. */
  OYUN._durum = function () {
    if (!S) return null;
    return { isik: S.isik, mini: S.mini ? S.mini.type : null, fener: !!S.fener, el: !!S.el, yerelBuyutec: !!S.yerelBuyutec,
             istek: S.istekler.length, durdu: !!S.durdu, basamak: S.basamak, gecildi: !!S.gecildi, otoSur: !!S.otoSur,
             acilis: !!S.acilis, esya: !!S.esya, iz: !!S.iz, kus: !!S.kus, bilboKenar: !!S.bilboKenar };
  };
  /* Ampul düğmesinin görünümü için (ARAYUZ okur): hangi basamak kullanıldı (0–3) ve yumuşak parlama. */
  OYUN.ampulDurum = function () {
    if (!S) return null;
    var adim = !!S.mini || (S.asama === 'ara' || S.asama === 'ele') && !ogretici();
    return { basamak: adim ? S.basamak : 0, parla: !!((adim && S.ampulParla) || (S.ampulOgretT && Z() < S.ampulOgretT)) };
  };

  /* Test için: dokunulabilir hedeflerin sahne koordinatları (oyun akışını değiştirmez). */
  OYUN._hedefler = function () {
    if (!S) return null;
    var ip = ipucu();
    return {
      inceleme: S.mini && !S.mini.done ? { tur: S.mini.type, nokta: miniSonraki() } : null, asama: S.asama, mesgul: S.mesgul, buyutec: buyutecAcik(),
      fener: S.fener && S.hedef ? (function () {
        var p = null; try { p = FENER.yer ? FENER.yer() : null; } catch (e) {}
        return { x: p ? p.x : null, y: p ? p.y : null, hedef: { x: S.hedef.x, y: S.hedef.y } };
      })() : null,
      hedef: S.hedef ? { x: S.hedef.x, y: S.hedef.tur === 'bilbo' ? BILBO_Y - 55 : S.hedef.y, tur: S.hedef.tur } : null,
      supheliler: siradakiler().map(function (a) {
        return { id: a.s.id, x: a.x, y: a.y - boyu(a) * 0.5, ust: a.y - boyu(a), uyar: ip ? !!uyar(a.s, ip) : null,
                 vurgu: a.vurgu || null, hop: a.hop || 0 };
      }),
      bilbo: { x: S.bilbo.x, y: S.bilbo.y }, kus: S.kus ? { x: S.kus.x, y: S.kus.y } : null,
      noktalar: S.asama === 'ara' ? S.noktalar.map(function (n) {
        return { ad: n.ad, x: n.x, y: n.y, dogru: !!(ip && ip.bulus !== 'bilbo' && ip.nokta === n.ad), bitti: !!S.bitenNokta[n.ad] };
      }) : [],
      el: S.el ? { x: S.el.x, y: S.el.y } : null, basamak: S.basamak, ampulParla: !!S.ampulParla, ogretici: ogretici(),
      isilda: Z() - S.isildaT < 1.9, bilboHop: S.bilbo.hop || 0
    };
  };

  function yardimHedef() {
    if (S.asama === 'ara' && S.hedef) return { x: S.hedef.x, y: S.hedef.tur === 'bilbo' ? BILBO_Y - 55 : S.hedef.y };
    if (S.asama === 'ele') {
      var ip = ipucu();
      var a = siradakiler().filter(function (b) { return !uyar(b.s, ip); })[0];
      if (a) return { x: a.x, y: a.y - boyu(a) * 0.5 };
    }
    if (S.asama === 'bitti' && !S.gecildi) {
      try { if (g.ARAYUZ && ARAYUZ.ok && ARAYUZ.ok.yer) { var y = ARAYUZ.ok.yer(); if (y && isFinite(y.x)) return { x: y.x, y: y.y }; } } catch (e) {}
      return S.yerelOk ? { x: 1440, y: 500 } : { x: 1400, y: 480 };
    }
    return null;
  }
  /* El işareti eşiği: ilk vakanın ilk adımları öğretici (el erken gelir) */
  function esikBul() { return (ogretici() && S.ipucuNo === 0 && S.asama !== 'bitti') ? 2.5 : 7; }
  function miniSonraki() {
    try { return S.mini && g.MERCEK && MERCEK.next ? MERCEK.next(S.mini) || null : null; } catch (e) { hata('MERCEK.next', e); return null; }
  }

  /* Ampulün 3. basamağı, sürüklemeli masa oyunu: el önce tutulacak yeri, sonra bırakılacak yeri gösterir (yavaşça, sırayla). */
  function elSurukle(dt) {
    var d = S.elSur; d.t = (d.t + dt) % 4.8;
    var hedefte = d.t >= 2.4;
    if (hedefte !== !!d.hedefte) { d.hedefte = hedefte; if (hedefte) elGoster(d.x2, d.y2); else elGoster(d.x, d.y); }
  }
  /* ?oto masa oyunu: MERCEK.next {x,y} → dokun; {x,y,x2,y2} → bas, sürükle, bırak */
  function otoMasa(dt) {
    var d = S.otoSur;
    if (d) {
      d.k = Math.min(1, d.k + dt / 0.45);
      var e = DF.yumusak(d.k);
      miniDokun(d.x + (d.x2 - d.x) * e, d.y + (d.y2 - d.y) * e, true);
      if (d.k >= 1 && S.otoSur === d) { S.otoSur = null; S.otoT = 0; OYUN.birak(d.x2, d.y2); }
      return;
    }
    if ((S.otoT += dt) <= 0.54) return;
    S.otoT = 0;
    var pt = miniSonraki(); if (!pt) return;
    miniDokun(pt.x, pt.y, false);
    if (pt.x2 != null && pt.y2 != null && S.mini && !S.mini.done) S.otoSur = { x: pt.x, y: pt.y, x2: pt.x2, y2: pt.y2, k: 0 };
  }
  OYUN.guncelle = function (dt) {
    if (!S) return;
    try {
      var t = Z();
      S.supheliler.forEach(function (a) { if (a.vurgu && t > a.vurguBit) a.vurgu = null; });
      if (g.FENER && FENER.guncelle) {
        // FENER'in saati her karede ilerler (kapanış yumuşak söner); ışık doğru yerde yeterince kaldıysa bir kez true
        try { if (FENER.guncelle(dt) === true && S.fener) S.fenerBuldu = true; } catch (e) { hata('FENER.guncelle', e); }
        if (S.fenerBuldu && S.asama === 'ara' && !S.mesgul && !S.durdu) { S.fenerBuldu = false; fenerBuldu(); }
      }
      if(S.mini){
        if (!S.mini.done && !S.mesgul && !S.durdu && g.MERCEK && MERCEK.guncelle) {
          var mk = 0; try { mk = MERCEK.guncelle(S.mini, dt); } catch (e) { hata('MERCEK.guncelle', e); }
          if (mk) miniSonuc(mk, NaN, NaN);
        }
        if (S.mini && S.elSur && !S.mini.done) elSurukle(dt);
        if (S.mini && DF.bayrak.oto && !S.mini.done && !S.mesgul) otoMasa(dt);
        return;
      }
      // parlayan nokta için kıvılcım (yalnız öğretici vakada; sonra doğru nokta ele verilmez)
      if (S.hedef && !S.mesgul && ogretici()) {
        S.parT += dt;
        if (S.parT > 0.75) { S.parT = 0; fx('parilti', S.hedef.x + (rnd() - 0.5) * 50, S.hedef.y - 10 + (rnd() - 0.5) * 40, 0.45); }
      }
      // Bilbo ipucu (vaka 2+): Bilbo parlamaz; ara sıra kıpırdanıp havayı koklar
      if (!ogretici() && S.asama === 'ara' && S.hedef && S.hedef.tur === 'bilbo' && !S.mesgul) {
        S.kiprT -= dt;
        if (S.kiprT <= 0) {
          S.kiprT = 3.6 + rnd() * 1.6; S.kiprSay++;
          if (S.bilbo.poz === 'otur') { bilboPoz('kokla', 1.5, 'otur'); if (S.kiprSay % 2 === 1 && !konusuyor()) efekt('kokla'); }
        }
      }
      var bos = !konusuyor();
      if (etkilesim() && !ogretici() && (S.asama === 'ara' || S.asama === 'ele')) {
        // vaka 2+: kendiliğinden el/zıplama yok. 20 sn sessizlikte talimat bir kez; 45 sn'de ampul yumuşakça parlar
        if (bos) S.yardimT += dt;
        if (S.yardimT >= 14) S.ampulParla = true;
    
      } else if (etkilesim()) {
        // öğretici ve sondaki ok: 7 sn el, 14 sn talimat (vaka 1'in ilk adımında el daha erken)
        if (bos) S.yardimT += dt;
        var esik = esikBul();
        if (S.yardimT >= esik && !S.el) {
          var h = yardimHedef(); if (h) elGoster(h.x, h.y);
          if (S.asama === 'ele') durt();
        }
        if (S.yardimT >= esik + 7) {
          S.yardimT = esik;
          if (S.yardimSay < 1) { S.yardimSay++; talimatSoyle(); if (S.asama === 'ele') bekle(0.6, durt); }
        }
      }
      if (etkilesim()) {
        // güvenlik ağı: bu aşamanın talimatı hiç tam duyulmadıysa (ve sırada yoksa) sessizlikte söylenir
        if (bos && !S.talimatDuydu[faz()] && !S.talimatBekliyor) {
          S.agT = (S.agT || 0) + dt;
          if (S.agT > 1.2) { S.agT = 0; talimatSoyle(); }
        } else S.agT = 0;
        // döndürmeden sonra talimat bir kez daha
        if (S.yonTekrar) {
          if (S.yonTekrar !== faz()) S.yonTekrar = false;
          else if (bos) { S.yonTekrar = false; talimatSoyle(); }
        }
        // eleme: çocuk bir süre durursa "Başka kim uymuyor?"
        if (S.asama === 'ele' && S.baskaT >= 0 && !S.baskaDedi) {
          if (bos) S.baskaT += dt;
          if (S.baskaT >= 6) { S.baskaT = -1; baskaSoyle(); }
        }
      } else if (S.yonTekrar && S.yonTekrar !== faz()) S.yonTekrar = false;
      // ?oto: ilk denemede çözer
      if (DF.bayrak.oto && S.fener && !S.mesgul && S.asama === 'ara' && S.hedef) {
        // fenerde: ışığı yavaşça hedefe götürüp orada bekler
        var fp = null; try { fp = FENER.yer ? FENER.yer() : null; } catch (e) {}
        if (fp) {
          var fdx = S.hedef.x - fp.x, fdy = S.hedef.y - fp.y, fd = Math.hypot(fdx, fdy), adim = 520 * dt;
          try { FENER.tasi(fd <= adim ? S.hedef.x : fp.x + fdx / fd * adim, fd <= adim ? S.hedef.y : fp.y + fdy / fd * adim); } catch (e) { hata('FENER.tasi', e); }
        }
      } else if (DF.bayrak.oto && !S.mesgul && (S.asama === 'ara' || S.asama === 'ele') && !buyutecAcik()) {
        S.otoT += dt;
        if (S.otoT > 1.1) {
          S.otoT = 0;
          var hh = yardimHedef();
          if (hh) OYUN.dokun(hh.x, hh.y);
        }
      }
    } catch (e) { hata('guncelle', e); }
  };

  /* ---------- çizim ---------- */
  function esyaCiz(ctx, ad, x, y, r, t) {
    try { if (g.KARAKTER && KARAKTER.esya) { KARAKTER.esya(ctx, ad, x, y, r, t); return; } } catch (e) { hata('KARAKTER.esya', e); }
    ctx.fillStyle = '#F2B84B'; ctx.beginPath(); ctx.arc(x, y, r * 0.8, 0, 7); ctx.fill();
  }
  var YEDEK_RENK = { kedi: '#9a8f86', tavsan: '#efe6da', ordek: '#f4d35e', ayi: '#8a5a3c', tilki: '#e07b39', kirpi: '#7b6250', fare: '#b9b2ad', kurbaga: '#7fb069' };
  function karakterCiz(ctx, a, t) {
    if (!a.gorunur) return;
    var alfa = 1;
    if (a.durum === 'gidiyor' || a.durum === 'gitti' || a.durum === 'kutla') alfa = sinir((1800 - a.x) / 160);
    if (a === (S && S.magdur) && a.x < -60) alfa = sinir((a.x + 200) / 140);
    if (alfa <= 0) return;
    var x = a.x, y = a.y - a.hop;
    ctx.save();
    ctx.globalAlpha *= alfa;
    if (a.olcek && a.olcek !== 1) { ctx.translate(x, a.y); ctx.scale(a.olcek, a.olcek); ctx.translate(-x, -a.y); y = a.y - a.hop / a.olcek; }
    try {
      if (g.KARAKTER && KARAKTER.ciz) {
        var vg = a.vurgu;
        if (Array.isArray(vg) && !yeniKarakter()) vg = vg[0];         // eski KARAKTER yalnız tek ad tanır
        KARAKTER.ciz(ctx, a.s, x, y, t, { poz: a.poz, k: pozK(a), yon: a.yon, vurgu: vg, soluk: a.soluk });
      } else {
        var h = boyu(a);
        ctx.fillStyle = YEDEK_RENK[a.s.tur] || '#ccc';
        ctx.beginPath(); ctx.ellipse(x, y - h / 2, h * 0.32, h / 2, 0, 0, 7); ctx.fill();
        if (a.s.sapka) { ctx.fillStyle = { kirmizi: '#E0493F', mavi: '#3F7FD9', sari: '#F4C430', yesil: '#4FA65B' }[a.s.sapka]; ctx.fillRect(x - 40, y - h - 14, 80, 26); }
      }
    } catch (e) { hata('KARAKTER.ciz', e); }
    ctx.restore();
  }
  function parlakHalka(ctx, x, y, r, t) {
    var nef = 0.5 + 0.5 * Math.sin(t * Math.PI * 2 / 1.7);
    var rr = r * (1.05 + 0.12 * nef);
    ctx.save();
    // geniş, sıcak hale (arka plan ne olursa olsun seçilsin)
    var dis = ctx.createRadialGradient(x, y, rr * 0.3, x, y, rr * 1.6);
    dis.addColorStop(0, 'rgba(255,214,120,' + (0.30 + 0.10 * nef).toFixed(3) + ')');
    dis.addColorStop(1, 'rgba(255,214,120,0)');
    ctx.fillStyle = dis; ctx.beginPath(); ctx.arc(x, y, rr * 1.6, 0, Math.PI * 2); ctx.fill();
    var gr = ctx.createRadialGradient(x, y, rr * 0.1, x, y, rr);
    var a1 = 0.55 + 0.15 * nef;
    gr.addColorStop(0, 'rgba(255,251,242,' + a1.toFixed(3) + ')');
    gr.addColorStop(0.5, 'rgba(255,226,150,' + (a1 * 0.6).toFixed(3) + ')');
    gr.addColorStop(1, 'rgba(242,184,75,0)');
    ctx.fillStyle = gr;
    ctx.beginPath(); ctx.arc(x, y, rr, 0, Math.PI * 2); ctx.fill();
    // yavaşça dışa açılan yumuşak halka (2.4 sn'de bir; yanıp sönme yok)
    var u = (t % 2.4) / 2.4;
    ctx.strokeStyle = 'rgba(255,246,222,' + (0.75 * (1 - u)).toFixed(3) + ')';
    ctx.lineWidth = 7 * (1 - u) + 2;
    ctx.beginPath(); ctx.arc(x, y, r * (0.55 + 0.75 * DF.yumusak(u)), 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,243,220,' + (0.55 + 0.3 * nef).toFixed(3) + ')';
    ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(x, y, r * (0.72 + 0.08 * nef), 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
  }
  /* Serbest arama (vaka 2+): aranabilir her noktada AYNI, çok hafif bir "bakılabilir" işaret — sakin bir ışık lekesi ve
     ara sıra küçük bir ışıltı (her noktanın ışıltısı başka anda; biçim ve güç hepsinde aynı). Aranmış nokta söner.
     Ampulün 2. basamağında hepsi bir kez, birlikte ve aynı biçimde ışıldar. */
  function yildizCiz(ctx, x, y, r, a) {
    ctx.fillStyle = 'rgba(255,251,236,' + a.toFixed(3) + ')';
    ctx.beginPath();
    for (var i = 0; i < 8; i++) {
      var aci = i * Math.PI / 4 - Math.PI / 2, rr = i % 2 ? r * 0.28 : r;
      ctx.lineTo(x + Math.cos(aci) * rr, y + Math.sin(aci) * rr);
    }
    ctx.closePath(); ctx.fill();
  }
  /* Arama fotoğrafının yeri: sol üst (bugünkü yer); bir arama noktası altında kalırsa sağ üst. Hiçbir aranabilir nokta
     fotoğrafın altında ya da hemen yanında kalmaz (yoksa o nokta dokunulamaz olur). */
  var FOTO_YER = [[253, 335], [1347, 335], [1347, 290], [253, 290], [560, 300], [1040, 300]];
  function fotoYeri() {
    var l = S.noktalar.filter(function (n) { return !S.bitenNokta[n.ad]; }), en = null, enP = -1;
    for (var i = 0; i < FOTO_YER.length; i++) {
      var cx = FOTO_YER[i][0], cy = FOTO_YER[i][1], pay = 1e9;
      l.forEach(function (n) {
        var dx = Math.max(cx - 125 - n.x, 0, n.x - cx - 125), dy = Math.max(cy - 120 - n.y, 0, n.y - cy - 120);
        pay = Math.min(pay, Math.hypot(dx, dy));
      });
      if (pay >= 70) return { x: cx, y: cy };
      if (pay > enP) { enP = pay; en = { x: cx, y: cy }; }
    }
    return en || { x: 253, y: 335 };
  }
  /* Fotoğrafa dokunuş (ışıldatır) — ama dokunuş bir arama noktasına daha yakınsa nokta kazanır. */
  function fotoIsabet(x, y) {
    var h = S.hedef, fx = h.fx || 253, fy = h.fy || 335;
    if (!(Math.abs(x - fx) < 125 && Math.abs(y - fy) < 115)) return false;
    return !aranabilir().some(function (n) { return Math.hypot(x - n.x, y - n.y) < 95; });
  }
  // Sahnenin küçük bir ayrıntısını al. Nesnelerin konumu işaretlenmez.
  function detayAl(c) {
    if (!S.hedef || S.hedef.tur!=='nokta' || ogretici() || S.hedef.resim || S.fener || S.asama !== 'ara') return;
    var a = S.hedef, d = c.getTransform();
    var b = document.createElement('canvas'); b.width=264; b.height=218;
    var k=b.getContext('2d'), w=fotoGen(), h=w*218/264;
    var x=Math.min(1600-w,Math.max(0,a.x-w/2)), y=Math.min(1000-h,Math.max(0,a.y-h/2));
    k.drawImage(c.canvas,d.e+d.a*x,d.f+d.d*y,d.a*w,d.d*h,0,0,b.width,b.height);
    var fy=fotoYeri(); a.fx=fy.x; a.fy=fy.y;
    a.resim=b;
  }
  /* Arama fotoğrafının kırpma genişliği (küçüldükçe zorlaşır) — PLAN50 §7.3 */
  function fotoGen() {
    var no = S.no, a = alanNo();
    if (no < 4) return 195;
    if (no < 8) return 163;
    if (no <= 20 || a < 3) return 144;
    return a === 3 ? 132 : a === 4 ? 124 : 116;
  }
  function detayCiz(c,t) {
    var b=S.hedef && S.hedef.resim;
    if(!b)return;
    var px=S.hedef.fx||253, py=S.hedef.fy||335, sag=px>800;
    c.save();c.translate(px,py+Math.sin(2*t)*4);c.rotate(sag?.085:-.085);
    c.shadowColor='#44223755';c.shadowBlur=10;c.shadowOffsetY=6;
    c.fillStyle='#fff8df';c.beginPath();c.roundRect(-117,-104,234,215,17);c.fill();
    c.shadowColor='transparent';c.drawImage(b,-105,-91,210,174);
    c.fillStyle='#efd2a4';c.globalAlpha=.86;c.fillRect(-46,-116,92,31);c.globalAlpha=1;
    c.translate(96,75);c.lineCap='round';c.strokeStyle='#774934';c.lineWidth=18;
    c.beginPath();c.moveTo(20,23);c.lineTo(49,58);c.stroke();
    c.strokeStyle='#d59246';c.lineWidth=10;c.stroke();
    c.beginPath();c.arc(0,0,34,0,Math.PI*2);c.fillStyle='#a2ede999';c.fill();
    c.strokeStyle='#774934';c.lineWidth=11;c.stroke();c.strokeStyle='#ffce70';c.lineWidth=6;c.stroke();
    c.beginPath();c.arc(0,0,22,3.6,4.8);c.strokeStyle='#fff';c.stroke();
    c.restore();
  }
  function aramaIsaretleri(ctx, t) {
    var l = aranabilir(); if (!l.length) return;
    var ie = Z() - S.isildaT, isk = ie >= 0 && ie < 1.9 ? Math.sin(Math.PI * ie / 1.9) : 0;
    ctx.save();
    l.forEach(function (n) {
      var i = S.noktalar.indexOf(n);
      var nf = 0.5 + 0.5 * Math.sin(t * Math.PI * 2 / 4.2 + i * 1.7);
      var R = 50 + 26 * isk;
      var gr = ctx.createRadialGradient(n.x, n.y, 2, n.x, n.y, R);
      var a0 = Math.min(0.85, 0.30 + 0.08 * nf + 0.45 * isk);
      gr.addColorStop(0, 'rgba(255,248,226,' + a0.toFixed(3) + ')');
      gr.addColorStop(0.45, 'rgba(255,232,170,' + (a0 * 0.55).toFixed(3) + ')');
      gr.addColorStop(1, 'rgba(255,214,120,0)');
      ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(n.x, n.y, R, 0, Math.PI * 2); ctx.fill();
      // ara sıra küçük ışıltı: 6.4 sn'de bir, ~1 sn; noktalar sırayla değil, kaydırılmış zamanlarda
      var u = ((t + i * 2.37) % 6.4) / 1.0;
      if (u < 1 || isk > 0) {
        var k = Math.max(u < 1 ? Math.sin(Math.PI * u) : 0, isk);
        yildizCiz(ctx, n.x + 16, n.y - 18, 10 + 12 * k, 0.9 * k);
        yildizCiz(ctx, n.x - 14, n.y + 8, 5 + 5 * k, 0.65 * k);
      }
      if (isk > 0) {
        ctx.strokeStyle = 'rgba(255,243,220,' + (0.7 * isk).toFixed(3) + ')'; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.arc(n.x, n.y, 52 + 18 * (1 - isk), 0, Math.PI * 2); ctx.stroke();
      }
    });
    ctx.restore();
  }
  /* Yanlış dokunuşta: uyan özelliğin arkasında yumuşak, sıcak bir ışık (karakterin kendi vurgusuna ek). */
  var VURGU_Y = { sapka: 0.97, gozluk: 0.72, atki: 0.45, boy: 0.5, tur: 0.6, cizme: 0.06, el: 0.42 };
  function vurguHale(ctx, a, t) {
    [].concat(a.vurgu).forEach(function (oz) { if (oz) vurguHale1(ctx, a, t, oz); });
  }
  function vurguHale1(ctx, a, t, oz) {
    var e = Z() - (a.vurguBas || 0), kal = a.vurguBit - Z();
    var g0 = sinir(e / 0.35) * sinir(kal / 0.5);
    if (g0 <= 0) return;
    var h = boyu(a), yk = VURGU_Y[oz] != null ? VURGU_Y[oz] : 0.6;
    var cx = a.x, cy = a.y - a.hop - h * yk, r = (oz === 'boy' || oz === 'tur') ? h * 0.75 : h * 0.42 + 26;
    var nf = 0.85 + 0.15 * Math.sin(t * Math.PI * 2 / 1.6);
    ctx.save();
    var gr = ctx.createRadialGradient(cx, cy, 4, cx, cy, r);
    gr.addColorStop(0, 'rgba(255,240,190,' + (0.85 * g0 * nf).toFixed(3) + ')');
    gr.addColorStop(0.5, 'rgba(255,214,120,' + (0.45 * g0 * nf).toFixed(3) + ')');
    gr.addColorStop(1, 'rgba(255,214,120,0)');
    ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  /* Bulunan eşyanın arkasında yumuşak, nefes alan sıcak ışık */
  function esyaHale(ctx, e, t) {
    var r = e.r * 1.9 * e.olcek * (0.94 + 0.06 * Math.sin(t * Math.PI * 2 / 1.8));
    var gr = ctx.createRadialGradient(e.x, e.y, 4, e.x, e.y, r);
    gr.addColorStop(0, 'rgba(255,251,242,' + (0.85 * e.hale).toFixed(3) + ')');
    gr.addColorStop(0.5, 'rgba(255,226,150,' + (0.45 * e.hale).toFixed(3) + ')');
    gr.addColorStop(1, 'rgba(255,214,120,0)');
    ctx.save(); ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(e.x, e.y, r, 0, Math.PI * 2); ctx.fill(); ctx.restore();
  }
  function izCiz(ctx, t) {
    var iz = S.iz; if (!iz) return;
    var N = 26;
    ctx.save();
    for (var i = 1; i <= N; i++) {
      var u = i / N;
      if (u > iz.acik) break;
      var q = bez(iz.p, u);
      var gec = u < iz.bilbo - 0.02;                     // Bilbo'nun geçtiği yerler biraz söner
      var a = (gec ? 0.35 : 0.75) * (1 - iz.soluk);
      var r = 7 + 2 * Math.sin(t * 3 + i);
      ctx.fillStyle = 'rgba(255,243,220,' + a.toFixed(3) + ')';
      ctx.beginPath(); ctx.ellipse(q.x, q.y + 4, r * 1.3, r * 0.7, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(242,184,75,' + (a * 0.8).toFixed(3) + ')';
      ctx.beginPath(); ctx.ellipse(q.x, q.y + 4, r * 0.7, r * 0.4, 0, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }
  function kusCiz(ctx, t) {
    var k = S.kus; if (!k) return;
    ctx.save();
    ctx.globalAlpha *= 1 - k.soluk;
    try {
      if (g.KARAKTER && KARAKTER.kus) KARAKTER.kus(ctx, k.x, k.y, t, { poz: k.poz, k: ((Z() - k.pozBas) / 0.6) % 1, yon: k.yon });
      else { ctx.fillStyle = '#a0704a'; ctx.beginPath(); ctx.arc(k.x, k.y - 25, 24, 0, 7); ctx.fill(); }
    } catch (e) { hata('KARAKTER.kus', e); }
    ctx.restore();
  }
  function bilboCiz(ctx, t) {
    var b = S.bilbo;
    try {
      if (g.KARAKTER && KARAKTER.bilbo) {
        var k = b.pozSure ? sinir((Z() - b.pozBas) / b.pozSure) : ((Z() - b.pozBas) / (DONGU[b.poz] || 1)) % 1;
        KARAKTER.bilbo(ctx, b.x, b.y - (b.hop || 0), t, { poz: b.poz, k: k, yon: b.yon });
      } else { ctx.fillStyle = '#6b4226'; ctx.beginPath(); ctx.ellipse(b.x, b.y - 45, 70, 45, 0, 0, 7); ctx.fill(); }
    } catch (e) { hata('KARAKTER.bilbo', e); }
  }
  function isikCiz(ctx) {
    if (S.isik <= 0.003) return;
    ctx.save();
    // sıcak, yumuşak sahne ışığı: kenarlar hafif akşam kahvesine iner (mor-gri değil), kalan kişi altın ışıkta
    var k = S.isik / 0.42;
    var gr = ctx.createRadialGradient(S.isikX, S.isikY, 150, S.isikX, S.isikY, 620);
    gr.addColorStop(0, 'rgba(70,40,22,0)');
    gr.addColorStop(0.55, 'rgba(70,40,22,' + (0.12 * k).toFixed(3) + ')');
    gr.addColorStop(1, 'rgba(70,40,22,' + (0.30 * k).toFixed(3) + ')');
    ctx.fillStyle = gr;
    ctx.fillRect(-400, -400, 2400, 1800);
    var gr2 = ctx.createRadialGradient(S.isikX, S.isikY, 10, S.isikX, S.isikY, 260);
    gr2.addColorStop(0, 'rgba(255,226,150,' + (0.30 * k).toFixed(3) + ')');
    gr2.addColorStop(0.6, 'rgba(255,214,120,' + (0.12 * k).toFixed(3) + ')');
    gr2.addColorStop(1, 'rgba(255,214,120,0)');
    ctx.fillStyle = gr2;
    ctx.beginPath(); ctx.arc(S.isikX, S.isikY, 260, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  function yerelCizimler(ctx, t) {
    var b = S.yerelBalon;
    if (b) {
      var e = Z() - b.bas;
      if (e > b.sn) S.yerelBalon = null;
      else {
        var k = DF.sek(sinir(e / 0.5)) * (1 - sinir((e - b.sn + 0.4) / 0.4));
        ctx.save(); ctx.globalAlpha *= sinir(k);
        ctx.fillStyle = '#FFFBF2';
        ctx.beginPath(); ctx.arc(b.x, b.y, 80 * k, 0, 7); ctx.fill();
        ctx.beginPath(); ctx.arc(b.x - 70, b.y + 80, 14 * k, 0, 7); ctx.fill();
        b.ciz(ctx, b.x, b.y, 80 * k, t);
        ctx.restore();
      }
    }
    var m = S.yerelBuyutec;
    if (m) {
      var ac = sinir((Z() - m.bas) / 0.6), kap = m.kapan ? sinir((Z() - m.kapan) / 0.5) : 0;
      var q = DF.yumusak(ac) * (1 - kap), cx = m.x + (800 - m.x) * q, cy = m.y + (470 - m.y) * q, r = 40 + 200 * q;
      ctx.save();
      ctx.fillStyle = 'rgba(46,58,92,' + (0.3 * q).toFixed(3) + ')'; ctx.fillRect(-400, -400, 2400, 1800);
      ctx.fillStyle = '#FFFBF2'; ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.fill();
      ctx.strokeStyle = '#8a5a3c'; ctx.lineWidth = 18; ctx.stroke();
      try { g.SAHNE && SAHNE.ipucuCiz && SAHNE.ipucuCiz(ctx, m.ip, cx, cy, r * 0.85, t); } catch (e) { hata('SAHNE.ipucuCiz', e); }
      ctx.restore();
    }
    if (S.yerelOk && S.asama === 'bitti') {
      var p = 1 + 0.06 * Math.sin(t * Math.PI * 2 / 1.4);
      ctx.save(); ctx.translate(1440, 500); ctx.scale(p, p);
      ctx.fillStyle = '#8DB38B'; ctx.beginPath(); ctx.arc(0, 0, 95, 0, 7); ctx.fill();
      ctx.fillStyle = '#FFFBF2'; ctx.beginPath();
      ctx.moveTo(-45, -22); ctx.lineTo(5, -22); ctx.lineTo(5, -52); ctx.lineTo(55, 0); ctx.lineTo(5, 52); ctx.lineTo(5, 22); ctx.lineTo(-45, 22); ctx.closePath(); ctx.fill();
      ctx.restore();
    }
  }

  OYUN.ciz = function (ctx) {
    if (!S) return;
    var t = Z();
    try {
      // yeni SAHNE (TASMA tanımlı) vaka/bölüm nesnesi alır; eskisi vaka numarası
      if (g.SAHNE && SAHNE.ciz) SAHNE.ciz(ctx, S.sahne, t, SAHNE.TASMA != null ? S.B : S.no, S.asama);
      else { ctx.fillStyle = '#FFF3DC'; ctx.fillRect(-400, -400, 2400, 1800); }
    } catch (e) { hata('SAHNE.ciz', e); }
    try {
      detayAl(ctx);
      if (S.hedef && ogretici()) {
        if (S.hedef.tur === 'nokta') parlakHalka(ctx, S.hedef.x, S.hedef.y, S.hedef.r, t);
        else parlakHalka(ctx, S.bx, BILBO_Y - 50, 110, t);
      }
      izCiz(ctx, t);
      kusCiz(ctx, t);
    } catch (e) { hata('ciz.nokta', e); }
    // mağdur sol kenardan girip çıkarken Feza ile Bilbo'nun ARKASINDAN geçer
    var arkada = S.magdur.gorunur && S.magdur.x < 470;
    if (arkada) karakterCiz(ctx, S.magdur, t);
    try { if (g.FEZA && FEZA.cizAt) FEZA.cizAt(ctx, S.fx, FEZA_Y, FEZA_BOY, S.feza, t); } catch (e) { hata('FEZA.cizAt', e); }
    bilboCiz(ctx, t);
    var l = S.supheliler.filter(function (a) { return a.gorunur && a.durum !== 'gitti'; });
    if (S.magdur.gorunur && !arkada) l.push(S.magdur);
    l.sort(function (p, q) { return (p.y - q.y) || (p.x - q.x); });
    l.forEach(function (a) { if (a.vurgu) vurguHale(ctx, a, t); karakterCiz(ctx, a, t); });
    if (S.esya && S.esya.olcek > 0.01) {
      try { if (S.esya.hale > 0.01) esyaHale(ctx, S.esya, t); } catch (e) { hata('esyaHale', e); }
      try { esyaCiz(ctx, S.v.esya, S.esya.x, S.esya.y - 4 * Math.sin(t * 2.4), S.esya.r * S.esya.olcek, t); } catch (e) { hata('esya', e); }
    }
    try { g.SAHNE && SAHNE.onCiz && SAHNE.onCiz(ctx, S.sahne, t); } catch (e) { hata('SAHNE.onCiz', e); }
    try { aramaIsaretleri(ctx, t); detayCiz(ctx,t); } catch (e) { hata('aramaIsaretleri', e); }
    // el feneri loşluğu + ışık + pırıltı: sahnenin ve karakterlerin üstüne, arayüzün altına
    try { if (g.FENER && FENER.ciz) FENER.ciz(ctx, t); } catch (e) { hata('FENER.ciz', e); }
    try { acilisCiz(ctx, t); } catch (e) { hata('acilisCiz', e); }
    try { isikCiz(ctx); yerelCizimler(ctx, t); if (S.mini && g.MERCEK && MERCEK.draw) MERCEK.draw(ctx, S.mini, t); } catch (e) { hata('ciz.yerel', e); }
  };
})(window);
