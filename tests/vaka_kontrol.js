#!/usr/bin/env node
/* Vaka verisini ve anlatıcı cümlelerini doğrular (PLAN50 §6, §14, §15, §16).
     node tests/vaka_kontrol.js                  KATI (bütünleme adımı bunu çalıştırır): her cümlenin kaydı, süresi olmalı
                                                 ve kaydedilen metin güncel olmalı
     node tests/vaka_kontrol.js --kayitsiz       henüz kaydedilmemiş / metni değişmiş cümlelerin kayıt denetimini atlar
     node tests/vaka_kontrol.js --tam            ayrıca tam olarak 1…50 vakası olmalı (deneme vakaları sayılmaz)
     node tests/vaka_kontrol.js --deneme         deneme vakalarını da (tests/deneme_vakalar.js, 901+) yükler ve denetler
     node tests/vaka_kontrol.js --sessiz-uyari   uyarıları ve "kullanılmayan cümle" bilgisini yazmaz
   Denetlenenler (biri bile bozuksa SORUN listelenir, çıkış kodu 1):
   - src/vakalar.js, sonra src/vakalar2.js … vakalar5.js yüklenir; VAKALAR.kontrol() boş dönmeli (iki bölümlü vakaların
     İKİ bölümü de denetlenir: eleme adımları, gereklilik, noktalar, masa oyunları, düzeltme…)
   - --tam: numaralar tam olarak 1…50, her biri kendi mahallesinde (alan) ve her mahallede 10 vaka
   - vakaların kullandığı her cümle anahtarı (olay, son, gecis, ses[], ele; her iki bölüm) ve mahalle cümleleri (giris, bitti)
     metinler.json ∪ metin/*.json içinde olmalı
   - KODUN söylettiği her cümle (src/*.js içinde soyle('…'), talimatSoyle(…, '…'), masa oyunlarının soz:'…', OYUN'un
     talimat() seçtiği anahtarlar, 'onek_' + n biçimindekilerin en az birinci üyesi) tanımlı olmalı
   - '#ad' efektleri src/ses.js'teki SES.EFEKTLER (EF_SURE tablosu) içinde olmalı
   - her cümlenin kaydı (sesler/<anahtar>.mp3), süresi (sesler/sureler.js) olmalı; kaydedilen metin güncel olmalı
   - hiçbir metinde "Aa", "Oo" gibi kısaltmaya benzeyen ünlem olmamalı
   Uyarılar (çıkış kodunu bozmaz): pati izi ipucunda (büyük/küçük iz, "çizmesi yok") sırada kalan perde ayaklı ya da toynaklı
   şüpheli; 12 kelimeyi aşan vaka cümlesi (mahalle açılış/bitiş hariç). Bilgi: hiçbir yerde kullanılmayan cümleler. */
'use strict';
const fs = require('fs');
const path = require('path');
const KOK = path.join(__dirname, '..');
const arg = new Set(process.argv.slice(2));
const KAYITSIZ = arg.has('--kayitsiz'), DENEME = arg.has('--deneme'), TAM = arg.has('--tam'), SESSIZ_UYARI = arg.has('--sessiz-uyari');
const sorun = [], uyari = [];

/* ---- vaka verisi ---- */
const V = require(path.join(KOK, 'src', 'vakalar.js'));
const yuklenen = ['src/vakalar.js'];
function yukle(goreli, sart) {
  const f = path.join(KOK, goreli);
  if (!fs.existsSync(f)) { if (sart) sorun.push(goreli + ' yok'); return; }
  try { require(f); yuklenen.push(goreli); } catch (e) { sorun.push(goreli + ' yüklenemedi: ' + e.message); }
}
for (let n = 2; n <= 5; n++) yukle('src/vakalar' + n + '.js', TAM);
if (DENEME) yukle('tests/deneme_vakalar.js', true);
sorun.push.apply(sorun, V.kontrol());

if (TAM) {
  const asil = V.liste.filter(v => v.no < 900);
  const nolar = asil.map(v => v.no);
  const beklenen = Array.from({ length: 50 }, (_, i) => i + 1);
  if (nolar.join(',') !== beklenen.join(','))
    sorun.push('Tam olarak 1…50 vakası olmalı; bulunan: ' + nolar.join(','));
  V.ALANLAR.forEach(function (a) {
    const n = asil.filter(v => v.no >= a.ilk && v.no <= a.son && v.alan === a.no).length;
    if (n !== a.son - a.ilk + 1) sorun.push('mahalle ' + a.no + ' (' + a.id + '): ' + n + ' vaka var, ' + (a.son - a.ilk + 1) + ' olmalı');
  });
}

/* ---- cümleler: metinler.json ∪ metin/*.json (aynı anahtarda metin/ kazanır, ad sırasıyla) ---- */
function jsonOku(f) {
  try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch (e) { sorun.push(path.relative(KOK, f) + ' okunamadı: ' + e.message); return {}; }
}
const M = Object.assign({}, jsonOku(path.join(KOK, 'metinler.json')));
const metinKlasor = path.join(KOK, 'metin');
const metinDosyalari = fs.existsSync(metinKlasor) ? fs.readdirSync(metinKlasor).filter(f => /\.json$/i.test(f)).sort() : [];
metinDosyalari.forEach(f => Object.assign(M, jsonOku(path.join(metinKlasor, f))));

