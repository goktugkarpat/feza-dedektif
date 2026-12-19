# Dedektif Feza — 50 vakalık plan (PLAN50)

Bu belge hem ebeveyn hem de işi yapacak yardımcılar (ajanlar) içindir. **Ajanlar için bağlayıcıdır**: adlar, sayılar ve
sözleşmeler burada yazdığı gibi uygulanır. `CLAUDE.md`, `../CLAUDE.md` kuralları aynen geçerlidir. `SPEC.md` eskidir
(6 vaka anlatır); çelişkide **önce kod, sonra bu belge** doğrudur.

Değişmeyen kurallar: çocuk için ekranda yazı yok (başlık ve sayılar hariç) · kaybetmek, ceza, süre yok · korkutucu şey, böcek,
ekran sarsıntısı, hızlı yanıp sönme yok · dokunma hedefi ≥ 70 pt (sahnede ≥ 120 birim) · Feza yalnız `resim/feza_*.png` ·
anlatıcı yalnız önceden kaydedilmiş `tr-TR-EmelNeural` mp3 · "Aa/Oo" gibi ünlem yok · övgü ara sıra ve çeşitli · klasik script,
`file://` ile çalışır · `sw.js` öneki `feza-dedektif-` · **oyun yalnız Dropbox'ta: git/gh yok, yayın yok.**

---

## 0. Ebeveyn için kısa özet

- Oyun 10 vakadan **50 vakaya** çıkıyor: **5 mahalle × 10 vaka**. Simit Sokağı (bugünkü 10 vaka) aynen kalıyor.
  Yeni mahalleler: **Vapur İskelesi**, **Kapalı Çarşı**, **Ada**, **Lunapark**.
- Her mahalle yeni manzara, yeni hayvan dostlar ve en az bir **yeni oyun fikri** getiriyor (aşağıda §2, §4).
  Aynı şey tekrar etmiyor: yapboz, dürbün, kilitli sandık, farkı bul, gölge oyunu, el feneriyle arama, "ya da", "ikisi birden",
  "aynı renk", yanıltan ipucu, iki bölümlü vaka.
- Zorluk **yavaş** artıyor: 3 şüpheli/1 ipucu → 8 şüpheli/4 ipucu. Her yeni fikirden sonra bir "nefes" vakası var.
- Konuşma bugünkü kadar: vaka başına bir kısa olay cümlesi, her ipucu için bir kısa cümle, bir kısa son cümlesi.
  Yeni bir fikir ilk kez geldiğinde yalnız **bir** kısa açıklama eklenir.
- Her 10 vakada bir **kutlama vakası** (şenlik), 50. vakada büyük final: Feza "Baş Dedektif" olur.
- **iPad'e tam oturma:** bugün vaka ekranında altta ve üstte boş şerit kalıyor (ekranın %11–17'si). Bu kalkıyor: manzara ekranı
  tam dolduracak, düğmeler saat/pil çubuğunun altında kalmayacak (§5).
