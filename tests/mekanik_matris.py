#!/usr/bin/env python3
"""Mekanik matrisi (PLAN50 W2-MOTOR): her vaka x üç sütun, görünmez ve sessiz tarayıcıda.

Kullanım:  python tests/mekanik_matris.py <cikti_klasoru> [--vaka 901,902,5] [--sutun a,b,c] [--is 4] [--goruntu]

Satırlar: ?deneme ile 901..913 ve var olan her gerçek vaka (1..50).
Sütunlar:
  a  ?oto&hiz=4 sonuna kadar; sonra ok düğmesine basılır ve sıradaki vakada sızıntı denetlenir.
  b  betikli çocuk: yanlış arama noktası, art arda iki yanlış şüpheli, her aşamada ve her masa oyununda ampul 1-2-3,
     yapboz/net için gerçek sürükleme, fark/sandık/gölge/kart oyunları için dokunuş (önce bir yanlış), fener sürükleyerek,
     büyük defter açılıp bir karta dokunulur.
  c  sağlamlık: aramanın, masa oyununun, fenerin, düzeltmenin ve 2. bölümün ortasında eve dönüp yeniden girmek;
     vaka ortasında 1024x768 -> 1366x1024 -> 820x1180 -> geri boyut değişimi; cümle ortasında sayfa gizlenip gösterilir.
Her koşuda: vaka biter, DF.hatalar boş kalır, sonraki vakaya durum taşınmaz (defter, fener, karartma, bölüm noktaları, müzik).
Tablo basar; bir hata varsa çıkış kodu 1.
"""
import sys, time, pathlib, argparse, json, traceback
from multiprocessing import Pool

PROJE = pathlib.Path(__file__).resolve().parent.parent
TABAN = PROJE.joinpath("index.html").as_uri()

ON_JS = r"""
(() => {
  if (window.__matris) return;
  window.__matris = { muzik: [] };
  const sar = () => {
    if (window.SES && SES.muzik && !SES.muzik.__sar) {
      const m = SES.muzik;
      SES.muzik = function (a) { window.__matris.muzik.push(a); return m.apply(this, arguments); };
      SES.muzik.__sar = true;
    }
  };
  const sarM = () => {
    if (window.MERCEK && MERCEK.tap && !MERCEK.tap.__sar) {
      const kay = (ad, f) => { const w = function (o) { const r = f.apply(this, arguments);
          if (o && r) { const k = window.__matris.kod; (k[o.type] = k[o.type] || []).push(r); } return r; };
        w.__sar = true; return w; };
      MERCEK.tap = kay('tap', MERCEK.tap); MERCEK.release = kay('release', MERCEK.release);
      if (MERCEK.guncelle) MERCEK.guncelle = kay('guncelle', MERCEK.guncelle);
    }
  };
  window.__matris.kod = {};
  sar(); sarM(); setInterval(() => { sar(); sarM(); }, 200);
})();
"""

DURUM_JS = r"""
(() => {
  const b = window.OYUN && OYUN.bilgi ? OYUN.bilgi() : {asama:'yok'};
  const h = (window.OYUN && OYUN._hedefler && OYUN._hedefler()) || {};
  const a = (window.ARAYUZ && ARAYUZ._hedefler && ARAYUZ._hedefler()) || {};
  const d = (window.OYUN && OYUN._durum && OYUN._durum()) || null;
  let ok = null;
  try { if (ARAYUZ.ok && ARAYUZ.ok.yer) ok = ARAYUZ.ok.yer(); } catch (e) {}
  return { ekran: DF.ekranAdi, vaka: b.vaka, asama: b.asama, i: b.ipucuNo, bolum: b.bolum || 1, bs: b.bolumSayisi || 1,
           mesgul: !!b.mesgul, kalan: (b.kalan || []).length, hat: DF.hatalar.length, fener: !!b.fener,
           inc: h.inceleme || null, buyutec: !!h.buyutec, hedef: h.hedef || null, fh: h.fener || null,
           sup: h.supheliler || [], nok: h.noktalar || [], ampul: a.ampul || null, ev: a.ev || null, defter: a.defter || null,
           kartlar: a.kartlar || 0, buyuk: !!a.buyuk, bk: a.buyukKartlar || [], ok: ok, d: d, donen: (b.donenler || []).length,
           fenerAcik: !!(window.FENER && FENER.acik), z: DF.zaman, konus: !!(window.SES && SES.konusuyor) };
})()
"""

