/* Dedektifin çalışma masası (araştırma masası). Tüm konumlar 1600 × 1000 sahne uzayında.
   MERCEK.make(v, i, ip) → masa oyunu nesnesi ya da null. Tür ip.mini'den gelir ('toz' ya da {tur:'toz', kat:'bugu'} …).
     Eski çağrı: ilk değişken SAYI ise VAKALAR.bul(no).ipuclari[i].mini, o da yoksa bugünkü vaka tablosu kullanılır.
   MERCEK.draw(c,o,t) · MERCEK.tap(o,x,y,surukle) · MERCEK.release(o,x,y) · MERCEK.next(o) → {x,y} | {x,y,x2,y2}
   MERCEK.turVar(ad) · MERCEK.ALAN (iç alan). Dönüş kodları: 0 · 2 ara adım · 1 bitti · -1 yanlış (yumuşak sallanma) · 3 sesi yeniden çal.
   Eklenti kapısı (PLAN50 §7.4): window.MASA_EK[tur] = {soz, kur, ciz, dokun, birak, sonraki}; her çağrıda aranır.
   Yerleşik türler de aynı biçimdedir: toz, resim, iz, ip, ses, yol. */
(function(g){
'use strict';
var ALAN={x:330,y:262,w:940,h:536};
var plan=[[],['toz'],['resim'],['iz'],[null,'ip'],['ses'],['yol','iz'],['iz',null,'resim'],['yol','toz'],[null,'ses','ip'],['ip','iz','yol']];
var xler=[510,800,1090],KY=665,tau=Math.PI*2;
var RENKLER=['kirmizi','mavi','sari','yesil'];
var SESLI0=['kedi','ordek','kurbaga','marti','baykus','kuzu','inek'];
var SES0={kedi:'miyav',ordek:'vak',kurbaga:'vrak',fare:'cik',ayi:'homur',tavsan:'hop',kirpi:'hisir',tilki:'tiss',
  marti:'gak',kaplumbaga:'tok',baykus:'huhu',sincap:'cit',kuzu:'mee',inek:'moo'};

function hata(et,e){try{if(g.DF&&DF.hata)DF.hata(et,e);}catch(x){}}
function zaman(){return g.DF&&typeof DF.zaman==='number'?DF.zaman:0;}
function rnd(){return Math.random();}
function sec1(a){return a[Math.floor(rnd()*a.length)];}
function karistir(a){for(var i=a.length-1;i>0;i--){var j=Math.floor(rnd()*(i+1)),x=a[i];a[i]=a[j];a[j]=x;}return a;}
function rr(c,x,y,w,h,r){c.beginPath();if(c.roundRect)c.roundRect(x,y,w,h,r);else{
  c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath();}}
function kutu(c,x,y,w,h,r,fill,line,l){
  rr(c,x,y,w,h,r);c.fillStyle=fill;c.fill();
  if(line){c.strokeStyle=line;c.lineWidth=l||4;c.stroke();}
}
function oval(c,x,y,a,b,color){c.fillStyle=color;c.beginPath();c.ellipse(x,y,a,b,0,0,tau);c.fill();}
function degrade(c,y,h,a,b){var gr=c.createLinearGradient(0,y,0,y+h);gr.addColorStop(0,a);gr.addColorStop(1,b);return gr;}
/* İpucu resmi: IPUCU.kart varsa o, yoksa KARAKTER.ozellikCiz. */
function kart(c,ip,x,y,r,t){
  try{
    if(g.IPUCU&&IPUCU.kart){IPUCU.kart(c,ip,x,y,r,t);return;}
    if(g.KARAKTER&&KARAKTER.ozellikCiz){
      var d=ip.deger;if(Array.isArray(d))d=d[0];
      KARAKTER.ozellikCiz(c,ip.ozellik,d,x,y,r,t);
    }
  }catch(e){hata('MERCEK.kart',e);}
}
function ozellik(c,oz,d,x,y,r,t){kart(c,{ozellik:oz,deger:d},x,y,r,t);}
function kesinTek(ip){var d=ip&&ip.deger;return Array.isArray(d)?d[0]:d;}
function turlerVar(){return g.KARAKTER&&KARAKTER.TURLER?KARAKTER.TURLER:null;}
function cizilir(tur){var T=turlerVar();return !T||T.indexOf(tur)>=0;}
function sesi(tur){return (g.KARAKTER&&KARAKTER.SES&&KARAKTER.SES[tur])||SES0[tur];}

/* ---------- ortak üç kart (resim, ip, ses) ---------- */
function kartSec(o,x,y){
  for(var i=0;i<3;i++)if(Math.abs(x-xler[i])<125&&Math.abs(y-KY)<124)return i;
  return -1;
}
function kartlar(c,o,t,ic){
  for(var i=0;i<3;i++){
    var d=t-o.miss,bad=i===o.which&&d<.4,ok=o.done&&o.answer===i;
    c.save();c.translate(xler[i]+(bad?7*Math.sin(d*Math.PI*3/.4)*(1-d/.4):0),KY);
    kutu(c,-118,-105,236,222,28,'#bd855c');
    kutu(c,-118,-115,236,221,28,ok?'#d3efd0':'#fffff5',bad?'#d17a55':ok?'#489770':'#dfa776',6);
    ic(i);c.restore();
  }
}
function kartDokun(o,x,y,move){
  if(move)return 0;
  var i=kartSec(o,x,y);
  if(i<0)return 0;
  o.which=i;return i===o.answer?1:-1;
}
function kartSonraki(o){return {x:xler[o.answer],y:KY};}

/* ---------- toz / buğu / kum / çamur ---------- */
var KAT={
  toz:{soz:'sil_toz',zemin:'#e8f4ec',ic:'#d9c3a3',dis:'rgba(217,195,163,0)',k1:'#c49a6a',k2:'#fbe2b7'},
  bugu:{soz:'sil_bugu',zemin:'#d9eef7',ic:'#f4f9fc',dis:'rgba(236,246,251,0)',k1:'#ffffff',k2:'#cfe6f2'},
  kum:{soz:'sil_kum',zemin:'#f6ead0',ic:'#f0c46a',dis:'rgba(240,196,106,0)',k1:'#c99a4f',k2:'#fff0c6'},
  camur:{soz:'sil_camur',zemin:'#eef3e3',ic:'#8e6243',dis:'rgba(142,98,67,0)',k1:'#6f4a31',k2:'#b88a62'}
};
function katAl(o){return KAT[o.ayar.kat]?o.ayar.kat:'toz';}
function tozYama(c,o,a,i,k,t){
  var u=a.x+Math.sin(i*9)*12,v=a.y+Math.cos(i*25)*10,j;
  if(k.ad==='camur'){
    for(j=0;j<5;j++)oval(c,u+Math.sin(j*2.4+i)*48,v+Math.cos(j*2.4+i)*40,62+j%3*8,54+j%2*8,j%2?'#80553a':k.ic);
    oval(c,u-18,v-22,22,12,'#b88a6299');oval(c,u+30,v+18,9,6,'#c9a07a88');
    return;
  }
  var haze=c.createRadialGradient(u,v,k.ad==='bugu'?84:78,u,v,131);
  haze.addColorStop(0,k.ic);haze.addColorStop(1,k.dis);
  oval(c,u,v,131,131,haze);
  if(k.ad==='bugu'){
    for(j=0;j<7;j++){var px=a.x+Math.sin(j*17+i)*70,py=a.y+Math.cos(j*5+i)*58,r=4+j%3*2;
      oval(c,px,py,r,r*1.15,'#bcd9e8');oval(c,px-r*.3,py-r*.35,r*.35,r*.35,'#ffffff');}
  }else if(k.ad==='kum'){
    for(j=0;j<26;j++)oval(c,a.x+Math.sin(j*13+i)*80,a.y+Math.cos(j*7+i)*66,2+j%2,2,j%3?k.k1:k.k2);
    if(i%3===1){c.strokeStyle='rgba(205,160,86,.55)';c.lineWidth=3;c.lineCap='round';
      for(j=0;j<=1;j++){c.beginPath();c.moveTo(u-46,v+j*34-14);c.quadraticCurveTo(u,v+j*34-26,u+46,v+j*34-14);c.stroke();}}
  }else{
    for(j=0;j<10;j++)oval(c,a.x+Math.sin(j*17+i)*72,a.y+Math.cos(j*5+i)*61,3+j%6,3+j%4,j%2?k.k1:k.k2);
  }
}
function arac(c,ad){
  if(ad==='bugu'){        // bez
    c.rotate(.25);
    kutu(c,-80,-58,160,116,30,'#7fb6d9','#4d86ad',5);
    c.save();rr(c,-77,-55,154,110,28);c.clip();c.fillStyle='#a9d1ea';
    for(var x=-80;x<80;x+=32)c.fillRect(x,-60,14,120);
    c.globalAlpha=.5;for(var y=-60;y<60;y+=32)c.fillRect(-80,y,160,14);c.restore();
    c.strokeStyle='#4d86ad';c.lineWidth=4;c.beginPath();c.moveTo(-60,40);c.quadraticCurveTo(0,20,60,46);c.stroke();
  }else if(ad==='camur'){ // sünger
    c.rotate(-.2);
    kutu(c,-82,-50,164,100,26,'#ffd85c','#d1a12c',5);
    kutu(c,-82,22,164,30,14,'#7cc38d','#4f9463',4);
    var d=[[-50,-22],[-12,-30],[30,-18],[58,-32],[-34,4],[8,0],[46,6]];
    for(var i=0;i<d.length;i++)oval(c,d[i][0],d[i][1],7+i%3*2,5+i%2*2,'#e2b440');
  }else{                  // fırça (toz: turkuaz; kum: turuncu, geniş)
    var kum=ad==='kum';
    c.rotate(-.55);
    kutu(c,-45,-118,90,155,30,kum?'#ef8f4f':'#55a9ac',kum?'#b9622e':'#36798d');
    kutu(c,kum?-100:-87,-32,kum?200:174,100,23,'#fff4c9','#ac7856');
    for(var b=kum?-86:-72;b<=(kum?86:72);b+=18)kutu(c,b-5,10,11,kum?60:69,5,kum?'#e2b55f':'#efb568');
  }
}
var B={};
B.toz={
  soz:function(o){return KAT[katAl(o)].soz;},
  kur:function(o){
    o.kat=katAl(o);
    o.dust=[];for(var i=0;i<15;i++)o.dust.push({x:560+i%5*120,y:384+Math.floor(i/5)*138,clean:false});
  },
  ciz:function(c,o,t){
    var k=KAT[o.kat];k.ad=o.kat;
    kutu(c,425,280,750,495,48,k.zemin,o.kat==='bugu'?'#9bb9c9':'#cda877');
    kart(c,o.ip,800,525,220,t);
    if(!o.done)for(var i=0;i<o.dust.length;i++)if(!o.dust[i].clean)tozYama(c,o,o.dust[i],i,k,t);
    if(o.kat==='bugu'){   // cam pencere çerçevesi
      c.save();rr(c,425,280,750,495,48);c.lineWidth=14;c.strokeStyle='#c99a6b';c.stroke();
      c.globalAlpha=.35;c.strokeStyle='#ffffff';c.lineWidth=10;c.lineCap='round';
      c.beginPath();c.moveTo(470,330);c.lineTo(540,300);c.moveTo(470,370);c.lineTo(600,310);c.stroke();c.restore();
    }
  },
  ust:function(c,o,t){   // araç (fırça/bez/sünger) masanın kenarından taşabilir: kırpılmadan çizilir
    if(!o.done&&(!o.step||t-o.hit<.5)){
      c.save();
      c.translate(o.step&&o.brush?o.brush.x:790+Math.sin(t*3)*122,o.step&&o.brush?o.brush.y-55:553);
      arac(c,o.kat);c.restore();
    }
  },
  dokun:function(o,x,y){
    var r=0;o.brush={x:x,y:y};
    for(var i=0;i<o.dust.length;i++){var a=o.dust[i];if(!a.clean&&Math.hypot(x-a.x,y-a.y)<158){a.clean=true;r=2;}}
    if(r&&o.dust.filter(function(a){return !a.clean;}).length<=2)r=1;
    return r;
  },
  sonraki:function(o){var a=o.dust.filter(function(a){return !a.clean;})[0]||o.dust[0];return {x:a.x,y:a.y};}
};

/* ---------- resim: yarım resmi tamamla ---------- */
function resimYanlislar(ip){
  var oz=ip.ozellik,d=kesinTek(ip),out=[],renk=RENKLER.indexOf(d)>=0;
  var ayni=null;
  if(oz==='sapka'||oz==='atki'||oz==='cizme'){
    ayni=sec1(RENKLER.filter(function(r){return r!==d;}));
  }else if(oz==='el'){
    ayni=sec1(['balon','cicek','dondurma'].filter(function(r){return r!==d;}));
  }
  if(ayni)out.push([oz,ayni]);
  var baska=karistir(['sapka','atki','gozluk'].filter(function(a){return a!==oz;}));
  while(out.length<2){
    var b=baska.shift();
    out.push([b,b==='gozluk'?'var':(renk&&rnd()<.6?d:sec1(RENKLER))]);
  }
  return karistir(out);
}
B.resim={
  soz:'resim_tamam',
  kur:function(o){
    o.answer=Math.floor(rnd()*3);
    var y=resimYanlislar(o.ip);
    o.secenek=[];for(var i=0,j=0;i<3;i++)o.secenek.push(i===o.answer?[o.ip.ozellik,kesinTek(o.ip)]:y[j++]);
  },
  ciz:function(c,o,t){
    function yarim(x,y,r,a,sol){
      c.save();c.translate(x,y);c.beginPath();c.rect(sol?-r*1.3:0,-r*1.25,r*1.3,r*2.5);c.clip();
      ozellik(c,a[0],a[1],0,0,r,t);c.restore();
    }
    var dogru=[o.ip.ozellik,kesinTek(o.ip)];
    kutu(c,550,272,500,248,26,'#fffdf3','#dfa472');
    if(o.done)kart(c,o.ip,800,395,120,t);
    else{
      yarim(800,395,120,dogru,true);
      c.setLineDash([11,12]);kutu(c,800,288,231,215,12,'#f5dbb7','#bc8665',4);c.setLineDash([]);
    }
    kartlar(c,o,t,function(i){yarim(-48,0,92,o.secenek[i],false);});
  },
  dokun:kartDokun,sonraki:kartSonraki
};

/* ---------- ip: aynı kumaşı bul (dört renk, dört desen) ---------- */
var KUMAS={mavi:['#31578c','#5c9cda'],sari:['#bf712a','#f7bd3e'],kirmizi:['#a63449','#e76865'],yesil:['#3f7f45','#79bf6c']};
function kumas(c,renk,r){
  var k=KUMAS[renk]||KUMAS.mavi,dark=k[0],base=k[1],a,j;
  c.save();c.scale(r/96,r/96);
  for(a=-76;a<=76;a+=13)kutu(c,a-3,49,8,25,4,dark);
  kutu(c,-88,-56,176,116,14,base,dark,5);
  c.save();rr(c,-85,-53,170,110,12);c.clip();c.fillStyle='#fff3cc';c.strokeStyle='#fff3cc';
  if(renk==='yesil'){   // zikzak
    c.lineWidth=9;c.lineJoin='round';
    for(j=-30;j<=50;j+=36){c.beginPath();for(a=-96;a<=96;a+=24)c.lineTo(a,j+((a/24)%2?-11:11));c.stroke();}
  }else for(a=-68;a<86;a+=46){
    if(renk==='sari'){c.save();c.translate(a,0);c.rotate(.38);c.fillRect(-7,-80,14,160);c.restore();}
    else if(renk==='kirmizi'){c.save();c.translate(a,0);c.rotate(.7854);c.fillRect(-12,-12,24,24);c.restore();}
    else for(j=-30;j<55;j+=32)oval(c,a,j,8,8,'#ffefbf');
  }
  c.restore();c.setLineDash([5,6]);c.beginPath();c.strokeStyle=dark;c.lineWidth=3;
  c.moveTo(-80,-43);c.lineTo(80,-43);c.moveTo(-80,46);c.lineTo(80,46);c.stroke();c.setLineDash([]);
  c.restore();
}
B.ip={
  soz:'ip_esle',
  kur:function(o){
    var d=kesinTek(o.ip);if(!KUMAS[d])d='mavi';
    o.renk=d;o.answer=Math.floor(rnd()*3);
    o.list=karistir(RENKLER.filter(function(r){return r!==d;})).slice(0,2);
    o.list.splice(o.answer,0,d);
  },
  ciz:function(c,o,t){
    c.save();c.translate(800,396);kumas(c,o.renk,138);c.restore();
    kartlar(c,o,t,function(i){kumas(c,o.list[i],92);});
  },
  dokun:kartDokun,sonraki:kartSonraki
};

/* ---------- ses: bu ses kimin? ---------- */
B.ses={
  soz:'ses_bul',
  kur:function(o){
    var d=kesinTek(o.ip);
    var SESLI=(g.VAKALAR&&VAKALAR.SESLI)||SESLI0;
    if(!sesi(d))d='kedi';
    o.sfx=sesi(d);o.answer=Math.floor(rnd()*3);
    var aday=[],ek=function(tur){if(tur&&tur!==d&&aday.indexOf(tur)<0&&sesi(tur)&&cizilir(tur))aday.push(tur);};
    var sup=(o.v&&o.v.supheliler)||[];
    karistir(sup.map(function(s){return s.tur;})).forEach(ek);
    var list=aday.slice(0,2);aday=[];
    if(list.length<2){karistir(SESLI.slice()).forEach(ek);
      aday.forEach(function(a){if(list.length<2&&list.indexOf(a)<0)list.push(a);});}
    if(list.length<2)['ordek','kurbaga','kedi'].forEach(function(a){if(list.length<2&&a!==d&&list.indexOf(a)<0)list.push(a);});
    list.splice(o.answer,0,d);o.list=list;
  },
  ciz:function(c,o,t){
    var d=t-(o.echo||o.at);
    var sessiz=g.SES&&SES.sessiz;
    if((sessiz||o.replays>=2)&&d<2.4){   // ses duyulmazsa (ya da iki kez dinlendiyse) sahibi hafifçe belirir
      c.save();c.translate(579,396);c.scale(.87,.87);c.globalAlpha=.85;hayvan(c,o,o.answer,t);c.restore();
    }
    oval(c,800,404,105,105,'#a66a42');oval(c,800,394,105,105,'#549ca4');oval(c,792,382,87,87,'#71bbc1');
    c.fillStyle='#fff2c8';c.beginPath();c.moveTo(730,371);c.lineTo(758,371);c.lineTo(798,337);c.lineTo(798,451);c.lineTo(758,418);c.lineTo(730,418);c.fill();
    c.lineCap='round';c.strokeStyle='#fff2c8';c.lineWidth=10;
    for(var r=29;r<=53;r+=24){c.beginPath();c.arc(795,394,r+5*Math.sin(d*8),-.77,.77);c.stroke();}
    kartlar(c,o,t,function(i){hayvan(c,o,i,t);});
  },
  dokun:function(o,x,y,move){
    if(!move&&Math.hypot(x-800,y-395)<130){o.echo=zaman();o.replays=(o.replays||0)+1;return 3;}
    return kartDokun(o,x,y,move);
  },
  sonraki:kartSonraki
};
function hayvan(c,o,k,t){
  if(g.KARAKTER&&KARAKTER.ciz)
    KARAKTER.ciz(c,{tur:o.list[k],boy:'kucuk',sapka:null,atki:null,gozluk:false},0,84,t,{poz:o.which===k?'konus':'bekle',k:.6,yon:1});
}

/* ---------- iz ve yol (IZLER) ---------- */
function izKur(o){o.route=g.IZLER.make(o.type,o.v||o.no,o.ip,o.ayar);}
B.iz={
  soz:'iz_sec',kur:izKur,
  ciz:function(c,o,t){IZLER.draw(c,o.route,t);},
  dokun:function(o,x,y,move){return IZLER.tap(o.route,x,y,move);},
  birak:function(o,x,y){return IZLER.birak?IZLER.birak(o.route,x,y):0;},
  sonraki:function(o){return IZLER.next(o.route);}
};
B.yol={
  soz:'bilbo_yol',kur:izKur,
  ciz:B.iz.ciz,dokun:B.iz.dokun,birak:B.iz.birak,sonraki:B.iz.sonraki
};

/* ---------- dağıtıcı ---------- */
function isle(tur){
  if(!tur)return null;
  if((tur==='iz'||tur==='yol')&&!g.IZLER)return null;
  if(B[tur])return B[tur];
  var E=g.MASA_EK;
  return E&&E[tur]&&typeof E[tur]==='object'?E[tur]:null;
}
function turVar(ad){return !!isle(ad);}
function make(v,i,ip){
  try{
    var no,vk=null,mini;
    if(typeof v==='number'){
      no=v;
      try{vk=g.VAKALAR&&VAKALAR.bul?VAKALAR.bul(no):null;}catch(e){vk=null;}
      var kayit=vk&&vk.ipuclari&&vk.ipuclari[i];
      if(!ip)ip=kayit;
      mini=ip&&ip.mini!==undefined?ip.mini:kayit?kayit.mini:undefined;
      if(mini===undefined)mini=plan[no]?plan[no][i]:null;
    }else{vk=v||null;no=v&&v.no;mini=ip&&ip.mini;}
    if(!ip||!mini)return null;
    var type=typeof mini==='string'?mini:mini.tur;
    var h=isle(type);if(!h)return null;
    var o={type:type,v:vk,no:no,i:i,ip:ip,ayar:typeof mini==='object'?mini:{},at:zaman(),soz:null,
      done:false,miss:-9,hit:-9,step:0};
    if(h.kur)h.kur(o);
    o.soz=typeof h.soz==='function'?h.soz(o):(h.soz||o.soz);
    return o;
  }catch(e){hata('MERCEK.make',e);return null;}
}
function sonuc(o,r,move){
  r=r|0;
  if(r<0){if(move)return 0;o.miss=zaman();}
  if(r===1||r===2){o.hit=zaman();o.step++;}
  if(r===1)o.done=true;
  return r;
}
function tap(o,x,y,move){
  if(!o||o.done)return 0;
  try{var h=isle(o.type);if(!h||!h.dokun)return 0;
    return sonuc(o,h.dokun(o,x,y,!!move),move);
  }catch(e){hata('MERCEK.tap',e);return 0;}
}
function release(o,x,y){
  if(!o||o.done)return 0;
  try{var h=isle(o.type);if(!h||!h.birak)return 0;
    return sonuc(o,h.birak(o,x,y),false);
  }catch(e){hata('MERCEK.release',e);return 0;}
}
/* Her karede (ev sahibi çağırır): eklentinin isteğe bağlı guncelle(o,dt) kancası — ör. dürbünde parmak doğru yerde
   hareketsiz durunca biter. Dönüş kodu tap ile aynı. */
function guncelle(o,dt){
  if(!o||o.done)return 0;
  try{var h=isle(o.type);if(!h||!h.guncelle)return 0;
    return sonuc(o,h.guncelle(o,dt),true);
  }catch(e){if(!o.gunHata){o.gunHata=1;hata('MERCEK.guncelle.'+o.type,e);}return 0;}
}
function next(o){
  if(!o)return null;
  try{var h=isle(o.type);return h&&h.sonraki?h.sonraki(o):null;}
  catch(e){hata('MERCEK.next',e);return null;}
}
function draw(c,o,t){
  if(!o)return;
  c.save();
  try{
    c.fillStyle='rgba(42,38,60,.35)';c.fillRect(-1000,-1000,3600,3000);   // taşan alan da kararır
    c.translate(800,530);var z=.93+.07*Math.min(1,Math.max(0,(t-o.at)*7));c.scale(z,z);c.translate(-800,-530);
    c.shadowColor='#44233866';c.shadowBlur=22;c.shadowOffsetY=12;
    kutu(c,292,226,1016,614,60,degrade(c,225,610,'#cc8653','#99563f'),'#804433',6);
    c.shadowColor='transparent';c.shadowBlur=0;c.shadowOffsetY=0;
    kutu(c,307,239,986,582,48,degrade(c,240,570,'#fff8df','#ffe6b9'),o.done?'#59ae78':'#f0b465',7);
    var vida=[[337,275],[1263,275],[337,785],[1263,785]];
    for(var k=0;k<4;k++){var x=vida[k][0],y=vida[k][1];oval(c,x,y,11,11,'#b57b4d');oval(c,x,y-3,9,9,'#efbb6f');oval(c,x,y-3,6,2,'#976849');}
    var h=isle(o.type);
    if(h&&h.ciz){
      c.save();rr(c,ALAN.x,ALAN.y,ALAN.w,ALAN.h,30);c.clip();
      try{h.ciz(c,o,t);}catch(e){if(!o.cizHata){o.cizHata=1;hata('MERCEK.ciz.'+o.type,e);}}
      c.restore();
    }
    if(h&&h.ust){try{h.ust(c,o,t);}catch(e){if(!o.ustHata){o.ustHata=1;hata('MERCEK.ust.'+o.type,e);}}}
  }catch(e){hata('MERCEK.draw',e);}
  c.restore();
}
g.MASA_EK=g.MASA_EK||{};
g.MERCEK={make:make,draw:draw,tap:tap,release:release,birak:release,next:next,guncelle:guncelle,turVar:turVar,ALAN:ALAN,
  kart:kart,kutu:kutu,YERLESIK:Object.keys(B),plan:plan};
})(window);
