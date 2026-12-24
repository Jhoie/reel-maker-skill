#!/usr/bin/env python3
"""Reel maker engine. Claude runs these for you.

  check                              are all the tools installed?
  demo  phone|cartoon|board|captions [OUT.mp4]   render a feature's example
  new   REEL [--like FEATURE]        start a reel folder (from an example's scenes)
  voice RECORDING REEL [--cut 12.4-15.1 ...] [--speed 1.05] [--keep-pauses]
                                     tidy a voiceover -> voice.wav, mouth.js
  words REEL [--model small] [--hint "names, jargon"]    when each word is said -> words.js
  clip  VIDEO REEL NAME [--start 2.5] [--seconds 6]      prepare footage -> clips/NAME
  stills REEL T1 T2 ... [--out board.jpg]                quick look at some moments
  render REEL OUT.mp4 [--from A --to B]                  the finished video (never overwrites)
"""
import argparse, json, os, re, shutil, subprocess, sys, tempfile, warnings, wave
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
ENGINE = ROOT / "engine"
VENV_PY = ROOT / ".tools" / "venv" / ("Scripts/python.exe" if os.name == "nt" else "bin/python")
if __name__ == "__main__" and VENV_PY.exists() and Path(sys.prefix).resolve() != (ROOT / ".tools" / "venv").resolve():
    sys.exit(subprocess.call([str(VENV_PY), __file__, *sys.argv[1:]]))  # use the installed tools

W, H, FPS, SR = 1080, 1920, 30, 44100
FEATURES = {"phone": "phone-effect", "cartoon": "cartoon-explainer", "board": "board-explainer", "captions": "captions"}
FONTS = ("https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;700&family=JetBrains+Mono:wght@500;700"
         "&family=Bricolage+Grotesque:opsz,wght@12..96,600;12..96,800&family=Space+Mono:wght@400;700&family=Caveat:wght@700"
         "&family=Inter:wght@400..800&family=Instrument+Serif:ital@0;1&display=block")
FONT_NAMES = ["700 50px 'Space Grotesk'", "700 50px 'JetBrains Mono'", "800 50px 'Bricolage Grotesque'", "600 50px 'Bricolage Grotesque'",
              "700 50px 'Space Mono'", "700 50px Caveat", "450 50px Inter", "800 50px Inter", "italic 400 50px 'Instrument Serif'"]

# ---------------------------------------------------------------- tools
_FF = None
def ff(name="ffmpeg"):
    global _FF
    if _FF is None:
        a, b = shutil.which("ffmpeg"), shutil.which("ffprobe")
        if not (a and b):
            try:
                warnings.filterwarnings("ignore", message=".*OpenSSL.*")  # harmless note on older Macs
                from static_ffmpeg import run
                print("  getting ffmpeg ready (the first time, this downloads it)...", flush=True)
                a, b = run.get_or_fetch_platform_executables_else_raise()
            except ImportError:
                sys.exit("ffmpeg is missing. Run setup/install.py again.")
        _FF = {"ffmpeg": a, "ffprobe": b}
    return _FF[name]

def run(*cmd, **kw):
    r = subprocess.run([str(c) for c in cmd], capture_output=True, text=True, **kw)
    if r.returncode: sys.exit(f"{Path(str(cmd[0])).name} failed:\n{r.stderr[-1500:]}")
    return r

def browser(p):
    args = ["--hide-scrollbars", "--allow-file-access-from-files"]
    errors = []
    for opts in ({"channel": "chrome"}, {}):  # your own Chrome if you have it, else the one the installer fetched
        try: return p.chromium.launch(headless=True, args=args, **opts)
        except Exception as e: errors.append(str(e).splitlines()[0])
    sys.exit("No browser to draw with. Run setup/install.py again.\n" + "\n".join(errors))

