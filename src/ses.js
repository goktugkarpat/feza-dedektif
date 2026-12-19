/* SES — Dedektif Feza'nın sesleri (SPEC.md › SES).
   Anlatıcı: sesler/<anahtar>.mp3 (HTMLAudioElement; file:// ile de çalışır), süreleri sesler/sureler.js (window.SES_SURE).
   Efektler ve müzik: Web Audio ile kodda üretilir (dosya yok); hepsi yumuşak, ürkütmeyen sesler.
     SES.ac()                         ilk dokunuşta: ses motorunu ve anlatıcı öğesini açar (iOS kilidi)
     SES.soyle(anahtar | [..], fn)    sıraya koyar; '#ad' öğeleri efekttir; fn her durumda TAM BİR KEZ çağrılır
     SES.sus()                        konuşmayı keser, sırayı boşaltır (bekleyen fn'ler yine bir kez çağrılır)
     SES.konusuyor                    true/false
     SES.efekt(ad)                    dokun, bul, kart, pop, hayir, gec, kutlama, kokla, kaz, ayak,
                                      miyav, vak, vrak, cik, homur, hop, hisir, tiss,
                                      gak, tok, huhu, cit, mee, moo (yeni hayvanlar),
                                      tak, klik, kilit, netle, fenerac, geri, silgi, vapur, dalga, can
     SES.muzik('pano'|'vaka1'..'vaka5'|null)  sakin döngü müzik; 'vaka' = 'vaka1'; bilinmeyen ad → 'vaka1';
                                      anlatıcı konuşurken kısılır
     SES.sure(anahtar)                saniye ('#ad' → efektin süresi)
   ?sessiz: AudioContext ve <audio> HİÇ açılmaz; soyle'nin fn'i min(sure, 0.4)/hiz sn sonra çağrılır. */
