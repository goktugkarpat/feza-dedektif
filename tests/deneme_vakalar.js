/* Deneme vakaları 901–913 (yalnız test; ?deneme ile yüklenir, panoda görünmez). PLAN50 §17.
   Yalnız eski sahneler (firin, park, meydan) ve eski sekiz tür; cümleler eski kayıtlardan ve metin/ortak.json'dan
   (yeni kayıt gerektirmez, anlamları tam uymayabilir: amaç her mekaniği küçük ve açık bir vakada sınamaktır).
   Hepsi VAKALAR.kontrol()'den temiz geçer:  node tests/vaka_kontrol.js --kayitsiz --deneme
   Not: §17 tablosundaki bazı eşler aynı vakada birbirini dışlar (çizme var / çizmesi yok, el=dondurma / elleri boş,
   tüy=kuş / ses=kurbağa). Onlar şöyle dağıtıldı: "çizmesi yok" ve "elleri boş" 910'da, kurbağa sesi + çizme resmi 913'te. */
(function (g) {
  'use strict';
  var V = g.VAKALAR; if (!V || !V.ekle) return;
  var s = V.s;
  V.ekle([
    /* 901 · çizme izi (iz masası) + buğu silme */
    { no: 901, alan: 0, id: 'sepet', esya: 'sepet', sahne: 'park', hava: null, magdur: s('m', 'ayi', 'buyuk'),
      olay: 'v1_olay', son: 'v1_son', suclu: 'a',
      supheliler: [s('a', 'kedi', 'kucuk', 'mavi', false, null, 'sari'), s('b', 'tavsan', 'kucuk', 'mavi'),
                   s('c', 'fare', 'kucuk', 'sari', false, null, 'kirmizi'), s('d', 'ordek', 'kucuk', null, false, null, 'mavi')],
      ipuclari: [
        { ozellik: 'cizme', deger: 'var', bulus: 'iz', nokta: 'birikinti', mini: 'iz', anlat: true, ses: ['v3_i1'], ele: 'ele_cizme_var' },
        { ozellik: 'sapka', deger: 'mavi', bulus: 'buyutec', nokta: 'bank', mini: { tur: 'toz', kat: 'bugu' }, ses: ['v6_i1'], ele: 'ele_sapka_mavi' }
      ] },
    /* 902 · "ya da" (tanık) + yapboz 4 */
    { no: 902, alan: 0, id: 'top', esya: 'top', sahne: 'meydan', hava: null, magdur: s('m', 'kurbaga', 'kucuk'),
      olay: 'v2_olay', son: 'v2_son', suclu: 'a',
      supheliler: [s('a', 'kedi', 'kucuk', 'kirmizi', false, 'mavi'), s('b', 'tavsan', 'kucuk', 'sari', false, 'kirmizi'),
                   s('c', 'ayi', 'buyuk', 'mavi', false, 'mavi'), s('d', 'fare', 'kucuk', null, false, 'mavi'),
                   s('e', 'kirpi', 'kucuk', 'sari', false, 'sari')],
      ipuclari: [
        { ozellik: 'sapka', deger: ['kirmizi', 'sari'], bulus: 'tanik', nokta: 'fener', mini: null, anlat: true, ses: ['v2_i1'], ele: 'ele_sapka_kirmizi_sari' },
        { ozellik: 'atki', deger: 'mavi', bulus: 'foto', nokta: 'cesme', mini: { tur: 'yapboz', parca: 4 }, ses: ['v4_i2'], ele: 'ele_atki_mavi' }
      ] },
    /* 903 · renkli "değil" + dürbün (net) */
    { no: 903, alan: 0, id: 'bal', esya: 'bal', sahne: 'firin', hava: null, magdur: s('m', 'ayi', 'buyuk'),
      olay: 'v4_olay', son: 'v4_son', suclu: 'a',
      supheliler: [s('a', 'tilki', 'buyuk', 'mavi', true), s('b', 'kedi', 'kucuk', 'kirmizi', true), s('c', 'fare', 'kucuk'),
                   s('d', 'kirpi', 'kucuk', 'kirmizi'), s('e', 'tavsan', 'kucuk', 'sari')],
      ipuclari: [
        { ozellik: 'sapka', deger: 'kirmizi', degil: true, bulus: 'tanik', nokta: 'cati', mini: 'net', anlat: true, ses: ['v4_i1'], ele: 'ele_sapka_kirmizi_degil' },
        { ozellik: 'gozluk', deger: 'var', bulus: 'buyutec', nokta: 'tezgah', mini: { tur: 'toz' }, ses: ['v2_i1'], ele: 'ele_gozluk_var' }
      ] },
    /* 904 · elindeki = dondurma + farkı bul (1) */
    { no: 904, alan: 0, id: 'top', esya: 'top', sahne: 'park', hava: null, magdur: s('m', 'kurbaga', 'kucuk'),
      olay: 'v2_olay', son: 'v2_son', suclu: 'a',
      supheliler: [s('a', 'tavsan', 'kucuk', null, false, null, null, 'dondurma'), s('b', 'ayi', 'buyuk', null, false, null, null, 'dondurma'),
                   s('c', 'kedi', 'kucuk', null, false, null, null, 'cicek'), s('d', 'fare', 'kucuk'),
                   s('e', 'tilki', 'buyuk', null, false, null, null, 'balon')],
      ipuclari: [
        { ozellik: 'el', deger: 'dondurma', bulus: 'foto', nokta: 'cali', mini: { tur: 'fark', adet: 1 }, anlat: true, ses: ['v2_i2'], ele: 'ele_el_dondurma' },
        { ozellik: 'boy', deger: 'kucuk', bulus: 'iz', nokta: 'birikinti', mini: 'iz', ses: ['v6_i2'], ele: 'ele_boy_kucuk' }
      ] },
    /* 905 · "ikisi birden" (ve) + kilitli sandık 3 */
    { no: 905, alan: 0, id: 'zil', esya: 'zil', sahne: 'meydan', hava: null, magdur: s('m', 'tavsan', 'kucuk'),
      olay: 'v5_olay', son: 'v5_son', suclu: 'a',
      supheliler: [s('a', 'kedi', 'kucuk', 'mavi', true, 'kirmizi'), s('b', 'ordek', 'kucuk', 'mavi', true, 'sari'),
                   s('c', 'tavsan', 'kucuk', 'mavi', false, 'kirmizi'), s('d', 'fare', 'kucuk', null, true, 'kirmizi'),
                   s('e', 'kirpi', 'kucuk', 'sari', true)],
      ipuclari: [
        { ozellik: 've', ve: [{ ozellik: 'sapka', deger: 'mavi' }, { ozellik: 'gozluk', deger: 'var' }], bulus: 'buyutec', nokta: 'saat',
          mini: { tur: 'sandik', uzunluk: 3 }, anlat: true, ses: ['v6_i1'], ele: 'ele_ve_sapka_mavi_gozluk_var' },
        { ozellik: 'atki', deger: 'kirmizi', bulus: 'buyutec', nokta: 'posta', mini: 'ip', ses: ['v5_i2'], ele: 'ele_atki_kirmizi' }
      ] },
    /* 906 · gölge oyunu (tür) + "aynı renk" */
    { no: 906, alan: 0, id: 'pasta', esya: 'pasta', sahne: 'firin', hava: null, magdur: s('m', 'ayi', 'buyuk'),
      olay: 'v8_olay', son: 'v8_son', suclu: 'a',
      supheliler: [s('a', 'kedi', 'kucuk', 'yesil', false, 'yesil'), s('b', 'kedi', 'kucuk', 'mavi', false, 'sari'),
                   s('c', 'kedi', 'buyuk', null, false, 'mavi'), s('d', 'tavsan', 'kucuk', 'kirmizi', false, 'kirmizi'),
                   s('e', 'fare', 'kucuk')],
      ipuclari: [
        { ozellik: 'tur', deger: 'kedi', bulus: 'golge', nokta: 'kapi', mini: 'golge', ses: ['v5_i1b'], ele: 'ele_tur_kedi' },
        { ozellik: 'ayni', deger: ['sapka', 'atki'], bulus: 'tanik', nokta: 'cati', mini: null, anlat: true, ses: ['v8_i3'], ele: 'ele_ayni_sapka_atki' }
      ] },
    /* 907 · el feneriyle arama (biri tanık) + ezberli sandık 4 */
    { no: 907, alan: 0, id: 'semsiye', esya: 'semsiye', sahne: 'park', hava: 'gece', magdur: s('m', 'kedi', 'kucuk'),
      olay: 'v7_olay', son: 'v7_son', suclu: 'a',
      supheliler: [s('a', 'fare', 'kucuk', null, true, 'sari'), s('b', 'kirpi', 'kucuk', null, false, 'sari'),
                   s('c', 'tilki', 'buyuk', null, true, 'mavi'), s('d', 'kurbaga', 'kucuk', null, true),
                   s('e', 'tavsan', 'kucuk', null, false, 'kirmizi')],
      ipuclari: [
        { ozellik: 'atki', deger: 'sari', bulus: 'buyutec', nokta: 'agac', ara: 'fener', mini: { tur: 'sandik', uzunluk: 4, gizle: true },
          ses: ['v2_i2'], ele: 'ele_atki_sari' },
        { ozellik: 'gozluk', deger: 'var', bulus: 'tanik', nokta: 'cit', ara: 'fener', mini: null, ses: ['v7_i2'], ele: 'ele_gozluk_var' }
      ] },
    /* 908 · yanıltan ipucu + düzeltme (vaka 27 kalıbı) */
    { no: 908, alan: 0, id: 'zil', esya: 'zil', sahne: 'meydan', hava: 'aksam', magdur: s('m', 'kurbaga', 'kucuk', 'mavi'),
      olay: 'v5_olay', son: 'v5_son', suclu: 'f',
      supheliler: [s('a', 'kedi', 'kucuk'), s('b', 'fare', 'kucuk', 'kirmizi'), s('c', 'tavsan', 'kucuk', 'mavi'),
                   s('d', 'ayi', 'buyuk', 'sari'), s('e', 'ordek', 'kucuk', 'kirmizi'), s('f', 'kirpi', 'kucuk', 'sari')],
      ipuclari: [
        { ozellik: 'sapka', deger: 'kirmizi', emin: false, bulus: 'tanik', nokta: 'fener', mini: null, ses: ['v1_i1'], ele: 'ele_sapka_kirmizi' },
        { ozellik: 'sapka', deger: 'sari', duzelt: 0, bulus: 'buyutec', nokta: 'saat', mini: { tur: 'toz' }, ses: ['v10_i3', 'duzelt_don'], ele: 'ele_sapka_sari' },
        { ozellik: 'boy', deger: 'kucuk', bulus: 'iz', nokta: 'birikinti', mini: 'iz', ses: ['v6_i2'], ele: 'ele_boy_kucuk' }
      ] },
    /* 909 · iki bölüm: park (2 ipucu) → meydan (2 ipucu) */
    { no: 909, alan: 0, id: 'davul', esya: 'davul', sahne: 'park', hava: null, magdur: s('m', 'tavsan', 'kucuk', 'yesil'),
      olay: 'v9_olay', son: 'v9_son', suclu: 'a',
      supheliler: [s('a', 'kedi', 'kucuk', null, true, 'mavi'), s('b', 'tavsan', 'kucuk', null, true, 'sari'),
                   s('c', 'fare', 'kucuk', null, false, 'mavi'), s('d', 'tilki', 'buyuk', null, true)],
      ipuclari: [
        { ozellik: 'gozluk', deger: 'var', bulus: 'tanik', nokta: 'agac', mini: null, ses: ['v9_i1'], ele: 'ele_gozluk_var' },
        { ozellik: 'atki', deger: 'mavi', bulus: 'buyutec', nokta: 'cali', mini: 'ip', ses: ['v9_i3'], ele: 'ele_atki_mavi' }
      ],
      bolum2: { sahne: 'meydan', hava: 'senlik', gecis: 'sonraki_1', suclu: 'd',
        supheliler: [s('a', 'ordek', 'kucuk', null, false, 'mavi'), s('b', 'ordek', 'buyuk'), s('c', 'kurbaga', 'kucuk', 'yesil'),
                     s('d', 'ordek', 'kucuk', 'yesil'), s('e', 'kirpi', 'kucuk')],
        ipuclari: [
          { ozellik: 'tur', deger: 'ordek', bulus: 'ses', nokta: 'saat', mini: 'ses', ses: ['v9_i2', '#vak'], ele: 'ele_tur_ordek' },
          { ozellik: 'sapka', deger: 'yesil', bulus: 'bilbo', nokta: 'posta', mini: { tur: 'yol', adim: 3 }, ses: ['v10_i3'], ele: 'ele_sapka_yesil' }
        ] } },
    /* 910 · 7 şüpheli, 4 ipucu: "çizmesi yok" (pati izi), "elleri boş", şapka resmi, Bilbo yolu 4 */
    { no: 910, alan: 0, id: 'pasta', esya: 'pasta', sahne: 'firin', hava: null, magdur: s('m', 'ayi', 'buyuk', null, false, 'mavi'),
      olay: 'v8_olay', son: 'v8_son', suclu: 'a',
      supheliler: [s('a', 'kedi', 'kucuk', 'mavi', false, 'sari'), s('b', 'tavsan', 'kucuk', 'mavi', false, 'sari', 'kirmizi'),
                   s('c', 'ordek', 'kucuk', 'mavi', false, 'sari', null, 'balon'), s('d', 'fare', 'kucuk', 'kirmizi', false, 'sari'),
                   s('e', 'kirpi', 'kucuk', 'mavi', false, 'yesil'), s('f', 'tilki', 'buyuk', null, false, null, 'mavi', 'cicek'),
                   s('g', 'ayi', 'buyuk')],
      ipuclari: [
        { ozellik: 'cizme', deger: 'var', degil: true, bulus: 'iz', nokta: 'birikinti', mini: 'iz', ses: ['v6_i2'], ele: 'ele_cizme_yok' },
        { ozellik: 'el', deger: 'var', degil: true, bulus: 'tanik', nokta: 'cati', mini: null, ses: ['v8_i3'], ele: 'ele_el_yok' },
        { ozellik: 'sapka', deger: 'mavi', bulus: 'buyutec', nokta: 'tezgah', mini: 'resim', ses: ['v6_i1'], ele: 'ele_sapka_mavi' },
        { ozellik: 'atki', deger: 'sari', bulus: 'bilbo', nokta: 'cuval', mini: { tur: 'yol', adim: 4 }, ses: ['v8_i1'], ele: 'ele_atki_sari' }
      ] },
    /* 911 · 8 şüpheli; gölge (elindeki balon) + gölge (şapka var) */
    { no: 911, alan: 0, id: 'yildiz', esya: 'yildiz', sahne: 'meydan', hava: 'senlik', magdur: s('m', 'kirpi', 'kucuk', 'sari', true),
      olay: 'v10_olay', son: 'v10_son', suclu: 'a',
      supheliler: [s('a', 'kirpi', 'kucuk', 'sari', false, null, null, 'balon'), s('b', 'fare', 'kucuk', null, false, null, null, 'balon'),
                   s('c', 'ordek', 'kucuk', 'mavi', false, null, null, 'cicek'), s('d', 'tavsan', 'kucuk'),
                   s('e', 'kedi', 'kucuk', 'mavi', false, null, null, 'dondurma'), s('f', 'ayi', 'buyuk', null, false, null, null, 'cicek'),
                   s('g', 'tilki', 'buyuk', 'kirmizi'), s('h', 'kurbaga', 'kucuk', null, false, null, null, 'balon')],
      ipuclari: [
        { ozellik: 'el', deger: 'balon', bulus: 'golge', nokta: 'cesme', mini: 'golge', ses: ['v10_i1'], ele: 'ele_el_balon' },
        { ozellik: 'sapka', deger: 'var', bulus: 'golge', nokta: 'saat', mini: 'golge', ses: ['v10_i3'], ele: 'ele_sapka_var' }
      ] },
    /* 912 · tüy = kuş (yapboz 6), farkı bul (3), Bilbo yolu 5 */
    { no: 912, alan: 0, id: 'ucurtma', esya: 'ucurtma', sahne: 'park', hava: null, magdur: s('m', 'ordek', 'kucuk'),
      olay: 'v3_olay', son: 'v3_son', suclu: 'a',
      supheliler: [s('a', 'ordek', 'kucuk', 'sari', false, 'mavi'), s('b', 'ordek', 'kucuk', 'sari', false, 'kirmizi'),
                   s('c', 'ordek', 'buyuk', 'kirmizi', false, 'mavi'), s('d', 'kedi', 'kucuk', 'sari', false, 'mavi'),
                   s('e', 'tavsan', 'kucuk'), s('f', 'ayi', 'buyuk', 'yesil')],
      ipuclari: [
        { ozellik: 'tur', deger: ['ordek', 'marti', 'baykus'], kart: 'tuy', bulus: 'foto', nokta: 'agac', mini: { tur: 'yapboz', parca: 6 },
          anlat: true, ses: ['v7_i3'], ele: 'ele_tur_kus' },
        { ozellik: 'atki', deger: 'mavi', bulus: 'foto', nokta: 'bank', mini: { tur: 'fark', adet: 3 }, ses: ['v9_i3'], ele: 'ele_atki_mavi' },
        { ozellik: 'sapka', deger: 'sari', bulus: 'bilbo', nokta: 'cit', mini: { tur: 'yol', adim: 5 }, ses: ['v10_i3'], ele: 'ele_sapka_sari' }
      ] },
    /* 913 · ses masası (kurbağa), resim masası (çizme), iz masası */
    { no: 913, alan: 0, id: 'tren', esya: 'tren', sahne: 'meydan', hava: null, magdur: s('m', 'ordek', 'kucuk'),
      olay: 'v6_olay', son: 'v6_son', suclu: 'a',
      supheliler: [s('a', 'kurbaga', 'kucuk', null, false, null, 'kirmizi'), s('b', 'kurbaga', 'kucuk', null, false, null, 'mavi'),
                   s('c', 'kurbaga', 'buyuk', null, false, null, 'kirmizi'), s('d', 'kedi', 'kucuk', null, false, null, 'kirmizi'),
                   s('e', 'fare', 'kucuk', 'yesil'), s('f', 'ordek', 'kucuk', null, true)],
      ipuclari: [
        { ozellik: 'tur', deger: 'kurbaga', bulus: 'ses', nokta: 'saat', mini: 'ses', ses: ['v9_i2', '#vrak'], ele: 'ele_tur_kurbaga' },
        { ozellik: 'cizme', deger: 'kirmizi', bulus: 'buyutec', nokta: 'posta', mini: 'resim', ses: ['v1_i1'], ele: 'ele_cizme_kirmizi' },
        { ozellik: 'boy', deger: 'kucuk', bulus: 'iz', nokta: 'birikinti', mini: 'iz', ses: ['v6_i2'], ele: 'ele_boy_kucuk' }
      ] }
  ]);
})(typeof window !== 'undefined' ? window : globalThis);