# ---------------------------------------------------------------- reel folder
def settings(reel):
    f = Path(reel) / "reel.json"
    if not f.exists(): sys.exit(f"{f} not found. Start with: reel.py new {reel}")
    s = json.loads(f.read_text(encoding="utf-8")); v = Path(reel) / "voice.wav"
    if not s.get("seconds"):
        if not v.exists(): sys.exit("Set \"seconds\" in reel.json, or add a voiceover first.")
        with wave.open(str(v)) as w: s["seconds"] = w.getnframes() / w.getframerate() + 0.2
    return s

def page(reel, out):
    """One web page that knows how to draw every frame of this reel."""
    reel = Path(reel).resolve(); js = []
    clips = {d.name: len(list(d.glob("*.jpg"))) for d in sorted((reel / "clips").glob("*")) if d.is_dir()}
    if (ROOT / "my-style" / "style.js").exists() and not os.environ.get("REEL_PLAIN"): js.append(ROOT / "my-style" / "style.js")
    js += [ENGINE / f"{n}.js" for n in ("core", "captions", "board", "cartoon", "phone")]
    js += [reel / n for n in ("words.js", "mouth.js") if (reel / n).exists()] + [reel / "scenes.js"]
    out.write_text(f"""<!DOCTYPE html><html><head><meta charset="utf-8"><base href="{reel.as_uri()}/">
<link href="{FONTS}" rel="stylesheet"><link href="{(ENGINE / 'page.css').as_uri()}" rel="stylesheet"></head>
<body><div id="root"></div><script>window.CLIPS={json.dumps(clips)};</script>
{''.join(f'<script src="{p.as_uri()}"></script>' for p in js)}</body></html>""", encoding="utf-8")
    return out

def _draw(job):
    html, jobs = job
    from playwright.sync_api import sync_playwright
    with sync_playwright() as p:
        b = browser(p); pg = b.new_page(viewport={"width": W, "height": H}); errs = []
        pg.on("pageerror", lambda e: errs.append(str(e)))
        pg.goto(Path(html).as_uri(), wait_until="load")
        if errs: b.close(); return "error in the scenes: " + errs[0]
        for attempt in range(3):  # a shaky connection must not leave some frames in a different font
            missing = pg.evaluate("fs=>Promise.all(fs.map(f=>document.fonts.load(f).then(r=>r.length?null:f,()=>f))).then(r=>r.filter(Boolean))", FONT_NAMES)
            if not missing: break
            pg.wait_for_timeout(1500); pg.reload(wait_until="load")
        if missing: print("note: fonts not loaded (no internet?), using plain ones:", ", ".join(missing))
        cdp = pg.context.new_cdp_session(pg); import base64
        cdp.send("Emulation.setDeviceMetricsOverride", {"width": W, "height": H, "deviceScaleFactor": 1, "mobile": False})  # exact frame size in every browser version
        for t, out in jobs:
            try: pg.evaluate("t=>Reel.render(t)", t)
            except Exception as e: b.close(); return f"at {t:.2f}s: {str(e).splitlines()[0]}"
            r = cdp.send("Page.captureScreenshot", {"format": "jpeg", "quality": 95, "clip": {"x": 0, "y": 0, "width": W, "height": H, "scale": 1}})
            Path(out).write_bytes(base64.b64decode(r["data"]))
        b.close()
    return None

def draw(reel, jobs, tmp):
    from concurrent.futures import ProcessPoolExecutor
    html = page(reel, Path(tmp) / "page.html"); n = max(1, min((os.cpu_count() or 4) - 1, 7, len(jobs)))
    with ProcessPoolExecutor(n) as ex:
        bad = [e for e in ex.map(_draw, [(str(html), jobs[k::n]) for k in range(n)]) if e]
    if bad: sys.exit("Could not draw the reel. " + bad[0])

# ---------------------------------------------------------------- sound
def read_audio(path, sr=SR, stereo=False):
    import numpy as np
    r = subprocess.run([ff(), "-v", "error", "-i", str(path), "-f", "f32le", "-ac", "2" if stereo else "1", "-ar", str(sr), "-"], capture_output=True)
    if r.returncode: sys.exit(f"could not read the sound in {path}:\n{r.stderr.decode()[-600:]}")
    x = np.frombuffer(r.stdout, np.float32).astype(float)
    return x.reshape(-1, 2) if stereo else x

