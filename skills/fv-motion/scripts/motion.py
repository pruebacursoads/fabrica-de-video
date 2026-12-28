#!/usr/bin/env python3
"""Videos animados sin cámara: objetos 3D, voz, música, efectos y subtítulos desde un solo guion.json.
   python motion.py nuevo  Reels/mi-motion [--ejemplo restaurante|ropa|servicio]
   python motion.py armar  Reels/mi-motion                       # voz gratis + música + efectos + página del video
   python motion.py armar  Reels/mi-motion --voz mi-audio.wav --palabras words.json     # con tu propia voz
   python motion.py ver    Reels/mi-motion [--en 1.2,5,9]        # hoja de fotogramas para revisar
   Después: fv-calidad/scripts/render.py Reels/mi-motion --procesos 1"""
import argparse, glob, json, os, re, shutil, subprocess, sys
try: sys.stdout.reconfigure(encoding="utf-8")
except Exception: pass
AQUI = os.path.dirname(os.path.abspath(__file__)); PLANT = os.path.join(AQUI, "..", "plantilla"); EJ = os.path.join(AQUI, "..", "ejemplos"); sys.path.insert(0, AQUI)
from voz import error, norm, parse
OBJ = ["hamburguesa", "polo", "zapatilla", "diente", "tela", "taza", "casa", "moneda", "corazon", "estrella", "bolsa", "libro", "regalo", "caja", "celular", "sol", "maquina", "foto"]
ACC = {"entra": 1, "gira": 1, "cae": 1, "abre": 1, "compara": 2, "fila": 2, "lluvia": 1, "limpia": 1, "camina": 0}
FONDOS = [["#8B5CFF", "#2A0E8F"], ["#FF8A5B", "#C4283B"], ["#35D6D0", "#04667A"], ["#FFB03A", "#D9480F"], ["#4BB4FF", "#1440C0"], ["#FF7AA8", "#A3154F"], ["#2FD39A", "#04664A"]]

def leer(D):
    p = os.path.join(D, "guion.json")
    if not os.path.exists(p): error(f"No encuentro {p}. Empieza con: motion.py nuevo {D}")
    try: g = json.load(open(p, encoding="utf-8-sig"))
    except json.JSONDecodeError as e: error(f"guion.json tiene un error de escritura en la línea {e.lineno}: {e.msg}")
    if not g.get("escenas"): error("guion.json no tiene «escenas».")
    g["colores"] = {"acento": "#FFD23F", "tinta": "#160E38", "boton": "#12A150", **g.get("colores", {})}
    for i, e in enumerate(g["escenas"]):
        n = f"Escena {i + 1}: "; e.setdefault("accion", "entra"); e.setdefault("etiquetas", []); e.setdefault("fondo", FONDOS[i % len(FONDOS)])
        if not e.get("decir"): error(n + "falta «decir» (lo que dice la voz).")
        if e["accion"] not in ACC: error(n + f"la acción «{e['accion']}» no existe. Usa: {', '.join(ACC)}")
        e["objetos"] = e.get("objetos") or ([e["objeto"]] if e.get("objeto") else [])
        if len(e["objetos"]) < ACC[e["accion"]]: error(n + f"la acción «{e['accion']}» necesita {ACC[e['accion']]} objeto(s).")
        if len(e["objetos"]) > 4: error(n + "como máximo 4 objetos.")
        for o in e["objetos"] + ([e["lluvia"]] if e.get("lluvia") else []):
            o = o if isinstance(o, str) else o["objeto"]; b, _, ruta = o.partition(":")
            if b not in OBJ: error(n + f"el objeto «{b}» no existe. Usa: {', '.join(OBJ)}")
            if b == "foto" and not ruta: error(n + "la foto va así: foto:assets/mi-foto.jpg")
            if ruta and not os.path.exists(os.path.join(D, ruta)): error(n + f"no encuentro la imagen {ruta} dentro de {D}")
        if e["accion"] == "limpia" and e["objetos"][0] != "diente": error(n + "«limpia» funciona con el objeto diente.")
        if len(e["etiquetas"]) > 3: error(n + "como máximo 3 etiquetas.")
        if sum(bool(e.get(k)) for k in ("etiquetas", "cifra", "boton")) > 1: error(n + "elige solo una: etiquetas, cifra o boton (ocupan el mismo lugar).")
        e["etiquetas"] = [x if isinstance(x, dict) else {"texto": x} for x in e["etiquetas"]]
    return g

