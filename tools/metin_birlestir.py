#!/usr/bin/env python3
"""metin/*.json dosyalarını metinler.json ile birleştirir (PLAN50 §12, §16).

  python tools/metin_birlestir.py          -> metinler.json'u yazar
  python tools/metin_birlestir.py --kuru   -> yalnız ne olacağını söyler, hiçbir şey yazmaz

Kurallar: metin/ içindeki dosyalar ada göre sırayla okunur; aynı anahtarda metin/ kazanır (sonraki dosya öncekini ezer).
metinler.json'daki anahtarların sırası korunur, yeni anahtarlar sona eklenir. UTF-8, ensure_ascii=False, girinti 2,
sonda satır sonu. "Aa", "Oo" gibi kısaltmaya benzeyen ünlem içeren her metin ekrana yazılır (ses motoru bunları yanlış okur).
"""
import json
import os
import re
import sys

KOK = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
METINLER = os.path.join(KOK, "metinler.json")
KLASOR = os.path.join(KOK, "metin")
UNLEM = re.compile(r"(^|\s)(Aa|Oo|Ee|Ii)[!.,? ]")


def oku(yol):
    with open(yol, encoding="utf-8") as f:
        veri = json.load(f)
    if not isinstance(veri, dict) or not all(isinstance(k, str) and isinstance(v, str) for k, v in veri.items()):
        raise SystemExit(f"{yol}: anahtar -> metin biçiminde bir JSON nesnesi olmalı")
    return veri


def main():
    try:
        sys.stdout.reconfigure(encoding="utf-8")
    except Exception:
        pass
    kuru = "--kuru" in sys.argv[1:]
    eski = oku(METINLER)
    sonuc = dict(eski)  # sıra korunur; yeni anahtarlar sona eklenir
    yeni, degisen, ayni = [], [], 0
    dosyalar = sorted(f for f in os.listdir(KLASOR) if f.lower().endswith(".json")) if os.path.isdir(KLASOR) else []
    for ad in dosyalar:
        veri = oku(os.path.join(KLASOR, ad))
        for k, v in veri.items():
            if k not in sonuc:
                yeni.append(k)
            elif sonuc[k] != v:
                if k in eski and k not in degisen:
                    degisen.append(k)
            else:
                ayni += 1
            sonuc[k] = v
        print(f"  metin/{ad}: {len(veri)} cümle")
    # metin/ içinde bir anahtar iki kez değişip eski hâline dönerse "değişen" sayılmaz
    degisen = [k for k in degisen if sonuc[k] != eski[k]]

    print(f"metin/ dosyası: {len(dosyalar)} · metinler.json: {len(eski)} -> {len(sonuc)}")
    print(f"yeni anahtar: {len(yeni)} · değişen: {len(degisen)} · aynı: {ayni}")
    for k in degisen:
        print(f"  değişti: {k}: {eski[k]!r} -> {sonuc[k]!r}")
    unlem = [k for k, v in sonuc.items() if UNLEM.search(v)]
    for k in unlem:
        print(f"  UYARI kısaltmaya benzeyen ünlem: {k}: {sonuc[k]}")
    if kuru:
        print("kuru çalışma: hiçbir dosya yazılmadı.")
        return 1 if unlem else 0
    with open(METINLER, "w", encoding="utf-8", newline="\n") as f:
        f.write(json.dumps(sonuc, ensure_ascii=False, indent=2) + "\n")
    print("metinler.json yazıldı.")
    return 1 if unlem else 0


if __name__ == "__main__":
    sys.exit(main())
