# Dedektif Feza — sözleşme (SPEC)

5 yaşındaki, okuma bilmeyen Feza için kayıp eşya bulmacaları. Suç yok, kötü yok: bir eşya kaybolur, Feza ipucu bulur, ipucuna
UYMAYAN şüphelileri evine gönderir, sona tek kişi kalır; o da eşyayı iyi bir niyetle almıştır. **50 vaka, 5 mahalle × 10.**
Bağlayıcı kurallar: `../CLAUDE.md`, `CLAUDE.md`. Tasarım gerekçeleri ve vaka tablosu: `PLAN50.md`. Bu belge oyunun **bugünkü**
hâlini anlatır; çelişkide kod doğrudur.

Değişmez kurallar: çocuk için ekranda yazı yok (yalnız başlık "Dedektif Feza" ve vaka numaraları) · kaybetmek, ceza, süre yok ·
korkutucu şey, böcek, ekran sarsıntısı, hızlı yanıp sönme yok · dokunma hedefi ≥ 70 pt (sahnede ≥ 120 birim) · Feza yalnız
`resim/feza_*.png` · anlatıcı yalnız önceden kaydedilmiş `tr-TR-EmelNeural` mp3 · "Aa/Oo" gibi ünlem yok · övgü ara sıra ·
klasik script, `file://` ile çalışır · oyun yalnız Dropbox'ta (git/gh yok, yayın yok).

## 1. Mahalleler (`VAKALAR.ALANLAR`)

| No | id | Vakalar | Sahneler | Rozet | Giriş / bitiş cümlesi |
|---|---|---|---|---|---|
| 1 | `simit` | 1–10 | `firin`, `park`, `meydan` | simit | — / `hepsi_bitti` |
| 2 | `iskele` | 11–20 | `iskele`, `vapur` | vapur | `alan2_giris` / `alan2_bitti` |
| 3 | `carsi` | 21–30 | `carsi`, `avlu` | lamba | `alan3_giris` / `alan3_bitti` |
| 4 | `ada` | 31–40 | `ada`, `plaj` | bisiklet | `alan4_giris` / `alan4_bitti` |
| 5 | `lunapark` | 41–50 | `lunapark`, `cadir` | dönme dolap | `alan5_giris` / `final_bitti` |

Mahalle N+1, N'nin 10 vakası bitince açılır (`?hepsiAcik` hepsini açar). Kutlama vakaları 10, 20, 30, 40, 50; yanıltan ipucu 27, 38,
45; iki bölümlü 30, 40, 50.

## 2. Bir vakanın akışı (`OYUN.bilgi().asama`)

1. **olay** — Sahne açılır, mağdur gelir, düşünce balonunda kayıp eşya; anlatıcı `v.olay`. Şüpheliler sıraya girer (3–8 kişi;
   6'ya kadar zikzak, 7–8'de iki sıra: önde ölçek 0,92, arkada 0,84). Mağdur sahneden çıkar.
2. **ara** — Sıradaki ipucu aranır. Arama biçimi:
   - `v.ogretici` (yalnız vaka 1): yalnız doğru nokta parlar, el erken gelir (2,5 sn), talimat `ara_1`/`ara_2`.
   - `bulus:'bilbo'`: Bilbo'ya dokunulur (`bilbo_kokla`), Bilbo koşar, kazar.
   - `ara:'fener'`: sahne loşlaşır, parmakla ışık gezdirilir (`fener_ara`); ışık doğru yerde 0,7 sn kalınca bulunur (§6 FENER).
   - Diğerleri: **fotoğraflı serbest arama** — sol üstte, aranacak yerin kırpılmış küçük fotoğrafı durur (kırpma genişliği
     vaka 1–3: 195, 4–7: 163, 8–20: 144, mahalle 3: 132, 4: 124, 5: 116 birim); sahnenin beş noktasının hepsi dokunulabilir.
     Yanlış nokta: kısa boş büyüteç, `bos_*` (yalnız ilk boş aramada), o nokta söner. Noktaların önündeki şüpheliler yana çekilir
     (bütün aranabilir noktalar için; doğru olanı ele vermez).
   Bulununca ipucunun `mini` masa oyunu varsa **araştırma masası** açılır (talimatı masa oyununun `soz` anahtarı); bitince
   büyüteç açılır, anlatıcı `ip.ses` dizisini söyler, ipucu kartı deftere uçar. Tanık/ses ipucunda kuş, nokta bulununca uçup gelir.
