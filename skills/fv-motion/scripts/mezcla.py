"""Música original + efectos en cada movimiento + voz. Todo se sintetiza en tu equipo: sin derechos de terceros. Sale assets/mix.wav a -14 LUFS."""
import json, os, re, subprocess
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt
SR = 48000
lp = lambda x, f, o=2: sosfilt(butter(o, f, fs=SR, output="sos"), x); hp = lambda x, f, o=2: sosfilt(butter(o, f, "high", fs=SR, output="sos"), x)
tt = lambda d: np.arange(int(d * SR)) / SR; saw = lambda f, t, d=0: 2 * ((f * (1 + d) * t) % 1) - 1; mid = lambda m: 440 * 2 ** ((m - 69) / 12)
ESTILOS = {  # bpm, acordes (bajo, notas), brillo, batería 0-1
    "energia": (116, [(45, [57, 60, 64, 67]), (41, [57, 60, 65, 69]), (48, [55, 60, 64, 67]), (43, [55, 59, 62, 67])], 1.0, 1.0),
    "alegre": (108, [(48, [60, 64, 67, 71]), (45, [57, 60, 64, 67]), (41, [57, 60, 65, 69]), (43, [59, 62, 65, 67])], .9, .85),
    "calma": (86, [(41, [57, 60, 64, 69]), (43, [55, 59, 62, 67]), (45, [57, 60, 64, 67]), (48, [55, 60, 64, 67])], .5, .35)}

def efectos():
    r = np.random.default_rng(3); N = lambda t: r.standard_normal(len(t)); F = {}
    t = tt(.42); u = t / .42; n = N(t); F["whoosh"] = sum(lp(hp(n, f), f * 2.2) * np.exp(-((u - c) / .2) ** 2) for f, c in ((400, .3), (1100, .5), (2600, .68)))
    t = tt(.7); F["boom"] = np.sin(2 * np.pi * (42 * t + 8 * (1 - np.exp(-16 * t)))) * np.exp(-5 * t) + .35 * lp(N(t), 900) * np.exp(-14 * t)
    t = tt(.5); F["impact"] = lp(N(t), 2600) * np.exp(-17 * t) + .8 * np.sin(2 * np.pi * (70 * t + 5 * (1 - np.exp(-22 * t)))) * np.exp(-8 * t)
    t = tt(.13); F["pop"] = np.sin(2 * np.pi * (380 * t + 1900 * t * t)) * np.exp(-24 * t)
    t = tt(.045); F["tec"] = hp(N(t), 2500) * np.exp(-130 * t)
    t = tt(1.0); F["ding"] = sum(a * np.sin(2 * np.pi * q * t) * np.exp(-d * t) for q, a, d in ((1318.5, 1, 6), (1976, .6, 7), (2637, .35, 9)))
    t = tt(1.4); F["chime"] = sum(np.where(t > i * .06, np.sin(2 * np.pi * q * (t - i * .06)) * np.exp(-5 * np.maximum(t - i * .06, 0)), 0) for i, q in enumerate((1046.5, 1318.5, 1568, 2093)))
    t = tt(1.2); F["riser"] = (hp(N(t), 900) * .5 + np.sin(2 * np.pi * (180 * t + 260 * t ** 2.4))) * (t / 1.2) ** 2.6
    t = tt(1.1); F["aire"] = lp(hp(N(t), 500), 2600) * np.sin(np.pi * t / 1.1) ** 2
    return {k: x / np.abs(x).max() for k, x in F.items()}