def write_wav(path, x):
    import numpy as np
    with wave.open(str(path), "wb") as w:
        w.setnchannels(1 if x.ndim == 1 else 2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(x, -1, 1) * 32767).astype(np.int16).tobytes())

def lufs(path):
    e = subprocess.run([ff(), "-hide_banner", "-nostats", "-i", str(path), "-af", "ebur128=framelog=quiet", "-f", "null", "-"], capture_output=True, text=True).stderr
    m = re.findall(r"I:\s+(-?[\d.]+) LUFS", e); return float(m[-1]) if m else -70.0

def mix(reel, s, out):
    """voice + quiet music (dips while the voice talks) + small sounds. Returns the ffmpeg master filter, or None if silent."""
    import numpy as np; sys.path.insert(0, str(ENGINE)); import music as M
    n = int(s["seconds"] * SR); v = np.zeros(n); vf = Path(reel) / "voice.wav"; talk = vf.exists()
    if talk: x = read_audio(vf)[:n]; v[:len(x)] = x
    rms = lambda x: float(np.sqrt(np.mean(x[np.abs(x) > 1e-4] ** 2))) if (np.abs(x) > 1e-4).any() else 1e-9
    def smooth(x, sec): k = int(sec * SR); return np.convolve(np.pad(x, k, "edge"), np.ones(k) / k, "same")[k:-k]
    ref = rms(v) if talk else .1; total = np.repeat(v[:, None], 2, 1); m = s.get("music")
    if m:
        gain = ref * 10 ** (-m.get("under", 21) / 20) if talk else ref
        dip = 1 - .5 * np.clip(smooth(np.sqrt(np.maximum(smooth(v ** 2, .06), 0)), .2) / (np.percentile(np.abs(v[np.abs(v) > 1e-3]), 75) + 1e-9), 0, 1) if talk else np.ones(n)
        for a, b in m.get("during") or [[0, s["seconds"]]]:
            i, j = int(a * SR), min(n, int(b * SR)); d = (j - i) / SR
            if d <= 0: continue
            st = m.get("style", "keys"); f = Path(reel) / st
            if st not in M.STYLES and not f.exists(): sys.exit(f"music style must be {', '.join(M.STYLES)}, or a sound file inside the reel folder (got {st})")
            y = read_audio(f, stereo=True) if f.exists() else M.bed(st, d + .1, [q - a for q in m.get("lift", []) if a <= q < b])
            y = np.resize(y, (j - i, 2)) if len(y) < j - i else y[:j - i].copy()
            y *= gain / rms(y) * dip[i:j, None]
            q = min(int(.03 * SR), len(y)); y[:q] *= np.linspace(0, 1, q)[:, None]; q = min(int(.6 * SR), len(y)); y[-q:] *= np.linspace(1, 0, q)[:, None]
            total[i:j] += y
    peak = np.percentile(np.abs(v[np.abs(v) > 1e-3]), 99) if talk else .35
    for k in s.get("sounds", []):
        name, t = k[0], k[1]
        if name not in M.SOUNDS: sys.exit(f"sound must be one of {', '.join(M.SOUNDS)} (got {name})")
        f, g = M.SOUNDS[name]; x = f(); i = int(t * SR); x = x[:max(0, n - i)]; total[i:i + len(x)] += (x * g * peak * (k[2] if len(k) > 2 else 1))[:, None]
    if np.abs(total).max() < 1e-4: return None
    q = int(.05 * SR); total[-q:] *= np.linspace(1, 0, q)[:, None]
    write_wav(out, total / np.abs(total).max() * .89)
    return f"volume={-14 - lufs(out):.2f}dB,alimiter=limit=0.84:attack=5:release=60:level=disabled"  # one fixed gain + gentle limiter