3. **ele** — Feza ipucuna UYMAYANLARA dokunur: el sallayıp sağdan çıkarlar (`temiz_*` ara sıra). Uyan birine dokunmak: ceza yok,
   başını sallar, `kalsin_*`; ardışık ikinci yanlışta uyan özellik 2,8 sn parlar (öğreticide hemen). Eleme talimatı kendiliğinden
   söylenmez (öğretici hariç); `ip.anlat` olan ipucunda açık eleme cümlesi (`ip.ele`) bir kez kendiliğinden söylenir.
   `ip.duzelt` olan ipucunda (yanıltan tanık düzeltilir): `duzelt_don`, defterde eski kart çevrilir, `VAKALAR.hatOnce` ile geri
   gelmesi gerekenler sevinçle sıraya döner (`geri` efekti), sonra yeni ipucuyla eleme. İpucu kaldıysa 2'ye döner.
4. **gecis** (yalnız `bolum2`) — 1. bölümde sona kalan el sallar, `gecis` cümlesi, iris geçişiyle 2. sahne; defter boşalır,
   defterin yanında iki pati noktası; yeni şüpheliler gelir. Yıldız ve kutlama yalnız 2. bölümden sonra. Vakadan çıkınca baştan başlar.
5. **buldun** — Kalan kişi eşyayı iyi niyetle çıkarır, mağdur döner, `v.son`; konfeti, `v.kutlama` varsa beş kez yavaş kutlama
   (`balon|fener|kabarcik|isik`), `v.sonFeza` varsa eşya Feza'ya süzülür. Övgü `ovgu_1…8`: vaka sonlarının yaklaşık üçte birinde,
   iki vaka üst üste değil, aynısı art arda değil (5–8 yalnız kaydı varsa). Vaka `DF.kayit.bitenler`'e işlenir.
6. **bitti** — Büyük sarı ok. Aynı mahallede sıradaki vaka varsa ona geçer (`ok_sonraki`), yoksa panoya (`ok_pano`);
   mahalle o an tamamlandıysa pano `PANO.kutla(alan)` yapar. Deneme vakaları (901+) bir sonrakine geçer.

**Yardım basamakları** (ebeveyn isteği: oyun cevabı kendiliğinden göstermez):
- Vaka 1 (öğretici): el işareti 2,5 sn (ilk adım) / 7 sn bekleyişte gelir, 14 sn'de talimat bir kez yinelenir; sondaki okta da aynı.
  Vaka 1'in sonunda ampul düğmesi 3 sn hafifçe parlar.
- Vaka 2+: kendiliğinden el yok. 14 sn sessiz bekleyişte ampul yumuşakça parlar. Talimat hiç tam duyulmadıysa sessizlikte bir kez söylenir.
- **Ampul** (`OYUN.tekrarla`), o anki adım için basamak basamak, doğru dokunuşta sıfırlanır:
  1 → talimat yeniden (elemede vaka ≥ 4: `ipucu_bak` + yeni kart parlar) · 2 → elemede açık cümle `ip.ele`, aramada aranmamış
  noktalar bir kez ışıldar, fenerde doğru yer karanlıkta ara sıra pırıldar (ışık yakınsa `fener_tut`) · 3 → el tek hedefi gösterir.
  Masa oyunu açıkken: 1 → oyunun talimatı · 2 → sıradaki doğru yerde ışıltı · 3 → el (sürüklemede kaynaktan hedefe) gösterir.