def crear(D, g, tiempos):
    """tiempos = {dur, cortes:[inicio de cada escena], golpes:[segundo del golpe], pops:[segundos], lluvia:[(a,b)], boton: s|None}"""
    DUR = tiempos["dur"]; N = int(DUR * SR) + SR; S, H = tiempos["cortes"], tiempos["golpes"]; est = g.get("musica", "energia"); P = lambda f: os.path.join(D, f)
    def put(b, x, t, k=1., pan=0.):
        i = int(t * SR)
        if i < 0: x = x[-i:]; i = 0
        n = min(len(x), N - i)
        if n > 0: b[i:i + n, 0] += x[:n] * k * min(1, 1 - pan); b[i:i + n, 1] += x[:n] * k * min(1, 1 + pan)
    dr = np.zeros((N, 2)); ml = np.zeros((N, 2)); kt = []
    if est in ESTILOS:
        bpm, PR, br, bat = ESTILOS[est]; beat = 60 / bpm; ref = H[0] if H else .1; t0 = ref - np.ceil(ref / beat) * beat; r = np.random.default_rng(5)
        t = tt(.32); kick = np.sin(2 * np.pi * (48 * t + 3 * (1 - np.exp(-34 * t)))) * np.exp(-9 * t) + .2 * np.exp(-220 * t) * r.standard_normal(len(t))
        t = tt(.22); clap = hp(r.standard_normal(len(t)), 1100) * (np.exp(-26 * t) + .7 * np.exp(-90 * np.abs(t - .012))) * .5; t = tt(.05); hat = hp(r.standard_normal(len(t)), 7500) * np.exp(-75 * t); t = tt(.16); oh = hp(r.standard_normal(len(t)), 6500) * np.exp(-20 * t)
        def pluck(m, d=.3): t = tt(d); f = mid(m); return lp(saw(f, t) + saw(f, t, .006) + .6 * saw(f * 2, t, -.004), 1200 + 1500 * br) * np.exp(-13 * t) * .3
        def bass(m, d): t = tt(d); f = mid(m - 12); return (lp(saw(f, t) + .5 * saw(f, t, .005), 420) + .7 * np.sin(2 * np.pi * f * t)) * np.minimum(1, (d - t) * 60) * np.minimum(1, t * 300) * .5
        def chord(ms, d): t = tt(d); return lp(sum(saw(mid(m), t, q) + saw(mid(m), t, -q) for m in ms for q in (.003, .007)), 700 + 900 * br) * np.minimum(1, t * 8) * np.minimum(1, (d - t) * 12) * .06
        def lead(m, d=.2): t = tt(d); f = mid(m); return lp(np.sign(np.sin(2 * np.pi * f * t)) + saw(f, t, .005), 4200) * np.exp(-9 * t) * .16
        MEL = [76, None, 74, 76, None, 72, None, 74, None, 76, None, 79, None, 76, 74, None]
        def nivel(x):                              # la energía sube con cada golpe y descansa al empezar una escena
            i = max(0, int(np.searchsorted(S, x, "right")) - 1); ult = i >= len(S) - 1
            return 3 if (ult and x >= S[-1]) or 0 <= x - H[i] < 4 * beat else 2 if x >= H[i] or i % 2 else 1
        k = 0
        while (x := t0 + k * beat / 4) <= DUR:
            if x >= 0:
                e = nivel(x) if bat > .5 else 1; st = k % 16; root, ch = PR[(k // 16) % 4]
                if st % 4 == 0 and (e > 1 or st % 8 == 0): put(dr, kick, x, (.95 if e > 1 else .6) * bat); kt.append(x)
                if e >= 2 and st in (4, 12): put(dr, clap, x, .6 * bat)
                if st % 4 == 2: put(dr, oh if e > 1 else hat, x, .16 * bat, .2)
                if e >= 2: put(dr, hat, x, (.12 + .07 * (st % 2 == 0)) * bat, -.25 + .5 * (k % 2)); 
                if e >= 2 and st in (0, 3, 6, 8, 11, 14): put(ml, bass(root, beat * .62), x, .62)
                elif e < 2 and st % 2 == 0: put(ml, bass(root, beat * .4), x, .36)
                if st == 0: put(ml, chord(ch, beat * 4), x, 1.1 if e >= 2 else .8)
                put(ml, pluck(ch[[0, 2, 1, 3, 2, 1, 3, 0][st % 8]] + 12 * (st % 4 == 2)), x, .5 if e >= 2 else .32, .5 * np.sin(k))
                if e >= 3 and MEL[st]: put(ml, lead(MEL[st] + (0, -3, 0, -2)[(k // 16) % 4] * (st > 7)), x, .8)
            k += 1
        pump = np.ones(N); ev = 1 - .62 * bat * np.exp(-np.arange(int(.3 * SR)) / SR * 13)
        for x in kt: i = int(x * SR); n = min(len(ev), N - i); pump[i:i + n] = np.minimum(pump[i:i + n], ev[:n])
        mus = ml * pump[:, None] + dr * .75
        for h in H: i, j = int(max(0, h - .14) * SR), int(max(0, h - .01) * SR); mus[i:j] *= .15     # silencio corto antes del golpe
        mus /= max(np.abs(mus).max(), 1e-6)
    elif est in (None, "", "ninguna"): mus = np.zeros((N, 2))
    else:                                          # música propia del emprendedor (ruta a su archivo)
        w = P("assets/_mus.wav"); subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-stream_loop", "-1", "-i", P(est), "-t", f"{DUR + 1:.2f}", "-ar", str(SR), "-ac", "2", w], check=True); x = wavfile.read(w)[1] / 32768; os.remove(w); mus = np.zeros((N, 2)); n = min(N, len(x)); mus[:n] = x[:n]; mus /= max(np.abs(mus).max(), 1e-6)
    FX = efectos(); fx = np.zeros((N, 2)); E = lambda n, t, db, p=0: put(fx, FX[n], t, 10 ** (db / 20), p)
    for i, s in enumerate(S):
        if i: E("whoosh", s - .2, -11, (-.3, .3)[i % 2])
        else: E("boom", .02, -10); E("aire", .1, -15)
    for h in H:
        L = min(h - .02, 1.0)
        if L > .15: put(fx, FX["riser"][-int(L * SR):], h - L, 10 ** (-19 / 20))
        E("boom", h, -8); E("impact", h, -14); E("chime", h + .05, -17)
    for i, p in enumerate(tiempos.get("pops", [])): E("pop", p, -15, (-.4, .4)[i % 2])
    for a, b in tiempos.get("lluvia", []):
        for i, x in enumerate(np.arange(a, b, .13)): E("tec", x, -17, (-.5, .5)[i % 2])
    if tiempos.get("boton"): E("pop", tiempos["boton"], -12); E("ding", tiempos["boton"] + .15, -14)
    E("chime", DUR - 1.2, -16)
    v = hp(wavfile.read(P("assets/voz.wav"))[1].astype(float) / 32768, 75); vo = np.zeros(N); n = min(N, len(v)); vo[:n] = v[:n]; vo /= np.abs(vo).max() / .75
    env = np.clip(lp(np.abs(vo), 7, 1) / .07, 0, 1); fade = np.ones(N); a = int((DUR - .9) * SR); fade[a:] = np.clip(1 - np.arange(N - a) / SR / .9, 0, 1)
    m = vo[:, None] + mus * .34 * (1 - .62 * env)[:, None] * fade[:, None] + fx * .55 * (1 - .5 * env)[:, None] * fade[:, None]; m = np.tanh(m * 1.05)[:int(DUR * SR)]
    wavfile.write(P("assets/_pre.wav"), SR, (m * .95 * 32767).astype(np.int16)); out = P("assets/mix.wav")
    r = subprocess.run(["ffmpeg", "-y", "-hide_banner", "-i", P("assets/_pre.wav"), "-af", "loudnorm=I=-14:TP=-1.5:LRA=9,aresample=48000", "-ar", "48000", out], capture_output=True, text=True); assert r.returncode == 0, r.stderr[-400:]
    os.remove(P("assets/_pre.wav")); q = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", out, "-af", "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True).stderr
    lufs = re.findall(r"I:\s+(-?[\d.]+) LUFS", q)[-1]; pico = re.findall(r"Peak:\s+(-?[\d.]+)", q)[-1]
    print(f"Mezcla lista: {lufs} LUFS · pico {pico} dB · música «{est}»")
