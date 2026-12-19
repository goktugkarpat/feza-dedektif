"""iPad'e oturma denetimi (PLAN50 §5) — yalnız görünmez tarayıcı, sessiz.

Kullanım:
  python tests/ipad_uyum.py <cikti_klasoru> [--bolum pano,sahne,faz,ev] [--sahne iskele,ada] [--hava gece]
                                            [--vaka 901,907] [--boyut 1024x768,...] [--hiz 4] [--hepsi-kaydet]

Her "durum" (pano, sahne+hava, oyun aşaması) bir kez kurulur, oyun saati dondurulur (DF.bayrak.hiz≈0), sonra aynı sayfa
8 boyuta çevrilir (yatay 7 + dik 1, hepsi ?ust=24&alt=20 güvenli alan taklidiyle). Böylece "vaka ortasında döndürme / boyut
değiştirme" de sınanmış olur. Her durum için <cikti>/kontakt_<durum>.jpg (8 boyut yan yana) ve 1180x820 tam görüntü yazılır.

Bölümler:
  pano  — beş mahalle (kilitli / açık / bitmiş; localStorage tohumlu), kutlama
  sahne — 11 sahne × (düz, yagmur, aksam, gece, senlik); vaka 7'nin kopyası (no 990) sahne/hava değiştirilerek açılır
  faz   — deneme vakaları 901–913 ?oto ile: arama fotoğrafı, fener, büyüteç, her masa oyunu, 3–8 şüpheli eleme, büyük defter,
          oklu son
  ev    — ana ekran davranışı (index.html), tuval çözünürlüğü (dpr ≤ 2), sahne önbelleği (≤ 2 sahne), çizim süresi

FAIL (çıkış kodu 1):
  * çekirdek 1600×1000 pencerede tam görünmüyor / DF.gorus formülü tutmuyor
  * yatay boyutta taşma bandı (üst ya da alt) tek düz renk
  * üst çubuk (ev, ampul, defter) dokunmaya kapalı üst şeritte ya da defter düğmelere biniyor
  * dokunma hedefi < 70 CSS px (yatay) ya da hedef kapalı şeritlerde / görünen alanın dışında
  * arama noktaları: görünen alanın dışında, üst çubuğun altında, birbirine < 230 birim
  * DF.hatalar'a yeni hata düştü
  * ev: index.html şartları, dpr sınırı, önbellek > 2 sahne
"""
import argparse
import io
import json
import math
import pathlib
import sys
import time

from playwright.sync_api import sync_playwright

PROJE = pathlib.Path(__file__).resolve().parent.parent
BOYUTLAR = [(1024, 768), (1080, 810), (1180, 820), (1194, 834), (1366, 1024), (1133, 744), (1180, 740), (820, 1180)]
ANA = (1180, 820)
UST_PX, ALT_PX = 24, 20
SAHNELER = ["firin", "park", "meydan", "iskele", "vapur", "carsi", "avlu", "ada", "plaj", "lunapark", "cadir"]
HAVALAR = [None, "yagmur", "aksam", "gece", "senlik"]
DENEME = list(range(901, 914))
KAYIT = "feza-dedektif/v1"

DURUM_JS = """(() => {
  const o = DF.olcek, g = DF.gorus;
  let hed = null, ui = null, ok = null, pano = [], nokta = null, sahne = null;
  try { hed = (DF.ekranAdi === 'vaka' && window.OYUN && OYUN._hedefler) ? OYUN._hedefler() : null; } catch (e) { hed = null; }
  try { ui = (window.ARAYUZ && ARAYUZ._hedefler) ? ARAYUZ._hedefler() : null; } catch (e) { ui = null; }
  try { ok = (window.ARAYUZ && ARAYUZ.ok && ARAYUZ.ok.acik && ARAYUZ.ok.yer) ? ARAYUZ.ok.yer() : null; } catch (e) { ok = null; }
  try {
    if (DF.ekranAdi === 'pano' && window.PANO) {
      const pb = PANO.bilgi ? PANO.bilgi() : null, al = pb && pb.alan ? pb.alan : 1;
      if (PANO.alanYer) for (let a = 1; a <= 5; a++) { const y = PANO.alanYer(a); if (y) pano.push(['rozet' + a, y.x, y.y, y.r || 62]); }
      if (PANO.kartYer) for (let n = (al - 1) * 10 + 1; n <= al * 10; n++) { const y = PANO.kartYer(n); if (y) pano.push(['kart' + n, y.x, y.y, y.r || 80]); }
    }
  } catch (e) { pano = []; }
  try {
    if (DF.ekranAdi === 'vaka' && window.OYUN && OYUN.sahneAdi && window.SAHNE) { sahne = OYUN.sahneAdi(); nokta = SAHNE.nokta(sahne); }
  } catch (e) { nokta = null; }
  let b = null; try { b = (window.OYUN && OYUN.bilgi) ? OYUN.bilgi() : null; } catch (e) {}
  return { o: {s:o.s, ox:o.ox, oy:o.oy, w:o.w, h:o.h, dpr:o.dpr}, g: Object.assign({}, g),
    uk: DF.ustKenar(), ak: DF.altKenar(), du: DF.dokunUst(), da: DF.dokunAlt(), yas: DF.yasakPx(),
    hat: DF.hatalar.length, hatlar: DF.hatalar.slice(-4), ekran: DF.ekranAdi, dikey: DF.dikey,
    asama: b ? b.asama : null, hed: hed, ui: ui, ok: ok, pano: pano, nokta: nokta, sahne: sahne,
    tw: DF.tuval.width, th: DF.tuval.height };
})()"""