- Eleme talimatı: vaka 1–3 açık cümle (`ip.ele`), vaka 4+ genel (`ele_genel_1/2`), yalnız ampul ya da bekleyiş güvenlik ağıyla.
- Defteri büyüt: arama/eleme sırasında deftere dokununca kartlar ortada büyür; karta dokunuş o ipucunun cümlesini yineler
  (`OYUN.ipucuTekrar`). Vaka 11+'da 3+ ipuçlu ilk vakada bir kez `defter_ogren`.

## 3. Veri (`src/vakalar.js` + `src/vakalar2…5.js`, `VAKALAR` v2)

```js
// Şüpheli: VAKALAR.s(id, tur, boy, sapka, gozluk, atki, cizme, el)
//   tur: kedi tavsan ordek ayi tilki kirpi fare kurbaga marti kaplumbaga baykus sincap kuzu inek
//   boy 'kucuk'|'buyuk' · sapka/atki/cizme null|'kirmizi'|'mavi'|'sari'|'yesil' · gozluk bool · el null|'balon'|'cicek'|'dondurma'
// Vaka: { no, alan, id, esya, sahne, hava?, magdur, olay, son, suclu, supheliler, ipuclari,
//         ogretici?, kutlama?, sonFeza?, bolum2?:{ sahne, hava?, gecis, suclu, supheliler, ipuclari } }
// İpucu: { ozellik:'sapka'|'atki'|'gozluk'|'boy'|'tur'|'cizme'|'el'|'ayni'|'ve', deger, ve?, degil?, kart?:'tuy', emin?:false,
//          duzelt?:j, bulus:'buyutec'|'tanik'|'iz'|'ses'|'bilbo'|'foto'|'golge', nokta, ara?:'fener',
//          mini: null|'toz'|'resim'|'iz'|'ip'|'ses'|'yol'|'yapboz'|'net'|'fark'|'sandik'|'golge'|{tur, …ayar},
//          anlat?, zincir?, ses:[anahtar | '#efekt' …], ele }
```
`deger`: tek değer, `'var'`, iki değer (ya da / sınıf), `ayni` için iki eşya adı. `VAKALAR.uyar(s, ip)` uyan KALIR.
API: `liste` (numaraya göre sıralı), `ekle([...])` (ekler ya da aynı numaralıyı değiştirir), `bul(no)`, `s(...)`, `uyar`,
`etkin(ipuclari,k)`, `etkinSira`, `hatOnce(supheliler,ipuclari,k)`, `kalan`, `geriGelen`, `bolum(v,n)`, `bolumSayisi(v)`,
`alan(no)` → ALANLAR öğesi, `alanNo(no)`, `kontrol()` → sorun listesi. Tablolar: `ALANLAR`, `TURLER`, `RENKLER`, `ELDEKI`, `SESLI`,
`TUR_SES`, `KUSLAR`, `NOKTALAR` (sahne başına beş nokta adı), `IZ_YERI`, `MINILER`, `HAVALAR`, `KUTLAMALAR`.
`kontrol()` her vakada ve her bölümde: her adım en az birini eler ve birini bırakır; sonda yalnız `suclu`; (zincir dışı) her
etkin ipucu gerekli; düzeltmede ≥ 2 kişi geri gelir; tek türlü `tur` ipucunda o türden ≥ 2 şüpheli; nokta o sahnede var ve
bölümde tekrar etmez; `iz` yalnız sahnenin iz yerinde; değerler geçerli; masa oyunu ipucuyla uyumlu; 3–8 şüpheli, 1–4 ipucu;
aynı görünüşlü iki şüpheli yok; numara benzersiz ve mahalleye uygun. Deneme vakaları 901–913: `tests/deneme_vakalar.js`
(`?deneme`; panoda görünmez, `alan:0`).

