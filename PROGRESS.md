# NA Arquitectos — progreso

Actualizado: **14/12/2026**, Europe/Madrid.
Workspace: `C:\Users\lorit\Desktop\SOFTWARE\NA ARQUITECTOS\na web`.

## Petición vigente y decisiones

Intro cinematográfica con el símbolo NA, máscara fotográfica y transición por scroll hacia un exterior 3D de Casa del Bosque. Documento completo: `C:\Users\lorit\.codex\attachments\8323f800-e435-4dde-a789-73936469fb18\Texto pegado.txt`.

Instrucciones del usuario que prevalecen:
- Retirar únicamente la variante duplicada; conservar herramientas y experimentos. La demo funcional y referencia activa es `demo/index.html`.
- Eliminar la palabra «arquitectos» bajo el símbolo; conservar proporciones y azul original `#28517D`.
- Trabajar por fases, presentar y esperar aprobación. No subir fotografías ni usar servicios externos de pago. Mantener este único registro breve.
- **Fase 1 aprobada**: el usuario pidió continuar con la fase 2.
- Cámara: traslación, rotación, oscilación y suavizado; ignorar agua y postproducción del vídeo. Los mapas de profundidad se valoraron positivamente.

## Fases

| Fase | Estado |
| --- | --- |
| 0 — Preparación | Finalizada con alcance reducido; autorizó pasar a fase 1 |
| 1 — Dibujo del símbolo | Aprobada |
| 2 — Máscara fotográfica infinita | Implementada; pendiente de aprobación |
| 3 — Zoom por scroll reversible | Pendiente; no comenzar sin aprobación |
| 4 — Entrada de navegación | Pendiente; conservar estructura y diseño existentes |
| 5 — Reconstrucción exterior fotográfica | Pendiente; existe una maqueta aproximada, sin aprobación |
| 6 — Integración 3D en home | Pendiente |

## Preparación realizada

Copia local completa previa a cambios: `.backups/fase-0-20261213-200554.zip`, **25.882 archivos, 2.784.700.457 bytes originales**, verificados mediante SHA-256. Incluye web, fotos, marca, propuesta, dependencias, experimentos y Git. Dentro está `_backup_manifest.json` con rutas relativas al directorio padre y hashes. Extraer selectivamente para recuperar archivos; no sobrescribir cambios posteriores sin revisarlos. La copia reside en el mismo disco: no es una copia externa.

Se retiró solo la carpeta de la variante duplicada, tras comprobar que su HTML era idéntico a `demo/index.html`. **No se retiraron** `version A/`, `.work/`, `.venv/`, `node_modules/` ni `debug.log`, por la última instrucción del usuario. `.backups/`, `.work/`, dependencias, `dist` y entornos Python están excluidos de Git.

## Fase 1 — dibujo del símbolo (aprobada)

- Símbolo vectorizado desde el recurso de marca transparente ya incrustado en `demo/index.html`; se excluyó el texto inferior. Solapamiento de silueta superior al 99 % con el original rasterizado; no existe un vector maestro aportado.
- Fondo uniforme `#28517D`. Líneas blancas progresivas, guías tenues, consolidación en símbolo blanco y desaparición de guías en 7,8 s. El resultado permanece fijo.
- QA en Chromium/Playwright: escritorio 1365×768, móvil 390×844 y movimiento reducido; sin errores JS, desbordamiento ni solicitudes de red. Capturas `.work/intro-*.png`.

## Fase 2 entregada — máscara fotográfica

