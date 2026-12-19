/* src/vakalar3.js — Kapalı Çarşı (21–30) */
(function (g) {
  'use strict';
  var V = g.VAKALAR; if (!V || !V.ekle) return;
  var s = V.s;
  V.ekle([
    { no: 21, alan: 3, id: 'lamba', esya: 'lamba', sahne: 'carsi', hava: null, magdur: s('m', 'baykus', 'buyuk', null, true),
      olay: 'v21_olay', son: 'v21_son', suclu: 'f',
      supheliler: [s('a', 'kedi', 'kucuk', null, false, 'mavi'), s('b', 'kirpi', 'kucuk'), s('c', 'tavsan', 'kucuk', null, true, 'kirmizi'), s('d', 'tilki', 'buyuk', null, true, 'yesil'), s('e', 'fare', 'kucuk', null, false, 'mavi'), s('f', 'sincap', 'kucuk', null, true, 'mavi')],
      ipuclari: [
        { ozellik: 'atki', deger: 'mavi', bulus: 'buyutec', nokta: 'hali', ara: 'fener', mini: 'ip', ses: ['v21_i1'], ele: 'ele_atki_mavi' },
        { ozellik: 'gozluk', deger: 'var', bulus: 'tanik', nokta: 'lamba', mini: null, ses: ['v21_i2'], ele: 'ele_gozluk_var' }
      ] },
    { no: 22, alan: 3, id: 'hali', esya: 'hali', sahne: 'carsi', hava: null, magdur: s('m', 'ayi', 'buyuk', 'kirmizi'),
      olay: 'v22_olay', son: 'v22_son', suclu: 'e',
      supheliler: [s('a', 'kedi', 'buyuk', 'sari', false, null, 'yesil'), s('b', 'sincap', 'kucuk'), s('c', 'kirpi', 'kucuk', 'yesil', false, null, 'sari'), s('d', 'tilki', 'buyuk', 'yesil'), s('e', 'fare', 'kucuk', 'yesil'), s('f', 'baykus', 'buyuk', 'yesil', false, null, 'mavi')],
      ipuclari: [
        { ozellik: 'sapka', deger: 'yesil', bulus: 'buyutec', nokta: 'bakir', mini: { tur: 'sandik', uzunluk: 3 }, ses: ['v22_i1'], ele: 'ele_sapka_yesil' },
        { ozellik: 'boy', deger: 'kucuk', bulus: 'iz', nokta: 'dokuntu', mini: 'iz', ses: ['v22_i2'], ele: 'ele_boy_kucuk' },
        { ozellik: 'cizme', deger: 'var', degil: true, bulus: 'tanik', nokta: 'lamba', mini: null, ses: ['v22_i3'], ele: 'ele_cizme_yok' }
      ] },
    { no: 23, alan: 3, id: 'cezve', esya: 'cezve', sahne: 'avlu', hava: null, magdur: s('m', 'tilki', 'buyuk', null, false, 'sari'),
      olay: 'v23_olay', son: 'v23_son', suclu: 'd',
      supheliler: [s('a', 'kurbaga', 'kucuk'), s('b', 'sincap', 'kucuk', 'mavi', false, 'kirmizi'), s('c', 'ayi', 'buyuk', 'mavi', true, 'kirmizi'), s('d', 'kedi', 'kucuk', 'mavi', true, 'kirmizi'), s('e', 'tavsan', 'kucuk', 'mavi', true, 'sari'), s('f', 'baykus', 'kucuk', 'sari', true, 'yesil')],
      ipuclari: [
        { ozellik: 've', ve: [{ ozellik: 'sapka', deger: 'mavi' }, { ozellik: 'gozluk', deger: 'var' }], bulus: 'foto', nokta: 'masa', mini: { tur: 'yapboz', parca: 4 }, anlat: true, ses: ['v23_i1'], ele: 'ele_ve_sapka_mavi_gozluk_var' },
        { ozellik: 'atki', deger: 'kirmizi', bulus: 'bilbo', nokta: 'cinar', mini: { tur: 'yol', adim: 4 }, ses: ['v23_i2'], ele: 'ele_atki_kirmizi' },
        { ozellik: 'boy', deger: 'kucuk', bulus: 'iz', nokta: 'camur', mini: 'iz', ses: ['v23_i3'], ele: 'ele_boy_kucuk' }
      ] },
    { no: 24, alan: 3, id: 'lokum', esya: 'lokum', sahne: 'carsi', hava: null, magdur: s('m', 'sincap', 'kucuk', 'kirmizi'),
      olay: 'v24_olay', son: 'v24_son', suclu: 'd',
      supheliler: [s('a', 'baykus', 'kucuk', null, true, 'sari'), s('b', 'tavsan', 'kucuk', null, false, 'sari'), s('c', 'fare', 'kucuk'), s('d', 'baykus', 'kucuk', null, false, 'sari'), s('e', 'baykus', 'kucuk', null, false, 'yesil'), s('f', 'kedi', 'kucuk', null, true, 'mavi'), s('g', 'ayi', 'buyuk', null, true, 'sari')],
      ipuclari: [
        { ozellik: 'atki', deger: 'sari', bulus: 'buyutec', nokta: 'baharat', ara: 'fener', mini: { tur: 'toz' }, ses: ['v24_i1'], ele: 'ele_atki_sari' },
        { ozellik: 'tur', deger: 'baykus', bulus: 'ses', nokta: 'lamba', mini: 'ses', ses: ['v24_i2', '#huhu'], ele: 'ele_tur_baykus' },
        { ozellik: 'gozluk', deger: 'var', degil: true, bulus: 'tanik', nokta: 'hali', mini: null, ses: ['v24_i3'], ele: 'ele_gozluk_yok' }
      ] },
    { no: 25, alan: 3, id: 'terazi', esya: 'terazi', sahne: 'carsi', hava: null, magdur: s('m', 'kirpi', 'kucuk', null, false, 'yesil'),
      olay: 'v25_olay', son: 'v25_son', suclu: 'b',
      supheliler: [s('a', 'baykus', 'buyuk', null, true, 'kirmizi'), s('b', 'tilki', 'buyuk', 'kirmizi', true, 'kirmizi'), s('c', 'sincap', 'kucuk', 'yesil', false, 'yesil'), s('d', 'fare', 'kucuk', 'sari', true, 'sari'), s('e', 'kedi', 'kucuk', 'kirmizi', true), s('f', 'ayi', 'buyuk', 'kirmizi', false, 'kirmizi'), s('g', 'ordek', 'kucuk', 'kirmizi', false, 'mavi')],
      ipuclari: [
        { ozellik: 'ayni', deger: ['sapka', 'atki'], bulus: 'tanik', nokta: 'bakir', mini: null, anlat: true, ses: ['v25_i1'], ele: 'ele_ayni_sapka_atki' },
        { ozellik: 'gozluk', deger: 'var', bulus: 'buyutec', nokta: 'baharat', mini: { tur: 'sandik', uzunluk: 3 }, ses: ['v25_i2'], ele: 'ele_gozluk_var' },
        { ozellik: 'boy', deger: 'buyuk', bulus: 'iz', nokta: 'dokuntu', mini: 'iz', ses: ['v25_i3'], ele: 'ele_boy_buyuk' }
      ] },
    { no: 26, alan: 3, id: 'ayna', esya: 'ayna', sahne: 'avlu', hava: null, magdur: s('m', 'kedi', 'kucuk', 'sari'),
      olay: 'v26_olay', son: 'v26_son', suclu: 'a',
      supheliler: [s('a', 'tavsan', 'kucuk', 'mavi', false, 'yesil', 'mavi'), s('b', 'kurbaga', 'kucuk', null, false, 'yesil', 'sari'), s('c', 'sincap', 'kucuk', 'yesil', false, 'sari', 'mavi'), s('d', 'baykus', 'kucuk', 'kirmizi', false, null, 'yesil'), s('e', 'ayi', 'buyuk', 'sari', false, 'yesil', 'yesil'), s('f', 'fare', 'kucuk', 'sari', false, 'yesil', 'mavi')],
      ipuclari: [
        { ozellik: 'atki', deger: 'yesil', bulus: 'buyutec', nokta: 'sadirvan', mini: { tur: 'toz', kat: 'bugu' }, ses: ['v26_i1'], ele: 'ele_atki_yesil' },
        { ozellik: 'sapka', deger: 'sari', degil: true, bulus: 'tanik', nokta: 'kemer', mini: 'net', ses: ['v26_i2'], ele: 'ele_sapka_sari_degil' },
        { ozellik: 'cizme', deger: 'mavi', bulus: 'bilbo', nokta: 'camur', mini: { tur: 'yol', adim: 4 }, ses: ['v26_i3'], ele: 'ele_cizme_mavi' }
      ] },
    { no: 27, alan: 3, id: 'tef', esya: 'tef', sahne: 'avlu', hava: 'aksam', magdur: s('m', 'kurbaga', 'kucuk', 'mavi'),
      olay: 'v27_olay', son: 'v27_son', suclu: 'f',
      supheliler: [s('a', 'kedi', 'kucuk'), s('b', 'fare', 'kucuk', 'kirmizi'), s('c', 'tavsan', 'kucuk', 'mavi'), s('d', 'baykus', 'buyuk', 'sari'), s('e', 'sincap', 'kucuk', 'kirmizi'), s('f', 'kirpi', 'kucuk', 'sari')],
      ipuclari: [
        { ozellik: 'sapka', deger: 'kirmizi', emin: false, bulus: 'tanik', nokta: 'cinar', mini: null, ses: ['v27_i1'], ele: 'ele_sapka_kirmizi' },
        { ozellik: 'sapka', deger: 'sari', duzelt: 0, bulus: 'buyutec', nokta: 'masa', mini: { tur: 'toz' }, ses: ['v27_i2', 'duzelt_don'], ele: 'ele_sapka_sari' },
        { ozellik: 'boy', deger: 'kucuk', bulus: 'iz', nokta: 'camur', mini: 'iz', ses: ['v27_i3'], ele: 'ele_boy_kucuk' }
      ] },
    { no: 28, alan: 3, id: 'terlik', esya: 'terlik', sahne: 'carsi', hava: null, magdur: s('m', 'tavsan', 'kucuk', null, false, 'sari'),
      olay: 'v28_olay', son: 'v28_son', suclu: 'c',
      supheliler: [s('a', 'kedi', 'kucuk', 'kirmizi', true, 'mavi'), s('b', 'fare', 'kucuk', 'kirmizi', true, null, 'mavi'), s('c', 'ordek', 'kucuk', 'kirmizi', true, 'mavi', 'yesil'), s('d', 'baykus', 'kucuk', 'kirmizi', false, 'mavi', 'yesil'), s('e', 'tilki', 'buyuk', 'sari', false, null, 'kirmizi'), s('f', 'kirpi', 'kucuk', null, true, 'mavi', 'kirmizi'), s('g', 'sincap', 'kucuk', 'yesil', false, 'mavi', 'sari')],
      ipuclari: [
        { ozellik: 've', ve: [{ ozellik: 'atki', deger: 'mavi' }, { ozellik: 'cizme', deger: 'var' }], bulus: 'foto', nokta: 'bakir', ara: 'fener', mini: { tur: 'yapboz', parca: 6 }, ses: ['v28_i1'], ele: 'ele_ve_atki_mavi_cizme_var' },
        { ozellik: 'gozluk', deger: 'var', bulus: 'tanik', nokta: 'lamba', mini: null, ses: ['v28_i2'], ele: 'ele_gozluk_var' },
        { ozellik: 'sapka', deger: 'kirmizi', bulus: 'buyutec', nokta: 'hali', mini: { tur: 'sandik', uzunluk: 4 }, ses: ['v28_i3'], ele: 'ele_sapka_kirmizi' }
      ] },
    { no: 29, alan: 3, id: 'fincan', esya: 'fincan', sahne: 'avlu', hava: null, magdur: s('m', 'baykus', 'buyuk', null, true),
      olay: 'v29_olay', son: 'v29_son', suclu: 'a',
      supheliler: [s('a', 'sincap', 'kucuk', null, false, 'sari', 'yesil'), s('b', 'kedi', 'buyuk', null, false, 'sari', 'yesil'), s('c', 'fare', 'kucuk', null, false, 'sari', 'mavi'), s('d', 'tilki', 'buyuk', null, true, 'mavi', 'kirmizi'), s('e', 'tavsan', 'kucuk'), s('f', 'sincap', 'kucuk', null, true, 'sari', 'yesil'), s('g', 'kirpi', 'kucuk', null, false, 'mavi', 'yesil')],
      ipuclari: [
        { ozellik: 'boy', deger: 'kucuk', bulus: 'iz', nokta: 'camur', mini: 'iz', ses: ['v29_i1'], ele: 'ele_boy_kucuk' },
        { ozellik: 'atki', deger: 'sari', bulus: 'buyutec', nokta: 'masa', mini: 'ip', ses: ['v29_i2'], ele: 'ele_atki_sari' },
        { ozellik: 'cizme', deger: 'yesil', bulus: 'bilbo', nokta: 'cinar', mini: { tur: 'yol', adim: 4 }, ses: ['v29_i3'], ele: 'ele_cizme_yesil' },
        { ozellik: 'gozluk', deger: 'var', degil: true, bulus: 'tanik', nokta: 'kemer', mini: 'net', ses: ['v29_i4'], ele: 'ele_gozluk_yok' }
      ] },
    { no: 30, alan: 3, id: 'anahtar', esya: 'anahtar', sahne: 'carsi', hava: null, kutlama: 'fener', magdur: s('m', 'kaplumbaga', 'buyuk', 'yesil'),
      olay: 'v30_olay', son: 'v30_son', suclu: 'f',
      supheliler: [s('a', 'sincap', 'kucuk', 'mavi', false, 'sari'), s('b', 'kedi', 'buyuk', 'sari', false, 'kirmizi'), s('c', 'tavsan', 'kucuk', 'yesil', false, 'kirmizi'), s('d', 'baykus', 'kucuk', 'mavi'), s('e', 'fare', 'kucuk', null, false, 'mavi'), s('f', 'ayi', 'buyuk', 'mavi', false, 'kirmizi'), s('g', 'tilki', 'buyuk', 'mavi', false, 'yesil')],
      ipuclari: [
        { ozellik: 'sapka', deger: 'mavi', bulus: 'buyutec', nokta: 'lamba', ara: 'fener', mini: { tur: 'sandik', uzunluk: 4 }, ses: ['v30_i1'], ele: 'ele_sapka_mavi' },
        { ozellik: 'atki', deger: ['kirmizi', 'sari'], bulus: 'tanik', nokta: 'hali', mini: null, ses: ['v30_i2'], ele: 'ele_atki_kirmizi_sari' },
        { ozellik: 'boy', deger: 'buyuk', bulus: 'iz', nokta: 'dokuntu', mini: 'iz', ses: ['v30_i3'], ele: 'ele_boy_buyuk' }
      ],
      bolum2: { sahne: 'avlu', hava: 'senlik', gecis: 'v30_gecis', suclu: 'd',
        supheliler: [s('a', 'kirpi', 'kucuk'), s('b', 'sincap', 'kucuk', null, true, 'mavi'), s('c', 'baykus', 'kucuk', null, false, 'kirmizi'), s('d', 'baykus', 'kucuk', null, true), s('e', 'kurbaga', 'kucuk', null, false, 'sari')],
        ipuclari: [
          { ozellik: 'tur', deger: 'baykus', bulus: 'ses', nokta: 'cinar', mini: 'ses', ses: ['v30_i4', '#huhu'], ele: 'ele_tur_baykus' },
          { ozellik: 'gozluk', deger: 'var', bulus: 'buyutec', nokta: 'sadirvan', mini: { tur: 'toz', kat: 'bugu' }, ses: ['v30_i5'], ele: 'ele_gozluk_var' }
        ] } }
  ]);
})(typeof window !== 'undefined' ? window : globalThis);
