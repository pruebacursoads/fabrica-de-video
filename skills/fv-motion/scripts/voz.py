"""Voz del motion. Dos caminos:
   1) Voz gratis (Edge TTS): lee guion.json y crea la voz con entonación por escena.
   2) Tu propia voz: grabas el guion, lo transcribes con fv-medios y usas --propia audio.wav --palabras words.json
   Salida: assets/voz.wav, voz.json (segundo exacto de cada palabra) y lib/data.js"""
import asyncio, json, os, re, subprocess, sys
import numpy as np
from scipy.io import wavfile
SR = 48000
#            velocidad %, tono Hz, volumen dB, pausa final s
TONOS = {"gancho": (12, 20, 1, .14), "normal": (15, 4, 0, .12), "alegre": (15, 14, .5, .12), "sorpresa": (5, 18, 1.5, .18), "misterio": (6, -8, 0, .16),
         "problema": (12, -6, .3, .14), "calma": (6, -2, 0, .18), "llamado": (8, 20, 1.5, .0)}

def error(m): print("✗ " + m); sys.exit(1)

def parse(s):
    """'Pídelo por WhatsApp{Guátsap,}' -> [(visible, pronunciado)]. En la pronunciación usa _ en lugar de espacio."""
    out = []
    for tk in s.split():
        m = re.match(r"(.*?)\{(.*?)\}(\W*)$", tk)
        out.append((m[1] + m[3], m[2].replace("_", " ") + m[3]) if m else (tk, tk))
    return out

def frases(g):
    F = []
    for i, e in enumerate(g["escenas"]):
        d = e["decir"]; d = [d] if isinstance(d, (str, dict)) else d
        for k, f in enumerate(d):
            f = {"texto": f} if isinstance(f, str) else f
            tn = f.get("tono", e.get("tono", "normal"))
            if tn not in TONOS: error(f"Escena {i + 1}: el tono «{tn}» no existe. Usa: {', '.join(TONOS)}")
            F.append((i, f"e{i}_{k}", f["texto"], *TONOS[tn]))
    return F

norm = lambda q: re.sub(r"\W", "", q.lower())

def guardar(D, g, buf, dur, palabras):
    y = np.tanh(buf[:int(dur * SR)] * 1.1)
    wavfile.write(os.path.join(D, "assets/voz.wav"), SR, (y / max(np.abs(y).max(), 1e-6) * .7 * 32767).astype(np.int16))
    V = [[] for _ in g["escenas"]]
    for i, w, s, e in palabras: V[i].append([w, round(s, 3), round(e, 3)])
    json.dump({"escenas": V, "dur": round(dur, 3)}, open(os.path.join(D, "voz.json"), "w", encoding="utf-8"), ensure_ascii=False)
    print(f"Voz lista: {dur:.1f} s · {len(palabras)} palabras")
    for i, v in enumerate(V): print(f"  escena {i + 1}: {v[0][1]:.2f}-{v[-1][2]:.2f}  " + " ".join(x[0] for x in v))

async def pedir(f, voz, tmp, sem):
    import edge_tts
    _, idf, txt, r, p, v, _ = f; sp = " ".join(b for a, b in parse(txt))
    async with sem:
        for k in range(5):
            try:
                au = b""; wb = []
                async for c in edge_tts.Communicate(sp, voz, rate=f"{r:+d}%", pitch=f"{p:+d}Hz", boundary="WordBoundary").stream():
                    if c["type"] == "audio": au += c["data"]
                    elif c["type"] == "WordBoundary": wb.append((c["text"], c["offset"] / 1e7, (c["offset"] + c["duration"]) / 1e7))
                if au and wb: break
            except Exception as ex:
                if k == 4: error(f"No pude crear la voz ({type(ex).__name__}). Revisa tu internet, espera un minuto y repite.")
            await asyncio.sleep(1.5 * (k + 1))
        else: error("El servicio de voz no respondió. Espera un minuto y repite.")
    open(os.path.join(tmp, idf + ".mp3"), "wb").write(au); return idf, wb