- `intro/index.html` mantiene el dibujo técnico de fase 1 y, al terminar (7,3 s), las fotografías aparecen dentro de la **misma silueta vectorial** usada como `clipPath` (regla `evenodd`, de modo que la contraforma de la A queda calada en azul).
- **14 fotografías reales** de portada de los proyectos, las ya empleadas por la galería de la demo, extraídas de sus data URI a `intro/photos/project-01..14.jpg` (1600×900, ≈3,4 MB). Orden de galería: Casa del Bosque, Casa del Río, Casa Serena, etc.
- Sucesión **rápida**: una foto cada **0,8 s** con disolvencia de **0,34 s**; dos capas superpuestas para que la nueva foto aparezca sobre la anterior sin destello. Movimiento de escala continuo y discreto (1,004 → 1,055 en 46 s por tramo) sobre el contenido, sin reiniciar en cada foto. El logo permanece centrado e inmóvil durante esta parte.
- Fondo azul exacto fuera de la máscara. **Sin scroll.**
- **Reveal automático** (petición del usuario, se adelanta parte de la fase 3): tras **2 s** de sucesión se detiene el cambio de fotos y el logo empieza a **crecer de 1× a 3,2× en 2,5 s** mientras una copia a pantalla completa de la foto vigente aparece por detrás (opacidad 0,75–1,7 s) y el logo se desvanece al final del zoom. Termina con la casa a pantalla completa y la escena fija. El SVG se clippa en `main` para no generar scroll.
- Movimiento reducido: símbolo y primera foto inmediatos; sin escala y con cadencia lenta de 5,2 s; el reveal sustituye el zoom por un fundido de 0,6 s. JS mínimo sin dependencias; se precargan dos fotos por delante.
- QA Playwright/Chromium: escritorio 1365×768, móvil 390×844 y movimiento reducido. Puntos interiores muestran fotografía y exteriores/contraforma azul exacto antes del reveal; cadencia rápida comprobada (2 cambios en ~1,1 s); reveal inicia a los ~2 s, el lienzo queda a opacidad 0 y la foto a opacidad 1, cubriendo el viewport; imagen final estática y sin desbordamiento (`scrollWidth/Height` iguales a la ventana); sin peticiones externas ni errores; las 14 fotos responden 200. Capturas `.work/fase2-reveal-*.png`; scripts `.work/fase2-reveal-qa.py` y `.work/fase2-reveal-check.py`.
- Servido en local en `http://localhost:8080/intro/` mediante `python -m http.server` (solo 127.0.0.1, temporal).

## Revisión actual — dibujo técnico blanco y azul (14/12/2026)