def tiempos(g, J):
    V, DUR = J["escenas"], J["dur"]; S = [0.0] + [round(v[0][1] - .12, 3) for v in V[1:]]; T = {"dur": DUR, "cortes": S, "golpes": [], "etiquetas": [], "pops": [], "lluvia": [], "boton": None}
    def cuando(i, w):
        for q in V[i]:
            if norm(q[0]) == norm(w): return q[1]
        error(f"Escena {i + 1}: la palabra «{w}» no está en lo que dice la voz.")
    for i, e in enumerate(g["escenas"]):
        fin = S[i + 1] if i + 1 < len(S) else DUR; h = cuando(i, e["golpe"]) - .04 if e.get("golpe") else V[i][int(len(V[i]) * .5)][1] - .04
        h = round(min(max(h, S[i] + .55), fin - .5), 3); T["golpes"].append(h)
        E = [round(min(cuando(i, x["en"]) - .05 if x.get("en") else h + .1 + .32 * k, fin - .7), 3) for k, x in enumerate(e["etiquetas"])]; T["etiquetas"].append(E); T["pops"] += E
        if e["accion"] == "fila": T["pops"] += [round(S[i] + .1 + .13 * k, 3) for k in range(len(e["objetos"]))]
        if e["accion"] == "lluvia": T["lluvia"].append([h, min(fin, h + 2)])
        if e.get("boton"): T["boton"] = round(min(cuando(i, e["boton_en"]) - .05 if e.get("boton_en") else h + .1, DUR - 1.4), 3)
    return T

def pagina(D, g, J, T):
    js = lambda x: json.dumps(x, ensure_ascii=False).replace("</", "<\\/")
    open(os.path.join(D, "lib/data.js"), "w", encoding="utf-8").write(f"window.GUION={js(g)};window.VOZ={js(J['escenas'])};window.TIEMPOS={js(T)};window.DUR={J['dur']};")
    cuerpo = '<script src="lib/cuerpo.js"></script>' if any(e["accion"] == "camina" for e in g["escenas"]) else ""
    tit = re.sub(r"[<>&]", "", g.get("titulo", "Motion"))
    open(os.path.join(D, "index.html"), "w", encoding="utf-8").write(f'''<!doctype html>
<html lang="es"><head><meta charset="UTF-8"><meta name="viewport" content="width=1080, height=1920"><title>{tit}</title>
<script src="lib/gsap.min.js"></script><script src="lib/three.js"></script><script src="lib/data.js"></script>
<link rel="stylesheet" href="lib/estilo.css"></head><body>
<div id="root" data-composition-id="main" data-start="0" data-duration="{J['dur']}" data-width="1080" data-height="1920">
<div id="mundos" data-layout-ignore></div><div id="rayos" data-layout-ignore></div><div id="fondo" data-layout-ignore></div>
<canvas id="gl" width="1080" height="1920" data-layout-ignore></canvas>
<div id="ui" data-layout-ignore></div><div id="barrido" data-layout-ignore></div><div id="caps"></div><div id="flash" data-layout-ignore></div>
<audio id="mix" data-start="0" data-duration="{J['dur']}" data-track-index="9" data-volume="1" src="assets/mix.wav"></audio>
</div>
<script src="lib/objetos.js"></script><script src="lib/objetos2.js"></script><script src="lib/objetos3.js"></script>{cuerpo}<script src="lib/escena.js"></script><script src="lib/interfaz.js"></script>
</body></html>
''')