# Oyun aşamalarını yakalayan izleyici: koşul yeterince sürünce oyun saatini dondurur ve bekler.
IZLEYICI_JS = """(() => {
  if (window.__W) return;
  const W = window.__W = { gorulen: Object.assign({}, window.__ATLA || {}), ilk: {}, bekleyen: null, kapali: false, hiz: DF.bayrak.hiz };
  function anahtarlar() {
    const b = OYUN.bilgi(), h = OYUN._hedefler() || {}, l = [];
    if (h.inceleme) l.push(['masa_' + h.inceleme.tur, 0.4]);
    else if (h.buyutec) l.push(['buyutec', 0.9]);
    else if (b.asama === 'ara' && b.fener) l.push(['fener', 1.0]);
    else if (b.asama === 'ara' && !b.mesgul && b.vaka !== 1) l.push(['ara_foto', 0.75]);
    else if (b.asama === 'ele') l.push(['ele_' + b.kalan.length, 0.5]);
    else if (b.asama === 'bitti') l.push(['bitti', 3.2]);
    return l;
  }
  function dongu() {
    try {
      if (!W.bekleyen && !W.kapali && DF.ekranAdi === 'vaka' && window.OYUN && OYUN.bilgi) {
        const l = anahtarlar(), simdi = {};
        for (const [k, gec] of l) {
          simdi[k] = 1;
          if (W.gorulen[k]) continue;
          if (W.ilk[k] == null) W.ilk[k] = DF.zaman;
          if (DF.zaman - W.ilk[k] >= gec) {
            W.gorulen[k] = 1; W.hiz = DF.bayrak.hiz; DF.bayrak.hiz = 1e-6;
            W.bekleyen = { k: k, vaka: OYUN.bilgi().vaka };
            break;
          }
        }
        for (const k in W.ilk) if (!simdi[k]) delete W.ilk[k];
      }
    } catch (e) {}
    requestAnimationFrame(dongu);
  }
  W.devam = function () { DF.bayrak.hiz = W.hiz; W.bekleyen = null; };
  requestAnimationFrame(dongu);
})()"""

DONDUR_JS = "(() => { if (!window.__Z) { window.__Z = DF.bayrak.hiz; DF.bayrak.hiz = 1e-6; } })()"
COZ_JS = "(() => { if (window.__Z) { DF.bayrak.hiz = window.__Z; window.__Z = 0; } })()"

# vaka 7'nin kopyası (no 990): istenen sahne + hava; ipucu noktaları o sahnenin noktalarına eşlenir
SAHNE_KUR_JS = """([sahne, hava]) => {
  const v = JSON.parse(JSON.stringify(VAKALAR.bul(7)));
  v.no = 990; v.alan = 0; v.sahne = sahne; v.hava = hava; v.ogretici = false; delete v.bolum2; delete v.kutlama;
  const N = Object.keys(SAHNE.nokta(sahne)), iz = SAHNE.izYeri(sahne), diger = N.filter(n => n !== iz);
  let j = 0;
  (v.ipuclari || []).forEach(ip => { if (ip.bulus === 'bilbo') return; if (ip.bulus === 'iz') ip.nokta = iz; else ip.nokta = diger[(j++) % diger.length]; });
  VAKALAR.ekle([v]);
  OYUN.baslat(990);
}"""


def kayit(bitenler, son_alan=None):
    k = {"bitenler": {str(n): True for n in bitenler}, "gorulen": {"pano_mahalle": 1, "baslik": 1}}
    if son_alan:
        k["sonAlan"] = son_alan
    return json.dumps(k)


