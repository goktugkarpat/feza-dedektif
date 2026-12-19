/* src/vakalar4.js — Ada (31–40) */
(function (g) {
  'use strict';
  var V = g.VAKALAR; if (!V || !V.ekle) return;
  var s = V.s;
  V.ekle([
    { no: 31, alan: 4, id: 'bisiklet', esya: 'bisiklet', sahne: 'ada', hava: null, magdur: s('m', 'kuzu', 'kucuk', null, false, 'kirmizi'),
      olay: 'v31_olay', son: 'v31_son', suclu: 'b',
      supheliler: [s('a', 'tilki', 'buyuk', null, true, null, null, 'dondurma'), s('b', 'kirpi', 'buyuk', null, false, null, null, 'dondurma'), s('c', 'tavsan', 'buyuk', null, true, null, null, 'cicek'), s('d', 'ayi', 'buyuk'), s('e', 'sincap', 'kucuk', null, true, null, null, 'balon'), s('f', 'kedi', 'kucuk', null, false, null, null, 'dondurma')],
      ipuclari: [
        { ozellik: 'el', deger: 'dondurma', bulus: 'buyutec', nokta: 'dondurmaci', mini: 'resim', anlat: true, ses: ['v31_i1'], ele: 'ele_el_dondurma' },
        { ozellik: 'gozluk', deger: 'var', degil: true, bulus: 'tanik', nokta: 'kosk', mini: null, ses: ['v31_i2'], ele: 'ele_gozluk_yok' },
        { ozellik: 'boy', deger: 'buyuk', bulus: 'iz', nokta: 'toprak', mini: 'iz', ses: ['v31_i3'], ele: 'ele_boy_buyuk' }
      ] },
    { no: 32, alan: 4, id: 'kova', esya: 'kova', sahne: 'plaj', hava: null, magdur: s('m', 'kaplumbaga', 'kucuk'),
      olay: 'v32_olay', son: 'v32_son', suclu: 'a',
      supheliler: [s('a', 'kedi', 'kucuk', 'kirmizi', false, null, null, 'cicek'), s('b', 'tavsan', 'kucuk', null, false, null, null, 'cicek'), s('c', 'fare', 'kucuk', 'sari', false, null, 'sari'), s('d', 'kirpi', 'kucuk', 'kirmizi', false, null, null, 'dondurma'), s('e', 'kurbaga', 'kucuk', 'kirmizi', false, null, 'sari', 'balon'), s('f', 'ordek', 'kucuk', 'kirmizi', false, null, 'mavi', 'cicek')],
      ipuclari: [
        { ozellik: 'sapka', deger: 'kirmizi', bulus: 'foto', nokta: 'kale', mini: { tur: 'fark', adet: 1 }, ses: ['v32_i1'], ele: 'ele_sapka_kirmizi' },
        { ozellik: 'cizme', deger: 'var', degil: true, bulus: 'iz', nokta: 'kum', mini: 'iz', ses: ['v32_i2'], ele: 'ele_cizme_yok' },
        { ozellik: 'el', deger: 'cicek', bulus: 'tanik', nokta: 'denizfeneri', mini: null, ses: ['v32_i3'], ele: 'ele_el_cicek' }
      ] },
    { no: 33, alan: 4, id: 'denizkabugu', esya: 'denizkabugu', sahne: 'plaj', hava: null, magdur: s('m', 'marti', 'kucuk', null, false, 'sari'),
      olay: 'v33_olay', son: 'v33_son', suclu: 'g',
      supheliler: [s('a', 'inek', 'buyuk', null, true, 'mavi'), s('b', 'kuzu', 'kucuk', null, false, 'mavi'), s('c', 'kedi', 'kucuk'), s('d', 'kuzu', 'kucuk', null, true, 'kirmizi'), s('e', 'ordek', 'kucuk', null, false, 'mavi'), s('f', 'kaplumbaga', 'kucuk', null, true, 'yesil'), s('g', 'kuzu', 'kucuk', null, true, 'mavi')],
      ipuclari: [
        { ozellik: 'atki', deger: 'mavi', bulus: 'buyutec', nokta: 'kale', mini: { tur: 'toz', kat: 'kum' }, ses: ['v33_i1'], ele: 'ele_atki_mavi' },
        { ozellik: 'tur', deger: 'kuzu', bulus: 'ses', nokta: 'sandal', mini: 'ses', ses: ['v33_i2', '#mee'], ele: 'ele_tur_kuzu' },
        { ozellik: 'gozluk', deger: 'var', bulus: 'tanik', nokta: 'semsiye', mini: null, ses: ['v33_i3'], ele: 'ele_gozluk_var' }
      ] },
    { no: 34, alan: 4, id: 'gitar', esya: 'gitar', sahne: 'ada', hava: 'aksam', magdur: s('m', 'kurbaga', 'kucuk', 'sari'),
      olay: 'v34_olay', son: 'v34_son', suclu: 'e',
      supheliler: [s('a', 'tavsan', 'kucuk', 'yesil', false, null, 'mavi', 'cicek'), s('b', 'kedi', 'kucuk', 'yesil', false, null, 'kirmizi'), s('c', 'kuzu', 'kucuk', 'mavi', false, null, 'sari', 'balon'), s('d', 'inek', 'buyuk', 'sari', false, null, null, 'cicek'), s('e', 'tilki', 'buyuk', 'mavi', false, null, 'kirmizi', 'cicek'), s('f', 'sincap', 'kucuk', null, false, null, 'kirmizi', 'cicek'), s('g', 'ayi', 'buyuk', 'kirmizi', false, null, 'kirmizi', 'dondurma')],
      ipuclari: [
        { ozellik: 'el', deger: 'cicek', bulus: 'buyutec', nokta: 'bisiklet', mini: { tur: 'toz' }, ses: ['v34_i1'], ele: 'ele_el_cicek' },
        { ozellik: 'sapka', deger: ['mavi', 'yesil'], bulus: 'tanik', nokta: 'kosk', mini: null, ses: ['v34_i2'], ele: 'ele_sapka_mavi_yesil' },
        { ozellik: 'cizme', deger: 'kirmizi', bulus: 'foto', nokta: 'dondurmaci', mini: { tur: 'fark', adet: 2 }, ses: ['v34_i3'], ele: 'ele_cizme_kirmizi' }
      ] },
    { no: 35, alan: 4, id: 'kurek', esya: 'kurek', sahne: 'plaj', hava: null, magdur: s('m', 'kedi', 'kucuk', null, false, 'mavi'),
      olay: 'v35_olay', son: 'v35_son', suclu: 'c',
      supheliler: [s('a', 'kaplumbaga', 'buyuk', null, true, 'kirmizi'), s('b', 'ordek', 'kucuk', null, false, 'mavi', null, 'cicek'), s('c', 'ayi', 'buyuk', null, true, 'yesil'), s('d', 'tilki', 'buyuk', null, false, 'yesil'), s('e', 'kedi', 'buyuk', null, true, 'yesil', null, 'dondurma'), s('f', 'kuzu', 'kucuk', null, true, 'yesil'), s('g', 'fare', 'kucuk')],
      ipuclari: [
        { ozellik: 'boy', deger: 'buyuk', bulus: 'iz', nokta: 'kum', mini: 'iz', ses: ['v35_i1'], ele: 'ele_boy_buyuk' },
        { ozellik: 'el', deger: 'var', degil: true, bulus: 'tanik', nokta: 'denizfeneri', mini: 'net', ses: ['v35_i2'], ele: 'ele_el_yok' },
        { ozellik: 'atki', deger: 'yesil', bulus: 'bilbo', nokta: 'sandal', mini: { tur: 'yol', adim: 5 }, ses: ['v35_i3'], ele: 'ele_atki_yesil' },
        { ozellik: 'gozluk', deger: 'var', bulus: 'buyutec', nokta: 'kale', mini: { tur: 'toz', kat: 'kum' }, ses: ['v35_i4'], ele: 'ele_gozluk_var' }
      ] },
    { no: 36, alan: 4, id: 'limonata', esya: 'limonata', sahne: 'ada', hava: null, magdur: s('m', 'kuzu', 'kucuk', 'mavi'),
      olay: 'v36_olay', son: 'v36_son', suclu: 'g',
      supheliler: [s('a', 'sincap', 'kucuk', 'sari', false, null, null, 'dondurma'), s('b', 'inek', 'buyuk', 'sari'), s('c', 'kedi', 'kucuk', 'kirmizi', false, null, null, 'balon'), s('d', 'inek', 'buyuk', null, false, null, null, 'dondurma'), s('e', 'tavsan', 'kucuk', 'mavi'), s('f', 'ordek', 'kucuk', 'mavi', false, null, null, 'cicek'), s('g', 'inek', 'buyuk', 'sari', false, null, null, 'dondurma'), s('h', 'ayi', 'buyuk', 'yesil', false, null, null, 'dondurma')],
      ipuclari: [
        { ozellik: 'tur', deger: 'inek', bulus: 'ses', nokta: 'kosk', mini: 'ses', ses: ['v36_i1', '#moo'], ele: 'ele_tur_inek' },
        { ozellik: 'el', deger: 'dondurma', bulus: 'buyutec', nokta: 'dondurmaci', mini: 'resim', ses: ['v36_i2'], ele: 'ele_el_dondurma' },
        { ozellik: 'sapka', deger: 'sari', bulus: 'tanik', nokta: 'begonvil', mini: null, ses: ['v36_i3'], ele: 'ele_sapka_sari' }
      ] },
    { no: 37, alan: 4, id: 'yuzmesimidi', esya: 'yuzmesimidi', sahne: 'plaj', hava: null, magdur: s('m', 'fare', 'kucuk', 'kirmizi'),
      olay: 'v37_olay', son: 'v37_son', suclu: 'f',
      supheliler: [s('a', 'kurbaga', 'kucuk', null, true, 'yesil', 'mavi'), s('b', 'sincap', 'kucuk', null, true, 'kirmizi', 'kirmizi'), s('c', 'kedi', 'buyuk', null, false, 'mavi', 'yesil'), s('d', 'marti', 'kucuk', null, true, 'sari'), s('e', 'tavsan', 'buyuk', null, true, 'sari', 'sari'), s('f', 'kirpi', 'kucuk', null, true, 'sari', 'sari'), s('g', 'kuzu', 'kucuk', null, false, 'sari', 'sari')],
      ipuclari: [
        { ozellik: 'ayni', deger: ['atki', 'cizme'], bulus: 'tanik', nokta: 'semsiye', mini: null, ses: ['v37_i1'], ele: 'ele_ayni_atki_cizme' },
        { ozellik: 'gozluk', deger: 'var', bulus: 'foto', nokta: 'sandal', mini: { tur: 'fark', adet: 2 }, ses: ['v37_i2'], ele: 'ele_gozluk_var' },
        { ozellik: 'boy', deger: 'kucuk', bulus: 'iz', nokta: 'kum', mini: 'iz', ses: ['v37_i3'], ele: 'ele_boy_kucuk' },
        { ozellik: 'atki', deger: 'sari', bulus: 'buyutec', nokta: 'kale', mini: 'ip', ses: ['v37_i4'], ele: 'ele_atki_sari' }
      ] },
    { no: 38, alan: 4, id: 'cicektaci', esya: 'cicektaci', sahne: 'ada', hava: 'yagmur', magdur: s('m', 'tavsan', 'kucuk', null, false, 'mavi'),
      olay: 'v38_olay', son: 'v38_son', suclu: 'a',
      supheliler: [s('a', 'fare', 'kucuk', null, false, 'sari', null, 'cicek'), s('b', 'inek', 'buyuk', null, false, 'kirmizi', null, 'cicek'), s('c', 'kedi', 'kucuk', null, false, 'kirmizi'), s('d', 'kuzu', 'buyuk'), s('e', 'kirpi', 'kucuk', null, false, 'sari', null, 'balon'), s('f', 'tilki', 'buyuk', null, false, 'sari', null, 'cicek'), s('g', 'sincap', 'kucuk', null, false, 'mavi', null, 'cicek'), s('h', 'tavsan', 'kucuk', null, false, 'kirmizi', null, 'dondurma')],
      ipuclari: [
        { ozellik: 'atki', deger: 'kirmizi', emin: false, bulus: 'tanik', nokta: 'kosk', mini: null, ses: ['v38_i1'], ele: 'ele_atki_kirmizi' },
        { ozellik: 'boy', deger: 'kucuk', bulus: 'iz', nokta: 'toprak', mini: 'iz', ses: ['v38_i2'], ele: 'ele_boy_kucuk' },
        { ozellik: 'atki', deger: 'sari', duzelt: 0, bulus: 'buyutec', nokta: 'bisiklet', mini: { tur: 'toz', kat: 'camur' }, ses: ['v38_i3', 'duzelt_don'], ele: 'ele_atki_sari' },
        { ozellik: 'el', deger: 'cicek', bulus: 'tanik', nokta: 'begonvil', mini: null, ses: ['v38_i4'], ele: 'ele_el_cicek' }
      ] },
    { no: 39, alan: 4, id: 'harita', esya: 'harita', sahne: 'ada', hava: null, magdur: s('m', 'marti', 'buyuk', 'kirmizi'),
      olay: 'v39_olay', son: 'v39_son', suclu: 'b',
      supheliler: [s('a', 'fare', 'kucuk', 'mavi', false, null, 'mavi', 'balon'), s('b', 'kaplumbaga', 'kucuk', 'yesil', false, 'mavi', 'mavi', 'balon'), s('c', 'tilki', 'buyuk', 'sari', false, 'yesil', 'sari', 'dondurma'), s('d', 'kirpi', 'kucuk', 'yesil', false, 'sari', 'mavi'), s('e', 'inek', 'buyuk', 'yesil', false, null, 'mavi', 'balon'), s('f', 'kedi', 'kucuk', 'yesil', false, null, null, 'balon'), s('g', 'tavsan', 'kucuk', 'yesil', false, 'kirmizi', 'mavi', 'balon')],
      ipuclari: [
        { ozellik: 'boy', deger: 'kucuk', bulus: 'iz', nokta: 'toprak', mini: 'iz', ses: ['v39_i1'], ele: 'ele_boy_kucuk' },
        { ozellik: 'atki', deger: 'kirmizi', degil: true, bulus: 'tanik', nokta: 'kosk', mini: null, ses: ['v39_i2'], ele: 'ele_atki_kirmizi_degil' },
        { ozellik: 've', ve: [{ ozellik: 'sapka', deger: 'yesil' }, { ozellik: 'el', deger: 'balon' }], bulus: 'foto', nokta: 'bisiklet', mini: { tur: 'yapboz', parca: 6 }, ses: ['v39_i3'], ele: 'ele_ve_sapka_yesil_el_balon' },
        { ozellik: 'cizme', deger: 'mavi', bulus: 'bilbo', nokta: 'dondurmaci', mini: { tur: 'yol', adim: 5 }, ses: ['v39_i4'], ele: 'ele_cizme_mavi' }
      ] },
    { no: 40, alan: 4, id: 'hazine', esya: 'hazine', sahne: 'plaj', hava: null, kutlama: 'kabarcik', magdur: s('m', 'marti', 'buyuk', 'kirmizi'),
      olay: 'v40_olay', son: 'v40_son', suclu: 'g',
      supheliler: [s('a', 'kuzu', 'kucuk', null, false, null, 'kirmizi', 'cicek'), s('b', 'ordek', 'kucuk', null, false, null, null, 'balon'), s('c', 'ayi', 'buyuk', null, false, null, 'mavi', 'balon'), s('d', 'marti', 'kucuk', null, false, null, 'yesil', 'dondurma'), s('e', 'kedi', 'kucuk', null, false, null, 'sari'), s('f', 'kirpi', 'kucuk', null, false, null, null, 'balon'), s('g', 'kurbaga', 'kucuk', null, false, null, 'kirmizi', 'balon')],
      ipuclari: [
        { ozellik: 'el', deger: 'balon', bulus: 'buyutec', nokta: 'kale', mini: { tur: 'toz', kat: 'kum' }, ses: ['v40_i1'], ele: 'ele_el_balon' },
        { ozellik: 'cizme', deger: 'var', bulus: 'iz', nokta: 'kum', mini: 'iz', zincir: true, ses: ['v40_i2'], ele: 'ele_cizme_var' },
        { ozellik: 'cizme', deger: 'kirmizi', bulus: 'foto', nokta: 'sandal', mini: { tur: 'fark', adet: 3 }, ses: ['v40_i3'], ele: 'ele_cizme_kirmizi' }
      ],
      bolum2: { sahne: 'ada', hava: 'senlik', gecis: 'v40_gecis', suclu: 'f',
        supheliler: [s('a', 'ayi', 'buyuk', null, true, 'sari'), s('b', 'tilki', 'buyuk', null, true, 'yesil'), s('c', 'inek', 'buyuk', null, false, 'mavi'), s('d', 'tavsan', 'kucuk', null, true, 'yesil'), s('e', 'kuzu', 'kucuk'), s('f', 'inek', 'buyuk', null, false, 'yesil')],
        ipuclari: [
          { ozellik: 'tur', deger: 'inek', bulus: 'ses', nokta: 'kosk', mini: 'ses', ses: ['v40_i4', '#moo'], ele: 'ele_tur_inek' },
          { ozellik: 'atki', deger: 'yesil', bulus: 'bilbo', nokta: 'begonvil', mini: { tur: 'yol', adim: 5 }, ses: ['v40_i5'], ele: 'ele_atki_yesil' }
        ] } }
  ]);
})(typeof window !== 'undefined' ? window : globalThis);