/* ---- efekt adları: src/ses.js içindeki EF_SURE tablosu (SES.EFEKTLER = Object.keys(EF_SURE)) ---- */
let EFEKT = [];
try {
  const sesKod = fs.readFileSync(path.join(KOK, 'src', 'ses.js'), 'utf8');
  const m = /var\s+EF_SURE\s*=\s*\{([\s\S]*?)\};/.exec(sesKod);
  if (m) { const re = /([a-z][a-z0-9_]*)\s*:/g; let k; while ((k = re.exec(m[1]))) EFEKT.push(k[1]); }
} catch (e) { /* aşağıda bildirilir */ }
if (!EFEKT.length) sorun.push('src/ses.js içinde EF_SURE (SES.EFEKTLER) tablosu okunamadı');

/* ---- vaka cümleleri ---- */
const kullanilan = new Set();
function anahtar(k, yer) {
  if (typeof k !== 'string' || !k) { sorun.push(yer + ': boş anahtar'); return; }
  if (k.charAt(0) === '#') { if (EFEKT.length && EFEKT.indexOf(k.slice(1)) < 0) sorun.push(yer + ': bilinmeyen efekt ' + k); return; }
  kullanilan.add(k);
  if (!(k in M)) sorun.push(yer + ': metinler.json / metin/*.json içinde yok: ' + k);
}
function ipuclari(liste, yer) {
  (liste || []).forEach(function (ip, i) {
    if (!ip) return;
    (ip.ses || []).forEach(function (k) { anahtar(k, yer + ' ipucu ' + (i + 1)); });
    anahtar(ip.ele, yer + ' ipucu ' + (i + 1) + ' ele');
  });
}
const vakaCumlesi = new Set();
V.liste.forEach(function (v) {
  const yer = 'vaka ' + v.no;
  const once = new Set(kullanilan);
  anahtar(v.olay, yer + ' olay'); anahtar(v.son, yer + ' son');
  ipuclari(v.ipuclari, yer);
  if (v.bolum2) { anahtar(v.bolum2.gecis, yer + ' gecis'); ipuclari(v.bolum2.ipuclari, yer + ' bölüm 2'); }
  kullanilan.forEach(k => { if (!once.has(k)) vakaCumlesi.add(k); });
});
V.ALANLAR.forEach(function (a) {
  if (a.giris) anahtar(a.giris, 'mahalle ' + a.no + ' giris');
  if (a.bitti) anahtar(a.bitti, 'mahalle ' + a.no + ' bitti');
});

/* ---- kodun söylettiği cümleler (src/*.js; vaka verisi dosyaları hariç) ---- */
const kodAnahtar = new Set(), kodOnek = new Set();
const srcKlasor = path.join(KOK, 'src');
fs.readdirSync(srcKlasor).filter(f => /\.js$/.test(f) && !/^vakalar\d*\.js$/.test(f)).forEach(function (f) {
  const kod = fs.readFileSync(path.join(srcKlasor, f), 'utf8');
  let m;
  const desen = [
    /\bsoyle\(\s*'([a-z][a-z0-9_]*)'\s*[,)]/g,                 // soyle('x') / SES.soyle('x', …)
    /\btalimatSoyle\([^)]*?'([a-z][a-z0-9_]*)'\s*\)/g,          // talimatSoyle(true, 'x')
    /\bsoz\s*:\s*'([a-z][a-z0-9_]*)'/g,                        // masa oyunu soz:'x'
    /\bsoyle\([^;\n]*?\|\|\s*'([a-z][a-z0-9_]*)'\s*\)/g          // SES.soyle(a.bitti || 'x')
  ];
  desen.forEach(function (re) { while ((m = re.exec(kod))) kodAnahtar.add(m[1]); });
  /* soz: function(o){ … ? 'a' : 'b'; } ve OYUN'un talimat() seçimi: gövdedeki bütün dizgi sabitleri */
  const govde = [/\bsoz\s*:\s*function[^{]*\{([\s\S]*?)\}\s*[,}]/g, /function\s+talimat\s*\(\s*\)\s*\{([\s\S]*?)\n  \}/g];
  govde.forEach(function (re) {
    while ((m = re.exec(kod))) { const r2 = /'([a-z][a-z0-9]*_[a-z0-9_]*)'/g; let k; while ((k = r2.exec(m[1]))) kodAnahtar.add(k[1]); }
  });
  /* ampul basamağındaki açık anahtarlar: var anahtar = … ? 'x' : … */
  const r3 = /\banahtar\s*=[^;\n]*/g;
  while ((m = r3.exec(kod))) { const r4 = /'([a-z][a-z0-9]*_[a-z0-9_]*)'/g; let k; while ((k = r4.exec(m[0]))) kodAnahtar.add(k[1]); }
  const r5 = /\bsoyle\(\s*'([a-z][a-z0-9]*_)'\s*\+/g;           // soyle('bos_' + n)
  while ((m = r5.exec(kod))) kodOnek.add(m[1]);
});
kodAnahtar.forEach(function (k) {
  kullanilan.add(k);
  if (!(k in M)) sorun.push('kod (src/*.js) bu cümleyi söyletiyor ama tanımlı değil: ' + k);
});
kodOnek.forEach(function (on) {
  const uyelar = Object.keys(M).filter(k => k.indexOf(on) === 0 && /^\d+$/.test(k.slice(on.length)));
  if (!(on + '1' in M)) sorun.push('kod "' + on + '" + n cümlelerini söyletiyor ama ' + on + '1 tanımlı değil');
  uyelar.forEach(k => kullanilan.add(k));
});