# ---------------------------------------------------------------- commands
def cmd_check(a):
    ok = True
    def row(name, good, hint=""):
        nonlocal ok; ok &= bool(good); print(("  ok      " if good else "  MISSING ") + name + ("" if good else f"   {hint}"))
    print("Reel maker check")
    for mod, name in (("numpy", "numpy"), ("scipy", "scipy"), ("soundfile", "soundfile"), ("PIL", "pillow"), ("faster_whisper", "faster-whisper (hears your words)"), ("playwright", "playwright (draws the animations)")):
        try: __import__(mod); row(name, True)
        except Exception: row(name, False, "run the installer again")
    try: subprocess.run([ff(), "-version"], capture_output=True, check=True); row("ffmpeg (makes the video)", True)
    except (Exception, SystemExit): row("ffmpeg (makes the video)", False, "run the installer again")
    try:
        from playwright.sync_api import sync_playwright
        with sync_playwright() as p: browser(p).close()
        row("browser", True)
    except (Exception, SystemExit): row("browser", False, "install Google Chrome, or run the installer again")
    print("Everything is ready." if ok else "Something is missing, see above."); return 0 if ok else 1

def cmd_new(a):
    d = Path(a.reel)
    if (d / "scenes.js").exists(): sys.exit(f"{d} already has a reel in it; pick a new folder")
    d.mkdir(parents=True, exist_ok=True)
    if a.like: shutil.copytree(ROOT / "skills" / FEATURES[a.like] / "example", d, dirs_exist_ok=True)
    else:
        (d / "reel.json").write_text('{\n  "music": {"style": "keys", "under": 21},\n  "sounds": []\n}\n')
        (d / "scenes.js").write_text("Reel.scenes=[\n  {at:0, draw:t=>Board.scene(()=>Board.headline(t,[[0,'Your *first*|scene']]))},\n];\n")
    print("created", d)

def cmd_voice(a):
    """Trim the ends, shorten long pauses, speed up slightly (pitch kept). No EQ or compression: it should still sound like you."""
    import numpy as np
    d = Path(a.reel); d.mkdir(parents=True, exist_ok=True); y = read_audio(a.recording, SR); cuts = []
    for c in a.cut or []:
        q = [float(z) for z in c.split("-")]
        if len(q) != 2 or q[1] <= q[0]: sys.exit(f"--cut wants START-END in seconds, like 12.4-15.1 (got {c})")
        cuts.append((q[0], q[1]))
    h = int(.01 * SR); n = len(y) // h
    if not n: sys.exit("the recording is empty")
    db = 20 * np.log10(np.sqrt(np.mean(y[:n * h].reshape(n, h) ** 2, 1)) + 1e-9)
    loud = np.percentile(db, 90); quiet = db < min(loud - 24, max(np.percentile(db, 5) + 8, loud - 38)); runs = []; i = 0
    while i < n:
        if quiet[i]:
            j = i
            while j < n and quiet[j]: j += 1
            if runs and i - runs[-1][1] < 6: runs[-1][1] = j
            else: runs.append([i, j])
            i = j
        else: i += 1
    end = len(y) / SR; tightened = 0
    for p, q in runs:
        p, q = p / 100, q / 100; L = q - p
        if p < .02: cuts.append((0, max(0, q - .06)))
        elif q > end - .05: cuts.append((min(end, p + .12), end))
        elif not a.keep_pauses and L > .24:
            keep = .20 if L > .5 else .14; c = (p + q) / 2; cuts.append((c - (L - keep) / 2, c + (L - keep) / 2)); tightened += 1
    keep = []; at = 0.
    for p, q in sorted(cuts):
        if p > at + .02: keep.append((at, p))
        at = max(at, q)
    if at < end - .02: keep.append((at, end))
    f = int(.008 * SR); parts = []
    for p, q in keep:
        x = y[int(p * SR):int(q * SR)].copy()
        if len(x) > 2 * f: x[:f] *= np.linspace(0, 1, f); x[-f:] *= np.linspace(1, 0, f)
        parts.append(x)
    if not parts: sys.exit("nothing left after the cuts")
    with tempfile.TemporaryDirectory() as t:
        w = Path(t) / "v.wav"; x = np.concatenate(parts); write_wav(w, x / max(1, np.abs(x).max()))
        run(ff(), "-v", "error", "-y", "-i", w, "-af", f"highpass=f=60:poles=1,atempo={a.speed}", "-ar", SR, "-ac", 1, d / "voice.wav")
    v = read_audio(d / "voice.wav"); k = SR / FPS; m = np.array([np.sqrt(np.mean(v[int(i * k):int((i + 1) * k)] ** 2) + 1e-12) for i in range(int(len(v) / k))])
    m = m / np.percentile(m, 90); (d / "mouth.js").write_text("window.MOUTH=" + json.dumps([round(float(z), 2) for z in np.where(m < .13, 0, np.minimum(1.2, m))]) + ";")
    print(f"voice.wav: {end:.1f}s -> {len(v) / SR:.1f}s, {tightened} pauses shortened, {keep[0][0]:.2f}s trimmed from the start"); print("next: reel.py words", d)

