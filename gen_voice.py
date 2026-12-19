#!/usr/bin/env python3
"""Dedektif Feza – anlatıcı seslerini kaydeder: sesler/<anahtar>.mp3 ve sesler/sureler.js

Gerekenler:  python3 -m pip install edge-tts  (kayıt sırasında internet)  ve ffmpeg (ffprobe ile)
Çalıştır:    python3 gen_voice.py            yalnız yeni/değişen cümleler kaydedilir
             python3 gen_voice.py --liste    yalnız listele (YENİ = henüz kaydedilmemiş); ağ yok
             python3 gen_voice.py --hepsi    hepsini yeniden kaydet

Cümleler: metinler.json (anahtar → metin; tek kaynak). Hangi metnin kaydedildiği sesler/.metinler.json'da tutulur;
metin değişince o cümle yeniden kaydedilir. Sonunda her dosyanın süresi ölçülür ve sesler/sureler.js yazılır
(window.SES_SURE = {anahtar: saniye}); oyun bunu index.html'den yükler.
Ses: tr-TR-EmelNeural (doğal Türkçe kadın sesi), biraz yavaş ve sıcak; baş/son sessizlik kırpılır, ses düzeyi eşitlenir.
Kural: "Aa", "Oo" gibi kısaltmaya benzeyen sözcük yok.
"""
import asyncio
import json
import os
import re
import shutil
import subprocess
import sys

try:
    sys.stdout.reconfigure(encoding="utf-8")
except Exception:
    pass

ROOT = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(ROOT, "sesler")
METIN = os.path.join(ROOT, "metinler.json")
KAYIT = os.path.join(OUT, ".metinler.json")
SURELER = os.path.join(OUT, "sureler.js")
VOICE = "tr-TR-EmelNeural"
RATE, PITCH = "-8%", "+2Hz"   # biraz yavaş, sıcak

# Okunuş düzeltmeleri (yalnız seslendirmede; metinler.json değişmez)
PRONOUNCE = [
    (r"\.\.\.", "."),
]


def spoken(text):
    for pat, rep in PRONOUNCE:
        text = re.sub(pat, rep, text)
    return text


def _arac(ad):
    return shutil.which(ad) or (f"/opt/homebrew/bin/{ad}" if os.path.exists(f"/opt/homebrew/bin/{ad}") else None)


FFMPEG, FFPROBE = _arac("ffmpeg"), _arac("ffprobe")
# baş ~40 ms, son ~120 ms sessizlik bırak; uzun iç duraklamaları kısalt; çıtırtıya karşı yumuşak giriş; düzey eşitle
TRIM = ("silenceremove=stop_periods=-1:stop_threshold=-40dB:stop_duration=0.1:stop_silence=0.38,"
        "silenceremove=start_periods=1:start_threshold=-48dB:start_silence=0.04:detection=peak,"
        "areverse,silenceremove=start_periods=1:start_threshold=-48dB:start_silence=0.12:detection=peak,"
        "afade=t=in:d=0.03,areverse,afade=t=in:d=0.006,"
        "loudnorm=I=-17:TP=-2:LRA=11")

try:
    import edge_tts
    import edge_tts.communicate as _etc
    # Eski sunucu bazı bölgelerde 403 veriyor; Edge'in yeni sunucusu aynı anahtarla çalışıyor.
    _KEY = "6A5AA1D4EAFF4E9FB37E23D68491D6F4"
    _HOSTS = [_etc.WSS_URL, f"wss://api.msedgeservices.com/tts/cognitiveservices/websocket/v1?Ocp-Apim-Subscription-Key={_KEY}"]
    _host = {"i": 0}

    def _use_host(i):
        _host["i"] = i % len(_HOSTS)
        _etc.WSS_URL = _HOSTS[_host["i"]]
        if _host["i"] == 1:
            _etc.WSS_HEADERS["Ocp-Apim-Subscription-Key"] = _KEY
        else:
            _etc.WSS_HEADERS.pop("Ocp-Apim-Subscription-Key", None)
    _use_host(1)
except ImportError:
    edge_tts = None


async def kaydet(metin, ham):
    son = None
    for deneme in range(5):
        try:
            await edge_tts.Communicate(spoken(metin), VOICE, rate=RATE, pitch=PITCH).save(ham)
            if os.path.getsize(ham) > 1000:
                return
        except Exception as e:  # sunucu değiştir, tekrar dene
            son = e
            _use_host(_host["i"] + 1)
            await asyncio.sleep(1 + deneme)
    raise RuntimeError(f"kayıt olmadı: {son}")


def kirp(ham, hedef):
    subprocess.run([FFMPEG, "-y", "-loglevel", "error", "-i", ham, "-af", TRIM,
                    "-ar", "24000", "-ac", "1", "-b:a", "48k", hedef], check=True)


def sure(yol):
    r = subprocess.run([FFPROBE, "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", yol],
                       capture_output=True, text=True, check=True)
    return round(float(r.stdout.strip()), 2)


def sureleri_yaz(anahtarlar):
    s = {}
    for k in anahtarlar:
        yol = os.path.join(OUT, k + ".mp3")
        if os.path.exists(yol) and FFPROBE:
            try:
                s[k] = sure(yol)
            except Exception as e:
                print(f"ölçülemedi {k}: {e}")
    satirlar = ",\n".join(f"  {json.dumps(k)}: {v}" for k, v in sorted(s.items()))
    with open(SURELER, "w", encoding="utf-8", newline="\n") as f:
        f.write("/* gen_voice.py yazar; elle değiştirme. Anlatıcı cümlelerinin süresi (saniye). */\n")
        f.write("window.SES_SURE = {\n" + satirlar + "\n};\n")
    return s


async def main():
    with open(METIN, encoding="utf-8") as f:
        hepsi = json.load(f)
    os.makedirs(OUT, exist_ok=True)
    try:
        with open(KAYIT, encoding="utf-8") as f:
            eski = json.load(f)
    except Exception:
        eski = {}
    yeniden = "--hepsi" in sys.argv
    yapilacak = [k for k, v in hepsi.items()
                 if yeniden or eski.get(k) != v or not os.path.exists(os.path.join(OUT, k + ".mp3"))]
    if "--liste" in sys.argv:
        for k, v in hepsi.items():
            print(("YENİ " if k in yapilacak else "     ") + f"{k:20} {v}")
        return
    if yapilacak and (edge_tts is None or not FFMPEG):
        sys.exit("edge-tts ya da ffmpeg yok: python3 -m pip install edge-tts ; ffmpeg kurun")
    for k in yapilacak:
        ham = os.path.join(OUT, f".{k}.ham.mp3")
        await kaydet(hepsi[k], ham)
        kirp(ham, os.path.join(OUT, k + ".mp3"))
        try:
            os.remove(ham)
        except OSError:
            pass
        eski[k] = hepsi[k]
        with open(KAYIT, "w", encoding="utf-8") as f:
            json.dump(eski, f, ensure_ascii=False, indent=1)
        print(f"kaydedildi  {k:20} {hepsi[k]}")
    s = sureleri_yaz(list(hepsi.keys()))
    print(f"tamam: {len(hepsi)} cümle, {len(yapilacak)} yeni kayıt, {len(s)} süre (toplam {sum(s.values()):.1f} sn)")


if __name__ == "__main__":
    asyncio.run(main())