def url(no, ek=""):
    return TABAN + f"?sessiz&sw0&deneme&ust=24&alt=20&vaka={no}{ek}"

class Kosu:
    def __init__(self, p, no, sutun, cikti, goruntu):
        self.no, self.sutun, self.cikti, self.goruntu = no, sutun, cikti, goruntu
        self.b = p.chromium.launch(channel="chrome", headless=True, args=["--mute-audio"])
        self.ctx = self.b.new_context(viewport={"width": 1024, "height": 768}, has_touch=True)
        self.ctx.add_init_script(ON_JS)
        self.s = self.ctx.new_page()
        self.konsol = []
        self.s.on("pageerror", lambda e: self.konsol.append(str(e)[:200]))
        self.notlar, self.hatalar = [], []
        self.foto = 0

    def kapat(self):
        try: self.b.close()
        except Exception: pass

    def d(self):
        return self.s.evaluate(DURUM_JS)

    def bekle(self, sn):
        self.s.wait_for_timeout(int(sn * 1000))

    def ekr(self, x, y):
        return self.s.evaluate("([x,y]) => { const o=DF.olcek, r=document.querySelector('canvas').getBoundingClientRect();"
                               " return [r.left+o.ox+x*o.s, r.top+o.oy+y*o.s]; }", [x, y])

    def dokun(self, x, y):
        cx, cy = self.ekr(x, y)
        self.s.mouse.click(cx, cy)

    def surukle(self, x, y, x2, y2, adim=14, son_bekle=0.05):
        cx, cy = self.ekr(x, y); cx2, cy2 = self.ekr(x2, y2)
        self.s.mouse.move(cx, cy); self.s.mouse.down()
        for k in range(1, adim + 1):
            self.s.mouse.move(cx + (cx2 - cx) * k / adim, cy + (cy2 - cy) * k / adim)
            self.s.wait_for_timeout(16)
        self.bekle(son_bekle)
        self.s.mouse.up()

    def kutu_dokun(self, k):
        if k: self.dokun(k["x"] + k["w"] / 2, k["y"] + k["h"] / 2)

    def resim(self, ad):
        if not self.goruntu: return
        self.foto += 1
        try: self.s.screenshot(path=str(self.cikti / f"{self.sutun}_v{self.no}_{self.foto:02d}_{ad}.png"))
        except Exception: pass

    def hata(self, m):
        self.hatalar.append(m)

    # ---------- ortak: vaka başlasın ----------
    def ac(self, ek=""):
        self.s.goto(url(self.no, ek))
        t0 = time.time()
        while time.time() - t0 < 15:
            try:
                x = self.d()
                if x["ekran"] == "vaka" and x["vaka"] == self.no: return True
            except Exception: pass
            self.bekle(0.2)
        self.hata("vaka açılmadı"); return False

    def sizinti(self, onceki_no):
        """Ok düğmesine bas; sıradaki vaka/pano temiz mi?"""
        x = self.d()
        ok = x["ok"]
        if ok and ok.get("x") is not None: self.dokun(ok["x"], ok["y"])
        else: self.s.evaluate("OYUN.sonraki()")
        t0 = time.time()
        while time.time() - t0 < 8:
            x = self.d()
            if (x["ekran"] == "vaka" and x["vaka"] != onceki_no) or x["ekran"] == "pano": break
            self.bekle(0.05)
        if x["ekran"] == "pano": self.bekle(0.6); x = self.d()
        elif x["asama"] != "olay": self.notlar.append("(olay kaçtı)")
        if x["ekran"] == "pano":
            if x["fenerAcik"]: self.hata("sızıntı: panoda fener açık")
            m = self.s.evaluate("window.__matris.muzik.slice(-1)[0]")
            if m not in ("pano", None): self.hata(f"sızıntı: panoda müzik {m}")
            return "pano"
        if x["vaka"] == onceki_no: self.hata("ok düğmesi sonraki vakaya geçmedi"); return "?"
        if x["kartlar"]: self.hata(f"sızıntı: yeni vakada defterde {x['kartlar']} kart")
        if x["fenerAcik"]: self.hata("sızıntı: yeni vakada fener açık")
        if x["bolum"] != 1: self.hata("sızıntı: yeni vaka 2. bölümde başladı")
        dd = x["d"] or {}
        if dd.get("isik", 0) > 0.003: self.hata("sızıntı: sahne ışığı (karartma) kaldı")
        if dd.get("mini"): self.hata("sızıntı: masa oyunu kaldı")
        if x["buyuk"]: self.hata("sızıntı: büyük defter açık")
        alan = self.s.evaluate("OYUN.bilgi().alan")
        m = self.s.evaluate("window.__matris.muzik.slice(-1)[0]")
        bek = "vaka" if (alan or 0) < 2 else f"vaka{alan}"
        if m != bek: self.hata(f"sızıntı: müzik {m} (beklenen {bek})")
        return f"v{x['vaka']}"

    def son_denetim(self):
        h = self.s.evaluate("DF.hatalar.map(h => String(h).slice(0,200))")
        for e in h[:5]:
            if "DF.hatalar: " + str(e)[:200] not in self.hatalar: self.hata("DF.hatalar: " + str(e)[:200])
        for e in self.konsol[:3]: self.hata("sayfa: " + e)

    # ---------- sütun a ----------
    def sutun_a(self):
        if not self.ac("&oto&hiz=4"): return
        t0, son = time.time(), None
        while time.time() - t0 < 150:
            x = self.d()
            if x["hat"]: break
            k = (x["bolum"], x["asama"], x["i"], (x["inc"] or {}).get("tur"))
            if k != son:
                son = k; self.resim(f"b{x['bolum']}_{x['asama']}{x['i']}_{k[3] or ''}")
            if x["ekran"] != "vaka" or x["vaka"] != self.no:
                self.hata(f"vakadan düştü: {x['ekran']} {x['vaka']}"); break
            if x["asama"] == "bitti": break
            self.bekle(0.15)
        else:
            self.hata(f"zaman aşımı: {son}")
        x = self.d()
        if x["asama"] == "bitti":
            self.notlar.append(f"{time.time() - t0:.0f}s")
            bs = x["bs"]
            if bs == 2 and x["bolum"] != 2: self.hata("iki bölümlü vaka 2. bölüme geçmeden bitti")
            self.notlar.append("->" + self.sizinti(self.no))
            if bs == 2:   # ?bolum=2 doğrudan 2. bölümden başlar ve biter
                self.son_denetim(); self.hatalar_on = len(self.hatalar)
                self.ac("&oto&hiz=4&bolum=2"); self.bekle(0.3)
                if self.d()["bolum"] != 2: self.hata("?bolum=2 2. bölümden başlamadı")
                t1 = time.time()
                while time.time() - t1 < 120 and self.d()["asama"] != "bitti" and not self.d()["hat"]: self.bekle(0.2)
                if self.d()["asama"] != "bitti": self.hata("?bolum=2 bitmedi")
                else: self.notlar.append("bolum2 ok")
        self.son_denetim()

    # ---------- sütun b: betikli çocuk ----------
    def ampul123(self, bekle=0.9):
        for n in range(3):
            x = self.d()
            if x["buyutec"] or x["mesgul"] and not x["inc"]: return
            self.kutu_dokun(x["ampul"]); self.bekle(bekle)

    def sutun_b(self):
        if not self.ac("&hiz=2"): return
        yapildi = set()
        t0, son, takil = time.time(), None, time.time()
        while time.time() - t0 < 240:
            x = self.d()
            if x["hat"]: break
            if x["ekran"] != "vaka" or x["vaka"] != self.no:
                self.hata(f"vakadan düştü: {x['ekran']} {x['vaka']}"); break
            if x["asama"] == "bitti": break
            k = (x["bolum"], x["asama"], x["i"], (x["inc"] or {}).get("tur"))
            if k != son: son = k; takil = time.time(); self.resim(f"b{x['bolum']}_{x['asama']}{x['i']}_{k[3] or ''}")
            if time.time() - takil > 45: self.hata(f"takıldı: {k}"); break
            faz = f"{x['bolum']}_{x['asama']}_{x['i']}"
            if x["inc"]:
                self.masa(x, faz, yapildi); continue
            if x["mesgul"] or x["buyutec"] or x["buyuk"]:
                self.bekle(0.2); continue
            if x["asama"] == "ara": self.ara(x, faz, yapildi)
            elif x["asama"] == "ele": self.ele(x, faz, yapildi)
            else: self.bekle(0.2)
        else:
            self.hata(f"zaman aşımı: {son}")
        if self.d()["asama"] == "bitti":
            self.notlar.append(f"{time.time() - t0:.0f}s")
            kod = self.s.evaluate("window.__matris.kod")
            for tur, l in kod.items():
                self.notlar.append(tur + ":" + "".join("x" if c < 0 else str(c) for c in l))
                if 1 not in l: self.hata(f"{tur} masa oyunu 1 dönmeden kapandı")
                if tur in ("resim", "ip", "ses", "golge", "iz", "sandik") and -1 not in l: self.notlar.append(f"{tur} yanlışı denenmedi")
            self.notlar.append("->" + self.sizinti(self.no))
        self.son_denetim()

    def ara(self, x, faz, yapildi):
        if faz + "amp" not in yapildi:
            yapildi.add(faz + "amp"); self.ampul123(); return
        if x["fener"] and x["fh"]:
            fh = x["fh"]; h = fh["hedef"]
            if faz + "fyanlis" not in yapildi:
                yapildi.add(faz + "fyanlis")
                self.surukle(fh["x"] or 800, fh["y"] or 470, 1400 if h["x"] < 800 else 300, 450, adim=10); return
            self.surukle(fh["x"] or 800, fh["y"] or 470, h["x"], h["y"], adim=18, son_bekle=0.1)
            self.bekle(1.2); return
        h = x["hedef"]
        if not h: self.bekle(0.2); return
        if h["tur"] == "nokta" and faz + "bos" not in yapildi:
            yapildi.add(faz + "bos")
            yan = [n for n in x["nok"] if not n["dogru"] and not n["bitti"]]
            if yan: self.dokun(yan[0]["x"], yan[0]["y"]); self.bekle(1.5); return
        if h["tur"] == "bilbo" and faz + "bos" not in yapildi:
            yapildi.add(faz + "bos")
            if x["nok"]: self.dokun(x["nok"][0]["x"], x["nok"][0]["y"]); self.bekle(1.0); return
        self.dokun(h["x"], h["y"]); self.bekle(0.6)

    def masa(self, x, faz, yapildi):
        inc = x["inc"]; tur = inc.get("tur"); p = inc.get("nokta")
        if faz + "mamp" not in yapildi:
            yapildi.add(faz + "mamp"); self.bekle(0.4)
            for n in range(3):
                self.kutu_dokun(self.d()["ampul"]); self.bekle(0.7)
            return
        if not p: self.bekle(0.2); return
        if faz + "myanlis" not in yapildi:
            yapildi.add(faz + "myanlis")
            if tur in ("resim", "ip", "ses", "golge", "iz"):
                xs = [510, 800, 1090]; yan = [v for v in xs if abs(v - p["x"]) > 60]
                if yan: self.dokun(yan[0], p["y"]); self.bekle(0.8); return
            if tur == "fark":
                hu = [(cx, cy) for cy in (418, 644) for cx in (890, 1030, 1170) if abs(cx - p["x"]) > 30 or abs(cy - p["y"]) > 30]
                self.dokun(*hu[(self.no + len(faz)) % len(hu)]); self.bekle(0.8); return
            if tur == "sandik":
                yan = [v for v in (500, 700, 900, 1100) if abs(v - p["x"]) > 30]
                self.dokun(yan[self.no % len(yan)], p["y"]); self.bekle(0.8); return
            if tur == "yapboz" and p.get("x2") is not None:   # yanlış yere bırak: geri süzülür
                self.surukle(p["x"], p["y"], 1100, 300, adim=10); self.bekle(0.7); return
        if p.get("x2") is not None:
            self.surukle(p["x"], p["y"], p["x2"], p["y2"], adim=16, son_bekle=0.45 if tur == "net" else 0.05)
        else:
            self.dokun(p["x"], p["y"])
        self.bekle(0.5)

    def ele(self, x, faz, yapildi):
        if faz + "giris" not in yapildi:
            yapildi.add(faz + "giris"); self.bekle(1.0); return
        sup = x["sup"]
        if faz + "yanlis" not in yapildi:
            yapildi.add(faz + "yanlis")
            uy = [s for s in sup if s["uyar"]]
            if uy:
                self.dokun(uy[0]["x"], uy[0]["y"]); self.bekle(0.5)
                s2 = uy[1] if len(uy) > 1 else uy[0]
                if s2 is uy[0]: self.bekle(1.2)
                self.dokun(s2["x"], s2["y"]); self.bekle(1.0)
                v = [s for s in self.d()["sup"] if s["vurgu"]]
                if not v: self.notlar.append("2.yanlışta vurgu yok")
            return
        if faz + "amp" not in yapildi:
            yapildi.add(faz + "amp"); self.ampul123(1.0); return
        if faz + "defter" not in yapildi and x["kartlar"]:
            yapildi.add(faz + "defter")
            self.kutu_dokun(x["defter"]); self.bekle(0.9)
            y = self.d()
            if not y["buyuk"]: self.notlar.append("büyük defter açılmadı")
            else:
                bk = y["bk"][0]; self.dokun(bk["x"], bk["y"]); self.bekle(0.8)
                self.dokun(800, 120 if bk["y"] > 500 else 900); self.bekle(0.8)
                if self.d()["buyuk"]: self.hata("büyük defter kapanmadı")
            return
        git = [s for s in sup if not s["uyar"]]
        if git: self.dokun(git[0]["x"], git[0]["y"]); self.bekle(0.6)
        else: self.bekle(0.3)

    # ---------- sütun c: sağlamlık ----------
    def eve(self):
        x = self.d(); self.kutu_dokun(x["ev"]); self.bekle(0.9)
        y = self.d()
        if y["ekran"] != "pano": self.hata("ev düğmesi panoya dönmedi"); return False
        if y["fenerAcik"]: self.hata("sızıntı: eve dönünce fener açık")
        if y["kartlar"]: self.hata("sızıntı: eve dönünce defter dolu")
        self.s.evaluate(f"OYUN.baslat({self.no})"); self.bekle(0.5)
        y = self.d()
        if y["vaka"] != self.no or y["bolum"] != 1: self.hata("yeniden giriş temiz başlamadı")
        if y["kartlar"]: self.hata("sızıntı: yeniden girişte defter dolu")
        return True

    def sutun_c(self):
        if not self.ac("&oto&hiz=3"): return
        yapildi, cikis = set(), []
        t0 = time.time()
        while time.time() - t0 < 240:
            x = self.d()
            if x["hat"]: break
            if x["ekran"] != "vaka" or x["vaka"] != self.no: self.hata(f"vakadan düştü {x['ekran']}"); break
            if x["asama"] == "bitti": break
            nokta = None
            if x["inc"] and "masa" not in yapildi: nokta = "masa"
            elif x["fener"] and x["asama"] == "ara" and "fener" not in yapildi: nokta = "fener"
            elif x["donen"] and "duzelt" not in yapildi: nokta = "duzelt"
            elif x["bolum"] == 2 and x["asama"] in ("ara", "ele") and "bolum2" not in yapildi: nokta = "bolum2"
            elif x["asama"] == "ara" and not x["mesgul"] and "ara" not in yapildi: nokta = "ara"
            if nokta:
                yapildi.add(nokta); cikis.append(nokta)
                if not self.eve(): break
                continue
            if x["asama"] == "ele" and "boyut" not in yapildi:
                yapildi.add("boyut")
                for w, h in ((1366, 1024), (820, 1180), (1024, 768)):
                    self.s.set_viewport_size({"width": w, "height": h}); self.bekle(0.5)
                    self.resim(f"boyut{w}")
                continue
            if x["konus"] and "gizle" not in yapildi and x["asama"] in ("ara", "ele", "olay", "incele"):
                yapildi.add("gizle")
                self.s.evaluate("Object.defineProperty(document,'hidden',{get:()=>true,configurable:true});"
                                "document.dispatchEvent(new Event('visibilitychange'))")
                self.bekle(1.2)
                self.s.evaluate("Object.defineProperty(document,'hidden',{get:()=>false,configurable:true});"
                                "document.dispatchEvent(new Event('visibilitychange'))")
                self.bekle(0.8)
                continue
            self.bekle(0.12)
        else:
            self.hata("zaman aşımı")
        if self.d()["asama"] == "bitti":
            self.notlar.append(",".join(cikis) or "-")
            self.notlar.append("->" + self.sizinti(self.no))
        self.son_denetim()