- **Última petición:** que las cifras y acotaciones vayan apareciendo gradualmente «como si se escribieran», no todas a la vez, con easing suave (14/12). Antes: usar `C:\Users\lorit\Downloads\NA_Arquitectos_plano_acotado (1).svg` como final del trazado y añadir movimiento/volumen con scroll. Aclaración explícita: **conservar símbolo NA+ y cifras, quitar cabecera y notas escritas**. Permanecen cotas numéricas e indicaciones «14 × 45°»; sin palabra inferior «arquitectos».
- Abrir **`http://127.0.0.1:8080/intro/dibujo-tecnico.html`**. Revisión independiente; no sustituye la secuencia fotográfica de `intro/index.html` ni el ensayo `hairline-na-plan.html`.
- **Lenguaje de plano arquitectónico (14/12, referencia aportada):** rayado diagonal de sección más denso (paso 6), marcas oblicuas de cota en tinta azul, auxiliares finas, ejes de trazo y punto y cifras con reserva blanca discreta. Caras casi blancas y puerta blanca para priorizar la lectura lineal. Se añaden eje superior y línea de arranque del arco al alzado, sincronizados con el trazado. Los contornos 3D de techo, pared y carpintería siguen a 1 px constante; las cotas tienen jerarquía intencionada y también estable (0,65 px, auxiliares 0,45 px, ejes 0,5 px). Fuente SVG sin modificar: la nueva apariencia vive en el HTML y en `drawing.js`; geometría, cifras, animación y cámara conservadas. Generador local sincronizado. Revisados plano, aproximación y frontal en capturas; QA de scroll, móvil, movimiento reducido y fallback correcto.
- **Ajuste de contornos y altura (14/12):** techo, paredes y líneas de puerta/cotas usan trazo uniforme de 1 px con `non-scaling-stroke`, independiente del zoom y de la inclinación. El trazado progresivo de la puerta calcula las distancias proyectadas para conservar su sincronización. Arco exterior elevado hasta z=62 (toca el techo), arranque del arco z=41, marco interior hasta z=60 y cámara centrada en z=31. Cota de altura actualizada a 62; radio 21 y ancho 42. Verificados visualmente el acercamiento y la vista frontal.
- Fuente intacta copiada a `intro/plano-acotado.svg`. El HTML incorpora el SVG eliminando únicamente grupos cabecera/pie. Mantiene sus tres contornos exactos, chaflanes, contraforma, rayado, cotas y colores (blanco y tinta principal `#234765`). Las cifras son las aportadas, en unidades de dibujo.
- `intro/drawing.js`: trazado automático de 7,2 s. El scroll nativo en una sección de 460svh inclina el plano hasta ~50°, gira ~−11,5° y extruye el símbolo hasta 62 unidades. Suavizado continuo mediante spring de Hairline; al volver arriba recupera la vista frontal exacta. Scroll temprano completa el trazado; no bloquea la interacción.
- **Puerta azul y aproximación frontal (14/12, pendiente de aprobación):** arco en la cara vertical del extremo derecho de la N, como señala la referencia: `x=298–340`, `y=236`, altura `z=0–62`. Arco semicircular de radio 21, marco interior, dos hojas y tiradores. Cotas `42 / 62 / 21`, en unidades del dibujo, no medidas reales. El trazo comienza con el levantamiento; detalles y cifras llegan por turnos durante la aproximación. Desde scroll 0,42 hasta 0,92 la cámara baja hasta 90° respecto a planta, elimina el giro y centra la puerta en `(319,236,31)`; zoom logarítmico hasta 6,8× en escritorio y 10× en móvil. Puerta y cotas comparten el plano vertical de la fachada; las cotas de planta se atenúan durante el acercamiento. Recorrido de 460svh, suavizado Hairline y retorno reversible hasta el SVG original.
- **Reveal del pasillo por scroll (14/12, pendiente de aprobación):** la fotografía aportada (`intro/photos/pasillo-puerta.webp`, copia de `Downloads/puerta scroll.webp`, 574×1020) se conecta en `dibujo-tecnico.html` con `data-arch=".255 .249 .780 .645"` (bordes exteriores del arco medidos por detección de contornos: círculo cx=297,5 px, r=153,6 px; jambas en 147 y 447 px; pie en 657 px). Con la foto lista el recorrido pasa a 680svh: el dibujo ocupa hasta 360/580 y el tramo final (220svh) primero ajusta el arco dibujado a la proporción fotográfica (`settle`, altura ×0,908), después disuelve la foto dentro del arco (blur 1,4→0 px) y por último abre el `clip-path` del arco a pantalla completa mientras la foto crece hasta cubrir el viewport (`filter:none`, imagen nítida al final). Sin foto, el recorrido anterior de 460svh queda intacto; movimiento reducido muestra la foto estática bajo el plano. QA `.work/qa-corridor.py`: alineación arco dibujado/fotográfico exacta en DOM (Δcentro 0,00 px, Δtamaño 0,01 px en escritorio y móvil), estado `corridor` al fondo con cobertura total y sin blur, reversión al subir, móvil y reducido correctos, sin errores JS. `qa-plan-scroll.py` actualizado al nuevo recorrido en verde. Capturas `.work/corridor-{reveal-mid,end,end-scroll,end-mobile,reduced}.png`.
- **Fase 5 iniciada — exterior Casa del Bosque en Three.js (14/12, en curso, sin aprobar):** arranque con auditoría: commits en `main` (HEAD `121cbde`), `visor/` sin versionar con Three 0.180.0 + Vite 7.3.1 y maqueta del patio ya construida desde `courtyard.json` (47 puntos, 6 cámaras calibradas 01/05/08/10/38/39, medianas de reproyección 3,4–9,2 px a 4000 px, escala relativa fijada con 4,2 uds. en la pérgola del salón). Herramientas locales verificadas en `C:/Users/lorit/3d-reconstruction-tools` (COLMAP 4.2.1, Depth-Anything-V2, LightGlue). Inventario: 41 originales en `na assets/03_proyectos/casa-del-bosque`; el grupo calibrado (01, 05, 08, 10, 38, 39) carece de EXIF de fecha y las demás tomas mezclan junio–agosto 2021/2022 y día/anochecer, por lo que no se mezclan grupos de luz sin documentar. Primer paso: `tour.js` acepta `?cam=XX` para alinear la maqueta a cualquiera de las seis cámaras, y `.work/qa-maquette.py` captura 01/05/39 y mide bordes render↔foto: medianas render→foto de 2,0–3,0 px a 1440 px (coherentes con la calibración), pero con colas largas en 05 y 39 concentradas en primer plano (rejilla de gresite cada 0,25 uds. inventada) y línea de cielo (profundidades de cubierta esquemáticas sin observar). Tests del visor 10/10 en verde antes y después. Siguiente trabajo: medir desde las fotos calibradas lo inventado (curva del arco, profundidades de pérgolas y cubiertas, pavimento) y corregir `architecture.js` por causas, manteniendo lo calibrado; la casa principal sigue intacta y nada se integra sin aprobación. Build offline regenerado el 14/12 (`visor/dist/casa-del-bosque.html`, 5,3 MB): `?cam=01|05|39|…#maqueta` aterriza directamente en «Desde la foto» de esa cámara (verificado con Playwright, sin errores); capturas `.work/show-aligned-{01,05,39}.png`. **Fototexturas (14/12):** `visor/fototexturas.js` proyecta por fragmento las seis fotos calibradas (copias reducidas a 1600 px en `visor/public/piscina/camaras/camXX.jpg`, ~1,25 MB en total) sobre las mallas opacas de la maqueta, ponderando por la normal frente a cada cámara; lo no observado conserva el color plano. Interruptor «Texturas foto» en el panel de la maqueta y arranque con `?foto=1`; la órbita libre no cambia. QA `.work/qa-foto-texturas.py`: sin fallos de shader/WebGL, órbita+zoom responden; a igual encuadre 39, la mediana de bordes render→foto baja de 5,0 a 4,0 px y los bordes de foto a ≤3 px del render suben de 36,7 % a 44,9 %. Limitación: la proyección no resuelve oclusiones entre vistas, así que las zonas esquemáticas (cubiertas, pavimento) se estiran; prototipo sin aprobar.
- **Aparición escalonada de cotas (14/12):** 33 unidades en orden de dibujo, arranques cada 0,095 s desde 1,6 s. Dentro de cada cota llegan primero las líneas de referencia (0,5 s), después la línea de cota (0,85 s) y sus topes; la cifra se escribe con un recorte que crece de izquierda a derecha en el espacio local del texto (0,58 s), empezando cuando su línea de cota está al ~94 %. Todo con easing suave. Las etiquetas rotadas −90° conservan su `transform` original y se recortan correctamente en su propio espacio. Al terminar se retiran recortes, dasharrays y opacidades: el fotograma final es idéntico al SVG aportado. También se corrigió el umbral de estado `finished` (la clave de render redondeada podía dejar el estado en `drawing`).
- Relieve con caras laterales, hueco interior y proyección ortográfica rígida dibujada en SVG: las rectas se conservan. Es volumen del logotipo, no la reconstrucción arquitectónica. Motor `intro/hairline-kernel.js` intacto; página propia porque el usuario pide conservar su dibujo, sus cifras y su paleta. No se aplica el validador del bench estándar a este host personalizado.
- QA `.work/qa-plan-scroll.py`: contornos y las 34 anotaciones numéricas idénticos a la fuente; ausencia de cabecera/pie; arco azul progresivo en el extremo de la N, cifras escalonadas, ejes vertical/horizontal y centrado frontal, retorno reversible; reproducción natural, bucle en reposo; móvil 390×844; movimiento reducido (plano estático); alternativa sin JS; sin errores JS. Capturas `.work/plan-scroll-*.png` y `.work/plan-door-{start,approach,frontal}.png`, con aproximación y frontal revisados visualmente. La lectura de cifras finas de planta es limitada en móvil al encajar el plano completo; zoom nativo permitido.
- QA escalonado `.work/qa-cotas.py`: 33 cotas y 34 textos; varias cifras escribiéndose a la vez con anchos distintos; orden 722 → 340 → 42 → 112…; 13 etiquetas rotadas intactas; el DOM final coincide píxel a píxel con la fuente. Capturas `.work/plan-cotas-3.2.png` y `plan-cotas-4.4.png`.
- Copias anteriores a esta modificación: `.work/dibujo-tecnico-before-svg.html` y `.work/drawing-before-svg.js`. Generador local `.work/build-plan-intro.py`. Copia previa de intro fotográfica: `.work/intro-azul-v1.html`. Pendiente de aprobación visual para integrar.