def cmd_words(a):
    from faster_whisper import WhisperModel
    d = Path(a.reel); f = d / "voice.wav"
    if not f.exists(): sys.exit("no voice.wav yet; run: reel.py voice RECORDING " + a.reel)
    print("listening (the first time, this downloads the speech model)...")
    seg, _ = WhisperModel(a.model, device="cpu", compute_type="int8").transcribe(read_audio(f, 16000).astype("float32"), word_timestamps=True, condition_on_previous_text=False, initial_prompt=a.hint)
    w = [[round(x.start, 2), round(x.end, 2), x.word.strip()] for s in seg for x in s.words]
    (d / "words.js").write_text("window.WORDS=[\n" + ",\n".join(json.dumps(x, ensure_ascii=False) for x in w) + "\n];\n", encoding="utf-8")
    print(" ".join(f"[{x[0]:.2f}]{x[2]}" for x in w)); print(f"{len(w)} words -> {d / 'words.js'}  (fix any misheard word in that file)")

def cmd_clip(a):
    if not re.fullmatch(r"[A-Za-z0-9_-]+", a.name): sys.exit("clip names use letters, numbers, - and _ only")
    out = Path(a.reel) / "clips" / a.name
    if out.exists() and any(out.iterdir()): sys.exit(f"clip '{a.name}' is already there; pick another name")
    if not Path(a.video).is_file(): sys.exit(f"{a.video} not found")
    info = json.loads(run(ff("ffprobe"), "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=color_transfer", "-of", "json", a.video).stdout)
    if not info.get("streams"): sys.exit(f"no video in {a.video}")
    if info["streams"][0].get("color_transfer") in ("arib-std-b67", "smpte2084"): print("note: this is an HDR video, so colours may look a little washed out. On iPhone: Settings > Camera > Record Video > turn off HDR Video.")
    out.mkdir(parents=True)
    run(ff(), "-v", "error", *(["-ss", a.start] if a.start else []), "-i", a.video, *(["-t", a.seconds] if a.seconds else []), "-an",
        "-vf", f"scale={W}:{H}:force_original_aspect_ratio=increase,crop={W}:{H},fps={FPS}", "-q:v", 3, out / "%04d.jpg")
    n = len(list(out.glob("*.jpg"))); print(f"clips/{a.name}: {n} frames ({n / FPS:.1f}s). The original video was not changed.")

