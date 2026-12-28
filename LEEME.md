# Fábrica de Video · versión 1.5.0

Tu video profesional, con tu marca, **sin pagar programas de edición**. Un paquete de 8 skills para Claude. **Tú cuentas tu negocio y apruebas; los agentes hacen el resto.**

## Qué puedes hacer
- **Videos reales**: grábate con el celular; quita pausas, pone subtítulos, gráficos, zooms y música.
- **Audios**: limpia tu voz y arma el video encima.
- **Fotos**: entran directo al video, con movimiento suave.
- **Clips con IA**: los que ya hiciste con la herramienta que uses, solos o mezclados con tus tomas reales y tus fotos.
- **Videos animados (motion)**: sin salir en cámara. Tu producto en 3D, con voz gratis o la tuya, música y efectos creados en tu equipo.

## 📖 Guía paso a paso
https://claude.ai/artifact/88TkQP2Yx4nF3PhFeW91RK

## Instalación (sin terminal)
No necesitas saber de PowerShell ni de comandos.
1. Descomprime este ZIP completo en el Escritorio.
2. Abre **Claude Code** (o Codex o Antigravity) **dentro de la carpeta `fabrica-de-video`**.
3. Abre el archivo **`PROMPT-DE-INSTALACION.md`**, copia el *Prompt 1* y pégalo. El asistente audita tu computadora, te muestra qué falta, te pide permiso e instala solo eso, y deja las skills listas.
4. Si te pide cerrar y abrir el programa, hazlo y pega el *Prompt 2*.
5. Crea una carpeta `Reels con Claude` en Documentos, abre el asistente dentro y escribe: **Quiero empezar con la Fábrica de Video**. Te hará 3 preguntas de tu negocio y te llevará hasta tu primer reel.

(Opcional, para quien sabe de terminal: `instalar.ps1` en Windows o `bash instalar.sh` en Mac copian las skills.)

**¿Ya tenías la 1.4?** Instala encima: se respaldan las skills anteriores. Tu carpeta `Reels con Claude` no se toca.

## Tu primer video animado
Escribe, con tu negocio: **Hazme un motion de 20 segundos sobre mi restaurante. Muestra la hamburguesa por dentro y termina invitando a escribirme por WhatsApp.** Primero verás el guion; cuando lo apruebes, se arma.

Trae 18 objetos listos (hamburguesa, polo, zapatilla, diente, taza, casa, celular, caja, regalo, libro, bolsa, moneda, corazón, estrella, sol, tela, máquina y tus propias fotos), una persona que camina y 9 movimientos. Si tu producto no está, se usa tu foto o el asistente dibuja uno nuevo.

## Qué incluye
| Skill | Para qué |
|---|---|
| `fabrica-de-video` | El director: entiende tu negocio (ficha), te guía en 4 misiones cortas y reparte el trabajo a los agentes |
| `fv-diagnostico` | Revisa el equipo e instala lo que falte |
| `fv-marca` | Marca exprés (2 preguntas) y entrevista completa → archivo de estilo |
| `fv-medios` | Une videos reales, clips con IA y fotos con tu voz, quita silencios, transcribe |
| `fv-sonido` | Limpia tu voz, efectos y música simples, mezcla a −14 LUFS |
| `fv-editor` | Del plan aprobado al video: subtítulos, tarjetas, zooms, cierre |
| `fv-motion` | **Nuevo.** Videos animados sin salir en cámara: objetos 3D, voz, música y efectos sincronizados |
| `fv-calidad` | Revisión de choques, render y verificación |

`ejemplos/` trae un plan, un estilo, un montaje con fotos y un plan de "pantalla + tú" de muestra. Los ejemplos de motion están en `skills/fv-motion/ejemplos/`.

## Novedades
- **1.5 · Edición y motion**: skill nueva `fv-motion` para videos animados sin cámara, con objetos 3D, voz gratis con entonación (o la tuya), música original, efectos en cada movimiento y subtítulos al ritmo; las **fotos entran directo** al montaje con movimiento suave; se mezclan videos reales, clips con IA y fotos en un mismo video.
- **1.4 · La fábrica que te guía**: el director primero entiende tu negocio (3 preguntas) y lo guarda en `Mi negocio/ficha.md`; te lleva por 4 misiones cortas, una pregunta por mensaje; marca exprés de 2 preguntas; solo apruebas 3 cosas (el plan, las palabras dudosas y el video) y los agentes trabajan en segundo plano. El video termina con tu voz y las pausas se cortan con más ritmo.
- 1.2: capturas como insertos, pasos tachados o confirmados, cierre sin congelar y cortes de pausas.
- 1.1: layout "pantalla + tú" para grabaciones de pantalla y `LECCIONES.md` con las reglas aprendidas.

## Límites de esta versión
- Pensada para video vertical (1080×1920).
- Probada en Windows. Aún no en Mac ni en equipos de 8 GB.
- Los videos animados demoran más en exportarse, porque se dibujan en 3D fotograma por fotograma: usa primero el borrador.
- La voz gratis necesita internet: el texto del guion se envía a un servicio de Microsoft.
- Música y efectos generados son sencillos; con música propia licenciada queda mejor.
- No clona voces de otras personas.

## Licencias
Ver `AVISOS-DE-LICENCIAS.md`.
