# Avisos de licencias — Fábrica de Video 1.5.0

Este paquete contiene código y textos propios (skills y scripts de la Fábrica de Video). Los programas grandes los instala el propio usuario desde sus fuentes oficiales. La plantilla de motion sí incluye tres archivos de terceros, para que el video se arme sin descargas: **three.js**, **GSAP** y la fuente **Montserrat**, cada uno con su licencia (tabla).

| Herramienta | Quién la hace | Licencia | Cómo llega al equipo |
|---|---|---|---|
| HyperFrames | HeyGen | Apache-2.0 | `npx hyperframes` (se descarga al usarla) |
| GSAP 3.13 | GreenSock | Licencia "Standard No Charge" (https://gsap.com/standard-license) | Incluido en `fv-motion/plantilla/lib`; en el editor se carga al renderizar |
| three.js | Autores de three.js | MIT (texto abajo) | Incluido en `fv-motion/plantilla/lib` |
| edge-tts | rany2 | LGPL-3.0 | `pip install edge-tts` |
| NumPy · SciPy | Sus comunidades | BSD-3-Clause | `pip install numpy scipy` |
| ffmpeg | Proyecto FFmpeg | LGPL/GPL según la compilación | winget / brew |
| Whisper (openai-whisper) | OpenAI | MIT | `pip install openai-whisper` |
| Node.js | OpenJS Foundation | MIT | winget / brew |
| Python | PSF | PSF License | winget / brew |
| Puppeteer-core | Google | Apache-2.0 | `npm install` (lo hace `revisar.py`) |
| Montserrat y demás fuentes de Google Fonts | Sus autores | SIL Open Font License | Montserrat va incluida en `fv-motion/plantilla/assets/fonts`; las demás se cargan al renderizar |
| Chrome / Edge | Google / Microsoft | Propietaria (gratis) | Instalación del usuario |

**No incluido a propósito:** el kit de terceros "Viegas" (u otros kits de pago o con licencia restrictiva). Si lo tienes por tu cuenta, respeta su licencia.

**Voz gratis de los videos animados:** `edge-tts` envía el texto de tu guion al servicio de voz en línea de Microsoft y descarga el audio. Necesita internet y no está pensado para textos confidenciales. Es un servicio de Microsoft que puede cambiar o dejar de estar disponible: revisa sus términos antes de un uso comercial amplio, o usa tu propia voz grabada.

**Objetos 3D:** todos están dibujados por código propio, sin modelos ni marcas de terceros.

**Música y efectos:** los efectos y la música simple que genera la Fábrica se crean por síntesis en tu propio equipo, sin material de terceros. Si usas música o logos tuyos, asegúrate de tener los derechos.

**Marcas:** HeyGen, Claude, Whisper, Chrome y demás nombres pertenecen a sus dueños. Este paquete no está afiliado a ellos.

Los términos vigentes de cada herramienta son los que publica su autor; revísalos antes de un uso comercial amplio.

## Licencia MIT de three.js
Copyright © 2010-2026 three.js authors

Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

## Montserrat
Copyright 2011 The Montserrat Project Authors (https://github.com/JulietaUla/Montserrat). Se distribuye bajo la SIL Open Font License 1.1: https://openfontlicense.org
