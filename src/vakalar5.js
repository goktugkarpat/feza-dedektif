/* src/vakalar5.js — Lunapark (41–50) */
(function (g) {
  'use strict';
  var V = g.VAKALAR; if (!V || !V.ekle) return;
  var s = V.s;
  V.ekle([
    { no: 41, alan: 5, id: 'pamukseker', esya: 'pamukseker', sahne: 'cadir', hava: null, magdur: s('m', 'tavsan', 'kucuk', 'kirmizi'),
      olay: 'v41_olay', son: 'v41_son', suclu: 'd',
      supheliler: [s('a', 'kedi', 'kucuk', null, false, 'mavi', null, 'balon'), s('b', 'baykus', 'kucuk'), s('c', 'kirpi', 'kucuk', null, false, null, null, 'dondurma'), s('d', 'sincap', 'kucuk', null, true, 'mavi', null, 'balon'), s('e', 'fare', 'kucuk', null, true, 'mavi', null, 'cicek'), s('f', 'kuzu', 'kucuk', null, true, 'yesil', null, 'balon')],
      ipuclari: [
        { ozellik: 'el', deger: 'balon', bulus: 'golge', nokta: 'perde', mini: 'golge', anlat: true, ses: ['v41_i1'], ele: 'ele_el_balon' },
        { ozellik: 'atki', deger: 'mavi', bulus: 'buyutec', nokta: 'minder', mini: 'ip', ses: ['v41_i2'], ele: 'ele_atki_mavi' },
        { ozellik: 'gozluk', deger: 'var', bulus: 'tanik', nokta: 'sandik', mini: null, ses: ['v41_i3'], ele: 'ele_gozluk_var' }
      ] },
    { no: 42, alan: 5, id: 'balonlar', esya: 'balonlar', sahne: 'lunapark', hava: 'aksam', magdur: s('m', 'kuzu', 'kucuk', null, false, 'kirmizi'),
      olay: 'v42_olay', son: 'v42_son', suclu: 'c',
      supheliler: [s('a', 'inek', 'buyuk', 'kirmizi', false, null, 'yesil'), s('b', 'kirpi', 'kucuk'), s('c', 'fare', 'kucuk', 'sari', false, null, 'yesil'), s('d', 'sincap', 'kucuk', null, false, null, 'yesil'), s('e', 'kaplumbaga', 'buyuk', 'mavi', false, null, 'kirmizi'), s('f', 'kedi', 'buyuk', 'yesil', false, null, 'yesil'), s('g', 'ordek', 'kucuk', 'sari', false, null, 'sari')],
      ipuclari: [
        { ozellik: 'cizme', deger: 'yesil', bulus: 'buyutec', nokta: 'atlikarinca', ara: 'fener', mini: 'resim', ses: ['v42_i1'], ele: 'ele_cizme_yesil' },
        { ozellik: 'sapka', deger: ['kirmizi', 'sari'], bulus: 'tanik', nokta: 'donmedolap', mini: 'net', ses: ['v42_i2'], ele: 'ele_sapka_kirmizi_sari' },
        { ozellik: 'boy', deger: 'kucuk', bulus: 'iz', nokta: 'camur', mini: 'iz', ses: ['v42_i3'], ele: 'ele_boy_kucuk' }
      ] },
    { no: 43, alan: 5, id: 'biletler', esya: 'biletler', sahne: 'lunapark', hava: null, magdur: s('m', 'kurbaga', 'kucuk', 'mavi'),
      olay: 'v43_olay', son: 'v43_son', suclu: 'a',
      supheliler: [s('a', 'ayi', 'buyuk', 'sari', true, 'sari'), s('b', 'kedi', 'kucuk', 'sari', true, 'sari'), s('c', 'kuzu', 'kucuk', 'sari', false, 'kirmizi'), s('d', 'inek', 'buyuk', 'sari', false, 'sari'), s('e', 'baykus', 'buyuk', 'mavi', true, 'mavi'), s('f', 'tilki', 'buyuk', 'kirmizi', true, 'sari'), s('g', 'marti', 'kucuk', 'yesil', true)],
      ipuclari: [
        { ozellik: 'gozluk', deger: 'var', bulus: 'buyutec', nokta: 'pamukseker', mini: { tur: 'sandik', uzunluk: 4, gizle: true }, ses: ['v43_i1'], ele: 'ele_gozluk_var' },
        { ozellik: 'ayni', deger: ['sapka', 'atki'], bulus: 'tanik', nokta: 'donmedolap', mini: null, ses: ['v43_i2'], ele: 'ele_ayni_sapka_atki' },
        { ozellik: 'atki', deger: 'sari', bulus: 'buyutec', nokta: 'balonlar', mini: 'ip', ses: ['v43_i3'], ele: 'ele_atki_sari' },
        { ozellik: 'boy', deger: 'buyuk', bulus: 'iz', nokta: 'camur', mini: 'iz', ses: ['v43_i4'], ele: 'ele_boy_buyuk' }
      ] },
    { no: 44, alan: 5, id: 'tahtaat', esya: 'tahtaat', sahne: 'lunapark', hava: null, magdur: s('m', 'inek', 'buyuk', 'yesil'),
      olay: 'v44_olay', son: 'v44_son', suclu: 'g',
      supheliler: [s('a', 'tavsan', 'kucuk', 'kirmizi', false, null, 'kirmizi'), s('b', 'kedi', 'kucuk', 'sari', false, null, 'yesil'), s('c', 'tavsan', 'kucuk', 'sari'), s('d', 'baykus', 'kucuk', 'kirmizi', false, null, 'yesil'), s('e', 'kuzu', 'kucuk', 'kirmizi'), s('f', 'sincap', 'kucuk', 'mavi', false, null, 'mavi'), s('g', 'tavsan', 'kucuk', 'kirmizi'), s('h', 'kaplumbaga', 'kucuk', 'yesil', false, null, 'sari')],
      ipuclari: [
        { ozellik: 'tur', deger: 'tavsan', bulus: 'golge', nokta: 'atlikarinca', mini: 'golge', ses: ['v44_i1'], ele: 'ele_tur_tavsan' },
        { ozellik: 'cizme', deger: 'var', degil: true, bulus: 'tanik', nokta: 'donmedolap', mini: null, ses: ['v44_i2'], ele: 'ele_cizme_yok' },
        { ozellik: 'sapka', deger: 'kirmizi', bulus: 'foto', nokta: 'pamukseker', mini: { tur: 'fark', adet: 3 }, ses: ['v44_i3'], ele: 'ele_sapka_kirmizi' }
      ] },
    { no: 45, alan: 5, id: 'oyuncakayi', esya: 'oyuncakayi', sahne: 'cadir', hava: 'gece', magdur: s('m', 'kurbaga', 'kucuk', null, false, 'sari'),
      olay: 'v45_olay', son: 'v45_son', suclu: 'd',
      supheliler: [s('a', 'fare', 'kucuk', 'mavi'), s('b', 'ordek', 'kucuk', 'mavi', false, null, null, 'dondurma'), s('c', 'kedi', 'kucuk'), s('d', 'kirpi', 'kucuk', 'yesil', false, null, null, 'dondurma'), s('e', 'tilki', 'buyuk', 'yesil', false, null, null, 'dondurma'), s('f', 'kuzu', 'kucuk', 'kirmizi', false, null, null, 'balon'), s('g', 'sincap', 'kucuk', 'yesil', false, null, null, 'cicek')],
      ipuclari: [
        { ozellik: 'sapka', deger: 'mavi', emin: false, bulus: 'tanik', nokta: 'minder', mini: null, ses: ['v45_i1'], ele: 'ele_sapka_mavi' },
        { ozellik: 'sapka', deger: 'yesil', duzelt: 0, bulus: 'buyutec', nokta: 'sandik', ara: 'fener', mini: { tur: 'toz' }, ses: ['v45_i2', 'duzelt_don'], ele: 'ele_sapka_yesil' },
        { ozellik: 'boy', deger: 'kucuk', bulus: 'iz', nokta: 'talas', mini: 'iz', ses: ['v45_i3'], ele: 'ele_boy_kucuk' },
        { ozellik: 'el', deger: 'dondurma', bulus: 'tanik', nokta: 'perde', mini: null, ses: ['v45_i4'], ele: 'ele_el_dondurma' }
      ] },
    { no: 46, alan: 5, id: 'kukla', esya: 'kukla', sahne: 'cadir', hava: null, magdur: s('m', 'tilki', 'buyuk', 'kirmizi'),
      olay: 'v46_olay', son: 'v46_son', suclu: 'b',
      supheliler: [s('a', 'tavsan', 'kucuk', 'mavi', true, 'kirmizi'), s('b', 'baykus', 'kucuk', 'mavi', true, 'kirmizi', 'sari'), s('c', 'marti', 'kucuk', 'kirmizi', false, 'mavi', 'yesil'), s('d', 'kuzu', 'kucuk', null, true, 'kirmizi', 'sari'), s('e', 'kedi', 'kucuk', 'mavi', true, null, 'sari'), s('f', 'ayi', 'buyuk', 'mavi', false, 'kirmizi', 'yesil'), s('g', 'sincap', 'kucuk', null, false, 'kirmizi', 'kirmizi')],
      ipuclari: [
        { ozellik: 'sapka', deger: 'var', bulus: 'golge', nokta: 'perde', mini: 'golge', ses: ['v46_i1'], ele: 'ele_sapka_var' },
        { ozellik: 've', ve: [{ ozellik: 'atki', deger: 'kirmizi' }, { ozellik: 'gozluk', deger: 'var' }], bulus: 'foto', nokta: 'minder', mini: { tur: 'yapboz', parca: 6 }, ses: ['v46_i2'], ele: 'ele_ve_atki_kirmizi_gozluk_var' },
        { ozellik: 'cizme', deger: 'sari', bulus: 'bilbo', nokta: 'sandik', mini: { tur: 'yol', adim: 5 }, ses: ['v46_i3'], ele: 'ele_cizme_sari' }
      ] },
    { no: 47, alan: 5, id: 'sihirdegnegi', esya: 'sihirdegnegi', sahne: 'cadir', hava: 'gece', magdur: s('m', 'tavsan', 'kucuk', 'mavi'),
      olay: 'v47_olay', son: 'v47_son', suclu: 'f',
      supheliler: [s('a', 'kedi', 'buyuk', null, false, 'yesil', null, 'dondurma'), s('b', 'ayi', 'buyuk', null, true, 'yesil', null, 'cicek'), s('c', 'sincap', 'kucuk', null, false, 'mavi'), s('d', 'inek', 'buyuk', null, false, 'kirmizi', null, 'balon'), s('e', 'ordek', 'kucuk', null, false, 'yesil', null, 'cicek'), s('f', 'tilki', 'buyuk', null, false, 'yesil', null, 'cicek'), s('g', 'baykus', 'kucuk', null, true, 'sari', null, 'cicek'), s('h', 'kuzu', 'kucuk', null, true)],
      ipuclari: [
        { ozellik: 'el', deger: ['balon', 'cicek'], bulus: 'tanik', nokta: 'fenerler', ara: 'fener', mini: null, ses: ['v47_i1'], ele: 'ele_el_balon_cicek' },
        { ozellik: 'atki', deger: 'yesil', bulus: 'buyutec', nokta: 'sandik', mini: { tur: 'sandik', uzunluk: 4, gizle: true }, ses: ['v47_i2'], ele: 'ele_atki_yesil' },
        { ozellik: 'gozluk', deger: 'var', degil: true, bulus: 'tanik', nokta: 'perde', mini: 'net', ses: ['v47_i3'], ele: 'ele_gozluk_yok' },
        { ozellik: 'boy', deger: 'buyuk', bulus: 'iz', nokta: 'talas', mini: 'iz', ses: ['v47_i4'], ele: 'ele_boy_buyuk' }
      ] },
    { no: 48, alan: 5, id: 'trompet', esya: 'trompet', sahne: 'lunapark', hava: null, magdur: s('m', 'ayi', 'buyuk', 'kirmizi'),
      olay: 'v48_olay', son: 'v48_son', suclu: 'c',
      supheliler: [s('a', 'kuzu', 'kucuk', 'yesil'), s('b', 'sincap', 'kucuk', 'sari', false, null, null, 'balon'), s('c', 'marti', 'kucuk', 'sari', false, null, null, 'cicek'), s('d', 'marti', 'kucuk', 'mavi', false, null, null, 'cicek'), s('e', 'baykus', 'kucuk', 'mavi', false, null, null, 'dondurma'), s('f', 'marti', 'kucuk', null, false, null, null, 'dondurma'), s('g', 'ordek', 'kucuk', 'mavi', false, null, null, 'balon'), s('h', 'kedi', 'kucuk', 'kirmizi', false, null, null, 'cicek')],
      ipuclari: [
        { ozellik: 'tur', deger: 'marti', bulus: 'ses', nokta: 'donmedolap', mini: 'ses', ses: ['v48_i1', '#gak'], ele: 'ele_tur_marti' },
        { ozellik: 'sapka', deger: 'mavi', degil: true, bulus: 'tanik', nokta: 'balonlar', mini: null, ses: ['v48_i2'], ele: 'ele_sapka_mavi_degil' },
        { ozellik: 'el', deger: 'cicek', bulus: 'foto', nokta: 'pamukseker', mini: { tur: 'fark', adet: 3 }, ses: ['v48_i3'], ele: 'ele_el_cicek' }
      ] },
    { no: 49, alan: 5, id: 'kupa', esya: 'kupa', sahne: 'lunapark', hava: 'aksam', magdur: s('m', 'ordek', 'kucuk', null, false, 'yesil'),
      olay: 'v49_olay', son: 'v49_son', suclu: 'h',
      supheliler: [s('a', 'inek', 'buyuk', 'yesil', false, null, 'mavi', 'dondurma'), s('b', 'kirpi', 'kucuk', 'sari', true, null, 'sari', 'balon'), s('c', 'fare', 'kucuk', 'kirmizi', true, null, 'kirmizi'), s('d', 'sincap', 'kucuk', null, true, null, 'mavi', 'balon'), s('e', 'tilki', 'buyuk', 'mavi', true, null, 'mavi', 'balon'), s('f', 'tavsan', 'buyuk', 'mavi', true, null, 'kirmizi', 'dondurma'), s('g', 'kedi', 'kucuk', 'mavi', false, null, 'mavi', 'balon'), s('h', 'kaplumbaga', 'kucuk', 'mavi', true, null, 'mavi', 'balon')],
      ipuclari: [
        { ozellik: 'ayni', deger: ['sapka', 'cizme'], bulus: 'tanik', nokta: 'donmedolap', mini: null, ses: ['v49_i1'], ele: 'ele_ayni_sapka_cizme' },
        { ozellik: 've', ve: [{ ozellik: 'gozluk', deger: 'var' }, { ozellik: 'el', deger: 'balon' }], bulus: 'foto', nokta: 'balonlar', mini: { tur: 'yapboz', parca: 6 }, ses: ['v49_i2'], ele: 'ele_ve_gozluk_var_el_balon' },
        { ozellik: 'boy', deger: 'kucuk', bulus: 'iz', nokta: 'camur', mini: 'iz', ses: ['v49_i3'], ele: 'ele_boy_kucuk' },
        { ozellik: 'cizme', deger: 'mavi', bulus: 'bilbo', nokta: 'atlikarinca', mini: { tur: 'yol', adim: 5 }, ses: ['v49_i4'], ele: 'ele_cizme_mavi' }
      ] },
    { no: 50, alan: 5, id: 'rozet', esya: 'rozet', sahne: 'lunapark', hava: 'gece', kutlama: 'isik', sonFeza: true, magdur: s('m', 'tavsan', 'kucuk', 'mavi'),
      olay: 'v50_olay', son: 'v50_son', suclu: 'e',
      supheliler: [s('a', 'kedi', 'kucuk'), s('b', 'tavsan', 'kucuk', 'kirmizi', true), s('c', 'tilki', 'buyuk', 'mavi', true), s('d', 'ordek', 'kucuk'), s('e', 'kedi', 'kucuk', 'kirmizi'), s('f', 'kurbaga', 'kucuk', 'kirmizi'), s('g', 'kedi', 'kucuk', 'kirmizi', true), s('h', 'fare', 'kucuk', 'sari', true)],
      ipuclari: [
        { ozellik: 'sapka', deger: 'kirmizi', bulus: 'bilbo', nokta: 'balonlar', mini: { tur: 'yol', adim: 5 }, ses: ['v50_i1'], ele: 'ele_sapka_kirmizi' },
        { ozellik: 'tur', deger: 'kedi', bulus: 'ses', nokta: 'donmedolap', mini: 'ses', ses: ['v50_i2', '#miyav'], ele: 'ele_tur_kedi' },
        { ozellik: 'gozluk', deger: 'var', degil: true, bulus: 'tanik', nokta: 'atlikarinca', mini: 'net', ses: ['v50_i3'], ele: 'ele_gozluk_yok' }
      ],
      bolum2: { sahne: 'cadir', hava: 'senlik', gecis: 'v50_gecis', suclu: 'b',
        supheliler: [s('a', 'inek', 'buyuk', null, false, 'kirmizi', 'yesil'), s('b', 'ayi', 'buyuk', null, false, 'mavi', 'mavi', 'balon'), s('c', 'kuzu', 'kucuk', null, false, null, 'sari', 'dondurma'), s('d', 'sincap', 'kucuk', null, false, 'mavi', 'mavi', 'balon'), s('e', 'ayi', 'buyuk', null, false, 'yesil', 'mavi', 'balon'), s('f', 'ayi', 'buyuk', null, false, 'sari', 'sari'), s('g', 'baykus', 'kucuk', null, false, null, 'kirmizi', 'dondurma')],
        ipuclari: [
          { ozellik: 'tur', deger: 'ayi', bulus: 'golge', nokta: 'perde', mini: 'golge', ses: ['v50_i4'], ele: 'ele_tur_ayi' },
          { ozellik: 'ayni', deger: ['atki', 'cizme'], bulus: 'tanik', nokta: 'fenerler', ara: 'fener', mini: null, ses: ['v50_i5'], ele: 'ele_ayni_atki_cizme' },
          { ozellik: 'el', deger: 'balon', bulus: 'buyutec', nokta: 'sandik', mini: { tur: 'sandik', uzunluk: 4, gizle: true }, ses: ['v50_i6'], ele: 'ele_el_balon' }
        ] } }
  ]);
})(typeof window !== 'undefined' ? window : globalThis);
