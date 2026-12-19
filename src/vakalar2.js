/* src/vakalar2.js — Vapur İskelesi */
(function (g) {
  'use strict';
  var V = g.VAKALAR; if (!V || !V.ekle) return;
  var s = V.s;
  V.ekle([
    { no: 11, alan: 2, id: 'duduk', esya: 'duduk', sahne: 'iskele', hava: null, magdur: s('m', 'marti', 'buyuk', 'mavi'),
      olay: 'v11_olay', son: 'v11_son', suclu: 'c',
      supheliler: [s('a', 'kedi', 'kucuk', 'yesil'), s('b', 'kirpi', 'kucuk', 'sari', false, null, 'yesil'), s('c', 'kaplumbaga', 'kucuk', 'mavi', false, null, 'sari'), s('d', 'marti', 'kucuk', null, false, null, 'mavi'), s('e', 'tavsan', 'kucuk', 'mavi')],
      ipuclari: [
        { ozellik: 'cizme', deger: 'var', bulus: 'iz', nokta: 'birikinti', mini: 'iz', anlat: true, ses: ['v11_i1'], ele: 'ele_cizme_var' },
        { ozellik: 'sapka', deger: 'mavi', bulus: 'buyutec', nokta: 'gise', mini: { tur: 'toz', kat: 'bugu' }, ses: ['v11_i2'], ele: 'ele_sapka_mavi' }
      ] },
    { no: 12, alan: 2, id: 'cansimidi', esya: 'cansimidi', sahne: 'iskele', hava: null, magdur: s('m', 'kurbaga', 'kucuk', 'kirmizi'),
      olay: 'v12_olay', son: 'v12_son', suclu: 'c',
      supheliler: [s('a', 'kaplumbaga', 'kucuk', null, true, 'kirmizi', 'sari'), s('b', 'fare', 'kucuk', null, true, 'sari', 'kirmizi'), s('c', 'tavsan', 'kucuk', null, false, 'sari'), s('d', 'ordek', 'kucuk'), s('e', 'ayi', 'buyuk', null, true, 'sari', 'yesil')],
      ipuclari: [
        { ozellik: 'atki', deger: 'sari', bulus: 'foto', nokta: 'direk', mini: { tur: 'yapboz', parca: 4 }, ses: ['v12_i1'], ele: 'ele_atki_sari' },
        { ozellik: 'gozluk', deger: 'var', degil: true, bulus: 'tanik', nokta: 'baba', mini: null, ses: ['v12_i2'], ele: 'ele_gozluk_yok' }
      ] },
    { no: 13, alan: 2, id: 'olta', esya: 'olta', sahne: 'iskele', hava: null, magdur: s('m', 'kedi', 'kucuk', null, false, 'mavi'),
      olay: 'v13_olay', son: 'v13_son', suclu: 'b',
      supheliler: [s('a', 'tilki', 'buyuk', 'sari', false, null, 'kirmizi'), s('b', 'marti', 'kucuk', null, false, null, 'kirmizi'), s('c', 'kirpi', 'kucuk', null, false, null, 'kirmizi'), s('d', 'kurbaga', 'kucuk', 'mavi', false, null, 'sari'), s('e', 'marti', 'kucuk', 'yesil', false, null, 'mavi'), s('f', 'ordek', 'kucuk', 'mavi')],
      ipuclari: [
        { ozellik: 'tur', deger: 'marti', bulus: 'ses', nokta: 'direk', mini: 'ses', ses: ['v13_i1', '#gak'], ele: 'ele_tur_marti' },
        { ozellik: 'cizme', deger: 'kirmizi', bulus: 'buyutec', nokta: 'baba', mini: 'resim', ses: ['v13_i2'], ele: 'ele_cizme_kirmizi' }
      ] },
    { no: 14, alan: 2, id: 'caytepsisi', esya: 'caytepsisi', sahne: 'vapur', hava: null, magdur: s('m', 'kirpi', 'kucuk', null, false, 'kirmizi'),
      olay: 'v14_olay', son: 'v14_son', suclu: 'a',
      supheliler: [s('a', 'ayi', 'buyuk', null, false, 'yesil'), s('b', 'kaplumbaga', 'kucuk', 'mavi'), s('c', 'tavsan', 'buyuk', null, false, 'mavi'), s('d', 'tilki', 'buyuk', 'kirmizi', false, 'yesil'), s('e', 'marti', 'kucuk', null, false, 'yesil'), s('f', 'fare', 'kucuk', 'yesil')],
      ipuclari: [
        { ozellik: 'boy', deger: 'buyuk', bulus: 'iz', nokta: 'guverte', mini: 'iz', ses: ['v14_i1'], ele: 'ele_boy_buyuk' },
        { ozellik: 'sapka', deger: 'var', degil: true, bulus: 'tanik', nokta: 'baca', mini: 'net', ses: ['v14_i2'], ele: 'ele_sapka_yok' },
        { ozellik: 'atki', deger: 'yesil', bulus: 'bilbo', nokta: 'filika', mini: { tur: 'yol', adim: 3 }, ses: ['v14_i3'], ele: 'ele_atki_yesil' }
      ] },
    { no: 15, alan: 2, id: 'yelkenli', esya: 'yelkenli', sahne: 'iskele', hava: 'yagmur', magdur: s('m', 'fare', 'kucuk', 'sari'),
      olay: 'v15_olay', son: 'v15_son', suclu: 'f',
      supheliler: [s('a', 'kedi', 'kucuk', 'sari', false, null, 'yesil'), s('b', 'marti', 'kucuk', 'yesil', false, null, 'mavi'), s('c', 'kaplumbaga', 'kucuk', null, false, null, 'kirmizi'), s('d', 'kirpi', 'kucuk', 'kirmizi', true, null, 'mavi'), s('e', 'ordek', 'kucuk', null, true), s('f', 'ordek', 'kucuk', null, true, null, 'mavi')],
      ipuclari: [
        { ozellik: 'tur', deger: ['ordek', 'marti', 'baykus'], kart: 'tuy', bulus: 'buyutec', nokta: 'baba', mini: { tur: 'toz' }, anlat: true, ses: ['v15_i1'], ele: 'ele_tur_kus' },
        { ozellik: 'gozluk', deger: 'var', bulus: 'tanik', nokta: 'gise', mini: null, ses: ['v15_i2'], ele: 'ele_gozluk_var' },
        { ozellik: 'cizme', deger: 'mavi', bulus: 'buyutec', nokta: 'cansimidi', mini: 'resim', ses: ['v15_i3'], ele: 'ele_cizme_mavi' }
      ] },
    { no: 16, alan: 2, id: 'capa', esya: 'capa', sahne: 'vapur', hava: null, magdur: s('m', 'marti', 'buyuk', 'mavi'),
      olay: 'v16_olay', son: 'v16_son', suclu: 'e',
      supheliler: [s('a', 'kurbaga', 'kucuk', 'mavi', false, 'mavi'), s('b', 'tavsan', 'kucuk', 'sari', false, 'yesil'), s('c', 'kirpi', 'kucuk', 'kirmizi', false, 'kirmizi'), s('d', 'tilki', 'buyuk', 'sari', false, 'mavi'), s('e', 'fare', 'kucuk', 'sari', false, 'mavi'), s('f', 'kedi', 'kucuk')],
      ipuclari: [
        { ozellik: 'sapka', deger: ['kirmizi', 'sari'], bulus: 'tanik', nokta: 'kamara', mini: null, anlat: true, ses: ['v16_i1'], ele: 'ele_sapka_kirmizi_sari' },
        { ozellik: 'atki', deger: 'mavi', bulus: 'buyutec', nokta: 'cay', mini: 'ip', ses: ['v16_i2'], ele: 'ele_atki_mavi' },
        { ozellik: 'boy', deger: 'kucuk', bulus: 'iz', nokta: 'guverte', mini: 'iz', ses: ['v16_i3'], ele: 'ele_boy_kucuk' }
      ] },
    { no: 17, alan: 2, id: 'durbun', esya: 'durbun', sahne: 'vapur', hava: 'aksam', magdur: s('m', 'tilki', 'buyuk', null, false, 'yesil'),
      olay: 'v17_olay', son: 'v17_son', suclu: 'd',
      supheliler: [s('a', 'ayi', 'buyuk', 'sari', false, null, 'mavi'), s('b', 'kurbaga', 'kucuk', 'kirmizi'), s('c', 'kedi', 'kucuk', 'yesil'), s('d', 'kurbaga', 'kucuk', 'yesil'), s('e', 'marti', 'kucuk'), s('f', 'kurbaga', 'kucuk', 'yesil', false, null, 'yesil'), s('g', 'kaplumbaga', 'kucuk', 'yesil', false, null, 'sari')],
      ipuclari: [
        { ozellik: 'cizme', deger: 'var', degil: true, bulus: 'tanik', nokta: 'kamara', mini: null, ses: ['v17_i1'], ele: 'ele_cizme_yok' },
        { ozellik: 'tur', deger: 'kurbaga', bulus: 'ses', nokta: 'baca', mini: 'ses', ses: ['v17_i2', '#vrak'], ele: 'ele_tur_kurbaga' },
        { ozellik: 'sapka', deger: 'yesil', bulus: 'foto', nokta: 'cay', mini: { tur: 'yapboz', parca: 6 }, ses: ['v17_i3'], ele: 'ele_sapka_yesil' }
      ] },
    { no: 18, alan: 2, id: 'pusula', esya: 'pusula', sahne: 'iskele', hava: 'aksam', magdur: s('m', 'kaplumbaga', 'buyuk', 'yesil'),
      olay: 'v18_olay', son: 'v18_son', suclu: 'c',
      supheliler: [s('a', 'marti', 'kucuk', 'kirmizi', true, 'sari'), s('b', 'tilki', 'buyuk', 'mavi'), s('c', 'kirpi', 'kucuk', 'mavi', true, 'sari'), s('d', 'tavsan', 'kucuk', 'yesil', false, 'sari'), s('e', 'ordek', 'kucuk', null, true, 'mavi'), s('f', 'fare', 'kucuk', 'kirmizi', false, 'yesil')],
      ipuclari: [
        { ozellik: 'sapka', deger: 'kirmizi', degil: true, bulus: 'tanik', nokta: 'direk', mini: null, anlat: true, ses: ['v18_i1'], ele: 'ele_sapka_kirmizi_degil' },
        { ozellik: 'atki', deger: 'sari', bulus: 'bilbo', nokta: 'cansimidi', mini: { tur: 'yol', adim: 4 }, ses: ['v18_i2'], ele: 'ele_atki_sari' },
        { ozellik: 'gozluk', deger: 'var', bulus: 'buyutec', nokta: 'gise', mini: { tur: 'toz', kat: 'bugu' }, ses: ['v18_i3'], ele: 'ele_gozluk_var' }
      ] },
    { no: 19, alan: 2, id: 'gemifeneri', esya: 'gemifeneri', sahne: 'vapur', hava: 'aksam', magdur: s('m', 'marti', 'buyuk', 'mavi'),
      olay: 'v19_olay', son: 'v19_son', suclu: 'g',
      supheliler: [s('a', 'kaplumbaga', 'kucuk', null, false, 'kirmizi', 'mavi'), s('b', 'fare', 'kucuk', null, false, 'mavi'), s('c', 'tavsan', 'kucuk', null, false, 'kirmizi', 'sari'), s('d', 'ayi', 'buyuk', null, false, 'yesil', 'yesil'), s('e', 'kurbaga', 'kucuk', null, false, 'mavi'), s('f', 'marti', 'kucuk', null, false, null, 'kirmizi'), s('g', 'kedi', 'kucuk', null, false, 'mavi', 'sari')],
      ipuclari: [
        { ozellik: 'atki', deger: ['mavi', 'yesil'], bulus: 'tanik', nokta: 'baca', mini: 'net', ses: ['v19_i1'], ele: 'ele_atki_mavi_yesil' },
        { ozellik: 'cizme', deger: 'var', bulus: 'iz', nokta: 'guverte', mini: 'iz', zincir: true, ses: ['v19_i2'], ele: 'ele_cizme_var' },
        { ozellik: 'cizme', deger: 'sari', bulus: 'buyutec', nokta: 'kamara', mini: 'resim', ses: ['v19_i3'], ele: 'ele_cizme_sari' }
      ] },
    { no: 20, alan: 2, id: 'bayrak', esya: 'bayrak', sahne: 'iskele', hava: 'senlik', kutlama: 'balon', magdur: s('m', 'ordek', 'kucuk', null, false, 'mavi'),
      olay: 'v20_olay', son: 'v20_son', suclu: 'e',
      supheliler: [s('a', 'kaplumbaga', 'kucuk', null, true, 'sari'), s('b', 'kurbaga', 'kucuk', 'yesil', false, 'mavi'), s('c', 'marti', 'kucuk', 'kirmizi'), s('d', 'marti', 'kucuk', 'yesil', true, 'kirmizi'), s('e', 'marti', 'kucuk', null, false, 'kirmizi'), s('f', 'kedi', 'kucuk', null, false, 'kirmizi'), s('g', 'tilki', 'buyuk', 'mavi', true, 'kirmizi')],
      ipuclari: [
        { ozellik: 'atki', deger: 'kirmizi', bulus: 'bilbo', nokta: 'baba', mini: { tur: 'yol', adim: 4 }, ses: ['v20_i1'], ele: 'ele_atki_kirmizi' },
        { ozellik: 'tur', deger: 'marti', bulus: 'ses', nokta: 'direk', mini: 'ses', ses: ['v20_i2', '#gak'], ele: 'ele_tur_marti' },
        { ozellik: 'gozluk', deger: 'var', degil: true, bulus: 'tanik', nokta: 'gise', mini: null, ses: ['v20_i3'], ele: 'ele_gozluk_yok' }
      ] }
  ]);
})(typeof window !== 'undefined' ? window : globalThis);
