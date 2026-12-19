/* VAKALAR — Dedektif Feza'nın vaka verisi, şeması (v2) ve doğrulaması. Ayrıntı: PLAN50.md §6.
   Bu dosya: şema, yardımcılar, Simit Sokağı (vaka 1–10). Öteki mahalleler src/vakalar2.js … vakalar5.js içinde
   VAKALAR.ekle([...]) ile eklenir; deneme vakaları (901+) tests/deneme_vakalar.js içindedir.

   Şüpheli:  VAKALAR.s(id, tur, boy, sapka, gozluk, atki, cizme, el)
     tur: kedi tavsan ordek ayi tilki kirpi fare kurbaga | marti kaplumbaga baykus sincap kuzu inek
     boy: 'kucuk'|'buyuk'   sapka/atki/cizme: null|'kirmizi'|'mavi'|'sari'|'yesil'   gozluk: true|false
     el: null|'balon'|'cicek'|'dondurma'
   Vaka:
     { no, alan, id, esya, sahne, hava, magdur, olay, son, suclu, supheliler:[…], ipuclari:[…],
       ogretici?:true (yalnız vaka 1), kutlama?:'balon'|'fener'|'kabarcik'|'isik', sonFeza?:true,
       bolum2?: { sahne, hava, gecis:'vN_gecis', suclu, supheliler:[…], ipuclari:[…] } }
   İpucu:
     { ozellik:'sapka'|'atki'|'gozluk'|'boy'|'tur'|'cizme'|'el'|'ayni'|'ve',
       deger: değer | 'var' | [değer, değer] (ya da / sınıf) | ['sapka','atki'] ('ayni' için),
       ve?: [{ozellik,deger}, {ozellik,deger}] (yalnız ozellik:'ve'),
       degil?:true, kart?:'tuy', emin?:false, duzelt?: j (yerine geçtiği ipucunun sırası, 0'dan),
       bulus:'buyutec'|'tanik'|'iz'|'ses'|'bilbo'|'foto'|'golge', nokta:'…', ara?:'fener',
       mini: null | 'toz'|'resim'|'iz'|'ip'|'ses'|'yol'|'yapboz'|'net'|'fark'|'sandik'|'golge' | {tur:'…', …ayar},
       anlat?:true, zincir?:true, ses:['vN_iK', '#efekt'?, 'duzelt_don'?], ele:'ele_…' }
     ses: sırayla çalınır; '#ad' ile başlayan SES.efekt(ad), diğerleri SES.soyle(anahtar) (metinler.json).
   İpuçları SIRAYLA bulunur; her adım en az birini eler, sonda yalnız `suclu` kalır (VAKALAR.kontrol()).
   Tarayıcıda window.VAKALAR, node'da module.exports (ve globalThis.VAKALAR). Hiçbir tarayıcı modülüne bağlı değildir. */
