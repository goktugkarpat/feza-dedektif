#!/usr/bin/env python3
"""Uygulama simgesi: gece mavisi zemin üstünde bir pati izi ve pirinç büyüteç (yazı yok).
Çalıştır: python3 tools/simge_uret.py  → icons/icon-180.png (köşesiz; iPad kendisi yuvarlar), icon-192.png, icon-512.png"""
import math
import os
from PIL import Image, ImageDraw, ImageFilter, ImageChops

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
S = 1024


def hex2(h, a=255):
    h = h.lstrip("#")
    return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4)) + (a,)


def dikey_gradyan(w, h, ust, alt):
    im = Image.new("RGBA", (w, h))
    d = ImageDraw.Draw(im)
    for y in range(h):
        k = y / (h - 1)
        d.line([(0, y), (w, y)], fill=tuple(int(ust[i] + (alt[i] - ust[i]) * k) for i in range(4)))
    return im


def radyal(w, h, cx, cy, r, renk, guc):
    m = Image.new("L", (w, h), 0)
    d = ImageDraw.Draw(m)
    for i in range(60, 0, -1):
        rr = r * i / 60
        d.ellipse([cx - rr, cy - rr, cx + rr, cy + rr], fill=int(guc * 255 * (1 - i / 60) ** 1.4))
    katman = Image.new("RGBA", (w, h), renk)
    katman.putalpha(m.filter(ImageFilter.GaussianBlur(r * 0.08)))
    return katman


def golge(sekil_maske, kaydir, bulanik, opak):
    m = Image.new("L", sekil_maske.size, 0)
    m.paste(sekil_maske, kaydir)
    m = m.filter(ImageFilter.GaussianBlur(bulanik)).point(lambda v: int(v * opak))
    k = Image.new("RGBA", sekil_maske.size, (16, 20, 40, 255))
    k.putalpha(m)
    return k


def hacimli(maske, acik, koyu, isik_xy, isik_r):
    """Maskedeki şekli peluş gibi boya: koyudan açığa radyal gradyan + kenarda yumuşak iç gölge."""
    w, h = maske.size
    taban = Image.new("RGBA", (w, h), koyu)
    taban.alpha_composite(radyal(w, h, isik_xy[0], isik_xy[1], isik_r, acik, 1.0))
    ic = maske.filter(ImageFilter.GaussianBlur(18))
    kenar = ImageChops.subtract(maske, ic).point(lambda v: min(255, v * 2))
    koyuk = Image.new("RGBA", (w, h), koyu[:3] + (0,))
    koyuk.putalpha(kenar.point(lambda v: int(v * 0.55)))
    taban.alpha_composite(koyuk)
    taban.putalpha(maske)
    return taban