/* ---- uyarılar: pati izi ipucunda perde ayaklı / toynaklı şüpheli sırada kalıyor ---- */
const PERDE = ['ordek', 'marti', 'kurbaga'], TOYNAK = ['kuzu', 'inek'];
function patiBak(b, yer) {
  (b.ipuclari || []).forEach(function (ip, i) {
    if (!ip || ip.bulus !== 'iz') return;
    const pati = ip.ozellik === 'boy' || (ip.ozellik === 'cizme' && ip.deger === 'var' && ip.degil);
    if (!pati) return;
    const kalan = V.hatOnce(b.supheliler, b.ipuclari, i)
      .filter(x => V.uyar(x, ip) && (PERDE.indexOf(x.tur) >= 0 || TOYNAK.indexOf(x.tur) >= 0));
    if (kalan.length) uyari.push(yer + ' ipucu ' + (i + 1) + ': iz pati izi ama ' +
      kalan.map(x => x.id + ' (' + x.tur + ')').join(', ') + ' sırada kalıyor (perde ayak / toynak bu izi bırakamaz)');
  });
}
V.liste.forEach(function (v) {
  patiBak(v, 'vaka ' + v.no);
  if (v.bolum2) patiBak(V.bolum(v, 2), 'vaka ' + v.no + ' bölüm 2');
});
vakaCumlesi.forEach(function (k) {
  if (!(k in M) || /^(alan\d_|final_)/.test(k)) return;
  const n = String(M[k]).split(/\s+/).filter(Boolean).length;
  if (n > 12 && !/^v([1-9]|10)_/.test(k)) uyari.push(k + ': ' + n + ' kelime (en çok 12)');
});

/* ---- kayıtlar ---- */
let sure = {}, kayit = {};
try {
  const kod = fs.readFileSync(path.join(KOK, 'sesler', 'sureler.js'), 'utf8');
  const w = {}; new Function('window', kod)(w); sure = w.SES_SURE || {};
} catch (e) { sorun.push('sesler/sureler.js okunamadı: ' + e.message); }
try { kayit = JSON.parse(fs.readFileSync(path.join(KOK, 'sesler', '.metinler.json'), 'utf8')); }
catch (e) { if (!KAYITSIZ) sorun.push('sesler/.metinler.json okunamadı: ' + e.message); }

let kayitsiz = 0;
Object.keys(M).forEach(function (k) {
  if (/(^|\s)(Aa|Oo|Ee|Ii)[!.,? ]/.test(M[k])) sorun.push(k + ': kısaltmaya benzeyen ünlem var');
  if (KAYITSIZ && kayit[k] !== M[k]) { kayitsiz++; return; }
  const f = path.join(KOK, 'sesler', k + '.mp3');
  if (!fs.existsSync(f)) sorun.push('kayıt yok: sesler/' + k + '.mp3');
  else if (fs.statSync(f).size < 3000) sorun.push('kayıt çok kısa: sesler/' + k + '.mp3');
  if (!(sure[k] > 0.3)) sorun.push('süre yok/çok kısa: ' + k);
  if (kayit[k] !== M[k]) sorun.push('kayıt eski ya da kaydedilmemiş (gen_voice.py çalışmalı): ' + k);
});

const kullanilmayan = Object.keys(M).filter(k => !kullanilan.has(k));
const ozet = V.liste.length + ' vaka (' + V.liste.filter(v => v.bolum2).length + ' iki bölümlü), ' + kullanilan.size +
  ' kullanılan cümle (' + kodAnahtar.size + ' sabit + ' + kodOnek.size + ' önek kodda), ' + Object.keys(M).length + ' cümle, ' +
  EFEKT.length + ' efekt' + (KAYITSIZ ? ' (' + kayitsiz + ' cümle henüz kaydedilmemiş, atlandı)' : '') + '; yüklenen: ' + yuklenen.join(', ');
if (!SESSIZ_UYARI) {
  if (uyari.length) console.log('UYARI (' + uyari.length + '; çıkış kodunu bozmaz):\n  ' + uyari.join('\n  '));
  if (kullanilmayan.length) console.log('Bilgi: hiçbir yerde kullanılmayan cümleler (' + kullanilmayan.length + '): ' + kullanilmayan.join(', '));
}
if (sorun.length) {
  console.log('SORUN (' + sorun.length + '):\n  ' + sorun.join('\n  '));
  console.log(ozet);
  process.exit(1);
}
console.log('Tamam: ' + ozet + '; sorun yok.');