def is_calistir(arg):
    no, sutun, cikti, goruntu = arg
    from playwright.sync_api import sync_playwright
    sonuc = {"no": no, "sutun": sutun, "hatalar": [], "notlar": []}
    try:
        with sync_playwright() as p:
            k = Kosu(p, no, sutun, pathlib.Path(cikti), goruntu)
            try:
                getattr(k, "sutun_" + sutun)()
            except Exception as e:
                k.hata("betik: " + repr(e)[:200])
            if k.hatalar: k.resim("HATA")
            sonuc["hatalar"], sonuc["notlar"] = k.hatalar, k.notlar
            k.kapat()
    except Exception as e:
        sonuc["hatalar"].append("çalıştırıcı: " + repr(e)[:200])
    return sonuc


def vakalar():
    from playwright.sync_api import sync_playwright
    with sync_playwright() as p:
        b = p.chromium.launch(channel="chrome", headless=True, args=["--mute-audio"])
        s = b.new_page()
        s.goto(TABAN + "?sessiz&sw0&deneme")
        s.wait_for_function("window.VAKALAR && VAKALAR.bul && (VAKALAR.bul(901) || performance.now() > 5000)", timeout=15000)
        l = s.evaluate("(() => { const l=[]; for (let n=901;n<=913;n++) if (VAKALAR.bul(n)) l.push(n);"
                       " for (let n=1;n<=50;n++) if (VAKALAR.bul(n)) l.push(n); return l; })()")
        b.close()
    return l