def ciz():
    im = dikey_gradyan(S, S, hex2("#46598C"), hex2("#2E3A5C"))
    # akşamüstü sıcak ışık (alt sağ) ve birkaç küçük yıldız
    im.alpha_composite(radyal(S, S, 780, 880, 700, hex2("#F2B84B"), 0.42))
    im.alpha_composite(radyal(S, S, 240, 200, 360, hex2("#7A4E7E"), 0.35))
    d = ImageDraw.Draw(im)
    for x, y, r in [(150, 140, 7), (880, 150, 6), (820, 300, 4), (120, 420, 4), (930, 520, 5)]:
        d.ellipse([x - r, y - r, x + r, y + r], fill=hex2("#FFF3DC", 210))

    # --- pati izi (krem, peluş) ---
    pcx, pcy = 430, 470
    pm = Image.new("L", (S, S), 0)
    pd = ImageDraw.Draw(pm)
    pd.ellipse([pcx - 150, pcy - 40, pcx + 150, pcy + 210], fill=255)          # avuç
    for ax, ay, rx, ry in [(-175, -105, 62, 78), (-65, -205, 64, 82), (65, -205, 64, 82), (175, -105, 62, 78)]:
        pd.ellipse([pcx + ax - rx, pcy + ay - ry, pcx + ax + rx, pcy + ay + ry], fill=255)
    pm = pm.filter(ImageFilter.GaussianBlur(2))
    im.alpha_composite(golge(pm, (14, 26), 26, 0.45))
    im.alpha_composite(hacimli(pm, hex2("#FFFBF2"), hex2("#E7C9A0"), (pcx - 60, pcy - 120), 420))

    # --- büyüteç: sap (ahşap), pirinç halka, cam ---
    cx, cy, R, kal = 580, 540, 245, 56
    aci = math.radians(45)
    hx0, hy0 = cx + (R + kal * 0.35) * math.cos(aci), cy + (R + kal * 0.35) * math.sin(aci)
    hx1, hy1 = cx + (R + 190) * math.cos(aci), cy + (R + 190) * math.sin(aci)
    sm = Image.new("L", (S, S), 0)
    sd = ImageDraw.Draw(sm)
    sd.line([(hx0, hy0), (hx1, hy1)], fill=255, width=92)
    sd.ellipse([hx1 - 46, hy1 - 46, hx1 + 46, hy1 + 46], fill=255)
    sm = sm.filter(ImageFilter.GaussianBlur(2))
    hm = Image.new("L", (S, S), 0)
    ImageDraw.Draw(hm).ellipse([cx - R - kal / 2, cy - R - kal / 2, cx + R + kal / 2, cy + R + kal / 2], fill=255)
    ImageDraw.Draw(hm).ellipse([cx - R + kal / 2, cy - R + kal / 2, cx + R - kal / 2, cy + R - kal / 2], fill=0)
    hm = hm.filter(ImageFilter.GaussianBlur(1.5))
    tum = ImageChops.lighter(sm, hm)
    im.alpha_composite(golge(tum, (16, 30), 30, 0.5))
    # cam: hafif sıcak, yarı saydam; içinden pati büyümüş gibi biraz daha parlak görünür
    cm = Image.new("L", (S, S), 0)
    ImageDraw.Draw(cm).ellipse([cx - R + kal / 2 - 2, cy - R + kal / 2 - 2, cx + R - kal / 2 + 2, cy + R - kal / 2 + 2], fill=255)
    buyuk = im.crop((int(cx - R * 0.8), int(cy - R * 0.8), int(cx + R * 0.8), int(cy + R * 0.8))).resize((2 * R, 2 * R), Image.LANCZOS)
    lens = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    lens.paste(buyuk, (cx - R, cy - R))
    lens.alpha_composite(Image.new("RGBA", (S, S), hex2("#FFF3DC", 46)))
    lens.alpha_composite(radyal(S, S, cx + 60, cy + 80, R, hex2("#F2B84B"), 0.25))
    lens.putalpha(cm)
    im.alpha_composite(lens)
    # cam parıltısı (yumuşak hilal)
    pm2 = Image.new("L", (S, S), 0)
    pd2 = ImageDraw.Draw(pm2)
    pd2.arc([cx - R + 70, cy - R + 70, cx + R - 70, cy + R - 70], 195, 255, fill=255, width=30)
    pd2.ellipse([cx - 120, cy - 150, cx - 84, cy - 114], fill=255)
    parilti = Image.new("RGBA", (S, S), hex2("#FFFBF2"))
    parilti.putalpha(pm2.filter(ImageFilter.GaussianBlur(7)).point(lambda v: int(v * 0.75)))
    im.alpha_composite(parilti)
    # sap ve halka
    im.alpha_composite(hacimli(sm, hex2("#B0603F"), hex2("#6E3524"), (hx0 + 40, hy0 + 10), 300))
    im.alpha_composite(hacimli(hm, hex2("#FBE3A0"), hex2("#B57F2A"), (cx - 160, cy - 180), 520))
    # halka üstünde ince parlak çizgi
    am = Image.new("L", (S, S), 0)
    ImageDraw.Draw(am).arc([cx - R - 10, cy - R - 10, cx + R + 10, cy + R + 10], 200, 290, fill=255, width=10)
    ak = Image.new("RGBA", (S, S), hex2("#FFFBF2"))
    ak.putalpha(am.filter(ImageFilter.GaussianBlur(4)).point(lambda v: int(v * 0.8)))
    im.alpha_composite(ak)
    # sap ile halka arası pirinç bilezik
    bm = Image.new("L", (S, S), 0)
    bx, by = cx + (R + kal * 0.5 + 20) * math.cos(aci), cy + (R + kal * 0.5 + 20) * math.sin(aci)
    ImageDraw.Draw(bm).line([(bx - 30 * math.cos(aci), by - 30 * math.sin(aci)), (bx + 30 * math.cos(aci), by + 30 * math.sin(aci))], fill=255, width=110)
    bm = bm.filter(ImageFilter.GaussianBlur(1.5))
    im.alpha_composite(hacimli(bm, hex2("#F6D58A"), hex2("#A8742A"), (bx - 30, by - 40), 140))
    return im


def yuvarla(im, r):
    m = Image.new("L", im.size, 0)
    ImageDraw.Draw(m).rounded_rectangle([0, 0, im.size[0] - 1, im.size[1] - 1], r, fill=255)
    out = im.copy()
    out.putalpha(m)
    return out


def main():
    os.makedirs(os.path.join(ROOT, "icons"), exist_ok=True)
    im = ciz()
    im.convert("RGB").resize((180, 180), Image.LANCZOS).save(os.path.join(ROOT, "icons", "icon-180.png"), optimize=True)
    yuv = yuvarla(im, int(S * 0.22))
    for n in (192, 512):
        yuv.resize((n, n), Image.LANCZOS).save(os.path.join(ROOT, "icons", f"icon-{n}.png"), optimize=True)
    print("icons/icon-180.png, icon-192.png, icon-512.png yazildi")


if __name__ == "__main__":
    main()
