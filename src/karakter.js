/* KARAKTER — Dedektif Feza'nın bütün canlıları ve eşyaları (SPEC.md › KARAKTER).
   Canvas 2D ile kodla çizilir; yalnız çizim yapar, durum tutmaz. Klasik script (IIFE), file:// ile çalışır.
   Görsel dil: peluş/oyuncak hissi — gradyanlı hacim, yumuşak iç gölge, yer gölgesi, kalın siyah kontur yok.
   İpucu renkleri (kırmızı/mavi/sarı/yeşil) YALNIZ şapka ve atkıda kullanılır; hayvan renkleri sıcak nötr. */
(function (g) {
  'use strict';
  var PI = Math.PI, TAU = PI * 2, sin = Math.sin, cos = Math.cos, abs = Math.abs, max = Math.max, min = Math.min;

  /* ---------- renkler ---------- */
  var RENK = { kirmizi: '#E0493F', mavi: '#3F7FD9', sari: '#F4C430', yesil: '#4FA65B' };
  function T(l, b, d, key) { return { l: l, b: b, d: d, key: key }; }
  var RTON = {
    kirmizi: T('#F98A7C', '#E0493F', '#A8302A', 'rk'),
    mavi: T('#8CBBF7', '#3F7FD9', '#2858A3', 'rm'),
    sari: T('#FFE992', '#F4C430', '#C99716', 'rs'),
    yesil: T('#8FD596', '#4FA65B', '#317A3E', 'ry'),
    'var': T('#CDB394', '#9E8063', '#6F5740', 'rv')
  };
  function ton(ad) { return RTON[ad] || RTON['var']; }
  var GOZ = '#35221F', CIZGI = '#5A3B33', BEYAZKENAR = 'rgba(146,104,70,0.42)';

  /* ---------- önbellekli gradyanlar ---------- */
  var GC = {};
  // birim peluş gradyanı (ışık sol üstten)
  function plus(ctx, c) {
    var k = 'u' + c.key, gr = GC[k];
    if (!gr) {
      gr = ctx.createRadialGradient(-0.36, -0.46, 0.04, 0, 0, 1.03);
      gr.addColorStop(0, c.l); gr.addColorStop(0.58, c.b); gr.addColorStop(1, c.d);
      GC[k] = gr;
    }
    return gr;
  }
  function ball(ctx, x, y, rx, ry, c, rot) {
    ctx.save(); ctx.translate(x, y); if (rot) ctx.rotate(rot); ctx.scale(rx, ry);
    ctx.fillStyle = plus(ctx, c); ctx.beginPath(); ctx.arc(0, 0, 1, 0, TAU); ctx.fill(); ctx.restore();
  }
  // yumuşak nokta (merkezden saydama)
  var NOKTA = { golge: 'rgba(70,40,25,0.34)', yanak: 'rgba(244,118,118,0.62)', isik: 'rgba(255,234,150,0.95)', toz: 'rgba(150,105,70,0.5)' };
  function yumusak(ctx, ad, x, y, rx, ry, a) {
    if (a !== undefined && a <= 0.01) return;
    var gr = GC['n' + ad];
    if (!gr) {
      gr = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
      gr.addColorStop(0, NOKTA[ad]); gr.addColorStop(0.55, NOKTA[ad].replace(/[\d.]+\)$/, function (m) { return (parseFloat(m) * 0.55) + ')'; }));
      gr.addColorStop(1, 'rgba(0,0,0,0)'); GC['n' + ad] = gr;
    }
    ctx.save(); if (a !== undefined) ctx.globalAlpha *= a;
    ctx.translate(x, y); ctx.scale(rx, ry); ctx.fillStyle = gr;
    ctx.beginPath(); ctx.arc(0, 0, 1, 0, TAU); ctx.fill(); ctx.restore();
  }
  function el(ctx, x, y, rx, ry, rot) { ctx.beginPath(); ctx.ellipse(x, y, max(0.01, rx), max(0.01, ry), rot || 0, 0, TAU); }
  function parlaAc(ctx, a, bl) { ctx.shadowColor = 'rgba(255,222,110,' + a + ')'; ctx.shadowBlur = bl || 20; ctx.shadowOffsetX = 0; ctx.shadowOffsetY = 0; }
  // vurgu halkası: "işte BURAYA bak" — yumuşak, yavaş nabız (yanıp sönme yok)
  function halka(ctx, x, y, rx, ry, a) {
    if (!a) return;
    var p = 1 + 0.05 * (a - 0.62);
    ctx.save(); ctx.lineWidth = 11; ctx.strokeStyle = 'rgba(255,206,90,' + (a * 0.32).toFixed(3) + ')';
    el(ctx, x, y, rx * p, ry * p); ctx.stroke();
    ctx.lineWidth = 3.5; ctx.strokeStyle = 'rgba(255,248,210,' + (a * 0.95).toFixed(3) + ')'; ctx.stroke();
    ctx.restore();
  }
  function parlaKapa(ctx) { ctx.shadowColor = 'rgba(0,0,0,0)'; ctx.shadowBlur = 0; }
  // "bak, burada YOK": eksik eşyanın kesik çizgili hayali (hale gibi değil, eşyanın kendi biçiminde); yol önceden kurulur
  var DASH = [9, 7], DUZ = [];
  function hayalet(ctx, a, t) {
    if (!a) return;
    ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.fillStyle = 'rgba(255,246,214,' + (a * 0.16).toFixed(3) + ')'; ctx.fill();
    ctx.setLineDash(DASH); ctx.lineDashOffset = -t * 5;
    ctx.lineWidth = 8; ctx.strokeStyle = 'rgba(255,200,84,' + (a * 0.4).toFixed(3) + ')'; ctx.stroke();
    ctx.lineWidth = 3.2; ctx.strokeStyle = 'rgba(255,251,232,' + min(1, a * 1.3).toFixed(3) + ')'; ctx.stroke();
    ctx.setLineDash(DUZ); ctx.restore();
  }

  /* ---------- türler ---------- */
  var SP = {
    kedi: { f: T('#E6DFD7', '#AFA59C', '#7B7169', 'kedi'), ac: T('#FFFFFF', '#F6F0E7', '#D7CCBF', 'kediA'), ic: '#F2ADA5', burun: '#E98E8E',
      ayak: T('#F3EEE7', '#D9D0C6', '#ABA095', 'kediF'), r: 41, hy: -112, brx: 30, bry: 35, gy: -43, ex: 16, ey: 1, er: 8.4 },
    tavsan: { f: T('#FFFFFF', '#F0E5D4', '#BC9E7E', 'tav'), ac: T('#FFFFFF', '#FFFCF6', '#E8DDCC', 'tavA'), ic: '#F5B3AF', burun: '#EE9B9B',
      ayak: T('#FFFFFF', '#EFE6D8', '#C8B9A3', 'tavF'), r: 39, hy: -101, brx: 30, bry: 34, gy: -42, ex: 15, ey: 2, er: 8 },
    ordek: { f: T('#FFFFFF', '#F5ECDC', '#C1A381', 'ord'), ac: T('#FFFFFF', '#FFFBF3', '#E4D8C4', 'ordA'), gaga: T('#FFC883', '#F29E48', '#C06C28', 'gaga'),
      ayak: T('#FFC883', '#F29E48', '#C06C28', 'gaga'), r: 37, hy: -110, brx: 33, bry: 38, gy: -45, ex: 14, ey: -3, er: 7.4 },
    ayi: { f: T('#BC8866', '#8F5D3D', '#5C3B26', 'ayi'), ac: T('#F4D9B6', '#DBB48A', '#AE875F', 'ayiA'), ic: '#DDB48C', burun: '#3A2823',
      ayak: T('#A06C4B', '#7A4C31', '#4E3120', 'ayiF'), r: 45, hy: -114, brx: 37, bry: 39, gy: -46, ex: 17, ey: -3, er: 8.2 },
    tilki: { f: T('#F5B67C', '#DF8C4B', '#A65D2C', 'til'), ac: T('#FFFFFF', '#FFF7EC', '#E5D3BC', 'tilA'), ic: '#FFEBD6', burun: '#3A2823',
      ayak: T('#7D5644', '#56392B', '#34221A', 'tilF'), r: 41, hy: -112, brx: 29, bry: 35, gy: -43, ex: 15.5, ey: 0, er: 8 },
    kirpi: { f: T('#F7E7CC', '#E0C49E', '#B4936B', 'kirY'), ac: T('#FFFAEF', '#F6E8D0', '#D8C19C', 'kirA'), diken: T('#A98463', '#7B5A43', '#4C3828', 'kirD'),
      ic: '#E9B9A6', burun: '#3A2823', ayak: T('#C9A77F', '#A5835E', '#765A3F', 'kirF'), r: 36, hy: -97, brx: 32, bry: 33, gy: -40, ex: 14, ey: 1, er: 7.6 },
    fare: { f: T('#E0DADD', '#B3AAB0', '#7F757C', 'far'), ac: T('#FFFFFF', '#F4EEEF', '#D5CBCD', 'farA'), ic: '#F5B5BA', burun: '#EE9AA2',
      ayak: T('#FBD3D6', '#EBA9AF', '#BE8088', 'farF'), r: 37, hy: -100, brx: 26, bry: 31, gy: -39, ex: 14, ey: 3, er: 7.8 },
    kurbaga: { f: T('#CFE2B0', '#9AB77F', '#66855A', 'kur'), ac: T('#FFFCEB', '#F2EACB', '#D3C69B', 'kurA'),
      ayak: T('#BCD39B', '#8DA973', '#5E7E50', 'kurF'), r: 40, hy: -95, brx: 35, bry: 31, gy: -37, ex: 0, ey: 0, er: 8.4 },
    // --- PLAN50 §9: altı yeni tür (hepsi aynı peluş iki ayaklı kalıpta) ---
    marti: { f: T('#FFFFFF', '#F1F3F5', '#BCC4CC', 'mar'), ac: T('#FFFFFF', '#FBFCFD', '#E2E7EC', 'marA'),
      kanat: T('#D9E0E7', '#A9B5C1', '#77848F', 'marK'), uc: T('#BCC6D1', '#96A2AF', '#6F7A87', 'marU'),
      gaga: T('#FFEFA8', '#F2CF63', '#C69B2E', 'marG'), ayak: T('#FFC98A', '#F59A4E', '#C2692A', 'marF'),
      r: 38, hy: -110, brx: 31, bry: 37, gy: -44, ex: 14.5, ey: -3, er: 7.2 },
    // kaplumbağa deniz yeşili (kurbağanın ot yeşilinden ve yeşil ipucu renginden ayrı dursun), kabuk koyu kahve
    kaplumbaga: { f: T('#D6EEE4', '#96C7B4', '#5F9180', 'kap'), ac: T('#FFF9E2', '#F3E5BC', '#CDB98A', 'kapA'),
      kabuk: T('#DDB170', '#A3743A', '#634421', 'kapK'), ayak: T('#C8E5D8', '#88BBA6', '#5A8872', 'kapF'),
      r: 38, hy: -97, brx: 32, bry: 33, gy: -40, ex: 14.5, ey: 1, er: 7.8 },
    baykus: { f: T('#D6AE86', '#A47A55', '#6E4E35', 'bay'), ac: T('#FFF8EA', '#F2E1C4', '#D0B892', 'bayA'),
      disk: T('#FFF6E6', '#F0DDBE', '#CDB28A', 'bayD'), gaga: T('#E9B98A', '#C98B55', '#8E5D33', 'bayG'),
      ayak: T('#F3C99A', '#D9A06A', '#A26F42', 'bayF'), ic: '#8E6444',
      r: 43, hy: -108, brx: 34, bry: 37, gy: -44, ex: 17, ey: -3, er: 9.6 },
    sincap: { f: T('#EFAE7E', '#C9774A', '#8E4E2C', 'sin'), ac: T('#FFF8EC', '#F7E4CC', '#D8BB98', 'sinA'), ic: '#F4C3A9', burun: '#5A3328',
      ayak: T('#D98D5E', '#B26139', '#7A3F22', 'sinF'), r: 37, hy: -102, brx: 27, bry: 32, gy: -40, ex: 14.5, ey: 1, er: 8 },
    kuzu: { f: T('#FFFFFF', '#F6EEDD', '#CDBB9C', 'kuz'), ac: T('#FFF4EA', '#F2DCCB', '#CBAA94', 'kuzA'), ic: '#F2B9B3', burun: '#C98585',
      ayak: T('#8E6E60', '#62493E', '#3E2D26', 'kuzF'), r: 40, hy: -104, brx: 33, bry: 34, gy: -42, ex: 14, ey: 4, er: 7.6 },
    inek: { f: T('#FFFFFF', '#F4EFE8', '#C8BCAE', 'ine'), ac: T('#FFFFFF', '#FAF6F0', '#DDD3C6', 'ineA'), ic: '#F3B8B5', burun: '#B46A6E',
      leke: '#946247', agiz: T('#FFD3D3', '#F2A9AA', '#C77B7E', 'ineB'), boynuz: T('#FFF9E8', '#EEDDB5', '#BFA676', 'ineH'),
      ayak: T('#8E6E60', '#62493E', '#3E2D26', 'ineF'), r: 44, hy: -116, brx: 36, bry: 39, gy: -46, ex: 17, ey: -6, er: 8 }
  };
  var SES = { kedi: 'miyav', ordek: 'vak', kurbaga: 'vrak', fare: 'cik', ayi: 'homur', tavsan: 'hop', kirpi: 'hisir', tilki: 'tiss',
    marti: 'gak', kaplumbaga: 'tok', baykus: 'huhu', sincap: 'cit', kuzu: 'mee', inek: 'moo' };
  var KANAT = { ordek: 1, marti: 1, baykus: 1 }, ELO = 1.3;
  // sincap kuyruğu: [x, y, yarıçap] (kuyruk çerçevesinde; kökten kıvrık uca)
  var SINQ = (function () {
    var C = [[[4, 0], [-34, 2], [-46, -36], [-42, -70]], [[-42, -70], [-38, -104], [-4, -116], [8, -98]], [[8, -98], [14, -88], [4, -80], [-4, -86]]];
    var out = [], k, u, a, b, c, d, i;
    for (k = 0; k < C.length; k++) for (i = (k ? 1 : 0); i <= 6; i++) {
      u = i / 6; a = (1 - u) * (1 - u) * (1 - u); b = 3 * u * (1 - u) * (1 - u); c = 3 * u * u * (1 - u); d = u * u * u;
      var x = a * C[k][0][0] + b * C[k][1][0] + c * C[k][2][0] + d * C[k][3][0], y = a * C[k][0][1] + b * C[k][1][1] + c * C[k][2][1] + d * C[k][3][1];
      var w = (k * 6 + i) / 18;
      out.push([x, y, 13 + 9 * Math.sin(min(1, w * 1.25) * PI) - w * 6]);
    }
    return out;
  })();
  var SINY = null;
  function kuyrukYol() {
    var Q = SINQ, n = Q.length, L = [], R = [], i, p = new Path2D();
    for (i = 0; i < n; i++) {
      var a = Q[max(0, i - 1)], b = Q[min(n - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.sqrt(dx * dx + dy * dy) || 1;
      var nx = dy / l, ny = -dx / l, r = Q[i][2], tuy = (i % 2) ? 1.1 : 1;   // dış kenarda hafif tüy dalgası
      L.push([Q[i][0] + nx * r * tuy, Q[i][1] + ny * r * tuy]); R.push([Q[i][0] - nx * r, Q[i][1] - ny * r]);
    }
    p.moveTo(R[0][0], R[0][1]); p.lineTo(L[0][0], L[0][1]);
    for (i = 1; i < n; i++) p.quadraticCurveTo(L[i - 1][0], L[i - 1][1], (L[i - 1][0] + L[i][0]) / 2, (L[i - 1][1] + L[i][1]) / 2);
    var e = Q[n - 1];
    p.lineTo(L[n - 1][0], L[n - 1][1]);
    p.arc(e[0], e[1], e[2], Math.atan2(L[n - 1][1] - e[1], L[n - 1][0] - e[0]), Math.atan2(R[n - 1][1] - e[1], R[n - 1][0] - e[0]), false);
    for (i = n - 1; i > 0; i--) p.quadraticCurveTo(R[i][0], R[i][1], (R[i][0] + R[i - 1][0]) / 2, (R[i][1] + R[i - 1][1]) / 2);
    p.closePath();
    return p;
  }

  // beyaz türlerde açık zeminde kaybolmasın diye sıcak ince kenar
  var BEYAZ = { tavsan: 1, ordek: 1, marti: 1, kuzu: 1, inek: 1 };
  // ipucu renkleri dışında kalan "elindeki" renkleri
  var BALON = T('#F3B7EA', '#CF7DD3', '#8E4E9E', 'balon'), KULAH = T('#F6D29A', '#DDA35E', '#A86E35', 'kulah'),
    TOP1 = T('#FFE1EA', '#F7A8C0', '#D2738F', 'dnd1'), TOP2 = T('#FFFDF4', '#F8EBCB', '#D6C29A', 'dnd2'),
    PAPA = T('#FFFFFF', '#F7F4EC', '#D4CBB7', 'papa'), GOBEK = T('#FFE9A6', '#F2BE4E', '#C48A24', 'gobek'), SAP = '#6E9B5A';
  var BUYUK = 250 / 170;

  /* ---------- poz hesabı (tek nesne, her karede yeniden doldurulur) ---------- */
  var P = { by: 0, sx: 1, sy: 1, lean: 0, hx: 0, hy: 0, ht: 0, lookX: 0, lookY: 0, armL: 0.15, armR: 0.15, eye: 0, blink: 0,
    mouth: 0, blush: 0.4, fLx: 0, fLy: 0, fRx: 0, fRy: 0, tailA: 0, earA: 0, kas: 0, agizTip: 0 };
  function faz(s) {
    var h = 7, a = s.tur || '', b = s.id || '', i;
    for (i = 0; i < a.length; i++) h = (h * 31 + a.charCodeAt(i)) % 9973;
    for (i = 0; i < b.length; i++) h = (h * 37 + b.charCodeAt(i)) % 9973;
    return (h / 9973) * TAU;
  }
  function pozHesap(poz, k, t, ph, tur) {
    var br = sin(t * 2.3 + ph);
    P.by = 0; P.sy = 1 + 0.02 * br; P.sx = 1 - 0.012 * br;
    P.lean = 0.03 * sin(t * 0.8 + ph * 1.3);
    P.hx = 0; P.hy = br * 0.9; P.ht = 0.035 * sin(t * 0.6 + ph);
    P.lookX = 1.5 * sin(t * 0.37 + ph); P.lookY = 0;
    P.armL = 0.16 + 0.04 * br; P.armR = 0.16 + 0.04 * br;
    P.eye = 0; P.mouth = 0; P.blush = 0.38; P.kas = 0; P.agizTip = 0;
    P.fLx = 0; P.fLy = 0; P.fRx = 0; P.fRy = 0;
    P.tailA = sin(t * 1.7 + ph) * 0.22;
    var e = (t * 0.31 + ph * 0.5) % 1; P.earA = e < 0.07 ? sin(e / 0.07 * PI) * 0.3 : 0;
    var b = (t * 0.27 + ph * 0.37) % 1; P.blink = b < 0.05 ? sin(b / 0.05 * PI) : 0;
    var s, c;
    switch (poz) {
      case 'bekle':
        // meraklı bakınma: ara sıra bir yana bakıp geri döner; hız ve yön her şüpheliye göre farklı (komşular eş zamanlı oynamaz)
        var gh = t * (0.16 + 0.07 * ph / TAU) + ph * 0.7, gu = gh % 1, gd = (Math.floor(gh) + Math.floor(ph * 3)) % 3;
        if (gu < 0.3) {
          s = sin(gu / 0.3 * PI); s = s * s * (3 - 2 * s);
          if (gd === 2) { P.lookY += -2.2 * s; P.ht += 0.05 * s * (ph > PI ? 1 : -1); }   // yukarı, kuşa bakar gibi
          else { c = gd ? 1 : -1; P.lookX += 4.5 * s * c; P.ht += 0.07 * s * c; P.hx += 1.5 * s * c; }
        }
        // Her hayvanın kendine özel küçük bir alışkanlığı var.
        // Ayaklar sabit; hareket ipucunu örtecek kadar yükselmez.
        var an=(t*.154+ph*.41)%1;
        if(an>.44 && an<.76){
          var u=(an-.44)/.32, agir=sin(PI*u)*sin(PI*u), hizli=sin(6*PI*u)*agir;
          if(tur==='ordek'){
            P.armL+=agir*.85+hizli*.36; P.armR=P.armL;
            P.ht+=hizli*.094; P.mouth+=agir*.31;
          }else if(tur==='kedi'){
            P.armL-=agir*.92; P.ht-=agir*.13; P.lookY+=agir*1.6;
            P.tailA+=hizli*.25;
          }else if(tur==='tavsan'){
            P.earA+=hizli*.24; P.hy+=hizli*1.9; P.lookY-=agir*1.8;
          }else if(tur==='tilki'){
            P.tailA+=hizli*.35; P.lean+=agir*.053; P.ht+=agir*.095;
          }else if(tur==='ayi'){
            P.armL-=agir*1.13;P.armR-=agir*.99;
            P.sy+=agir*.03; P.mouth+=agir*.31;
          }else if(tur==='kurbaga'){
            P.sy-=agir*.074; P.sx+=agir*.067; P.armR+=agir*.44;
          }else if(tur==='marti'){          // kanatlarını açıp silkeler
            P.armL+=agir*.7+hizli*.2; P.armR=P.armL; P.lookY-=agir*1.4;
          }else if(tur==='baykus'){         // başını yavaşça yana çevirip geri getirir
            P.ht+=agir*.24*(ph>PI?1:-1); P.lookX+=agir*3.5*(ph>PI?1:-1); P.blink=max(P.blink,agir>.85?(agir-.85)/.15:0);
          }else if(tur==='sincap'){         // kuyruğunu sallar, burnunu oynatır
            P.tailA+=hizli*.3; P.armL-=agir*.6; P.armR-=agir*.6; P.hy+=hizli*1.2;
          }else if(tur==='kuzu'){           // kulak sallar, hafif sekerek yaylanır
            P.earA+=hizli*.35; P.by-=agir*4; P.mouth+=agir*.2;
          }else if(tur==='inek'){           // geviş getirir gibi ağız oynatır, başını eğer
            P.mouth+=max(0,hizli)*.35; P.ht+=agir*.08; P.earA+=hizli*.2;
          }else if(tur==='kaplumbaga'){     // ağır ağır başını sallar
            P.hy+=agir*3; P.ht+=hizli*.05; P.lookY+=agir*1.2;
          }else{
            P.armR-=agir*.68; P.lookY-=agir*1.6; P.ht+=hizli*.086;
          }
        }
        break;
      case 'gel':
        if (k < 0.999) {
          var hk = (k * 2) % 1, son = k > 0.85 ? (1 - k) / 0.15 : 1, ez = 1 - hk;
          s = sin(hk * PI);
          P.by = -s * 30 * (1 - k * 0.3);
          // iniş anında yumuşak ezilme (son karede sönerek bekle'ye geçer; sıçrama/pat yok)
          var ezil = (hk < 0.18 ? 1 - hk / 0.18 : (ez < 0.12 ? 1 - ez / 0.12 : 0)) * son;
          P.sy = 1 + 0.08 * s - 0.11 * ezil; P.sx = 1 - 0.05 * s + 0.09 * ezil;
          P.armL = P.armR = 0.16 + s * 1.1 * son; P.eye = s > 0.3 ? 1 : 0; P.mouth = 0.35 * s;
          P.fLy = P.fRy = -s * 4; P.tailA += s * 0.4;
        }
        break;
      case 'selam':
        P.armR = 2.55 + 0.38 * sin(t * 9); P.armL = 0.25;
        P.lean = -0.04; P.ht = 0.08 + 0.03 * sin(t * 4.5); P.eye = 1; P.mouth = 0.45; P.blush = 0.55;
        P.by = -abs(sin(t * 4.5)) * 2;
        break;
      case 'hayir':
        // dostça "ben değilim!": gülümseyerek başını sallar, eliyle tatlı bir "yok yok" yapar
        c = sin(k * PI); s = sin(k * PI * 6);
        P.hx = s * 4 * c; P.ht = s * 0.1 * c; P.lookX = s * 4 * c;
        P.armL = 0.2; P.armR = 0.16 + c * (1.35 + 0.3 * sin(k * PI * 8)); P.mouth = 0; P.eye = 0; P.blink = 0;
        P.blush = 0.55; P.lean = -0.03 * c;
        break;
      case 'utan':
        P.blush = 1; P.eye = 2; P.lookY = 4; P.lookX = -2; P.ht = 0.14 + 0.03 * sin(t * 1.5); P.hy = 3;
        P.armL = P.armR = -0.42; P.kas = 1; P.agizTip = 2;
        P.lean = 0.05 * sin(t * 1.4);
        s = sin(t * 5.5); P.fRx = s * 4; P.fRy = -abs(s) * 3.5;
        break;
      case 'sevin':
        s = abs(sin(t * 6.3)); P.by = -s * 24; P.sy = 0.93 + 0.12 * s; P.sx = 1.05 - 0.07 * s;
        P.armL = P.armR = 2.55 + 0.22 * sin(t * 12.6); P.eye = 1; P.mouth = 0.85; P.blush = 0.75;
        P.fLy = P.fRy = -s * 3; P.tailA = sin(t * 12) * 0.45; P.ht = 0.05 * sin(t * 6.3);
        break;
      case 'yuru':
        P.lookX = 6;
        if (tur === 'tavsan' || tur === 'kurbaga' || tur === 'sincap' || tur === 'kuzu') {
          s = abs(sin(t * 7)); P.by = -s * 17; P.sy = 0.93 + 0.1 * s; P.sx = 1.04 - 0.06 * s;
          P.armL = P.armR = 0.3 + s * 0.6; P.fLy = P.fRy = -s * 3;
        } else if (tur === 'kaplumbaga') {   // ağır, tatlı adımlar
          s = sin(t * 5); P.by = -abs(s) * 2.5; P.lean = 0.03 + s * 0.03;
          P.fLy = -max(0, s) * 5; P.fRy = -max(0, -s) * 5; P.armL = 0.2 + 0.25 * s; P.armR = 0.2 - 0.25 * s;
        } else if (tur === 'ordek' || tur === 'marti') {
          s = sin(t * 8); P.lean = s * 0.13; P.by = -abs(s) * 3;
          P.fLy = -max(0, s) * 7; P.fRy = -max(0, -s) * 7; P.armL = 0.35 + 0.25 * max(0, s); P.armR = 0.35 + 0.25 * max(0, -s);
          P.tailA = s * 0.4;
        } else {
          s = sin(t * 9); P.by = -abs(s) * 4.5; P.lean = 0.06;
          P.fLy = -max(0, s) * 7; P.fRy = -max(0, -s) * 7; P.fLx = s * 3; P.fRx = -s * 3;
          P.armL = 0.15 + 0.45 * s; P.armR = 0.15 - 0.45 * s; P.tailA = sin(t * 9) * 0.3;
        }
        break;
      case 'konus':
        s = 0.5 + 0.5 * sin(t * 15); P.mouth = 0.25 + 0.7 * s;
        P.by = -abs(sin(t * 7.5)) * 4; P.sy = 1 + 0.03 * s; P.ht = 0.07 * sin(t * 3.7) - 0.04; P.lookY = -1;
        P.armR = 0.55 + 0.2 * s; P.armL = 0.3; P.blush = 0.5;
        break;
    }
  }

  /* ---------- parçalar ---------- */
  function ayakCiz(ctx, tur, sp) {
    for (var i = -1; i <= 1; i += 2) {
      var x = i * 13 + (i < 0 ? P.fLx : P.fRx), y = -6 + (i < 0 ? P.fLy : P.fRy);
      if (tur === 'ordek' || tur === 'marti') {
        var pa = tur === 'ordek' ? sp.gaga : sp.ayak;
        ctx.fillStyle = pa.d;
        ctx.beginPath(); ctx.moveTo(x - 4 * i, y - 5); ctx.lineTo(x + 14 * i, y + 3); ctx.quadraticCurveTo(x + 4 * i, y + 8, x - 8 * i, y + 4); ctx.closePath(); ctx.fill();
        ball(ctx, x + 2 * i, y + 1, 12, 5.5, pa);
        if (tur === 'marti') {   // perde: üç parmak arası ince çizgi
          ctx.strokeStyle = 'rgba(160,80,30,0.45)'; ctx.lineWidth = 1.4; ctx.beginPath();
          ctx.moveTo(x - 1 * i, y - 1); ctx.lineTo(x + 8 * i, y + 3); ctx.moveTo(x - 4 * i, y + 1); ctx.lineTo(x + 2 * i, y + 5); ctx.stroke();
        }
      } else if (tur === 'kurbaga') {
        ball(ctx, x + 4 * i, y + 1, 16, 6, sp.ayak);
        ball(ctx, x + 16 * i, y + 2, 4.2, 4, sp.ayak); ball(ctx, x + 10 * i, y + 4, 4, 3.6, sp.ayak);
      } else if (tur === 'baykus') {   // üç yuvarlak parmak (pençe değil)
        ball(ctx, x - 6 * i, y + 1, 5, 5, sp.ayak); ball(ctx, x + 1 * i, y + 2, 5.2, 5.2, sp.ayak); ball(ctx, x + 8 * i, y + 1, 5, 5, sp.ayak);
      } else if (tur === 'kuzu' || tur === 'inek') {   // küçük toynak
        ball(ctx, x, y, tur === 'inek' ? 13 : 11.5, 7.5, sp.ayak);
        ctx.strokeStyle = 'rgba(30,20,15,0.5)'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(x + 1, y - 4); ctx.lineTo(x + 1, y + 6); ctx.stroke();
      } else {
        ball(ctx, x, y, tur === 'ayi' ? 14 : 12, 7.5, sp.ayak);
      }
    }
  }
  /* ---------- lastik çizme (gövdenin önüne çizilir; ayakların yerine) ---------- */
  function cizmeYol(ctx, x, y, i) {
    // tek çizmenin dış çizgisi (sap + ön burun + taban); (x,y) ayak noktası
    ctx.moveTo(x - 12, y - 33);
    ctx.lineTo(x + 12, y - 33);
    ctx.quadraticCurveTo(x + 13.5, y - 16, x + 13 + (i > 0 ? 3 : 0), y - 8);
    ctx.quadraticCurveTo(x + 17 + (i > 0 ? 3 : 0), y + 4, x + 6 * i, y + 5);
    ctx.lineTo(x - 6 * i, y + 5);
    ctx.quadraticCurveTo(x - 17 - (i < 0 ? 3 : 0), y + 4, x - 13 - (i < 0 ? 3 : 0), y - 8);
    ctx.quadraticCurveTo(x - 13.5, y - 16, x - 12, y - 33);
    ctx.closePath();
  }
  function cizmeCiz(ctx, c, parla) {
    for (var i = -1; i <= 1; i += 2) {
      var x = i * 15 + (i < 0 ? P.fLx : P.fRx), y = -6 + (i < 0 ? P.fLy : P.fRy);
      ctx.save();
      var gk = 'cz' + c.key, gr = GC[gk];
      if (!gr) { gr = ctx.createLinearGradient(-15, 0, 15, 0); gr.addColorStop(0, c.l); gr.addColorStop(0.45, c.b); gr.addColorStop(1, c.d); GC[gk] = gr; }
      ctx.translate(x, y);
      if (AYIR) { ctx.strokeStyle = AYIRK; ctx.lineWidth = 5; ctx.lineJoin = 'round'; ctx.beginPath(); cizmeYol(ctx, 0, 0, i); ctx.stroke(); }
      if (parla) parlaAc(ctx, parla, 22);
      // taban
      ctx.fillStyle = c.d; el(ctx, i * 1.5, 3.5, 17, 5); ctx.fill();
      parlaKapa(ctx);
      ctx.beginPath(); cizmeYol(ctx, 0, 0, i); ctx.fillStyle = gr; ctx.fill();
      // koyu taban şeridi
      ctx.fillStyle = c.d; ctx.beginPath(); ctx.moveTo(-16 - (i < 0 ? 3 : 0), 0); ctx.quadraticCurveTo(i * 1.5, 3, 16 + (i > 0 ? 3 : 0), 0);
      ctx.lineTo(15 + (i > 0 ? 3 : 0), 4.5); ctx.lineTo(-15 - (i < 0 ? 3 : 0), 4.5); ctx.closePath(); ctx.fill();
      // üst ağız (açık kenar + iç)
      ctx.fillStyle = c.l; el(ctx, 0, -33, 13, 4.6); ctx.fill();
      ctx.fillStyle = c.d; el(ctx, 0, -32.6, 9.5, 2.6); ctx.fill();
      // parlak şerit
      ctx.fillStyle = 'rgba(255,255,255,0.42)'; ctx.beginPath(); ctx.moveTo(-8, -28); ctx.quadraticCurveTo(-9.5, -16, -8, -7);
      ctx.lineTo(-5, -7); ctx.quadraticCurveTo(-6, -16, -5, -28); ctx.closePath(); ctx.fill();
      ctx.restore();
    }
  }
  /* ---------- elindeki (sağ elde tutulur; dik kalır) ---------- */
  var HX = 0, HY = 0;
  function kolBoy(tur) { return KANAT[tur] ? 27 : (tur === 'kirpi' ? 18 : (tur === 'ayi' ? 27 : 24)); }
  function elYeri(tur, sp, ang) {
    var L = kolBoy(tur);
    HX = sp.brx * 0.8 + L * sin(ang); HY = sp.gy - sp.bry * 0.42 + L * cos(ang);
  }
  // balon: kafanın yan-üstünde süzülür; arkada çizilir (şapkayı örtmez), ip önde
  function balonYer(sp, t, ph) { return [sp.brx + 11 + sin(t * 1.3 + ph) * 2.5, sp.hy - sp.r - 22 + sin(t * 1.7 + ph) * 2]; }
  function balonCiz(ctx, sp, t, ph, parla) {
    var b = balonYer(sp, t, ph), bx = b[0], by = b[1];
    if (parla) parlaAc(ctx, parla, 24);
    ball(ctx, bx, by, 21, 25, BALON);
    parlaKapa(ctx);
    ctx.fillStyle = BALON.d; ctx.beginPath(); ctx.moveTo(bx - 4.5, by + 28.5); ctx.lineTo(bx + 4.5, by + 28.5); ctx.lineTo(bx, by + 23); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.6)'; el(ctx, bx - 8, by - 10, 4.5, 8, -0.4); ctx.fill();
    return [bx, by, 31];
  }
  function balonIp(ctx, hx, hy, sp, t, ph) {
    var b = balonYer(sp, t, ph), bx = b[0], by = b[1];
    // ip belirgin olsun: kalabalık sırada balonun kimin elinde olduğu ipten okunur
    ctx.strokeStyle = 'rgba(92,62,86,0.95)'; ctx.lineWidth = 2.6; ctx.lineCap = 'round'; ctx.beginPath();
    ctx.moveTo(hx, hy - 2); ctx.bezierCurveTo(hx + 6, hy - 30, bx - 8, by + 50, bx, by + 28); ctx.stroke();
  }
  function cicekCiz(ctx, hx, hy, t, ph, parla) {
    var fx = hx + 3, fy = hy - 34 + sin(t * 1.6 + ph) * 1, i;
    ctx.strokeStyle = SAP; ctx.lineWidth = 3.2; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(hx, hy + 6); ctx.quadraticCurveTo(hx + 4, hy - 16, fx, fy); ctx.stroke();
    ctx.fillStyle = SAP; ctx.beginPath(); ctx.ellipse(hx + 7, hy - 12, 6, 2.8, -0.6, 0, TAU); ctx.fill();
    ctx.save(); ctx.translate(fx, fy); ctx.rotate(sin(t * 1.1 + ph) * 0.12);
    if (parla) parlaAc(ctx, parla, 22);
    for (i = 0; i < 9; i++) { var a = i * TAU / 9; ball(ctx, cos(a) * 9.5, sin(a) * 9.5, 7.6, 4.2, PAPA, a); }
    parlaKapa(ctx);
    ball(ctx, 0, 0, 6.3, 6.3, GOBEK);
    ctx.restore();
    return [fx, fy, 22];
  }
  function dondurmaCiz(ctx, hx, hy, t, parla) {
    var cx = hx + 2, ty = hy - 6, gk = GC.kulah;
    ctx.save();
    if (parla) parlaAc(ctx, parla, 22);
    // külah
    if (!gk) { gk = ctx.createLinearGradient(-10, 0, 10, 0); gk.addColorStop(0, KULAH.l); gk.addColorStop(0.5, KULAH.b); gk.addColorStop(1, KULAH.d); GC.kulah = gk; }
    ctx.translate(cx, ty);
    ctx.fillStyle = gk; ctx.beginPath(); ctx.moveTo(-11, -16); ctx.lineTo(11, -16); ctx.lineTo(1, 14); ctx.quadraticCurveTo(0, 16, -1, 14); ctx.closePath(); ctx.fill();
    parlaKapa(ctx);
    ctx.save(); ctx.clip();
    ctx.strokeStyle = 'rgba(140,85,40,0.5)'; ctx.lineWidth = 1.4; ctx.beginPath();
    for (var i = -3; i <= 3; i++) { ctx.moveTo(i * 6 - 10, -18); ctx.lineTo(i * 6 + 10, 16); ctx.moveTo(i * 6 + 10, -18); ctx.lineTo(i * 6 - 10, 16); }
    ctx.stroke(); ctx.restore();
    // iki top
    ball(ctx, 0, -20, 12.5, 10, TOP2);
    ball(ctx, 0, -32, 11, 9.5, TOP1);
    ctx.fillStyle = TOP1.b; el(ctx, 5, -24, 3, 4.5); ctx.fill();           // akan damla
    ctx.fillStyle = 'rgba(255,255,255,0.65)'; el(ctx, -4, -35, 3.5, 2.4, -0.4); ctx.fill();
    ctx.restore();
    return [cx, ty - 12, 24];
  }
  // elindekini çizer (balonun kendisi ayrıca arkada çizilir); parlaklık için [x, y, yarıçap] döndürür
  function elindekiCiz(ctx, ne, tur, sp, t, ph, parla) {
    elYeri(tur, sp, P.armR);
    var hx = HX, hy = HY, r;
    if (ne === 'balon') { balonIp(ctx, hx, hy, sp, t, ph); r = null; }
    else if (ne === 'cicek' || ne === 'dondurma') {
      // iPad ölçeğinde de okunsun diye biraz iri (karakterin yarı genişliği + 38 içinde kalır)
      ctx.save(); ctx.translate(hx, hy); ctx.scale(ELO, ELO);
      if (ne === 'cicek') cicekCiz(ctx, 0, 0, t, ph, parla); else dondurmaCiz(ctx, 0, 0, t, parla);
      ctx.restore(); r = null;
    } else return null;
    // tutan pati önde (sapı kavrar)
    ball(ctx, hx, hy, 7, 6, elRenk(tur, sp));
    return r;
  }
  function elRenk(tur, sp) {
    if (tur === 'marti') return sp.kanat;
    if (KANAT[tur]) return sp.f;
    return (tur === 'kuzu' || tur === 'inek' || tur === 'fare' || tur === 'tilki' || tur === 'kirpi') ? sp.ayak : sp.f;
  }
  function kolCiz(ctx, tur, sp, side, ang) {
    var sxp = side * sp.brx * 0.8, syp = sp.gy - sp.bry * 0.42;
    ctx.save(); ctx.translate(sxp, syp); ctx.rotate(side > 0 ? -ang : ang);
    if (tur === 'ordek') {
      ball(ctx, 0, 12, 9.5, 17, sp.f, 0);
      ctx.strokeStyle = 'rgba(190,170,145,0.55)'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(-3, 16); ctx.lineTo(-1, 25); ctx.moveTo(3, 15); ctx.lineTo(3, 24); ctx.stroke();
    } else if (tur === 'marti') {   // açık gri, ucu sivrilen kanat; uçta koyu gri tüyler ve beyaz benek
      var gk = GC.marK;
      if (!gk) { gk = ctx.createLinearGradient(-10, 0, 10, 0); gk.addColorStop(0, sp.kanat.l); gk.addColorStop(0.55, sp.kanat.b); gk.addColorStop(1, sp.kanat.d); GC.marK = gk; }
      ctx.beginPath(); ctx.moveTo(-10, 2); ctx.bezierCurveTo(-12, 14, -8, 26, 0, 34); ctx.bezierCurveTo(8, 26, 12, 14, 10, 2);
      ctx.quadraticCurveTo(0, -6, -10, 2); ctx.closePath(); ctx.fillStyle = gk; ctx.fill();
      ctx.save(); ctx.clip();
      ctx.fillStyle = sp.uc.b; ctx.beginPath(); ctx.moveTo(-12, 24); ctx.quadraticCurveTo(0, 20, 12, 24); ctx.lineTo(12, 40); ctx.lineTo(-12, 40); ctx.closePath(); ctx.fill();
      ctx.restore();
      ctx.fillStyle = 'rgba(255,255,255,0.9)'; el(ctx, 0, 28.5, 2.2, 2); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.45)'; ctx.lineWidth = 1.5; ctx.lineCap = 'round'; ctx.beginPath();
      ctx.moveTo(-5, 10); ctx.quadraticCurveTo(-4, 16, -2, 21); ctx.moveTo(3, 9); ctx.quadraticCurveTo(4, 16, 3, 21); ctx.stroke();
    } else if (tur === 'baykus') {   // kahve kanat, açık tüy şeritleri
      ball(ctx, 0, 13, 10.5, 18, sp.f, 0);
      ctx.strokeStyle = 'rgba(255,236,205,0.55)'; ctx.lineWidth = 2; ctx.lineCap = 'round'; ctx.beginPath();
      ctx.moveTo(-5, 14); ctx.quadraticCurveTo(0, 17, 5, 14); ctx.moveTo(-5, 21); ctx.quadraticCurveTo(0, 24, 5, 21); ctx.stroke();
    } else {
      var L = tur === 'kirpi' ? 17 : (tur === 'ayi' ? 26 : 23), w = tur === 'kurbaga' ? 6.5 : (tur === 'ayi' ? 9.5 : 8);
      var c = (tur === 'tilki') ? sp.ayak : (tur === 'kirpi' ? sp.ayak : sp.f);
      if (tur === 'sincap') c = sp.f;
      ball(ctx, 0, L * 0.5, w, L * 0.5 + 3, c);
      ball(ctx, 0, L + 1, w + 1, w * 0.9, (tur === 'fare' || tur === 'kuzu' || tur === 'inek') ? sp.ayak : c);
      if (tur === 'kuzu') { ball(ctx, -3, L * 0.3, 5, 5, sp.f); ball(ctx, 3, L * 0.55, 5, 5, sp.f); }   // yünlü kol
    }
    ctx.restore();
  }
  function kuyrukCiz(ctx, tur, sp, t) {
    var x0 = -sp.brx * 0.62, y0 = sp.gy + sp.bry * 0.5;
    ctx.save(); ctx.translate(x0, y0); ctx.rotate(P.tailA * 0.6); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    if (tur === 'kedi') {
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.bezierCurveTo(-30, 6, -44, -16, -34, -44); ctx.quadraticCurveTo(-30, -56, -22, -54);
      ctx.strokeStyle = sp.f.d; ctx.lineWidth = 11; ctx.stroke();
      ctx.strokeStyle = sp.f.b; ctx.lineWidth = 8.5; ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,0.28)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-6, -1); ctx.bezierCurveTo(-28, 2, -40, -16, -33, -42); ctx.stroke();

    } else if (tur === 'tilki') {
      var gr = GC.tilT;
      if (!gr) { gr = ctx.createRadialGradient(-30, -40, 4, -26, -30, 50); gr.addColorStop(0, sp.f.l); gr.addColorStop(0.6, sp.f.b); gr.addColorStop(1, sp.f.d); GC.tilT = gr; }
      ctx.beginPath(); ctx.moveTo(4, 2); ctx.bezierCurveTo(-28, 14, -66, -6, -60, -50); ctx.bezierCurveTo(-58, -68, -42, -78, -30, -70);
      ctx.bezierCurveTo(-34, -40, -18, -16, 6, -12); ctx.closePath();
      ctx.fillStyle = gr; ctx.fill();
      ctx.save(); ctx.clip(); ball(ctx, -46, -68, 20, 17, sp.ac); ctx.restore();
    } else if (tur === 'fare') {
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.bezierCurveTo(-26, 10, -50, -2, -46, -26); ctx.bezierCurveTo(-42, -44, -22, -42, -26, -30);
      ctx.strokeStyle = sp.ayak.d; ctx.lineWidth = 4.5; ctx.stroke(); ctx.strokeStyle = sp.ayak.b; ctx.lineWidth = 3; ctx.stroke();
    } else if (tur === 'tavsan') {
      ball(ctx, -8, -6, 12, 11, sp.ac);
    } else if (tur === 'ordek') {
      ctx.fillStyle = sp.f.d; ctx.beginPath(); ctx.moveTo(4, -4); ctx.lineTo(-20, -26); ctx.lineTo(-12, -6); ctx.closePath(); ctx.fill();
      ctx.fillStyle = sp.f.b; ctx.beginPath(); ctx.moveTo(4, -2); ctx.lineTo(-17, -22); ctx.lineTo(-10, -3); ctx.closePath(); ctx.fill();
    } else if (tur === 'ayi') {
      ball(ctx, -3, -4, 8, 8, sp.f);
    } else if (tur === 'marti' || tur === 'baykus') {
      var kc = tur === 'marti' ? sp.uc : sp.f;
      ctx.fillStyle = kc.d; ctx.beginPath(); ctx.moveTo(6, -2); ctx.lineTo(-22, -20); ctx.lineTo(-24, -10); ctx.lineTo(-20, -2); ctx.lineTo(-8, 4); ctx.closePath(); ctx.fill();
      ctx.fillStyle = kc.b; ctx.beginPath(); ctx.moveTo(6, 0); ctx.lineTo(-18, -17); ctx.lineTo(-20, -8); ctx.lineTo(-6, 3); ctx.closePath(); ctx.fill();
    } else if (tur === 'kaplumbaga') {
      ball(ctx, -6, 4, 8, 5, sp.f, 0.4);
    } else if (tur === 'kuzu') {
      ball(ctx, -6, -4, 9, 8, sp.f); ball(ctx, -11, -10, 6, 6, sp.f);
    } else if (tur === 'inek') {
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.bezierCurveTo(-18, 6, -30, -4, -30, -26);
      ctx.strokeStyle = sp.f.d; ctx.lineWidth = 5; ctx.stroke(); ctx.strokeStyle = sp.f.b; ctx.lineWidth = 3.2; ctx.stroke();
      ball(ctx, -30, -31, 6, 8, T('#A57458', '#7E5038', '#553321', 'ineP'), 0.2);
    } else if (tur === 'sincap') {
      // kabarık, sırttan yükselip üstte kıvrılan kuyruk: eğrinin iki yanından yumuşak, hafif dalgalı tek parça biçim
      if (!SINY) SINY = kuyrukYol();
      var gs = GC.sinT;
      if (!gs) { gs = ctx.createRadialGradient(-36, -76, 8, -18, -54, 86); gs.addColorStop(0, sp.f.l); gs.addColorStop(0.55, sp.f.b); gs.addColorStop(1, sp.f.d); GC.sinT = gs; }
      ctx.fillStyle = gs; ctx.fill(SINY);
      ctx.strokeStyle = gs; ctx.lineWidth = 3; ctx.lineJoin = 'round'; ctx.stroke(SINY);
      // açık iç çizgi + birkaç tüy kıvrımı
      var Q = SINQ, j;
      ctx.strokeStyle = 'rgba(255,226,192,0.55)'; ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.beginPath();
      ctx.moveTo(Q[2][0] + 2, Q[2][1]);
      for (j = 3; j < Q.length - 2; j++) ctx.lineTo(Q[j][0] + 2, Q[j][1]);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(130,64,30,0.28)'; ctx.lineWidth = 1.6; ctx.beginPath();
      for (j = 3; j < Q.length - 4; j += 2) {
        var dx = Q[j + 1][0] - Q[j - 1][0], dy = Q[j + 1][1] - Q[j - 1][1], L = Math.sqrt(dx * dx + dy * dy) || 1, nx = dy / L, ny = -dx / L;
        ctx.moveTo(Q[j][0] + nx * Q[j][2] * 0.45, Q[j][1] + ny * Q[j][2] * 0.45); ctx.lineTo(Q[j][0] + nx * Q[j][2] * 0.8, Q[j][1] + ny * Q[j][2] * 0.8);
      }
      ctx.stroke();
    }
    ctx.restore();
  }
  // kirpi: başın ve omuzların arkasında dikenli pelerin (belde biter; yüz ve göbek yumuşak kalır)
  function dikenManto(ctx, sp) {
    var cy = sp.hy + 18, n = 15, a0 = PI * 0.86, a1 = PI * 2.14, i, a, R, u, uc;
    var gr = GC.kirM;
    if (!gr) { gr = ctx.createRadialGradient(-12, cy - 30, 8, 0, cy, 70); gr.addColorStop(0, sp.diken.l); gr.addColorStop(0.62, sp.diken.b); gr.addColorStop(1, sp.diken.d); GC.kirM = gr; }
    ctx.beginPath(); ctx.moveTo(cos(a0) * 34, cy + sin(a0) * 40 + 8);
    for (i = 0; i <= n * 2; i++) {
      a = a0 + (a1 - a0) * i / (n * 2); u = i / (n * 2); uc = sin(u * PI);       // uçlara doğru dikenler kısalır
      R = (i % 2) ? 50 + 15 * uc : 46 + 4 * uc;
      ctx.lineTo(cos(a) * R * 1.02, cy + sin(a) * R * 0.95);
    }
    ctx.lineTo(cos(a1) * 34, cy + sin(a1) * 40 + 8); ctx.closePath();
    ctx.fillStyle = gr; ctx.fill();
    ctx.strokeStyle = gr; ctx.lineWidth = 4; ctx.lineJoin = 'round'; ctx.stroke();     // uçlar yumuşasın
    ctx.strokeStyle = 'rgba(255,236,210,0.28)'; ctx.lineWidth = 1.6; ctx.lineCap = 'round'; ctx.beginPath();
    for (i = 1; i < 10; i++) { a = a0 + (a1 - a0) * i / 10; ctx.moveTo(cos(a) * 38, cy + sin(a) * 36); ctx.lineTo(cos(a) * 54, cy + sin(a) * 51); }
    ctx.stroke();
  }

  // kaplumbağa: gövdenin arkasında kubbe kabuk (yanlardan ve omuzlardan görünür)
  function kabukCiz(ctx, sp) {
    var cx = 0, cy = sp.gy - 6, rx = sp.brx + 15, ry = sp.bry + 16, i, a;
    var gr = GC.kapK;
    if (!gr) { gr = ctx.createRadialGradient(-14, cy - 30, 6, 0, cy, rx * 1.15); gr.addColorStop(0, sp.kabuk.l); gr.addColorStop(0.6, sp.kabuk.b); gr.addColorStop(1, sp.kabuk.d); GC.kapK = gr; }
    // kenar pulları (dalgalı kenar)
    ctx.fillStyle = sp.kabuk.d; ctx.beginPath();
    for (i = 0; i <= 28; i++) { a = i / 28 * TAU; var R = 1 + ((i % 2) ? 0.06 : 0); ctx.lineTo(cx + cos(a) * (rx + 4) * R, cy + sin(a) * (ry + 4) * R); }
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = gr; el(ctx, cx, cy, rx, ry); ctx.fill();
    // altıgen desen izleri (açık çizgiler)
    ctx.save(); el(ctx, cx, cy, rx, ry); ctx.clip();
    ctx.strokeStyle = 'rgba(255,235,190,0.5)'; ctx.lineWidth = 3; ctx.lineJoin = 'round'; ctx.beginPath();
    for (i = 0; i < 6; i++) {
      a = -PI / 2 + i * TAU / 6;
      var px = cx + cos(a) * rx * 0.62, py = cy - 4 + sin(a) * ry * 0.62;
      ctx.moveTo(px + 13, py); for (var j = 1; j <= 6; j++) { var b = j * TAU / 6; ctx.lineTo(px + cos(b) * 13, py + sin(b) * 12); }
    }
    ctx.stroke();
    ctx.restore();
    ctx.strokeStyle = 'rgba(255,240,205,0.35)'; ctx.lineWidth = 2.5; el(ctx, cx, cy, rx - 4, ry - 4); ctx.stroke();
  }
  // kuzu: gövde dış çizgisi boyunca bukleler
  function bukleler(ctx, c, cx, cy, rx, ry, n, br) {
    for (var i = 0; i < n; i++) {
      var a = i / n * TAU + 0.2;
      ball(ctx, cx + cos(a) * rx, cy + sin(a) * ry, br, br * 0.92, c);
    }
  }
  // inek: kahve benekler (verilen elipsin içinde kalır)
  function benekler(ctx, sp, cx, cy, rx, ry, liste) {
    ctx.save(); el(ctx, cx, cy, rx, ry); ctx.clip(); ctx.fillStyle = sp.leke;
    for (var i = 0; i < liste.length; i += 4) {
      var x = cx + liste[i] * rx, y = cy + liste[i + 1] * ry, w = liste[i + 2] * rx, h = liste[i + 3] * ry;
      ctx.beginPath(); ctx.moveTo(x - w, y);
      ctx.bezierCurveTo(x - w, y - h * 1.1, x - w * 0.1, y - h * 1.2, x + w * 0.3, y - h * 0.9);
      ctx.bezierCurveTo(x + w * 1.2, y - h * 0.7, x + w * 1.1, y + h * 0.4, x + w * 0.6, y + h * 0.8);
      ctx.bezierCurveTo(x, y + h * 1.25, x - w * 1.05, y + h * 0.8, x - w, y);
      ctx.fill();
    }
    ctx.fillStyle = 'rgba(255,255,255,0.12)'; el(ctx, cx - rx * 0.3, cy - ry * 0.4, rx * 0.4, ry * 0.25, -0.4); ctx.fill();
    ctx.restore();
  }

  /* Yeşil eşya yeşil tende (kurbağa, kaplumbağa) kaybolmasın: eşyanın çevresine ince krem kenar (AYIR). */
  var AYIR = 0, AYIRK = 'rgba(255,249,228,0.95)';
  function ayirMi(tur, renk) { return renk === 'yesil' && (tur === 'kurbaga' || tur === 'kaplumbaga') ? 1 : 0; }
  /* ---------- şapka (birim: siper yarı genişliği = 1) ---------- */
  function sapkaCiz(ctx, c, w, parla) {
    ctx.save(); ctx.scale(w, w);
    if (AYIR) {
      ctx.strokeStyle = AYIRK; ctx.lineWidth = 0.16; ctx.lineJoin = 'round';
      el(ctx, 0, 0.02, 1, 0.27); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-0.62, 0); ctx.bezierCurveTo(-0.68, -0.56, -0.44, -0.9, 0, -0.9);
      ctx.bezierCurveTo(0.44, -0.9, 0.68, -0.56, 0.62, 0); ctx.stroke();
    }
    var gk = 'sd' + c.key, gr = GC[gk];
    if (!gr) { gr = ctx.createRadialGradient(-0.26, -0.66, 0.04, 0, -0.32, 0.86); gr.addColorStop(0, c.l); gr.addColorStop(0.55, c.b); gr.addColorStop(1, c.d); GC[gk] = gr; }
    if (parla) parlaAc(ctx, parla, 26);
    // siper (arka)
    ctx.fillStyle = c.d; el(ctx, 0, 0.02, 1, 0.27); ctx.fill();
    parlaKapa(ctx);
    ctx.fillStyle = c.b; el(ctx, 0, -0.02, 0.96, 0.22); ctx.fill();
    // kubbe
    ctx.beginPath(); ctx.moveTo(-0.62, 0); ctx.bezierCurveTo(-0.68, -0.56, -0.44, -0.9, 0, -0.9);
    ctx.bezierCurveTo(0.44, -0.9, 0.68, -0.56, 0.62, 0); ctx.closePath();
    ctx.fillStyle = gr; ctx.fill();
    // bant
    ctx.beginPath(); ctx.moveTo(-0.628, -0.03); ctx.quadraticCurveTo(0, 0.08, 0.628, -0.03); ctx.lineTo(0.648, -0.25);
    ctx.quadraticCurveTo(0, -0.15, -0.648, -0.25); ctx.closePath(); ctx.fillStyle = c.d; ctx.fill();
    // siper (ön yarı)
    ctx.fillStyle = c.b; ctx.beginPath(); ctx.ellipse(0, -0.02, 0.96, 0.22, 0, 0, PI); ctx.lineTo(-0.96, -0.02);
    ctx.ellipse(0, 0.02, 1, 0.27, 0, PI, 0, true); ctx.fill();
    ctx.fillStyle = c.d; ctx.beginPath(); ctx.ellipse(0, 0.02, 1, 0.27, 0, 0, PI); ctx.ellipse(0, -0.005, 0.97, 0.235, 0, PI, 0, true); ctx.fill();
    // parlaklık
    ctx.fillStyle = 'rgba(255,255,255,0.38)'; el(ctx, -0.3, -0.6, 0.11, 0.2, -0.55); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.22)'; el(ctx, -0.55, 0.06, 0.2, 0.05, 0.1); ctx.fill();
    ctx.restore();
  }
  /* ---------- atkı ---------- */
  function atkiCiz(ctx, c, ny, w, t, ph, parla) {
    ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    if (AYIR) {
      ctx.strokeStyle = AYIRK; ctx.lineWidth = 21.5;
      ctx.beginPath(); ctx.moveTo(-w, ny - 5); ctx.quadraticCurveTo(0, ny + 13, w, ny - 5); ctx.stroke();
    }
    if (parla) parlaAc(ctx, parla, 24);
    ctx.strokeStyle = c.d; ctx.lineWidth = 16;
    ctx.beginPath(); ctx.moveTo(-w, ny - 5); ctx.quadraticCurveTo(0, ny + 13, w, ny - 5); ctx.stroke();
    parlaKapa(ctx);
    ctx.strokeStyle = c.b; ctx.lineWidth = 12.5;
    ctx.beginPath(); ctx.moveTo(-w, ny - 6.5); ctx.quadraticCurveTo(0, ny + 11, w, ny - 6.5); ctx.stroke();
    ctx.strokeStyle = c.l; ctx.lineWidth = 3.5; ctx.globalAlpha *= 0.75;
    ctx.beginPath(); ctx.moveTo(-w * 0.8, ny - 9.5); ctx.quadraticCurveTo(-w * 0.2, ny + 1, w * 0.2, ny + 1); ctx.stroke();
    ctx.globalAlpha /= 0.75;
    // örgü izleri
    ctx.strokeStyle = c.d; ctx.lineWidth = 1.6; ctx.globalAlpha *= 0.55; ctx.beginPath();
    for (var i = -4; i <= 4; i++) {
      var u = (i + 5) / 10, yy = ny - 5 + 36 * u * (1 - u), xx = -w + 2 * w * u;
      ctx.moveTo(xx, yy - 4); ctx.lineTo(xx + 1, yy + 4);
    }
    ctx.stroke(); ctx.globalAlpha /= 0.55;
    // sarkan uç
    var sw = sin(t * 1.8 + ph) * 0.07;
    ctx.save(); ctx.translate(w * 0.42, ny + 2); ctx.rotate(0.14 + sw);
    if (AYIR) { ctx.strokeStyle = AYIRK; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-7, 0); ctx.lineTo(7, 0); ctx.lineTo(7.5, 30); ctx.lineTo(-6.5, 30); ctx.closePath(); ctx.stroke(); }
    if (parla) parlaAc(ctx, parla, 20);
    ctx.fillStyle = c.d; ctx.beginPath(); ctx.moveTo(-7, 0); ctx.lineTo(7, 0); ctx.lineTo(7.5, 30); ctx.lineTo(-6.5, 30); ctx.closePath(); ctx.fill();
    parlaKapa(ctx);
    ctx.fillStyle = c.b; ctx.beginPath(); ctx.moveTo(-6, 0); ctx.lineTo(5, 0); ctx.lineTo(5.5, 29); ctx.lineTo(-5.5, 29); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = c.d; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-6, 13); ctx.lineTo(6, 13); ctx.moveTo(-6, 20); ctx.lineTo(6.5, 20); ctx.stroke();
    ctx.lineWidth = 2.2; ctx.beginPath();
    for (var j = -1; j <= 1; j++) { ctx.moveTo(j * 4.2, 30); ctx.lineTo(j * 4.6 + sw * 20, 37); }
    ctx.stroke();
    ctx.restore();
    // düğüm
    ball(ctx, w * 0.42, ny + 3, 7.5, 6.5, c);
    ctx.restore();
  }
  /* ---------- gözlük ---------- */
  function gozlukCiz(ctx, x1, x2, y, R, lw, parla) {
    ctx.save(); ctx.lineCap = 'round';
    ctx.fillStyle = 'rgba(235,245,255,0.36)';
    el(ctx, x1, y, R, R * 0.94); ctx.fill(); el(ctx, x2, y, R, R * 0.94); ctx.fill();
    // açık renk alt kenar: koyu yüzde (ayı) de çerçeve okunsun
    ctx.strokeStyle = 'rgba(255,244,222,0.7)'; ctx.lineWidth = lw * 2.1;
    el(ctx, x1, y, R, R * 0.94); ctx.stroke(); el(ctx, x2, y, R, R * 0.94); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x1 + R * 0.9, y - R * 0.28); ctx.quadraticCurveTo((x1 + x2) / 2, y - R * 0.8, x2 - R * 0.9, y - R * 0.28); ctx.stroke();
    if (parla) parlaAc(ctx, parla, 22);
    ctx.strokeStyle = '#3C2A3C'; ctx.lineWidth = lw;
    el(ctx, x1, y, R, R * 0.94); ctx.stroke(); el(ctx, x2, y, R, R * 0.94); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x1 + R * 0.9, y - R * 0.28); ctx.quadraticCurveTo((x1 + x2) / 2, y - R * 0.8, x2 - R * 0.9, y - R * 0.28);
    ctx.moveTo(x1 - R, y - R * 0.1); ctx.lineTo(x1 - R - lw * 1.6, y - R * 0.3);
    ctx.moveTo(x2 + R, y - R * 0.1); ctx.lineTo(x2 + R + lw * 1.6, y - R * 0.3); ctx.stroke();
    parlaKapa(ctx);
    ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = lw * 0.55;
    ctx.beginPath(); ctx.arc(x1, y, R * 0.68, PI * 1.12, PI * 1.38); ctx.moveTo(x2 + R * 0.68 * cos(PI * 1.12), y + R * 0.68 * sin(PI * 1.12));
    ctx.arc(x2, y, R * 0.68, PI * 1.12, PI * 1.38); ctx.stroke();
    ctx.restore();
  }

  /* ---------- yüz ---------- */
  function gozCiz(ctx, x, y, er) {
    if (P.eye === 1) {
      ctx.strokeStyle = GOZ; ctx.lineWidth = er * 0.42; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.arc(x, y + er * 0.55, er * 0.85, PI * 1.13, PI * 1.87); ctx.stroke(); return;
    }
    var ac = 1 - P.blink, dy = 0;
    if (P.eye === 2) { ac *= 0.55; dy = er * 0.35; }
    if (ac < 0.22) {
      ctx.strokeStyle = GOZ; ctx.lineWidth = er * 0.36; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.arc(x, y - er * 0.2 + dy, er * 0.8, PI * 0.18, PI * 0.82); ctx.stroke(); return;
    }
    ctx.fillStyle = GOZ; el(ctx, x, y + dy, er * 0.8, er * ac); ctx.fill();
    ctx.fillStyle = 'rgba(150,96,72,0.6)'; el(ctx, x, y + dy + er * 0.48 * ac, er * 0.52, er * 0.34 * ac); ctx.fill();
    if (P.eye === 2) {
      ctx.fillStyle = 'rgba(255,255,255,0.95)'; el(ctx, x - er * 0.3, y + dy - er * 0.2, er * 0.22, er * 0.2); ctx.fill();
    } else if (ac > 0.5) {
      ctx.fillStyle = '#FFFFFF'; el(ctx, x - er * 0.26, y - er * 0.4 * ac, er * 0.3, er * 0.3 * ac); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.8)'; el(ctx, x + er * 0.3, y + er * 0.38 * ac, er * 0.13, er * 0.13 * ac); ctx.fill();
    }
  }
  function agizCiz(ctx, x, y, w, tip) {
    ctx.strokeStyle = CIZGI; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.lineWidth = 2.2;
    if (P.mouth > 0.06) {
      var h = w * 0.55 * P.mouth + 1.5;
      ctx.fillStyle = '#7A3438'; ctx.beginPath(); ctx.moveTo(x - w * 0.55, y); ctx.quadraticCurveTo(x, y - 1.5, x + w * 0.55, y);
      ctx.quadraticCurveTo(x + w * 0.5, y + h * 1.6, x, y + h * 1.7); ctx.quadraticCurveTo(x - w * 0.5, y + h * 1.6, x - w * 0.55, y); ctx.fill();
      ctx.fillStyle = '#F08E8E'; el(ctx, x, y + h * 1.25, w * 0.32, h * 0.45); ctx.fill();
      return;
    }
    ctx.beginPath();
    if (P.agizTip === 2) { // utangaç dalga
      ctx.moveTo(x - w * 0.4, y + 2); ctx.quadraticCurveTo(x - w * 0.2, y, x, y + 2); ctx.quadraticCurveTo(x + w * 0.2, y + 4, x + w * 0.4, y + 2);
    } else if (tip === 'w') {
      ctx.moveTo(x - w * 0.55, y); ctx.quadraticCurveTo(x - w * 0.27, y + w * 0.4, x, y); ctx.quadraticCurveTo(x + w * 0.27, y + w * 0.4, x + w * 0.55, y);
    } else {
      ctx.moveTo(x - w * 0.5, y); ctx.quadraticCurveTo(x, y + w * 0.5, x + w * 0.5, y);
    }
    ctx.stroke();
  }
  function biyik(ctx, x, y, s, renk) {
    ctx.strokeStyle = renk; ctx.lineWidth = 1.3; ctx.lineCap = 'round'; ctx.beginPath();
    for (var i = -1; i <= 1; i += 2) {
      ctx.moveTo(x + i * 10, y); ctx.lineTo(x + i * (10 + 15 * s), y - 4);
      ctx.moveTo(x + i * 10, y + 3); ctx.lineTo(x + i * (10 + 15 * s), y + 5);
    }
    ctx.stroke();
  }
  function kulakArka(ctx, tur, sp, r) {
    var i;
    if (tur === 'kedi' || tur === 'tilki') {
      var uz = tur === 'tilki' ? 0.9 : 0.66, gn = tur === 'tilki' ? 0.37 : 0.36;
      for (i = -1; i <= 1; i += 2) {
        ctx.save(); ctx.translate(i * r * 0.56, -r * 0.6); ctx.rotate(i * 0.3 + (i > 0 ? P.earA : 0));
        ctx.lineJoin = 'round';
        ctx.beginPath(); ctx.moveTo(-r * gn, r * 0.15); ctx.quadraticCurveTo(-r * 0.12, -r * uz * 0.7, 0, -r * uz); ctx.quadraticCurveTo(r * 0.12, -r * uz * 0.7, r * gn, r * 0.15); ctx.closePath();
        ctx.fillStyle = sp.f.b; ctx.fill(); ctx.strokeStyle = sp.f.b; ctx.lineWidth = 4; ctx.stroke();
        ctx.beginPath(); ctx.moveTo(-r * gn * 0.55, r * 0.08); ctx.quadraticCurveTo(-r * 0.06, -r * uz * 0.55, 0, -r * uz * 0.72); ctx.quadraticCurveTo(r * 0.06, -r * uz * 0.55, r * gn * 0.55, r * 0.08); ctx.closePath();
        ctx.fillStyle = sp.ic; ctx.fill();
        if (tur === 'tilki') {
          ctx.fillStyle = sp.ayak.b; ctx.beginPath(); ctx.moveTo(-r * 0.13, -r * uz * 0.62); ctx.quadraticCurveTo(-r * 0.04, -r * uz * 0.9, 0, -r * uz - 1.5);
          ctx.quadraticCurveTo(r * 0.04, -r * uz * 0.9, r * 0.13, -r * uz * 0.62); ctx.quadraticCurveTo(0, -r * uz * 0.68, -r * 0.13, -r * uz * 0.62); ctx.fill();
        }
        ctx.restore();
      }
    } else if (tur === 'fare') {
      for (i = -1; i <= 1; i += 2) {
        ctx.save(); ctx.translate(i * r * 0.78, -r * 0.66); ctx.rotate(i > 0 ? P.earA * 0.5 : 0);
        ball(ctx, 0, 0, r * 0.52, r * 0.5, sp.f); ball(ctx, i * -r * 0.04, r * 0.04, r * 0.35, r * 0.33, T('#FFD6D9', sp.ic, '#D98F98', 'farI'));
        ctx.restore();
      }
    } else if (tur === 'ayi') {
      for (i = -1; i <= 1; i += 2) { ball(ctx, i * r * 0.72, -r * 0.7, r * 0.3, r * 0.29, sp.f); ball(ctx, i * r * 0.72, -r * 0.68, r * 0.17, r * 0.16, sp.ac); }
    } else if (tur === 'sincap') {   // dik kulak, ucunda püskül
      for (i = -1; i <= 1; i += 2) {
        ctx.save(); ctx.translate(i * r * 0.5, -r * 0.68); ctx.rotate(i * 0.22 + (i > 0 ? P.earA : 0));
        ctx.beginPath(); ctx.moveTo(-r * 0.27, r * 0.15); ctx.quadraticCurveTo(-r * 0.22, -r * 0.45, 0, -r * 0.62); ctx.quadraticCurveTo(r * 0.22, -r * 0.45, r * 0.27, r * 0.15); ctx.closePath();
        ctx.fillStyle = sp.f.b; ctx.fill();
        ctx.beginPath(); ctx.moveTo(-r * 0.14, r * 0.08); ctx.quadraticCurveTo(-r * 0.1, -r * 0.3, 0, -r * 0.42); ctx.quadraticCurveTo(r * 0.1, -r * 0.3, r * 0.14, r * 0.08); ctx.closePath();
        ctx.fillStyle = sp.ic; ctx.fill();
        // püskül
        ctx.fillStyle = sp.f.d; ctx.beginPath(); ctx.moveTo(-r * 0.1, -r * 0.5);
        ctx.quadraticCurveTo(-r * 0.12, -r * 0.8, -r * 0.02, -r * 0.92); ctx.quadraticCurveTo(r * 0.02, -r * 0.78, r * 0.08, -r * 0.86);
        ctx.quadraticCurveTo(r * 0.1, -r * 0.66, r * 0.1, -r * 0.5); ctx.closePath(); ctx.fill();
        ctx.restore();
      }
    } else if (tur === 'kuzu') {   // yana sarkan yumuşak kulaklar
      for (i = -1; i <= 1; i += 2) {
        ctx.save(); ctx.translate(i * r * 0.82, -r * 0.18); ctx.rotate(i * (0.55 + P.earA * 0.6));
        ball(ctx, i * r * 0.3, 0, r * 0.42, r * 0.2, sp.ac);
        ctx.fillStyle = sp.ic; el(ctx, i * r * 0.32, r * 0.02, r * 0.28, r * 0.1); ctx.fill();
        ctx.restore();
      }
    } else if (tur === 'inek') {   // küçük boynuzlar + yana açık kulaklar
      for (i = -1; i <= 1; i += 2) {
        ctx.save(); ctx.translate(i * r * 0.42, -r * 0.78);
        for (var hk = 0; hk < 2; hk++) {
          var q = hk ? 0.78 : 1;
          ctx.beginPath(); ctx.moveTo(-r * 0.12 * q, r * 0.08); ctx.quadraticCurveTo((-r * 0.1 + i * r * 0.05) * q, -r * 0.18 * q, i * r * 0.13 * q, -r * 0.32 * q);
          ctx.quadraticCurveTo((r * 0.1 + i * r * 0.05) * q, -r * 0.12 * q, r * 0.12 * q, r * 0.08); ctx.closePath();
          ctx.fillStyle = hk ? sp.boynuz.l : sp.boynuz.d; ctx.fill();
        }
        ctx.fillStyle = 'rgba(255,255,255,0.55)'; el(ctx, -i * r * 0.03, -r * 0.06, r * 0.03, r * 0.09); ctx.fill();
        ctx.restore();
        ctx.save(); ctx.translate(i * r * 0.92, -r * 0.42); ctx.rotate(i * (0.25 + (i > 0 ? P.earA : 0)));
        ball(ctx, i * r * 0.18, 0, r * 0.34, r * 0.18, sp.f);
        ctx.fillStyle = sp.ic; el(ctx, i * r * 0.2, r * 0.02, r * 0.22, r * 0.09); ctx.fill();
        ctx.restore();
      }
    } else if (tur === 'baykus') {   // kulak tüyleri
      for (i = -1; i <= 1; i += 2) {
        ctx.save(); ctx.translate(i * r * 0.6, -r * 0.62); ctx.rotate(i * 0.45 + (i > 0 ? P.earA * 0.6 : 0));
        ctx.beginPath(); ctx.moveTo(-r * 0.24, r * 0.12); ctx.quadraticCurveTo(-r * 0.16, -r * 0.3, i * r * 0.06, -r * 0.58);
        ctx.quadraticCurveTo(r * 0.2, -r * 0.24, r * 0.26, r * 0.12); ctx.closePath();
        ctx.fillStyle = sp.f.d; ctx.fill();
        ctx.beginPath(); ctx.moveTo(-r * 0.12, r * 0.05); ctx.quadraticCurveTo(-r * 0.06, -r * 0.2, i * r * 0.04, -r * 0.4);
        ctx.quadraticCurveTo(r * 0.1, -r * 0.16, r * 0.14, r * 0.05); ctx.closePath();
        ctx.fillStyle = sp.f.b; ctx.fill();
        ctx.restore();
      }
    }
  }
  function tavsanKulak(ctx, sp, r, t, ph) {
    for (var i = -1; i <= 1; i += 2) {
      ctx.save(); ctx.translate(i * r * 0.34, -r * 0.72);
      ctx.rotate(i * 0.17 + (i > 0 ? P.earA * 1.3 : 0) + sin(t * 1.3 + ph + i) * 0.03 + P.ht * -0.5);
      ctx.fillStyle = BEYAZKENAR; el(ctx, 0, -r * 0.62 + 0.6, r * 0.25 + 2.2, r * 0.68 + 2.2); ctx.fill();
      ball(ctx, 0, -r * 0.62, r * 0.25, r * 0.68, sp.f);
      ctx.fillStyle = sp.ic; el(ctx, 0, -r * 0.6, r * 0.12, r * 0.5); ctx.fill();
      ctx.restore();
    }
  }
  function kirpiTepe(ctx, sp, r) {
    var gr = GC.kirT, n = 9, i, a, R, a0 = PI * 1.04, a1 = PI * 1.96;
    if (!gr) { gr = ctx.createRadialGradient(-r * 0.3, -r * 0.9, 3, 0, -r * 0.5, r * 1.3); gr.addColorStop(0, sp.diken.l); gr.addColorStop(0.6, sp.diken.b); gr.addColorStop(1, sp.diken.d); GC.kirT = gr; }
    ctx.beginPath(); ctx.moveTo(cos(a0) * r * 1.0, sin(a0) * r * 1.0);
    for (i = 1; i <= n * 2; i++) { a = a0 + (a1 - a0) * i / (n * 2); R = (i % 2) ? r * 1.3 : r * 1.04; ctx.lineTo(cos(a) * R, sin(a) * R); }
    ctx.quadraticCurveTo(r * 0.45, -r * 0.6, 0, -r * 0.32); ctx.quadraticCurveTo(-r * 0.45, -r * 0.6, cos(a0) * r, sin(a0) * r);
    ctx.closePath(); ctx.fillStyle = gr; ctx.lineJoin = 'round'; ctx.fill();
    ctx.strokeStyle = 'rgba(255,240,220,0.35)'; ctx.lineWidth = 1.5; ctx.lineCap = 'round'; ctx.beginPath();
    for (i = 0; i < 6; i++) { a = PI * (1.2 + i * 0.12); ctx.moveTo(cos(a) * r * 0.82, sin(a) * r * 0.82); ctx.lineTo(cos(a) * r * 1.1, sin(a) * r * 1.1); }
    ctx.stroke();
  }

  /* Baş: (0,0) baş merkezi. s: {sapka, gozluk}. */
  function basCiz(ctx, tur, sp, s, t, ph, vurgu, parla) {
    var r = sp.r, lx = P.lookX, ly = P.lookY, i;
    if ((vurgu && vurgu.tur)) {
      yumusak(ctx, 'isik', 0, -r * 0.1, r * 1.75, r * 1.6, parla);
    }
    if (tur !== 'tavsan' && tur !== 'kurbaga') kulakArka(ctx, tur, sp, r);
    if (tur === 'tavsan' && !s.sapka) tavsanKulak(ctx, sp, r, t, ph);
    // kafa (beyaz türlerde açık kaldırımda kaybolmasın diye yumuşak sıcak kenar)
    if (BEYAZ[tur]) { ctx.fillStyle = BEYAZKENAR; el(ctx, 0, 0.8, r * 1.04 + 2.6, r * 0.97 + 2.6); ctx.fill(); }
    if (tur === 'kurbaga') ball(ctx, 0, 0, r * 1.2, r * 0.86, sp.f);
    else if (tur === 'kirpi') ball(ctx, 0, 0, r * 1.02, r * 0.98, sp.f);
    else ball(ctx, 0, 0, r * 1.04, r * 0.97, sp.f);
    if (tur === 'tilki') {   // tek parça beyaz yüz maskesi: yanlarda kabarık yanak tüyü, burnun altında yumuşak çene
      ctx.save(); ctx.translate(lx * 0.5, 0); ctx.scale(r, r);
      ctx.beginPath(); ctx.moveTo(0, 0.16);
      ctx.bezierCurveTo(-0.1, 0.3, -0.3, 0.34, -0.5, 0.34);
      ctx.bezierCurveTo(-0.7, 0.34, -0.86, 0.36, -1.04, 0.46);
      ctx.bezierCurveTo(-0.94, 0.5, -0.92, 0.55, -0.96, 0.6);
      ctx.bezierCurveTo(-0.8, 0.64, -0.62, 0.86, 0, 0.88);
      ctx.bezierCurveTo(0.62, 0.86, 0.8, 0.64, 0.96, 0.6);
      ctx.bezierCurveTo(0.92, 0.55, 0.94, 0.5, 1.04, 0.46);
      ctx.bezierCurveTo(0.86, 0.36, 0.7, 0.34, 0.5, 0.34);
      ctx.bezierCurveTo(0.3, 0.34, 0.1, 0.3, 0, 0.16); ctx.closePath();
      ctx.fillStyle = plus(ctx, sp.ac); ctx.fill();
      ctx.restore();
    }
    if (tur === 'kirpi') kirpiTepe(ctx, sp, r);
    if (tur === 'kirpi') { for (i = -1; i <= 1; i += 2) { ball(ctx, i * r * 0.86, -r * 0.42, r * 0.2, r * 0.18, sp.ayak); ctx.fillStyle = sp.ic; el(ctx, i * r * 0.86, -r * 0.4, r * 0.1, r * 0.09); ctx.fill(); } }
    if (tur === 'kedi') {
      ctx.strokeStyle = 'rgba(105,92,84,0.5)'; ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.beginPath();
      ctx.moveTo(-7 + lx * 0.4, -r * 0.88); ctx.lineTo(-5 + lx * 0.5, -r * 0.62); ctx.moveTo(lx * 0.5, -r * 0.94); ctx.lineTo(lx * 0.6, -r * 0.64);
      ctx.moveTo(7 + lx * 0.4, -r * 0.88); ctx.lineTo(5 + lx * 0.5, -r * 0.62); ctx.stroke();
    }
    if (tur === 'kuzu') {   // yün başlık (tepede bukleler) + açık yüz
      for (i = 0; i < 7; i++) { var ka = PI * (1.08 + i * 0.14); ball(ctx, cos(ka) * r * 0.78, sin(ka) * r * 0.74 - r * 0.06, r * 0.27, r * 0.25, sp.f); }
      ball(ctx, 0, -r * 0.72, r * 0.3, r * 0.27, sp.f);
      ctx.save(); ctx.translate(lx * 0.4, 0);
      ball(ctx, 0, r * 0.14, r * 0.66, r * 0.72, sp.ac);
      ctx.restore();
    }
    if (tur === 'inek') {   // gözün çevresinde tatlı bir kahve leke + tepede minik perçem
      benekler(ctx, sp, 0, 0, r * 1.04, r * 0.97, [-0.55, -0.62, 0.32, 0.26, 0.8, 0.1, 0.24, 0.3]);
      ball(ctx, -3, -r * 0.88, 6, 5, T('#A57458', '#7E5038', '#553321', 'ineP'), -0.3); ball(ctx, 4, -r * 0.9, 5.5, 5, T('#A57458', '#7E5038', '#553321', 'ineP'), 0.3);
    }
    if (tur === 'baykus') {   // yüz diski: iki gözün çevresinde açık kalp biçimi
      ctx.save(); ctx.translate(lx * 0.5, 0);
      ball(ctx, -r * 0.4, -r * 0.06, r * 0.5, r * 0.52, sp.disk); ball(ctx, r * 0.4, -r * 0.06, r * 0.5, r * 0.52, sp.disk);
      ctx.strokeStyle = 'rgba(150,105,70,0.4)'; ctx.lineWidth = 2; ctx.beginPath();
      ctx.arc(-r * 0.4, -r * 0.06, r * 0.5, PI * 0.55, PI * 1.55); ctx.moveTo(r * 0.4 + r * 0.5 * cos(PI * 1.45), -r * 0.06 + r * 0.5 * sin(PI * 1.45));
      ctx.arc(r * 0.4, -r * 0.06, r * 0.5, PI * 1.45, PI * 2.45); ctx.stroke();
      ctx.restore();
    }
    if (tur === 'sincap') {   // açık yanak-ağız bölgesi
      ctx.save(); ctx.translate(lx * 0.6, 0);
      ball(ctx, 0, r * 0.34, r * 0.6, r * 0.42, sp.ac);
      ctx.restore();
    }
    if (tur === 'kaplumbaga') {   // tepede birkaç açık benek
      ctx.fillStyle = 'rgba(255,255,230,0.3)'; el(ctx, -r * 0.3, -r * 0.6, 4, 3); ctx.fill(); el(ctx, r * 0.12, -r * 0.72, 3.4, 2.6); ctx.fill(); el(ctx, r * 0.42, -r * 0.52, 3, 2.4); ctx.fill();
    }
    // gözler
    var ex = sp.ex, ey = sp.ey + ly, er = sp.er, gx1, gx2, gy;
    if (tur === 'kurbaga') {
      gx1 = -r * 0.55 + lx * 0.6; gx2 = r * 0.55 + lx * 0.6; gy = -r * 0.6 + ly * 0.5;
      ball(ctx, -r * 0.55, -r * 0.58, r * 0.38, r * 0.36, sp.f); ball(ctx, r * 0.55, -r * 0.58, r * 0.38, r * 0.36, sp.f);
      ball(ctx, gx1, gy, r * 0.27, r * 0.27, sp.ac); ball(ctx, gx2, gy, r * 0.27, r * 0.27, sp.ac);
    } else { gx1 = -ex + lx; gx2 = ex + lx; gy = ey; }
    if (tur === 'baykus') {   // iri göz: sıcak krem halka
      ball(ctx, gx1, gy, er * 1.45, er * 1.45, T('#FFFFFF', '#FFF3DA', '#E2C99E', 'bayG2')); ball(ctx, gx2, gy, er * 1.45, er * 1.45, T('#FFFFFF', '#FFF3DA', '#E2C99E', 'bayG2'));
    }
    // yanaklar
    var yx = tur === 'kurbaga' ? r * 0.7 : ex + 9, yy = tur === 'kurbaga' ? r * 0.12 : ey + er + 5;
    yumusak(ctx, 'yanak', -yx + lx, yy, 8, 5.5, P.blush); yumusak(ctx, 'yanak', yx + lx, yy, 8, 5.5, P.blush);
    gozCiz(ctx, gx1, gy, er); gozCiz(ctx, gx2, gy, er);
    if (P.kas) { // utangaç: yumuşak, yukarı kavisli kaşlar (üzgün eğik değil)
      ctx.strokeStyle = tur === 'ayi' || tur === 'kirpi' ? 'rgba(60,40,30,0.5)' : 'rgba(90,70,60,0.45)'; ctx.lineWidth = 2; ctx.lineCap = 'round'; ctx.beginPath();
      ctx.arc(gx1, gy - er * 0.2, er * 1.35, PI * 1.32, PI * 1.62); ctx.moveTo(gx2 + er * 1.35 * cos(PI * 1.38), gy - er * 0.2 + er * 1.35 * sin(PI * 1.38));
      ctx.arc(gx2, gy - er * 0.2, er * 1.35, PI * 1.38, PI * 1.68); ctx.stroke();
    }
    // ağız bölgesi
    var mx = lx * 0.85;
    if (tur === 'kedi') {
      ball(ctx, mx - 5.5, r * 0.36, 7.5, 6, sp.ac); ball(ctx, mx + 5.5, r * 0.36, 7.5, 6, sp.ac);
      biyik(ctx, mx, r * 0.36, 1, 'rgba(255,255,255,0.9)');
      ctx.fillStyle = sp.burun; ctx.strokeStyle = sp.burun; ctx.lineWidth = 2; ctx.lineJoin = 'round';
      ctx.beginPath(); ctx.moveTo(mx - 4, r * 0.24); ctx.lineTo(mx + 4, r * 0.24); ctx.lineTo(mx, r * 0.31); ctx.closePath(); ctx.fill(); ctx.stroke();
      agizCiz(ctx, mx, r * 0.36, 10, 'w');
    } else if (tur === 'tavsan') {
      ball(ctx, mx - 5, r * 0.36, 7, 5.5, sp.ac); ball(ctx, mx + 5, r * 0.36, 7, 5.5, sp.ac);
      if (P.mouth < 0.06) { ctx.fillStyle = '#FFFFFF'; ctx.strokeStyle = 'rgba(170,150,130,0.6)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.rect(mx - 3, r * 0.41, 6, 5); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(mx, r * 0.41); ctx.lineTo(mx, r * 0.41 + 5); ctx.stroke(); }
      ctx.fillStyle = sp.burun; el(ctx, mx, r * 0.25, 4, 3); ctx.fill();
      agizCiz(ctx, mx, r * 0.36, 9, 'w');
    } else if (tur === 'ordek') {
      var ag = P.mouth;
      if (ag > 0.06) {
        ctx.fillStyle = '#7A3438'; el(ctx, mx, r * 0.42 + ag * 5, r * 0.32, 3 + ag * 8); ctx.fill();
        ctx.fillStyle = '#F08E8E'; el(ctx, mx, r * 0.44 + ag * 9, r * 0.16, 1 + ag * 3); ctx.fill();
        ball(ctx, mx, r * 0.46 + ag * 13, r * 0.36, r * 0.12, sp.gaga);
      } else ball(ctx, mx, r * 0.44, r * 0.34, r * 0.11, sp.gaga);
      ball(ctx, mx, r * 0.32, r * 0.46, r * 0.17, sp.gaga);
      ctx.fillStyle = sp.gaga.d; el(ctx, mx - 4, r * 0.27, 1.6, 1.1); ctx.fill(); el(ctx, mx + 4, r * 0.27, 1.6, 1.1); ctx.fill();
      if (!s.sapka) {
        ctx.save(); ctx.translate(0, -r * 0.92); ctx.rotate(sin(t * 1.2 + ph) * 0.08);
        ball(ctx, -3, -4, 4, 8, sp.f, -0.4); ball(ctx, 3, -6, 4, 9, sp.f, 0.25); ball(ctx, 7, -2, 3, 6, sp.f, 0.8);
        ctx.restore();
      }
    } else if (tur === 'ayi') {
      ball(ctx, mx, r * 0.36, r * 0.4, r * 0.29, sp.ac);
      ball(ctx, mx, r * 0.25, 7.5, 5.5, T('#7A5A50', '#3A2823', '#1E1513', 'bur'));
      ctx.strokeStyle = CIZGI; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(mx, r * 0.33); ctx.lineTo(mx, r * 0.41); ctx.stroke();
      agizCiz(ctx, mx, r * 0.41, 11, 'u');
    } else if (tur === 'tilki') {
      ball(ctx, mx, r * 0.3, 5.5, 4.2, T('#7A5A50', '#3A2823', '#1E1513', 'bur'));
      agizCiz(ctx, mx, r * 0.44, 9, 'w');
      biyik(ctx, mx, r * 0.38, 0.6, 'rgba(120,90,70,0.45)');
    } else if (tur === 'kirpi') {
      ball(ctx, mx, r * 0.4, r * 0.34, r * 0.26, sp.ac);
      ball(ctx, mx, r * 0.28, 5.5, 4.5, T('#7A5A50', '#3A2823', '#1E1513', 'bur'));
      agizCiz(ctx, mx, r * 0.5, 8, 'u');
    } else if (tur === 'fare') {
      ball(ctx, mx, r * 0.38, r * 0.36, r * 0.25, sp.ac);
      biyik(ctx, mx, r * 0.35, 1, 'rgba(120,105,112,0.6)');
      ball(ctx, mx, r * 0.27, 4.6, 3.8, T('#FFC4CA', sp.burun, '#C9737D', 'farB'));
      agizCiz(ctx, mx, r * 0.39, 9, 'w');
    } else if (tur === 'kurbaga') {
      ctx.fillStyle = sp.f.d; el(ctx, mx - 5, r * 0.05, 1.8, 1.4); ctx.fill(); el(ctx, mx + 5, r * 0.05, 1.8, 1.4); ctx.fill();
      if (P.mouth > 0.06) {
        ctx.fillStyle = '#7A3438'; ctx.beginPath(); ctx.moveTo(mx - r * 0.5, r * 0.2); ctx.quadraticCurveTo(mx, r * 0.28, mx + r * 0.5, r * 0.2);
        ctx.quadraticCurveTo(mx, r * 0.3 + P.mouth * r * 0.5, mx - r * 0.5, r * 0.2); ctx.fill();
        ctx.fillStyle = '#F08E8E'; el(ctx, mx, r * 0.3 + P.mouth * r * 0.2, r * 0.18, P.mouth * r * 0.1 + 1); ctx.fill();
      } else {
        ctx.strokeStyle = '#4F6B42'; ctx.lineWidth = 2.6; ctx.lineCap = 'round'; ctx.beginPath();
        if (P.agizTip === 2) { ctx.moveTo(mx - r * 0.25, r * 0.26); ctx.quadraticCurveTo(mx, r * 0.33, mx + r * 0.25, r * 0.26); }
        else { ctx.moveTo(mx - r * 0.55, r * 0.18); ctx.quadraticCurveTo(mx, r * 0.5, mx + r * 0.55, r * 0.18); }
        ctx.stroke();
      }
    } else if (tur === 'marti') {   // sarı, sivri, ucu hafif kıvrık gaga
      var mg = P.mouth;
      if (mg > 0.06) {   // alt gaga aşağı açılır
        ctx.fillStyle = '#7A3438'; el(ctx, mx, r * 0.36 + mg * 4, r * 0.2, 2 + mg * 6); ctx.fill();
        ctx.fillStyle = sp.gaga.d; ctx.beginPath(); ctx.moveTo(mx - r * 0.2, r * 0.32); ctx.lineTo(mx + r * 0.2, r * 0.32); ctx.lineTo(mx + 1, r * 0.5 + mg * 10); ctx.closePath(); ctx.fill();
      }
      ctx.save(); ctx.translate(mx, r * 0.14);
      ctx.fillStyle = sp.gaga.d; ctx.beginPath(); ctx.moveTo(-r * 0.27, 0); ctx.quadraticCurveTo(0, -r * 0.1, r * 0.27, 0);
      ctx.quadraticCurveTo(r * 0.16, r * 0.24, r * 0.04, r * 0.44); ctx.quadraticCurveTo(0, r * 0.49, -r * 0.04, r * 0.44);
      ctx.quadraticCurveTo(-r * 0.16, r * 0.24, -r * 0.27, 0); ctx.closePath(); ctx.fill();
      ctx.fillStyle = sp.gaga.b; ctx.beginPath(); ctx.moveTo(-r * 0.22, -r * 0.01); ctx.quadraticCurveTo(0, -r * 0.08, r * 0.22, -r * 0.01);
      ctx.quadraticCurveTo(r * 0.12, r * 0.22, 0, r * 0.39); ctx.quadraticCurveTo(-r * 0.12, r * 0.22, -r * 0.22, -r * 0.01); ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.5)'; el(ctx, -r * 0.07, r * 0.06, r * 0.05, r * 0.1, 0.3); ctx.fill();
      ctx.fillStyle = sp.gaga.d; el(ctx, -4, r * 0.03, 1.5, 1); ctx.fill(); el(ctx, 4, r * 0.03, 1.5, 1); ctx.fill();
      // martı işareti: gaga ucuna yakın küçük mercan benek (ördeğin yassı turuncu gagasından ayırır)
      ctx.fillStyle = '#E8735F'; el(ctx, r * 0.035, r * 0.3, r * 0.065, r * 0.055); ctx.fill();
      ctx.restore();
    } else if (tur === 'baykus') {   // küçük aşağı gaga
      if (P.mouth > 0.06) { ctx.fillStyle = '#7A3438'; el(ctx, mx, r * 0.34, r * 0.1, 1.5 + P.mouth * 5); ctx.fill(); }
      ctx.fillStyle = sp.gaga.d; ctx.beginPath(); ctx.moveTo(mx - r * 0.12, r * 0.06); ctx.lineTo(mx + r * 0.12, r * 0.06); ctx.quadraticCurveTo(mx + r * 0.06, r * 0.2, mx, r * 0.32); ctx.quadraticCurveTo(mx - r * 0.06, r * 0.2, mx - r * 0.12, r * 0.06); ctx.fill();
      ctx.fillStyle = sp.gaga.b; ctx.beginPath(); ctx.moveTo(mx - r * 0.09, r * 0.06); ctx.lineTo(mx + r * 0.09, r * 0.06); ctx.quadraticCurveTo(mx + r * 0.04, r * 0.17, mx, r * 0.26); ctx.quadraticCurveTo(mx - r * 0.04, r * 0.17, mx - r * 0.09, r * 0.06); ctx.fill();
    } else if (tur === 'sincap') {
      ball(ctx, mx, r * 0.25, 5, 4, T('#8A5A4C', sp.burun, '#2E1A14', 'sinB'));
      if (P.mouth < 0.06) { ctx.fillStyle = '#FFFFFF'; ctx.strokeStyle = 'rgba(170,140,120,0.7)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.rect(mx - 3.5, r * 0.43, 7, 6); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(mx, r * 0.43); ctx.lineTo(mx, r * 0.43 + 6); ctx.stroke(); }
      agizCiz(ctx, mx, r * 0.38, 10, 'w');
      biyik(ctx, mx, r * 0.33, 0.55, 'rgba(120,80,60,0.45)');
    } else if (tur === 'kuzu') {
      ball(ctx, mx, r * 0.36, 5.5, 4, T('#E9A9A9', sp.burun, '#9A5A5E', 'kuzB'));
      ctx.strokeStyle = CIZGI; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(mx, r * 0.42); ctx.lineTo(mx, r * 0.48); ctx.stroke();
      agizCiz(ctx, mx, r * 0.48, 10, 'w');
    } else if (tur === 'inek') {   // geniş pembe burun
      ball(ctx, mx, r * 0.44, r * 0.56, r * 0.33, sp.agiz);
      ctx.fillStyle = sp.burun; el(ctx, mx - r * 0.2, r * 0.36, 3.6, 2.6, 0.3); ctx.fill(); el(ctx, mx + r * 0.2, r * 0.36, 3.6, 2.6, -0.3); ctx.fill();
      agizCiz(ctx, mx, r * 0.54, 12, 'u');
    } else if (tur === 'kaplumbaga') {
      ctx.fillStyle = sp.f.d; el(ctx, mx - 4, r * 0.22, 1.6, 1.3); ctx.fill(); el(ctx, mx + 4, r * 0.22, 1.6, 1.3); ctx.fill();
      agizCiz(ctx, mx, r * 0.36, 16, 'u');
    }
    // gözlük
    var pg = (vurgu && vurgu.gozluk) ? parla : 0;
    if (s.gozluk) {
      if (pg) yumusak(ctx, 'isik', (gx1 + gx2) / 2, gy, (gx2 - gx1) * 0.5 + er * 3.6, er * 2.8, pg);
      var R = tur === 'kurbaga' ? er * 1.62 : er * 1.62;
      gozlukCiz(ctx, gx1, gx2, gy + (P.eye === 2 ? 2 : 0), R, 3.2, pg);
    }
    if ((vurgu && vurgu.gozluk) && s.gozluk) halka(ctx, (gx1 + gx2) / 2, gy, (gx2 - gx1) / 2 + er * 2.7, er * 2.4, parla);
    else if ((vurgu && vurgu.gozluk)) {
      var GR = er * 1.62;
      ctx.beginPath(); ctx.ellipse(gx1, gy, GR, GR * 0.94, 0, 0, TAU); ctx.moveTo(gx2 + GR, gy); ctx.ellipse(gx2, gy, GR, GR * 0.94, 0, 0, TAU);
      ctx.moveTo(gx1 + GR * 0.9, gy - GR * 0.28); ctx.quadraticCurveTo((gx1 + gx2) / 2, gy - GR * 0.8, gx2 - GR * 0.9, gy - GR * 0.28);
      hayalet(ctx, parla, t);
    }
    if ((vurgu && vurgu.tur)) halka(ctx, 0, -r * 0.05, r * 1.3, r * 1.18, parla);
    // şapka
    var ps = (vurgu && vurgu.sapka) ? parla : 0;
    var hw = r * 0.96, hyy = -r * 0.8, hr = -0.1;
    if (tur === 'tavsan') { hw = r * 0.95; hyy = -r * 0.78; hr = -0.06; }
    else if (tur === 'kurbaga') { hw = r * 0.8; hyy = -r * 0.84; hr = -0.04; }
    else if (tur === 'ayi') { hw = r * 0.86; hyy = -r * 0.84; }
    else if (tur === 'fare') { hw = r * 0.9; hyy = -r * 0.82; }
    else if (tur === 'kirpi') { hw = r * 0.95; hyy = -r * 0.9; }
    else if (tur === 'tilki') { hw = r * 0.9; hyy = -r * 0.82; }
    else if (tur === 'baykus') { hw = r * 0.9; hyy = -r * 0.84; }
    else if (tur === 'sincap') { hw = r * 0.92; hyy = -r * 0.82; }
    else if (tur === 'kuzu') { hw = r * 0.94; hyy = -r * 0.9; }
    else if (tur === 'inek') { hw = r * 0.84; hyy = -r * 0.86; }
    else if (tur === 'kaplumbaga') { hw = r * 0.92; hyy = -r * 0.8; }
    if (s.sapka) {
      if (ps) yumusak(ctx, 'isik', lx * 0.3, hyy - hw * 0.35, hw * 1.55, hw * 1.05, ps);
      ctx.save(); ctx.translate(lx * 0.3, hyy); ctx.rotate(hr); AYIR = ayirMi(tur, s.sapka); sapkaCiz(ctx, ton(s.sapka), hw, ps); AYIR = 0; ctx.restore();
      if (tur === 'tavsan') tavsanKulak(ctx, sp, r, t, ph);
      if (ps) halka(ctx, lx * 0.3, hyy - hw * 0.36, hw * 1.22, hw * 0.74, ps);
    } else if (ps) {   // şapka YOK: boş yer de belli olsun
      ctx.save(); ctx.translate(lx * 0.3, hyy - hw * (tur === 'ayi' || tur === 'kurbaga' ? 0.2 : 0.12)); ctx.rotate(hr);
      ctx.beginPath(); ctx.ellipse(0, 0, hw * 0.98, hw * 0.25, 0, 0, TAU);
      ctx.moveTo(-hw * 0.6, -hw * 0.08); ctx.bezierCurveTo(-hw * 0.66, -hw * 0.58, -hw * 0.43, -hw * 0.9, 0, -hw * 0.9);
      ctx.bezierCurveTo(hw * 0.43, -hw * 0.9, hw * 0.66, -hw * 0.58, hw * 0.6, -hw * 0.08);
      hayalet(ctx, ps, t); ctx.restore();
    }
  }

  /* ---------- ana çizim ---------- */
  var ELDE = { balon: 1, cicek: 1, dondurma: 1 };
  // vurgu: dizgi ya da dizi → {sapka:1, ...} (ya da null)
  var VN = {}, VADLAR = ['tur', 'boy', 'sapka', 'atki', 'gozluk', 'cizme', 'el'];
  function vurguNesne(v) {
    if (!v) return null;
    for (var i = 0; i < VADLAR.length; i++) VN[VADLAR[i]] = 0;
    if (typeof v === 'string') VN[v] = 1;
    else if (v.length) { for (i = 0; i < v.length; i++) if (v[i]) VN[v[i]] = 1; }
    else return null;
    return VN;
  }
  // elindekinin parıltı merkezi [x, y, yarıçap]
  function elMerkez(ne, tur, sp, t, ph) {
    if (ne === 'balon') { var b = balonYer(sp, t, ph); return [b[0], b[1], 31]; }
    elYeri(tur, sp, P.armR);
    if (ne === 'cicek') return [HX + 3 * ELO, HY - 32 * ELO, 23 * ELO];
    return [HX + 2 * ELO, HY - 20 * ELO, 24 * ELO];
  }
  // gövdenin önündeki türe özgü ayrıntılar (karın, benek, yün, göğüs tüyü)
  function govdeOn(ctx, tur, sp) {
    var cx = 0, cy = sp.gy, i;
    if (tur === 'ordek' || tur === 'marti') return;
    if (tur === 'kaplumbaga') {   // krem karın kabuğu, bölmeli
      ball(ctx, 0, cy + sp.bry * 0.12, sp.brx * 0.74, sp.bry * 0.8, sp.ac);
      ctx.strokeStyle = 'rgba(175,150,95,0.55)'; ctx.lineWidth = 2; ctx.lineCap = 'round'; ctx.beginPath();
      ctx.moveTo(0, cy - sp.bry * 0.6); ctx.lineTo(0, cy + sp.bry * 0.85);
      for (i = -1; i <= 1; i++) { var yy = cy + sp.bry * (0.12 + i * 0.36); ctx.moveTo(-sp.brx * 0.62, yy + 2); ctx.quadraticCurveTo(0, yy - 3, sp.brx * 0.62, yy + 2); }
      ctx.stroke(); return;
    }
    if (tur === 'kuzu') {   // yün dokusu: küçük kıvrımlar
      ctx.strokeStyle = 'rgba(190,165,130,0.45)'; ctx.lineWidth = 1.8; ctx.lineCap = 'round'; ctx.beginPath();
      var Y = [[-14, -58], [6, -62], [-20, -38], [0, -42], [18, -36], [-10, -22], [12, -18]];
      for (i = 0; i < Y.length; i++) { ctx.moveTo(Y[i][0] + 5, Y[i][1]); ctx.arc(Y[i][0], Y[i][1], 5, 0, PI * 1.4); }
      ctx.stroke(); return;
    }
    if (tur === 'inek') {
      benekler(ctx, sp, cx, cy, sp.brx, sp.bry, [-0.75, -0.35, 0.34, 0.4, 0.72, 0.3, 0.3, 0.36, 0.1, -0.95, 0.3, 0.2]);
      ball(ctx, 0, cy + sp.bry * 0.25, sp.brx * 0.55, sp.bry * 0.55, sp.ac);
      return;
    }
    ball(ctx, 0, cy + sp.bry * 0.2, sp.brx * 0.64, sp.bry * 0.64, sp.ac);
    if (tur === 'baykus') {   // göğüste yumuşak V tüy izleri
      ctx.strokeStyle = 'rgba(150,110,75,0.5)'; ctx.lineWidth = 2; ctx.lineCap = 'round'; ctx.beginPath();
      var V = [[-8, -44], [8, -44], [0, -34], [-12, -26], [12, -26], [0, -18]];
      for (i = 0; i < V.length; i++) { ctx.moveTo(V[i][0] - 3.5, V[i][1] - 2); ctx.lineTo(V[i][0], V[i][1] + 1.5); ctx.lineTo(V[i][0] + 3.5, V[i][1] - 2); }
      ctx.stroke();
    }
  }
  var BOS = {};
  function ciz(ctx, s, x, y, t, d) {
    try {
      d = d || BOS; s = s || BOS;
      var tur = SP[s.tur] ? s.tur : 'kedi', sp = SP[tur];
      var olc = s.boy === 'buyuk' ? BUYUK : 1, yon = d.yon === -1 ? -1 : 1, ph = faz(s);
      var poz = d.poz || 'bekle', k = d.k === undefined ? 0 : max(0, min(1, d.k));
      var soluk = d.soluk || 0;
      if (soluk >= 0.999) return;
      t = t || 0;
      pozHesap(poz, k, t, ph, tur);
      var vurgu = vurguNesne(d.vurgu), parla = vurgu ? (0.62 + 0.3 * sin(t * 4.2)) : 0;
      var cz = s.cizme || null, ne = ELDE[s.el] ? s.el : null;
      ctx.save();
      if (soluk > 0) ctx.globalAlpha *= (1 - soluk);
      ctx.translate(x, y); ctx.scale(olc, olc);
      // yer gölgesi
      var yuk = min(1, -P.by / 50);
      yumusak(ctx, 'golge', 0, -1, (sp.brx + 16) * (1 - yuk * 0.35), 9 * (1 - yuk * 0.3), 1 - yuk * 0.4);
      yumusak(ctx, 'golge', 0, -1.5, (sp.brx + 2) * (1 - yuk * 0.5), 4.5, (BEYAZ[tur] ? 1 : 0.7) * (1 - yuk * 1.6));
      ctx.scale(yon, 1);
      if ((vurgu && vurgu.boy)) {
        ctx.save(); ctx.translate(0, P.by);
        yumusak(ctx, 'isik', 0, (sp.hy - sp.r) / 2, sp.brx + 40, (sp.r - sp.hy) / 2 + 22, parla);
        ctx.lineJoin = 'round';
        for (var pass = 0; pass < 2; pass++) {
          ctx.strokeStyle = pass ? 'rgba(255,244,190,' + (parla * 0.9) + ')' : 'rgba(255,214,100,' + (parla * 0.45) + ')';
          ctx.lineWidth = pass ? 7 : 18;
          el(ctx, 0, sp.gy, sp.brx + 4, sp.bry + 4); ctx.stroke();
          el(ctx, 0, sp.hy, sp.r * (tur === 'kurbaga' ? 1.26 : 1.12), sp.r * 1.06); ctx.stroke();
        }
        ctx.restore();
      }
      ctx.translate(0, P.by); ctx.rotate(P.lean); ctx.scale(P.sx, P.sy);
      // elindeki: parıltı ve balon (balon karakterin arkasında süzülür; şapkayı örtmez)
      var pe = (vurgu && vurgu.el) ? parla : 0, em = null;
      if (ne) { em = elMerkez(ne, tur, sp, t, ph); if (pe) yumusak(ctx, 'isik', em[0], em[1], em[2] * 1.5, em[2] * 1.5, pe); }
      if (ne === 'balon') balonCiz(ctx, sp, t, ph, pe);
      if (tur === 'kirpi') dikenManto(ctx, sp);
      if (tur === 'kaplumbaga') kabukCiz(ctx, sp);
      kuyrukCiz(ctx, tur, sp, t);
      if (!cz) ayakCiz(ctx, tur, sp);
      // gövde
      if (BEYAZ[tur]) { ctx.fillStyle = BEYAZKENAR; el(ctx, 0, sp.gy + 0.8, sp.brx + 2.6, sp.bry + 2.6); ctx.fill(); }
      if (tur === 'kuzu') bukleler(ctx, sp.f, 0, sp.gy, sp.brx * 0.9, sp.bry * 0.88, 13, 9.5);
      ball(ctx, 0, sp.gy, sp.brx, sp.bry, tur === 'kirpi' ? sp.ayak : sp.f);
      govdeOn(ctx, tur, sp);
      // çizme (ayakların yerine, gövdenin önünde)
      var pc = (vurgu && vurgu.cizme) ? parla : 0;
      if (cz) {
        if (pc) yumusak(ctx, 'isik', 0, -18, sp.brx + 22, 34, pc);
        AYIR = ayirMi(tur, cz); cizmeCiz(ctx, ton(cz), pc); AYIR = 0;
        if (pc) halka(ctx, 0, -16, 40, 30, pc);
      } else if (pc) {
        ctx.beginPath(); cizmeYol(ctx, -15, -6, -1); cizmeYol(ctx, 15, -6, 1);
        hayalet(ctx, pc, t);
      }
      // baş
      ctx.save(); ctx.translate(P.hx, sp.hy + P.hy); ctx.rotate(P.ht);
      basCiz(ctx, tur, sp, s, t, ph, vurgu, parla);
      ctx.restore();
      // atkı
      var pa = (vurgu && vurgu.atki) ? parla : 0;
      var ny = sp.hy + sp.r * (tur === 'kurbaga' ? 0.78 : 0.9) + P.hy * 0.5;
      if (s.atki && pa) yumusak(ctx, 'isik', 0, ny + 8, sp.brx * 1.5, 30, pa);
      if (s.atki) { AYIR = ayirMi(tur, s.atki); atkiCiz(ctx, ton(s.atki), ny, sp.brx * 0.98 + 4, t, ph, pa); AYIR = 0; }
      else if (pa) {
        var aw = sp.brx * 0.98 + 4, ax = aw * 0.42;
        ctx.beginPath(); ctx.moveTo(-aw, ny - 6); ctx.quadraticCurveTo(0, ny + 12, aw, ny - 6);
        ctx.moveTo(ax - 7, ny + 4); ctx.lineTo(ax - 6, ny + 32); ctx.lineTo(ax + 8, ny + 32); ctx.lineTo(ax + 7, ny + 3);
        hayalet(ctx, pa, t);
      }
      if (pa && s.atki) halka(ctx, 0, ny + 8, sp.brx * 1.22, 27, pa);
      // kollar
      kolCiz(ctx, tur, sp, -1, P.armL); kolCiz(ctx, tur, sp, 1, P.armR);
      // elindeki (önde) + vurgu
      if (ne) {
        elindekiCiz(ctx, ne, tur, sp, t, ph, pe);
        if (pe) halka(ctx, em[0], em[1], em[2], em[2] * 1.08, pe);
      } else if (pe) {
        elYeri(tur, sp, P.armR);
        ctx.beginPath(); ctx.ellipse(HX + 2, HY - 12, 19, 25, 0, 0, TAU);
        hayalet(ctx, pe, t);
      }
      ctx.restore();
    } catch (e) {
      AYIR = 0;
      try { ctx.restore(); } catch (x) {}
      if (g.DF && DF.hata) DF.hata('KARAKTER.ciz', e);
    }
  }

  function kutu(s) {
    var b = s && s.boy === 'buyuk';
    return b ? { g: 170, y: 275 } : { g: 130, y: 190 };
  }

  /* ---------- defter kartı resimleri ---------- */
  var P0 = { sapka: null, gozluk: false, atki: null };
  function patiCiz(ctx, x, y, olc) {
    var c = T('#9A6E52', '#6E4A35', '#4A3022', 'pati');
    ball(ctx, x, y + 18 * olc, 30 * olc, 25 * olc, c);
    ball(ctx, x - 30 * olc, y - 14 * olc, 11 * olc, 14 * olc, c, -0.35);
    ball(ctx, x - 11 * olc, y - 30 * olc, 11 * olc, 14.5 * olc, c, -0.1);
    ball(ctx, x + 11 * olc, y - 30 * olc, 11 * olc, 14.5 * olc, c, 0.1);
    ball(ctx, x + 30 * olc, y - 14 * olc, 11 * olc, 14 * olc, c, 0.35);
  }
  // yandan lastik çizme (kart resmi): (x,y) taban ortası, burun sağa
  function cizmeYan(ctx, c, x, y, k, arka) {
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
    var gk = 'czy' + c.key, gr = GC[gk];
    if (!gr) { gr = ctx.createLinearGradient(-20, -70, 24, 0); gr.addColorStop(0, c.l); gr.addColorStop(0.5, c.b); gr.addColorStop(1, c.d); GC[gk] = gr; }
    var yol = function () {
      ctx.beginPath(); ctx.moveTo(-20, -72); ctx.lineTo(6, -72); ctx.lineTo(7, -28);
      ctx.bezierCurveTo(16, -24, 32, -20, 34, -8); ctx.quadraticCurveTo(35, 0, 28, 0);
      ctx.lineTo(-20, 0); ctx.quadraticCurveTo(-24, 0, -23, -6); ctx.closePath();
    };
    yol(); ctx.fillStyle = gr; ctx.fill();
    if (arka) { ctx.fillStyle = 'rgba(60,40,30,0.18)'; ctx.fill(); }
    ctx.fillStyle = c.d; ctx.beginPath(); ctx.moveTo(-23, -7); ctx.lineTo(34, -7); ctx.quadraticCurveTo(35, 0, 28, 0); ctx.lineTo(-20, 0); ctx.quadraticCurveTo(-24, 0, -23, -7); ctx.fill();
    ctx.fillStyle = c.l; ctx.beginPath(); ctx.moveTo(-22, -72); ctx.lineTo(8, -72); ctx.lineTo(8, -64); ctx.lineTo(-22, -64); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.4)'; ctx.fillRect(-15, -60, 5, 46);
    ctx.restore();
  }
  // açık el (avuç bize dönük): "elinde bir şey var/yok" kartı
  function acikPati(ctx) {
    var c = T('#F6DDBF', '#DDB68A', '#A9825A', 'acP'), pd = T('#FFD6D2', '#F2A9A6', '#C97C7C', 'acPd');
    ball(ctx, 0, 30, 14, 20, c);                       // bilek
    ball(ctx, 0, 6, 30, 27, c);                        // avuç
    var F = [[-27, -14, -0.5], [-10, -27, -0.16], [10, -27, 0.16], [27, -14, 0.5]];
    for (var i = 0; i < 4; i++) { ball(ctx, F[i][0], F[i][1], 10, 13, c, F[i][2]); ball(ctx, F[i][0] * 1.02, F[i][1] - 2, 5.5, 6.5, pd, F[i][2]); }
    ball(ctx, 0, 10, 15, 12, pd);
  }
  function ozellikCiz(ctx, ozellik, deger, x, y, r, t) {
    try {
      t = t || 0;
      ctx.save(); ctx.translate(x, y);
      var u = r / 50;
      if (ozellik === 'sapka') {
        yumusak(ctx, 'golge', 0, 24 * u, 40 * u, 7 * u);
        ctx.translate(0, 14 * u); ctx.rotate(-0.08); sapkaCiz(ctx, ton(deger), 44 * u, 0);
      } else if (ozellik === 'atki') {
        var c = ton(deger);
        ctx.scale(u, u); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        ctx.strokeStyle = c.d; ctx.lineWidth = 15; ctx.beginPath(); ctx.ellipse(0, -16, 30, 14, 0, PI * 1.02, PI * 1.98); ctx.stroke();
        ctx.strokeStyle = c.b; ctx.lineWidth = 11; ctx.stroke();
        // ön yarım ve uçlar
        ctx.strokeStyle = c.d; ctx.lineWidth = 16; ctx.beginPath(); ctx.ellipse(0, -16, 30, 14, 0, 0.02, PI * 0.98); ctx.stroke();
        ctx.strokeStyle = c.b; ctx.lineWidth = 12; ctx.stroke();
        ctx.strokeStyle = c.l; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(0, -18, 28, 12, 0, PI * 0.3, PI * 0.7); ctx.stroke();
        for (var i = 0; i < 2; i++) {
          ctx.save(); ctx.translate(i ? 10 : -2, -4); ctx.rotate(i ? -0.18 : 0.12);
          ctx.fillStyle = c.d; ctx.fillRect(-8, 0, 16, 38); ctx.fillStyle = c.b; ctx.fillRect(-6.5, 0, 13, 37);
          ctx.strokeStyle = c.d; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-7, 14); ctx.lineTo(7, 14); ctx.moveTo(-7, 24); ctx.lineTo(7, 24);
          for (var j = -1; j <= 1; j++) { ctx.moveTo(j * 5, 38); ctx.lineTo(j * 5.5, 46); }
          ctx.lineWidth = 2.6; ctx.stroke(); ctx.restore();
        }
        ball(ctx, 4, -3, 10, 8, c);
      } else if (ozellik === 'gozluk') {
        ctx.scale(u, u);
        gozlukCiz(ctx, -19, 19, 0, 16, 5.5, 0);
      } else if (ozellik === 'cizme') {   // bir çift lastik çizme ('var' → nötr kahve)
        ctx.scale(u, u);
        yumusak(ctx, 'golge', 2, 40, 46, 7);
        cizmeYan(ctx, ton(deger), -12, 38, 0.92, true); cizmeYan(ctx, ton(deger), 8, 40, 1, false);
      } else if (ozellik === 'el') {      // elindeki ('var' → açık pati)
        ctx.scale(u, u);
        if (deger === 'balon') {
          ctx.translate(-2, 6);
          ctx.strokeStyle = 'rgba(120,90,110,0.85)'; ctx.lineWidth = 2.4; ctx.lineCap = 'round'; ctx.beginPath();
          ctx.moveTo(0, 14); ctx.bezierCurveTo(8, 26, -8, 34, 2, 46); ctx.stroke();
          ctx.scale(1.25, 1.25); ball(ctx, 0, -14, 21, 25, BALON);
          ctx.fillStyle = BALON.d; ctx.beginPath(); ctx.moveTo(-4.5, 14.5); ctx.lineTo(4.5, 14.5); ctx.lineTo(0, 9); ctx.closePath(); ctx.fill();
          ctx.fillStyle = 'rgba(255,255,255,0.6)'; el(ctx, -8, -24, 4.5, 8, -0.4); ctx.fill();
        } else if (deger === 'cicek') {
          ctx.scale(1.55, 1.55); ctx.translate(-3, 28); cicekCiz(ctx, 0, 0, t, 0, 0);
        } else if (deger === 'dondurma') {
          ctx.scale(1.55, 1.55); ctx.translate(-2, 22); dondurmaCiz(ctx, 0, 0, t, 0);
        } else {
          acikPati(ctx);
        }
      } else if (ozellik === 'boy') {
        if (deger === 'kucuk') {
          // küçük pati + arkasında kesik çizgili büyük pati (boy karşılaştırması tek bakışta okunsun)
          ctx.save(); ctx.globalAlpha *= 0.5; ctx.strokeStyle = '#8A6248'; ctx.lineWidth = 2.2 * u; ctx.setLineDash([5 * u, 4 * u]);
          var po = [[0, 18, 30, 25, 0], [-30, -14, 11, 14, -0.35], [-11, -30, 11, 14.5, -0.1], [11, -30, 11, 14.5, 0.1], [30, -14, 11, 14, 0.35]];
          for (var q = 0; q < po.length; q++) { el(ctx, po[q][0] * 0.98 * u, (po[q][1] * 0.98 + 2) * u, po[q][2] * 0.98 * u, po[q][3] * 0.98 * u, po[q][4]); ctx.stroke(); }
          ctx.restore();
          patiCiz(ctx, 0, 10 * u, 0.46 * u);
        }
        else patiCiz(ctx, 0, 4 * u, 1.0 * u);
      } else if (ozellik === 'tur') {
        var sp = SP[deger] || SP.kedi, tur = SP[deger] ? deger : 'kedi';
        pozHesap('bekle', 0, 0.5, 0, tur); P.blink = 0; P.lookX = 0; P.ht = 0; P.earA = 0;
        var ol = (r * 0.82) / (sp.r * (tur === 'tavsan' ? 1.4 : 1.25));
        ctx.translate(0, tur === 'tavsan' ? r * 0.36 : r * 0.12); ctx.scale(ol, ol);
        basCiz(ctx, tur, sp, P0, t, 0, null, 0);
      }
      ctx.restore();
    } catch (e) {
      try { ctx.restore(); } catch (x) {}
      if (g.DF && DF.hata) DF.hata('KARAKTER.ozellikCiz', e);
    }
  }

  /* ---------- Bilbo (çikolata Labrador; yandan, yüzü +x) ---------- */
  var BK = T('#A87050', '#73462D', '#45281A', 'bil'), BKK = T('#86563B', '#5C3822', '#3A2112', 'bilK'),
    BSN = T('#B27C5C', '#7E4E33', '#52321F', 'bilS'),
    BBUR = T('#6A4C42', '#2E211D', '#120C0A', 'bbur'), BTAS = T('#A97BA8', '#7A4E7E', '#533355', 'btas'), BKUN = T('#FFE7A6', '#F2B84B', '#B88220', 'bkun');
  // oturan ön bacak: omuzda dolgun, bilekte incelir (boru değil); hafif öne kavisli
  function bacak(ctx, x, y, ang, L, c, w) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
    var k = 'bac' + c.key + w, gr = GC[k];
    if (!gr) { gr = ctx.createLinearGradient(-w * 1.2, 0, w * 1.1, 0); gr.addColorStop(0, c.l); gr.addColorStop(0.5, c.b); gr.addColorStop(1, c.d); GC[k] = gr; }
    ctx.fillStyle = gr; ctx.beginPath();
    ctx.moveTo(-w * 1.25, 0); ctx.bezierCurveTo(-w * 1.3, -w * 1.1, w * 1.2, -w * 1.1, w * 1.15, 0);
    ctx.bezierCurveTo(w * 1.1, L * 0.35, w * 0.7, L * 0.6, w * 0.78, L - 6);
    ctx.lineTo(-w * 0.72, L - 6);
    ctx.bezierCurveTo(-w * 0.82, L * 0.6, -w * 1.2, L * 0.35, -w * 1.25, 0); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(60,32,18,0.16)'; el(ctx, w * 0.5, L * 0.55, w * 0.3, L * 0.3); ctx.fill();
    ball(ctx, 5, L - 3, w * 1.3, w * 0.72, c);
    ctx.fillStyle = 'rgba(40,20,10,0.22)'; ctx.fillRect(5 + w * 0.35, L - 7, 1.4, 6); ctx.fillRect(5 + w * 0.85, L - 6, 1.4, 5);
    ctx.restore();
  }
  function govdeGr(ctx, key, x0, y0, x1, y1, r1) {
    var gr = GC[key];
    if (!gr) { gr = ctx.createRadialGradient(x0, y0, 6, x1, y1, r1); gr.addColorStop(0, BK.l); gr.addColorStop(0.55, BK.b); gr.addColorStop(1, BK.d); GC[key] = gr; }
    return gr;
  }
  // baş: (0,0) boyun kökü; ang + ise burun aşağı
  function bilboBas(ctx, ang, t, mutlu, dil, kulakA, blink, koklaA, boyunYok) {
    ctx.save(); ctx.rotate(ang);
    if (!boyunYok) ball(ctx, 4, -6, 27, 31, BK, -0.55);              // boyun
    var kk = koklaA * 0.6;
    // kafa + ağızlık TEK parça: geniş kafatası, yumuşak alın geçişi, yuvarlak-kare ağızlık
    var hg = GC.bilBas;
    if (!hg) { hg = ctx.createRadialGradient(30, -50, 4, 42, -28, 70); hg.addColorStop(0, BK.l); hg.addColorStop(0.55, BK.b); hg.addColorStop(1, BK.d); GC.bilBas = hg; }
    ctx.fillStyle = hg; ctx.beginPath();
    ctx.moveTo(2, -20); ctx.bezierCurveTo(-2, -50, 18, -66, 40, -65);
    ctx.bezierCurveTo(54, -64, 61, -57, 63, -49);
    ctx.bezierCurveTo(65, -43, 67, -39, 73, -38 + kk);
    ctx.bezierCurveTo(81, -37 + kk, 89, -36 + kk, 93, -32 + kk);
    ctx.bezierCurveTo(99, -27 + kk, 99, -11 + kk, 93, -6 + kk);
    ctx.bezierCurveTo(87, -1 + kk, 72, 2, 61, 1);
    ctx.bezierCurveTo(49, 0, 40, 5, 28, 4);
    ctx.bezierCurveTo(12, 3, 3, -6, 2, -20); ctx.closePath(); ctx.fill();
    // ağızlığın altı hafif gölge, üstü sıcak ışık (yumru değil, yumuşak ton)
    ctx.fillStyle = 'rgba(60,32,18,0.2)'; el(ctx, 78, -6 + kk * 0.6, 15, 3.6, 0.02); ctx.fill();
    ctx.fillStyle = 'rgba(220,170,130,0.22)'; el(ctx, 80, -30 + kk, 12, 3.5, 0.08); ctx.fill();
    ctx.fillStyle = 'rgba(215,160,120,0.16)'; el(ctx, 36, -54, 16, 6, -0.2); ctx.fill();
    if (dil) {
      ctx.fillStyle = '#E98585'; el(ctx, 74, 7, 7.5, 10 + sin(t * 9) * 1.5, 0.1); ctx.fill();
      ctx.fillStyle = 'rgba(190,80,80,0.5)'; ctx.fillRect(73.4, 1, 1.3, 10);
    }
    // dudak: burnun altından aşağı, sonra gülümseyerek geriye
    ctx.strokeStyle = 'rgba(40,22,14,0.55)'; ctx.lineWidth = 2.3; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(91, -24 + kk); ctx.quadraticCurveTo(91, -14 + kk, 84, -11 + kk * 0.8);
    ctx.quadraticCurveTo(72, -6, 64, (mutlu || dil) ? -13 : -10); ctx.stroke();
    // büyük, dost burun
    ctx.save(); ctx.translate(93, -30 + kk);
    ctx.fillStyle = plus(ctx, BBUR); ctx.save(); ctx.scale(9.5, 7.5); ctx.beginPath();
    ctx.moveTo(-1, -0.6); ctx.bezierCurveTo(-0.6, -1.15, 0.7, -1.15, 1, -0.5); ctx.bezierCurveTo(1.15, 0.3, 0.5, 1, 0, 1); ctx.bezierCurveTo(-0.7, 1, -1.15, 0.2, -1, -0.6);
    ctx.fill(); ctx.restore();
    ctx.fillStyle = 'rgba(255,255,255,0.5)'; el(ctx, -2.5, -4, 3.2, 1.6, -0.2); ctx.fill();
    ctx.restore();
    // kaş (anlatımlı, açık kahve) + badem göz
    var ky = mutlu ? -4 : sin(t * 0.9) * 1.2;
    ctx.strokeStyle = 'rgba(214,160,120,0.75)'; ctx.lineWidth = 3.4;
    ctx.beginPath(); ctx.moveTo(49, -52 + ky); ctx.quadraticCurveTo(56, -57 + ky, 63, -53 + ky * 0.6); ctx.stroke();
    if (mutlu) { ctx.strokeStyle = GOZ; ctx.lineWidth = 3.2; ctx.beginPath(); ctx.arc(56, -40, 6, PI * 1.12, PI * 1.88); ctx.stroke(); }
    else {
      var ac = 1 - blink;
      if (ac < 0.25) { ctx.strokeStyle = GOZ; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(49, -43); ctx.quadraticCurveTo(56, -39, 63, -44); ctx.stroke(); }
      else {
        ctx.save(); ctx.translate(56, -43); ctx.scale(1.12, 1.12 * ac);
        ctx.fillStyle = GOZ; ctx.beginPath(); ctx.moveTo(-8, 0.5); ctx.bezierCurveTo(-5, -8, 5, -8.5, 8, -1); ctx.bezierCurveTo(5, 6.5, -5, 6.5, -8, 0.5); ctx.fill();
        ctx.fillStyle = 'rgba(160,104,76,0.65)'; el(ctx, 0.5, 2.6, 4, 2.4); ctx.fill();
        ctx.fillStyle = '#FFFFFF'; el(ctx, -2.2, -2.6, 2.4, 2.3); ctx.fill(); el(ctx, 3, 2.4, 1, 1); ctx.fill();
        ctx.restore();
      }
    }
    yumusak(ctx, 'yanak', 68, -24, 8, 5, 0.38);
    // tasma (ön yarım halka) + künye
    ctx.lineCap = 'round';
    {
    ctx.strokeStyle = BTAS.d; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(-14, -20); ctx.quadraticCurveTo(-8, 16, 26, 10); ctx.stroke();
    ctx.strokeStyle = BTAS.b; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(-14, -21); ctx.quadraticCurveTo(-8, 14, 26, 8.5); ctx.stroke();
    ball(ctx, 10, 19, 6.5, 6.5, BKUN);
    }
    // kulak (yerçekimine doğru sarkar)
    // kulak: yumuşak üçgen, kafatasının yan-üstünden sarkar (yerçekimine doğru)
    ctx.save(); ctx.translate(30, -55); ctx.rotate(-ang * 0.55 + 0.12 + kulakA);
    var eg = GC.bilKul;
    if (!eg) { eg = ctx.createLinearGradient(-8, 0, 10, 44); eg.addColorStop(0, BKK.l); eg.addColorStop(0.5, BKK.b); eg.addColorStop(1, BKK.d); GC.bilKul = eg; }
    ctx.fillStyle = eg; ctx.beginPath();
    ctx.moveTo(-13, 2); ctx.quadraticCurveTo(0, -8, 14, 1);
    ctx.quadraticCurveTo(17, 24, 6, 41); ctx.quadraticCurveTo(-1, 47, -7, 39);
    ctx.quadraticCurveTo(-17, 20, -13, 2); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(205,150,112,0.4)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-9, 1); ctx.quadraticCurveTo(1, -4, 11, 1.5); ctx.stroke();
    ctx.fillStyle = 'rgba(40,20,10,0.16)'; el(ctx, 4, 22, 5, 14, -0.15); ctx.fill();
    ctx.restore();
    ctx.restore();
  }
  /* Ayaktaki Bilbo: tek parça gövde + 2 kemikli bacaklar (IK, ayaklar yere basar), kalın su samuru kuyruğu.
     Bacak evresi kat edilen yoldan gelir (kayma yok); yerinde dururken zamandan. */
  var BH = { x: 0, t: -1, ph: 0, mv: 0 }, IKX = 0, IKY = 0, IEX = 0, IEY = 0, AX = 0, AY = 0, BROT = 0, BBY = 0;
  function ik(rx, ry, fx, fy, L1, L2, s) {
    var dx = fx - rx, dy = fy - ry, d = Math.sqrt(dx * dx + dy * dy) || 0.01, dd = max(abs(L1 - L2) + 0.5, min(L1 + L2 - 0.5, d));
    var th = Math.atan2(dy, dx), a = Math.acos(max(-1, min(1, (L1 * L1 + dd * dd - L2 * L2) / (2 * L1 * dd))));
    IKX = rx + L1 * cos(th + s * a); IKY = ry + L1 * sin(th + s * a);
    var ex = fx - IKX, ey = fy - IKY, e = Math.sqrt(ex * ex + ey * ey) || 0.01;
    IEX = IKX + ex / e * L2; IEY = IKY + ey / e * L2;
  }
  // dünya noktası (zemin, y=0) → gövde çerçevesi (gövde (0,-90) çevresinde BROT döner, BBY kadar kalkar)
  function govdeye(wx, wy) {
    var dx = wx, dy = wy - BBY + 90, c = cos(BROT), s = sin(BROT);
    AX = dx * c + dy * s; AY = -dx * s + dy * c - 90;
  }
  // adım: u 0..1 evre; st basma oranı; S yarım adım; H kalkış → AX (ileri), AY (yükseklik, eksi)
  function adim(u, st, S, H) {
    u = u - Math.floor(u);
    if (u < st) { AX = S - 2 * S * (u / st); AY = 0; }
    else { var v = (u - st) / (1 - st); AX = -S + 2 * S * (0.5 - 0.5 * cos(v * PI)); AY = -H * sin(v * PI); }
  }
  function bilboGr(ctx, key, c) {
    var gr = GC[key];
    if (!gr) { gr = ctx.createRadialGradient(-6, -122, 8, 4, -84, 128); gr.addColorStop(0, c.l); gr.addColorStop(0.5, c.b); gr.addColorStop(1, c.d); GC[key] = gr; }
    return gr;
  }
  // ön bacak: omuz → dirsek/bilek → pati (gövde çerçevesinde)
  function onBacak(ctx, gr, pc, sx, sy, fx, fy, w1, w2) {
    ik(sx, sy, fx, fy, 40, 47, -1);
    ctx.strokeStyle = gr; ctx.lineCap = 'round';
    ctx.lineWidth = w2; ctx.beginPath(); ctx.moveTo(IKX, IKY); ctx.lineTo(IEX, IEY); ctx.stroke();
    ctx.lineWidth = w1; ctx.beginPath(); ctx.moveTo(sx, sy); ctx.quadraticCurveTo(sx + 2, (sy + IKY) / 2, IKX, IKY); ctx.stroke();
    ball(ctx, IEX + 4, IEY + 1, w2 * 0.86, w2 * 0.52, pc);
  }
  // arka bacak: kalça → diz → topuk → pati
  function arkaBacak(ctx, gr, pc, hx, hy, fx, fy, w) {
    var tx = fx - 7, ty = fy - 25;
    ik(hx, hy, tx, ty, 38, 34, -1);
    var kx = IKX, ky = IKY, ox = IEX, oy = IEY;
    ctx.strokeStyle = gr; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.lineWidth = w * 0.86; ctx.beginPath(); ctx.moveTo(ox, oy); ctx.lineTo(ox + 6, oy + 24); ctx.stroke();
    ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(kx, ky); ctx.lineTo(ox, oy); ctx.stroke();
    ctx.lineWidth = w * 2.1; ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(kx, ky); ctx.stroke();
    if (w > 15) { ctx.fillStyle = gr; el(ctx, hx + 6, hy + 3, 25, 28, -0.25); ctx.fill(); }
    ball(ctx, ox + 10, oy + 25, w * 0.92, w * 0.55, pc);
    return 0;
  }
  function bilboAyakta(ctx, poz, t, k, nefes, blink, yon, x) {
    // hareket ölçümü (yalnız bacak evresi için; çizim durumu değil)
    var dt = t - BH.t, v = 0;
    if (dt > 0 && dt < 0.25 && abs(x - BH.x) < 80) v = abs(x - BH.x) / dt; else if (!(dt > 0 && dt < 0.25)) dt = 0;
    BH.x = x; BH.t = t;
    var hedefMv = v > 40 ? 1 : 0; BH.mv += (hedefMv - BH.mv) * min(1, dt * 8);
    var kos = poz === 'kos', S = kos ? 30 : 24, st = kos ? 0.42 : 0.5, Cd = 2 * S / st;
    var hiz = BH.mv > 0.5 ? min(v / Cd, kos ? 3.2 : 2.6) : (kos ? 1.8 : 1.6);
    BH.ph = (BH.ph + dt * hiz) % 1000;
    var yur = kos ? 1 : (poz === 'kokla' ? BH.mv : 0), ph = BH.ph;   // kos hep koşar; kokla yalnız yer değiştirirken yürür
    var by = 0, rot = 0, bas = 0.1, kuy = 0, wag = sin(t * 7) * 0.5, kulA = 0, mutlu = false, dil = false, kA = 0, hrx = 50, hry = -110;
    var fF = 0, fFy = 0, fN = 0, fNy = 0, hF = 0, hFy = 0, hN = 0, hNy = 0, u, kaz = 0;
    if (kos) {
      u = ph * TAU;
      by = -4 - 5 * (0.5 + 0.5 * sin(u - 0.6)); rot = 0.06 * sin(u + 0.4);
      bas = 0.32 + 0.06 * sin(u * 1 + 1.2); kuy = -0.15 + 0.12 * sin(u); wag = 0.15 * sin(u * 2); kulA = -0.55 + 0.2 * sin(u + 1); dil = true;
    } else if (poz === 'kokla') {
      rot = 0.07; by = 1 + nefes * 0.5; hrx = 64; hry = -94;
      bas = 1.02 + sin(t * 1.3) * 0.06 + sin(t * 23) * 0.012; kA = sin(t * 16) * 1.1; wag = sin(t * 9); kuy = -0.35;
      if (yur > 0.01) { by += -2.5 * abs(sin(ph * TAU)) * yur; }
    } else if (poz === 'kaz') {
      rot = 0.17; by = 3; hrx = 62; hry = -90; bas = 0.78 + sin(t * 15) * 0.03; kuy = -0.55; wag = sin(t * 11); kulA = 0.05; kaz = 1;
    } else { // sevin: kuyruk sallama + zıplama
      u = abs(sin(t * 4.6)); by = -u * 11; rot = -0.06 * u + 0.025 * sin(t * 13); bas = -0.22 + 0.05 * sin(t * 4.6);
      kuy = -0.55; wag = sin(t * 17); mutlu = true; dil = true; hry = -112;
      fFy = fNy = -u * 15; fF = fN = 4 * u;
    }
    BROT = rot; BBY = by;
    // ayak hedefleri (dünya)
    if (yur > 0.01) {
      var Hk = kos ? 22 : 12, of = kos ? [0, 0.12, 0.52, 0.62] : [0, 0.5, 0.5, 0];
      adim(ph + of[0], st, S, Hk); fN += AX * yur; fNy += AY * yur;
      adim(ph + of[1], st, S, Hk); fF += AX * yur; fFy += AY * yur;
      adim(ph + of[2], st, S, Hk * 0.8); hN += AX * yur; hNy += AY * yur;
      adim(ph + of[3], st, S, Hk * 0.8); hF += AX * yur; hFy += AY * yur;
    }
    if (kaz) { // iki ön pati sırayla toprağı geriye atar
      u = (t * 2.4) % 1; fN = 18 - 34 * u + (u > 0.6 ? 34 * (u - 0.6) / 0.4 * 1.0 : 0); fNy = -abs(sin(u * PI)) * 10 - 4;
      u = (t * 2.4 + 0.5) % 1; fF = 18 - 34 * u + (u > 0.6 ? 34 * (u - 0.6) / 0.4 : 0); fFy = -abs(sin(u * PI)) * 10 - 4;
    }
    var grN = bilboGr(ctx, 'bilG', BK), grF = bilboGr(ctx, 'bilGF', BKK), i;
    yumusak(ctx, 'golge', 4, -1, 96 * (1 + by / 90), 12);
    ctx.scale(yon, 1);
    if (kaz) {
      ctx.fillStyle = 'rgba(70,45,25,0.45)'; el(ctx, 92, -2, 30 + k * 6, 6 + k * 2); ctx.fill();
      ball(ctx, -150, -3, 18 + k * 14, 7 + k * 6, T('#B48A64', '#8E6644', '#5E4128', 'tmb'));
    }
    // uzak bacaklar (vücudun arkasında, biraz koyu)
    ctx.save(); ctx.translate(0, by); ctx.translate(0, -90); ctx.rotate(rot); ctx.translate(0, 90);
    govdeye(56 + fF, -6 + fFy); onBacak(ctx, grF, BKK, 50, -88, AX, AY, 24, 16);
    govdeye(-42 + hF, -6 + hFy); arkaBacak(ctx, grF, BKK, -42, -86, AX, AY, 14.5);
    ctx.restore();
    // toprak (patilerden geriye, karnın altından kavis çizerek)
    if (kaz) {
      for (i = 0; i < 9; i++) {
        var p = (t * 1.7 + i / 9) % 1, px = 70 - 240 * p, py = -10 - 260 * p * (1 - p) * (0.8 + 0.25 * (i % 3));
        ctx.globalAlpha = p < 0.85 ? 1 : (1 - p) / 0.15;
        ball(ctx, px, py, 6 - p * 2 + (i % 3), 5 - p * 1.5 + (i % 2), T('#A57A55', '#7E5838', '#523822', 'tz'));
      }
      ctx.globalAlpha = 1;
    }
    ctx.save(); ctx.translate(0, by); ctx.translate(0, -90); ctx.rotate(rot); ctx.translate(0, 90);
    // kuyruk: kalın, kökü geniş, ucu yuvarlak; sallanma = yana dönme (x kısalır) + hafif yukarı-aşağı
    ctx.save(); ctx.translate(-62, -94); ctx.rotate(kuy + wag * 0.12); ctx.scale(1 - 0.38 * abs(wag), 1);
    ctx.fillStyle = BK.b; ctx.beginPath(); ctx.moveTo(26, -2); ctx.bezierCurveTo(4, -10, -26, -14, -44, -40);
    ctx.quadraticCurveTo(-52, -45, -53, -35); ctx.bezierCurveTo(-44, -6, -12, 14, 26, 18); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(60,32,18,0.2)'; ctx.beginPath(); ctx.moveTo(10, 8); ctx.quadraticCurveTo(-36, -2, -50, -32); ctx.bezierCurveTo(-44, -6, -12, 14, 26, 18); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(205,155,120,0.5)'; ctx.lineWidth = 3.5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-4, -9); ctx.quadraticCurveTo(-26, -11, -41, -33); ctx.stroke();
    ctx.restore();
    // gövde: derin göğüs, belde hafif içeri, yuvarlak sağrı — tek parça
    ctx.fillStyle = grN; ctx.beginPath();
    ctx.moveTo(-66, -102); ctx.bezierCurveTo(-40, -118, 10, -114, 40, -120);
    ctx.bezierCurveTo(70, -124, 84, -88, 70, -64); ctx.bezierCurveTo(60, -48, 34, -50, 14, -58);
    ctx.bezierCurveTo(-6, -64, -30, -62, -50, -64); ctx.bezierCurveTo(-82, -66, -90, -96, -66, -102);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,215,175,0.09)'; el(ctx, -4, -109, 50, 6, -0.02); ctx.fill();   // sırttaki yumuşak ışık
    // boyun (gövde rengiyle akar)
    ctx.strokeStyle = grN; ctx.lineCap = 'round'; ctx.lineWidth = 46;
    ctx.beginPath(); ctx.moveTo(38, -94); ctx.lineTo(hrx - 4, hry + 6); ctx.stroke();
    // yakın bacaklar
    govdeye(-48 + hN, -6 + hNy); arkaBacak(ctx, grN, BK, -48, -88, AX, AY, 17);
    ctx.strokeStyle = 'rgba(60,32,18,0.18)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(-46, -84, 27, -0.6, 0.9); ctx.stroke();
    govdeye(48 + fN, -6 + fNy); onBacak(ctx, grN, BK, 44, -86, AX, AY, 28, 18);
    // baş
    ctx.save(); ctx.translate(hrx, hry);
    bilboBas(ctx, bas, t, mutlu, dil, kulA, mutlu ? 0 : blink, kA, true);
    ctx.restore();
    ctx.restore();
    if (poz === 'kokla') {
      ctx.lineCap = 'round';
      for (var j = 0; j < 3; j++) {
        var q = (t * 1.2 + j / 3) % 1;
        ctx.strokeStyle = 'rgba(255,250,235,' + (0.7 * (1 - q)).toFixed(3) + ')'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(148 + q * 22, -12 - q * 30, 5 + q * 8, PI * 1.2, PI * 1.9); ctx.stroke();
      }
    }
  }
  function bilbo(ctx, x, y, t, d) {
    try {
      d = d || BOS; t = t || 0;
      var poz = d.poz || 'otur', yon = d.yon === -1 ? -1 : 1, k = d.k || 0;
      var nefes = sin(t * 2.2), bb = (t * 0.26) % 1, blink = bb < 0.05 ? sin(bb / 0.05 * PI) : 0;
      ctx.save(); ctx.translate(x, y);
      if (poz === 'otur') {
        yumusak(ctx, 'golge', -4, -1, 80, 12);
        ctx.scale(yon, 1);
        var kw = sin(t * 1.5) * 7 + sin(t * 3.1) * 1.5;   // yavaş, keyifli kuyruk süpürmesi
        ctx.lineCap = 'round'; ctx.strokeStyle = BK.d; ctx.lineWidth = 14; ctx.beginPath(); ctx.moveTo(-40, -14); ctx.quadraticCurveTo(-70, -4, -88, -10 + kw); ctx.stroke();
        ctx.strokeStyle = BK.b; ctx.lineWidth = 10; ctx.stroke();
        bacak(ctx, 8, -88, 0.04, 86, BKK, 14);     // uzak ön bacak
        ctx.save(); ctx.translate(0, nefes * 0.6);
        ctx.fillStyle = govdeGr(ctx, 'bilO', -20, -120, -6, -70, 100);
        ctx.beginPath(); ctx.moveTo(-62, -50); ctx.bezierCurveTo(-62, -112, -26, -158, 18, -152);
        ctx.bezierCurveTo(50, -148, 52, -110, 44, -80); ctx.bezierCurveTo(38, -44, 8, -18, -26, -16);
        ctx.bezierCurveTo(-56, -16, -64, -30, -62, -50); ctx.fill();
        ctx.restore();
        ball(ctx, -30, -44, 38, 36, BK);              // kalça
        ball(ctx, 2, -9, 28, 10, BK);                // arka pati
        bacak(ctx, 24, -88, 0.0, 86, BK, 15.5);         // yakın ön bacak
        // boyun: gövdeyle aynı gradyanla akar (ayrı top/yumru yok)
        ctx.save(); ctx.translate(0, nefes * 0.6); ctx.strokeStyle = govdeGr(ctx, 'bilO', -20, -120, -6, -70, 100); ctx.lineCap = 'round'; ctx.lineWidth = 46;
        ctx.beginPath(); ctx.moveTo(6, -116); ctx.lineTo(16, -146 + nefes * 0.6); ctx.stroke(); ctx.restore();
        ctx.save(); ctx.translate(24, -146 + nefes * 1.2);
        // ara sıra merakla başını yana eğer (≈7 sn'de bir, yumuşak), kulak arada bir seğirir
        var ec = (t * 0.14) % 1, egim = ec < 0.3 ? sin(ec / 0.3 * PI) : 0;
        egim = egim * egim * (3 - 2 * egim);
        var sg = (t * 0.23 + 0.4) % 1, segir = sg < 0.06 ? sin(sg / 0.06 * PI) * -0.22 : 0;
        ctx.rotate(-0.2 * egim);
        bilboBas(ctx, -0.12 + sin(t * 0.7) * 0.05 - 0.06 * egim, t, false, false, sin(t * 1.1) * 0.04 + segir - 0.12 * egim, blink, 0, true);
        ctx.restore();
      } else {
        bilboAyakta(ctx, poz, t, k, nefes, blink, yon, x);
      }
      ctx.restore();
    } catch (e) {
      try { ctx.restore(); } catch (x) {}
      if (g.DF && DF.hata) DF.hata('KARAKTER.bilbo', e);
    }
  }

  /* ---------- tanık kuş (serçe) ---------- */
  var KG = T('#D3A57A', '#A97852', '#764F33', 'kus'), KK = T('#FFFFFF', '#F5E6CB', '#D6BF9A', 'kusK'), KW = T('#A57656', '#7D5438', '#523520', 'kusW'),
    KC = T('#B9835A', '#8E5C3B', '#5E3B24', 'kusC'), KGA = T('#F4B57A', '#D9894A', '#A8602C', 'kusG');
  function kus(ctx, x, y, t, d) {
    try {
      d = d || BOS; t = t || 0;
      var poz = d.poz || 'otur', yon = d.yon === -1 ? -1 : 1;
      var by = 0, kan = 0, gaga = 0, mutlu = false, bt = sin(t * 0.9) * 0.08, kuy = sin(t * 1.7) * 0.08, nef = sin(t * 2.6) * 0.8;
      var bl = ((t * 0.3 + 0.4) % 1) < 0.05;
      if (poz === 'konus') { gaga = 0.5 + 0.5 * sin(t * 16); by = -abs(sin(t * 8)) * 3; bt = -0.15 + sin(t * 4) * 0.05; }
      else if (poz === 'sevin') { by = -abs(sin(t * 7)) * 16; kan = 0.6 + 0.6 * sin(t * 22); mutlu = true; gaga = 0.4; kuy = sin(t * 14) * 0.25; }
      else { var pk = (t * 0.22) % 1; if (pk < 0.08) bt = sin(pk / 0.08 * PI) * 0.35; }
      ctx.save(); ctx.translate(x, y);
      yumusak(ctx, 'golge', 0, -1, 28 * (1 + by / 60), 6);
      ctx.scale(yon, 1); ctx.translate(0, by);
      // bacaklar
      ctx.strokeStyle = '#9A6A45'; ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.beginPath();
      ctx.moveTo(-5, -14); ctx.lineTo(-6, 0); ctx.lineTo(-11, 1); ctx.moveTo(-6, 0); ctx.lineTo(-1, 1);
      ctx.moveTo(6, -14); ctx.lineTo(6, 0); ctx.lineTo(1, 1); ctx.moveTo(6, 0); ctx.lineTo(11, 1); ctx.stroke();
      // kuyruk
      ctx.save(); ctx.translate(-18, -30); ctx.rotate(kuy);
      ctx.fillStyle = KW.d; ctx.beginPath(); ctx.moveTo(4, 6); ctx.lineTo(-24, -14); ctx.quadraticCurveTo(-26, -22, -18, -22); ctx.lineTo(6, -6); ctx.closePath(); ctx.fill();
      ctx.restore();
      ball(ctx, 0, -29 + nef * 0.3, 26, 22 + nef * 0.4, KG);
      ball(ctx, 7, -23, 17, 15, KK);
      // kanat
      ctx.save(); ctx.translate(-4, -36); ctx.rotate(-kan);
      ball(ctx, -6, 8, 17, 11, KW, 0.38);
      ctx.strokeStyle = 'rgba(255,240,215,0.6)'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(-16, 4); ctx.lineTo(0, 9); ctx.moveTo(-17, 10); ctx.lineTo(-2, 14); ctx.stroke();
      ctx.restore();
      // baş
      ctx.save(); ctx.translate(11, -51); ctx.rotate(bt);
      // tepede iki minik tüy (sevimli perçem)
      ctx.save(); ctx.rotate(kuy * 0.6); ball(ctx, -4, -19, 3.2, 6.5, KC, -0.5); ball(ctx, 1, -20, 3, 6, KC, 0.15); ctx.restore();
      ball(ctx, 0, 0, 20, 18.5, KG);
      ctx.save(); ctx.beginPath(); ctx.arc(0, 0, 20, 0, TAU); ctx.clip(); ball(ctx, -4, -13, 19, 11, KC); ctx.restore();
      ball(ctx, 7, 6, 10, 8, KK);
      // gaga
      ctx.fillStyle = KGA.d; ctx.beginPath(); ctx.moveTo(17, 2); ctx.lineTo(26, 4 + gaga * 5); ctx.lineTo(17, 6.5); ctx.closePath(); ctx.fill();
      ctx.fillStyle = KGA.b; ctx.beginPath(); ctx.moveTo(17, -3); ctx.lineTo(28, 1); ctx.lineTo(17, 3 - gaga * 0.5); ctx.closePath(); ctx.fill();
      // göz
      if (mutlu) { ctx.strokeStyle = GOZ; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.arc(7, -1, 3.8, PI * 1.1, PI * 1.9); ctx.stroke(); }
      else if (bl) { ctx.strokeStyle = GOZ; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.arc(7, -3, 3.5, PI * 0.2, PI * 0.8); ctx.stroke(); }
      else if (d.uykulu) {   // yarı kapalı, mahmur (tatlı uykulu) göz: düz kapak, altta yuvarlak yarım, yumuşak kirpik
        ctx.fillStyle = 'rgba(118,79,51,0.28)'; ctx.beginPath(); ctx.ellipse(7.5, -0.6, 6, 6, 0, PI, TAU); ctx.closePath(); ctx.fill();
        ctx.fillStyle = GOZ; ctx.beginPath(); ctx.ellipse(7.5, -0.6, 5, 4.2, 0, 0, PI); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#FFFFFF'; el(ctx, 9.6, 1.3, 1.1, 1); ctx.fill();
        ctx.strokeStyle = GOZ; ctx.lineWidth = 1.7; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(1.8, -0.6); ctx.lineTo(13.2, -0.6); ctx.stroke();
      }
      else {
        ctx.fillStyle = GOZ; el(ctx, 7.5, -2, 5, 5.8); ctx.fill();
        ctx.fillStyle = 'rgba(150,96,72,0.6)'; el(ctx, 7.6, 0.6, 3, 2); ctx.fill();
        ctx.fillStyle = '#FFFFFF'; el(ctx, 6, -4.2, 2, 2); ctx.fill(); el(ctx, 9.4, 0.4, 0.9, 0.9); ctx.fill();
      }
      yumusak(ctx, 'yanak', 9, 8, 6, 4, 0.6);
      ctx.restore();
      ctx.restore();
    } catch (e) {
      try { ctx.restore(); } catch (x) {}
      if (g.DF && DF.hata) DF.hata('KARAKTER.kus', e);
    }
  }

  /* ---------- kayıp eşyalar (birim: yarıçap 100) ---------- */
  function simit(ctx, x, y, r) {
    ctx.lineWidth = r * 0.62; ctx.strokeStyle = '#9A5A26'; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.stroke();
    ctx.lineWidth = r * 0.5; ctx.strokeStyle = '#C97F38'; ctx.beginPath(); ctx.arc(x - r * 0.04, y - r * 0.05, r, 0, TAU); ctx.stroke();
    ctx.lineWidth = r * 0.16; ctx.strokeStyle = 'rgba(255,214,150,0.55)'; ctx.beginPath(); ctx.arc(x - r * 0.08, y - r * 0.1, r * 1.03, PI * 1.05, PI * 1.6); ctx.stroke();
    ctx.fillStyle = '#FFF1D2';
    for (var i = 0; i < 14; i++) {
      var a = i * 0.449 + 0.2, rr = r * (0.82 + (i % 3) * 0.16);
      el(ctx, x + cos(a) * rr, y + sin(a) * rr, 1.6 * r / 20, 1 * r / 20, a); ctx.fill();
    }
  }
  // Simit Sokağı: tüm simgeler aynı 200 birimlik kutuda, panoda da okunacak şekilde.
  function sokakEsya(c, ad, t) {
    function boya(a,b,d,y,z){
      var g=c.createLinearGradient(0,y,0,z);g.addColorStop(0,a);g.addColorStop(.54,b);g.addColorStop(1,d);return g;
    }
    function sekil(path,renk,kenar,k){
      var p=new Path2D(path);
      if(renk){c.fillStyle=renk;c.fill(p);}
      if(kenar){c.lineWidth=k;c.strokeStyle=kenar;c.stroke(p);}
    }
    function nokta(x,y,w,h,renk,ac){el(c,x,y,w,h,ac);c.fillStyle=renk;c.fill();}
    function cubuk(d){sekil(d,null,'#865143',10);sekil(d,null,'#FABB62',5);}
    var i;
    yumusak(c,'golge',0,81,ad==='semsiye'?44:76,10);
    if(ad==='semsiye'){
      c.rotate(.19);
      cubuk('M0 -80V56Q0 82 -17 82Q-36 82 -36 63');
      sekil('M-89 6 Q-81 -64 0 -70 Q81 -65 89 6 Q64 -13 43 5 Q0 -16 -43 5 Q-64 -13 -89 6Z',boya('#FFB48D','#EC554E','#B32D51',-69,5),'#9B3C46',4);
      sekil('M-43 4Q-38 -57 0 -69Q38 -57 43 4Q0 -16 -43 4Z',boya('#FFE1B2','#FF7B5F','#DF3F42',-70,6),'#AD4040',2);
      sekil('M-89 6 Q-64 -13 -43 5 Q0 -16 43 5 Q64 -13 89 6',null,'#FFDA89',4);
      for(i=-2;i<=2;i++)nokta(i*44,Math.abs(i)===2?7:i?5:-6,4,4,'#EBA94D');
      sekil('M-60 -41Q-44 -55 -24 -58',null,'#FFE6B7',5);
    }else if(ad==='pasta'){
      nokta(0,53,87,23,'#4F8397');nokta(0,48,87,22,'#CFF9F6');
      sekil('M-69 -26 V42C-69 72 69 72 69 42V-26Z',boya('#FFC780','#FFDCA5','#D47743',-10,60),'#A66143',3);
      for(i=0;i<2;i++){
        c.save();c.translate(0,i*25);sekil('M-68 2C-62 29 62 29 68 2',null,'#FDF6DF',11);
        sekil('M-68 4C-62 30 62 30 68 4',null,'#D64F67',5);c.restore();
      }
      sekil('M-72 -26V-4 Q-66 14 -56 3Q-43 32 -31 8Q-12 2 -8 18Q0 33 10 15Q19 0 31 10Q52 24 54 3Q66 12 72 -6V-26Z','#FFF4DF','#DE9F83',2);
      nokta(0,-26,73,24,'#FFFBEB');nokta(0,-26,59,17,'#FFBDC2');
      for(i=-1;i<=1;i++){
        c.save();c.translate(i*37,i?-35:-49);c.rotate(i*.2);
        sekil('M-17 0Q-21 -17 0 -17Q21 -17 17 0Q11 19 0 21Q-11 19 -17 0Z',boya('#FF8D75','#EC3B54','#B11C46',-17,21),'#BA3B4D',2);
        nokta(-7,-6,3,5,'#FFDCAD',.5);nokta(5,0,2,3,'#FFDCAD');nokta(-4,7,2,3,'#FFDCAD');
        sekil('M0 -20L-17 -24L-9 -14L-16 -11L-3 -11L1 -6L6 -14L16 -12L9 -19L16 -25Z','#5D9D62');c.restore();
      }
    }else if(ad==='davul'){
      c.rotate(-.13);
      nokta(0,47,73,23,'#A35B35');
      sekil('M-69 -23V43C-69 72 69 72 69 43V-23Z',boya('#902C44','#E25550','#AE3042',-21,64));
      sekil('M-66 40L-50 -6L-27 59L0 -1L29 59L50 -6L66 40',null,'#FFE9AA',6);
      sekil('M-69 43C-69 72 69 72 69 43',null,'#F7B34E',9);
      nokta(0,-20,75,26,'#9C4F41');nokta(0,-24,75,25,'#FFC24F');nokta(0,-25,67,20,'#FFF0C8');
      cubuk('M-69 -83L6 -26M70 -80L-7 -22');
      nokta(6,-26,10,10,'#338E9F');nokta(-7,-22,10,10,'#55B9C1');
    }else{
      yumusak(c,'isik',0,0,112,112,.66+.1*sin(t*2));
      nokta(0,-77,11,12,'#9A6133');nokta(0,-78,6,6,'#FDE4A4');
      sekil('M0 -76L27 -26L84 -16L43 26L52 80L0 54L-52 80L-43 26L-84 -16L-27 -26Z',boya('#FFFEC8','#FFE582','#FFAB37',-77,75),'#AF6027',6);
      for(i=0;i<5;i++){c.save();c.translate(0,10);c.rotate(Math.PI*2*i/5);
        sekil('M0 -84L26 -36L0 0Z','rgba(224,113,28,.42)');sekil('M0 -84L-26 -36L0 0Z','rgba(255,255,214,.52)');c.restore();}
      nokta(0,8,23,23,'#FFFAD2');nokta(0,8,15,15,'#FFFFFC');
    }
  }

  function esya(ctx, ad, x, y, r, t) {
    try {
      t = t || 0;
      ctx.save(); ctx.translate(x, y); ctx.scale(r / 100, r / 100); ctx.rotate(sin(t * 1.4) * 0.025);
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      var i;
      if (ad === 'semsiye' || ad === 'pasta' || ad === 'davul' || ad === 'yildiz') {
        sokakEsya(ctx, ad, t);
      } else if (ad !== 'sepet' && ad !== 'top' && ad !== 'ucurtma' && ad !== 'bal' && ad !== 'zil' && ad !== 'tren' &&
                 g.ESYA_EK && typeof g.ESYA_EK[ad] === 'function') {
        // eklenti eşyaları (esyalar1.js / esyalar2.js): aynı −100…100 kutu
        ctx.save();
        try { g.ESYA_EK[ad](ctx, t); } catch (ee) { if (g.DF && DF.hata) DF.hata('ESYA_EK.' + ad, ee); }
        ctx.restore();
      } else if (ad === 'sepet') {
        yumusak(ctx, 'golge', 0, 74, 80, 12);
        ctx.strokeStyle = '#8A5A2E'; ctx.lineWidth = 13; ctx.beginPath(); ctx.moveTo(-58, -8); ctx.bezierCurveTo(-56, -96, 56, -96, 58, -8); ctx.stroke();
        ctx.strokeStyle = '#C48A4E'; ctx.lineWidth = 8; ctx.stroke();
        simit(ctx, -2, -30, 26); simit(ctx, -34, -14, 24); simit(ctx, 32, -16, 24);
        var gr = GC.sepet;
        if (!gr) { gr = ctx.createLinearGradient(0, -10, 0, 72); gr.addColorStop(0, '#E0A764'); gr.addColorStop(1, '#9C6433'); GC.sepet = gr; }
        ctx.beginPath(); ctx.moveTo(-74, -6); ctx.lineTo(74, -6); ctx.lineTo(58, 64); ctx.quadraticCurveTo(0, 78, -58, 64); ctx.closePath(); ctx.fillStyle = gr; ctx.fill();
        ctx.save(); ctx.clip();
        ctx.strokeStyle = 'rgba(110,65,30,0.45)'; ctx.lineWidth = 3;
        for (i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(-80, 12 + i * 16); ctx.quadraticCurveTo(0, 18 + i * 16, 80, 12 + i * 16); ctx.stroke(); }
        ctx.fillStyle = 'rgba(255,220,160,0.35)';
        for (i = 0; i < 4; i++) for (var j = -5; j <= 5; j++) { el(ctx, j * 14 + (i % 2) * 7, 6 + i * 16, 5, 4.5); ctx.fill(); }
        ctx.restore();
        ctx.strokeStyle = '#9C6433'; ctx.lineWidth = 11; ctx.beginPath(); ctx.moveTo(-76, -6); ctx.lineTo(76, -6); ctx.stroke();
        ctx.strokeStyle = '#E8B377'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-74, -8); ctx.lineTo(74, -8); ctx.stroke();
      } else if (ad === 'top') {
        yumusak(ctx, 'golge', 0, 78, 70, 12);
        ball(ctx, 0, 0, 78, 78, T('#FF9A8C', '#E0493F', '#9E2C26', 'top'));
        ctx.save(); el(ctx, 0, 0, 78, 78); ctx.clip();
        ctx.strokeStyle = '#FFF3DC'; ctx.lineWidth = 18; ctx.beginPath(); ctx.ellipse(0, 4, 90, 30, -0.25, 0, TAU); ctx.stroke();
        ctx.restore();
        ctx.fillStyle = '#FFF3DC'; ctx.beginPath();
        for (i = 0; i < 10; i++) { var a = -PI / 2 + i * PI / 5, rr = i % 2 ? 9 : 22; ctx.lineTo(18 + cos(a) * rr, -36 + sin(a) * rr); }
        ctx.closePath(); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.55)'; el(ctx, -32, -40, 16, 10, -0.7); ctx.fill();
      } else if (ad === 'ucurtma') {
        // kuyruk
        ctx.strokeStyle = '#7A5A4A'; ctx.lineWidth = 3.5; ctx.beginPath(); ctx.moveTo(0, 50);
        for (i = 1; i <= 10; i++) ctx.lineTo(sin(i * 0.9 + t * 3) * 10 + i * 4, 50 + i * 5);
        ctx.stroke();
        var fy = ['#7A4E7E', '#8DB38B', '#F2B84B'];
        for (i = 0; i < 3; i++) {
          var bx = sin((i * 3 + 3) * 0.9 + t * 3) * 10 + (i * 3 + 3) * 4, byy = 50 + (i * 3 + 3) * 5;
          ctx.fillStyle = fy[i]; ctx.beginPath(); ctx.moveTo(bx, byy); ctx.quadraticCurveTo(bx - 10, byy - 14, bx - 16, byy - 8); ctx.quadraticCurveTo(bx - 18, byy + 4, bx - 14, byy + 9); ctx.closePath(); ctx.fill();
          ctx.beginPath(); ctx.moveTo(bx, byy); ctx.quadraticCurveTo(bx + 10, byy - 14, bx + 16, byy - 8); ctx.quadraticCurveTo(bx + 18, byy + 4, bx + 14, byy + 9); ctx.closePath(); ctx.fill();
          ctx.beginPath(); ctx.arc(bx, byy, 3.6, 0, TAU); ctx.fill();
        }
        var Q = [[0, -92], [58, -18], [0, 50], [-58, -18]], cy0 = -18;
        var rk = ['#F2B84B', '#D9674A', '#F2B84B', '#D9674A'];
        for (i = 0; i < 4; i++) {
          var A = Q[i], B = Q[(i + 1) % 4];
          ctx.fillStyle = rk[i]; ctx.beginPath(); ctx.moveTo(0, cy0); ctx.lineTo(A[0], A[1]); ctx.lineTo(B[0], B[1]); ctx.closePath(); ctx.fill();
        }
        ctx.fillStyle = 'rgba(255,255,255,0.22)'; ctx.beginPath(); ctx.moveTo(0, cy0); ctx.lineTo(0, -92); ctx.lineTo(-58, -18); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = '#8A5A2E'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(0, -92); ctx.lineTo(0, 50); ctx.moveTo(-58, -18); ctx.lineTo(58, -18); ctx.stroke();
        ctx.strokeStyle = 'rgba(160,80,50,0.6)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, -92); ctx.lineTo(58, -18); ctx.lineTo(0, 50); ctx.lineTo(-58, -18); ctx.closePath(); ctx.stroke();
      } else if (ad === 'bal') {
        yumusak(ctx, 'golge', 0, 80, 66, 11);
        var gb = GC.bal;
        if (!gb) { gb = ctx.createRadialGradient(-22, -10, 6, 0, 16, 80); gb.addColorStop(0, '#FFD877'); gb.addColorStop(0.55, '#EFA531'); gb.addColorStop(1, '#B46B16'); GC.bal = gb; }
        ctx.fillStyle = gb; ctx.beginPath(); ctx.moveTo(-44, -40); ctx.quadraticCurveTo(-64, -30, -62, 20); ctx.quadraticCurveTo(-60, 78, 0, 78);
        ctx.quadraticCurveTo(60, 78, 62, 20); ctx.quadraticCurveTo(64, -30, 44, -40); ctx.closePath(); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.4)'; el(ctx, -40, 12, 7, 30, 0.05); ctx.fill();
        // etiket
        ball(ctx, 6, 22, 30, 24, T('#FFFFFF', '#FFF3DC', '#E3D0AE', 'etk'));
        ctx.fillStyle = '#E39A2B'; ctx.beginPath(); ctx.moveTo(6, 6); ctx.bezierCurveTo(16, 20, 18, 30, 6, 36); ctx.bezierCurveTo(-6, 30, -4, 20, 6, 6); ctx.fill();
        // bez kapak
        ctx.fillStyle = '#D9674A'; ctx.beginPath(); ctx.moveTo(-54, -44); ctx.quadraticCurveTo(0, -66, 54, -44); ctx.lineTo(62, -18); ctx.quadraticCurveTo(40, -24, 30, -14);
        ctx.quadraticCurveTo(10, -24, -8, -14); ctx.quadraticCurveTo(-30, -24, -44, -14); ctx.quadraticCurveTo(-58, -22, -62, -18); ctx.closePath(); ctx.fill();
        ctx.save(); ctx.clip();   // kareli bez: desen bezin içinde kalır
        ctx.fillStyle = 'rgba(255,243,220,0.62)';
        for (i = -5; i <= 5; i++) { ctx.fillRect(i * 14 - 3, -66, 7, 56); }
        for (j = 0; j < 4; j++) ctx.fillRect(-70, -60 + j * 13, 140, 6);
        ctx.fillStyle = 'rgba(120,40,30,0.18)'; ctx.beginPath(); ctx.moveTo(-70, -26); ctx.quadraticCurveTo(0, -36, 70, -26); ctx.lineTo(70, -8); ctx.lineTo(-70, -8); ctx.closePath(); ctx.fill();
        ctx.restore();
        ctx.strokeStyle = '#7A4E7E'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-52, -34); ctx.quadraticCurveTo(0, -42, 52, -34); ctx.stroke();
        ctx.beginPath(); ctx.ellipse(-10, -30, 8, 5, -0.5, 0, TAU); ctx.ellipse(8, -30, 8, 5, 0.5, 0, TAU); ctx.stroke();
        // damla
        ctx.fillStyle = '#EFA531'; ctx.beginPath(); ctx.moveTo(30, -14); ctx.quadraticCurveTo(34, 2, 32, 8); ctx.arc(30, 8, 4.5, 0, PI); ctx.quadraticCurveTo(26, 0, 24, -14); ctx.fill();
      } else if (ad === 'zil') {
        ctx.save(); ctx.translate(0, -62); ctx.rotate(sin(t * 3.2) * 0.14);
        yumusak(ctx, 'isik', 0, 70, 80, 70, 0.25 + 0.1 * sin(t * 3));
        var gz = GC.zil;
        if (!gz) { gz = ctx.createRadialGradient(-20, 30, 6, 0, 60, 80); gz.addColorStop(0, '#FFF0B8'); gz.addColorStop(0.5, '#F2B84B'); gz.addColorStop(1, '#A8741C'); GC.zil = gz; }
        ball(ctx, 0, 130, 15, 15, T('#E8C778', '#B88A2E', '#7A5A18', 'dil'));
        ctx.fillStyle = gz; ctx.beginPath(); ctx.moveTo(0, 8); ctx.bezierCurveTo(-40, 8, -42, 50, -46, 80); ctx.quadraticCurveTo(-52, 108, -72, 118);
        ctx.quadraticCurveTo(0, 136, 72, 118); ctx.quadraticCurveTo(52, 108, 46, 80); ctx.bezierCurveTo(42, 50, 40, 8, 0, 8); ctx.fill();
        ctx.fillStyle = '#C98F2A'; el(ctx, 0, 118, 72, 10); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.5)'; el(ctx, -22, 50, 7, 26, 0.12); ctx.fill();
        // fiyonk
        ctx.fillStyle = '#7A4E7E';
        ctx.beginPath(); ctx.moveTo(0, 6); ctx.quadraticCurveTo(-30, -18, -34, 4); ctx.quadraticCurveTo(-30, 22, 0, 6); ctx.fill();
        ctx.beginPath(); ctx.moveTo(0, 6); ctx.quadraticCurveTo(30, -18, 34, 4); ctx.quadraticCurveTo(30, 22, 0, 6); ctx.fill();
        ctx.beginPath(); ctx.moveTo(-3, 8); ctx.lineTo(-14, 30); ctx.lineTo(-6, 28); ctx.lineTo(-2, 34); ctx.lineTo(2, 10); ctx.fill();
        ball(ctx, 0, 6, 8, 7, T('#B58AB4', '#7A4E7E', '#533355', 'fyk'));
        ctx.restore();
      } else if (ad === 'tren') {
        yumusak(ctx, 'golge', 0, 66, 92, 11);
        // duman
        for (i = 0; i < 3; i++) { var q = (t * 0.5 + i / 3) % 1; yumusak(ctx, 'isik', 40 + q * 10 - i * 2, -70 - q * 40, 14 + q * 12, 12 + q * 10, 0.9 * (1 - q)); ctx.globalAlpha = 1; }
        // kabin
        ball(ctx, -40, -10, 40, 44, T('#5A6A96', '#2E3A5C', '#1C2440', 'kab'));
        ctx.fillStyle = '#FFF3DC'; ctx.fillRect(-58, -34, 30, 24);
        ctx.fillStyle = '#F2B84B'; ctx.fillRect(-86, -58, 92, 14);
        // kazan
        ctx.fillStyle = '#D9674A'; ctx.beginPath(); ctx.moveTo(-8, -30); ctx.lineTo(70, -30); ctx.quadraticCurveTo(86, -30, 86, -10); ctx.quadraticCurveTo(86, 14, 70, 14); ctx.lineTo(-8, 14); ctx.closePath(); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.3)'; ctx.fillRect(-4, -26, 76, 7);
        ctx.fillStyle = '#F2B84B'; ctx.fillRect(18, -30, 6, 44); ctx.fillRect(46, -30, 6, 44);
        ctx.fillStyle = '#2E3A5C'; ctx.fillRect(34, -60, 18, 30); ctx.fillRect(28, -66, 30, 10);
        ctx.fillStyle = '#B04A35'; ctx.fillRect(-90, 12, 184, 12);
        // tekerler
        var w = [[-56, 34, 20], [-12, 38, 16], [26, 38, 16], [62, 38, 16]];
        for (i = 0; i < 4; i++) {
          ball(ctx, w[i][0], w[i][1], w[i][2], w[i][2], T('#5A6A96', '#2E3A5C', '#151B30', 'tek'));
          ball(ctx, w[i][0], w[i][1], w[i][2] * 0.4, w[i][2] * 0.4, BKUN);
        }
        ctx.fillStyle = '#F2B84B'; el(ctx, 88, -10, 6, 9); ctx.fill();
      }
      // minik, yavaş pırıltı (yanıp sönme değil: ara sıra yumuşakça belirir)
      var pz = sin(t * 1.9 + (ad.length * 1.7)), pa = pz > 0 ? pz * pz * pz : 0;
      if (pa > 0.02) {
        ctx.save(); ctx.translate(-46, -58); ctx.rotate(t * 0.6); ctx.globalAlpha *= pa * 0.9; ctx.fillStyle = '#FFF8DC';
        ctx.beginPath(); ctx.moveTo(0, -15); ctx.quadraticCurveTo(2, -2, 15, 0); ctx.quadraticCurveTo(2, 2, 0, 15); ctx.quadraticCurveTo(-2, 2, -15, 0); ctx.quadraticCurveTo(-2, -2, 0, -15); ctx.fill();
        ctx.restore();
      }
      ctx.restore();
    } catch (e) {
      try { ctx.restore(); } catch (x) {}
      if (g.DF && DF.hata) DF.hata('KARAKTER.esya', e);
    }
  }

  g.KARAKTER = { ciz: ciz, kutu: kutu, SES: SES, RENK: RENK, ozellikCiz: ozellikCiz, bilbo: bilbo, kus: kus, esya: esya, TURLER: Object.keys(SP) };
})(typeof window !== 'undefined' ? window : globalThis);