def main():
    try: sys.stdout.reconfigure(encoding="utf-8")
    except Exception: pass
    ap = argparse.ArgumentParser()
    ap.add_argument("cikti")
    ap.add_argument("--vaka", default="")
    ap.add_argument("--sutun", default="a,b,c")
    ap.add_argument("--is", dest="isci", type=int, default=4)
    ap.add_argument("--goruntu", action="store_true")
    a = ap.parse_args()
    cikti = pathlib.Path(a.cikti).resolve()
    if PROJE in cikti.parents or cikti == PROJE:
        print("Çıktı klasörü proje içinde olamaz."); sys.exit(2)
    cikti.mkdir(parents=True, exist_ok=True)
    l = [int(v) for v in a.vaka.split(",") if v.strip()] or vakalar()
    sut = [s for s in a.sutun.split(",") if s]
    isler = [(n, s, str(cikti), a.goruntu) for n in l for s in sut]
    t0 = time.time()
    with Pool(a.isci) as havuz:
        sonuclar = havuz.map(is_calistir, isler, chunksize=1)
    (cikti / "matris.json").write_text(json.dumps(sonuclar, ensure_ascii=False, indent=1), encoding="utf-8")
    tablo = {}
    for r in sonuclar: tablo.setdefault(r["no"], {})[r["sutun"]] = r
    kotu = 0
    print(f"\n{'vaka':>5} | " + " | ".join(f"{s:^24}" for s in sut))
    print("-" * (8 + 27 * len(sut)))
    for n in l:
        h = []
        for s in sut:
            r = tablo[n][s]
            if r["hatalar"]: kotu += 1; h.append(("FAIL " + r["hatalar"][0])[:24].ljust(24))
            else: h.append(("ok " + " ".join(r["notlar"]))[:24].ljust(24))
        print(f"{n:>5} | " + " | ".join(h))
    print()
    for r in sonuclar:
        if r["hatalar"]:
            print(f"v{r['no']} {r['sutun']}: " + " || ".join(r["hatalar"][:6]))
        elif any("yok" in x or "açılmadı" in x or "denenmedi" in x for x in r["notlar"]):
            print(f"v{r['no']} {r['sutun']} (not): " + ", ".join(r["notlar"]))
    print(f"\n{len(isler)} koşu, {kotu} hatalı, {time.time() - t0:.0f} sn")
    sys.exit(1 if kotu else 0)


if __name__ == "__main__":
    main()