**Cümleler:** `metinler.json` (kayıtların tek kaynağı) + `metin/*.json` (yeni/değişen cümleler; `tools/metin_birlestir.py`
birleştirir, aynı anahtarda `metin/` kazanır). Kayıtlar `sesler/<anahtar>.mp3`, süreler `sesler/sureler.js` (`window.SES_SURE`),
kaydedilen metinler `sesler/.metinler.json`.

## 4. Ekran ve iPad modeli

- Mantık 1600×1000 **çekirdek** alanda; ölçek `s = min(w/1600, h/1000)`, çekirdek her zaman tam görünür ve ortadadır.
  4:3 ekranlarda artan yer üstte ve altta eşit açılır; bütün sahneler `y ∈ [−130, 1130]` aralığını boyar (`DF.TASMA = SAHNE.TASMA = 130`),
  ötesi (yalnız dik tutuş / çok uzun pencere) sahnenin kenar rengi + yumuşak sayfa kenarıyla dolar. Yatay taşma yok.
- `DF.gorus = {x0,y0,x1,y1, ust,alt,sol,sag}` (sahne birimi; güvenli alan payları `env(safe-area-inset-*)`'ten),
  `DF.ustKenar() = max(y0,−130)+ust`, `DF.altKenar() = min(y1,1130)−alt`, `DF.dikey`, `DF.guvenli` (px).
- **Ebeveyn şartı:** ekranın üstünden `max(güvenli üst+20, 44)` px ve altından `max(güvenli alt+48, 64)` px dokunmaya kapalı;
  oraya gelen dokunuşlar yok sayılır (`DF.yasakPx()`, sahne birimi sınırlar `DF.dokunUst()`, `DF.dokunAlt()`).
  Üst çubuk (ev, defter, ampul) `ustY = DF.ustKenar()+12` (−118…60), ama her zaman kapalı şeridin altında (`ARAYUZ.ust()`).
- Bütün örtüler (karartma, masa, fener loşluğu, büyük defter, ekran geçişi) görünen alanın tamamını örter.
- Dik tutuş: çekirdek ortada sığdırılır, alt bantta yazısız, yavaş bir "iPad'i çevir" resmi; oyun yine oynanır.
- `index.html`: tuval `position:fixed; inset:0`, `viewport-fit=cover`, çift dokunma büyütmesi / kaydırma / uzun basma kapalı;
  `manifest.webmanifest` (yatay), simgeler 180/192/512; `sw.js` (önek `feza-dedektif-`, yalnız kendi önekli eski önbellekleri siler;
  `index.html` önce ağ, diğerleri önce önbellek). `sw.js`'yi `tools/sw_uret.py` yazar.

## 5. Dosyalar ve yükleme sırası (klasik script, IIFE; ES module yok)

`src/feza.js`, `vakalar.js`, `vakalar2.js` … `vakalar5.js`, `cekirdek.js`, `ses.js`, `sesler/sureler.js`, `efekt.js`, `karakter.js`,
`esyalar1.js`, `esyalar2.js`, `sahne.js`, `sahne_iskele.js`, `sahne_carsi.js`, `sahne_ada.js`, `sahne_lunapark.js`, `ipucu.js`,
`arayuz.js`, `pano.js`, `izler.js`, `mercek.js`, `mini_yapboz.js`, `mini_fark.js`, `mini_net.js`, `mini_sandik.js`, `mini_golge.js`,
`fener.js`, `oyun.js` (`?deneme` ile başlamadan önce `tests/deneme_vakalar.js`). Her dosya kendi global'ini kurar, başka global
yoksa çökmez (`window.X && X.f`), hataları `DF.hata(etiket, e)` ile `DF.hatalar`'a yazar.
**Eklenti kayıtları** (yükleme sırasından bağımsız; tüketen her kullanımda bakar): `window.MASA_EK` (masa oyunları),
`window.SAHNE_EK` (sahneler), `window.ESYA_EK` (kayıp eşyalar).

## 6. Modüller

**`DF` (cekirdek.js)** — `G=1600, Y=1000`, `tuval`, `ctx`, `olcek {s,ox,oy,dpr,w,h}`, `zaman` (hiz ile çarpılmış saat), `hatalar`,
`hata(etiket,e)`, `bayrak`, `kayit` (`{bitenler:{}, gorulen:{}, sonAlan?}`, localStorage `feza-dedektif/v1`) + `kaydet()`,
`ekran('pano'|'vaka')` + `ekranAdi`, `bekle(sn,fn)` → iptal, `gecis(sn,fn(k),bitince)`, `temizleZaman()`, `yumusak`, `sek`, `sinir`,
`rastgele(tohum)`, `sahneye(cx,cy)`, `boyutla()` ve §4'teki görüş/güvenli alan işlevleri. Dokunma (pointer olayları, dokunma/fare
yedeği): basış → önce `ARAYUZ.dokun` (true = tüketildi), sonra aktif ekranın `.dokun(x,y)`; basılıyken kaydırma → `OYUN.surukle` /
`PANO.surukle`; bırakma → `OYUN.birak` / `PANO.birak` (varsa). İkinci parmak yok sayılır. İlk dokunuşta `SES.ac()`.
Kare döngüsü: aktif ekran `guncelle(dt)`, `ciz(ctx)` → `EFEKT` → `ARAYUZ.ciz`.

