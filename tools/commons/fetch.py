"""Temporary helper: downloads Wikimedia Commons pictures on GitHub's servers.

job.json {"mode": "sheets"}: downloads every candidate in candidates.json (330 px) and writes
comparison sheets to results/sheets/. {"mode": "final"}: downloads the pictures chosen in
selection.json (960 px) to results/final/.
"""
import json, os, subprocess, sys, time
from io import BytesIO
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
UA = "TrainingAppImageFetch/1.0 (exercise app; images used under their Commons licences)"
job = json.load(open(os.path.join(HERE, "job.json")))
out = os.path.join(HERE, "results", job["mode"])
os.makedirs(out, exist_ok=True)


def sized(url, px):
    """Commons thumbnail URL at a standard width."""
    url = url.split("?")[0].replace("https://thumb.wikimedia.org/", "https://upload.wikimedia.org/")
    if "/thumb/" not in url:
        return url
    head, name = url.rsplit("/", 1)
    return f"{head}/{px}px-{name.split('px-', 1)[1]}"


def fetch(url):
    for attempt in range(6):
        r = subprocess.run(["curl", "-s", "-L", "-m", "60", "-A", UA, "-w", "\n%{http_code}", url], capture_output=True)
        body, _, code = r.stdout.rpartition(b"\n")
        time.sleep(1)
        if code == b"200":
            try:
                return Image.open(BytesIO(body)).convert("RGB")
            except Exception:
                return None
        if code == b"429":
            time.sleep(20 * (attempt + 1))
            continue
        print("http", code, url, file=sys.stderr)
        return None
    return None


if job["mode"] == "sheets":
    cands = json.load(open(os.path.join(HERE, "candidates.json")))
    names = json.load(open(os.path.join(HERE, "names.json")))
    font = ImageFont.load_default(size=15)
    small = ImageFont.load_default(size=13)
    keys = [k for k in cands if cands[k]]
    COLS, CW, CH, ROWS = 5, 260, 200, 3
    for s in range(0, len(keys), ROWS):
        chunk = keys[s:s + ROWS]
        sheet = Image.new("RGB", (COLS * CW, len(chunk) * (CH + 26)), "white")
        d = ImageDraw.Draw(sheet)
        for r, key in enumerate(chunk):
            y = r * (CH + 26)
            d.text((4, y + 4), f"{key}: {names.get(key, '')}", fill="black", font=font)
            for i, c in enumerate(cands[key][:COLS]):
                im = fetch(sized(c["thumb"], 330))
                if im is None:
                    continue
                im.thumbnail((CW - 8, CH - 6))
                sheet.paste(im, (i * CW + 4, y + 24))
                d.rectangle([i * CW + 4, y + 24, i * CW + 24, y + 42], fill="yellow")
                d.text((i * CW + 9, y + 25), str(i), fill="black", font=small)
        sheet.save(os.path.join(out, f"sheet_{s // ROWS:02d}.jpg"), quality=82)
        print("sheet", s // ROWS, chunk, flush=True)
else:
    sel = json.load(open(os.path.join(HERE, "selection.json")))
    for key, c in sel.items():
        im = fetch(sized(c["thumb"], 960)) or fetch(c["url"])
        if im is None:
            print("failed", key, file=sys.stderr)
            continue
        im.thumbnail((960, 960))
        im.save(os.path.join(out, f"{key}.jpg"), quality=85)
        print("saved", key, flush=True)