async def gratis(D, g):
    try: import edge_tts  # noqa
    except ImportError: error("Falta la voz gratis: pip install edge-tts")
    F = frases(g); tmp = os.path.join(D, "voz"); os.makedirs(tmp, exist_ok=True); sem = asyncio.Semaphore(4)
    W = dict(await asyncio.gather(*[pedir(f, g.get("voz", "es-PE-AlexNeural"), tmp, sem) for f in F]))
    t = .12; buf = np.zeros(SR * 300); pal = []
    for i, idf, txt, r, p, v, pa in F:
        a0 = os.path.join(tmp, idf); subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", a0 + ".mp3", "-ar", str(SR), "-ac", "1", a0 + ".wav"], check=True)
        x = wavfile.read(a0 + ".wav")[1] / 32768; on = np.where(np.abs(x) > .012)[0]; a, b = max(0, on[0] - int(.015 * SR)), min(len(x), on[-1] + int(.09 * SR))
        q = int(.01 * SR); loud = np.array([np.abs(x[k:k + q]).max() > .012 for k in range(a, b, q)]); keep = np.ones(len(loud), bool); k = 0
        while k < len(loud):                       # recorta los silencios internos a 0,12 s
            if loud[k]: k += 1; continue
            e = k
            while e < len(loud) and not loud[e]: e += 1
            if e - k > 12 and e < len(loud): keep[k + 6:e - 6] = False
            k = e
        cum = np.concatenate([[0], np.cumsum(keep)]) * .01; mp = lambda tt: float(np.interp(tt - a / SR, np.arange(len(cum)) * .01, cum)); ch = []; k = 0
        while k < len(keep):
            e = k
            while e < len(keep) and keep[e] == keep[k]: e += 1
            if keep[k]: h = x[a + k * q:min(b, a + e * q)].copy(); f = min(96, len(h) // 2); h[:f] *= np.linspace(0, 1, f); h[len(h) - f:] *= np.linspace(1, 0, f); ch.append(h)
            k = e
        x = np.concatenate(ch); n = int(.008 * SR); x[:n] *= np.linspace(0, 1, n); x[-n:] *= np.linspace(1, 0, n); x *= .09 / np.sqrt((x[np.abs(x) > .01] ** 2).mean()) * 10 ** (v / 20)
        s = int(t * SR); buf[s:s + len(x)] += x; wb = W[idf]; j = 0
        for d, sp in parse(txt):
            tgt = norm(sp); acc = ""; st = None; en = None
            if not tgt: continue
            while j < len(wb) and len(acc) < len(tgt):
                if st is None: st = wb[j][1]
                acc += norm(wb[j][0]); en = wb[j][2]; j += 1
            if st is None: error(f"No pude ubicar «{d}» en la voz. Escribe cómo se pronuncia: {d}{{así}}")
            if acc != tgt: print(f"  aviso: «{d}» se oyó como «{acc}»; si suena raro escribe {d}{{pronunciación}}")
            pal.append((i, d, t + mp(st), t + mp(en)))
        t += len(x) / SR + pa
    guardar(D, g, buf, t + float(g.get("cola", 1.0)), pal)

def propia(D, g, audio, palabras):
    J = json.load(open(palabras, encoding="utf-8")); wav = os.path.join(D, "assets/_propia.wav"); subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", audio, "-ar", str(SR), "-ac", "1", wav], check=True)
    x = wavfile.read(wav)[1] / 32768; os.remove(wav); T = [(i, a) for i, _, txt, *_ in frases(g) for a, _ in parse(txt) if norm(a)]
    import difflib
    sm = difflib.SequenceMatcher(None, [norm(a) for _, a in T], [norm(w["w"]) for w in J], autojunk=False); M = {}
    for a, b, n in sm.get_matching_blocks(): M.update({a + k: b + k for k in range(n)})
    if len(M) < .6 * len(T): error(f"Tu grabación coincide solo en {len(M)} de {len(T)} palabras con el guion. Cambia «decir» para que sea lo que dijiste.")
    K = sorted(M); pal = []
    for k, (i, a) in enumerate(T):                 # las palabras mal oídas se reparten entre las vecinas
        if k in M: pal.append((i, a, J[M[k]]["s"], J[M[k]]["e"])); continue
        p = max([q for q in K if q < k], default=None); n = min([q for q in K if q > k], default=None); s0 = J[M[p]]["e"] if p is not None else 0; s1 = J[M[n]]["s"] if n is not None else s0 + .4; u = (k - (p if p is not None else -1) - 1) / max(1, (n if n is not None else len(T)) - (p if p is not None else -1) - 1)
        pal.append((i, a, s0 + (s1 - s0) * u, s0 + (s1 - s0) * min(1, u + .3)))
    buf = np.zeros(len(x) + SR * 5); buf[:len(x)] = x; guardar(D, g, buf, pal[-1][3] + float(g.get("cola", 1.0)), pal)

def crear(D, g, audio=None, palabras=None):
    if audio: propia(D, g, audio, palabras)
    else: asyncio.run(gratis(D, g))