**Bayraklar** (`?…`): `sessiz` (hiç ses yok) · `sw0` (service worker kaydı yok) · `vaka=N` (1–50, 901–999: doğrudan aç) · `oto`
(kendi kendine ilk denemede çözer; masa oyunlarında `MERCEK.next` ile dokun/sürükle, fenerde ışığı hedefe götürür) · `oto=hepsi`
(vakadan vakaya ve mahalleden mahalleye 50'ye kadar) · `hiz=N` (oyun saati, en çok 20) · `hepsiAcik` · `alan=1…5` (pano o
mahallede) · `bolum=2` (iki bölümlü vakada 2. bölümden) · `deneme` · `ust=px`, `alt=px` (güvenli alan taklidi).

**`OYUN` (oyun.js)** — `baslat(no)`, `guncelle(dt)`, `ciz(ctx)`, `dokun(x,y)`, `surukle(x,y)`, `birak(x,y)`, `tekrarla()` (ampul),
`ipucuTekrar(i)`, `cik()` (ev → pano, `ev_don`), `sonraki()`, `duraklat()`, `surdur()`, `yonDegisti()`, `sahneAdi()`, `ampulDurum()`.
Test: `bilgi()` → `{vaka, asama, ipucuNo, mesgul, kalan:[id], bulunan, yanlis, hatalar, ipucuKullanim, bosArama, basamak, bagimsiz,
alan, bolum, bolumSayisi, fener, ipucuSayisi, sahne, donenler}`; `_hedefler()` → `{inceleme:{tur, nokta:{x,y[,x2,y2]}}|null,
asama, mesgul, buyutec, fener, hedef, supheliler:[{id,x,y,ust,uyar,vurgu}], bilbo, kus, noktalar:[{ad,x,y,dogru,bitti}], el, …}`.
Müzik `SES.muzik('vaka'+alan)` (mahalle 1: `vaka`). Sahne çizimi `SAHNE.ciz(ctx, sahne, t, vaka|bölüm nesnesi, asama)`.

