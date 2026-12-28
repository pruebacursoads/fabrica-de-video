---
name: fv-motion
description: Crea videos animados verticales (motion graphics) sin que el emprendedor salga en cámara, con su producto en 3D dibujado por código, voz gratis con entonación o su propia voz, música y efectos originales sincronizados, y subtítulos al ritmo de cada palabra. Todo sale de un solo guion. Úsala cuando el alumno pida "un motion", "un video animado", "animación 3D", "un video sin salir en cámara", "explica mi producto con animación" o quiera un anuncio y no tenga material grabado.
---

# Motion: video animado sin cámara

`<SKILLS>` = `%USERPROFILE%\.claude\skills` (Windows) o `~/.claude/skills` (Mac/Linux). El alumno solo aprueba el guion y ve el video; los comandos los ejecutas tú. En Mac usa `python3`.

## 1. Guion primero (aquí se gana o se pierde)
Lee `Mi negocio/ficha.md` y `Mi estilo/estilo.json`. Pregunta solo lo que falte: **qué quiere mostrar** y **qué debe hacer la gente al final**. Luego escribe el guion corrido y muéstralo.

- **Conecta antes de vender.** Empieza con algo que le pasa al cliente final («¿Sudas apenas sales a la calle?»), no con «Somos la mejor empresa».
- Una sola idea, contada con hilación: problema → por qué pasa → cómo lo resuelve el producto → qué hacer. Usa conectores («pero», «por eso», «en cambio»).
- Frases completas y habladas. Si al leerlo en voz alta suena a lista, reescríbelo.
- 20 a 30 s = 55 a 85 palabras = 5 a 7 escenas. Entre 1,5 y 4 s por escena.
- No inventes cifras, precios, materiales ni promesas: solo lo que el alumno confirmó. Cuidado extra en salud, belleza, alimentos y finanzas.
- **Muestra el producto haciendo algo**: por dentro, limpiándose, comparado, cayendo. Que se entienda sin audio.

Enséñale el **guion corrido** y una línea por escena de lo que se verá. Espera su «sí». Pregunta también: «¿Usamos la voz gratis o grabas tú la voz?» y avísale que la voz gratis envía el texto del guion a un servicio en línea de Microsoft.

## 2. Crear el proyecto
```bash
python "<SKILLS>/fv-motion/scripts/motion.py" nuevo Reels/mi-motion --ejemplo restaurante
```
Ejemplos: `restaurante` (producto por dentro), `ropa` (persona que camina, cámara térmica, colores), `servicio` (antes y después). Son demostraciones: **cambia todo el contenido** por el del alumno en `Reels/mi-motion/guion.json`.

```json
{
  "titulo": "Mira lo que lleva", "voz": "es-PE-AlexNeural", "musica": "energia",
  "colores": {"acento": "#FFD23F", "tinta": "#160E38", "boton": "#12A150"},
  "escenas": [
    {"decir": "¿Por qué una hamburguesa casera sabe mejor?", "tono": "gancho",
     "objeto": "hamburguesa", "accion": "entra", "golpe": "casera", "titular": "MÁS SABOR"}
  ]
}
```

### Campos de cada escena
| Campo | Qué hace |
|---|---|
| `decir` | Lo que dice la voz. Para corregir la pronunciación: `WhatsApp{Guátsap}`, `150{ciento_cincuenta}`. Puede ser una lista de frases con su propio tono: `[{"texto":"…","tono":"misterio"}, "…"]` |
| `tono` | `gancho` `normal` `alegre` `sorpresa` `misterio` `problema` `calma` `llamado`. Varíalos: es lo que da emoción |
| `accion` | El movimiento (tabla de abajo) |
| `objeto` / `objetos` | Uno, o una lista. Con color propio: `{"objeto":"polo","color":"#19C3E6"}` |
| `golpe` | La palabra donde ocurre lo fuerte: destello, sonido y movimiento caen ahí |
| `clave` | Lista de palabras resaltadas en los subtítulos (si no la pones, se eligen solas) |
| `titular` | 1 a 3 palabras gigantes detrás del objeto; `/` parte en 2 líneas. No repitas el subtítulo |
| `etiquetas` | Hasta 3 rótulos: `"Pan del día"` o `{"texto":"Pan del día","en":"pan"}` para que entren con esa palabra |
| `cifra` | Contador: `{"antes":"S/ ","hasta":25}` · `{"hasta":150,"despues":" g"}` |
| `boton`, `boton_en`, `nota` | Cierre: botón, palabra en la que entra y línea de abajo |
| `fondo` | Dos colores `["#8B5CFF","#2A0E8F"]` (centro y borde). Si no, alterna solo |

`etiquetas`, `cifra` y `boton` ocupan el mismo lugar: una por escena.

