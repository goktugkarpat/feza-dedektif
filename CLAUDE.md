# Dedektif Feza (`feza-dedektif`) — çalışma notları

`../CLAUDE.md` (bütün Feza oyunlarının kuralları) BAĞLAYICIDIR. Modül sözleşmesi, adlar, akış ve görsel dil: **`SPEC.md`** (önce onu oku).

## Ebeveynin isteği (19 Aralık 2026)
Mucit / Keşif Treni / Mimar'dan ayrı, öğretici bir bulmaca: kayıp eşyayı kimin aldığını ipuçlarıyla bulma (eleme, sınıflandırma, "değil").
"Planı çıkar ve çok kaliteli bir prototip yap." Prototip: Simit Sokağı, 6 vaka.

## Oyuncu için kurallar
Yazı yok (başlık ve vaka numaraları hariç). Kaybetmek/ceza yok; korkutucu şey, böcek, ekran sarsıntısı, hızlı yanıp sönme yok.
Dokunma ≥ 70 pt. Feza yalnız `resim/feza_*.png` (onaylı 3B model resimleri); elle çizilmez.
Vaka verisi `src/vakalar.js`, anlatıcı cümleleri `metinler.json` (tek kaynak). `node tests/vaka_kontrol.js` veriyi doğrular.

## Test
Görünmez tarayıcı + sessiz: `index.html?sessiz&sw0`. Bayraklar: `&vaka=N` (1–50), `&oto`, `&hiz=N`, `&hepsiAcik`. Durum `OYUN.bilgi()`, hatalar `DF.hatalar`.

## Yayın
**Ebeveyn kararı (19 Aralık 2026, akşam): Dedektif Feza artık GitHub'da yayında** — depo `goktugkarpat/feza-dedektif`,
adres https://goktugkarpat.github.io/feza-dedektif/. Bundan sonra, bütün oyunlarda olduğu gibi, GitHub'a yalnız ebeveyn
"yükle / GitHub'a gönder" deyince gönderilir (`yayinla.command`, doğrudan `main`, PR yok).
`sw.js` önbellek adı `feza-dedektif-v…`; eski önbellek silerken YALNIZ `feza-dedektif-` önekliler.

## Ebeveyn şartı (19 Aralık 2026): iPad'in en üst ve en alt şeridi dokunmaya kapalı
En üstte saat/pil çubuğu, en altta ana ekran çizgisi kararıyor; oraya dokunmak oyunu arkaya atar. Ekranın üstten `max(güvenli alan üst + 20, 44)` px,
alttan `max(güvenli alan alt + 48, 64)` px içinde HİÇBİR dokunma hedefi olmaz (düğme, ipucu noktası, şüpheli, ok, kart, mini oyun parçası).
Oralar yalnız manzarayla dolar; gelen dokunuşlar yok sayılır. Ayrıntı: PLAN50.md §5 madde 10.