## Ensayo Hairline — el símbolo erigido desde el plano (sin integrar)

- Artefacto aparte: `na-plan.js` → `hairline-na-plan.html`, construido con la skill `hairline-create` (motor y página intactos). **Decisión del usuario (14/12/2026): se queda como artefacto aparte**; no sustituye `intro/index.html`.
- Idea: la marca NA se dibuja sobre una lámina de plano (marco, ejes, marcas de corte y escala); al acercarse el puntero, la marca se erige en relieve sólido y la barra bajo el puntero sube más. En reposo el conjunto es un dibujo poco profundo y el signo + ya está de pie y encendido.
- Reglas Hairline: un solo trazo, sólidos, viewBox 400×320, sin textos ni animación propia; la prueba de puntero usa las huellas estáticas en reposo (regla 01).
- Lectura: `rest` sin puntero; `n`, `+`, `a` sobre una barra; `planta`, `alzado`, `volumen` según la distancia a la marca.
- QA: validador y look en verde (encuadre: 46 % del viewBox; el puntero mueve el 57 % de la tinta a 240 px; sin errores ni peticiones externas). DOM: lecturas correctas de las 10 barras, 2 trazos brillantes en reposo (+), 1 al señalar una letra y 2 al señalar +; sin desbordamiento. La apariencia fina no está verificada por el asistente: `hairline-na-plan-look.png` queda para revisión visual.