# ---------------------------------------------------------------- görüntü ölçümleri
def bant_olc(png, oy):
    """Yatayda taşma bantlarının (ekranın üstündeki ve altındaki oy px) renk aralığı; 0'a yakın = düz şerit.
    Ayrıca çekirdek sınırında dikiş: sınırın iki yanındaki satır farkı / komşu satır farklarının ortancası."""
    from PIL import Image, ImageStat
    im = Image.open(io.BytesIO(png)).convert("RGB")
    w, h = im.size
    b = int(oy)
    if b < 2:
        return None
    sonuc = {}
    for ad, kutu in (("ust", (0, 0, w, b)), ("alt", (0, h - b, w, h))):
        st = ImageStat.Stat(im.crop(kutu))
        sonuc[ad] = max(st.stddev)                     # bant içi renk sapması
    def fark(y1, y2):
        a = im.crop((0, y1, w, y1 + 1)).tobytes(); c = im.crop((0, y2, w, y2 + 1)).tobytes()
        return sum(abs(a[i] - c[i]) for i in range(0, len(a), 3)) / w
    dikis = {}
    for ad, y in (("ust", b), ("alt", h - b)):
        if 3 < y < h - 3:
            komsu = sorted(fark(y + d, y + d + 1) for d in (-6, -5, -4, 3, 4, 5))
            dikis[ad] = (fark(y - 1, y), komsu[len(komsu) // 2])
    sonuc["dikis"] = dikis
    return sonuc


# ---------------------------------------------------------------- denetim
ESKI_SAHNE = ("firin", "park", "meydan")


def foto_altinda(x, y, d):
    """oyun.js detayCiz: kart (253,335) merkezli 234×215, −0,085 rad eğik; sağ altında büyüteç (≈355,402, r 34 + sap).
    OYUN._hedefler().foto {x,y,w,h} verirse o kullanılır."""
    h = d.get("hed") if isinstance(d.get("hed"), dict) else {}
    f = h.get("foto") if isinstance(h, dict) else None
    if isinstance(f, dict) and f.get("x") is not None:
        return f["x"] - 10 <= x <= f["x"] + f["w"] + 10 and f["y"] - 10 <= y <= f["y"] + f["h"] + 10
    if 126 <= x <= 382 and 214 <= y <= 458:
        return True
    return math.hypot(x - 365, y - 412) < 62


def daire_kutu(x, y, r, k):
    """daire (x,y,r) ile dikdörtgen k={x,y,w,h} kesişir mi"""
    cx = min(max(x, k["x"]), k["x"] + k["w"]); cy = min(max(y, k["y"]), k["y"] + k["h"])
    return (x - cx) ** 2 + (y - cy) ** 2 < r * r


def kutu_kutu(a, b, pay=0):
    return not (a["x"] + a["w"] + pay <= b["x"] or b["x"] + b["w"] + pay <= a["x"] or
                a["y"] + a["h"] + pay <= b["y"] or b["y"] + b["h"] + pay <= a["y"])


def hedefler(d):
    """(ad, x, y, yaricap|None, kapali_serit_denetimi) — sahne birimi"""
    out = [tuple(x) + (True,) for x in d.get("pano") or []]
    h = d.get("hed")
    if isinstance(h, dict):
        mod = h.get("inceleme") or h.get("buyutec")
        if not mod:
            for s in h.get("supheliler") or []:
                out.append(("supheli:" + str(s.get("id")), s.get("x"), s.get("y"), 60, True))
            for n in h.get("noktalar") or []:
                if not n.get("bitti"):
                    out.append(("nokta:" + str(n.get("ad")), n.get("x"), n.get("y"), 60, True))
            if h.get("hedef"):
                out.append(("hedef", h["hedef"].get("x"), h["hedef"].get("y"), 60, True))
        inc = h.get("inceleme")
        if inc and isinstance(inc.get("nokta"), dict):
            p = inc["nokta"]
            out.append(("masa", p.get("x"), p.get("y"), p.get("r") or 60, True))
            if p.get("x2") is not None:
                out.append(("masa2", p.get("x2"), p.get("y2"), None, True))
        if h.get("asama") == "bitti" and isinstance(d.get("ok"), dict):
            out.append(("ok", d["ok"].get("x"), d["ok"].get("y"), 112, True))
    ui = d.get("ui")
    if isinstance(ui, dict) and d.get("ekran") == "vaka" and not (ui.get("buyuk")):
        for ad in ("ev", "ampul"):
            k = ui.get(ad)
            if k:
                out.append((ad, k["x"] + k["w"] / 2, k["y"] + k["h"] / 2, min(k["w"], k["h"]) / 2, True))
    return [t for t in out if isinstance(t[1], (int, float)) and isinstance(t[2], (int, float))]


def denetle(d, bant, w, h, hat0):
    fail, warn = [], []
    o, g = d["o"], d["g"]
    s, ox, oy = o["s"], o["ox"], o["oy"]
    e = 1e-3
    yatay = w >= h
    # 1) çekirdek + görüş formülü
    if ox < -0.5 or oy < -0.5 or ox + 1600 * s > w + 0.5 or oy + 1000 * s > h + 0.5 or abs(o["w"] - w) > 1 or abs(o["h"] - h) > 1:
        fail.append("cekirdek-tasiyor")
    if abs(s - min(w / 1600, h / 1000)) > 1e-6:
        fail.append("olcek")
    bek = {"x0": -ox / s, "y0": -oy / s, "x1": 1600 + ox / s, "y1": 1000 + oy / s, "ust": UST_PX / s, "alt": ALT_PX / s}
    for k, v in bek.items():
        if g.get(k) is None or abs(g[k] - v) > e:
            fail.append(f"gorus.{k}")
    if abs(d["uk"] - (max(bek["y0"], -130) + bek["ust"])) > e or abs(d["ak"] - (min(bek["y1"], 1130) - bek["alt"])) > e:
        fail.append("ust/altKenar")
    if bool(d.get("dikey")) != (h > w):
        fail.append("dikey")
    # tuval çözünürlüğü = CSS boyutu × dpr (dpr ≤ 2)
    if abs(d["tw"] - round(w * o["dpr"])) > 1 or abs(d["th"] - round(h * o["dpr"])) > 1 or o["dpr"] > 2:
        fail.append(f"tuval {d['tw']}x{d['th']}")
    # 2) taşma bandı düz renk mi / dikiş
    if bant and yatay:
        duz = [k for k in ("ust", "alt") if bant[k] < 2.0]
        if duz:
            fail.append("duz-serit:" + "/".join(duz))
        for k, (f, m) in (bant.get("dikis") or {}).items():
            if f > 28 and f > 4 * max(m, 3):
                warn.append(f"dikis-{k}:{f:.0f}/{m:.0f}")
    # 3) üst çubuk
    du, da = d["du"], d["da"]
    ui = d.get("ui")
    if isinstance(ui, dict) and d.get("ekran") == "vaka":
        for ad in ("ev", "ampul", "defter"):
            k = ui.get(ad)
            if k and k["y"] < du - 0.5 and ad != "defter":
                fail.append(f"{ad}-kapali-seritte({(oy + k['y'] * s):.0f}px)")
            if k and ad == "defter" and k["y"] + 10 < du:
                warn.append(f"defter-ust({(oy + k['y'] * s):.0f}px)")
        if ui.get("defter") and ui.get("ev") and ui.get("ampul"):
            dk = ui["defter"]
            if kutu_kutu(dk, ui["ev"], 6) or kutu_kutu(dk, ui["ampul"], 6):
                fail.append("defter-dugmeye-biniyor")
    # 4) dokunma hedefleri
    en_kucuk = 999
    serit = []
    for ad, x, y, r, sd in hedefler(d):
        if r:
            en_kucuk = min(en_kucuk, 2 * r * s)
        if sd and (y < du - 1 or y > da + 1 or x < g["x0"] or x > g["x1"]):
            serit.append(f"{ad}@{oy + y * s:.0f}px")
    if en_kucuk < 70:
        (fail if yatay else warn).append(f"hedef<70px({en_kucuk:.0f})")
    if serit:
        (fail if yatay else warn).append("kapali-serit:" + ",".join(serit[:4]))
    # 5) arama noktaları (vaka ekranı)
    if d.get("nokta") and d.get("ekran") == "vaka":
        N = d["nokta"]; ad = list(N)
        if len(ad) != 5:
            fail.append(f"nokta-sayisi {len(ad)}")
        for i, a in enumerate(ad):
            p = N[a]
            if p["y"] - 50 < du or p["y"] + 50 > da or p["x"] - 50 < g["x0"] or p["x"] + 50 > g["x1"]:
                (fail if yatay else warn).append(f"nokta-disarida:{a}")
            if isinstance(ui, dict):
                for b in ("ev", "ampul", "defter"):
                    if ui.get(b) and daire_kutu(p["x"], p["y"], 50, ui[b]):
                        fail.append(f"nokta-cubuk-altinda:{a}/{b}")
            for b2 in ad[i + 1:]:
                q = N[b2]
                # bugünkü üç sahne (vaka 1–10) olduğu gibi korunur: onlarda 200, yeni sahnelerde 230 birim
                en_az = 200 if d.get("sahne") in ESKI_SAHNE else 230
                if math.hypot(p["x"] - q["x"], p["y"] - q["y"]) < en_az:
                    fail.append(f"nokta-yakin:{a}-{b2}")
            if foto_altinda(p["x"], p["y"], d) and (w, h) == ANA:
                warn.append(f"nokta-foto-karti-bolgesinde:{a}")
    # 5b) aranan noktanın üstünü fotoğraf kartı örtüyor mu (kart yalnız fotoğraflı aramada görünür)
    hd = (d.get("hed") or {}).get("hedef") if isinstance(d.get("hed"), dict) else None
    if hd and hd.get("tur") == "nokta" and d.get("asama") == "ara" and not (d.get("hed") or {}).get("fener") \
            and not (d.get("hed") or {}).get("ogretici") and foto_altinda(hd["x"], hd["y"], d):
        fail.append(f"aranan-nokta-foto-kartinin-altinda@{hd['x']:.0f},{hd['y']:.0f}")
    # 6) hatalar
    if d["hat"] > hat0:
        fail.append("DF.hatalar:" + " | ".join(str(x)[:110] for x in d["hatlar"][-(d["hat"] - hat0):][:3]))
    return fail, warn


# ---------------------------------------------------------------- yardımcılar
def bekle(sayfa, kosul_js, sure):
    t0 = time.time()
    while time.time() - t0 < sure:
        try:
            if sayfa.evaluate(kosul_js):
                return True
        except Exception:
            pass
        sayfa.wait_for_timeout(120)
    return False


class Denetci:
    def __init__(self, cikti, boyutlar, hepsi_kaydet):
        self.cikti, self.boyutlar, self.hepsi = cikti, boyutlar, hepsi_kaydet
        self.satirlar, self.hata_var = [], False

    def tara(self, sayfa, durum, hat0=None, not_=""):
        """Donmuş durumu bütün boyutlarda dener; kontakt sayfası yazar. Sonunda sayfayı ANA boyuta döndürür."""
        from PIL import Image, ImageDraw
        if hat0 is None:
            hat0 = sayfa.evaluate("DF.hatalar.length")
        kareler = []
        for (w, h) in self.boyutlar:
            sayfa.set_viewport_size({"width": w, "height": h})
            sayfa.wait_for_timeout(140)
            d = sayfa.evaluate(DURUM_JS)
            png = sayfa.screenshot()
            bant = bant_olc(png, d["o"]["oy"]) if w >= h else None
            fail, warn = denetle(d, bant, w, h, hat0)
            hat0 = d["hat"]
            son = "FAIL" if fail else ("UYARI" if warn else "OK")
            self.hata_var |= bool(fail)
            self.satirlar.append((durum, f"{w}x{h}", son, "; ".join(fail + warn), not_))
            if fail or warn:
                print(f"  {durum:<22} {w}x{h:<5} {son:<5} {'; '.join(fail + warn)}", flush=True)
            if (w, h) == ANA or fail or self.hepsi:
                (self.cikti / "tam").mkdir(exist_ok=True)
                (self.cikti / "tam" / f"{durum}_{w}x{h}.png").write_bytes(png)
            kareler.append(((w, h), png, son))
        # kontakt sayfası: 4 × 2, hücre 560×420
        CW, CH, LB = 560, 420, 24
        sayfa_im = Image.new("RGB", (CW * 4, (CH + LB) * 2), (40, 40, 48))
        dr = ImageDraw.Draw(sayfa_im)
        for i, ((w, h), png, son) in enumerate(kareler):
            im = Image.open(io.BytesIO(png)).convert("RGB")
            k = min(CW / w, CH / h)
            im = im.resize((max(1, int(w * k)), max(1, int(h * k))), Image.LANCZOS)
            cx, cy = (i % 4) * CW, (i // 4) * (CH + LB)
            sayfa_im.paste(im, (cx + (CW - im.width) // 2, cy + LB))
            renk = {"OK": (150, 220, 150), "UYARI": (240, 200, 110), "FAIL": (250, 120, 110)}[son]
            dr.text((cx + 8, cy + 6), f"{w}x{h}  {son}", fill=renk)
        dr.text((CW * 4 - 260, 6), durum, fill=(230, 230, 230))
        sayfa_im.save(self.cikti / f"kontakt_{durum}.jpg", quality=86)
        sayfa.set_viewport_size({"width": ANA[0], "height": ANA[1]})
        sayfa.wait_for_timeout(100)
        print(f"{durum:<24} {' '.join(k[2][0] for k in kareler)}  {not_}", flush=True)


def sayfa_ac(b, url, ls=None):
    ctx = b.new_context(viewport={"width": ANA[0], "height": ANA[1]}, has_touch=True, device_scale_factor=1)
    s = ctx.new_page()
    if ls is not None:
        s.add_init_script(f"try {{ localStorage.setItem({json.dumps(KAYIT)}, {json.dumps(ls)}); }} catch (e) {{}}")
    else:
        s.add_init_script(f"try {{ localStorage.removeItem({json.dumps(KAYIT)}); }} catch (e) {{}}")
    s.goto(url)
    return ctx, s


# ---------------------------------------------------------------- bölümler
def bolum_pano(b, D, temel):
    durumlar = [
        ("pano_a1_yeni", None, ""),
        ("pano_a2_bitmis", kayit(range(1, 41), 2), "&alan=2"),
        ("pano_a3_yarim", kayit(list(range(1, 21)) + [21, 22, 23], 3), "&alan=3"),
        ("pano_a4_bitmis", kayit(range(1, 41), 4), "&alan=4"),
        ("pano_a5_hepsi", kayit(range(1, 51), 5), "&alan=5"),
    ]
    for ad, ls, ek in durumlar:
        ctx, s = sayfa_ac(b, temel + ek, ls)
        bekle(s, "window.DF && DF.ekranAdi === 'pano'", 20)
        s.wait_for_timeout(2600)
        s.evaluate(DONDUR_JS)
        D.tara(s, ad, 0)
        ctx.close()
    # kutlama: 1. mahalle bitti
    ctx, s = sayfa_ac(b, temel + "&alan=1", kayit(range(1, 11), 1))
    bekle(s, "window.DF && DF.ekranAdi === 'pano'", 20)
    s.wait_for_timeout(1500)
    s.evaluate("PANO.kutla(1)")
    s.wait_for_timeout(2300)
    s.evaluate(DONDUR_JS)
    D.tara(s, "pano_kutla", 0)
    ctx.close()


def bolum_sahne(b, D, temel, sahneler, havalar, hiz):
    ctx, s = sayfa_ac(b, temel + f"&hiz={hiz}")
    bekle(s, "window.DF && DF.ekranAdi === 'pano'", 20)
    s.wait_for_timeout(600)
    bellek = []
    for sh in sahneler:
        for hv in havalar:
            ad = f"s_{sh}_{hv or 'duz'}"
            s.evaluate(COZ_JS)
            hat0 = s.evaluate("DF.hatalar.length")
            s.evaluate(SAHNE_KUR_JS, [sh, hv])
            ok = bekle(s, "DF.ekranAdi==='vaka' && OYUN.bilgi().asama==='ara' && !OYUN.bilgi().mesgul", 60)
            s.wait_for_timeout(int(1600 / hiz) + 300)
            s.evaluate(DONDUR_JS)
            D.tara(s, ad, hat0, "" if ok else "ara-asamasina-ulasilmadi")
            if not ok:
                D.hata_var = True
                D.satirlar.append((ad, "-", "FAIL", "ara asamasina ulasilmadi", ""))
            try:
                bellek.append((ad, s.evaluate("SAHNE._onbellek ? SAHNE._onbellek() : null")))
            except Exception:
                bellek.append((ad, None))
    s.evaluate(COZ_JS)
    ctx.close()
    return bellek


def bolum_faz(b, D, temel, vakalar, hiz, tekrar=False):
    """Her aşama türü bir kez yakalanır (tekrar=True ise her vakada yeniden)."""
    genel = {}
    buyuk = False
    for no in vakalar:
        ctx, s = sayfa_ac(b, temel + f"&deneme&vaka={no}&oto&hiz={hiz}")
        if not tekrar:
            s.add_init_script(f"window.__ATLA = {json.dumps(genel)};")
        if not bekle(s, "window.DF && DF.ekranAdi==='vaka' && window.OYUN && OYUN.bilgi().vaka>0", 20):
            D.hata_var = True
            D.satirlar.append((f"v{no}", "-", "FAIL", "vaka acilmadi", ""))
            ctx.close(); continue
        if not tekrar:
            s.evaluate(f"window.__ATLA = {json.dumps(genel)}")
        s.evaluate(IZLEYICI_JS)
        t0, gorulen = time.time(), []
        while time.time() - t0 < 200:
            w = s.evaluate("window.__W && window.__W.bekleyen")
            if w:
                ad = f"v{no}_{w['k']}"
                gorulen.append(w["k"])
                genel[w["k"]] = 1
                D.tara(s, ad, 0 if not gorulen[:-1] else None)
                # büyük defter: elemede, 2+ kart varken bir kez
                if w["k"].startswith("ele_") and (tekrar or not buyuk) and s.evaluate("ARAYUZ._hedefler().kartlar >= 2"):
                    buyuk = True
                    s.evaluate("(() => { window.__OTO = DF.bayrak.oto; DF.bayrak.oto = false; DF.bayrak.hiz = 1; ARAYUZ.defter.buyut(); })()")
                    s.wait_for_timeout(1100)
                    s.evaluate("DF.bayrak.hiz = 1e-6")
                    if s.evaluate("ARAYUZ.defter.buyuk"):
                        D.tara(s, f"v{no}_defter_buyuk")
                    s.evaluate("(() => { ARAYUZ.defter.kucult(); DF.bayrak.oto = window.__OTO; })()")
                if w["k"] == "bitti":
                    break
                s.evaluate("window.__W.devam()")
            elif not tekrar and genel.get("bitti") and s.evaluate("OYUN.bilgi().asama === 'bitti'"):
                break
            s.wait_for_timeout(100)
        print(f"v{no}: {gorulen}", flush=True)
        ctx.close()


def bolum_ev(b, D, temel):
    sonuc = []
    html = (PROJE / "index.html").read_text(encoding="utf-8")
    def sart(ad, kosul):
        sonuc.append((ad, kosul))
        if not kosul:
            D.hata_var = True
    sart("viewport-fit=cover", "viewport-fit=cover" in html)
    sart("user-scalable=no", "user-scalable=no" in html)
    sart("100vh yok", "100vh" not in html)
    sart("status-bar-style", "apple-mobile-web-app-status-bar-style" in html)
    sart("apple-mobile-web-app-capable", "apple-mobile-web-app-capable" in html)
    sart("manifest", 'rel="manifest"' in html and (PROJE / "manifest.webmanifest").exists())
    sart("apple-touch-icon 180", 'rel="apple-touch-icon"' in html and (PROJE / "icons" / "icon-180.png").exists())
    ctx = b.new_context(viewport={"width": 1024, "height": 768}, has_touch=True, device_scale_factor=3)
    s = ctx.new_page(); s.goto(temel)
    bekle(s, "window.DF && DF.ekranAdi === 'pano'", 20)
    st = s.evaluate("""(() => { const c = DF.tuval, cs = getComputedStyle(c), hs = getComputedStyle(document.documentElement),
        bs = getComputedStyle(document.body);
      return { tw: c.width, th: c.height, pos: cs.position, ta: cs.touchAction, us: cs.userSelect || cs.webkitUserSelect,
               hov: hs.overflow, bov: bs.overflow, ob: bs.overscrollBehaviorY || bs.overscrollBehavior, bpos: bs.position }; })()""")
    sart(f"dpr 3 -> tuval {st['tw']}x{st['th']} (2048x1536 beklenir)", st["tw"] == 2048 and st["th"] == 1536)
    sart(f"tuval position:{st['pos']}", st["pos"] == "fixed")
    sart(f"touch-action:{st['ta']}", st["ta"] == "none")
    sart(f"user-select:{st['us']}", st["us"] == "none")
    sart(f"overflow html/body {st['hov']}/{st['bov']}", st["hov"] == "hidden" and st["bov"] == "hidden")
    sart(f"overscroll {st['ob']}", st["ob"] == "none")
    # sayfa kaydırılamıyor
    s.mouse.wheel(0, 800); s.wait_for_timeout(100)
    sart("kaydirma yok", s.evaluate("scrollY === 0 && document.scrollingElement.scrollTop === 0"))
    ctx.close()
    return sonuc


def bolum_hiz(b, temel, sahneler):
    """Sahne önbelleği ve çizim süresi: 11 sahne arasında iki tur gezinilir; önbellek ≤ 2 sahne; ölçülen çizim süresi."""
    ctx, s = sayfa_ac(b, temel)
    bekle(s, "window.DF && DF.ekranAdi === 'pano'", 20)
    r = s.evaluate("""(sahneler) => {
      const o = DF.olcek, c = document.createElement('canvas'); c.width = DF.tuval.width; c.height = DF.tuval.height;
      const x = c.getContext('2d'), sonuc = {}, enCok = [];
      function kur() { x.setTransform(o.dpr, 0, 0, o.dpr, 0, 0); x.translate(o.ox, o.oy); x.scale(o.s, o.s); }
      for (let tur = 0; tur < 2; tur++) for (const ad of sahneler) {
        kur(); SAHNE.ciz(x, ad, 1, 990, 'ara');          // önbellek kurulur
        const t0 = performance.now(); let n = 0;
        while (n < 20) { kur(); SAHNE.ciz(x, ad, 1 + n * 0.05, 990, 'ara'); SAHNE.onCiz(x, ad, 1 + n * 0.05); n++; }
        const ms = (performance.now() - t0) / n;
        sonuc[ad] = Math.min(sonuc[ad] || 1e9, ms);
        if (SAHNE._onbellek) enCok.push(SAHNE._onbellek().length);
      }
      return { ms: sonuc, onbellek: enCok, son: SAHNE._onbellek ? SAHNE._onbellek() : null };
    }""", sahneler)
    ctx.close()
    return r


def main():
    try:
        sys.stdout.reconfigure(encoding='utf-8', errors='replace')
    except Exception:
        pass
    ap = argparse.ArgumentParser()
    ap.add_argument("cikti")
    ap.add_argument("--bolum", default="pano,sahne,faz,ev")
    ap.add_argument("--sahne", default="")
    ap.add_argument("--hava", default="")
    ap.add_argument("--vaka", default="")
    ap.add_argument("--boyut", default="")
    ap.add_argument("--hiz", type=float, default=4)
    ap.add_argument("--hepsi-kaydet", action="store_true")
    ap.add_argument("--tekrar", action="store_true", help="faz: her vakada bütün aşamaları yeniden yakala")
    a = ap.parse_args()
    cikti = pathlib.Path(a.cikti).resolve()
    if cikti == PROJE or PROJE in cikti.parents:
        print("Çıktı klasörü proje içinde olamaz:", cikti)
        return 2
    cikti.mkdir(parents=True, exist_ok=True)
    boyutlar = BOYUTLAR if not a.boyut else [tuple(int(v) for v in x.split("x")) for x in a.boyut.split(",")]
    sahneler = a.sahne.split(",") if a.sahne else SAHNELER
    havalar = [None if h in ("duz", "") else h for h in a.hava.split(",")] if a.hava else HAVALAR
    vakalar = [int(v) for v in a.vaka.split(",")] if a.vaka else DENEME
    bolumler = a.bolum.split(",")
    temel = PROJE.joinpath("index.html").as_uri() + f"?sessiz&sw0&ust={UST_PX}&alt={ALT_PX}"
    D = Denetci(cikti, boyutlar, a.hepsi_kaydet)
    ev, bellek, hz = [], [], None
    t0 = time.time()
    with sync_playwright() as p:
        b = p.chromium.launch(channel="chrome", headless=True, args=["--mute-audio"])
        try:
            if "ev" in bolumler:
                ev = bolum_ev(b, D, temel)
                hz = bolum_hiz(b, temel, SAHNELER)
            if "pano" in bolumler:
                bolum_pano(b, D, temel)
            if "sahne" in bolumler:
                bellek = bolum_sahne(b, D, temel, sahneler, havalar, a.hiz)
            if "faz" in bolumler:
                bolum_faz(b, D, temel, vakalar, a.hiz, a.tekrar)
        finally:
            b.close()
    # ---- rapor
    print("\n== ozet (durum x boyut) ==")
    durumlar = []
    for r in D.satirlar:
        if r[0] not in durumlar:
            durumlar.append(r[0])
    bas = "".join(f"{f'{w}x{h}':>11}" for (w, h) in boyutlar)
    print(f"{'durum':<26}{bas}")
    for du in durumlar:
        hucre = {r[1]: r[2] for r in D.satirlar if r[0] == du}
        print(f"{du:<26}" + "".join(f"{hucre.get(f'{w}x{h}', '-'):>11}" for (w, h) in boyutlar))
    if ev:
        print("\n== ana ekran ==")
        for ad, k in ev:
            print(f"  {'OK  ' if k else 'FAIL'} {ad}")
    if hz:
        print("\n== sahne cizim suresi (ms / kare, sahne + on plan, ANA boyut) ==")
        for ad, ms in hz["ms"].items():
            print(f"  {ad:<10} {ms:6.2f}")
        mx = max(hz["onbellek"]) if hz["onbellek"] else None
        print("  onbellek en cok:", mx, "| son:", hz["son"])
        if mx is not None and mx > 2:
            D.hata_var = True
            print("  FAIL: onbellek > 2 sahne")
    if bellek:
        mx = max((len(x) for _, x in bellek if x), default=0)
        print("\n== sahne gezisi sonrasi onbellek (en cok):", mx, "sahne")
        if mx > 2:
            D.hata_var = True
    print(f"\nSONUC: {'FAIL' if D.hata_var else 'OK'} | {len(D.satirlar)} satir | {time.time() - t0:.0f} sn | {cikti}")
    return 1 if D.hata_var else 0


if __name__ == "__main__":
    sys.exit(main())