(function (g) {
  'use strict';
  function s(id, tur, boy, sapka, gozluk, atki, cizme, el) {
    return { id: id, tur: tur, boy: boy, sapka: sapka || null, gozluk: !!gozluk, atki: atki || null, cizme: cizme || null, el: el || null };
  }

  var L = [
    { no: 1, alan: 1, id: 'sepet', esya: 'sepet', sahne: 'firin', ogretici: true, magdur: s('m', 'ayi', 'buyuk', null, false, null),
      olay: 'v1_olay', son: 'v1_son', suclu: 'a',
      supheliler: [s('a', 'kedi', 'kucuk', 'kirmizi'), s('b', 'tavsan', 'kucuk', 'mavi'), s('c', 'ordek', 'kucuk', null)],
      ipuclari: [
        { ozellik: 'sapka', deger: 'kirmizi', bulus: 'buyutec', nokta: 'tezgah', mini: 'toz', ses: ['v1_i1'], ele: 'ele_sapka_kirmizi' }
      ] },
    { no: 2, alan: 1, id: 'top', esya: 'top', sahne: 'park', magdur: s('m', 'kurbaga', 'kucuk', null, false, null),
      olay: 'v2_olay', son: 'v2_son', suclu: 'a',
      supheliler: [s('a', 'tavsan', 'kucuk', null, true, 'sari'), s('b', 'kirpi', 'kucuk', null, false, 'sari'),
                   s('c', 'tilki', 'buyuk', null, true, null), s('d', 'fare', 'kucuk', null, false, 'mavi')],
      ipuclari: [
        { ozellik: 'gozluk', deger: 'var', bulus: 'tanik', nokta: 'agac', mini: 'resim', ses: ['v2_i1'], ele: 'ele_gozluk_var' },
        { ozellik: 'atki', deger: 'sari', bulus: 'buyutec', nokta: 'cali', mini: null, ses: ['v2_i2'], ele: 'ele_atki_sari' }
      ] },
    { no: 3, alan: 1, id: 'ucurtma', esya: 'ucurtma', sahne: 'park', magdur: s('m', 'ordek', 'kucuk', null, false, null),
      olay: 'v3_olay', son: 'v3_son', suclu: 'c',
      supheliler: [s('a', 'fare', 'kucuk', 'yesil'), s('b', 'tilki', 'buyuk', null), s('c', 'ayi', 'buyuk', 'yesil'), s('d', 'kedi', 'kucuk', 'kirmizi')],
      ipuclari: [
        { ozellik: 'boy', deger: 'buyuk', bulus: 'iz', nokta: 'birikinti', mini: 'iz', ses: ['v3_i1'], ele: 'ele_boy_buyuk' },
        { ozellik: 'sapka', deger: 'yesil', bulus: 'buyutec', nokta: 'bank', mini: null, ses: ['v3_i2'], ele: 'ele_sapka_yesil' }
      ] },
    { no: 4, alan: 1, id: 'bal', esya: 'bal', sahne: 'firin', magdur: s('m', 'ayi', 'buyuk', null, false, null),
      olay: 'v4_olay', son: 'v4_son', suclu: 'c',
      supheliler: [s('a', 'tavsan', 'kucuk', 'mavi', false, 'mavi'), s('b', 'ordek', 'kucuk', null, false, 'kirmizi'), s('c', 'kirpi', 'kucuk', null, false, 'mavi'),
                   s('d', 'tilki', 'buyuk', 'kirmizi', false, 'mavi'), s('e', 'fare', 'kucuk', 'sari', false, 'kirmizi')],
      ipuclari: [
        { ozellik: 'sapka', deger: 'var', degil: true, bulus: 'tanik', nokta: 'cati', mini: null, ses: ['v4_i1'], ele: 'ele_sapka_yok' },
        { ozellik: 'atki', deger: 'mavi', bulus: 'buyutec', nokta: 'cuval', mini: 'ip', ses: ['v4_i2'], ele: 'ele_atki_mavi' }
      ] },
    { no: 5, alan: 1, id: 'zil', esya: 'zil', sahne: 'meydan', magdur: s('m', 'tavsan', 'kucuk', null, false, null),
      olay: 'v5_olay', son: 'v5_son', suclu: 'd',
      supheliler: [s('a', 'ordek', 'kucuk', null, true, null), s('b', 'kedi', 'kucuk', null, false, 'sari'), s('c', 'kurbaga', 'kucuk', null, false, 'kirmizi'),
                   s('d', 'kedi', 'kucuk', null, true, 'kirmizi'), s('e', 'fare', 'kucuk', null, false, null)],
      ipuclari: [
        { ozellik: 'tur', deger: 'kedi', bulus: 'ses', nokta: 'cesme', mini: 'ses', ses: ['v5_i1a', '#miyav', 'v5_i1b'], ele: 'ele_tur_kedi' },
        { ozellik: 'atki', deger: 'kirmizi', bulus: 'buyutec', nokta: 'saat', mini: null, ses: ['v5_i2'], ele: 'ele_atki_kirmizi' }
      ] },
    { no: 6, alan: 1, id: 'tren', esya: 'tren', sahne: 'meydan', magdur: s('m', 'ordek', 'kucuk', null, false, null),
      olay: 'v6_olay', son: 'v6_son', suclu: 'e',
      supheliler: [s('a', 'ayi', 'buyuk', 'mavi', true), s('b', 'tavsan', 'buyuk', 'kirmizi', false), s('c', 'kedi', 'kucuk', 'mavi', true),
                   s('d', 'kirpi', 'kucuk', null, false), s('e', 'fare', 'kucuk', 'mavi', false), s('f', 'tilki', 'buyuk', 'mavi', false)],
      ipuclari: [
        { ozellik: 'sapka', deger: 'mavi', bulus: 'bilbo', nokta: 'posta', mini: 'yol', ses: ['v6_i1'], ele: 'ele_sapka_mavi' },
        { ozellik: 'boy', deger: 'kucuk', bulus: 'iz', nokta: 'birikinti', mini: 'iz', ses: ['v6_i2'], ele: 'ele_boy_kucuk' },
        { ozellik: 'gozluk', deger: 'var', degil: true, bulus: 'tanik', nokta: 'fener', mini: null, ses: ['v6_i3'], ele: 'ele_gozluk_yok' }
      ] },
    { no: 7, alan: 1, id: 'semsiye', esya: 'semsiye', sahne: 'park', magdur: s('m', 'kedi', 'kucuk', null, false, 'sari'),
      olay: 'v7_olay', son: 'v7_son', suclu: 'c',
      supheliler: [s('a', 'fare', 'kucuk', 'yesil', true), s('b', 'ayi', 'buyuk', 'yesil', false, 'mavi'),
                   s('c', 'tilki', 'buyuk', 'yesil', true), s('d', 'kirpi', 'kucuk', 'mavi', false),
                   s('e', 'tavsan', 'buyuk', 'mavi', true), s('f', 'ordek', 'kucuk', null, false)],
      ipuclari: [
        { ozellik: 'boy', deger: 'buyuk', bulus: 'iz', nokta: 'birikinti', mini: 'iz', ses: ['v7_i1'], ele: 'ele_boy_buyuk' },
        { ozellik: 'gozluk', deger: 'var', bulus: 'tanik', nokta: 'cit', mini: null, ses: ['v7_i2'], ele: 'ele_gozluk_var' },
        { ozellik: 'sapka', deger: 'yesil', bulus: 'buyutec', nokta: 'agac', mini: 'resim', ses: ['v7_i3'], ele: 'ele_sapka_yesil' }
      ] },
    { no: 8, alan: 1, id: 'pasta', esya: 'pasta', sahne: 'firin', magdur: s('m', 'ayi', 'buyuk', null, false, 'mavi'),
      olay: 'v8_olay', son: 'v8_son', suclu: 'b',
      supheliler: [s('a', 'tilki', 'buyuk', 'kirmizi', true, 'sari'), s('b', 'fare', 'kucuk', 'kirmizi', false, 'sari'),
                   s('c', 'tavsan', 'kucuk', 'mavi', false, 'sari'), s('d', 'kedi', 'buyuk', 'kirmizi', false, 'mavi'),
                   s('e', 'kurbaga', 'kucuk', null, true, 'sari'), s('f', 'kirpi', 'kucuk', 'kirmizi', true, 'kirmizi')],
      ipuclari: [
        { ozellik: 'atki', deger: 'sari', bulus: 'bilbo', nokta: 'cuval', mini: 'yol', ses: ['v8_i1'], ele: 'ele_atki_sari' },
        { ozellik: 'sapka', deger: 'kirmizi', bulus: 'buyutec', nokta: 'tezgah', mini: 'toz', ses: ['v8_i2'], ele: 'ele_sapka_kirmizi' },
        { ozellik: 'gozluk', deger: 'var', degil: true, bulus: 'tanik', nokta: 'cati', mini: null, ses: ['v8_i3'], ele: 'ele_gozluk_yok' }
      ] },
    { no: 9, alan: 1, id: 'davul', esya: 'davul', sahne: 'meydan', magdur: s('m', 'tavsan', 'kucuk', 'yesil'),
      olay: 'v9_olay', son: 'v9_son', suclu: 'f',
      supheliler: [s('a', 'kedi', 'kucuk', null, true, 'mavi'), s('b', 'ordek', 'buyuk', null, true, 'kirmizi'),
                   s('c', 'ayi', 'buyuk', 'mavi', false), s('d', 'ordek', 'kucuk', null, false, 'mavi'),
                   s('e', 'kurbaga', 'kucuk', 'sari', true, 'sari'), s('f', 'ordek', 'kucuk', 'kirmizi', true, 'mavi')],
      ipuclari: [
        { ozellik: 'gozluk', deger: 'var', bulus: 'tanik', nokta: 'fener', mini: null, ses: ['v9_i1'], ele: 'ele_gozluk_var' },
        { ozellik: 'tur', deger: 'ordek', bulus: 'ses', nokta: 'saat', mini: 'ses', ses: ['v9_i2', '#vak'], ele: 'ele_tur_ordek' },
        { ozellik: 'atki', deger: 'mavi', bulus: 'buyutec', nokta: 'posta', mini: 'ip', ses: ['v9_i3'], ele: 'ele_atki_mavi' }
      ] },
    { no: 10, alan: 1, id: 'yildiz', esya: 'yildiz', sahne: 'meydan', kutlama: 'fener', magdur: s('m', 'kirpi', 'kucuk', 'sari', true),
      olay: 'v10_olay', son: 'v10_son', suclu: 'd',
      supheliler: [s('a', 'ordek', 'kucuk', 'yesil', false, 'mavi'), s('b', 'tilki', 'buyuk', 'yesil', false, 'kirmizi'),
                   s('c', 'fare', 'kucuk', 'mavi', true, 'kirmizi'), s('d', 'tavsan', 'kucuk', 'yesil', false, 'kirmizi'),
                   s('e', 'kedi', 'kucuk', 'sari', false, 'kirmizi'), s('f', 'ayi', 'buyuk', 'sari', true, 'kirmizi')],
      ipuclari: [
        { ozellik: 'atki', deger: 'kirmizi', bulus: 'buyutec', nokta: 'cesme', mini: 'ip', ses: ['v10_i1'], ele: 'ele_atki_kirmizi' },
        { ozellik: 'boy', deger: 'kucuk', bulus: 'iz', nokta: 'birikinti', mini: 'iz', ses: ['v10_i2'], ele: 'ele_boy_kucuk' },
        { ozellik: 'sapka', deger: 'yesil', bulus: 'bilbo', nokta: 'posta', mini: 'yol', ses: ['v10_i3'], ele: 'ele_sapka_yesil' }
      ] }
  ];

  var V = { liste: L, s: s };

  /* ---------------- sabit tablolar ---------------- */
  V.TURLER = ['kedi', 'tavsan', 'ordek', 'ayi', 'tilki', 'kirpi', 'fare', 'kurbaga',
              'marti', 'kaplumbaga', 'baykus', 'sincap', 'kuzu', 'inek'];
  V.RENKLER = ['kirmizi', 'mavi', 'sari', 'yesil'];
  V.ELDEKI = ['balon', 'cicek', 'dondurma'];
  V.SESLI = ['kedi', 'ordek', 'kurbaga', 'marti', 'baykus', 'kuzu', 'inek'];
  /* sesle tanınan türlerin efekt adı (KARAKTER.SES ile aynı; ses masası ve 'ses' ipucu bunu çalar) */
  V.TUR_SES = { kedi: 'miyav', ordek: 'vak', kurbaga: 'vrak', marti: 'gak', baykus: 'huhu', kuzu: 'mee', inek: 'moo' };
  V.KUSLAR = ['ordek', 'marti', 'baykus'];
  V.OZELLIKLER = ['sapka', 'atki', 'gozluk', 'boy', 'tur', 'cizme', 'el', 'ayni', 've'];
  V.BULUSLAR = ['buyutec', 'tanik', 'iz', 'ses', 'bilbo', 'foto', 'golge'];
  V.MINILER = ['toz', 'resim', 'iz', 'ip', 'ses', 'yol', 'yapboz', 'net', 'fark', 'sandik', 'golge'];
  V.HAVALAR = ['yagmur', 'aksam', 'gece', 'senlik'];
  V.KUTLAMALAR = ['balon', 'fener', 'kabarcik', 'isik'];
  /* Sahnelerin beş adlandırılmış noktası (koordinatlar SAHNE / SAHNE_EK içinde; burada yalnız adlar). */
  V.NOKTALAR = {
    firin: ['cati', 'tezgah', 'kapi', 'cuval', 'birikinti'],
    park: ['cit', 'cali', 'bank', 'agac', 'birikinti'],
    meydan: ['cesme', 'saat', 'posta', 'birikinti', 'fener'],
    iskele: ['gise', 'cansimidi', 'baba', 'direk', 'birikinti'],
    vapur: ['baca', 'filika', 'cay', 'kamara', 'guverte'],
    carsi: ['lamba', 'hali', 'baharat', 'bakir', 'dokuntu'],
    avlu: ['sadirvan', 'cinar', 'masa', 'kemer', 'camur'],
    ada: ['kosk', 'bisiklet', 'dondurmaci', 'begonvil', 'toprak'],
    plaj: ['sandal', 'semsiye', 'kale', 'denizfeneri', 'kum'],
    lunapark: ['donmedolap', 'atlikarinca', 'pamukseker', 'balonlar', 'camur'],
    cadir: ['perde', 'minder', 'sandik', 'fenerler', 'talas']
  };
  /* Her sahnede ayak izinin bulunabildiği yer (SAHNE.izYeri ile aynı). */
  V.IZ_YERI = { firin: 'birikinti', park: 'birikinti', meydan: 'birikinti', iskele: 'birikinti', vapur: 'guverte',
                carsi: 'dokuntu', avlu: 'camur', ada: 'toprak', plaj: 'kum', lunapark: 'camur', cadir: 'talas' };
  V.ALANLAR = [
    { no: 1, id: 'simit',    ilk: 1,  son: 10, sahneler: ['firin', 'park', 'meydan'], simge: 'simit',      bitti: 'hepsi_bitti' },
    { no: 2, id: 'iskele',   ilk: 11, son: 20, sahneler: ['iskele', 'vapur'],        simge: 'vapur',      giris: 'alan2_giris', bitti: 'alan2_bitti' },
    { no: 3, id: 'carsi',    ilk: 21, son: 30, sahneler: ['carsi', 'avlu'],          simge: 'lamba',      giris: 'alan3_giris', bitti: 'alan3_bitti' },
    { no: 4, id: 'ada',      ilk: 31, son: 40, sahneler: ['ada', 'plaj'],            simge: 'bisiklet',   giris: 'alan4_giris', bitti: 'alan4_bitti' },
    { no: 5, id: 'lunapark', ilk: 41, son: 50, sahneler: ['lunapark', 'cadir'],      simge: 'donmedolap', giris: 'alan5_giris', bitti: 'final_bitti' }
  ];

  /* ---------------- liste ---------------- */
  function sirala() { L.sort(function (a, b) { return a.no - b.no; }); }
  V._cift = [];      /* aynı ekle() çağrısında iki kez gelen numaralar (kontrol() bildirir) */
  V.degisenler = []; /* ekle() ile yerine konan (önceden tanımlı) numaralar */
  /* Vaka ekler ya da aynı numaralıyı yenisiyle değiştirir; liste hep numaraya göre sıralı kalır (aynı dizi). */
  V.ekle = function (dizi) {
    if (!dizi) return V;
    if (!Array.isArray(dizi)) dizi = [dizi];
    var gorulen = {};
    for (var i = 0; i < dizi.length; i++) {
      var v = dizi[i];
      if (!v || typeof v !== 'object' || typeof v.no !== 'number' || !isFinite(v.no)) continue;
      if (gorulen[v.no]) V._cift.push(v.no);
      gorulen[v.no] = true;
      var yer = -1;
      for (var j = 0; j < L.length; j++) if (L[j].no === v.no) { yer = j; break; }
      if (yer >= 0) { L[yer] = v; V.degisenler.push(v.no); } else L.push(v);
    }
    sirala();
    return V;
  };
  V.bul = function (no) { no = +no; for (var i = 0; i < L.length; i++) if (L[i].no === no) return L[i]; return null; };
  /* Numaranın mahallesi: ALANLAR öğesi ya da null (deneme vakaları 901+ için null). */
  V.alan = function (no) {
    no = +no;
    for (var i = 0; i < V.ALANLAR.length; i++) { var a = V.ALANLAR[i]; if (no >= a.ilk && no <= a.son) return a; }
    return null;
  };
  /* Mahalle numarası (1–5; bilinmeyen / deneme: 0). */
  V.alanNo = function (no) { var v = V.bul(no); if (v && typeof v.alan === 'number') return v.alan; var a = V.alan(no); return a ? a.no : 0; };

  /* ---------------- eşleşme ---------------- */
  function tek(s, p) {
    var es;
    if (p.ozellik === 'ayni') { var a = s[p.deger[0]], b = s[p.deger[1]]; es = a != null && a !== false && a === b; }
    else { var d = s[p.ozellik];
      es = p.deger === 'var' ? (d !== null && d !== false && d !== undefined)
         : Array.isArray(p.deger) ? p.deger.indexOf(d) >= 0 : d === p.deger; }
    return p.degil ? !es : es;
  }
  /* Şüpheli bu ipucuna uyuyor mu? (uyuyorsa KALIR, uymuyorsa elenir) */
  V.uyar = function (s, ip) { return ip.ozellik === 've' ? ip.ve.every(function (p) { return tek(s, p); }) : tek(s, ip); };

  /* ---------------- düzeltme ve bölüm yardımcıları (motor ve doğrulama aynısını kullanır) ---------------- */
  function sonSira(ipuclari, k) { return (typeof k === 'number') ? k : (ipuclari || []).length - 1; }
  /* 0…k arasındaki, sonradan (k'ye kadar) `duzelt` ile yerine geçilmemiş ipuçlarının SIRALARI. */
  V.etkinSira = function (ipuclari, k) {
    ipuclari = ipuclari || []; k = Math.min(sonSira(ipuclari, k), ipuclari.length - 1);
    var r = [];
    for (var i = 0; i <= k; i++) {
      var gecildi = false;
      for (var j = i + 1; j <= k; j++) if (ipuclari[j] && ipuclari[j].duzelt === i) { gecildi = true; break; }
      if (!gecildi) r.push(i);
    }
    return r;
  };
  /* Aynısı, ipucu nesneleri olarak. */
  V.etkin = function (ipuclari, k) { return V.etkinSira(ipuclari, k).map(function (i) { return ipuclari[i]; }); };
  /* k. ipucuyla eleme BAŞLAMADAN sırada durması gerekenler (aynı şüpheli nesneleri, sırası korunur). */
  V.hatOnce = function (supheliler, ipuclari, k) {
    supheliler = supheliler || []; ipuclari = ipuclari || [];
    if (!(k > 0)) return supheliler.slice();
    var ip = ipuclari[k];
    if (ip && typeof ip.duzelt === 'number') {
      var e = V.etkin(ipuclari, k).filter(function (p) { return p !== ip; });
      return supheliler.filter(function (x) { return e.every(function (p) { return V.uyar(x, p); }); });
    }
    var once = ipuclari[k - 1];
    return V.hatOnce(supheliler, ipuclari, k - 1).filter(function (x) { return !once || V.uyar(x, once); });
  };
  /* k. ipucuyla elemeden SONRA kalanlar (k verilmezse son ipucu: bölümün sonu). */
  V.kalan = function (supheliler, ipuclari, k) {
    k = sonSira(ipuclari, k);
    if (k < 0) return (supheliler || []).slice();
    var ip = ipuclari[k];
    return V.hatOnce(supheliler, ipuclari, k).filter(function (x) { return !ip || V.uyar(x, ip); });
  };
  /* k. ipucundaki düzeltmede sıraya GERİ GELENLER (düzeltme yoksa boş). */
  V.geriGelen = function (supheliler, ipuclari, k) {
    var ip = (ipuclari || [])[k];
    if (!ip || typeof ip.duzelt !== 'number' || !(k > 0)) return [];
    var onceki = V.kalan(supheliler, ipuclari, k - 1);
    return V.hatOnce(supheliler, ipuclari, k).filter(function (x) { return onceki.indexOf(x) < 0; });
  };
  V.bolumSayisi = function (v) { return v && v.bolum2 ? 2 : 1; };
  /* n=1: vakanın kendisi; n=2: bolum2 alanları + vakanın no, alan, id, esya, magdur, son, kutlama, sonFeza. */
  V.bolum = function (v, n) {
    if (typeof v === 'number') v = V.bul(v);
    if (!v) return null;
    if (n !== 2) return v;
    var b = v.bolum2; if (!b) return null;
    var r = {}, k;
    for (k in b) if (Object.prototype.hasOwnProperty.call(b, k)) r[k] = b[k];
    ['no', 'alan', 'id', 'esya', 'magdur', 'son', 'kutlama', 'sonFeza'].forEach(function (a) { if (v[a] !== undefined) r[a] = v[a]; });
    r.bolum = 2;
    return r;
  };

  /* ---------------- doğrulama ---------------- */
  function icinde(dizi, x) { return dizi.indexOf(x) >= 0; }
  function renkMi(x) { return icinde(V.RENKLER, x); }
  /* tek şartın (ozellik + deger) geçerliliği; sorun metni ya da '' */
  function degerSorun(p, icte) {
    var d = p.deger, oz = p.ozellik;
    function ikili(gecerli) {
      return Array.isArray(d) && d.length >= 2 && d.every(gecerli) &&
        d.every(function (x, i) { return d.indexOf(x) === i; });
    }
    switch (oz) {
      case 'sapka': case 'atki': case 'cizme':
        if (d === 'var' || renkMi(d) || (ikili(renkMi) && d.length === 2)) return '';
        return oz + ' değeri geçersiz: ' + JSON.stringify(d);
      case 'gozluk': return d === 'var' ? '' : 'gozluk değeri yalnız "var" olur: ' + JSON.stringify(d);
      case 'boy': return (d === 'buyuk' || d === 'kucuk') ? '' : 'boy değeri geçersiz: ' + JSON.stringify(d);
      case 'tur':
        if (icinde(V.TURLER, d) || ikili(function (x) { return icinde(V.TURLER, x); })) return '';
        return 'tür geçersiz: ' + JSON.stringify(d);
      case 'el':
        if (d === 'var' || icinde(V.ELDEKI, d) || ikili(function (x) { return icinde(V.ELDEKI, x); })) return '';
        return 'elindeki değeri geçersiz: ' + JSON.stringify(d);
      case 'ayni':
        if (icte) return '"ve" içinde "ayni" olmaz';
        if (Array.isArray(d) && d.length === 2 && d[0] !== d[1] &&
            d.every(function (x) { return icinde(['sapka', 'atki', 'cizme'], x); })) return '';
        return '"ayni" değeri iki ayrı eşya olmalı (sapka/atki/cizme): ' + JSON.stringify(d);
      default: return 'özellik geçersiz: ' + JSON.stringify(oz);
    }
  }
  function tekDeger(ip) { return ip.ozellik !== 've' && ip.ozellik !== 'ayni' && !Array.isArray(ip.deger); }
  function supheliSorun(x) {
    var r = [];
    if (!x || typeof x !== 'object') return ['şüpheli nesne değil'];
    if (!icinde(V.TURLER, x.tur)) r.push('tür geçersiz: ' + x.tur);
    if (x.boy !== 'buyuk' && x.boy !== 'kucuk') r.push('boy geçersiz: ' + x.boy);
    ['sapka', 'atki', 'cizme'].forEach(function (a) { if (x[a] != null && !renkMi(x[a])) r.push(a + ' rengi geçersiz: ' + x[a]); });
    if (x.gozluk !== true && x.gozluk !== false) r.push('gözlük true/false olmalı');
    if (x.el != null && !icinde(V.ELDEKI, x.el)) r.push('elindeki geçersiz: ' + x.el);
    return r;
  }
  function imza(x) { return [x.tur, x.boy, x.sapka || '-', x.gozluk ? 'g' : '-', x.atki || '-', x.cizme || '-', x.el || '-'].join('|'); }

  function miniSorun(ip) {
    if (!('mini' in ip)) return ['"mini" alanı yok (masa oyunu yoksa mini: null yazılır)'];
    var m = ip.mini;
    if (m === null) return [];
    var tur = (typeof m === 'string') ? m : (m && typeof m === 'object' ? m.tur : null);
    if (!icinde(V.MINILER, tur)) return ['masa oyunu türü tanımsız: ' + JSON.stringify(m)];
    var a = (typeof m === 'object') ? m : {}, r = [];
    var tekTur = ip.ozellik === 'tur' && !Array.isArray(ip.deger) && !ip.degil;
    switch (tur) {
      case 'toz':
        if (a.kat !== undefined && !icinde(['toz', 'bugu', 'kum', 'camur'], a.kat)) r.push('toz katı geçersiz: ' + a.kat);
        break;
      case 'resim':
        if (!(tekDeger(ip) && icinde(['sapka', 'atki', 'gozluk', 'cizme', 'el'], ip.ozellik)))
          r.push('resim masası yalnız tek değerli şapka/atkı/gözlük/çizme/elindeki ipucunda olur');
        break;
      case 'iz':
        if (!((ip.ozellik === 'boy') || (ip.ozellik === 'cizme' && ip.deger === 'var')))
          r.push('iz masası yalnız boy ya da çizme=var ipucunda olur');
        break;
      case 'ip':
        if (!(ip.ozellik === 'atki' && renkMi(ip.deger) && !ip.degil)) r.push('ip masası yalnız atkı rengi ipucunda olur');
        break;
      case 'ses':
        if (!(tekTur && icinde(V.SESLI, ip.deger))) r.push('ses masası yalnız sesli tek tür ipucunda olur');
        else if (!(ip.ses || []).some(function (k) { return k === '#' + V.TUR_SES[ip.deger]; }))
          r.push('ses masası: ses dizisinde #' + V.TUR_SES[ip.deger] + ' yok');
        break;
      case 'yol':
        if (ip.bulus !== 'bilbo') r.push('yol masası yalnız bulus:"bilbo" ipucunda olur');
        if (a.adim !== undefined && !icinde([3, 4, 5], a.adim)) r.push('yol adımı 3/4/5 olmalı: ' + a.adim);
        break;
      case 'yapboz':
        if (!icinde([4, 6], a.parca)) r.push('yapboz parçası 4 ya da 6 olmalı: ' + a.parca);
        break;
      case 'net': break;
      case 'fark':
        if (!icinde([1, 2, 3], a.adet)) r.push('fark adedi 1/2/3 olmalı: ' + a.adet);
        break;
      case 'sandik':
        if (!icinde([3, 4], a.uzunluk)) r.push('sandık uzunluğu 3 ya da 4 olmalı: ' + a.uzunluk);
        if (a.gizle !== undefined && typeof a.gizle !== 'boolean') r.push('sandık gizle true/false olmalı');
        break;
      case 'golge':
        if (!(tekTur || (ip.ozellik === 'sapka' && ip.deger === 'var' && !ip.degil) ||
              (ip.ozellik === 'el' && icinde(V.ELDEKI, ip.deger) && !ip.degil)))
          r.push('gölge masası yalnız tek tür / şapka=var / elindeki=değer ipucunda olur');
        break;
    }
    return r;
  }

  function bolumKontrol(sorun, v, b, ad) {
    function yaz(m) { sorun.push(ad + ': ' + m); }
    var sup = Array.isArray(b.supheliler) ? b.supheliler : [];
    var ips = Array.isArray(b.ipuclari) ? b.ipuclari : [];
    var noktalar = V.NOKTALAR[b.sahne];
    if (!noktalar) yaz('sahne tanımsız: ' + b.sahne);
    else if (v.alan >= 1 && V.ALANLAR[v.alan - 1] && !icinde(V.ALANLAR[v.alan - 1].sahneler, b.sahne))
      yaz('sahne "' + b.sahne + '" bu mahallenin sahnelerinden değil');
    if (b.hava != null && !icinde(V.HAVALAR, b.hava)) yaz('hava geçersiz: ' + b.hava);
    if (sup.length < 3 || sup.length > 8) yaz('şüpheli sayısı 3–8 olmalı (' + sup.length + ')');
    if (ips.length < 1 || ips.length > 4) yaz('ipucu sayısı 1–4 olmalı (' + ips.length + ')');
    var idler = {}, imzalar = {};
    sup.forEach(function (x) {
      supheliSorun(x).forEach(function (m) { yaz('şüpheli ' + (x && x.id) + ': ' + m); });
      if (!x) return;
      if (idler[x.id]) yaz('şüpheli adı tekrar ediyor: ' + x.id);
      idler[x.id] = true;
      var im = imza(x);
      if (imzalar[im]) yaz('şüpheli ' + imzalar[im] + ' ile ' + x.id + ' birbirinin aynısı');
      else imzalar[im] = x.id;
    });
    if (!idler[b.suclu]) yaz('suçlu "' + b.suclu + '" şüpheliler arasında yok');

    var kullan = {}, yapiBozuk = false;
    ips.forEach(function (ip, i) {
      var y = 'ipucu ' + (i + 1);
      if (!ip || typeof ip !== 'object') { yaz(y + ': nesne değil'); yapiBozuk = true; return; }
      if (!icinde(V.OZELLIKLER, ip.ozellik)) { yaz(y + ': özellik geçersiz: ' + ip.ozellik); yapiBozuk = true; return; }
      if (ip.ozellik === 've') {
        if (!Array.isArray(ip.ve) || ip.ve.length !== 2) { yaz(y + ': "ve" iki şart ister'); yapiBozuk = true; return; }
        var bozuk = false;
        ip.ve.forEach(function (p) {
          var m = (p && p.ozellik !== 've') ? degerSorun(p, true) : '"ve" içinde "ve" olmaz';
          if (m) { yaz(y + ': ' + m); bozuk = true; }
        });
        if (bozuk) { yapiBozuk = true; return; }
      } else {
        var m = degerSorun(ip, false);
        if (m) { yaz(y + ': ' + m); yapiBozuk = true; return; }
      }
      if (ip.kart !== undefined && !(ip.kart === 'tuy' && ip.ozellik === 'tur' && Array.isArray(ip.deger)))
        yaz(y + ': kart:"tuy" yalnız çok türlü (sınıf) tür ipucunda olur');
      if (!icinde(V.BULUSLAR, ip.bulus)) yaz(y + ': buluş biçimi geçersiz: ' + ip.bulus);
      if (ip.ara !== undefined && ip.ara !== 'fener') yaz(y + ': ara yalnız "fener" olur');
      if (noktalar) {
        if (!icinde(noktalar, ip.nokta)) yaz(y + ': nokta "' + ip.nokta + '" ' + b.sahne + ' sahnesinde yok');
        if (ip.bulus === 'iz' && ip.nokta !== V.IZ_YERI[b.sahne]) yaz(y + ': iz yalnız sahnenin iz yerinde (' + V.IZ_YERI[b.sahne] + ') bulunur');
      }
      if (kullan[ip.nokta]) yaz(y + ': nokta "' + ip.nokta + '" bu bölümde ikinci kez kullanılıyor');
      kullan[ip.nokta] = true;
      if (ip.bulus === 'ses') {
        if (!(ip.ozellik === 'tur' && icinde(V.SESLI, ip.deger) && !ip.degil)) yaz(y + ': sesle bulunan ipucu sesli tek tür olmalı');
        else if (ip.mini !== 'ses' && !(ip.ses || []).some(function (k) { return k === '#' + V.TUR_SES[ip.deger]; }))
          yaz(y + ': ses dizisinde #' + V.TUR_SES[ip.deger] + ' yok');
      }
      if (ip.ozellik === 'tur' && !Array.isArray(ip.deger) && !ip.degil) {
        var ayni = sup.filter(function (x) { return x && x.tur === ip.deger; }).length;
        if (ayni < 2) yaz(y + ': "' + ip.deger + '" türünden en az 2 şüpheli olmalı (' + ayni + ')');
      }
      miniSorun(ip).forEach(function (m) { yaz(y + ': ' + m); });
      if (!Array.isArray(ip.ses) || !ip.ses.length || ip.ses.some(function (k) { return typeof k !== 'string' || !k; }))
        yaz(y + ': ses dizisi boş ya da bozuk');
      if (typeof ip.ele !== 'string' || !ip.ele) yaz(y + ': ele cümlesi yok');
      if (ip.emin === false) {
        var duzelten = ips.some(function (p, j) { return j > i && p && p.duzelt === i; });
        if (!duzelten) yaz(y + ': emin:false ama sonra düzelten ipucu yok');
      }
      if (ip.duzelt !== undefined) {
        if (!(typeof ip.duzelt === 'number' && ip.duzelt >= 0 && ip.duzelt < i && ips[ip.duzelt]))
          yaz(y + ': duzelt önceki bir ipucunun sırası olmalı: ' + ip.duzelt);
        else {
          if (ips[ip.duzelt].emin !== false) yaz(y + ': düzeltilen ipucu emin:false değil');
          if (V.etkinSira(ips, i - 1).indexOf(ip.duzelt) < 0) yaz(y + ': düzeltilen ipucu zaten düzeltilmiş');
          var geri = V.geriGelen(sup, ips, i).length;
          if (geri < 2) yaz(y + ': düzeltmede en az 2 kişi geri gelmeli (' + geri + ')');
          if (!(ip.ses || []).some(function (k) { return k === 'duzelt_don'; })) yaz(y + ': düzeltme ses dizisinde duzelt_don yok');
        }
      }
    });
    if (yapiBozuk || !sup.every(function (x) { return x && typeof x === 'object'; })) return; /* eleme denenemez */

    /* eleme adımları */
    ips.forEach(function (ip, i) {
      if (!ip) return;
      var once = V.hatOnce(sup, ips, i), sonra = once.filter(function (x) { return V.uyar(x, ip); });
      if (sonra.length === once.length) yaz('ipucu ' + (i + 1) + ': kimseyi elemiyor');
      if (sonra.length === 0) yaz('ipucu ' + (i + 1) + ': herkesi eliyor');
    });
    var kalan = V.kalan(sup, ips);
    if (kalan.length !== 1) yaz('sonda ' + kalan.length + ' kişi kalıyor' + (kalan.length ? ' (' + kalan.map(function (x) { return x.id; }).join(',') + ')' : ''));
    else if (kalan[0].id !== b.suclu) yaz('kalan ' + kalan[0].id + ', beklenen ' + b.suclu);
    /* her etkin ipucu (zincir değilse) gerekli */
    var etkin = V.etkinSira(ips);
    etkin.forEach(function (i) {
      if (ips[i].zincir) return;
      var digerleri = etkin.filter(function (j) { return j !== i; });
      var n = sup.filter(function (x) { return digerleri.every(function (j) { return V.uyar(x, ips[j]); }); }).length;
      if (n < 2) yaz('ipucu ' + (i + 1) + ' gereksiz: o olmadan da ' + n + ' kişi kalıyor');
    });
  }

  /* Veri tutarlılığı: sorun listesi döner (boşsa her şey yolunda). Bütün vakalara ve iki bölüme uygulanır. */
  V.kontrol = function () {
    var sorun = [], nolar = {};
    V._cift.forEach(function (no) { sorun.push('vaka ' + no + ': aynı ekleme içinde iki kez tanımlı'); });
    L.forEach(function (v) {
      if (!v || typeof v !== 'object') { sorun.push('listede vaka olmayan bir öğe var'); return; }
      var ad = 'vaka ' + v.no;
      if (typeof v.no !== 'number' || v.no % 1 !== 0) sorun.push(ad + ': numara tam sayı değil');
      if (nolar[v.no]) sorun.push(ad + ': numara tekrar ediyor');
      nolar[v.no] = true;
      var a = V.alan(v.no);
      if (v.no >= 1 && v.no <= 50) {
        if (v.alan !== (a && a.no)) sorun.push(ad + ': alan ' + v.alan + ' olmalı ' + (a && a.no));
      } else if (v.no >= 900 && v.no <= 999) {
        if (v.alan !== 0) sorun.push(ad + ': deneme vakasının alanı 0 olmalı');
      } else sorun.push(ad + ': numara 1–50 ya da 900–999 olmalı');
      ['id', 'esya', 'olay', 'son'].forEach(function (k) { if (typeof v[k] !== 'string' || !v[k]) sorun.push(ad + ': "' + k + '" yok'); });
      supheliSorun(v.magdur).forEach(function (m) { sorun.push(ad + ': mağdur: ' + m); });
      if (v.kutlama !== undefined && !icinde(V.KUTLAMALAR, v.kutlama)) sorun.push(ad + ': kutlama geçersiz: ' + v.kutlama);
      if (v.ogretici && v.no !== 1 && v.no < 900) sorun.push(ad + ': öğretici yalnız vaka 1');
      bolumKontrol(sorun, v, v, ad);
      if (v.bolum2) {
        var b2 = V.bolum(v, 2);
        if (typeof b2.gecis !== 'string' || !b2.gecis) sorun.push(ad + ' bölüm 2: gecis cümlesi yok');
        bolumKontrol(sorun, v, b2, ad + ' bölüm 2');
      }
    });
    return sorun;
  };

  g.VAKALAR = V;
  if (typeof globalThis !== 'undefined' && globalThis !== g) globalThis.VAKALAR = V;
  if (typeof module !== 'undefined' && module.exports) module.exports = V;
})(typeof window !== 'undefined' ? window : globalThis);