**`MERCEK` (mercek.js) / `IZLER` (izler.js)** — araştırma masası. `make(v,i,ip)` → nesne ya da null, `draw(c,o,t)`,
`tap(o,x,y,surukle)`, `release(o,x,y)`, `next(o)` → `{x,y}` | `{x,y,x2,y2}`, `turVar(ad)`, `ALAN = {x:330,y:262,w:940,h:536}`.
Dönüş kodları: `0` bir şey yok · `2` doğru ara adım · `1` bitti · `−1` yanlış (yalnız yumuşak sallanma) · `3` sesi yeniden çal.
Yerleşik: `toz` (`kat: toz|bugu|kum|camur`; `sil_toz|sil_bugu|sil_kum|sil_camur`), `resim` (yarım resmi tamamla; `resim_tamam`),
`iz` (anlamlı iz seçimi; `iz_sec`), `ip` (dört renk/desen; `ip_esle`), `ses` (hayvanı dinle; `ses_bul`), `yol` (Bilbo'nun pati
yolu, `adim 3|4|5`; `bilbo_yol`). Eklenti: `MASA_EK.<tur> = {soz, kur, ciz, dokun, birak, sonraki}` — `yapboz` (`parca 4|6`),
`fark` (`adet 1–3`), `net` (dürbün), `sandik` (`uzunluk 3|4`, `gizle`), `golge` (Karagöz perdesi). Hepsi yalnız `ALAN` içine çizer.

**`FENER` (fener.js)** — `ac({hedef,r,baslangic})`, `kapat()`, `acik`, `tasi(x,y)`, `guncelle(dt)` (bulunduğu karede bir kez true),
`ciz(ctx,t)` (sahne ve karakterlerin üstüne, arayüzün altına), `yer()`, `yardim(n)`, `yakin()` (240 birim).

**`IPUCU` (ipucu.js)** — `kart(ctx,ip,x,y,r,t)` ipucunun anlam resmi (değil → kırmızı çizgi, ya da → iki resim + çift ok,
ve → ataşla iki resim, aynı renk → aynı benekli iki gri eşya, tüy, uykulu ay = `emin:false`); `genis(ip)` → 1,5 yuvalık kart;
`buyutec(ctx,ip,x,y,r,t)` büyüteçteki kanıt (kurdele, yün, gözlük camı, bağcık, damla, yaprak, balon ipi, tüy, izler, tanık kuş,
fotoğraf, gölge); çizemezse false → `SAHNE.ipucuCiz`.

**`ARAYUZ` (arayuz.js)** — `ciz`, `dokun` → bool, `kur('pano'|'vaka')`, `ust()`, `defter.{ekle, temizle, yer(i), degistir(i,ip),
vurgula, buyut, kucult, buyuk}` (1–4 yuva), `bolum(n,toplam)`, `buyutec.{ac(ip,{x,y},bitince), kapat, bos, acik}`,
`el.{goster,gizle}`, `balon(x,y,cizFn,sn)`, `ok.{goster(fn), gizle, yer}`; ev → `OYUN.cik()`, ampul → `OYUN.tekrarla()`.
Test: `_hedefler()` (üst çubuk ve düğme kutuları).