- Bütün vakalar tek tek denetlenecek (§15'teki liste her vakaya uygulanır).

---

## 1. Bugünkü durum (inceleme bulguları)

Vaka 1, 4, 7, 10 görünmez tarayıcıda 1024×768, 1180×820, 1366×1024 ve dik 820×1180 boyutlarında oynandı.

**İyi olan (korunacak):** sıcak "oyuncak maket" görsel dil; kısa ve yerinde anlatım; vaka 2'den sonra "nereye bakacağını gösteren
fotoğraf" ile serbest arama; araştırma masası oyunları (toz, resim, iz, kumaş, ses, Bilbo yolu); yanlışta ceza olmaması;
ampulle basamaklı yardım; sondaki sıcak kutlama.

**Düzeltilecek:**
1. **iPad'de şerit:** vaka ekranı 1600×1000 (16:10) "sığdır" ile çiziliyor; 4:3 iPad'de üstte ve altta 64 px (1024×768),
   85 px (1366×1024), 41 px (1180×820) düz renkli şerit kalıyor. Pano ekranı zaten dolduruyor; vaka ekranı doldurmuyor.
2. **Saat/pil çubuğu:** ev ve ampul düğmeleri üst kenara 15 px; ana ekrana eklenince saat çubuğunun altına giriyor.
3. **Vaka numarasına gömülü kurallar** (50 vakada çalışmaz): `MERCEK.plan[no]`, `IZLER.make(…no…)`, `SAHNE.hava(no)`,
   `OYUN` içinde `no>=10`, `no>=4`, fotoğraf boyu `no<4/no<8`, `PANO.ESYA` (10 öğe), `DF.bayrak.vaka` ≤ 10,
   `tests/vaka_kontrol.js` "10 vaka olmalı". Hepsi **veriden** okunur hâle gelecek.
4. **Masa oyunları dar:** `ses` yalnız kedi/ördek; `ip` yalnız 3 renk (yeşil yok); `resim` yanlış seçenekleri sabit;
   `iz` oyunu "büyük/küçük" anlamını taşımıyor (yalnız biçim eşleştirme).
5. Masa açıkken karartma yalnız 1600×1000'i örtüyor (taşan alan aydınlık kalır).
6. Serbest aramada yerdeki nokta (su birikintisi) şüphelilerin arkasında kalabiliyor.
7. `SPEC.md` 6 vakayı anlatıyor; kökte boş bir `pano.js` dosyası duruyor (kullanılmıyor; silinmesi ebeveyne sorulur).

---

## 2. Elli vakanın yayı: beş mahalle

| Mahalle | Vakalar | Sahneler | Yeni dostlar | O mahallede İLK KEZ gelen şeyler |
|---|---|---|---|---|
| 1 Simit Sokağı | 1–10 | `firin`, `park`, `meydan` | kedi, tavşan, ördek, ayı, tilki, kirpi, fare, kurbağa | eleme, "ve", büyük/küçük, "değil", sesle tanıma, Bilbo, 3 ipucu; masa: toz, resim, iz, kumaş, ses, Bilbo yolu |
| 2 Vapur İskelesi | 11–20 | `iskele`, `vapur` | **martı, kaplumbağa** | **çizme** (yeni özellik, çizme izi), **yapboz**, **dürbün (netleştir)**, buğu silme, **tüy = kuş** (sınıflama), **"ya da"**, renkli "değil", 7 şüpheli |
| 3 Kapalı Çarşı | 21–30 | `carsi`, `avlu` | **baykuş, sincap** | **el feneriyle arama**, **kilitli sandık**, **"ikisi birden"** (fotoğrafta iki özellik), **"aynı renk"**, **yanıltan ipucu ve düzeltme**, 4 ipucu, **iki bölümlü vaka** |
| 4 Ada | 31–40 | `ada`, `plaj` | **kuzu, inek** | **elindeki şey** (dondurma, çiçek, balon), **farkı bul**, kum süpürme, "elleri boş", 8 şüpheli, çamuru silip düzeltme, hazine (iki bölüm) |
| 5 Lunapark | 41–50 | `lunapark`, `cadir` | herkes | **gölge oyunu (Karagöz perdesi)**, ezberli sandık, gece + fener, hepsinin karışımı, **büyük final** |

Özel vakalar: kutlama **10, 20, 30, 40, 50** · yanıltan ipucu **27, 38, 45** · iki bölümlü **30, 40, 50** · 39'un sonu 40'a bağlanır
(harita → hazine) · 50'de Simit Sokağı'ndan Kedi ve Fırıncı Ayı geri döner.

Her vakanın sonu iyilikle biter: alan kişi eşyayı onarmış, temizlemiş, korumuş ya da paylaşmıştır. Kötü kimse yok.

---

## 3. Zorluk basamakları

| | Mahalle 1 | Mahalle 2 | Mahalle 3 | Mahalle 4 | Mahalle 5 |
|---|---|---|---|---|---|
| Şüpheli sayısı | 3 → 6 | 5 → 7 | 6 → 7 | 6 → 8 | 6 → 8 |
| İpucu sayısı | 1 → 3 | 2 → 3 | 2 → 4 | 3 → 4 | 3 → 4 (+ ikinci bölüm) |
| Özellikler | şapka, atkı, gözlük, boy, tür | + çizme | aynı | + elindeki | hepsi |
| Düşünce | eşit, ve, değil | + ya da, sınıf (kuş), renkli değil | + ikisi birden, aynı renk, düzeltme | + elleri boş, 4 ipucu zinciri | hepsi karışık |
| Arama fotoğrafı (kırpma genişliği, birim) | 195 / 163 / 144 | 144 | 132 | 124 | 116 |
| Masa oyunu güçlüğü | 3 seçenek | yapboz 4→6 parça, yol 3→4 | sandık 3→4, yol 4 | fark 1→3, yol 5 | sandık ezberli, yapboz 6, fark 3 |

Kural: yeni bir fikrin geldiği vakada başka her şey kolaydır (az şüpheli, bilinen masa oyunları). Zor bir vakadan sonraki vaka
daha kısadır. Yardım basamakları (ampul 1-2-3) ve "ceza yok" her yerde aynıdır. Vaka 1 dışında öğretici vaka yoktur; yeni fikir
`anlat: true` ile işaretli ipucunda eleme cümlesi **kendiliğinden bir kez** söylenir.

---

## 4. Yeni mekanikler — tam davranış

Sahne birimi 1600×1000. Masa (araştırma masası) çerçevesi bugünkü gibidir; **iç alan** `x 330–1270, y 262–798`.
Masa oyunu dönüş kodları (bugünkü `MERCEK.tap` ile aynı): `0` bir şey olmadı · `2` doğru ara adım · `1` bitti ·
`-1` yanlış (yalnız yumuşak sallanma, ceza yok) · `3` "sesi yeniden çal".

### 4.1 Yeni özellikler
- **`cizme`**: `null | 'kirmizi' | 'mavi' | 'sari' | 'yesil'`. Ayakta lastik çizme. İpucu yolları: çamurda **çizme izi** (`cizme = var`),
  pati izi (`cizme ≠ var`: "çizmesi yokmuş"), yerde **renkli bağcık** (çizmenin rengi).
- **`el`**: `null | 'balon' | 'cicek' | 'dondurma'`. Elinde tuttuğu şey. İpucu yolları: **dondurma damlası**, **çiçek yaprakları**,
  **balon ipi**, tanık ("elleri boşmuş" = `el ≠ var`). Balon ipucu rengi DEĞİLDİR (pembe-mor); dört ipucu rengi yalnız şapka/atkı/çizmede.

### 4.2 Yeni düşünce biçimleri (veride nasıl yazılır: §6)
- **Ya da** (`deger: ['kirmizi','sari']`): iki değerden biri. Kartta iki resim yan yana.
- **Sınıf** (`ozellik:'tur', deger:['ordek','marti','baykus'], kart:'tuy'`): yerde tüy → "alan bir kuşmuş". Kartta tüy.
- **Renkli değil** (`deger:'kirmizi', degil:true`): kırmızı şapkalılar gider; şapkasızlar ve başka renkliler kalır.
- **İkisi birden** (`ozellik:'ve', ve:[…,…]`): tek ipucunda iki şart; ikisini de taşımayan gider. Kart geniştir (iki resim).
- **Aynı renk** (`ozellik:'ayni', deger:['sapka','atki']`): iki eşyası da var ve aynı renkte olan kalır.
- **Yanıltan ipucu + düzeltme** (`emin:false` … sonra `duzelt: j`): tanık yanlış görür, Feza ona göre eler; sonra bulunan ipucu
  eskisinin yerine geçer. Akış: yeni ipucunun cümlesi → `duzelt_don` ("Herkes geri gelsin!") → defterde eski kart çevrilip yenisi
  olur → geri gelmesi gerekenler (`VAKALAR.hatOnce`) sevinçle sıraya döner → Feza yeni ipucuna göre eler. Ceza/utandırma yok.
- **İki bölümlü vaka** (`bolum2`): 1. bölümde sona kalan kişi eşyayı çıkarmaz; anlatıcı `gecis` cümlesini söyler, o kişi el sallar,
  iris geçişiyle 2. sahne açılır; defter boşalır; defterin yanında iki küçük pati noktası 2. bölümü gösterir; yeni şüpheliler gelir.
  Yıldız yalnız 2. bölüm bitince verilir. Çıkılırsa vaka baştan başlar.

### 4.3 Yeni arama: el feneri (`ara:'fener'`)
Sahne yumuşakça loşlaşır (sıcak lacivert örtü, en çok %50; şüpheliler ve düğmeler görünür kalır; korkutucu değil).
Parmağın altında sıcak bir ışık dairesi (yarıçap 150) vardır; parmak sürüklenince ışık gezer, parmak kalkınca yerinde kalır.
Fotoğraf yoktur. Işık doğru noktanın 120 birim yakınındayken orada küçük bir **pırıltı** belirir ve büyür; ışık orada toplam
0,7 sn kalınca ipucu kendiliğinden bulunur (tam isabetli dokunuş gerekmez). Yanlış noktalarda hiçbir şey olmaz ("boş" cümlesi yok).
Anlatıcı her fener aramasının başında `fener_ara` der. Ampul: 1 → `fener_ara` yeniden; 2 → doğru nokta karanlıkta 2 sn'de bir
hafifçe pırıldar (`fener_tut` söylenir, ışık yakınsa); 3 → el işareti noktayı gösterir.

### 4.4 Yeni masa oyunları (her biri ayrı dosya; §7.4 eklenti sözleşmesi)
- **`yapboz`** `{tur:'yapboz', parca:4|6}` — Yırtık fotoğraf. Solda çerçeve (4 parça 2×2, 6 parça 3×2; çerçeve ≈ 520×390),
  sağda dağınık parçalar. Parça parmakla sürüklenir; bırakınca yuvasına 130 birimden yakınsa "tak" diye oturur (kod 2), değilse
  yerine süzülür (kod 0). Döndürme yok. Hepsi oturunca fotoğraf canlanır ve ipucu resmi (`IPUCU.kart`) büyükçe görünür (kod 1).
- **`net`** `'net'` — Dürbün. Ortada büyük yuvarlak görüntü: ipucu resmi **bulanık** (aynı resmin 8 soluk kopyası, kayma =
  ayar uzaklığı; `ctx.filter` KULLANILMAZ — Safari'de yok). Altta geniş bir sürgü ve büyük topuz (yarıçap ≥ 60). Topuz sürüklenir
  (raya dokunmak da topuzu oraya getirir). Doğru yere ±%6 yaklaşıp 0,35 sn durunca görüntü netleşir, pırıltı (kod 1).
  Doğru yer her seferinde başka (rayın %25–85'i, başlangıçtan en az %30 uzak).
- **`fark`** `{tur:'fark', adet:1|2|3}` — İki fotoğraf yan yana (aynı raf/yer; 3×2 = 6 eşya). Sağdakinde `adet` yer farklı:
  biri **ipucu eşyası** (ör. kırmızı şapka), ötekiler nötr değişiklik. Fark olan yere (iki fotoğraftan birinde) dokununca iki tarafta
  halka çıkar (kod 2); hepsi bulununca ipucu eşyası parlar (kod 1). Farksız yere dokunmak: yumuşak sallanma (kod −1).
- **`sandik`** `{tur:'sandik', uzunluk:3|4, gizle:false|true}` — Kilitli sandık. Üstte `uzunluk` kadar renkli şekil sırası, altta
  4 büyük düğme (turuncu daire, mor üçgen, turkuaz kare, pembe yıldız — ipucu renkleri DEĞİL). Sıradaki şekle uyan düğmeye
  basılır: doğruysa sıradaki şekil yanar (kod 2); yanlışsa sandık hafif sallanır, sıra baştan (kod −1). Bitince kapak açılır,
  ipucu çıkar (kod 1). `gizle:true`: sıra 2,5 sn gösterilir, küçük bir perdeyle örtülür; göz düğmesi (≥ 120 birim) ya da ilk
  yanlış basış sırayı 2 sn yeniden gösterir (sınırsız).
- **`golge`** `'golge'` — Gölge oyunu. Üstte ışıklı perde ve çubuk üstünde hafifçe sallanan **siyah gölge**: `tur` ipucunda o
  hayvan; `sapka = var` ipucunda şapkalı biri; `el = X` ipucunda elinde X tutan biri. Altta 3 kart: `tur` için 3 hayvan yüzü
  (doğrusu + o vakanın şüphelilerinden iki başka tür), `sapka` için şapkalı / şapkasız / yalnız atkılı, `el` için balon / çiçek /
  dondurma. Doğru karta dokununca gölge renklenir (kod 1); yanlışta kart sallanır (kod −1).

### 4.5 Bugünkü masa oyunlarının genişletilmesi
- **`toz`** `{tur:'toz', kat:'toz'|'bugu'|'kum'|'camur'}`: aynı silme oyunu; görünüş ve araç değişir (toz fırçası / buğulu cam bezi /
  kum fırçası / çamur süngeri). Talimat: `sil_toz` / `sil_bugu` / `sil_kum` / `sil_camur`. Altından `IPUCU.kart` çıkar.
- **`iz`**: anlamlı olur. Üstte büyüteçte bulunan iz; altta 3 seçenek. `boy=buyuk` → büyük pati (yanlışlar: küçük pati, perde ayak);
  `boy=kucuk` → küçük pati; `cizme=var` → çizme izi (yanlışlar: pati, perde ayak); `cizme≠var` → pati izi (yanlışlar: çizme, toynak).
- **`ip`**: dört renk (yeşile yeni desen); 3 seçenek. **`ses`**: kedi, ördek, kurbağa, martı, baykuş, kuzu, inek; yanlış iki seçenek
  mümkünse o vakanın şüphelilerinden. **`resim`**: yanlış yarımlar veriden türetilir (aynı özelliğin başka değeri + başka özellik);
  `cizme` ve `el` de olur. **`yol`** `{tur:'yol', adim:3|4|5}`.
- Bütün masa oyunlarında karartma taşan alanı da örter.

### 4.6 Sıra düzeni: 7 ve 8 şüpheli
6 şüphelideki zikzak düzen sürer. 7–8 kişide: x aralığı 7 → 470…1500, 8 → 440…1518; tek sıradakiler önde (`y=AYAK+18`, ölçek 0,92),
çift sıradakiler arkada (`y=AYAK−50`, ölçek 0,84). Feza x=120, Bilbo x=262 olur. Her şüphelinin şapkası, gözlüğü, atkısı, çizmesi
ve elindeki tam görünür; dokunma kutusu ≥ 150 birim.

### 4.7 Küçük ama önemli iyileştirmeler
- **Defteri büyüt:** deftere dokununca ipucu kartları ekranın ortasında büyük görünür (kart ≈ 260 birim); bir karta dokununca o
  ipucunun cümlesi yeniden söylenir; başka yere dokununca kapanır. İlk 3 ipuçlu yeni vakada bir kez `defter_ogren` söylenir.
- **Yer açma:** serbest aramada bir noktanın önünde duran şüpheliler yana çekilir (doğru olsun olmasın **bütün** kapalı noktalar
  için; böylece hangisinin doğru olduğu belli olmaz).
- **Kutlamalar:** `kutlama:'balon'|'fener'|'kabarcik'|'isik'` — yavaş yükselen balonlar / dilek fenerleri / baloncuklar / yavaşça açan
  ışık çiçekleri (hızlı yanıp sönme yok). `sonFeza:true`: eşya sonda Feza'ya gelir.
- **Övgü:** `ovgu_1…8` yalnız ara sıra (vaka sonlarının yaklaşık üçte birinde, art arda iki vakada değil).

---

## 5. iPad'e tam oturma şartları

1. **Taşan sahne:** oyunun mantığı 1600×1000 "çekirdek" alanda kalır (hiçbir koordinat değişmez) ve bu alan her zaman tam görünür.
   Ekran 16:10'dan daha kareyse (bütün iPad'ler) artan yer **üstte ve altta eşit** açılır; sahneler bu taşan alanı da boyar:
   `y ∈ [−130, 1130]` (`DF.TASMA = 130`; 4:3 için 100 gerekir). Üstte gökyüzü/tavan, altta zemin doğal biçimde devam eder;
   dikiş, düz renkli şerit, kesik çizim olmaz. Alt köşe çiçekleri ve ön plan süsleri görünen alt kenara yapışır.
2. **Görünen alan:** `DF.gorus = {x0,y0,x1,y1, ust, alt, sol, sag}` (sahne birimi; `ust/alt/…` güvenli alan payları).
   `DF.ustKenar()` = `max(gorus.y0, −130) + gorus.ust`, `DF.altKenar()` = `min(gorus.y1, 1130) − gorus.alt`.
3. **Üst çubuk:** ev düğmesi, defter ve ampul görünen üst kenara yapışır: düğmelerin üst kenarı `ustY = DF.ustKenar() + 12`
   (−118 … 60 arasına sıkıştırılır; bugün sabit 24). Böylece 4:3'te yaklaşık 60–75 birim yukarı kayar, sahneye yer açılır ve
   saat/pil çubuğunun altında kalmaz. Defter aynı `ustY`'ye göre kayar.
4. **Tam ekran örtüler** (karartma, perde, iris, fener loşluğu, masa karartması) görünen alanın tamamını örter.
5. **Dokunma:** her hedef ≥ 70 pt — 1024 px genişlikte 1 birim = 0,64 pt olduğundan ≥ 110 birim; kural olarak ≥ 120 birim.
6. **Dik tutuş:** oyun yatay tasarlanır. Dikte çekirdek ortada "sığdır" kalır, taşma alanı dolar, kalan bantlar sahnenin kenar
   rengiyle ve yumuşak sayfa kenarıyla dolar; alt bantta yazısız, yavaş bir **"iPad'i çevir" resmi** görünür. Oyun yine oynanır.
7. **Safari / ana ekran:** `position:fixed; inset:0` tuval; `100vh` kullanılmaz; çift dokunma büyütmesi, kaydırma, uzun basma
   menüsü kapalı; `viewport-fit=cover`; güvenli alan `env(safe-area-inset-*)` ile ölçülür. Testte `?ust=24&alt=20` (px) ile taklit edilir.
8. **Kabul boyutları** (hepsinde şerit yok, kesik yok, üst çubuk güvenli alanda): 1024×768, 1080×810, 1180×820, 1194×834,
   1366×1024, 1133×744 (mini), 1180×740 (Safari çubuğuyla). Dik: 820×1180 (şart 6).
9. Bellek: sahne önbelleği en çok 2 sahne; taşma yalnız dikeydir (yatay taşma yok; 16:10'dan geniş pencerede yan şerit kalabilir).
10. **Ebeveyn şartı (19 Aralık, 12:10) — ekranın en üst ve en alt şeridi DOKUNMAYA KAPALI:** iPad'de en üstte saat/pil çubuğu, en altta
   ana ekran çizgisi var; o şeritler kararıyor ve oraya dokununca iPad oyunu arkaya atıyor ya da bildirim/denetim merkezi açılıyor.
   Bu yüzden ekranın en üstünden `max(güvenli alan üst + 20, 44)` px ve en altından `max(güvenli alan alt + 48, 64)` px içinde
   **hiçbir dokunma hedefi, sürükleme başlangıcı, ipucu noktası, şüpheli, düğme, ok, kart ya da mini oyun parçası olmaz**
   (Mucit Feza'daki "alt kenar kuralı" ile aynı). Bu şeritler yalnız manzarayla (gökyüzü/zemin) dolar. Üst çubuk (ev, defter, ampul)
   bu sınırın altında; vaka sonu oku, masa oyunu düğmeleri ve dik tutuştaki "iPad'i çevir" resmi alt sınırın üstündedir.
   Bu şeritlere gelen dokunuşlar yok sayılır. Test: `?ust=24&alt=20` ve şartlı boyutlarda bütün hedeflerin bu iki sınırın içinde
   kaldığını ölçen bir denetim (`tests/ipad_uyum.py`), her vaka ve her masa oyunu için.
11. **Ebeveyn şartı (19 Aralık, 13:58):** vaka sonundaki sarı ileri oku "çok büyük" — `ARAYUZ` içinde `OK.r` 112'den **80**'e indirildi (x 1420). Büyütmeyin; dokunma halkası `OK.r*1.25` ile ≥ 120 birim kalır.


---

## 6. Veri şeması (VAKALAR v2)

```js
// Şüpheli:  VAKALAR.s(id, tur, boy, sapka, gozluk, atki, cizme, el)
//   tur: kedi tavsan ordek ayi tilki kirpi fare kurbaga | marti kaplumbaga baykus sincap kuzu inek
//   boy: 'kucuk'|'buyuk'   sapka/atki/cizme: null|'kirmizi'|'mavi'|'sari'|'yesil'   gozluk: true|false
//   el: null|'balon'|'cicek'|'dondurma'
// Vaka:
{ no, alan, id, esya, sahne, hava, magdur, olay, son, suclu, supheliler:[…], ipuclari:[…],
  ogretici?:true,            // yalnız vaka 1
  kutlama?:'balon'|'fener'|'kabarcik'|'isik',  sonFeza?:true,
  bolum2?: { sahne, hava, gecis:'vN_gecis', suclu, supheliler:[…], ipuclari:[…] } }
// İpucu:
{ ozellik:'sapka'|'atki'|'gozluk'|'boy'|'tur'|'cizme'|'el'|'ayni'|'ve',
  deger: değer | 'var' | [değer, değer] (ya da / sınıf) | ['sapka','atki'] ('ayni' için),
  ve?: [{ozellik,deger}, {ozellik,deger}],      // yalnız ozellik:'ve'
  degil?:true, kart?:'tuy', emin?:false, duzelt?: j (yerine geçtiği ipucunun sırası, 0'dan),
  bulus:'buyutec'|'tanik'|'iz'|'ses'|'bilbo'|'foto'|'golge',  nokta:'…',
  ara?:'fener',              // yoksa: öğreticide parlayan nokta, bilbo'da Bilbo, diğerlerinde fotoğraflı serbest arama
  mini: null | 'toz'|'resim'|'iz'|'ip'|'ses'|'yol'|'yapboz'|'net'|'fark'|'sandik'|'golge' | {tur:'…', …ayar},
  anlat?:true, zincir?:true, ses:['vN_iK', '#efekt'?, 'duzelt_don'?], ele:'ele_…' }
```

`VAKALAR.uyar(s, ip)` (kesin tanım):
```js
function tek(s, p) {
  var es;
  if (p.ozellik === 'ayni') { var a = s[p.deger[0]], b = s[p.deger[1]]; es = a != null && a !== false && a === b; }
  else { var d = s[p.ozellik];
    es = p.deger === 'var' ? (d !== null && d !== false && d !== undefined)
       : Array.isArray(p.deger) ? p.deger.indexOf(d) >= 0 : d === p.deger; }
  return p.degil ? !es : es;
}
V.uyar = function (s, ip) { return ip.ozellik === 've' ? ip.ve.every(function (p) { return tek(s, p); }) : tek(s, ip); };
```
Düzeltme için ortak yardımcılar (motor ve doğrulama aynısını kullanır):
`VAKALAR.etkin(ipuclari, k)` → 0…k arasındaki ipuçlarından, sonradan `duzelt` ile yerine geçilmemiş olanlar.
`VAKALAR.hatOnce(supheliler, ipuclari, k)` → k. ipucuyla eleme BAŞLAMADAN sırada durması gerekenler: k. ipucunda `duzelt` yoksa
önceki adımın kalanları; varsa `etkin(ipuclari, k)` içinden k. dışındakilerin hepsine uyanlar.
`VAKALAR.bolum(v, n)` → n=1: vakanın kendisi; n=2: `bolum2` alanları + vakanın `no, alan, id, esya, magdur, son, kutlama`.

`VAKALAR.kontrol()` her bölüm için şunları arar (sorun listesi döner): her adım en az birini eler ve en az birini bırakır · sonda
yalnız `suclu` kalır · `zincir` olmayan her etkin ipucu gereklidir (o olmadan en az 2 kişi kalır) · `duzelt` adımında en az 2 kişi
geri gelir · `tur` tek değerli ipucunda o türden en az 2 şüpheli var · nokta o sahnede var ve bölüm içinde tekrar etmez ·
`bulus:'iz'` yalnız sahnenin iz yerinde (`SAHNE.izYeri`) · tür/renk/el değerleri geçerli · `mini` türü tanımlı ve ipucuyla uyumlu
(`iz`: boy ya da cizme=var; `ip`: atkı rengi; `ses`: tek tür ve `ses` dizisinde `#`+o türün sesi; `yol`: yalnız `bulus:'bilbo'`;
`golge`: tur / sapka=var / el=değer; `resim`: tek değerli sapka/atki/gozluk/cizme/el) · şüpheli sayısı 3–8, ipucu sayısı 1–4 ·
şüphelilerin hiçbiri birbirinin aynısı değil · `no` benzersiz, `alan` aralığa uygun.

Dosyalar: `src/vakalar.js` (şema, yardımcılar, vaka 1–10), `src/vakalar2.js` … `src/vakalar5.js` (her biri
`VAKALAR.ekle([ …10 vaka… ])`). Vaka 1–10 aynı kalır; yalnız yeni alanlar eklenir: `alan:1`, vaka 1'e `ogretici:true`, ipuçlarına
bugünkü `MERCEK.plan`'dan `mini` — 1:[toz] · 2:[resim,—] · 3:[iz,—] · 4:[—,ip] · 5:[ses,—] · 6:[yol,iz,—] · 7:[iz,—,resim] ·
8:[yol,toz,—] · 9:[—,ses,ip] · 10:[ip,iz,yol]. Vaka 10'a `kutlama:'fener'`. Simit Sokağı'nın hava/süs kuralları `SAHNE` içinde
vaka numarasına bağlı kalır (1–10 için bugünkü görüntü aynen korunur).

`VAKALAR.ALANLAR`:
```js
[ { no:1, id:'simit',    ilk:1,  son:10, sahneler:['firin','park','meydan'], simge:'simit',      bitti:'hepsi_bitti' },
  { no:2, id:'iskele',   ilk:11, son:20, sahneler:['iskele','vapur'],        simge:'vapur',      giris:'alan2_giris', bitti:'alan2_bitti' },
  { no:3, id:'carsi',    ilk:21, son:30, sahneler:['carsi','avlu'],          simge:'lamba',      giris:'alan3_giris', bitti:'alan3_bitti' },
  { no:4, id:'ada',      ilk:31, son:40, sahneler:['ada','plaj'],            simge:'bisiklet',   giris:'alan4_giris', bitti:'alan4_bitti' },
  { no:5, id:'lunapark', ilk:41, son:50, sahneler:['lunapark','cadir'],      simge:'donmedolap', giris:'alan5_giris', bitti:'final_bitti' } ]
```

---

## 7. Modül sözleşmesi değişiklikleri

Genel: her dosya IIFE, kendi global'ini kurar, başka global yoksa çökmeden çalışır (`window.X && X.f`), hatalar `DF.hata(etiket,e)`.
ES module yok. Eklenti kayıtları sıradan bağımsızdır: `window.AD_EK = window.AD_EK || {}` kalıbı; tüketen taraf her kullanımda bakar.

### 7.1 `index.html` yükleme sırası (kesin)
`src/feza.js`, `src/vakalar.js`, `src/vakalar2.js`, `src/vakalar3.js`, `src/vakalar4.js`, `src/vakalar5.js`, `src/cekirdek.js`,
`src/ses.js`, `sesler/sureler.js`, `src/efekt.js`, `src/karakter.js`, `src/esyalar1.js`, `src/esyalar2.js`, `src/sahne.js`,
`src/sahne_iskele.js`, `src/sahne_carsi.js`, `src/sahne_ada.js`, `src/sahne_lunapark.js`, `src/ipucu.js`, `src/arayuz.js`,
`src/pano.js`, `src/izler.js`, `src/mercek.js`, `src/mini_yapboz.js`, `src/mini_fark.js`, `src/mini_net.js`, `src/mini_sandik.js`,
`src/mini_golge.js`, `src/fener.js`, `src/oyun.js`. (Henüz yazılmamış dosya yalnız yüklenmez; oyun yedeklerle çalışır.)

### 7.2 `DF` — `src/cekirdek.js`
- `DF.TASMA = 130`; `DF.gorus`, `DF.ustKenar()`, `DF.altKenar()`, `DF.dikey` (§5). Ölçek kuralı aynı ("çekirdek sığdır").
- Bayraklar: `vaka` 1–50 ve 901–999 · `alan=1…5` (pano o mahallede açılır) · `bolum=2` (iki bölümlü vakada doğrudan 2. bölüm) ·
  `deneme` (başlamadan önce `tests/deneme_vakalar.js` yüklenir) · `ust=px`, `alt=px` (güvenli alan taklidi) · mevcutlar aynı
  (`sessiz, sw0, oto, oto=hepsi, hiz, hepsiAcik`).
- Dokunma: `pointerdown` → bugünkü akış; `pointermove` (basılıyken) → `OYUN.surukle(x,y)` ve panoda `PANO.surukle`;
  `pointerup`/`pointercancel` → `OYUN.birak(x,y)` / `PANO.birak` (varsa).
- Kayıt anahtarı aynı (`feza-dedektif/v1`): `bitenler` 1–50; yeni serbest alanlar `kayit.gorulen = {}`, `kayit.sonAlan`.
  Feza'nın bugünkü ilerlemesi korunur.

### 7.3 `OYUN` — `src/oyun.js`
Genel yüzey aynı; ekler: `OYUN.birak(x,y)`, `OYUN.ipucuTekrar(i)` (i. defter kartının cümlesini söyler),
`OYUN.bilgi()` ek alanları `alan, bolum (1|2), bolumSayisi, fener:bool`, `OYUN._hedefler()` ek alanları
`fener:{x,y,hedef:{x,y}}|null`, `inceleme.nokta` sürükleme için `{x,y,x2,y2}` olabilir.
Kurallar:
- Vaka numarasına bağlı hiçbir kural kalmaz: öğretici = `v.ogretici`; eleme cümlesi `no ≤ 3` açık, sonrası genel (bugünkü gibi);
  fotoğraf kırpma genişliği: `no<4:195, no<8:163, no≤20:144, alan 3:132, alan 4:124, alan 5:116`.
- Sıradaki vaka: aynı mahallede `no+1`; mahallenin son vakasından sonra pano (`ok_pano`), mahalle tamamsa `PANO.kutla(alan)`.
- `MERCEK.make(v, i, ip)`; `SAHNE.ciz(ctx, sahne, t, v, asama)`; müzik `SES.muzik('vaka' + alan)` (yoksa `'vaka'`).
- `ip.anlat` → eleme başında `ip.ele` bir kez söylenir. `ip.ara==='fener'` → §4.3 (`FENER`). `ip.duzelt` → §4.2. `v.bolum2` → §4.2.
- 7–8 şüpheli düzeni (§4.6), yer açma (§4.7), kutlama türleri, `sonFeza`, övgü kuralı.
- Yanlış dokunuşta vurgu: `ve` ipucunda iki özellik birden; `ayni`'de iki eşya; `cizme`, `el` için de (`KARAKTER` destekler).
- `?oto` her şeyi ilk denemede çözer: sürüklemeli masa oyunlarında `MERCEK.next` → `{x,y,x2,y2}` ise dokun-sürükle-bırak yapar;
  fenerde ışığı hedefe götürüp bekler. `?oto=hepsi` 1'den 50'ye bütün mahalleleri geçer.

### 7.4 `MERCEK` / `IZLER` ve masa eklentileri — `src/mercek.js`, `src/izler.js`
`MERCEK.make(v, i, ip)` → nesne ya da `null` (`ip.mini` yok ya da tür tanımsız) · `MERCEK.draw(c,o,t)` · `MERCEK.tap(o,x,y,surukle)` ·
`MERCEK.release(o,x,y)` · `MERCEK.next(o)` → `{x,y}` ya da `{x,y,x2,y2}` · `MERCEK.turVar(ad)` → bool · `MERCEK.ALAN = {x:330,y:262,w:940,h:536}`.
Ortak nesne alanları (`make` kurar): `{type, v, no, i, ip, ayar, at, soz, sfx?, done:false, miss, hit, step}`; `ayar` = `ip.mini`
nesnesi (dizgi ise `{}`), `soz` = talimat anahtarı.
**Eklenti:** `window.MASA_EK = window.MASA_EK || {}; MASA_EK.<tur> = { soz:'anahtar' | function(o){…}, kur:function(o){…},
ciz:function(c,o,t){…}, dokun:function(o,x,y,surukle){ return kod; }, birak:function(o,x,y){ return kod; },
sonraki:function(o){ return {x,y} | {x,y,x2,y2}; } }`.
`MERCEK` çerçeveyi ve karartmayı çizer, `ciz`'i iç alana kırparak çağırır; kod 1 gelince `o.done = true` yapar. Eklenti yalnız
`MERCEK.ALAN` içine çizer; ipucu resmi için `IPUCU.kart(c, o.ip, x, y, r, t)` (yoksa `KARAKTER.ozellikCiz`) kullanır.

### 7.5 `FENER` — `src/fener.js`
`FENER.ac({hedef:{x,y}, r:150, baslangic:{x,y}})`, `FENER.kapat()`, `FENER.acik`, `FENER.tasi(x,y)`, `FENER.guncelle(dt)` → bulunduğu
karede bir kez `true`, `FENER.ciz(ctx,t)` (loşluk + ışık + pırıltı; sahnenin üstüne, arayüzün altına), `FENER.yer()` → `{x,y}`,
`FENER.yardim(n)` (2: uzak pırıltı açılır), `FENER.yakin()` → bool (ışık hedefin 240 birim içinde).

### 7.6 `IPUCU` — `src/ipucu.js` (yeni)
`IPUCU.kart(ctx, ip, x, y, r, t)` — ipucunun **anlam resmi** (kart zemini olmadan, yarıçap r'ye sığar): tek değer → `KARAKTER.ozellikCiz`;
`degil` → üstünde yumuşak kırmızı çizgi; iki değer (ya da) → iki resim + aralarında küçük çift ok; `kart:'tuy'` → tüy; `ve` → iki resim
ataşla birleşik; `ayni` → iki gri eşya, aynı renk benekle bağlı; `el≠var` → boş pati; `emin:false` → köşede küçük uykulu ay.
`IPUCU.genis(ip)` → geniş kart gerekir mi (ve / ya da / ayni). `IPUCU.buyutec(ctx, ip, x, y, r, t)` → büyüteçteki **kanıt resmi**
(çizdiyse `true`): kurdele, yün, gözlük camı, renkli bağcık, dondurma damlası, çiçek yaprakları, balon ipi, tüy, çizme/pati izi (zemin
sahneye göre: çamur/kum/ıslak tahta/baharat/talaş), tanık kuş + balonda `kart`, fotoğraf (polaroid içinde `kart`), gölge.
`ARAYUZ` ve masa oyunları bu ikisini çağırır; `IPUCU` yoksa bugünkü `KARAKTER.ozellikCiz` / `SAHNE.ipucuCiz` yedeği çalışır.

### 7.7 `KARAKTER` — `src/karakter.js`
Altı yeni tür; `KARAKTER.TURLER` (14 ad); `KARAKTER.SES` eklenir: `marti:'gak', kaplumbaga:'tok', baykus:'huhu', sincap:'cit', kuzu:'mee', inek:'moo'`.
`ciz` yeni özellikleri çizer: `s.cizme`, `s.el`; `durum.vurgu` dizgi ya da dizi olabilir, yeni değerler `'cizme'`, `'el'`.
`ozellikCiz(ctx, 'cizme', renk|'var', …)`, `ozellikCiz(ctx, 'el', 'balon'|'cicek'|'dondurma'|'var', …)`, yeni türler için `'tur'`.
`KARAKTER.esya(ctx, ad, x, y, r, t)`: bilinmeyen ad → `window.ESYA_EK[ad]` varsa onu çizer. `KARAKTER.kutu(s)` yeni türlerle.
`KARAKTER.kus(…, {uykulu:true})` (yanıltan tanık için yarı kapalı gözler).

### 7.8 Eşyalar — `src/esyalar1.js`, `src/esyalar2.js` (yeni)
`window.ESYA_EK = window.ESYA_EK || {}; ESYA_EK.<ad> = function (c, t) { … }` — `KARAKTER.esya` çağırdığında tuval zaten ortalanmış ve
ölçeklenmiştir: **−100…100 birimlik kutuya** çizilir (bugünkü `sokakEsya` gibi; altında yumuşak yer gölgesi; panoda 60 px'de de okunur).

### 7.9 `SAHNE` — `src/sahne.js` ve sahne eklentileri
`SAHNE.ciz(ctx, ad, t, v, asama)` (`v` vaka nesnesi ya da sayı), `SAHNE.onCiz`, `SAHNE.nokta(ad)`, `SAHNE.kenarRenk(ad)`,
`SAHNE.izYeri(ad)`, `SAHNE.isim` (bütün sahne adları), `SAHNE.TASMA = 130`.
**Eklenti:** `window.SAHNE_EK = window.SAHNE_EK || {}; SAHNE_EK.<ad> = { nokta:{beş ad:{x,y}}, izYeri:'ad', kenar:'#hex',
bulut:[[x,y,ölçek,hız],…], arka:function(c){…}, on:function(c){…}, canli:function(c,t,o){…}, tac?:function(c){…},
onPlan?:function(c,t){…}, gece?:function(c,t,k){…} }` — bugünkü `FIRIN/PARK/MEYDAN` ile aynı biçim. `arka/on/tac` bir kez
önbelleğe çizilir, `canli` her karede. **Her çizim `y ∈ [−130, 1130]` aralığını eksiksiz boyar** (x 0…1600).
`SAHNE` renk notunu (`notlandir`) ve önbelleği eklenti sahnelere de uygular.
Genel hava (11+ vakalarda `v.hava`, her sahnede çalışır): `'yagmur'` (bugünkü 7. vaka gibi), `'aksam'` (sıcak gün batımı tonu),
`'gece'` (lacivert ton + yıldız + sahnenin `gece(c,t,k)` ışıkları), `'senlik'` (akşam + fener dizileri; `buldun/bitti`'de yanar).
Vaka 1–10 bugünkü görüntüsünü korur.

### 7.10 `ARAYUZ` — `src/arayuz.js`
Üst çubuk §5.3'e göre yapışır (`ARAYUZ.ust()` → o anki y kayması). Defter 1–4 yuva; `IPUCU.genis` kart 1,5 yuva; resimler `IPUCU.kart`.
Ekler: `ARAYUZ.defter.degistir(i, ip)` (kart çevrilip yeni ipucu olur), `ARAYUZ.defter.buyut()` / `.kucult()` / `.buyuk` (§4.7; karta
dokunuş → `OYUN.ipucuTekrar(i)`), `ARAYUZ.bolum(n, toplam)` (defterin yanında pati noktaları; `toplam<2` ise gizli).
Büyüteç resmi `IPUCU.buyutec` (yoksa `SAHNE.ipucuCiz`). Bütün örtüler görünen alanı kaplar.

### 7.11 `PANO` — `src/pano.js`
Pano bir mahallenin 10 dosyasını gösterir (numaralar 1–50). Beş **mahalle rozeti** (her biri ≥ 124 birim; resimli: simit, vapur,
mozaik lamba, bisiklet, dönme dolap) hep görünür: kilitli olan soluk ve asma kilitli, açık olan canlı, biten yıldızlı, o anki
hafifçe büyük. Rozete dokununca dosyalar çevrilerek o mahalleye geçer. Kilitli rozet: `mahalle_kilitli` (20 sn'de en çok bir kez).
Mahalle N+1, N'nin 10 vakası bitince açılır (`hepsiAcik` hepsini açar). `PANO.kutla(alan)`: damgalar → konfeti → `ALANLAR[alan].bitti`
→ (varsa) sıradaki rozetin kilidi açılır, `giris` cümlesi, pano o mahalleye çevrilir. 50 bitince altın **Baş Dedektif rozeti**
panonun köşesine iğnelenir. `PANO.bilgi()` → `{alan, siradaki, acik:[…], bitenler:[…], acikAlanlar:[…]}`; `PANO.kartYer(no)`;
`PANO.alanYer(alan)` → rozet merkezi. Dosya fotoğraflarının arka planı mahalleye göre değişir.

### 7.12 `SES` — `src/ses.js` ve `EFEKT` — `src/efekt.js`
Yeni efektler (hepsi yumuşak): hayvan `gak, tok, huhu, cit, mee, moo`; oyun `tak` (parça oturdu), `klik` (sandık düğmesi; art arda
basışta tizleşir), `kilit` (sandık açıldı), `netle` (dürbün netleşti), `fenerac`, `geri` (herkes geri geliyor), `silgi` (buğu),
`vapur` (uzak, yumuşak düdük), `dalga`, `can` (şenlik çanı). `SES.EFEKTLER` güncel. Müzik: `vaka1…vaka5` (aynı sakin dilin beş
çeşidi) ve `SES.muzik('vaka')` → `vaka1`.
`EFEKT.yap('balon'|'fener'|'kabarcik'|'isik', x, y, o)`; hepsi yavaş, havuz sınırı içinde.

---

## 8. Yeni sahneler (8 sahne, 4 dosya)

Hepsi bugünkü dille: sıcak akşamüstü, oyuncak maket hissi, uzakta İstanbul silüeti, kalın siyah kontur yok; dört ipucu rengi
(kırmızı/mavi/sarı/yeşil) sahnede baskın kullanılmaz. Şüpheli sırasının durduğu bant (`y 590–900`) sakin ve düz zemindir.
Sol alt köşe (Feza `x≈150`, Bilbo `x≈300`) boş zemin. Her sahnede **beş nokta**; noktalar `y 250–640` bandında (iz yeri `y 680–705`),
birbirinden ≥ 230 birim uzak, üst çubuğun (ev/defter/ampul) altında kalmaz, her biri 116 birimlik kırpmada **tek başına tanınır**.

| Sahne | Dosya | Ne görünür | Noktalar (iz yeri kalın) |
|---|---|---|---|
| `iskele` | `sahne_iskele.js` | Ahşap vapur iskelesi; solda bilet gişesi, sağda yanaşmış vapurun burnu, deniz, uzakta Kız Kulesi ve Galata; martılar | `gise`, `cansimidi` (direkte can simidi), `baba` (halatlı iskele babası), `direk` (fener direği), **`birikinti`** |
| `vapur` | `sahne_iskele.js` | Vapurun güvertesi: küpeşte, sıralar, baca, asılı filika, çay ocağı; arkada akan Boğaz kıyısı | `baca`, `filika`, `cay` (çay tepsili sehpa), `kamara` (kamara kapısı), **`guverte`** (ıslak tahta) |
| `carsi` | `sahne_carsi.js` | Kapalı çarşı sokağı: kemerli tavan (üst taşma = tonoz), asılı mozaik lambalar, halıcı, baharat çuvalları, bakırcı | `lamba`, `hali`, `baharat`, `bakir`, **`dokuntu`** (yere dökülmüş baharat) |
| `avlu` | `sahne_carsi.js` | Han avlusu / çay bahçesi: şadırvan, çınar, alçak masa ve tabureler, kemerli kapı, sardunyalar | `sadirvan`, `cinar`, `masa`, `kemer`, **`camur`** (çiçek tarhı) |
| `ada` | `sahne_ada.js` | Ada sokağı: pembe ahşap köşk, begonvilli duvar, bisikletler, dondurma arabası, çamlar, uzakta deniz | `kosk` (veranda), `bisiklet`, `dondurmaci`, `begonvil`, **`toprak`** |
| `plaj` | `sahne_ada.js` | Küçük koy: kıyıya çekilmiş sandal, plaj şemsiyesi, kumdan kale, kayalıkta deniz feneri | `sandal`, `semsiye`, `kale`, `denizfeneri`, **`kum`** (ıslak kum) |
| `lunapark` | `sahne_lunapark.js` | Akşam lunaparkı: dönme dolap (yavaş döner), atlıkarınca, pamuk şekerci, balon arabası, ışık dizileri | `donmedolap`, `atlikarinca`, `pamukseker`, `balonlar`, **`camur`** |
| `cadir` | `sahne_lunapark.js` | Şenlik çadırının içi: Karagöz perdesi, minderler, sahne sandığı, fener kümesi, çizgili çadır tavanı | `perde`, `minder`, `sandik`, `fenerler`, **`talas`** |

Hava desteği: bütün sahneler genel `yagmur/aksam/gece/senlik` örtüleriyle iyi görünmeli; `gece(c,t,k)` ile kendi ışıklarını
(pencereler, lambalar, dönme dolap ampulleri) yakabilir.

---

## 9. Yeni türler, özellik çizimleri ve eşyalar

**Türler** (hepsi bugünkü peluş iki ayaklı kalıpta; şapka, gözlük, atkı, çizme ve elindeki her türde doğru yere oturur):
`marti` (beyaz, gri kanat-kol, sarı gaga, turuncu perde ayak) · `kaplumbaga` (yeşil, krem karın, arkada kubbe kabuk) ·
`baykus` (kahve-krem, yüz diski, iri gözler, kulak tüyleri, küçük gaga) · `sincap` (kızıl kahve, kabarık kıvrık kuyruk, püsküllü kulak) ·
`kuzu` (krem bukleli yün, sarkık kulak) · `inek` (beyaz üstüne kahve benek, pembe burun, küçük boynuz; doğal boyu büyük).
Doğal boy: `ayi, tilki, inek` büyük; ötekiler küçük (veri başka diyebilir: `boy` her zaman veridendir).

**Eşyalar** — `esyalar1.js`: `duduk` (kaptan düdüğü), `cansimidi`, `olta`, `caytepsisi` (ince belli bardaklı tepsi), `yelkenli`,
`capa`, `durbun`, `pusula`, `gemifeneri`, `bayrak` (direkli flama), `lamba` (mozaik lamba), `hali` (rulo kilim), `cezve`, `lokum`
(açık kutu), `terazi`, `ayna` (el aynası), `tef`, `terlik` (ponponlu), `fincan`, `anahtar` (büyük altın anahtar).
`esyalar2.js`: `bisiklet`, `kova` (kova + kürek), `denizkabugu`, `gitar`, `kurek`, `limonata` (sürahi), `yuzmesimidi`, `cicektaci`,
`harita` (rulo harita, çarpı işaretli), `hazine` (sandık), `pamukseker`, `balonlar`, `biletler` (bilet rulosu), `tahtaat`,
`oyuncakayi`, `kukla` (çubuklu Karagöz kuklası), `sihirdegnegi`, `trompet`, `kupa`, `rozet` (altın yıldızlı dedektif rozeti).

---

## 10. Vaka tablosu (1–50)

Gösterim: `özellik = değer` kalır, `≠` "değil"; `buluş@nokta`; `masa:` araştırma masası oyunu (`—` yok; sayı = parça/adım/fark/sıra uzunluğu, `*` ezberli).

### Mahalle 1 — Simit Sokağı

- **1 · Simit sepeti** (`sepet`) — `firin` · 3 şüpheli, 1 ipucu · öğretici: parlayan nokta, toz silme, kırmızı şapka → Kedi
- **2 · Top** (`top`) — `park` · 4 şüpheli, 2 ipucu · "ve": gözlük + sarı atkı; fotoğraflı serbest arama başlar; resim tamamlama → Tavşan
- **3 · Uçurtma** (`ucurtma`) — `park` · 4 şüpheli, 2 ipucu · büyük/küçük (ayak izi) + yeşil şapka → Ayı
- **4 · Bal kavanozu** (`bal`) — `firin` · 5 şüpheli, 2 ipucu · ilk "değil": şapkası yok; kumaş eşleştirme → Kirpi
- **5 · Saat kulesinin zili** (`zil`) — `meydan` · 5 şüpheli, 2 ipucu · sesle tanıma (miyav) + kırmızı atkı → Kedi
- **6 · Oyuncak tren** (`tren`) — `meydan` · 6 şüpheli, 3 ipucu · Bilbo'nun burnu ve yolu, iz, "gözlüğü yok" → Fare
- **7 · Kırmızı şemsiye** (`semsiye`) — `park`, yağmur · 6 şüpheli, 3 ipucu · iz + tanık + resim → Tilki
- **8 · Doğum günü pastası** (`pasta`) — `firin`, süslü · 6 şüpheli, 3 ipucu · Bilbo yolu, toz, "gözlüğü yok" → Fare
- **9 · Şenlik davulu** (`davul`) — `meydan`, bayraklı · 6 şüpheli, 3 ipucu · tanık, ses (vak), kumaş → Ördek
- **10 · Meydanın yıldızı** (`yildiz`) — `meydan`, gece şenliği · 6 şüpheli, 3 ipucu · kumaş, iz, Bilbo yolu; **kutlama**: fenerler yanar → Tavşan

Vaka 1–10'un şüphelileri, ipuçları ve cümleleri bugünkü `src/vakalar.js` ve `metinler.json` içindeki gibidir (değişmez; §6'daki yeni alanlar eklenir).

### Mahalle 2 — Vapur İskelesi

**11 · Kaptanın düdüğü** (`duduk`) — sahne `iskele` · mağdur: Kaptan Martı · 5 şüpheli, 2 ipucu  
Yeni/özel: Yeni mahalle; yeni özellik ÇİZME (çizme izi); buğulu cam silme  
İpuçları: (1) cizme = var · iz@birikinti · masa:iz; (2) sapka = mavi · buyutec@gise · masa:toz:bugu  
Giden sayıları: 2 / 2 → kalan **Kaplumbağa** (`c`)  
Son: Kaplumbağa düdüğü parlatmış. Düt düt! Vapur kalkıyor.

**12 · Can simidi** (`cansimidi`) — sahne `iskele` · mağdur: Kurbağa · 5 şüpheli, 2 ipucu  
Yeni/özel: Yeni masa oyunu YAPBOZ (yırtık fotoğraf, 4 parça)  
İpuçları: (1) atki = sari · foto@direk · masa:yapboz4; (2) gozluk ≠ var · tanik@baba · masa:—  
Giden sayıları: 2 / 2 → kalan **Tavşan** (`c`)  
Son: Tavşan can simidini boyamış. Yepyeni olmuş!

**13 · Olta** (`olta`) — sahne `iskele` · mağdur: Balıkçı Kedi · 6 şüpheli, 2 ipucu  
Yeni/özel: Yeni tür MARTI ve sesi; çizme rengi (bağcık)  
İpuçları: (1) tur = marti · ses@direk · masa:ses; (2) cizme = kirmizi · buyutec@baba · masa:resim  
Giden sayıları: 4 / 1 → kalan **Martı** (`b`)  
Son: Martı oltanın düğümünü çözmüş. Rast gele!

**14 · Çay tepsisi** (`caytepsisi`) — sahne `vapur` · mağdur: Çaycı Kirpi · 6 şüpheli, 3 ipucu  
Yeni/özel: Yeni sahne VAPUR; yeni masa oyunu DÜRBÜN (netleştir)  
İpuçları: (1) boy = buyuk · iz@guverte · masa:iz; (2) sapka ≠ var · tanik@baca · masa:net; (3) atki = yesil · bilbo@filika · masa:yol3  
Giden sayıları: 3 / 1 / 1 → kalan **Ayı** (`a`)  
Son: Ayı herkese çay dağıtmış. Afiyet olsun!

**15 · Oyuncak yelkenli** (`yelkenli`) — sahne `iskele`, hava `yagmur` · mağdur: Fare · 6 şüpheli, 3 ipucu  
Yeni/özel: Yeni ipucu türü TÜY: "alan bir kuşmuş" (sınıflama: ördek, martı)  
İpuçları: (1) tur = ordek ya da marti ya da baykus [kart:tuy] · buyutec@baba · masa:toz; (2) gozluk = var · tanik@gise · masa:—; (3) cizme = mavi · buyutec@cansimidi · masa:resim  
Giden sayıları: 3 / 1 / 1 → kalan **Ördek** (`f`)  
Son: Ördek yelkenliyi yağmurdan saklamış. Kupkuru!

**16 · Küçük çapa** (`capa`) — sahne `vapur` · mağdur: Kaptan Martı · 6 şüpheli, 3 ipucu  
Yeni/özel: Yeni düşünce YA DA: "şapka ya kırmızı ya sarı"  
İpuçları: (1) sapka = kirmizi ya da sari · tanik@kamara · masa:—; (2) atki = mavi · buyutec@cay · masa:ip; (3) boy = kucuk · iz@guverte · masa:iz  
Giden sayıları: 2 / 2 / 1 → kalan **Fare** (`e`)  
Son: Fare çapayı pırıl pırıl silmiş.

**17 · Dürbün** (`durbun`) — sahne `vapur`, hava `aksam` · mağdur: Tilki · 7 şüpheli, 3 ipucu  
Yeni/özel: İlk kez 7 şüpheli; 6 parçalı yapboz  
İpuçları: (1) cizme ≠ var · tanik@kamara · masa:—; (2) tur = kurbaga · ses@baca · masa:ses; (3) sapka = yesil · foto@filika · masa:yapboz6  
Giden sayıları: 3 / 2 / 1 → kalan **Kurbağa** (`d`)  
Son: Kurbağa dürbünle yunusları bulmuş. Bak, atlıyorlar!

**18 · Pusula** (`pusula`) — sahne `iskele`, hava `aksam` · mağdur: Kaplumbağa · 6 şüpheli, 3 ipucu  
Yeni/özel: Renkli DEĞİL: "şapkası kırmızı değilmiş" (şapkasızlar da kalır)  
İpuçları: (1) sapka ≠ kirmizi · tanik@direk · masa:—; (2) atki = sari · bilbo@cansimidi · masa:yol4; (3) gozluk = var · buyutec@gise · masa:toz:bugu  
Giden sayıları: 2 / 2 / 1 → kalan **Kirpi** (`c`)  
Son: Kirpi pusulayı yerde bulmuş, sahibini arıyormuş.

**19 · Gemi feneri** (`gemifeneri`) — sahne `vapur`, hava `aksam` · mağdur: Kaptan Martı · 7 şüpheli, 3 ipucu  
Yeni/özel: Zincir: önce çizme izi, sonra çizmenin rengi  
İpuçları: (1) atki = mavi ya da yesil · tanik@baca · masa:net; (2) cizme = var · iz@guverte · masa:iz; (3) cizme = sari · buyutec@kamara · masa:resim  
Giden sayıları: 3 / 2 / 1 → kalan **Kedi** (`g`)  
Son: Kedi fenerin camını silmiş. Işıl ışıl!

**20 · Vapurun bayrağı** (`bayrak`) — sahne `iskele`, hava `senlik` · mağdur: Ördek · 7 şüpheli, 3 ipucu  
Yeni/özel: KUTLAMA vakası: vapur şenliği, balonlar; İskele rozeti  
İpuçları: (1) atki = kirmizi · bilbo@baba · masa:yol4; (2) tur = marti · ses@direk · masa:ses; (3) gozluk ≠ var · tanik@gise · masa:—  
Giden sayıları: 3 / 2 / 1 → kalan **Martı** (`e`)  
Son: Martı bayrağı direğin tepesine asmış. Şenlik başlasın!

### Mahalle 3 — Kapalı Çarşı

**21 · Mozaik lamba** (`lamba`) — sahne `carsi` · mağdur: Lambacı Baykuş · 6 şüpheli, 2 ipucu  
Yeni/özel: Yeni mahalle; yeni arama EL FENERİ (loş çarşıda ışığı gezdir)  
İpuçları: (1) atki = mavi · buyutec@hali · ara:fener · masa:ip; (2) gozluk = var · tanik@lamba · masa:—  
Giden sayıları: 3 / 2 → kalan **Sincap** (`f`)  
Son: Sincap lambanın ampulünü değiştirmiş. Bak, yanıyor!

**22 · Küçük kilim** (`hali`) — sahne `carsi` · mağdur: Halıcı Ayı · 6 şüpheli, 3 ipucu  
Yeni/özel: Yeni masa oyunu KİLİTLİ SANDIK (renkleri sırayla bas)  
İpuçları: (1) sapka = yesil · buyutec@bakir · masa:sandik3; (2) boy = kucuk · iz@dokuntu · masa:iz; (3) cizme ≠ var · tanik@lamba · masa:—  
Giden sayıları: 2 / 2 / 1 → kalan **Fare** (`e`)  
Son: Fare kilimin püsküllerini örmüş.

**23 · Cezve** (`cezve`) — sahne `avlu` · mağdur: Kahveci Tilki · 6 şüpheli, 3 ipucu  
Yeni/özel: Yeni sahne AVLU; yeni düşünce İKİSİ BİRDEN: fotoğrafta iki özellik  
İpuçları: (1) sapka=mavi VE gozluk=var · foto@masa · masa:yapboz4; (2) atki = kirmizi · bilbo@cinar · masa:yol4; (3) boy = kucuk · iz@camur · masa:iz  
Giden sayıları: 3 / 1 / 1 → kalan **Kedi** (`d`)  
Son: Kedi cezveyi parlatmış. Kahveler hazır!

**24 · Lokum kutusu** (`lokum`) — sahne `carsi` · mağdur: Lokumcu Sincap · 7 şüpheli, 3 ipucu  
Yeni/özel: Yeni tür BAYKUŞ ve sesi; fenerle arama  
İpuçları: (1) atki = sari · buyutec@baharat · ara:fener · masa:toz; (2) tur = baykus · ses@lamba · masa:ses; (3) gozluk ≠ var · tanik@hali · masa:—  
Giden sayıları: 3 / 2 / 1 → kalan **Baykuş** (`d`)  
Son: Baykuş lokumları misafirlere ikram etmiş. Buyurun!

**25 · Terazi** (`terazi`) — sahne `carsi` · mağdur: Baharatçı Kirpi · 7 şüpheli, 3 ipucu  
Yeni/özel: Yeni düşünce AYNI RENK: "şapkası ile atkısı aynı renk"  
İpuçları: (1) sapka = atki (aynı renk) · tanik@bakir · masa:—; (2) gozluk = var · buyutec@baharat · masa:sandik3; (3) boy = buyuk · iz@dokuntu · masa:iz  
Giden sayıları: 3 / 2 / 1 → kalan **Tilki** (`b`)  
Son: Tilki terazinin kefesini onarmış.

**26 · El aynası** (`ayna`) — sahne `avlu` · mağdur: Kedi · 6 şüpheli, 3 ipucu  
Yeni/özel: Karışık tekrar: buğu silme, dürbün, Bilbo yolu  
İpuçları: (1) atki = yesil · buyutec@sadirvan · masa:toz:bugu; (2) sapka ≠ sari · tanik@kemer · masa:net; (3) cizme = mavi · bilbo@camur · masa:yol4  
Giden sayıları: 2 / 2 / 1 → kalan **Tavşan** (`a`)  
Son: Tavşan aynayla gökkuşağı yapmış. Bak!

**27 · Tef** (`tef`) — sahne `avlu`, hava `aksam` · mağdur: Kurbağa · 6 şüpheli, 3 ipucu  
Yeni/özel: YANILTAN İPUCU: uykulu kuş yanlış görür; yeni ipucu düzeltir, herkes geri gelir  
İpuçları: (1) sapka = kirmizi [yanıltan] · tanik@cinar · masa:—; (2) sapka = sari [DÜZELTİR 1] · buyutec@masa · masa:toz; (3) boy = kucuk · iz@camur · masa:iz  
Giden sayıları: 4 / 4 / 1 → kalan **Kirpi** (`f`)  
Son: Kirpi tefin zillerini takmış. Şıngır şıngır!

**28 · İşlemeli terlik** (`terlik`) — sahne `carsi` · mağdur: Tavşan · 7 şüpheli, 3 ipucu  
Yeni/özel: Fener + iki özellikli fotoğraf + 4 basamaklı sandık  
İpuçları: (1) atki=mavi VE cizme=var · foto@bakir · ara:fener · masa:yapboz6; (2) gozluk = var · tanik@lamba · masa:—; (3) sapka = kirmizi · buyutec@hali · masa:sandik4  
Giden sayıları: 3 / 2 / 1 → kalan **Ördek** (`c`)  
Son: Ördek terliğe ponpon dikmiş. Çok şık!

**29 · Çay fincanı** (`fincan`) — sahne `avlu` · mağdur: Baykuş · 7 şüpheli, 4 ipucu  
Yeni/özel: İlk kez DÖRT ipucu  
İpuçları: (1) boy = kucuk · iz@camur · masa:iz; (2) atki = sari · buyutec@masa · masa:ip; (3) cizme = yesil · bilbo@cinar · masa:yol4; (4) gozluk ≠ var · tanik@kemer · masa:net  
Giden sayıları: 2 / 2 / 1 / 1 → kalan **Sincap** (`a`)  
Son: Sincap fincana ıhlamur doldurmuş. Mis gibi!

**30 · Altın anahtar** (`anahtar`) — sahne `carsi` · mağdur: Bekçi Kaplumbağa · 7 şüpheli, 3 ipucu + 2. bölüm (`avlu`, 5 şüpheli, 2 ipucu)  
Yeni/özel: KUTLAMA + İKİ BÖLÜMLÜ vaka: bulan kişi anahtarı başkasına vermiş; iz avluda sürer  
İpuçları: (1) sapka = mavi · buyutec@lamba · ara:fener · masa:sandik4; (2) atki = kirmizi ya da sari · tanik@hali · masa:—; (3) boy = buyuk · iz@dokuntu · masa:iz  
Giden sayıları: 3 / 2 / 1 → kalan **Ayı** (`f`)  
2. bölüm ipuçları: (4) tur = baykus · ses@cinar · masa:ses; (5) gozluk = var · buyutec@sadirvan · masa:toz:bugu · giden 3 / 1 → **Baykuş** (`d`)  
Son: Baykuş anahtarla büyük kapıyı açmış. Çarşı şenliği başlasın!

### Mahalle 4 — Ada

**31 · Bisiklet** (`bisiklet`) — sahne `ada` · mağdur: Kuzu · 6 şüpheli, 3 ipucu  
Yeni/özel: Yeni mahalle; yeni özellik ELİNDEKİ (dondurma, çiçek, balon)  
İpuçları: (1) el = dondurma · buyutec@dondurmaci · masa:resim; (2) gozluk ≠ var · tanik@kosk · masa:—; (3) boy = buyuk · iz@toprak · masa:iz  
Giden sayıları: 3 / 1 / 1 → kalan **İnek** (`b`)  
Son: İnek bisikletin lastiğini şişirmiş. Haydi tura!

**32 · Kova** (`kova`) — sahne `plaj` · mağdur: Yavru Kaplumbağa · 6 şüpheli, 3 ipucu  
Yeni/özel: Yeni sahne PLAJ; yeni masa oyunu FARKI BUL (iki fotoğraf)  
İpuçları: (1) sapka = kirmizi · foto@kale · masa:fark1; (2) cizme ≠ var · iz@kum · masa:iz; (3) el = cicek · tanik@denizfeneri · masa:—  
Giden sayıları: 2 / 2 / 1 → kalan **Kedi** (`a`)  
Son: Kedi kovayla kumdan kale yapmış. Kocaman!

**33 · Deniz kabuğu** (`denizkabugu`) — sahne `plaj` · mağdur: Martı · 7 şüpheli, 3 ipucu  
Yeni/özel: Yeni tür KUZU ve sesi; kumu süpürerek ipucu bulma  
İpuçları: (1) atki = mavi · buyutec@kale · masa:toz:kum; (2) tur = kuzu · ses@sandal · masa:ses; (3) gozluk = var · tanik@semsiye · masa:—  
Giden sayıları: 3 / 2 / 1 → kalan **Kuzu** (`g`)  
Son: Kuzu kabukta denizin sesini dinliyormuş. Sen de dinle!

**34 · Gitar** (`gitar`) — sahne `ada`, hava `aksam` · mağdur: Kurbağa · 7 şüpheli, 3 ipucu  
Yeni/özel: Çiçek yaprağı izi; iki farklı "farkı bul"  
İpuçları: (1) el = cicek · buyutec@bisiklet · masa:toz; (2) sapka = mavi ya da yesil · tanik@kosk · masa:—; (3) cizme = kirmizi · foto@dondurmaci · masa:fark2  
Giden sayıları: 3 / 2 / 1 → kalan **Tilki** (`e`)  
Son: Tilki gitara yeni tel takmış. Tın tın!

**35 · Sandalın küreği** (`kurek`) — sahne `plaj` · mağdur: Balıkçı Kedi · 7 şüpheli, 4 ipucu  
Yeni/özel: Dört ipucu; "elleri boşmuş" (elinde bir şey YOK)  
İpuçları: (1) boy = buyuk · iz@kum · masa:iz; (2) el ≠ var · tanik@denizfeneri · masa:net; (3) atki = yesil · bilbo@sandal · masa:yol5; (4) gozluk = var · buyutec@kale · masa:toz:kum  
Giden sayıları: 3 / 1 / 1 / 1 → kalan **Ayı** (`c`)  
Son: Ayı küreği boyamış. Masmavi olmuş!

**36 · Limonata sürahisi** (`limonata`) — sahne `ada` · mağdur: Kuzu · 8 şüpheli, 3 ipucu  
Yeni/özel: İlk kez 8 şüpheli; yeni tür İNEK ve sesi  
İpuçları: (1) tur = inek · ses@kosk · masa:ses; (2) el = dondurma · buyutec@dondurmaci · masa:resim; (3) sapka = sari · tanik@begonvil · masa:—  
Giden sayıları: 5 / 1 / 1 → kalan **İnek** (`g`)  
Son: İnek limonataya buz koymuş. Buz gibi!

**37 · Yüzme simidi** (`yuzmesimidi`) — sahne `plaj` · mağdur: Fare · 7 şüpheli, 4 ipucu  
Yeni/özel: Aynı renk (atkı ile çizme) + dört ipucu  
İpuçları: (1) atki = cizme (aynı renk) · tanik@semsiye · masa:—; (2) gozluk = var · foto@sandal · masa:fark2; (3) boy = kucuk · iz@kum · masa:iz; (4) atki = sari · buyutec@kale · masa:ip  
Giden sayıları: 3 / 1 / 1 / 1 → kalan **Ördek** (`f`)  
Son: Ördek simidi şişirmiş. Haydi denize!

**38 · Çiçek tacı** (`cicektaci`) — sahne `ada`, hava `yagmur` · mağdur: Tavşan · 8 şüpheli, 4 ipucu  
Yeni/özel: YANILTAN İPUCU 2: çamuru silince gerçek renk çıkar (düzeltmeyi Feza yapar)  
İpuçları: (1) atki = kirmizi [yanıltan] · tanik@kosk · masa:—; (2) boy = kucuk · iz@toprak · masa:iz; (3) atki = sari [DÜZELTİR 1] · buyutec@bisiklet · masa:toz:camur; (4) el = cicek · tanik@begonvil · masa:—  
Giden sayıları: 5 / 1 / 3 / 1 → kalan **Kuzu** (`a`)  
Son: Kuzu taca taze çiçekler eklemiş. Mis gibi!

**39 · Hazine haritası** (`harita`) — sahne `ada` · mağdur: Kâşif Martı · 7 şüpheli, 4 ipucu  
Yeni/özel: Dört ipucu, hepsi karışık; sonu 40. vakaya bağlanır  
İpuçları: (1) boy = kucuk · iz@toprak · masa:iz; (2) atki ≠ kirmizi · tanik@kosk · masa:—; (3) sapka=yesil VE el=balon · foto@bisiklet · masa:yapboz6; (4) cizme = mavi · bilbo@dondurmaci · masa:yol5  
Giden sayıları: 2 / 1 / 2 / 1 → kalan **Kaplumbağa** (`b`)  
Son: Kaplumbağa ıslak haritayı kurutmuş. Bak! Hazine plajdaymış.

**40 · Ada hazinesi** (`hazine`) — sahne `plaj` · mağdur: Kâşif Martı · 7 şüpheli, 3 ipucu + 2. bölüm (`ada`, 6 şüpheli, 2 ipucu)  
Yeni/özel: KUTLAMA + İKİ BÖLÜM: plajda bulan, adada taşıyan  
İpuçları: (1) el = balon · buyutec@kale · masa:toz:kum; (2) cizme = var · iz@kum · masa:iz; (3) cizme = kirmizi · foto@sandal · masa:fark3  
Giden sayıları: 3 / 2 / 1 → kalan **Kurbağa** (`g`)  
2. bölüm ipuçları: (4) tur = inek · ses@kosk · masa:ses; (5) atki = yesil · bilbo@begonvil · masa:yol5 · giden 4 / 1 → **İnek** (`f`)  
Son: İnek sandığı gölgeye taşımış. İçi dondurma dolu! Herkese dondurma!

### Mahalle 5 — Lunapark

**41 · Pamuk şeker** (`pamukseker`) — sahne `cadir` · mağdur: Tavşan · 6 şüpheli, 3 ipucu  
Yeni/özel: Yeni mahalle; yeni masa oyunu GÖLGE (Karagöz perdesi: bu gölge kimin?)  
İpuçları: (1) el = balon · golge@perde · masa:golge; (2) atki = mavi · buyutec@minder · masa:ip; (3) gozluk = var · tanik@fenerler · masa:—  
Giden sayıları: 3 / 1 / 1 → kalan **Sincap** (`d`)  
Son: Sincap pamuk şekeri çubuğa sarmış. Buyurun!

**42 · Balon demeti** (`balonlar`) — sahne `lunapark`, hava `aksam` · mağdur: Kuzu · 7 şüpheli, 3 ipucu  
Yeni/özel: Yeni sahne LUNAPARK; akşam, fenerle arama  
İpuçları: (1) cizme = yesil · buyutec@atlikarinca · ara:fener · masa:resim; (2) sapka = kirmizi ya da sari · tanik@donmedolap · masa:net; (3) boy = kucuk · iz@camur · masa:iz  
Giden sayıları: 3 / 2 / 1 → kalan **Fare** (`c`)  
Son: Fare balonları sıkıca bağlamış. Uçup gitmesinler!

**43 · Bilet rulosu** (`biletler`) — sahne `lunapark` · mağdur: Gişeci Kurbağa · 7 şüpheli, 4 ipucu  
Yeni/özel: Sandıkta EZBER: sıra gösterilir, sonra gizlenir  
İpuçları: (1) gozluk = var · buyutec@pamukseker · masa:sandik4*; (2) sapka = atki (aynı renk) · tanik@donmedolap · masa:—; (3) atki = sari · buyutec@balonlar · masa:ip; (4) boy = buyuk · iz@camur · masa:iz  
Giden sayıları: 2 / 2 / 1 / 1 → kalan **Ayı** (`a`)  
Son: Ayı biletleri sıraya dizmiş. Gişe açılıyor!

**44 · Atlıkarıncanın tahta atı** (`tahtaat`) — sahne `lunapark` · mağdur: İnek · 8 şüpheli, 3 ipucu  
Yeni/özel: Gölgeden TÜR tanıma (uzun kulaklar); 8 şüpheli; 3 farklı fark  
İpuçları: (1) tur = tavsan · golge@atlikarinca · masa:golge; (2) cizme ≠ var · tanik@donmedolap · masa:—; (3) sapka = kirmizi · foto@pamukseker · masa:fark3  
Giden sayıları: 5 / 1 / 1 → kalan **Tavşan** (`g`)  
Son: Tavşan atın yelesini taramış. Dıgıdık dıgıdık!

**45 · Ödül ayıcığı** (`oyuncakayi`) — sahne `cadir`, hava `gece` · mağdur: Kurbağa · 7 şüpheli, 4 ipucu  
Yeni/özel: YANILTAN İPUCU 3: loş ışık yanıltır, fener gerçeği gösterir  
İpuçları: (1) sapka = mavi [yanıltan] · tanik@minder · masa:—; (2) sapka = yesil [DÜZELTİR 1] · buyutec@sandik · ara:fener · masa:toz; (3) boy = kucuk · iz@talas · masa:iz; (4) el = dondurma · tanik@fenerler · masa:—  
Giden sayıları: 5 / 4 / 1 / 1 → kalan **Kirpi** (`d`)  
Son: Kirpi ayıcığın kulağını dikmiş. Yepyeni!

**46 · Karagöz kuklası** (`kukla`) — sahne `cadir` · mağdur: Perdeci Tilki · 7 şüpheli, 3 ipucu  
Yeni/özel: Gölge + iki özellikli fotoğraf + 5 adımlı Bilbo yolu  
İpuçları: (1) sapka = var · golge@perde · masa:golge; (2) atki=kirmizi VE gozluk=var · foto@minder · masa:yapboz6; (3) cizme = sari · bilbo@sandik · masa:yol5  
Giden sayıları: 2 / 3 / 1 → kalan **Baykuş** (`b`)  
Son: Baykuş kuklaya yeni çubuk takmış. Perde açılıyor!

**47 · Sihir değneği** (`sihirdegnegi`) — sahne `cadir`, hava `gece` · mağdur: Sihirbaz Tavşan · 8 şüpheli, 4 ipucu  
Yeni/özel: 8 şüpheli + 4 ipucu; elindeki için YA DA  
İpuçları: (1) el = balon ya da cicek · tanik@fenerler · ara:fener · masa:—; (2) atki = yesil · buyutec@sandik · masa:sandik4*; (3) gozluk ≠ var · tanik@perde · masa:net; (4) boy = buyuk · iz@talas · masa:iz  
Giden sayıları: 3 / 2 / 1 / 1 → kalan **Tilki** (`f`)  
Son: Tilki değneğin yıldızını yapıştırmış. Abrakadabra!

**48 · Trompet** (`trompet`) — sahne `lunapark` · mağdur: Bando Şefi Ayı · 8 şüpheli, 3 ipucu  
Yeni/özel: Kuşlar arasında ses ayırma (martı, ördek, baykuş); 8 şüpheli  
İpuçları: (1) tur = marti · ses@donmedolap · masa:ses; (2) sapka ≠ mavi · tanik@balonlar · masa:—; (3) el = cicek · foto@pamukseker · masa:fark3  
Giden sayıları: 5 / 1 / 1 → kalan **Martı** (`c`)  
Son: Martı trompeti parlatmış. Haydi, bando çalsın!

**49 · Altın kupa** (`kupa`) — sahne `lunapark`, hava `aksam` · mağdur: Ördek · 8 şüpheli, 4 ipucu  
Yeni/özel: En zor düz vaka: aynı renk + ikisi birden + boy + renk  
İpuçları: (1) sapka = cizme (aynı renk) · tanik@donmedolap · masa:—; (2) gozluk=var VE el=balon · foto@balonlar · masa:yapboz6; (3) boy = kucuk · iz@camur · masa:iz; (4) cizme = mavi · bilbo@atlikarinca · masa:yol5  
Giden sayıları: 3 / 2 / 1 / 1 → kalan **Kaplumbağa** (`h`)  
Son: Kaplumbağa kupayı cilalamış. Yarışma başlasın!

**50 · Feza'nın dedektif rozeti** (`rozet`) — sahne `lunapark`, hava `gece` · mağdur: Tavşan (haberci) · 8 şüpheli, 3 ipucu + 2. bölüm (`cadir`, 7 şüpheli, 3 ipucu)  
Yeni/özel: BÜYÜK FİNAL, iki bölüm: Simit Sokağı dostları + çadırdaki usta; rozet Feza’ya gelir  
İpuçları: (1) sapka = kirmizi · bilbo@balonlar · masa:yol5; (2) tur = kedi · ses@donmedolap · masa:ses; (3) gozluk ≠ var · tanik@atlikarinca · masa:net  
Giden sayıları: 4 / 2 / 1 → kalan **Kedi** (`e`)  
2. bölüm ipuçları: (4) tur = ayi · golge@perde · masa:golge; (5) atki = cizme (aynı renk) · tanik@fenerler · ara:fener · masa:—; (6) el = balon · buyutec@sandik · masa:sandik4* · giden 4 / 1 / 1 → **Ayı** (`b`)  
Son: Fırıncı Ayı rozete altın bir yıldız eklemiş. Artık Baş Dedektifsin Feza!

---

## 11. Vaka verisi 11–50 (kesin; dosyalara AYNEN aktarılır)

Bu bloklar bir üreticiyle kurulmuş ve §6 kurallarıyla doğrulanmıştır (40 vaka + 3 ikinci bölüm: sorun yok). Dalga 2 paketleri bunları
değiştirmeden dosyaya koyar; bir vakada sorun bulurlarsa şüpheliyi/ipucunu **en az değişiklikle** düzeltir, `VAKALAR.kontrol()` ile
doğrular ve raporlarında ne değiştiğini yazar. Dosya kalıbı:

```js
/* src/vakalarN.js — <mahalle adı> */
(function (g) {
  'use strict';
  var V = g.VAKALAR; if (!V || !V.ekle) return;
  var s = V.s;
  V.ekle([
    /* …aşağıdaki 10 vaka… */
  ]);
})(typeof window !== 'undefined' ? window : globalThis);
```

### `src/vakalar2.js` — Vapur İskelesi (11–20)

```js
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
        { ozellik: 'sapka', deger: 'yesil', bulus: 'foto', nokta: 'filika', mini: { tur: 'yapboz', parca: 6 }, ses: ['v17_i3'], ele: 'ele_sapka_yesil' }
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
```

### `src/vakalar3.js` — Kapalı Çarşı (21–30)

```js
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
      supheliler: [s('a', 'sincap', 'kucuk', null, false, 'sari', 'yesil'), s('b', 'kedi', 'buyuk', null, false, 'sari', 'yesil'), s('c', 'fare', 'kucuk', null, false, 'sari', 'mavi'), s('d', 'tilki', 'buyuk', null, true, 'mavi', 'kirmizi'), s('e', 'tavsan', 'kucuk'), s('f', 'sincap', 'kucuk', null, true, 'sari', 'yesil'), s('g', 'kurbaga', 'kucuk', null, false, 'mavi', 'yesil')],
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
```

### `src/vakalar4.js` — Ada (31–40)

```js
    { no: 31, alan: 4, id: 'bisiklet', esya: 'bisiklet', sahne: 'ada', hava: null, magdur: s('m', 'kuzu', 'kucuk', null, false, 'kirmizi'),
      olay: 'v31_olay', son: 'v31_son', suclu: 'b',
      supheliler: [s('a', 'tilki', 'buyuk', null, true, null, null, 'dondurma'), s('b', 'inek', 'buyuk', null, false, null, null, 'dondurma'), s('c', 'tavsan', 'buyuk', null, true, null, null, 'cicek'), s('d', 'ayi', 'buyuk'), s('e', 'sincap', 'kucuk', null, true, null, null, 'balon'), s('f', 'kedi', 'kucuk', null, false, null, null, 'dondurma')],
      ipuclari: [
        { ozellik: 'el', deger: 'dondurma', bulus: 'buyutec', nokta: 'dondurmaci', mini: 'resim', anlat: true, ses: ['v31_i1'], ele: 'ele_el_dondurma' },
        { ozellik: 'gozluk', deger: 'var', degil: true, bulus: 'tanik', nokta: 'kosk', mini: null, ses: ['v31_i2'], ele: 'ele_gozluk_yok' },
        { ozellik: 'boy', deger: 'buyuk', bulus: 'iz', nokta: 'toprak', mini: 'iz', ses: ['v31_i3'], ele: 'ele_boy_buyuk' }
      ] },
    { no: 32, alan: 4, id: 'kova', esya: 'kova', sahne: 'plaj', hava: null, magdur: s('m', 'kaplumbaga', 'kucuk'),
      olay: 'v32_olay', son: 'v32_son', suclu: 'a',
      supheliler: [s('a', 'kedi', 'kucuk', 'kirmizi', false, null, null, 'cicek'), s('b', 'tavsan', 'kucuk', null, false, null, null, 'cicek'), s('c', 'fare', 'kucuk', 'sari', false, null, 'sari'), s('d', 'kuzu', 'kucuk', 'kirmizi', false, null, null, 'dondurma'), s('e', 'kurbaga', 'kucuk', 'kirmizi', false, null, 'sari', 'balon'), s('f', 'ordek', 'kucuk', 'kirmizi', false, null, 'mavi', 'cicek')],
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
      supheliler: [s('a', 'kaplumbaga', 'buyuk', null, true, 'kirmizi'), s('b', 'ordek', 'kucuk', null, false, 'mavi', null, 'cicek'), s('c', 'ayi', 'buyuk', null, true, 'yesil'), s('d', 'tilki', 'buyuk', null, false, 'yesil'), s('e', 'inek', 'buyuk', null, true, 'yesil', null, 'dondurma'), s('f', 'kuzu', 'kucuk', null, true, 'yesil'), s('g', 'fare', 'kucuk')],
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
      supheliler: [s('a', 'kurbaga', 'kucuk', null, true, 'yesil', 'mavi'), s('b', 'sincap', 'kucuk', null, true, 'kirmizi', 'kirmizi'), s('c', 'kedi', 'buyuk', null, false, 'mavi', 'yesil'), s('d', 'marti', 'kucuk', null, true, 'sari'), s('e', 'tavsan', 'buyuk', null, true, 'sari', 'sari'), s('f', 'ordek', 'kucuk', null, true, 'sari', 'sari'), s('g', 'kuzu', 'kucuk', null, false, 'sari', 'sari')],
      ipuclari: [
        { ozellik: 'ayni', deger: ['atki', 'cizme'], bulus: 'tanik', nokta: 'semsiye', mini: null, ses: ['v37_i1'], ele: 'ele_ayni_atki_cizme' },
        { ozellik: 'gozluk', deger: 'var', bulus: 'foto', nokta: 'sandal', mini: { tur: 'fark', adet: 2 }, ses: ['v37_i2'], ele: 'ele_gozluk_var' },
        { ozellik: 'boy', deger: 'kucuk', bulus: 'iz', nokta: 'kum', mini: 'iz', ses: ['v37_i3'], ele: 'ele_boy_kucuk' },
        { ozellik: 'atki', deger: 'sari', bulus: 'buyutec', nokta: 'kale', mini: 'ip', ses: ['v37_i4'], ele: 'ele_atki_sari' }
      ] },
    { no: 38, alan: 4, id: 'cicektaci', esya: 'cicektaci', sahne: 'ada', hava: 'yagmur', magdur: s('m', 'tavsan', 'kucuk', null, false, 'mavi'),
      olay: 'v38_olay', son: 'v38_son', suclu: 'a',
      supheliler: [s('a', 'kuzu', 'kucuk', null, false, 'sari', null, 'cicek'), s('b', 'inek', 'buyuk', null, false, 'kirmizi', null, 'cicek'), s('c', 'kedi', 'kucuk', null, false, 'kirmizi'), s('d', 'kuzu', 'buyuk'), s('e', 'kirpi', 'kucuk', null, false, 'sari', null, 'balon'), s('f', 'tilki', 'buyuk', null, false, 'sari', null, 'cicek'), s('g', 'sincap', 'kucuk', null, false, 'mavi', null, 'cicek'), s('h', 'ordek', 'kucuk', null, false, 'kirmizi', null, 'dondurma')],
      ipuclari: [
        { ozellik: 'atki', deger: 'kirmizi', emin: false, bulus: 'tanik', nokta: 'kosk', mini: null, ses: ['v38_i1'], ele: 'ele_atki_kirmizi' },
        { ozellik: 'boy', deger: 'kucuk', bulus: 'iz', nokta: 'toprak', mini: 'iz', ses: ['v38_i2'], ele: 'ele_boy_kucuk' },
        { ozellik: 'atki', deger: 'sari', duzelt: 0, bulus: 'buyutec', nokta: 'bisiklet', mini: { tur: 'toz', kat: 'camur' }, ses: ['v38_i3', 'duzelt_don'], ele: 'ele_atki_sari' },
        { ozellik: 'el', deger: 'cicek', bulus: 'tanik', nokta: 'begonvil', mini: null, ses: ['v38_i4'], ele: 'ele_el_cicek' }
      ] },
    { no: 39, alan: 4, id: 'harita', esya: 'harita', sahne: 'ada', hava: null, magdur: s('m', 'marti', 'buyuk', 'kirmizi'),
      olay: 'v39_olay', son: 'v39_son', suclu: 'b',
      supheliler: [s('a', 'fare', 'kucuk', 'mavi', false, null, 'mavi', 'balon'), s('b', 'kaplumbaga', 'kucuk', 'yesil', false, 'mavi', 'mavi', 'balon'), s('c', 'tilki', 'buyuk', 'sari', false, 'yesil', 'sari', 'dondurma'), s('d', 'kuzu', 'kucuk', 'yesil', false, 'sari', 'mavi'), s('e', 'inek', 'buyuk', 'yesil', false, null, 'mavi', 'balon'), s('f', 'kedi', 'kucuk', 'yesil', false, null, null, 'balon'), s('g', 'tavsan', 'kucuk', 'yesil', false, 'kirmizi', 'mavi', 'balon')],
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
```

### `src/vakalar5.js` — Lunapark (41–50)

```js
    { no: 41, alan: 5, id: 'pamukseker', esya: 'pamukseker', sahne: 'cadir', hava: null, magdur: s('m', 'tavsan', 'kucuk', 'kirmizi'),
      olay: 'v41_olay', son: 'v41_son', suclu: 'd',
      supheliler: [s('a', 'kedi', 'kucuk', null, false, 'mavi', null, 'balon'), s('b', 'baykus', 'kucuk'), s('c', 'kirpi', 'kucuk', null, false, null, null, 'dondurma'), s('d', 'sincap', 'kucuk', null, true, 'mavi', null, 'balon'), s('e', 'fare', 'kucuk', null, true, 'mavi', null, 'cicek'), s('f', 'kuzu', 'kucuk', null, true, 'yesil', null, 'balon')],
      ipuclari: [
        { ozellik: 'el', deger: 'balon', bulus: 'golge', nokta: 'perde', mini: 'golge', anlat: true, ses: ['v41_i1'], ele: 'ele_el_balon' },
        { ozellik: 'atki', deger: 'mavi', bulus: 'buyutec', nokta: 'minder', mini: 'ip', ses: ['v41_i2'], ele: 'ele_atki_mavi' },
        { ozellik: 'gozluk', deger: 'var', bulus: 'tanik', nokta: 'fenerler', mini: null, ses: ['v41_i3'], ele: 'ele_gozluk_var' }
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
        { ozellik: 'el', deger: 'dondurma', bulus: 'tanik', nokta: 'fenerler', mini: null, ses: ['v45_i4'], ele: 'ele_el_dondurma' }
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
```

---

## 12. Anlatıcı cümleleri

Kurallar: kısa, sıcak, yalnız gereken bilgi; her cümle ≤ 12 kelime (mahalle açılış/bitiş cümleleri hariç); "Aa/Oo" gibi ünlem yok;
kısaltmaya benzeyen sözcük yok; aynı vakada aynı bilgi iki kez söylenmez. Yeni cümleler **`metinler.json`'a doğrudan yazılmaz**;
aşağıdaki dosyalara konur, bütünleme adımı (§16) birleştirip kaydeder. Test sırasında kayıt gerekmez (`?sessiz`).

### 12.1 `metin/ortak.json` — ortak yeni cümleler (W1-VERI yazar)

```json
{
  "alan2_giris": "Yeni mahalle açıldı: Vapur İskelesi! Yeni dostlar seni bekliyor.",
  "alan3_giris": "Yeni mahalle açıldı: Kapalı Çarşı! Burası biraz loş, fenerin yanında olsun.",
  "alan4_giris": "Yeni mahalle açıldı: Ada! Deniz, kum ve dondurma var.",
  "alan5_giris": "Son mahalle açıldı: Lunapark! En büyük vakalar burada.",
  "alan2_bitti": "İskeledeki bütün vakaları çözdün! Kaptan sana bir rozet verdi.",
  "alan3_bitti": "Çarşıdaki bütün vakaları çözdün! Bir rozet daha kazandın.",
  "alan4_bitti": "Adadaki bütün vakaları çözdün! Rozetlerin çoğalıyor.",
  "final_bitti": "Elli vakanın hepsini çözdün! Artık Baş Dedektifsin Feza. Seninle gurur duyuyoruz!",
  "pano_mahalle": "Başka bir mahalleye gitmek için resmine dokun.",
  "mahalle_kilitli": "O mahalle daha kapalı. Önce buradaki vakaları çözelim.",
  "mini_yapboz": "Parçaları yerine koy!",
  "mini_net": "Dürbünü netleştir!",
  "mini_fark": "Farkı bul!",
  "mini_fark_cok": "Farkları bul!",
  "mini_sandik": "Renklere sırayla bas!",
  "mini_sandik_ezber": "Sıraya iyi bak. Sonra aynısını bas!",
  "mini_golge": "Bu gölge kimin?",
  "sil_bugu": "Buğuyu sil!",
  "sil_kum": "Kumu süpür!",
  "sil_camur": "Çamuru sil!",
  "fener_ara": "Feneri gezdir. Parlayan şeyi bul!",
  "fener_tut": "Çok yaklaştın! Işığı orada tut.",
  "duzelt_don": "Herkes geri gelsin!",
  "defter_ogren": "Unutursan deftere dokun. İpuçlarını büyütür.",
  "ovgu_5": "İşte bu!",
  "ovgu_6": "Çok iyi düşündün!",
  "ovgu_7": "Gözünden hiçbir şey kaçmıyor!",
  "ovgu_8": "Tam bir dedektif gibi!"
}
```

### 12.2 `metin/ortak.json` — yeni eleme cümleleri (aynı dosyaya eklenir)

Eleme cümlesi yalnız ampulün 2. basamağında ya da `anlat:true` ipucunda duyulur.

```json
{
  "ele_cizme_var": "Kimin çizmesi yok? Onlara dokun, evlerine gitsinler.",
  "ele_tur_marti": "Kim martı değil? Onlara dokun, evlerine gitsinler.",
  "ele_cizme_kirmizi": "Kimin kırmızı çizmesi yok? Onlara dokun, evlerine gitsinler.",
  "ele_atki_yesil": "Kimin yeşil atkısı yok? Onlara dokun, evlerine gitsinler.",
  "ele_tur_kus": "Kim kuş değil? Onlara dokun, evlerine gitsinler.",
  "ele_cizme_mavi": "Kimin mavi çizmesi yok? Onlara dokun, evlerine gitsinler.",
  "ele_sapka_kirmizi_sari": "Kimin şapkası ne kırmızı ne sarı? Onlara dokun, evlerine gitsinler.",
  "ele_cizme_yok": "Kimin çizmesi var? Onlara dokun, evlerine gitsinler.",
  "ele_tur_kurbaga": "Kim kurbağa değil? Onlara dokun, evlerine gitsinler.",
  "ele_sapka_kirmizi_degil": "Kimin şapkası kırmızı? Onlara dokun, evlerine gitsinler.",
  "ele_atki_mavi_yesil": "Kimin atkısı ne mavi ne yeşil? Onlara dokun, evlerine gitsinler.",
  "ele_cizme_sari": "Kimin sarı çizmesi yok? Onlara dokun, evlerine gitsinler.",
  "ele_ve_sapka_mavi_gozluk_var": "Hem mavi şapkası hem gözlüğü olan kalsın. Ötekilere dokun, evlerine gitsinler.",
  "ele_tur_baykus": "Kim baykuş değil? Onlara dokun, evlerine gitsinler.",
  "ele_ayni_sapka_atki": "Kimin şapkası ile atkısı aynı renk değil? Onlara dokun, evlerine gitsinler.",
  "ele_sapka_sari_degil": "Kimin şapkası sarı? Onlara dokun, evlerine gitsinler.",
  "ele_sapka_sari": "Kimin sarı şapkası yok? Onlara dokun, evlerine gitsinler.",
  "ele_ve_atki_mavi_cizme_var": "Hem mavi atkısı hem çizmesi olan kalsın. Ötekilere dokun, evlerine gitsinler.",
  "ele_cizme_yesil": "Kimin yeşil çizmesi yok? Onlara dokun, evlerine gitsinler.",
  "ele_atki_kirmizi_sari": "Kimin atkısı ne kırmızı ne sarı? Onlara dokun, evlerine gitsinler.",
  "ele_el_dondurma": "Kimin elinde dondurma yok? Onlara dokun, evlerine gitsinler.",
  "ele_el_cicek": "Kimin elinde çiçek yok? Onlara dokun, evlerine gitsinler.",
  "ele_tur_kuzu": "Kim kuzu değil? Onlara dokun, evlerine gitsinler.",
  "ele_sapka_mavi_yesil": "Kimin şapkası ne mavi ne yeşil? Onlara dokun, evlerine gitsinler.",
  "ele_el_yok": "Kimin elinde bir şey var? Onlara dokun, evlerine gitsinler.",
  "ele_tur_inek": "Kim inek değil? Onlara dokun, evlerine gitsinler.",
  "ele_ayni_atki_cizme": "Kimin atkısı ile çizmesi aynı renk değil? Onlara dokun, evlerine gitsinler.",
  "ele_atki_kirmizi_degil": "Kimin atkısı kırmızı? Onlara dokun, evlerine gitsinler.",
  "ele_ve_sapka_yesil_el_balon": "Hem yeşil şapkası hem balonu olan kalsın. Ötekilere dokun, evlerine gitsinler.",
  "ele_el_balon": "Kimin elinde balon yok? Onlara dokun, evlerine gitsinler.",
  "ele_tur_tavsan": "Kim tavşan değil? Onlara dokun, evlerine gitsinler.",
  "ele_sapka_var": "Kimin şapkası yok? Onlara dokun, evlerine gitsinler.",
  "ele_ve_atki_kirmizi_gozluk_var": "Hem kırmızı atkısı hem gözlüğü olan kalsın. Ötekilere dokun, evlerine gitsinler.",
  "ele_el_balon_cicek": "Kimin elinde ne balon ne çiçek var? Onlara dokun, evlerine gitsinler.",
  "ele_sapka_mavi_degil": "Kimin şapkası mavi? Onlara dokun, evlerine gitsinler.",
  "ele_ayni_sapka_cizme": "Kimin şapkası ile çizmesi aynı renk değil? Onlara dokun, evlerine gitsinler.",
  "ele_ve_gozluk_var_el_balon": "Hem gözlüğü hem balonu olan kalsın. Ötekilere dokun, evlerine gitsinler.",
  "ele_tur_ayi": "Kim ayı değil? Onlara dokun, evlerine gitsinler."
}
```

### 12.3 `metin/alan2.json` — Vapur İskelesi (11–20)

```json
{
  "v11_olay": "Kaptan Martı'nın düdüğü kayıp! Vapur kalkamıyor.",
  "v11_son": "Kaplumbağa düdüğü parlatmış. Düt düt! Vapur kalkıyor.",
  "v11_i1": "Çizme izi! Düdüğü alan çizme giyiyormuş.",
  "v11_i2": "Mavi bir kurdele! Şapkası maviymiş.",
  "v12_olay": "İskelenin can simidi yerinde yok!",
  "v12_son": "Tavşan can simidini boyamış. Yepyeni olmuş!",
  "v12_i1": "Fotoğrafta sarı bir atkı var!",
  "v12_i2": "Kuş görmüş! Gözlüğü yokmuş.",
  "v13_olay": "Balıkçı Kedi'nin oltası kayıp!",
  "v13_son": "Martı oltanın düğümünü çözmüş. Rast gele!",
  "v13_i1": "Oltayı alanın sesini dinle!",
  "v13_i2": "Kırmızı bir bağcık! Çizmesi kırmızıymış.",
  "v14_olay": "Çaycı Kirpi'nin tepsisi kayıp! Çaylar soğuyacak.",
  "v14_son": "Ayı herkese çay dağıtmış. Afiyet olsun!",
  "v14_i1": "Islak, kocaman izler! Alan büyük biri.",
  "v14_i2": "Kuş diyor ki, şapkası yokmuş.",
  "v14_i3": "Bilbo yeşil yün buldu! Atkısı yeşilmiş.",
  "v15_olay": "Yağmur yağıyor! Fare'nin yelkenlisi nerede?",
  "v15_son": "Ördek yelkenliyi yağmurdan saklamış. Kupkuru!",
  "v15_i1": "Bir tüy! Yelkenliyi alan bir kuşmuş.",
  "v15_i2": "Kuş görmüş! Gözlük takıyormuş.",
  "v15_i3": "Mavi bir bağcık! Çizmesi maviymiş.",
  "v16_olay": "Vapurun küçük çapası kayıp!",
  "v16_son": "Fare çapayı pırıl pırıl silmiş.",
  "v16_i1": "Kuş uzaktan görmüş. Şapka ya kırmızı ya sarıymış.",
  "v16_i2": "Mavi iplik! Atkısı maviymiş.",
  "v16_i3": "Minicik izler! Çapayı alan küçük biri.",
  "v17_olay": "Tilki'nin dürbünü kayıp! Yunusları kaçıracak.",
  "v17_son": "Kurbağa dürbünle yunusları bulmuş. Bak, atlıyorlar!",
  "v17_i1": "Kuş görmüş! Çizmesi yokmuş.",
  "v17_i2": "Dürbünü alanın sesini dinle!",
  "v17_i3": "Fotoğrafta yeşil bir şapka var!",
  "v18_olay": "Kaplumbağa'nın pusulası kayıp! Yolunu bulamıyor.",
  "v18_son": "Kirpi pusulayı yerde bulmuş, sahibini arıyormuş.",
  "v18_i1": "Kuş diyor ki, şapkası kırmızı değilmiş.",
  "v18_i2": "Bilbo sarı yün buldu! Atkısı sarıymış.",
  "v18_i3": "Bir gözlük camı! Gözlük takıyormuş.",
  "v19_olay": "Akşam oldu! Vapurun feneri nerede?",
  "v19_son": "Kedi fenerin camını silmiş. Işıl ışıl!",
  "v19_i1": "Kuş uzaktan görmüş. Atkı ya mavi ya yeşilmiş.",
  "v19_i2": "Çizme izi! Çizme giyiyormuş.",
  "v19_i3": "Sarı bir bağcık! Çizmesi sarıymış.",
  "v20_olay": "Vapur şenliği başlıyor! Ama bayrak yok.",
  "v20_son": "Martı bayrağı direğin tepesine asmış. Şenlik başlasın!",
  "v20_i1": "Bilbo kırmızı yün buldu! Atkısı kırmızıymış.",
  "v20_i2": "Bayrağı alanın sesini dinle!",
  "v20_i3": "Kuş görmüş! Gözlüğü yokmuş."
}
```

### 12.4 `metin/alan3.json` — Kapalı Çarşı (21–30)

```json
{
  "v21_olay": "Lambacı Baykuş'un mozaik lambası kayıp!",
  "v21_son": "Sincap lambanın ampulünü değiştirmiş. Bak, yanıyor!",
  "v21_i1": "Mavi iplik! Atkısı maviymiş.",
  "v21_i2": "Kuş görmüş! Gözlük takıyormuş.",
  "v22_olay": "Halıcı Ayı'nın küçük kilimi kayıp!",
  "v22_son": "Fare kilimin püsküllerini örmüş.",
  "v22_i1": "Sandıktan yeşil kurdele çıktı! Şapkası yeşilmiş.",
  "v22_i2": "Baharatın üstünde minik izler! Küçük biri.",
  "v22_i3": "Kuş diyor ki, çizmesi yokmuş.",
  "v23_olay": "Kahveci Tilki'nin cezvesi kayıp!",
  "v23_son": "Kedi cezveyi parlatmış. Kahveler hazır!",
  "v23_i1": "Fotoğrafta mavi şapka ve gözlük var. İkisi de onda!",
  "v23_i2": "Bilbo kırmızı yün buldu! Atkısı kırmızıymış.",
  "v23_i3": "Minik izler! Cezveyi alan küçük biri.",
  "v24_olay": "Lokumcu Sincap'ın lokum kutusu kayıp!",
  "v24_son": "Baykuş lokumları misafirlere ikram etmiş. Buyurun!",
  "v24_i1": "Sarı iplik! Atkısı sarıymış.",
  "v24_i2": "Lokumu alanın sesini dinle!",
  "v24_i3": "Kuş görmüş! Gözlüğü yokmuş.",
  "v25_olay": "Baharatçı Kirpi'nin terazisi kayıp!",
  "v25_son": "Tilki terazinin kefesini onarmış.",
  "v25_i1": "Kuş diyor ki, şapkası ile atkısı aynı renkmiş!",
  "v25_i2": "Sandıkta bir gözlük camı! Gözlük takıyormuş.",
  "v25_i3": "Kocaman izler! Teraziyi alan büyük biri.",
  "v26_olay": "Kedi'nin el aynası kayıp!",
  "v26_son": "Tavşan aynayla gökkuşağı yapmış. Bak!",
  "v26_i1": "Yeşil iplik! Atkısı yeşilmiş.",
  "v26_i2": "Kuş diyor ki, şapkası sarı değilmiş.",
  "v26_i3": "Bilbo mavi bir bağcık buldu! Çizmesi maviymiş.",
  "v27_olay": "Kurbağa'nın tefi kayıp! Müzik başlayamıyor.",
  "v27_son": "Kirpi tefin zillerini takmış. Şıngır şıngır!",
  "v27_i1": "Uykulu kuş kırmızı bir şapka görmüş. Galiba!",
  "v27_i2": "Sarı bir kurdele! Kuş yanılmış, şapka sarıymış.",
  "v27_i3": "Minik izler! Tefi alan küçük biri.",
  "v28_olay": "Tavşan'ın işlemeli terliği kayıp!",
  "v28_son": "Ördek terliğe ponpon dikmiş. Çok şık!",
  "v28_i1": "Fotoğrafta mavi atkı ve çizme var. İkisi de onda!",
  "v28_i2": "Kuş görmüş! Gözlük takıyormuş.",
  "v28_i3": "Sandıktan kırmızı kurdele çıktı! Şapkası kırmızıymış.",
  "v29_olay": "Baykuş'un çay fincanı kayıp!",
  "v29_son": "Sincap fincana ıhlamur doldurmuş. Mis gibi!",
  "v29_i1": "Minik izler! Fincanı alan küçük biri.",
  "v29_i2": "Sarı iplik! Atkısı sarıymış.",
  "v29_i3": "Bilbo yeşil bir bağcık buldu! Çizmesi yeşilmiş.",
  "v29_i4": "Kuş diyor ki, gözlüğü yokmuş.",
  "v30_olay": "Çarşının altın anahtarı kayıp! Büyük kapı açılmıyor.",
  "v30_son": "Baykuş anahtarla büyük kapıyı açmış. Çarşı şenliği başlasın!",
  "v30_i1": "Sandıktan mavi kurdele çıktı! Şapkası maviymiş.",
  "v30_i2": "Kuş uzaktan görmüş. Atkı ya kırmızı ya sarıymış.",
  "v30_i3": "Kocaman izler! Büyük biri.",
  "v30_gecis": "Ayı anahtarı bulmuş ve avluda birine vermiş. Haydi avluya!",
  "v30_i4": "Anahtarı alanın sesini dinle!",
  "v30_i5": "Bir gözlük camı! Gözlük takıyormuş."
}
```

### 12.5 `metin/alan4.json` — Ada (31–40)

```json
{
  "v31_olay": "Kuzu'nun bisikleti kayıp!",
  "v31_son": "İnek bisikletin lastiğini şişirmiş. Haydi tura!",
  "v31_i1": "Dondurma damlası! Alanın elinde dondurma varmış.",
  "v31_i2": "Kuş görmüş! Gözlüğü yokmuş.",
  "v31_i3": "Kocaman izler! Bisikleti alan büyük biri.",
  "v32_olay": "Kaplumbağa'nın kovası kayıp! Kale yapamıyor.",
  "v32_son": "Kedi kovayla kumdan kale yapmış. Kocaman!",
  "v32_i1": "Fotoğraftaki fark: kırmızı bir şapka!",
  "v32_i2": "Kumda pati izi! Çizmesi yokmuş.",
  "v32_i3": "Kuş görmüş! Elinde çiçek varmış.",
  "v33_olay": "Martı'nın en güzel deniz kabuğu kayıp!",
  "v33_son": "Kuzu kabukta denizin sesini dinliyormuş. Sen de dinle!",
  "v33_i1": "Kumun altında mavi iplik! Atkısı maviymiş.",
  "v33_i2": "Kabuğu alanın sesini dinle!",
  "v33_i3": "Kuş görmüş! Gözlük takıyormuş.",
  "v34_olay": "Kurbağa'nın gitarı kayıp! Akşam konseri var.",
  "v34_son": "Tilki gitara yeni tel takmış. Tın tın!",
  "v34_i1": "Çiçek yaprakları! Elinde çiçek varmış.",
  "v34_i2": "Kuş uzaktan görmüş. Şapka ya mavi ya yeşilmiş.",
  "v34_i3": "Fotoğraftaki fark: kırmızı bir çizme!",
  "v35_olay": "Balıkçı Kedi'nin küreği kayıp! Sandal gidemiyor.",
  "v35_son": "Ayı küreği boyamış. Masmavi olmuş!",
  "v35_i1": "Kumda kocaman izler! Büyük biri.",
  "v35_i2": "Kuş diyor ki, elleri boşmuş.",
  "v35_i3": "Bilbo yeşil yün buldu! Atkısı yeşilmiş.",
  "v35_i4": "Kumda bir gözlük camı! Gözlük takıyormuş.",
  "v36_olay": "Kuzu'nun limonata sürahisi kayıp! Herkes susamış.",
  "v36_son": "İnek limonataya buz koymuş. Buz gibi!",
  "v36_i1": "Limonatayı alanın sesini dinle!",
  "v36_i2": "Dondurma damlası! Elinde dondurma varmış.",
  "v36_i3": "Kuş görmüş! Şapkası sarıymış.",
  "v37_olay": "Fare'nin yüzme simidi kayıp!",
  "v37_son": "Ördek simidi şişirmiş. Haydi denize!",
  "v37_i1": "Kuş diyor ki, atkısı ile çizmesi aynı renkmiş!",
  "v37_i2": "Fotoğraftaki fark: bir gözlük!",
  "v37_i3": "Kumda minik izler! Küçük biri.",
  "v37_i4": "Sarı iplik! Atkısı sarıymış.",
  "v38_olay": "Tavşan'ın çiçek tacı kayıp!",
  "v38_son": "Kuzu taca taze çiçekler eklemiş. Mis gibi!",
  "v38_i1": "Kuş yağmurda kırmızı bir atkı görmüş. Galiba!",
  "v38_i2": "Çamurda minik izler! Küçük biri.",
  "v38_i3": "Çamuru silince: atkı sarıymış! Kuş yanılmış.",
  "v38_i4": "Kuş bu kez iyi görmüş! Elinde çiçek varmış.",
  "v39_olay": "Kâşif Martı'nın hazine haritası kayıp!",
  "v39_son": "Kaplumbağa ıslak haritayı kurutmuş. Bak! Hazine plajdaymış.",
  "v39_i1": "Minik izler! Haritayı alan küçük biri.",
  "v39_i2": "Kuş diyor ki, atkısı kırmızı değilmiş.",
  "v39_i3": "Fotoğrafta yeşil şapka ve balon var. İkisi de onda!",
  "v39_i4": "Bilbo mavi bir bağcık buldu! Çizmesi maviymiş.",
  "v40_olay": "Haritadaki yer kazılmış! Hazine sandığı yok.",
  "v40_son": "İnek sandığı gölgeye taşımış. İçi dondurma dolu! Herkese dondurma!",
  "v40_i1": "Bir balon ipi! Elinde balon varmış.",
  "v40_i2": "Kumda çizme izi! Çizme giyiyormuş.",
  "v40_i3": "Fotoğraftaki fark: kırmızı bir çizme!",
  "v40_gecis": "Kurbağa sandığı bulmuş ama çok ağırmış. Adada biri taşımış. Haydi adaya!",
  "v40_i4": "Sandığı taşıyanın sesini dinle!",
  "v40_i5": "Bilbo yeşil yün buldu! Atkısı yeşilmiş."
}
```

### 12.6 `metin/alan5.json` — Lunapark (41–50)

```json
{
  "v41_olay": "Tavşan'ın pamuk şekeri kayıp!",
  "v41_son": "Sincap pamuk şekeri çubuğa sarmış. Buyurun!",
  "v41_i1": "Perdede bir gölge! Elinde balon varmış.",
  "v41_i2": "Mavi iplik! Atkısı maviymiş.",
  "v41_i3": "Kuş görmüş! Gözlük takıyormuş.",
  "v42_olay": "Kuzu'nun balonları kayıp!",
  "v42_son": "Fare balonları sıkıca bağlamış. Uçup gitmesinler!",
  "v42_i1": "Yeşil bir bağcık! Çizmesi yeşilmiş.",
  "v42_i2": "Kuş uzaktan görmüş. Şapka ya kırmızı ya sarıymış.",
  "v42_i3": "Minik izler! Balonları alan küçük biri.",
  "v43_olay": "Gişeci Kurbağa'nın biletleri kayıp!",
  "v43_son": "Ayı biletleri sıraya dizmiş. Gişe açılıyor!",
  "v43_i1": "Sandıkta bir gözlük camı! Gözlük takıyormuş.",
  "v43_i2": "Kuş diyor ki, şapkası ile atkısı aynı renkmiş!",
  "v43_i3": "Sarı iplik! Atkısı sarıymış.",
  "v43_i4": "Kocaman izler! Büyük biri.",
  "v44_olay": "Atlıkarıncanın tahta atı kayıp!",
  "v44_son": "Tavşan atın yelesini taramış. Dıgıdık dıgıdık!",
  "v44_i1": "Bir gölge! Bu bir tavşan.",
  "v44_i2": "Kuş diyor ki, çizmesi yokmuş.",
  "v44_i3": "Fotoğraftaki fark: kırmızı bir şapka!",
  "v45_olay": "Kurbağa'nın ödül ayıcığı kayıp!",
  "v45_son": "Kirpi ayıcığın kulağını dikmiş. Yepyeni!",
  "v45_i1": "Kuş loş ışıkta mavi bir şapka görmüş. Galiba!",
  "v45_i2": "Fenerle bakınca: şapka yeşilmiş! Kuş yanılmış.",
  "v45_i3": "Minik izler! Küçük biri.",
  "v45_i4": "Kuş bu kez iyi görmüş! Elinde dondurma varmış.",
  "v46_olay": "Perdeci Tilki'nin Karagöz kuklası kayıp!",
  "v46_son": "Baykuş kuklaya yeni çubuk takmış. Perde açılıyor!",
  "v46_i1": "Perdede bir gölge! Şapkası varmış.",
  "v46_i2": "Fotoğrafta kırmızı atkı ve gözlük var. İkisi de onda!",
  "v46_i3": "Bilbo sarı bir bağcık buldu! Çizmesi sarıymış.",
  "v47_olay": "Sihirbaz Tavşan'ın değneği kayıp! Gösteri başlayamıyor.",
  "v47_son": "Tilki değneğin yıldızını yapıştırmış. Abrakadabra!",
  "v47_i1": "Kuş uzaktan görmüş. Elinde ya balon ya çiçek varmış.",
  "v47_i2": "Sandıktan yeşil iplik çıktı! Atkısı yeşilmiş.",
  "v47_i3": "Kuş diyor ki, gözlüğü yokmuş.",
  "v47_i4": "Kocaman izler! Büyük biri.",
  "v48_olay": "Bando Şefi Ayı'nın trompeti kayıp!",
  "v48_son": "Martı trompeti parlatmış. Haydi, bando çalsın!",
  "v48_i1": "Trompeti alanın sesini dinle!",
  "v48_i2": "Kuş diyor ki, şapkası mavi değilmiş.",
  "v48_i3": "Fotoğraftaki fark: bir çiçek!",
  "v49_olay": "Yarışmanın altın kupası kayıp!",
  "v49_son": "Kaplumbağa kupayı cilalamış. Yarışma başlasın!",
  "v49_i1": "Kuş diyor ki, şapkası ile çizmesi aynı renkmiş!",
  "v49_i2": "Fotoğrafta gözlük ve balon var. İkisi de onda!",
  "v49_i3": "Minik izler! Küçük biri.",
  "v49_i4": "Bilbo mavi bir bağcık buldu! Çizmesi maviymiş.",
  "v50_olay": "Feza'nın dedektif rozeti kayıp! Bu, en büyük vaka.",
  "v50_son": "Fırıncı Ayı rozete altın bir yıldız eklemiş. Artık Baş Dedektifsin Feza!",
  "v50_i1": "Bilbo kırmızı kurdele buldu! Şapkası kırmızıymış.",
  "v50_i2": "Rozeti alanın sesini dinle!",
  "v50_i3": "Kuş diyor ki, gözlüğü yokmuş.",
  "v50_gecis": "Kedi rozeti çadırdaki bir ustaya götürmüş. Haydi çadıra!",
  "v50_i4": "Perdede bir gölge! Bu bir ayı.",
  "v50_i5": "Kuş diyor ki, atkısı ile çizmesi aynı renkmiş!",
  "v50_i6": "Sandıkta bir balon ipi! Elinde balon varmış."
}
```


---

## 13. İş paketleri ve dosya sahipliği

Kural: bir ajan **yalnız kendi paketinin dosyalarını** değiştirir. Başka dosyada sorun görürse dokunmaz, sonuç raporuna yazar.
Aynı dalgada hiçbir dosyanın iki sahibi yoktur. Proje klasörüne deneme dosyası, ekran görüntüsü, rapor yazılmaz
(hepsi kendi `scratchpad\d50\<etiket>\` klasörüne).

**Dalga 1 — motor, mekanikler, çizimler, iPad (birbirine bağımlı değil; sözleşme bu belgedir)**

| Paket | Sahip olduğu dosyalar | İş |
|---|---|---|
| W1-CEKIRDEK | `src/cekirdek.js`, `index.html`, `manifest.webmanifest`, `tests/ipad_uyum.py` | §5 görünen alan + güvenli alan + bayraklar + bırakma olayı + script sırası (§7.1, §7.2) |
| W1-VERI | `src/vakalar.js`, `tests/vaka_kontrol.js`, `tests/deneme_vakalar.js`, `metin/ortak.json`, `tools/metin_birlestir.py` | §6 şema, yardımcılar, doğrulama, vaka 1–10 geçişi, deneme vakaları 901–912, ortak cümleler |
| W1-MOTOR | `src/oyun.js` | §7.3 ve §4.2, §4.3, §4.6, §4.7 akışları |
| W1-MASA | `src/mercek.js`, `src/izler.js` | §7.4 dağıtıcı + eklenti kapısı + §4.5 genişletmeler |
| W1-MINI-A | `src/mini_yapboz.js`, `src/mini_fark.js` | §4.4 yapboz, fark |
| W1-MINI-B | `src/mini_net.js`, `src/mini_sandik.js` | §4.4 net, sandık |
| W1-MINI-C | `src/mini_golge.js`, `src/fener.js` | §4.4 gölge, §4.3 + §7.5 fener |
| W1-KARAKTER | `src/karakter.js` | §7.7: altı tür, çizme, elindeki, vurgu, kartlar |
| W1-IPUCU | `src/ipucu.js` | §7.6 kart ve kanıt resimleri |
| W1-ARAYUZ | `src/arayuz.js` | §7.10 üst çubuk, 4 yuva, geniş kart, defteri büyüt, kart çevirme, bölüm noktaları |
| W1-PANO | `src/pano.js` | §7.11 beş mahalle |
| W1-SAHNE | `src/sahne.js` | §7.9: taşma (üç eski sahne), `SAHNE_EK`, genel hava, `izYeri` |
| W1-SAHNE-ISKELE | `src/sahne_iskele.js` | `iskele`, `vapur` (§8) |
| W1-SAHNE-CARSI | `src/sahne_carsi.js` | `carsi`, `avlu` (§8) |
| W1-SAHNE-ADA | `src/sahne_ada.js` | `ada`, `plaj` (§8) |
| W1-SAHNE-LUNAPARK | `src/sahne_lunapark.js` | `lunapark`, `cadir` (§8) |
| W1-ESYA-1 | `src/esyalar1.js` | 20 eşya (vaka 11–30) |
| W1-ESYA-2 | `src/esyalar2.js` | 20 eşya (vaka 31–50) |
| W1-SES | `src/ses.js`, `src/efekt.js` | §7.12 sesler, müzik çeşitleri, kutlama parçacıkları |

**Dalga 2 — vaka verisi, cümleler, tek tek denetim (dalga 1 bitince)**

| Paket | Sahip olduğu dosyalar | İş |
|---|---|---|
| W2-ALAN2 | `src/vakalar2.js`, `metin/alan2.json` | Vaka 11–20: §11 verisi, §12 cümleleri, her vakayı oyna ve §15 ile denetle |
| W2-ALAN3 | `src/vakalar3.js`, `metin/alan3.json` | Vaka 21–30 |
| W2-ALAN4 | `src/vakalar4.js`, `metin/alan4.json` | Vaka 31–40 |
| W2-ALAN5 | `src/vakalar5.js`, `metin/alan5.json` | Vaka 41–50 |
| W2-ALAN1 | `src/vakalar.js`, `metin/alan1.json`, `metin/ortak.json`, `tests/vaka_kontrol.js`, `SPEC.md`, `README.md` | Vaka 1–10'u yeni motorda denetle; ortak cümleleri ve doğrulamayı son hâline getir; belgeleri güncelle |
| W2-MOTOR | `src/oyun.js`, `src/mercek.js`, `src/izler.js`, `src/mini_*.js`, `src/fener.js`, `tests/mekanik_matris.py` | Mekanik × ekran matrisi; modüller arası hataları onar |
| W2-IPAD | `src/cekirdek.js`, `index.html`, `src/arayuz.js`, `src/pano.js`, `src/sahne*.js`, `tests/ipad_uyum.py` | Bütün sahne ve ekranlarda iPad'e oturma denetimi ve onarımı |
| W2-GORSEL | `src/karakter.js`, `src/ipucu.js`, `src/esyalar1.js`, `src/esyalar2.js`, `src/efekt.js` | Tür × aksesuar × boy, kartlar, eşyalar: yerinde görünüş denetimi ve onarımı |

Dalga 2'de motor dosyaları onarılırken veri paketleri deneme yapıyor olabilir: bir denemede başka modülden hata görülürse 60–90 sn
bekleyip en çok 3 kez yeniden denenir; sürerse rapora yazılır.

---

## 14. Test yöntemi (bütün paketler)

- Yalnız **görünmez** tarayıcı ve **sessiz**: Python Playwright, kurulu Chrome:
  `p.chromium.launch(channel="chrome", headless=True, args=["--mute-audio"])`. Görünür pencere açılmaz, ses çalınmaz.
- Adres: `index.html` `file://` ile, her zaman `?sessiz&sw0` + gerekenler: `&vaka=N`, `&oto`, `&hiz=3`, `&hepsiAcik`, `&alan=N`,
  `&bolum=2`, `&deneme` (901–912), `&ust=24&alt=20`.
- Durum: `OYUN.bilgi()`, `OYUN._hedefler()`, `PANO.bilgi()`, `DF.gorus`, hatalar `DF.hatalar` (boş olmalı).
- Ekran görüntüsü boyutları: 1024×768 (ana), 1180×820, 1366×1024; gerekirse 820×1180. Görüntülere **bakılır** (Read ile), yalnız
  "hata yok" yetmez.
- Veri: `node tests/vaka_kontrol.js` (yeni cümlelerin kaydı henüz yokken `--kayitsiz`).
- Başka paketlerin dosyaları o sırada yarım olabilir. Kendi dosyanı önce yalıtılmış bir deneme sayfasında sına (scratch'te küçük
  bir HTML; gereken proje dosyalarını `file:///C:/Users/gktgk/Dropbox/Game%20Development/feza-dedektif/…` yoluyla yükler), sonra gerçek
  `index.html` ile duman testi yap.

Örnek betik (aşama değiştikçe görüntü alır):
```python
import sys, time, pathlib
from playwright.sync_api import sync_playwright
PROJE = pathlib.Path(r"C:\Users\gktgk\Dropbox\Game Development\feza-dedektif")
CIKTI = pathlib.Path(__file__).parent
def oyna(vaka, w=1024, h=768, hiz=3, ek=""):
    with sync_playwright() as p:
        b = p.chromium.launch(channel="chrome", headless=True, args=["--mute-audio"])
        s = b.new_context(viewport={"width": w, "height": h}, has_touch=True).new_page()
        s.goto(PROJE.joinpath("index.html").as_uri() + f"?sessiz&sw0&vaka={vaka}&oto&hiz={hiz}{ek}")
        gorulen, t0 = set(), time.time()
        while time.time() - t0 < 150:
            d = s.evaluate("(()=>{const b=OYUN.bilgi(),h=OYUN._hedefler()||{};return {a:b.asama,i:b.ipucuNo,k:b.kalan.length,"
                           "bl:b.bolum||1,m:h.inceleme?h.inceleme.tur:'',hat:DF.hatalar.length}})()")
            anahtar = f"b{d['bl']}_{d['a']}{d['i']}_{d['m']}_k{d['k']}"
            if anahtar not in gorulen:
                gorulen.add(anahtar); s.wait_for_timeout(350)
                s.screenshot(path=str(CIKTI / f"v{vaka}_{len(gorulen):02d}_{anahtar}.png"))
            if d["a"] == "bitti": break
            s.wait_for_timeout(120)
        print(vaka, sorted(gorulen), s.evaluate("DF.hatalar")); b.close()
if __name__ == "__main__": oyna(int(sys.argv[1]))
```

---

## 15. Vaka denetim listesi (HER vakaya, her bölümüne uygulanır)

**Anlam**
1. Olay cümlesi kimin neyi kaybettiğini tek kısa cümleyle söylüyor; eşya resmi o eşya gibi görünüyor; sahne olaya uyuyor.
2. Her ipucunun cümlesi, masa oyunu, büyüteçteki kanıt ve defter kartı **aynı şeyi** söylüyor (ör. "sarı iplik" → sarı atkı kartı).
3. İpucu, bulunduğu yere ve buluş biçimine yakışıyor (iz yerde; tanık kuş yüksekte; Bilbo koklayarak; fotoğraf/gölge mantıklı).
4. Son iyilikle bitiyor, kimse kötü ya da suçlu değil; son cümle kalan kişiyle ve eşyayla uyumlu. İki bölümde `gecis` cümlesi doğru kişiyi anıyor.
5. Saçma, gereksiz, tekrar eden ya da 5 yaş için anlaşılmaz hiçbir şey yok.

**Mantık**
6. `VAKALAR.kontrol()` temiz: her ipucu en az birini eliyor, sonda yalnız doğru kişi kalıyor, (zincir dışında) her ipucu gerekli.
7. Ekranda **bakarak** çözülebiliyor: ipucundaki özellik her şüphelide iPad boyutunda (1024×768) açıkça seçiliyor; iki şüpheli birbirine
   karışmıyor; "ya da / ikisi birden / aynı renk / değil" kartı tek bakışta anlaşılıyor.
8. Yanlış kişiye dokununca ceza yok, kibar "hayır", ikinci yanlışta doğru özellik parlıyor; ampulün üç basamağı o adımda işe yarıyor.

**Eğlence ve çeşit**
9. Önceki vakadan farklı bir şey var (yeni fikir, başka masa oyunu, başka sahne/hava, başka sayı); üç vaka üst üste aynı ritim yok.
10. Vakada en az bir "elle yapılan" an var (silme, sürükleme, eşleştirme, fener…) ve bir sevinç anı (kutlama, Bilbo, ses).

**Zorluk**
11. Bir önceki vakaya göre en çok **bir** şey zorlaşmış (şüpheli sayısı ya da ipucu sayısı ya da yeni düşünce); §3 tablosuna uyuyor.
12. Bebek işi değil: en az bir adımda çocuk gerçekten düşünüyor/karşılaştırıyor; doğru yer ya da kişi kendiliğinden gösterilmiyor.

**Anlatım**
13. Vaka başına konuşma: 1 olay + ipucu başına 1 + 1 son (+ varsa `gecis`, `duzelt_don`); her cümle ≤ 12 kelime; aynı bilgi iki kez
    söylenmiyor; yeni fikir yalnız ilk geldiği vakada bir kez açıklanıyor.
14. Cümlelerde "Aa/Oo" gibi ünlem, kısaltmaya benzeyen sözcük, yabancı sözcük yok; övgü abartılı ya da her seferinde değil.
15. Ekranda harf/yazı yok (yalnız başlık ve sayılar).

**iPad'e oturma**
16. 1024×768, 1180×820 ve 1366×1024'te: boş şerit yok; hiçbir şey kesik değil; üst çubuk saat çubuğunun altında değil; şüpheliler,
    noktalar, masa oyunu ve ok düğmesi birbirini örtmüyor; arama noktalarının hepsi görünür ve dokunulur.
17. Bütün dokunma hedefleri ≥ 70 pt; sürüklenen parçalar parmağın altında kaybolmuyor; yanlışlıkla ev düğmesine basmak kolay değil.

**Sağlamlık**
18. `?oto` ile baştan sona hatasız bitiyor (`DF.hatalar` boş); vakadan çıkıp yeniden girince temiz başlıyor; pano yıldızı işleniyor.
19. Korkutucu şey, böcek, ekran sarsıntısı, hızlı yanıp sönme yok; gece/fener sahneleri sıcak ve sevimli.
20. Cümlelerin hepsi `metin/…json` içinde; vakanın kullandığı her anahtar tanımlı.

---

## 16. Bütünleme adımı (dalga 2'den sonra, orkestratör)

1. `python tools/metin_birlestir.py` → `metin/*.json` dosyalarını `metinler.json` ile birleştirir (aynı anahtarda `metin/` kazanır).
2. `python gen_voice.py` → yeni/değişen cümleleri kaydeder, `sesler/sureler.js` yazar (internet gerekir; ses çalınmaz).
3. `node tests/vaka_kontrol.js` (kayıtlarla, katı) → temiz olmalı.
4. `python tools/sw_uret.py` → `sw.js` (önek `feza-dedektif-`).
5. Görünmez tarayıcıda `?sessiz&sw0&oto=hepsi&hiz=6` ile 1–50 baştan sona; ayrıca her kutlama, düzeltme ve iki bölümlü vaka
   1024×768'de ekran görüntüleriyle; `tests/ipad_uyum.py` ve `tests/mekanik_matris.py`.
6. GitHub'a gönderilmez (ebeveyn kararı: Dedektif Feza yalnız Dropbox'ta).

---

## 17. Ek: deneme vakaları (yalnız test; `?deneme`, panoda görünmez)

`tests/deneme_vakalar.js` → `VAKALAR.ekle([...])`, `no` 901–912, `alan: 0`. Yalnız eski sahneler (`firin`, `park`, `meydan`) ve eski
sekiz türle kurulur ki dalga 1'de yeni sahne/tür beklemeden her mekanik sınanabilsin. Cümle anahtarları eskilerden alınır
(`v1_olay`, `v1_son`, `v1_i1` …; yeni kayıt gerektirmez). Hepsi `VAKALAR.kontrol()`'den temiz geçer.

| No | Sınadığı şey |
|---|---|
| 901 | çizme: çizme izi (`iz`), "çizmesi yok" (pati izi), buğu silme (`toz:bugu`) |
| 902 | `yapboz` 4 parça + "ya da" |
| 903 | `net` (dürbün) + renkli "değil" |
| 904 | `fark` 1 + `el = dondurma` + `el ≠ var` |
| 905 | `sandik` 3 + "ikisi birden" (`ve`) |
| 906 | `golge` (tür) + "aynı renk" |
| 907 | el feneriyle arama (biri tanıklı) + ezberli `sandik` |
| 908 | yanıltan ipucu + düzeltme (vaka 27 kalıbı) |
| 909 | iki bölüm (`park` → `meydan`, 2 + 2 ipucu) |
| 910 | 7 şüpheli, 4 ipucu |
| 911 | 8 şüpheli; `golge` (elindeki) ve `golge` (şapka var) |
| 912 | tüy (kuş), `yapboz` 6, `fark` 3, `yol` 5, `ses` (kurbağa), `resim` (çizme) |