(function (g) {
  'use strict';
  var DF = g.DF || {};
  var ara = (g.location && g.location.search) || '';
  var bay = DF.bayrak || {};
  var SESSIZ = !!bay.sessiz || /[?&]sessiz(=|&|$)/.test(ara);
  function hiz() {
    var h = (g.DF && g.DF.bayrak && +g.DF.bayrak.hiz) || +((/[?&]hiz=([\d.]+)/.exec(ara) || [])[1]) || 1;
    return h > 0 ? h : 1;
  }
  function hata(k, e) { try { if (g.DF && g.DF.hata) g.DF.hata('ses ' + k, e); else if (g.console) console.warn('ses ' + k, e); } catch (x) {} }

  var SES = g.SES = {};
  SES.sessiz = SESSIZ;
  SES.konusuyor = false;

  /* Efektlerin yaklaşık süresi (sıra içinde '#ad' kadar beklenir) */
  var EF_SURE = { dokun: 0.15, bul: 0.9, kart: 0.45, pop: 0.18, hayir: 0.6, gec: 0.7, kutlama: 1.8, kokla: 0.75, kaz: 0.8, ayak: 0.45,
    miyav: 0.95, vak: 0.55, vrak: 0.6, cik: 0.45, homur: 0.85, hop: 0.6, hisir: 0.7, tiss: 0.6,
    gak: 0.7, tok: 0.35, huhu: 0.95, cit: 0.45, mee: 0.75, moo: 1.1,
    tak: 0.2, klik: 0.15, kilit: 1.0, netle: 0.6, fenerac: 0.3, geri: 1.0, silgi: 0.65, vapur: 1.5, dalga: 1.6, can: 1.1 };
  SES.EFEKTLER = Object.keys(EF_SURE);

  SES.sure = function (a) {
    a = String(a || '');
    if (a.charAt(0) === '#') return EF_SURE[a.slice(1)] || 0.3;
    var t = g.SES_SURE || {};
    return (typeof t[a] === 'number') ? t[a] : 2;
  };

  function liste(x) { return Array.isArray(x) ? x.slice() : (x == null || x === '' ? [] : [x]); }
  function guvenli(fn) {   // en çok bir kez çağrılan sarmalayıcı
    var oldu = false;
    return function () {
      if (oldu) return; oldu = true;
      if (typeof fn === 'function') { try { fn(); } catch (e) { hata('bitince', e); } }
    };
  }

  /* ================= SESSİZ MOD ================= */
  if (SESSIZ) {
    var bekleyenler = [];   // {fn, id}
    SES.ac = function () {};
    SES.efekt = function () { return false; };
    SES.muzik = function () {};
    SES.soyle = function (x, bitince) {
      var parca = liste(x), top = 0;
      parca.forEach(function (a) { top += SES.sure(a); });
      var is = { fn: guvenli(bitince) };
      bekleyenler.push(is);
      SES.konusuyor = true;
      is.id = setTimeout(function () {
        var i = bekleyenler.indexOf(is); if (i >= 0) bekleyenler.splice(i, 1);
        if (!bekleyenler.length) SES.konusuyor = false;
        is.fn();
      }, Math.min(top, 0.4) / hiz() * 1000);
      return true;
    };
    SES.sus = function () {
      var b = bekleyenler; bekleyenler = []; SES.konusuyor = false;
      b.forEach(function (is) { clearTimeout(is.id); is.fn(); });
    };
    return;
  }

  /* ================= WEB AUDIO: zincir ================= */
  var A = null, EF = null, MZ = null, ANA = null;   // A: etkin bağlam; EF: efekt girişi; MZ: müzik girişi
  var gercek = null;                               // gerçek (hoparlör) zinciri {c, ef, mz, ana, muzikSes}
  var MUZIK_DUZEY = 0.17;
  function zincir(c) {
    var ana = c.createGain(); ana.gain.value = 0.85;
    var komp = c.createDynamicsCompressor();
    komp.threshold.value = -16; komp.knee.value = 10; komp.ratio.value = 4; komp.attack.value = 0.004; komp.release.value = 0.2;
    var yumus = c.createBiquadFilter(); yumus.type = 'lowpass'; yumus.frequency.value = 7500; yumus.Q.value = 0.5;
    var ef = c.createGain(); ef.gain.value = 0.9;
    var mz = c.createGain(); mz.gain.value = 1;
    var muzikSes = c.createGain(); muzikSes.gain.value = MUZIK_DUZEY;
    ef.connect(yumus); mz.connect(muzikSes); muzikSes.connect(yumus);
    yumus.connect(komp); komp.connect(ana); ana.connect(c.destination);
    return { c: c, ef: ef, mz: mz, ana: ana, muzikSes: muzikSes };
  }
  var GURULTU = new WeakMap ? new WeakMap() : null;
  function gurultu(c) {
    var b = GURULTU && GURULTU.get(c);
    if (b) return b;
    var n = c.sampleRate | 0; b = c.createBuffer(1, n, c.sampleRate);
    var d = b.getChannelData(0), s = 12345;
    for (var i = 0; i < n; i++) { s = (s * 1103515245 + 12345) & 0x7fffffff; d[i] = s / 0x3fffffff - 1; }
    if (GURULTU) GURULTU.set(c, b);
    return b;
  }
  function kur() {
    if (gercek) return gercek;
    var AC = g.AudioContext || g.webkitAudioContext;
    if (!AC) return null;
    try { gercek = zincir(new AC()); } catch (e) { hata('kur', e); gercek = null; }
    return gercek;
  }
  function etkin(z) { A = z.c; EF = z.ef; MZ = z.mz; ANA = z.ana; }

  /* ---- yapı taşları (A / EF üzerinde) ---- */
  function kazanc(v, hedef) { var k = A.createGain(); k.gain.value = v == null ? 1 : v; k.connect(hedef || EF); return k; }
  function zarf(k, t, atak, tepe, sonum, tut) {   // yumuşak atak, üstel sönüm
    var p = k.gain; p.setValueAtTime(0.0001, t);
    p.linearRampToValueAtTime(tepe, t + atak);
    if (tut) p.setValueAtTime(tepe, t + atak + tut);
    p.setTargetAtTime(0.0001, t + atak + (tut || 0), sonum / 4);
  }
  function osc(tip, f, t, sure, hedef) {
    var o = A.createOscillator(); o.type = tip; o.frequency.setValueAtTime(f, t);
    o.connect(hedef); o.start(t); o.stop(t + sure + 0.05); return o;
  }
  function filtre(tip, f, q, hedef) { var b = A.createBiquadFilter(); b.type = tip; b.frequency.value = f; b.Q.value = q || 0.7; b.connect(hedef); return b; }
  function hisirti(t, sure, hedef, oran) {
    var s = A.createBufferSource(); s.buffer = gurultu(A); s.loop = true;
    if (oran) s.playbackRate.value = oran;
    s.connect(hedef); s.start(t, (t * 7.31) % 0.8); s.stop(t + sure + 0.05); return s;
  }
  function mtof(m) { return 440 * Math.pow(2, (m - 69) / 12); }
  // marimba benzeri tahta tını: temel + 4. kısmi (kısa)
  function marimba(t, f, v, sure, hedef) {
    sure = sure || 0.45;
    var k = kazanc(0, hedef); zarf(k, t, 0.004, v, sure);
    osc('sine', f, t, sure * 1.6, k);
    var k2 = kazanc(0, hedef); zarf(k2, t, 0.002, v * 0.28, sure * 0.18);
    osc('sine', f * 3.93, t, sure * 0.4, k2);
    var k3 = kazanc(0, hedef); zarf(k3, t, 0.001, v * 0.12, 0.02);
    hisirti(t, 0.03, filtre('bandpass', f * 2.5, 1.5, k3));
  }
  function zilcik(t, f, v, sure) {   // küçük çan
    var k = kazanc(0); zarf(k, t, 0.003, v, sure);
    osc('sine', f, t, sure * 1.5, k);
    var k2 = kazanc(0); zarf(k2, t, 0.002, v * 0.3, sure * 0.5);
    osc('sine', f * 2.76, t, sure, k2);
  }

  /* ================= EFEKTLER ================= */
  var FX = {};
  FX.dokun = function (t) {   // yumuşak tahta "tık"
    var k = kazanc(0); zarf(k, t, 0.003, 0.32, 0.09);
    var o = osc('sine', 620, t, 0.15, k); o.frequency.exponentialRampToValueAtTime(470, t + 0.08);
    var k2 = kazanc(0); zarf(k2, t, 0.002, 0.08, 0.03);
    osc('sine', 1700, t, 0.05, k2);
  };
  FX.bul = function (t) {   // ipucu bulundu: yükselen üç çan + pırıltı
    [[0, 84], [0.11, 88], [0.22, 91], [0.36, 96]].forEach(function (n, i) {
      zilcik(t + n[0], mtof(n[1]), i === 3 ? 0.13 : 0.18, i === 3 ? 0.7 : 0.45);
    });
    var k = kazanc(0); zarf(k, t + 0.2, 0.12, 0.035, 0.5);
    hisirti(t + 0.2, 0.7, filtre('highpass', 6000, 0.7, k));
  };
  FX.kart = function (t) {   // kâğıt kart "fışş" + deftere oturma tık'ı
    var k = kazanc(0); zarf(k, t, 0.06, 0.16, 0.22);
    var b = filtre('bandpass', 900, 1.2, k);
    b.frequency.setValueAtTime(900, t); b.frequency.exponentialRampToValueAtTime(3200, t + 0.25);
    hisirti(t, 0.32, b);
    marimba(t + 0.28, mtof(79), 0.16, 0.2);
  };
  FX.pop = function (t) {   // "blup"
    var k = kazanc(0); zarf(k, t, 0.004, 0.32, 0.1);
    var o = osc('sine', 330, t, 0.16, k); o.frequency.exponentialRampToValueAtTime(760, t + 0.07);
  };
  FX.hayir = function (t) {   // nazik "ıh-ıh": iki yumuşak, inen nota (zil değil)
    [[0, 64, 0.2], [0.22, 60, 0.32]].forEach(function (n) {
      var f = mtof(n[1]), k = kazanc(0); zarf(k, t + n[0], 0.03, 0.2, n[2], 0.06);
      var lp = filtre('lowpass', 1100, 0.6, k);
      var o = osc('triangle', f, t + n[0], n[2] + 0.2, lp);
      o.frequency.setValueAtTime(f * 1.02, t + n[0]); o.frequency.exponentialRampToValueAtTime(f * 0.97, t + n[0] + n[2]);
    });
  };
  FX.gec = function (t) {   // şüpheli evine gidiyor: hafif "vuuş" + neşeli iki nota (güle güle)
    var k = kazanc(0); zarf(k, t, 0.08, 0.09, 0.3);
    var b = filtre('bandpass', 2400, 1.0, k);
    b.frequency.setValueAtTime(2400, t); b.frequency.exponentialRampToValueAtTime(700, t + 0.4);
    hisirti(t, 0.45, b);
    marimba(t + 0.05, mtof(79), 0.2, 0.3);
    marimba(t + 0.22, mtof(72), 0.2, 0.4);
  };
  FX.kutlama = function (t) {   // küçük marimba arpeji + çan pırıltısı + yumuşak akor
    [72, 76, 79, 84, 88].forEach(function (m, i) { marimba(t + i * 0.09, mtof(m), 0.2, 0.5); });
    [[0.5, 96], [0.62, 100], [0.74, 103], [0.9, 108]].forEach(function (n) { zilcik(t + n[0], mtof(n[1]), 0.06, 0.5); });
    [60, 64, 67, 72].forEach(function (m) {
      var k = kazanc(0); zarf(k, t + 0.45, 0.15, 0.06, 1.1, 0.25);
      osc('triangle', mtof(m), t + 0.45, 1.6, filtre('lowpass', 1400, 0.5, k));
    });
  };
  FX.kokla = function (t) {   // Bilbo kokluyor: üç kısa "fıs" (burun)
    for (var i = 0; i < 3; i++) {
      var s = t + i * 0.2, k = kazanc(0); zarf(k, s, 0.02, 0.2, 0.08);
      var b = filtre('bandpass', 1500 + i * 250, 2.2, k);
      b.frequency.setValueAtTime(1300 + i * 250, s); b.frequency.linearRampToValueAtTime(2300 + i * 250, s + 0.1);
      hisirti(s, 0.14, b);
    }
  };
  FX.kaz = function (t) {   // kazma: toprakta yumuşak "şık şık"
    for (var i = 0; i < 4; i++) {
      var s = t + i * 0.17, k = kazanc(0); zarf(k, s, 0.008, 0.22, 0.09);
      hisirti(s, 0.12, filtre('lowpass', 1100 + (i % 2) * 300, 0.8, k));
      var k2 = kazanc(0); zarf(k2, s, 0.004, 0.12, 0.06);
      var o = osc('sine', 190 - i * 8, s, 0.1, k2); o.frequency.exponentialRampToValueAtTime(120, s + 0.08);
    }
  };
  FX.ayak = function (t) {   // iki yumuşak adım
    for (var i = 0; i < 2; i++) {
      var s = t + i * 0.22, k = kazanc(0); zarf(k, s, 0.005, 0.3, 0.08);
      var o = osc('sine', 150 + i * 15, s, 0.12, k); o.frequency.exponentialRampToValueAtTime(90, s + 0.08);
      var k2 = kazanc(0); zarf(k2, s, 0.003, 0.1, 0.05);
      hisirti(s, 0.06, filtre('lowpass', 500, 0.7, k2));
    }
  };

  /* ---- hayvan sesleri ---- */
  // Kedi "miyav": testere dalga + hareket eden iki formant (m → i → a → v), perde yükselip iner, hafif titreşim.
  FX.miyav = function (t) {
    var d = 0.82, out = kazanc(0);
    var p = out.gain; p.setValueAtTime(0.0001, t);
    p.linearRampToValueAtTime(0.16, t + 0.07); p.linearRampToValueAtTime(0.42, t + 0.22);
    p.setValueAtTime(0.42, t + 0.5); p.linearRampToValueAtTime(0.2, t + 0.7); p.linearRampToValueAtTime(0.0001, t + d);
    var lp = filtre('lowpass', 900, 0.8, out);   // dudaklar: m (kapalı) → açık → v (kapanır)
    lp.frequency.setValueAtTime(700, t); lp.frequency.linearRampToValueAtTime(4200, t + 0.2);
    lp.frequency.setValueAtTime(4200, t + 0.5); lp.frequency.linearRampToValueAtTime(1000, t + d);
    var f1 = filtre('bandpass', 450, 5, lp), f2 = filtre('bandpass', 2300, 7, lp), f3 = kazanc(0.25, lp);
    f1.frequency.setValueAtTime(420, t); f1.frequency.linearRampToValueAtTime(500, t + 0.18); f1.frequency.linearRampToValueAtTime(950, t + 0.42);
    f1.frequency.setValueAtTime(950, t + 0.55); f1.frequency.linearRampToValueAtTime(550, t + d);
    f2.frequency.setValueAtTime(1900, t); f2.frequency.linearRampToValueAtTime(2600, t + 0.18); f2.frequency.linearRampToValueAtTime(1500, t + 0.45);
    f2.frequency.linearRampToValueAtTime(1100, t + d);
    var o = A.createOscillator(); o.type = 'sawtooth';
    o.frequency.setValueAtTime(480, t); o.frequency.linearRampToValueAtTime(700, t + 0.28);
    o.frequency.linearRampToValueAtTime(760, t + 0.4); o.frequency.exponentialRampToValueAtTime(430, t + d);
    var vib = A.createOscillator(), vg = A.createGain(); vib.frequency.value = 6.5; vg.gain.value = 9;
    vib.connect(vg); vg.connect(o.frequency); vib.start(t); vib.stop(t + d + 0.05);
    var kf1 = A.createGain(); kf1.gain.value = 1.4; kf1.connect(f1);
    var kf2 = A.createGain(); kf2.gain.value = 1.0; kf2.connect(f2);
    o.connect(kf1); o.connect(kf2); o.connect(f3);
    o.start(t); o.stop(t + d + 0.05);
  };
  // Ördek "vak vak": iki kısa, genizden gelen (bant geçiren) testere sesi
  FX.vak = function (t) {
    [0, 0.25].forEach(function (s0) {
      var s = t + s0, d = 0.16, k = kazanc(0); zarf(k, s, 0.012, 0.34, d, 0.06);
      var b1 = filtre('bandpass', 1100, 4, k), b2 = filtre('bandpass', 2400, 5, kazanc(0.5, k));
      var o = A.createOscillator(); o.type = 'sawtooth';
      o.frequency.setValueAtTime(300, s); o.frequency.exponentialRampToValueAtTime(230, s + d);
      o.connect(b1); o.connect(b2); o.start(s); o.stop(s + d + 0.15);
    });
  };
  // Kurbağa "vraak": alçak, tırtıklı (genlik titreşimli) gırtlak sesi
  FX.vrak = function (t) {
    var d = 0.42, k = kazanc(0); zarf(k, t, 0.02, 0.5, 0.15, d - 0.15);
    var am = A.createGain(); am.gain.value = 0.5; am.connect(filtre('bandpass', 650, 2.2, k));
    var lfo = A.createOscillator(), lg = A.createGain(); lfo.type = 'square'; lfo.frequency.value = 26; lg.gain.value = 0.5;
    lfo.connect(lg); lg.connect(am.gain); lfo.start(t); lfo.stop(t + d + 0.1);
    var o = A.createOscillator(); o.type = 'sawtooth';
    o.frequency.setValueAtTime(105, t); o.frequency.linearRampToValueAtTime(125, t + d * 0.4); o.frequency.linearRampToValueAtTime(95, t + d);
    o.connect(am); o.start(t); o.stop(t + d + 0.1);
  };
  // Fare "cik cik": üç minik, tiz cıvıltı
  FX.cik = function (t) {
    [0, 0.12, 0.24].forEach(function (s0, i) {
      var s = t + s0, k = kazanc(0); zarf(k, s, 0.006, 0.18, 0.05, 0.02);
      var o = osc('sine', 2600 + i * 120, s, 0.08, k); o.frequency.linearRampToValueAtTime(3300 + i * 120, s + 0.05);
    });
  };
  // Ayı "hı-hım": alçak, sıcak, dostça iki mırıltı (ürkütücü değil)
  FX.homur = function (t) {
    [[0, 118, 0.32], [0.38, 140, 0.36]].forEach(function (n) {
      var s = t + n[0], k = kazanc(0); zarf(k, s, 0.05, 0.42, 0.18, n[2] - 0.12);
      var lp = filtre('lowpass', 520, 0.9, k);
      var o = A.createOscillator(); o.type = 'sawtooth';
      o.frequency.setValueAtTime(n[1], s); o.frequency.linearRampToValueAtTime(n[1] * (n[0] ? 1.12 : 0.92), s + n[2]);
      o.connect(lp); o.start(s); o.stop(s + n[2] + 0.2);
      var k2 = kazanc(0); zarf(k2, s, 0.05, 0.2, 0.18, n[2] - 0.12);
      osc('sine', n[1], s, n[2] + 0.2, k2);
    });
  };
  // Tavşan "hop hop": iki küçük yaylı zıplama
  FX.hop = function (t) {
    [0, 0.26].forEach(function (s0, i) {
      var s = t + s0, k = kazanc(0); zarf(k, s, 0.004, 0.3, 0.14);
      var o = osc('sine', 300 + i * 60, s, 0.2, k); o.frequency.exponentialRampToValueAtTime(820 + i * 80, s + 0.09);
      var k2 = kazanc(0); zarf(k2, s, 0.002, 0.1, 0.03);
      hisirti(s, 0.04, filtre('lowpass', 600, 0.7, k2));
    });
  };
  // Kirpi "hışır": yaprak hışırtısı + sonda minik burun "fıs"
  FX.hisir = function (t) {
    for (var i = 0; i < 6; i++) {
      var s = t + i * 0.07 + (i % 2) * 0.015, k = kazanc(0); zarf(k, s, 0.01, 0.12 + (i % 3) * 0.03, 0.06);
      hisirti(s, 0.09, filtre('bandpass', 3500 + (i % 3) * 900, 1.2, k));
    }
    var k2 = kazanc(0); zarf(k2, t + 0.5, 0.01, 0.12, 0.05);
    var o = osc('sine', 1700, t + 0.5, 0.08, k2); o.frequency.linearRampToValueAtTime(2100, t + 0.56);
  };
  // Tilki "ti-ss": kısa, neşeli bir havlama ("ti") ve yumuşak bir nefes ("ss")
  FX.tiss = function (t) {
    var k = kazanc(0); zarf(k, t, 0.01, 0.3, 0.1, 0.05);
    var b = filtre('bandpass', 1400, 1.5, k);
    var o = A.createOscillator(); o.type = 'sawtooth';
    o.frequency.setValueAtTime(650, t); o.frequency.linearRampToValueAtTime(1050, t + 0.06); o.frequency.exponentialRampToValueAtTime(700, t + 0.16);
    o.connect(b); o.start(t); o.stop(t + 0.3);
    var k2 = kazanc(0); zarf(k2, t + 0.18, 0.05, 0.09, 0.2, 0.08);
    hisirti(t + 0.18, 0.4, filtre('highpass', 4500, 0.7, filtre('lowpass', 9000, 0.7, k2)));
  };
  // Martı "gak gak": iki tiz, yukarı kayıp inen çağrı (genizden, testere + iki formant); uzaktan, yumuşak
  FX.gak = function (t) {
    [[0, 0.26, 1], [0.34, 0.32, 0.9]].forEach(function (n) {
      var s = t + n[0], d = n[1], k = kazanc(0);
      var p = k.gain; p.setValueAtTime(0.0001, s); p.linearRampToValueAtTime(0.3 * n[2], s + 0.03);
      p.setValueAtTime(0.3 * n[2], s + d * 0.55); p.linearRampToValueAtTime(0.0001, s + d);
      var lp = filtre('lowpass', 3800, 0.6, k);
      var b1 = filtre('bandpass', 1500, 3, lp), b2 = filtre('bandpass', 2900, 4, kazanc(0.45, lp));
      var o = A.createOscillator(); o.type = 'sawtooth';
      o.frequency.setValueAtTime(820, s); o.frequency.linearRampToValueAtTime(1180, s + d * 0.3);
      o.frequency.exponentialRampToValueAtTime(760, s + d);
      o.connect(b1); o.connect(b2); o.start(s); o.stop(s + d + 0.05);
    });
  };
  // Kaplumbağa "tok tok": kabuğa iki yumuşak, kof vuruş
  FX.tok = function (t) {
    [0, 0.2].forEach(function (s0, i) {
      var s = t + s0, k = kazanc(0); zarf(k, s, 0.003, 0.36, 0.08);
      var o = osc('sine', 330 - i * 25, s, 0.12, k); o.frequency.exponentialRampToValueAtTime(230 - i * 20, s + 0.07);
      var k2 = kazanc(0); zarf(k2, s, 0.002, 0.14, 0.04);
      osc('sine', 880 - i * 60, s, 0.06, k2);
      var k3 = kazanc(0); zarf(k3, s, 0.001, 0.12, 0.025);
      hisirti(s, 0.04, filtre('bandpass', 1300, 1.4, k3));
    });
  };
  // Baykuş "hu-huu": iki yumuşak, alçak, nefesli öttürme (kısa + uzun)
  FX.huhu = function (t) {
    [[0, 0.24, 0.26], [0.42, 0.5, 0.29]].forEach(function (n) {
      var s = t + n[0], d = n[1], k = kazanc(0);
      var p = k.gain; p.setValueAtTime(0.0001, s); p.linearRampToValueAtTime(n[2], s + 0.06);
      p.setValueAtTime(n[2], s + d - 0.12); p.linearRampToValueAtTime(0.0001, s + d);
      var o = A.createOscillator(); o.type = 'sine';
      o.frequency.setValueAtTime(360, s); o.frequency.linearRampToValueAtTime(400, s + 0.07);
      o.frequency.linearRampToValueAtTime(370, s + d);
      o.connect(k); o.start(s); o.stop(s + d + 0.05);
      var k2 = kazanc(0); var p2 = k2.gain; p2.setValueAtTime(0.0001, s); p2.linearRampToValueAtTime(n[2] * 0.15, s + 0.05);
      p2.linearRampToValueAtTime(0.0001, s + d);
      osc('sine', 760, s, d, k2);
      var k3 = kazanc(0); zarf(k3, s, 0.04, 0.05, 0.12, d - 0.2);
      hisirti(s, d, filtre('bandpass', 700, 1.2, k3));
    });
  };
  // Sincap "çıt-çıt-çıt": hızlı, minik, tıkırtılı cırıltı (cik'ten farklı: perdesiz, sık)
  FX.cit = function (t) {
    for (var i = 0; i < 8; i++) {
      var s = t + i * 0.045 + (i > 3 ? 0.06 : 0), k = kazanc(0); zarf(k, s, 0.002, 0.2, 0.02);
      hisirti(s, 0.03, filtre('bandpass', 3800 + (i % 3) * 500, 3, k));
      var k2 = kazanc(0); zarf(k2, s, 0.002, 0.08, 0.02);
      osc('triangle', 2100 + (i % 2) * 300, s, 0.03, k2);
    }
  };
  // Kuzu "meee": titreyen (vibrato + genlik dalgalı) ince meleme, "e" formantı
  FX.mee = function (t) {
    var d = 0.72, out = kazanc(0);
    var p = out.gain; p.setValueAtTime(0.0001, t); p.linearRampToValueAtTime(0.4, t + 0.08);
    p.setValueAtTime(0.4, t + 0.45); p.linearRampToValueAtTime(0.0001, t + d);
    var am = A.createGain(); am.gain.value = 0.75; am.connect(out);
    var tr = A.createOscillator(), tg = A.createGain(); tr.frequency.value = 9; tg.gain.value = 0.25;
    tr.connect(tg); tg.connect(am.gain); tr.start(t); tr.stop(t + d + 0.05);
    var lp = filtre('lowpass', 900, 0.7, am);
    lp.frequency.setValueAtTime(800, t); lp.frequency.linearRampToValueAtTime(3600, t + 0.12); lp.frequency.linearRampToValueAtTime(2200, t + d);
    var f1 = filtre('bandpass', 560, 4, lp), f2 = filtre('bandpass', 2000, 6, lp);
    var o = A.createOscillator(); o.type = 'sawtooth';
    o.frequency.setValueAtTime(400, t); o.frequency.linearRampToValueAtTime(470, t + 0.12); o.frequency.linearRampToValueAtTime(420, t + d);
    var vib = A.createOscillator(), vg = A.createGain(); vib.frequency.value = 9; vg.gain.value = 18;
    vib.connect(vg); vg.connect(o.frequency); vib.start(t); vib.stop(t + d + 0.05);
    var k1 = A.createGain(); k1.gain.value = 1.3; k1.connect(f1);
    var k2 = A.createGain(); k2.gain.value = 0.9; k2.connect(f2);
    o.connect(k1); o.connect(k2); o.connect(kazanc(0.12, lp));
    o.start(t); o.stop(t + d + 0.05);
  };
  // İnek "möö": alçak, sıcak, uzun; dudaklar kapalıdan açığa, sonra yine kapanır
  FX.moo = function (t) {
    var d = 1.05, out = kazanc(0);
    var p = out.gain; p.setValueAtTime(0.0001, t); p.linearRampToValueAtTime(0.4, t + 0.18);
    p.setValueAtTime(0.4, t + 0.7); p.linearRampToValueAtTime(0.0001, t + d);
    var lp = filtre('lowpass', 300, 0.8, out);
    lp.frequency.setValueAtTime(260, t); lp.frequency.linearRampToValueAtTime(900, t + 0.35);
    lp.frequency.setValueAtTime(900, t + 0.6); lp.frequency.linearRampToValueAtTime(320, t + d);
    var o = A.createOscillator(); o.type = 'sawtooth';
    o.frequency.setValueAtTime(105, t); o.frequency.linearRampToValueAtTime(128, t + 0.3);
    o.frequency.setValueAtTime(128, t + 0.55); o.frequency.linearRampToValueAtTime(98, t + d);
    o.connect(lp); o.start(t); o.stop(t + d + 0.05);
    var k2 = kazanc(0); var p2 = k2.gain; p2.setValueAtTime(0.0001, t); p2.linearRampToValueAtTime(0.17, t + 0.18);
    p2.setValueAtTime(0.17, t + 0.7); p2.linearRampToValueAtTime(0.0001, t + d);
    var o2 = osc('sine', 105, t, d, k2); o2.frequency.linearRampToValueAtTime(128, t + 0.3); o2.frequency.linearRampToValueAtTime(98, t + d);
  };

  /* ---- yeni oyun sesleri ---- */
  FX.tak = function (t) {   // yapboz parçası yerine oturdu: tahta "tak" + alçak "tok"
    var k = kazanc(0); zarf(k, t, 0.002, 0.34, 0.06);
    var o = osc('sine', 900, t, 0.1, k); o.frequency.exponentialRampToValueAtTime(600, t + 0.05);
    var k2 = kazanc(0); zarf(k2, t, 0.003, 0.3, 0.09);
    var o2 = osc('sine', 210, t, 0.15, k2); o2.frequency.exponentialRampToValueAtTime(150, t + 0.1);
    var k3 = kazanc(0); zarf(k3, t, 0.001, 0.14, 0.02);
    hisirti(t, 0.03, filtre('bandpass', 2400, 1.2, k3));
  };
  var klikSay = 0, klikSon = -99;
  function simdiSn() { try { return (g.performance && performance.now ? performance.now() : Date.now()) / 1000; } catch (e) { return 0; } }
  FX.klik = function (t) {   // sandık düğmesi: küçük tık + perdeli "tip"; art arda basınca tizleşir, 1,2 sn sonra baştan
    var sn = simdiSn();
    klikSay = (sn - klikSon < 1.2) ? Math.min(klikSay + 1, 9) : 0;
    klikSon = sn;
    var f = mtof(76 + [0, 2, 4, 7, 9, 12, 14, 16, 19, 21][klikSay]);
    var k = kazanc(0); zarf(k, t, 0.002, 0.16, 0.03);
    hisirti(t, 0.03, filtre('bandpass', 3000, 1.5, k));
    var k2 = kazanc(0); zarf(k2, t + 0.005, 0.003, 0.2, 0.09);
    osc('sine', f, t + 0.005, 0.15, k2);
  };
  FX.kilit = function (t) {   // sandık açıldı: iki yumuşak mandal tıkı + yükselen pırıltı
    [0, 0.09].forEach(function (s0, i) {
      var s = t + s0, k = kazanc(0); zarf(k, s, 0.002, 0.22, 0.04);
      hisirti(s, 0.04, filtre('bandpass', 1800 + i * 700, 2, k));
      var k2 = kazanc(0); zarf(k2, s, 0.002, 0.16, 0.05);
      osc('sine', 520 + i * 260, s, 0.08, k2);
    });
    [[0.22, 88], [0.32, 91], [0.42, 95], [0.52, 100]].forEach(function (n, i) { zilcik(t + n[0], mtof(n[1]), 0.12 - i * 0.015, 0.45); });
    var k3 = kazanc(0); zarf(k3, t + 0.25, 0.1, 0.03, 0.35);
    hisirti(t + 0.25, 0.55, filtre('highpass', 6500, 0.7, k3));
  };
  FX.netle = function (t) {   // dürbün netleşti: yumuşak "fuvt" + berrak iki "tin"
    var k = kazanc(0); zarf(k, t, 0.05, 0.12, 0.1, 0.03);
    var b = filtre('bandpass', 600, 2, k);
    b.frequency.setValueAtTime(600, t); b.frequency.exponentialRampToValueAtTime(2600, t + 0.16);
    hisirti(t, 0.22, b);
    zilcik(t + 0.17, mtof(91), 0.13, 0.3);
    zilcik(t + 0.25, mtof(98), 0.1, 0.35);
  };
  FX.fenerac = function (t) {   // el feneri düğmesi: "çıt" + ışığın küçük yükselen mırıltısı
    var k = kazanc(0); zarf(k, t, 0.001, 0.24, 0.025);
    hisirti(t, 0.03, filtre('bandpass', 2600, 2, k));
    var k1 = kazanc(0); zarf(k1, t, 0.002, 0.15, 0.03);
    osc('sine', 1300, t, 0.04, k1);
    var k2 = kazanc(0); zarf(k2, t + 0.03, 0.06, 0.06, 0.1, 0.03);
    var o = osc('sine', 600, t + 0.03, 0.25, k2); o.frequency.exponentialRampToValueAtTime(1200, t + 0.2);
  };
  FX.geri = function (t) {   // herkes geri geliyor: oyuncaklı, hızlı yükselen marimba koşusu
    [67, 69, 72, 74, 76, 79, 81, 84].forEach(function (m, i) { marimba(t + i * 0.065, mtof(m), 0.17, i === 7 ? 0.45 : 0.25); });
    zilcik(t + 0.55, mtof(96), 0.07, 0.4);
  };
  FX.silgi = function (t) {   // buğulu camı silmek: iki yumuşak "fış-fış" (gıcırtısız)
    [[0, 0.28, 1100, 2200], [0.32, 0.3, 2000, 1000]].forEach(function (n) {
      var s = t + n[0], k = kazanc(0); zarf(k, s, 0.06, 0.22, 0.1, n[1] - 0.12);
      var b = filtre('bandpass', n[2], 1.6, k);
      b.frequency.setValueAtTime(n[2], s); b.frequency.exponentialRampToValueAtTime(n[3], s + n[1]);
      hisirti(s, n[1] + 0.05, b);
    });
  };
  FX.vapur = function (t) {   // uzaktan vapur düdüğü: alçak, yumuşak, iki sesli; kısa + uzun
    [[0, 0.35, 0.7], [0.55, 0.95, 1]].forEach(function (n) {
      var s = t + n[0], d = n[1];
      [[131, 1], [165, 0.7], [262, 0.18]].forEach(function (h) {
        var k = kazanc(0); var p = k.gain; p.setValueAtTime(0.0001, s);
        p.linearRampToValueAtTime(0.26 * h[1] * n[2], s + 0.12); p.setValueAtTime(0.26 * h[1] * n[2], s + d - 0.2);
        p.linearRampToValueAtTime(0.0001, s + d);
        var lp = filtre('lowpass', 520, 0.6, k);
        var o = osc('sawtooth', h[0] * 0.985, s, d, lp); o.frequency.linearRampToValueAtTime(h[0], s + 0.15);
      });
    });
  };
  FX.dalga = function (t) {   // tek bir yumuşak dalga: kabarır, kıyıya vurur, "şşş" diye çekilir
    var k = kazanc(0); var p = k.gain; p.setValueAtTime(0.0001, t);
    p.linearRampToValueAtTime(0.34, t + 0.55); p.linearRampToValueAtTime(0.14, t + 0.9); p.linearRampToValueAtTime(0.0001, t + 1.55);
    var lp = filtre('lowpass', 400, 0.5, k);
    lp.frequency.setValueAtTime(350, t); lp.frequency.exponentialRampToValueAtTime(1800, t + 0.55);
    lp.frequency.exponentialRampToValueAtTime(3600, t + 0.9); lp.frequency.exponentialRampToValueAtTime(900, t + 1.55);
    hisirti(t, 1.6, lp, 0.7);
  };
  FX.can = function (t) {   // küçük şenlik çanı: iki yumuşak "din-dan" (çan kısmileri)
    [[0, 88, 0.17], [0.28, 84, 0.15]].forEach(function (n) {
      var s = t + n[0], f = mtof(n[1]);
      [[1, 1, 0.75], [2.0, 0.35, 0.45], [2.76, 0.25, 0.3], [5.4, 0.08, 0.12]].forEach(function (h) {
        var k = kazanc(0); zarf(k, s, 0.002, n[2] * h[1], h[2]);
        osc('sine', f * h[0], s, h[2] * 1.5, k);
      });
    });
  };

  var efSon = {};
  SES.efekt = function (ad) {
    try {
      ad = String(ad || '').replace(/^#/, '');
      if (!FX[ad]) return false;
      var z = kur(); if (!z || z.c.state !== 'running') return false;
      var simdi = z.c.currentTime;
      if (efSon[ad] && simdi - efSon[ad] < 0.05) return false;   // aynı karede iki kez çalmasın
      efSon[ad] = simdi;
      etkin(z); FX[ad](simdi + 0.01);
      return true;
    } catch (e) { hata('efekt ' + ad, e); return false; }
  };

  /* ================= MÜZİK (kodda üretilen döngüler) =================
     Hafif, meraklı, "parmak ucunda dedektif": marimba ezgisi + pizzicato yürüyen bas + çok hafif fırça. Düşük düzey. */
  var PARCA = {
    pano: { bpm: 76, olcu: [
      { bas: [48, 52, 55, 52], ez: [[0, 72], [1.5, 76], [2, 79], [3, 76]] },
      { bas: [45, 48, 52, 48], ez: [[0.5, 72], [1, 76], [2.5, 81], [3, 79]] },
      { bas: [41, 45, 48, 45], ez: [[0, 77], [1, 76], [2, 72], [3, 69]] },
      { bas: [43, 47, 50, 47], ez: [[0.5, 71], [1, 74], [2, 79], [3.5, 74]] },
      { bas: [48, 52, 55, 52], ez: [[0, 76], [2, 72]] },
      { bas: [45, 48, 52, 48], ez: [[0, 81], [1.5, 79], [2, 76]] },
      { bas: [41, 45, 48, 45], ez: [[0, 77], [1, 81], [2, 77], [3, 74]] },
      { bas: [43, 47, 50, 43], ez: [[0, 79], [2, 72]] }
    ] },
    vaka1: { bpm: 84, olcu: [
      { bas: [45, 48, 52, 48], ez: [[0.5, 69], [1, 72], [2.5, 76], [3, 74]] },
      { bas: [50, 53, 57, 53], ez: [[0.5, 77], [1, 74], [2.5, 69], [3, 72]] },
      { bas: [43, 47, 50, 47], ez: [[0.5, 71], [1, 74], [2, 79], [3, 77]] },
      { bas: [40, 44, 47, 44], ez: [[0.5, 76], [1.5, 75], [2, 76], [3, 68]] },
      { bas: [45, 48, 52, 48], ez: [[0.5, 69], [1, 72], [2.5, 76], [3.5, 81]] },
      { bas: [50, 53, 57, 53], ez: [[0, 77], [1.5, 74], [2, 72]] },
      { bas: [40, 44, 47, 44], ez: [[0.5, 71], [1, 68], [2, 71], [3, 74]] },
      { bas: [45, 52, 45, 40], ez: [[0, 72], [1, 69]] }
    ] },
    // İskele: 6/8 deniz salınımı (vuruş = sekizlik); iki ölçüde bir çok hafif dalga hışırtısı
    vaka2: { bpm: 186, vurus: 6, calgi: 'marimba', ezV: 0.24, basV: 0.48, firca: [[3, 0.045], [5, 0.02]], dalga: true, olcu: [
      { bas: [[0, 41], [3, 48]], ez: [[0, 69], [2, 72], [3, 77], [5, 76]] },
      { bas: [[0, 50], [3, 45]], ez: [[0, 74], [3, 69], [5, 72]] },
      { bas: [[0, 46], [3, 53]], ez: [[0, 70], [2, 74], [3, 77], [5, 74]] },
      { bas: [[0, 48], [3, 43]], ez: [[0, 76], [3, 72]] },
      { bas: [[0, 41], [3, 48]], ez: [[0, 69], [2, 72], [3, 77], [5, 79]] },
      { bas: [[0, 45], [3, 52]], ez: [[0, 81], [2, 79], [3, 76], [5, 72]] },
      { bas: [[0, 46], [3, 48]], ez: [[0, 74], [3, 77], [5, 76]] },
      { bas: [[0, 48], [3, 41]], ez: [[0, 72], [3, 77]] }
    ] },
    // Kapalı Çarşı: hicaz renkli (Re hicaz), sakin "düm . tek" yürüyüşü; ezgi ud gibi mızraplı
    vaka3: { bpm: 80, calgi: 'mizrap', ezV: 0.3, basV: 0.46, olcu: [
      { bas: [[0, 50], [1.5, 50], [2, 57]], ez: [[0, 74], [1, 72], [1.5, 70], [2, 69], [3, 70]] },
      { bas: [[0, 50], [1.5, 50], [2, 57]], ez: [[0, 69], [1, 66], [2, 63], [2.5, 66], [3, 62]] },
      { bas: [[0, 50], [1.5, 50], [2, 57]], ez: [[0, 62], [0.5, 63], [1, 66], [2, 67], [3, 69]] },
      { bas: [[0, 43], [1.5, 43], [2, 50]], ez: [[0, 70], [1, 69], [2, 67], [3, 66]] },
      { bas: [[0, 50], [1.5, 50], [2, 57]], ez: [[0, 69], [1, 70], [1.5, 72], [2, 74], [3, 72]] },
      { bas: [[0, 48], [1.5, 48], [2, 55]], ez: [[0, 70], [1, 69], [2, 66], [3, 67]] },
      { bas: [[0, 50], [1.5, 50], [2, 57]], ez: [[0, 69], [1, 67], [1.5, 66], [2, 63], [3, 66]] },
      { bas: [[0, 50], [2, 45]], ez: [[0, 62], [2, 66], [3, 62]] }
    ] },
    // Ada: güneşli, hafif; ukulele vuruşu (mızraplı akor) + marimba ezgisi
    vaka4: { bpm: 100, calgi: 'marimba', ezV: 0.24, basV: 0.46, akCalgi: 'uku', akV: [[0, 0.09], [1, 0.06], [1.5, 0.05], [2.5, 0.05], [3, 0.07]], olcu: [
      { bas: [[0, 48], [2, 55]], ak: [67, 60, 64, 72], ez: [[0.5, 72], [1, 76], [2, 79], [3, 76]] },
      { bas: [[0, 45], [2, 52]], ak: [69, 60, 64, 69], ez: [[0.5, 72], [1, 76], [2, 81], [3, 79]] },
      { bas: [[0, 41], [2, 48]], ak: [69, 60, 65, 69], ez: [[0.5, 77], [1, 76], [2, 74], [3, 72]] },
      { bas: [[0, 43], [2, 50]], ak: [67, 62, 67, 71], ez: [[0, 74], [1, 71], [2, 74], [3.5, 79]] },
      { bas: [[0, 48], [2, 55]], ak: [67, 60, 64, 72], ez: [[0.5, 76], [1, 79], [2, 84], [3, 83]] },
      { bas: [[0, 45], [2, 52]], ak: [69, 60, 64, 69], ez: [[0, 81], [1, 79], [2, 76], [3, 72]] },
      { bas: [[0, 41], [2, 43]], ak: [69, 60, 65, 69], ez: [[0, 74], [1, 77], [2, 76], [3, 74]] },
      { bas: [[0, 48], [2, 43]], ak: [67, 60, 64, 72], ez: [[0, 72], [2, 67]] }
    ] },
    // Lunapark: müzik kutusu valsi (3/4); ölçü başında bas, 2. ve 3. vuruşta minik çan ikilisi
    vaka5: { bpm: 126, vurus: 3, calgi: 'kutu', ezV: 0.19, basV: 0.46, akCalgi: 'kutu', akV: [[1, 0.06], [2, 0.055]], firca: [], olcu: [
      { bas: [[0, 41]], ak: [69, 72], ez: [[0, 81], [1, 84], [2, 89]] },
      { bas: [[0, 48]], ak: [67, 70], ez: [[0, 88], [1.5, 86], [2, 84]] },
      { bas: [[0, 43]], ak: [64, 70], ez: [[0, 82], [1, 81], [2, 79]] },
      { bas: [[0, 41]], ak: [69, 72], ez: [[0, 81], [2, 77]] },
      { bas: [[0, 46]], ak: [70, 74], ez: [[0, 82], [1, 86], [2, 89]] },
      { bas: [[0, 41]], ak: [69, 72], ez: [[0, 89], [1.5, 88], [2, 84]] },
      { bas: [[0, 48]], ak: [67, 72], ez: [[0, 79], [1, 82], [2, 88]] },
      { bas: [[0, 41]], ak: [69, 72], ez: [[0, 84], [1, 81], [2, 77]] }
    ] }
  };
  PARCA.vaka = PARCA.vaka1;   // eski ad (yalnız _olc için; SES.muzik 'vaka'yı 'vaka1'e çevirir)
  function parcaAdi(ad) {
    if (!ad) return null;
    ad = String(ad);
    if (ad === 'vaka') return 'vaka1';
    return (PARCA.hasOwnProperty(ad) && ad !== 'vaka') ? ad : 'vaka1';
  }
  SES.PARCALAR = ['pano', 'vaka1', 'vaka2', 'vaka3', 'vaka4', 'vaka5'];
  function bas(t, f, v) {   // pizzicato kontrbas
    var k = kazanc(0, MZ); zarf(k, t, 0.006, v, 0.3);
    var lp = filtre('lowpass', 700, 0.9, k);
    lp.frequency.setValueAtTime(1100, t); lp.frequency.exponentialRampToValueAtTime(380, t + 0.25);
    osc('triangle', f, t, 0.45, lp);
    var k2 = kazanc(0, MZ); zarf(k2, t, 0.004, v * 0.5, 0.25);
    osc('sine', f, t, 0.4, k2);
  }
  function firca(t, v) {
    var k = kazanc(0, MZ); zarf(k, t, 0.004, v, 0.05);
    hisirti(t, 0.08, filtre('highpass', 7000, 0.7, k));
  }
  // mızraplı tel (ud / ukulele): testere + üçgen, süzgeç hızla kapanır; ud biraz daha koyu ve perdesi hafifçe oturur
  function mizrap(t, f, v, parlak, sure) {
    sure = sure || 0.5;
    var k = kazanc(0, MZ); zarf(k, t, 0.004, v, sure);
    var lp = filtre('lowpass', f * 6, 0.9, k);
    lp.frequency.setValueAtTime(Math.min(9000, f * (parlak ? 9 : 6)), t);
    lp.frequency.exponentialRampToValueAtTime(Math.max(200, f * (parlak ? 2.2 : 1.6)), t + sure * 0.6);
    var o = osc('sawtooth', parlak ? f : f * 1.012, t, sure * 1.4, filtre('lowpass', 4000, 0.5, kazanc(0.5, lp)));
    if (!parlak) o.frequency.exponentialRampToValueAtTime(f, t + 0.06);
    osc('triangle', f, t, sure * 1.4, lp);
  }
  // müzik kutusu: tiz, temiz çelik dil tınısı
  function kutu(t, f, v) {
    var k = kazanc(0, MZ); zarf(k, t, 0.002, v, 0.9);
    osc('sine', f, t, 1.3, k);
    var k2 = kazanc(0, MZ); zarf(k2, t, 0.001, v * 0.22, 0.12);
    osc('sine', f * 4.2, t, 0.25, k2);
    var k3 = kazanc(0, MZ); zarf(k3, t, 0.002, v * 0.18, 0.4);
    osc('sine', f * 2, t, 0.6, k3);
  }
  function calgiCal(tur, t, f, v) {
    if (tur === 'mizrap') mizrap(t, f, v, false, 0.6);
    else if (tur === 'uku') mizrap(t, f, v, true, 0.35);
    else if (tur === 'kutu') kutu(t, f, v);
    else marimba(t, f, v, 0.5, MZ);
  }
  function dalgaFon(t, sure) {   // denizin uzak, çok hafif nefesi
    var k = kazanc(0, MZ), p = k.gain;
    p.setValueAtTime(0.0001, t); p.linearRampToValueAtTime(0.035, t + sure * 0.45); p.linearRampToValueAtTime(0.0001, t + sure * 0.95);
    hisirti(t, sure, filtre('lowpass', 900, 0.5, k), 0.7);
  }
  function olcuCal(p, i, t0) {   // p parçasının i. ölçüsünü t0'dan başlayarak zamanla
    var vurus = 60 / p.bpm, o = p.olcu[i % p.olcu.length];
    if (!p.calgi) {   // eski düzen (pano, vaka1): değişmedi
      o.bas.forEach(function (m, j) { bas(t0 + j * vurus, mtof(m), 0.5); });
      o.ez.forEach(function (n) { marimba(t0 + n[0] * vurus, mtof(n[1]), 0.24, 0.5, MZ); });
      [1, 3].forEach(function (j) { firca(t0 + j * vurus, 0.06); firca(t0 + (j + 0.5) * vurus, 0.03); });
      return vurus * 4;
    }
    var n = p.vurus || 4;
    o.bas.forEach(function (b) { bas(t0 + b[0] * vurus, mtof(b[1]), p.basV || 0.5); });
    o.ez.forEach(function (e) { calgiCal(p.calgi, t0 + e[0] * vurus, mtof(e[1]), p.ezV || 0.24); });
    if (o.ak && p.akV) p.akV.forEach(function (a, j) {
      var yukari = a[0] % 1 !== 0;   // yarım vuruştakiler yukarı vuruş: teller ters sırayla
      o.ak.forEach(function (m, q) {
        var s = yukari ? o.ak.length - 1 - q : q;
        calgiCal(p.akCalgi, t0 + a[0] * vurus + s * 0.014, mtof(m), a[1]);
      });
    });
    (p.firca || [[1, 0.06], [1.5, 0.03], [3, 0.06], [3.5, 0.03]]).forEach(function (f) { firca(t0 + f[0] * vurus, f[1]); });
    if (p.dalga && i % 2 === 0) dalgaFon(t0, vurus * n * 2);
    return vurus * n;
  }
  var muz = { ad: null, sonraki: 0, i: 0, kayit: null, gain: null };
  function muzikZamanla() {
    try {
      if (!gercek || !muz.ad || gercek.c.state !== 'running') return;
      var c = gercek.c, p = PARCA[muz.ad];
      if (muz.sonraki < c.currentTime + 0.05) muz.sonraki = c.currentTime + 0.1;
      etkin(gercek);
      var eskiMZ = MZ; MZ = muz.gain;
      while (muz.sonraki < c.currentTime + 1.2) { muz.sonraki += olcuCal(p, muz.i, muz.sonraki); muz.i++; }
      MZ = eskiMZ;
    } catch (e) { hata('muzik', e); }
  }
  function muzikDuzey() {
    if (!gercek) return;
    try { gercek.muzikSes.gain.setTargetAtTime(SES.konusuyor ? MUZIK_DUZEY * 0.35 : MUZIK_DUZEY, gercek.c.currentTime, SES.konusuyor ? 0.12 : 0.5); } catch (e) {}
  }
  SES.muzik = function (ad) {
    try {
      ad = parcaAdi(ad);
      if (ad === muz.ad) return;
      var z = gercek;
      if (z && muz.gain) {   // eskisini yumuşakça söndür
        var eski = muz.gain; eski.gain.setTargetAtTime(0, z.c.currentTime, 0.4);
        setTimeout(function () { try { eski.disconnect(); } catch (e) {} }, 3000);
        muz.gain = null;
      }
      muz.ad = ad; muz.i = 0; muz.sonraki = 0;
      if (!ad) return;
      if (z) {
        muz.gain = z.c.createGain(); muz.gain.gain.setValueAtTime(0, z.c.currentTime);
        muz.gain.gain.linearRampToValueAtTime(1, z.c.currentTime + 1.5); muz.gain.connect(z.mz);
      }
      if (!muz.kayit) muz.kayit = setInterval(muzikZamanla, 200);
      muzikZamanla();
    } catch (e) { hata('muzik', e); }
  };
  SES.muzikAdi = function () { return muz.ad; };

  /* ================= ANLATICI (<audio>, sıra) ================= */
  var el = null, acik = false, isler = [], simdiki = null, belirteç = 0, bekci = null;
  function sessizWav() {   // iOS'ta öğeyi ilk dokunuşta açmak için 0,05 sn sessiz WAV
    var n = 400, b = new Uint8Array(44 + n), v = new DataView(b.buffer);
    function yaz(o, s) { for (var i = 0; i < s.length; i++) b[o + i] = s.charCodeAt(i); }
    yaz(0, 'RIFF'); v.setUint32(4, 36 + n, true); yaz(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
    v.setUint32(24, 8000, true); v.setUint32(28, 8000, true); v.setUint16(32, 1, true); v.setUint16(34, 8, true); yaz(36, 'data'); v.setUint32(40, n, true);
    for (var i = 0; i < n; i++) b[44 + i] = 128;
    var s = ''; for (var j = 0; j < b.length; j++) s += String.fromCharCode(b[j]);
    return 'data:audio/wav;base64,' + btoa(s);
  }
  function oge() {
    if (el) return el;
    try {
      el = new Audio(); el.preload = 'auto';
      el.addEventListener('ended', function () { if (simdiki && simdiki.calan) ilerle(simdiki.calan); });
      el.addEventListener('error', function () { if (simdiki && simdiki.calan) ilerle(simdiki.calan); });
    } catch (e) { hata('audio', e); el = null; }
    return el;
  }
  function durumYaz() {
    var once = SES.konusuyor;
    SES.konusuyor = !!simdiki || isler.length > 0;
    if (once !== SES.konusuyor) {
      muzikDuzey();
      try { if (gercek) gercek.ef.gain.setTargetAtTime(SES.konusuyor ? 0.7 : 0.9, gercek.c.currentTime, 0.1); } catch (e) {}
    }
  }
  function bekciKur(sn, b) {
    clearTimeout(bekci);
    bekci = setTimeout(function () { if (simdiki && simdiki.calan === b) ilerle(b); }, sn * 1000);
  }
  // sıradaki öğeyi çal (iş içindeki); öğe bitince ilerle(b) çağrılır
  function ogeCal() {
    var is = simdiki;
    if (!is) return;
    if (is.i >= is.parca.length) {   // iş bitti
      simdiki = null; clearTimeout(bekci);
      is.fn();
      sonrakiIs();
      return;
    }
    var a = String(is.parca[is.i]), b = ++belirteç;
    is.calan = b;
    if (a.charAt(0) === '#') {
      SES.efekt(a);
      bekciKur(SES.sure(a) + 0.05, b);
      return;
    }
    var o = oge();
    if (!o) { bekciKur(0.01, b); return; }
    try {
      o.src = 'sesler/' + a + '.mp3';
      var p = o.play();
      if (p && p.catch) p.catch(function (e) {
        if (simdiki && simdiki.calan === b) {
          // Kilit henüz açılmadıysa sesi tutmaya çalışma; süresi kadar bekleyip geç (akış durmasın).
          if (!acik && e && e.name === 'NotAllowedError') { is.engel = true; bekciKur(Math.min(SES.sure(a), 1.2), b); }
          else ilerle(b);
        }
      });
    } catch (e) { hata('soyle ' + a, e); bekciKur(0.01, b); return; }
    bekciKur(SES.sure(a) + 2.5, b);   // 'ended' gelmezse yine de ilerle
  }
  function ilerle(b) {
    if (!simdiki || simdiki.calan !== b) return;
    clearTimeout(bekci);
    simdiki.calan = 0; simdiki.i++;
    ogeCal();
  }
  function sonrakiIs() {
    if (simdiki) return;
    simdiki = isler.shift() || null;
    durumYaz();
    if (simdiki) ogeCal();
  }
  SES.soyle = function (x, bitince) {
    var is = { parca: liste(x), i: 0, calan: 0, fn: guvenli(bitince) };
    isler.push(is);
    durumYaz();
    if (!simdiki) sonrakiIs();
    return true;
  };
  SES.sus = function () {
    var biten = [];
    if (simdiki) biten.push(simdiki.fn);
    isler.forEach(function (is) { biten.push(is.fn); });
    simdiki = null; isler = []; clearTimeout(bekci); belirteç++;
    try { if (el) el.pause(); } catch (e) {}
    durumYaz();
    biten.forEach(function (f) { f(); });
  };

  /* ================= AÇ (ilk dokunuş) ================= */
  SES.ac = function () {
    try {
      var z = kur();
      if (z && z.c.state !== 'running' && z.c.resume) z.c.resume().then(function () { if (muz.ad && !muz.gain) { var a = muz.ad; muz.ad = null; SES.muzik(a); } muzikZamanla(); }).catch(function () {});
      if (z && muz.ad && !muz.gain) { var ad = muz.ad; muz.ad = null; SES.muzik(ad); }
      if (!acik) {
        acik = true;
        var o = oge();
        if (o && !simdiki) {   // boştaysa öğeyi sessiz bir dosyayla aç
          try { o.src = sessizWav(); var p = o.play(); if (p && p.catch) p.catch(function () {}); } catch (e) {}
        } else if (o && simdiki && simdiki.engel && simdiki.calan) {   // kilit yüzünden atlanmak üzere olan cümleyi şimdi çal
          simdiki.engel = false;
          var b = simdiki.calan, a = String(simdiki.parca[simdiki.i]);
          try { var p2 = o.play(); if (p2 && p2.catch) p2.catch(function () { ilerle(b); }); bekciKur(SES.sure(a) + 2.5, b); } catch (e) {}
        }
      }
    } catch (e) { hata('ac', e); }
  };
  try {
    g.document && g.document.addEventListener('visibilitychange', function () {
      if (!gercek) return;
      try { if (g.document.hidden) gercek.c.suspend(); else if (acik) gercek.c.resume(); } catch (e) {}
    });
  } catch (e) {}

  /* ================= TEST DÜZENEĞİ (hoparlöre çalmaz) =================
     SES._olc(ad, sn) → Promise {tepe, rms, sesli (son duyulur örneğin zamanı), sure}; ad: efekt adı ya da 'muzik:pano'. */
  SES._olc = function (ad, sn) {
    var OAC = g.OfflineAudioContext || g.webkitOfflineAudioContext;
    if (!OAC) return Promise.reject('OfflineAudioContext yok');
    sn = sn || 3;
    var c = new OAC(1, Math.ceil(44100 * sn), 44100), z = zincir(c), es = [A, EF, MZ, ANA];
    try {
      etkin(z);
      var m = /^muzik:(\w+)$/.exec(ad);
      if (m) { var p = PARCA[m[1]], t = 0.05, i = 0; while (t < sn) { t += olcuCal(p, i++, t); } z.muzikSes.gain.value = MUZIK_DUZEY; }
      else { if (!FX[ad]) return Promise.reject('efekt yok: ' + ad); FX[ad](0.01); }
    } finally { A = es[0]; EF = es[1]; MZ = es[2]; ANA = es[3]; }
    return c.startRendering().then(function (buf) {
      var d = buf.getChannelData(0), tepe = 0, top = 0, son = 0;
      for (var i = 0; i < d.length; i++) { var x = Math.abs(d[i]); if (x > tepe) tepe = x; top += x * x; if (x > 0.003) son = i; }
      return { tepe: tepe, rms: Math.sqrt(top / d.length), sesli: son / buf.sampleRate, sure: buf.duration };
    });
  };
})(typeof window !== 'undefined' ? window : this);