def ver(D, en):
    J = json.load(open(os.path.join(D, "voz.json"), encoding="utf-8")); T = tiempos(leer(D), J); S = T["cortes"] + [J["dur"]]
    t = en or ",".join(f"{x:.2f}" for i, h in enumerate(T["golpes"]) for x in (S[i] + .35, min(h + .45, S[i + 1] - .2), S[i + 1] - .25))
    cmd = f"npx --yes hyperframes snapshot . --at {t}"; hojas = lambda: sorted(glob.glob(os.path.join(D, ".hyperframes", "**", "contact-sheet*.jpg"), recursive=True), key=os.path.getmtime); antes = len(hojas())
    for _ in range(2):                             # si el navegador se cierra solo, se intenta una vez más
        r = subprocess.run(cmd if os.name == "nt" else cmd.split(), cwd=D, shell=os.name == "nt", capture_output=True, text=True, encoding="utf-8", errors="replace", stdin=subprocess.DEVNULL)
        txt = r.stderr + r.stdout; malo = [l for l in txt.splitlines() if "MOTION:" in l or "Uncaught" in l]; H = hojas()
        if malo or len(H) > antes: break
    H = H if len(H) > antes else []
    if malo or not H: error("No pude dibujar los fotogramas:\n" + "\n".join(malo or txt.splitlines()[-8:]))
    out = os.path.join(D, "fotogramas.jpg"); F = sorted(glob.glob(os.path.join(os.path.dirname(H[-1]), "frame-*.png"))); n = min(6, len(F)); lis = os.path.join(D, "_f.txt")
    open(lis, "w", encoding="utf-8").write("".join("file '" + os.path.abspath(f).replace(chr(92), "/") + "'\n" for f in F)); subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", lis, "-vf", f"scale=320:-2,tile={n}x{-(-len(F) // n)}:padding=6", "-frames:v", "1", "-q:v", "3", out], check=True); os.remove(lis)
    print(f"Fotogramas en los segundos {t}\nMíralos aquí: {os.path.abspath(out)}")

def main():
    ap = argparse.ArgumentParser(); ap.add_argument("orden", choices=["nuevo", "armar", "ver"]); ap.add_argument("proyecto"); ap.add_argument("--ejemplo", default="restaurante"); ap.add_argument("--voz"); ap.add_argument("--palabras"); ap.add_argument("--en"); a = ap.parse_args(); D = a.proyecto
    if a.orden == "nuevo":
        if os.path.exists(os.path.join(D, "guion.json")): error(f"{D} ya tiene un guion. Usa otra carpeta.")
        ej = os.path.join(EJ, a.ejemplo + ".json")
        if not os.path.exists(ej): error("Ejemplos: " + ", ".join(sorted(os.path.basename(x)[:-5] for x in glob.glob(os.path.join(EJ, "*.json")))))
        shutil.copytree(PLANT, D, dirs_exist_ok=True); shutil.copy(ej, os.path.join(D, "guion.json")); print(f"Listo: {D}\nEdita {os.path.join(D, 'guion.json')} y luego: motion.py armar {D}"); return
    if a.orden == "ver": return ver(D, a.en)
    if bool(a.voz) != bool(a.palabras): error("Con tu propia voz van las dos: --voz audio.wav --palabras words.json (words.json lo crea fv-medios).")
    g = leer(D); import voz, mezcla
    voz.crear(D, g, a.voz, a.palabras); J = json.load(open(os.path.join(D, "voz.json"), encoding="utf-8")); T = tiempos(g, J); mezcla.crear(D, g, T); pagina(D, g, J, T)
    print(f"Video armado: {J['dur']:.1f} s. Ahora revisa los fotogramas: motion.py ver {D}")
if __name__ == "__main__": main()