**`PANO` (pano.js)** — `guncelle`, `ciz`, `dokun`, `kutla(alan)`, `bilgi()` → `{alan, siradaki, acik, bitenler, acikAlanlar, gecis,
kutlaniyor, basDedektif}`, `kartYer(no)`, `alanYer(alan)`, `alan()`, `alanaGec(a)`. Bir mahallenin 10 dosyası; sağda beş rozet
(kilitli: soluk + asma kilit, dokununca `mahalle_kilitli` en çok 20 sn'de bir). İlk açılış `baslik`; iki mahalle açıkken bir kez
`pano_mahalle`. `kutla`: damgalar → konfeti → bitiş cümlesi → sıradaki rozetin kilidi açılır → giriş cümlesi → pano çevrilir;
50 bitince altın Baş Dedektif rozeti ve `pano_tekrar`.

**`SAHNE` (sahne.js + sahne_*.js)** — `ciz(ctx,ad,t,v,asama)`, `onCiz`, `nokta(ad)` → `{ad:{x,y}}`, `kenarRenk(ad)`, `izYeri(ad)`,
`varMi(ad)`, `isim` (bütün sahneler), `TASMA`, `ipucuCiz`. Eklenti: `SAHNE_EK.<ad> = {nokta, izYeri, kenar, bulut, arka, on, canli,
tac?, onPlan?, gece?}`; `arka/on/tac` bir kez önbelleğe (en çok 2 sahne), `canli` her karede. Hava: vaka 1–10 kendi numaralı
süslerini korur (3 sonbahar esintisi ve fırıldak, 7 yağmur, 8 balonlar, 9 flamalar, 10 gece şenliği); 11+ `v.hava`: `yagmur | aksam | gece | senlik`.

**`KARAKTER` (karakter.js)** — `ciz(ctx,s,x,y,t,{poz,k,yon,vurgu,soluk})` (poz: bekle gel selam hayir utan sevin yuru konus;
`vurgu` dizgi ya da dizi: sapka atki gozluk boy tur cizme el), `kutu(s)`, `SES[tur]`, `TURLER` (14), `RENK`, `ozellikCiz(ctx,oz,deger,x,y,r,t)`,
`bilbo(...)`, `kus(..., {uykulu})`, `esya(ctx,ad,x,y,r,t)` (bilinmeyen ad → `ESYA_EK[ad]`; `esyalar1.js`, `esyalar2.js`: 40 eşya).

**`SES` (ses.js)** — `ac()`, `soyle(anahtar|[...], bitince)` (sıraya koyar, `'#ad'` efekt; bitince her durumda bir kez),
`sus()`, `konusuyor`, `efekt(ad)`, `EFEKTLER` (34 ad: dokun bul kart pop hayir gec kutlama kokla kaz ayak · miyav vak vrak cik homur
hop hisir tiss gak tok huhu cit mee moo · tak klik kilit netle fenerac geri silgi vapur dalga can), `muzik('pano'|'vaka1'…'vaka5'|null)`
(`'vaka'` = `vaka1`), `PARCALAR`, `sure(anahtar)`. `?sessiz`: hiç ses açılmaz, `bitince` `min(sure,0.4)/hiz` sn sonra.
**`EFEKT` (efekt.js)** — `parilti, konfeti, yildiz, toz, yap(tur,x,y,o)` (`kalp pirilti parilti konfeti yildiz toz balon fener
kabarcik isik`), `temizle, guncelle, ciz`; sabit parçacık havuzu.

## 7. Test (yalnız görünmez ve sessiz)

- Python Playwright, kurulu Chrome: `p.chromium.launch(channel="chrome", headless=True, args=["--mute-audio"])`;
  `index.html` `file://` ile, her zaman `?sessiz&sw0` + gerekenler. Görünür pencere açılmaz, ses çalınmaz. Deneme betikleri ve
  ekran görüntüleri proje klasörüne yazılmaz.
- Durum `OYUN.bilgi()`, `OYUN._hedefler()`, `ARAYUZ._hedefler()`, `PANO.bilgi()`, `DF.gorus`; hatalar `DF.hatalar` (boş olmalı).
  Ekran görüntüleri 1024×768, 1180×820, 1366×1024 (gerekirse 820×1180) — görüntülere bakılır.
- `node tests/vaka_kontrol.js [--kayitsiz] [--tam] [--deneme]` — veri, cümle anahtarları (veride ve kodda), efekt adları, kayıtlar
  (katı mod: kayıt + süre + güncel metin). `--tam`: tam olarak 1…50. Uyarı ve kullanılmayan cümleler çıkış kodunu bozmaz.
- `python tests/ipad_uyum.py <çıktı klasörü>` — 8 boyut × 4 ekran: çekirdek tam görünür, şerit yok, dokunma hedefleri ≥ 70 pt
  ve kapalı şeritlerin dışında.
- Bütünleme sırası: `python tools/metin_birlestir.py` → `python gen_voice.py` → `node tests/vaka_kontrol.js` →
  `python tools/sw_uret.py` → `?sessiz&sw0&oto=hepsi&hiz=6` ile 1–50.