### Movimientos
| `accion` | Para qué |
|---|---|
| `entra` | Presentar; gira en el golpe |
| `gira` | Mostrar el producto de cerca |
| `cae` | Impacto o sorpresa |
| `abre` | Ver por dentro: capas de `hamburguesa` y `zapatilla`; se levantan el techo de `casa` y la tapa de `regalo`; se abre `libro` |
| `compara` | 2 objetos: el segundo gana en el golpe |
| `fila` | 2 a 4 objetos: variedad, colores, combo |
| `lluvia` | Caen objetos pequeños (`"lluvia":"moneda"`, `corazon`, `estrella`…) |
| `limpia` | Solo `diente`: de manchado a limpio |
| `camina` | Persona que camina, sin `objeto`. Opciones: `color` (su polo), `sudor`, `termica` (pasa de cámara térmica a normal). Es la que más demora en exportarse |

### Objetos
`hamburguesa` `polo` `zapatilla` `diente` (`"manchas":true`) `tela` `taza` `casa` `moneda` `corazon` `estrella` `bolsa` `libro` `regalo` `caja` `celular` `sol` `maquina`
- **Su producto real**: `foto:assets/mi-producto.jpg` · **su app o catálogo**: `celular:assets/captura.jpg`. Copia la imagen a la carpeta `assets` del proyecto.
- **¿Su producto no está?** Primero prueba con su foto. Si conviene en 3D, dibújalo: agrega una función en `lib/objetos3.js` del proyecto (formas de three.js, `return { G }`; con `set(k)` si se abre), regístrala en `CAT` de `lib/escena.js` y en la lista `OBJ` de `scripts/motion.py`. Mira los fotogramas hasta que se reconozca a primera vista.
- **¿Otro movimiento?** Agrega una función a `ACC` en `lib/escena.js` y su nombre en `ACC` de `motion.py`. Todo debe depender del tiempo `t`: nada de `Math.random()` ni relojes.

### Voz y música
- Voces en español: `es-PE-AlexNeural`, `es-PE-CamilaNeural`, `es-MX-JorgeNeural`, `es-MX-DaliaNeural`, `es-CO-GonzaloNeural`, `es-CO-SalomeNeural`.
- `musica`: `energia` `alegre` `calma` `ninguna`, o la ruta de una canción suya con licencia (`assets/mi-musica.mp3`).

## 3. Armar
```bash
python "<SKILLS>/fv-motion/scripts/motion.py" armar Reels/mi-motion
```
Crea la voz, encuentra el segundo de cada palabra, compone la música, pone los efectos y arma la página. Si un dato está mal, el mensaje dice qué escena corregir.

**Con la voz del alumno**: que lea el guion aprobado. Límpiala (`fv-sonido`), transcríbela (`fv-medios`) y:
```bash
python "<SKILLS>/fv-motion/scripts/motion.py" armar Reels/mi-motion --voz voz_limpia.wav --palabras words.json
```
«decir» debe coincidir con lo que realmente dijo.

## 4. Revisar con tus ojos
```bash
python "<SKILLS>/fv-motion/scripts/motion.py" ver Reels/mi-motion
```
Abre `fotogramas.jpg` y comprueba: se entiende sin audio, nada tapa los subtítulos, el objeto se reconoce, el título no repite lo que ya dice el subtítulo, el cierre se lee. Para mirar momentos exactos: `--en 1.2,5,9`. Corrige `guion.json`, vuelve a armar y a mirar. Escucha también `assets/mix.wav`.

## 5. Exportar
```bash
python "<SKILLS>/fv-calidad/scripts/render.py" Reels/mi-motion --nombre PRUEBA.mp4 --borrador --procesos 1
python "<SKILLS>/fv-calidad/scripts/render.py" Reels/mi-motion --nombre FINAL-mi-motion.mp4 --procesos 1
```
El 3D se dibuja fotograma por fotograma: puede tardar varios minutos (más con `camina`). Ejecútalo en segundo plano, **un video a la vez** y con `--procesos 1`. El auditor de choques de `revisar.py` es para los videos de `fv-editor`; aquí se revisa con `ver`.

## Reglas
- Sin rótulos «Paso 1, Paso 2» salvo que el alumno los pida.
- Un golpe por escena. Si todo salta, nada destaca.
- El cierre repite una sola acción, la de su ficha.
- Colores: usa los de `estilo.json` (`acento`, `tinta`) y deja contraste con el fondo.
- No dibujes logos ni productos reconocibles de otras marcas.
- Puede entrar como un clip más dentro de un video grabado (`fv-medios`).

## Si algo falla
- *«Falta la voz gratis»*: `pip install edge-tts numpy scipy`.
- *«El servicio de voz no respondió»*: revisar internet y repetir en un minuto; mientras tanto, usar su voz grabada.
- *Una palabra suena rara*: escribir su pronunciación entre llaves.
- *El render se cierra solo*: cerrar programas y repetir con `--borrador --procesos 1`.
- *Letra distinta en el video final*: debe existir `assets/fonts/montserrat.woff2` en el proyecto.
