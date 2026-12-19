/* İpucu defteri • Çamur mühürleri (iz) ve Bilbo'nun patikası (yol).
   IZLER.make(tur, v, ip, ayar) — tur: 'iz' | 'yol'; v: vaka nesnesi ya da (eski çağrı) vaka numarası.
   'iz'  : üstte büyüteçte bulunan iz, altta 3 seçenek. Anlam veriden gelir:
           boy=buyuk → büyük pati (yanlış: küçük pati, perde ayak) · boy=kucuk → küçük pati (yanlış: büyük pati, perde ayak)
           cizme=var → çizme izi (yanlış: pati, perde ayak) · cizme yok → pati (yanlış: çizme, toynak).
           Seçeneğe dokunulur ya da büyüteç sürüklenip seçeneğin üstüne bırakılır.
   'yol' : ayar.adim (3|4|5) sütun; her sütunda iki taş, pati mühürlü olan doğru. Parmakla dokunulur ya da kaydırılır.
   Dönüş kodları MERCEK ile aynı: 0 · 2 ara adım · 1 bitti · -1 yanlış (yalnız yumuşak sallanma). */
(function(g){
  'use strict';
  var PI=Math.PI, sin=Math.sin, cos=Math.cos;
  var REF={x:800,y:380}, IZ_X=[510,800,1090], IZ_Y=663;
  function rnd(){return Math.random();}
  function karistir(a){for(var i=a.length-1;i>0;i--){var j=Math.floor(rnd()*(i+1)),x=a[i];a[i]=a[j];a[j]=x;}return a;}
  function hata(e){try{if(g.DF&&DF.hata)DF.hata('IZLER',e);}catch(x){}}

  /* İpucundan iz türleri: hedef + iki yanlış. */
  function izTurleri(ip){
    ip=ip||{};
    var oz=ip.ozellik, d=ip.deger, degil=!!ip.degil;
    if(oz==='cizme'){
      var cizmeli=d!==null&&d!==undefined&&d!==false&&!degil;
      return cizmeli?{hedef:'cizme',yanlis:['pati','perde']}:{hedef:'pati',yanlis:['cizme','toynak']};
    }
    if(oz==='tur'){
      var tur=Array.isArray(d)?d[0]:d;
      if(!degil&&(tur==='ordek'||tur==='marti'||tur==='kurbaga'))return {hedef:'perde',yanlis:['buyuk','toynak']};
      if(!degil&&(tur==='kuzu'||tur==='inek'))return {hedef:'toynak',yanlis:['perde','pati']};
    }
    var kucuk=(oz==='boy')&&((d==='kucuk')!==degil);
    return kucuk?{hedef:'kucuk',yanlis:['buyuk','perde']}:{hedef:'buyuk',yanlis:['kucuk','perde']};
  }

  function make(type,v,ip,ayar){
    var no=typeof v==='number'?v:(v&&v.no)||0;
    ayar=ayar||{};
    var yol=type==='yol', o={type:type,no:no,ip:ip,yol:yol,step:0,start:{x:425,y:535},sample:{x:REF.x,y:REF.y},
      bad:null,badAt:-9,t:0,move:-100,tut:null,sc:1};
    if(yol){
      var n=[3,4,5].indexOf(ayar.adim)>=0?ayar.adim:0, row;
      if(n){
        do{row=[];for(var i=0;i<n;i++)row.push(rnd()<.5?1:0);}
        while(row.indexOf(0)<0||row.indexOf(1)<0);
      }else row=no===6?[0,1,0]:no===8?[1,0,0]:[1,1,0,1];   // bugünkü vakalar (ayar yokken)
      o.duz=!n&&no===6;                                     // vaka 6: ara geçitsiz (bugünkü görünüş)
      var m=row.length, x0=m>=5?585:622, dx=m>=5?150:538/(m-1);
      o.sc=m>=5?.9:1;
      var ilk=Math.floor(rnd()*2);
      o.nodes=row.map(function(up,i){return [0,1].map(function(j){
        return {x:x0+i*dx,y:j?668:406,good:up===j,k:up===j?0:1+((ilk+i)%2),i:i};});});
    }else{
      var tt=izTurleri(ip), kinds=karistir([tt.hedef].concat(tt.yanlis));
      o.target=tt.hedef;
      o.nodes=[kinds.map(function(k,j){return {x:IZ_X[j],y:IZ_Y,k:k,good:k===tt.hedef,i:0};})];
    }
    return o;
  }
  function next(o){
    var a=o.nodes[Math.min(o.step,o.nodes.length-1)].filter(function(v){return v.good;})[0];
    return {x:a.x,y:a.y};
  }
  function uzerinde(o,x,y){
    if(o.step>=o.nodes.length)return null;
    var R=o.yol?87:123, row=o.nodes[o.step];
    for(var i=0;i<row.length;i++)if(Math.hypot(row[i].x-x,row[i].y-y)<=R)return row[i];
    return null;
  }
  function sec(o,a,move){
    if(!a.good){if(!move){o.bad=a;o.badAt=o.t;}return -1;}
    if(o.yol)o.from=dog(o,o.t);
    o.bad=null;o.step++;o.move=o.t;
    return o.step===o.nodes.length?1:2;
  }
  /* move: parmak basılıyken kayıyor. */
  function tap(o,x,y,move){
    if(o.step>=o.nodes.length)return 0;
    if(!o.yol){
      if(!move&&Math.hypot(x-o.sample.x,y-o.sample.y)<150){o.tut={x:x,y:y};return 0;}   // büyüteci tut
      if(move){
        if(!o.tut)return 0;
        o.tut={x:x,y:y};
        var b=uzerinde(o,x,y);
        if(b&&b.good){o.tut=null;return sec(o,b,true);}           // bırakma olayı gelmese de doğru izin üstünde biter
        return 0;
      }
    }
    var a=uzerinde(o,x,y);
    return a?sec(o,a,move):0;
  }
  function birak(o,x,y){
    if(!o.tut)return 0;
    o.tut=null;
    var a=uzerinde(o,x,y);
    return a?sec(o,a,false):0;
  }
  function dot(c,x,y,r,h,col,rot){
    c.beginPath();c.ellipse(x,y,r,h,rot||0,0,2*PI);c.fillStyle=col;c.fill();
  }
  function grad(c,y,l,z){
    var p=c.createLinearGradient(0,-y,0,y);
    p.addColorStop(0,l);p.addColorStop(1,z);return p;
  }
  function pati(c,color){
    for(var i=0;i<4;i++){
      var a=(i/3-.5)*2.1;
      dot(c,48*sin(a),7-53*cos(a),12.6,17.5,color,a*.62);
    }
    c.beginPath();c.moveTo(0,-9);c.bezierCurveTo(18,-9,49,32,36,45);
    c.bezierCurveTo(25,56,10,43,0,44);c.bezierCurveTo(-10,43,-25,56,-36,45);
    c.bezierCurveTo(-49,32,-18,-9,0,-9);c.fillStyle=color;c.fill();
  }
  function stamp(c,k,size,shade){
    c.save();c.scale(size,size);
    var color=shade||'#663E37';
    if(k==='toynak'||k===2){
      for(var s=-1;s<=1;s+=2){
        dot(c,23*s,-4,18,47,color,s*.17);
        dot(c,34*s,-53,8,10,color,s*.17);
      }
    }else if(k==='perde'){
      // perde ayak: üç parmak, arası zar
      c.beginPath();c.moveTo(0,52);
      c.quadraticCurveTo(-30,30,-58,-38);
      c.quadraticCurveTo(-32,-22,-20,-30);
      c.quadraticCurveTo(-8,-58,0,-66);
      c.quadraticCurveTo(8,-58,20,-30);
      c.quadraticCurveTo(32,-22,58,-38);
      c.quadraticCurveTo(30,30,0,52);c.closePath();c.fillStyle=color;c.fill();
      c.lineCap='round';c.strokeStyle=color;c.lineWidth=11;
      c.beginPath();c.moveTo(0,40);c.lineTo(-58,-42);c.moveTo(0,40);c.lineTo(0,-70);c.moveTo(0,40);c.lineTo(58,-42);c.stroke();
      c.beginPath();c.moveTo(0,44);c.lineTo(0,62);c.lineWidth=16;c.stroke();
    }else if(k==='cizme'){
      // lastik çizme tabanı: geniş burun, bel, topuk; tırtıklar
      c.rotate(-.12);
      c.beginPath();c.ellipse(0,-22,36,46,0,0,2*PI);c.fillStyle=color;c.fill();
      c.beginPath();c.roundRect?c.roundRect(-20,10,40,28,10):c.rect(-20,10,40,28);c.fill();
      c.beginPath();c.ellipse(0,52,28,22,0,0,2*PI);c.fill();
      if(!shade){   // tırtıklar (yalnız koyu katmanda; zemin renginde)
        c.fillStyle='#d9a171';
        for(var j=-56;j<=8;j+=15){c.fillRect(-28,j,56,5);}
        for(var h=42;h<=62;h+=10){c.fillRect(-20,h,40,4);}
      }
    }else{
      if(k==='kucuk')c.scale(.5,.5);
      else if(k==='pati')c.scale(.88,.88);
      pati(c,color);
    }
    c.restore();
  }
  function soil(c,k,t,ref,tilt){
    dot(c,0,8,108,105,'#83542e32');
    if(ref){
      c.save();c.rotate(-.82);
      c.lineCap='round';c.beginPath();c.moveTo(0,90);c.lineTo(0,194);
      var sap=[[42,'#543948'],[34,'#8e5050'],[21,'#bd6a4a']];
      for(var i=0;i<sap.length;i++){c.lineWidth=sap[i][0];c.strokeStyle=sap[i][1];c.stroke();}
      dot(c,0,125,21,9,'#ecb554');dot(c,0,185,20,9,'#efc16a');c.restore();
    }
    dot(c,0,0,109,109,ref?'#704248':'#997157');
    dot(c,0,-3,104,104,grad(c,101,ref?'#fff2bb':'#fff7dc',ref?'#e8a444':'#ead6aa'));
    dot(c,0,-2,94,94,'#a46c49');dot(c,0,0,91,91,grad(c,90,'#f1c595','#ce8d5c'));
    for(var j=0;j<15;j++)dot(c,cos(j*3.8)*(75+5*sin(j)),sin(j*3.8)*(75+4*cos(j)),2+j%3,2+j%2,j%2?'#ba744c80':'#ffe3ba98');
    c.save();c.rotate(tilt);c.translate(0,9);stamp(c,k,1.03,'#ffdfac');c.translate(0,-4);stamp(c,k,1.03);c.restore();
    if(ref){
      c.beginPath();c.arc(0,0,80,3.4,4.48);c.lineWidth=8;c.lineCap='round';c.strokeStyle='#fff9e598';c.stroke();
      dot(c,47,-63,7,6,'#fffdf2ab');
    }
  }
  function leaf(c,x,y,rot,s){
    c.save();c.translate(x,y);c.rotate(rot);c.scale(s,s);
    dot(c,0,0,27,11,'#84975d');dot(c,-4,-3,22,7,'#a6b76e');
    dot(c,-6,0,25,1.6,'#e2dc94');c.restore();
  }
  function stone(c,a,o,t){
    var done=a.i<o.step,passed=done&&a.good;
    if(done&&!a.good)c.globalAlpha=.52;
    c.scale(o.sc,o.sc);
    dot(c,0,14,73,61,'#92613742');dot(c,0,8,72,62,'#a57450');
    dot(c,0,1,72,62,passed?'#52856a':'#cca06e');
    dot(c,0,-4,70,60,grad(c,60,passed?'#badea7':'#fff4d6',passed?'#76b987':'#eac791'));
    dot(c,-29,-44,16,4,'#ffffff88',-.33);
    c.translate(0,-2);
    if(a.k===0){stamp(c,'buyuk',.63,passed?'#397761':'#894c39');}
    else if(a.k===1){leaf(c,0,0,-.55,1.46);}
    else{
      for(var i=0;i<5;i++)dot(c,21*cos(i*1.257),21*sin(i*1.257),16,12,'#bd7690',i*1.257);
      dot(c,0,0,14,14,'#fed259');
    }
  }
  function trail(c,p,a,done){
    var dx=(a.x-p.x)*.5;
    c.beginPath();c.moveTo(p.x,p.y);c.bezierCurveTo(p.x+dx,p.y,a.x-dx,a.y,a.x,a.y);
    c.strokeStyle=done?'#629878':'#d2ab79';c.lineWidth=17;c.stroke();
    c.lineWidth=5;c.strokeStyle='#fff0be';c.setLineDash([5,11]);c.stroke();c.setLineDash([]);
  }
  function iyi(row){return row.filter(function(a){return a.good;})[0];}
  // Parmak bir sonraki taşa erken ulaşırsa köpek o anki hareketinden devam eder.
  function dog(o,t){
    var from=o.from||o.start, to=o.step?iyi(o.nodes[o.step-1]):o.start;
    var d=Math.min(1,Math.max(0,(t-o.move)/.29)),u=d*d*(3-2*d);
    return {x:from.x+(to.x-from.x)*u,y:from.y+(to.y-from.y)*u-38*sin(d*PI),d:d};
  }
  function draw(c,o,t){
    o.t=t;c.save();
    try{
      c.beginPath();c.rect(310,250,980,570);c.clip();
      var prev=function(k){return k?iyi(o.nodes[k-1]):o.start;};
      var i,j,a,row;
      if(o.yol){
        for(i=0;i<o.nodes.length;i++){
          if(i>0&&!o.duz){
            var alt=o.nodes[i-1].filter(function(v){return !v.good;})[0];
            trail(c,alt,o.nodes[i][alt.y===406?0:1],false);
          }
          for(j=0;j<o.nodes[i].length;j++){a=o.nodes[i][j];trail(c,prev(i),a,a.good&&i<o.step);}
        }
        c.save();c.translate(o.start.x,o.start.y);stone(c,{i:-1,good:true,k:0},{step:0,sc:1},t);c.restore();
        for(j=0;j<7;j++){var x=377+j*139;leaf(c,x,295+10*sin(j*2),.42+.36*sin(j),.65);leaf(c,x+35,767+10*cos(j),-.6,.75);}
      }else{
        for(var s=-1;s<=1;s+=2){leaf(c,800+s*253,390,.7*s,.97);leaf(c,800+s*219,410,-.7*s,.68);}
        if(o.tut){   // büyüteç parmakta: yerinde boş iz kalır
          c.save();c.translate(o.sample.x,o.sample.y);c.globalAlpha=.35;dot(c,0,0,100,100,'#d9a874');c.restore();
        }else{
          c.save();c.translate(o.sample.x,o.sample.y);soil(c,o.target,t,true,0);c.restore();
        }
      }
      for(i=0;i<o.nodes.length;i++){row=o.nodes[i];for(j=0;j<row.length;j++){
        a=row[j];
        var d=o.bad===a?(t-o.badAt)/.4:1;
        c.save();c.translate(a.x+(d<1?sin(d*PI*3)*9*(1-d):0),a.y);
        if(o.yol)stone(c,a,o,t);else soil(c,a.k,t,false,(a.x-800)*.0004);
        c.restore();
      }}
      if(!o.yol&&o.step>=o.nodes.length){   // doğru iz bulundu: yumuşak yeşil halka
        var b=iyi(o.nodes[0]);
        c.beginPath();c.arc(b.x,b.y,116,0,2*PI);c.lineWidth=9;c.strokeStyle='#59ae78';c.stroke();
      }
      if(o.yol){
        var p=dog(o,t);
        c.save();c.translate(p.x,p.y+21);c.scale(.53,.53);
        if(g.KARAKTER&&KARAKTER.bilbo)KARAKTER.bilbo(c,0,0,t,{poz:p.d<1?'kos':'kokla',k:(t*.8)%1,yon:1});c.restore();
      }
      if(o.tut){
        c.save();c.translate(o.tut.x,o.tut.y);c.scale(.82,.82);c.globalAlpha=.95;soil(c,o.target,t,true,0);c.restore();
      }
    }catch(e){hata(e);}
    c.restore();
  }
  g.IZLER={make:make,draw:draw,tap:tap,birak:birak,next:next,izTurleri:izTurleri,stamp:stamp};
})(window);