def cmd_stills(a):
    from PIL import Image
    s = settings(a.reel); ts = [min(t, s["seconds"] - .01) for t in a.times]
    with tempfile.TemporaryDirectory() as tmp:
        jobs = [(t, f"{tmp}/{i:03d}.jpg") for i, t in enumerate(ts)]; draw(a.reel, jobs, tmp)
        c = min(6, len(jobs)); w, h = a.width, a.width * H // W; b = Image.new("RGB", (c * (w + 8) + 8, -(-len(jobs) // c) * (h + 8) + 8), "white")
        for i, (_, f) in enumerate(jobs): b.paste(Image.open(f).resize((w, h), Image.LANCZOS), (8 + i % c * (w + 8), 8 + i // c * (h + 8)))
        out = Path(a.out or Path(a.reel) / "stills.jpg"); b.save(out, quality=90)
    print("saved", out)

def cmd_render(a):
    out = Path(a.out)
    if out.exists(): sys.exit(f"{out} already exists; use a new name so nothing is lost")
    if not out.parent.exists(): sys.exit(f"folder {out.parent} does not exist")
    s = settings(a.reel); n = round(s["seconds"] * FPS); f0, f1 = round((a.start or 0) * FPS), min(n, round(a.end * FPS)) if a.end else n
    if f1 <= f0: sys.exit("nothing to render: check --from and --to")
    with tempfile.TemporaryDirectory() as tmp:
        wav = Path(tmp) / "mix.wav"; master = mix(a.reel, s, wav)
        print(f"drawing {f1 - f0} frames..."); draw(a.reel, [(i / FPS, f"{tmp}/f_{i - f0:05d}.jpg") for i in range(f0, f1)], tmp)
        snd = ["-ss", f0 / FPS, "-i", wav, "-af", master, "-c:a", "aac", "-b:a", "256k", "-ar", SR] if master else []
        part = Path(tmp) / "out.mp4"
        run(ff(), "-v", "error", "-framerate", FPS, "-i", f"{tmp}/f_%05d.jpg", *snd, "-vf", "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709",
            "-c:v", "libx264", "-crf", 18, "-preset", "fast", "-t", (f1 - f0) / FPS, "-movflags", "+faststart", part)
        shutil.move(str(part), out)
    print("done:", out)

def cmd_demo(a):
    ex = ROOT / "skills" / FEATURES[a.feature] / "example"; a.reel, a.out, a.start, a.end = str(ex), a.out or f"{a.feature}-demo.mp4", None, None
    cmd_render(a)

def main():
    if len(sys.argv) < 2 or sys.argv[1] in ("-h", "--help", "help"): print(__doc__); return 0
    p = argparse.ArgumentParser(); sp = p.add_subparsers(dest="cmd", required=True)
    sp.add_parser("check").set_defaults(fn=cmd_check)
    q = sp.add_parser("demo"); q.add_argument("feature", choices=FEATURES); q.add_argument("out", nargs="?"); q.set_defaults(fn=cmd_demo)
    q = sp.add_parser("new"); q.add_argument("reel"); q.add_argument("--like", choices=FEATURES); q.set_defaults(fn=cmd_new)
    q = sp.add_parser("voice"); q.add_argument("recording"); q.add_argument("reel"); q.add_argument("--cut", action="append"); q.add_argument("--speed", type=float, default=1.05); q.add_argument("--keep-pauses", action="store_true"); q.set_defaults(fn=cmd_voice)
    q = sp.add_parser("words"); q.add_argument("reel"); q.add_argument("--model", default="small"); q.add_argument("--hint"); q.set_defaults(fn=cmd_words)
    q = sp.add_parser("clip"); q.add_argument("video"); q.add_argument("reel"); q.add_argument("name"); q.add_argument("--start", type=float); q.add_argument("--seconds", type=float); q.set_defaults(fn=cmd_clip)
    q = sp.add_parser("stills"); q.add_argument("reel"); q.add_argument("times", type=float, nargs="+"); q.add_argument("--out"); q.add_argument("--width", type=int, default=360); q.set_defaults(fn=cmd_stills)
    q = sp.add_parser("render"); q.add_argument("reel"); q.add_argument("out"); q.add_argument("--from", dest="start", type=float); q.add_argument("--to", dest="end", type=float); q.set_defaults(fn=cmd_render)
    a = p.parse_args(); return a.fn(a) or 0

if __name__ == "__main__": sys.exit(main())