## Visor y reconstrucción anteriores — reutilizar con criterio

`visor/` es independiente: Vite 7.3.1, Three.js 0.180.0; Node 22.23.4 usado. **No está integrado en la home.**

| Archivos | Función |
| --- | --- |
| `visor/index.html`, `style.css`, `viewer.js` | Panel, fotografías, entradas y cambio de modos |
| `visor/camera.js`, `geometry.js` | Suavizado independiente de FPS, límites de cámara, corrección por planos |
| `visor/public/piscina/`, `public/frontal/` | Fotografías, profundidad y mallas de las dos vistas |
| `visor/scripts/depth_map.py` | Depth Anything V2 Small ONNX local |
| `visor/courtyard.json`, `scripts/calibrate.py` | 47 puntos, seis cámaras y ajuste de 170 observaciones |
| `visor/architecture.js`, `details.js`, `lighting.js`, `tour.js` | Maqueta rígida, vistas, navegación y comparación 3D-foto |
| `visor/scripts/offline.mjs`, `scripts/export-model.mjs` | HTML autónomos y GLB |

Controles: traslación 0–1,4, rotación 0–30°, suavizado 0,01–0,35, zoom 0,5–3×, relieve 0–5. Inicio: **0,99 / 22,5° / 0,03 / 1,5× / 2**. «Referencia» reproduce la captura del usuario: **0,99 / 22,5° / 0,03 / 0,5× / 0**. Oscilación opcional, inicialmente desactivada; corrección por planos y verticales activadas.

La técnica fotográfica es 2,5D, sin superficies ocultas. La maqueta sí tiene geometría, pero materiales esquemáticos: **no es una reconstrucción fotográfica aprobada**. Incluye interiores y partes ocultas supuestas que deben revisarse o aislarse conforme al objetivo de exteriores respaldados por fotos. Calibración con escala relativa supuesta; error mediano 3,4–9,2 px sobre 4000 px, sin validación métrica independiente. GLB: 33 mallas, 48.328 triángulos, 18 materiales, 2.188.272 bytes. No hay flujo completo validado con Blender, COLMAP o splatting ni `.blend` final.

## Recursos, ejecución y límites pendientes

- Fotos originales intactas: `..\na assets\03_proyectos\casa-del-bosque\`; vistas principales `_01` y `_05`. Marca en `..\logo NA.png` y `..\na assets\00_global\`; propuesta en `..\propuesta\`.
- Vídeo: `C:\Users\lorit\Downloads\20261212-1135-54.2775413.mp4`.
- `visor/dist/casa-del-bosque.html` y `vista-frontal.html`: entregables autónomos. `casa-del-bosque.glb`: modelo. `comparativa.html`: comparación anterior, copia en `.work/comparativa.html`; el build limpia `dist` y no la regenera.
- `.work/` conserva modelos descargados, scripts de pruebas, capturas y copias. Experimento DA3 en `visor/public/escena`, fuera del build. Evitar repetir procesos costosos sin diagnóstico.
- Desde `visor/`: `npm.cmd test`; `npm.cmd run build`; `npm.cmd run preview -- --configLoader native --port 4173 --strictPort`. Con servidor, `http://127.0.0.1:4173/#maqueta` abre el modelo.
- Build previo correcto, advertencia de bundle >500 kB. La última repetición completa de controles frontal/móvil agotó tiempo en SwiftShader y su reintento fue interrumpido: sigue pendiente; no confundir con el QA de la intro.
- Commit y push anteriores: `12cca63` en `origin/main`, con la revisión técnica inicial, SVG fuente, motor, `.gitignore` y este registro. La secuencia de cotas escalonadas y puerta frontal del 14/12 está guardada localmente, todavía sin commit. `visor/`, la intro fotográfica y los ensayos Hairline siguen sin seguimiento. Sin despliegue.

**Siguiente paso:** revisar y aprobar el dibujo técnico blanco y azul antes de integrarlo en la secuencia fotográfica existente. Después, valorar el reveal de fase 2 y retomar las fases pendientes; modelo tipo Sol, razonamiento medio. No se cambió automáticamente el modelo principal. Fase 5 (exterior Casa del Bosque en Three.js) iniciada el 14/12: ver «Fase 5 iniciada» en Revisión actual; siguiente trabajo, medir desde las fotos calibradas lo esquemático de `visor/architecture.js` (curva del arco, profundidades de pérgolas/cubiertas, pavimento) y corregir por causas.

