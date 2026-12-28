# Veyra-Dots · Chapter II — Director's Cut (`v2-cut8`)

Tráiler promocional **interactivo a 60 fps** (28 segundos, **7 actos** sin relleno) construido sobre los runtimes de Axkern (`AxkernCinema v1.2` + `AxkernScore v1.1` audio estéreo 48 kHz), preservando intactos los originales y `v2-cut7` de Codex.

- **Reproductor:** [`teaser-v2-cut8.html`](teaser-v2-cut8.html)
- **Motor visual y audio:** [`film.js`](film.js)
- **Runtimes locales sin dependencias:** [`lib/cinema_runtime.js`](lib/cinema_runtime.js), [`lib/stereo_score_engine.js`](lib/stereo_score_engine.js)

## Estructura de los 7 actos (28 s)

| Segundo | Acto | Qué muestra |
| --- | --- | --- |
| `0.0 – 3.5s` | **Hook** | `Your desktop. Rebuilt.` — 5 cápsulas de cristal (`Material You`, `One UI`, `macOS`, `Nothing`, `Glass`) convergen en el prisma 3D isométrico con el emblema de Veyra-Dots. |
| `3.5 – 8.0s` | **672 Icons** | Papel editorial de seda con carrusel curvo 3D de **íconos PNG reales 256×256** (8 paquetes, 84 apps diarias) y cursor vectorial. |
| `8.0 – 13.0s` | **Glass V1→V2** | Escáner láser horizontal recortado bajo la cabecera comparando `glass-battery`, `glass-weather` y `glass-ram` (V1 → V2 dev local). |
| `13.0 – 17.0s` | **Nothing OS** | Fondo OLED mate `#000000`, tipografía dot-matrix, eyebrow rojo quirúrgico `#ff5a5f` (`6.88:1` WCAG AA) y widgets `nothing-ram` + `nothing-weather`. |
| `17.0 – 20.5s` | **One UI** | Azul Galaxy expresivo con `oneui-clock`, `oneui-battery` y `oneui-ram` alineados dinámicamente sin solapamientos. |
| `20.5 – 24.5s` | **Real Desktops** | Papel editorial de seda con **capturas reales de Windows 11** (`Material You · Amber Dark` y `macOS · Graphite Dark`) claramente etiquetadas como capturas reales. |
| `24.5 – 28.0s` | **Veyra-Dots** | Cierre icónico con prisma 3D isométrico, métricas reales (`672 ICONS · 220 WIDGETS · 5 SUITES · 0 DLLs`) y enlace al repositorio. |

## Controles y exportación

- **`16:9` / `9:16`**, **`EN / ES`**, **`Play / Pause`**, **`Restart`**, **`Sound: ON / OFF`**, **scrubber**, **barra de actos** y **`Export .webm`** (60 fps con audio estéreo vía `MediaRecorder`).
- Deep-links por hash: `#t=10.6`, `#t=18.8&portrait`, `#t=5.4&es`.
- Respeta `prefers-reduced-motion`, `:focus-visible`, `role="status"` y `aria-pressed`.

## Procedencia

- **Íconos (Acto 2):** PNG reales 256×256 cargados desde [`../v2-improved/assets.generated.js`](../v2-improved/assets.generated.js) (8 paquetes × 84 apps).
- **Widgets (Actos 3–5):** especificaciones reales parseadas de archivos `.ini` de Rainmeter dibujadas por [`../v2-improved/widget-render.js`](../v2-improved/widget-render.js). Las lecturas (`86%`, `59%`, `22°`) son ilustrativas y los diseños V2 pertenecen a las variantes de desarrollo del repositorio; no se presentan como capturas de escritorio.

## Diferencias frente a `v2-cut7` (Codex)

- Pasa de 34 segundos y 8 actos a 28 segundos y 7 actos. La comparación de Glass ocupa un solo plano y la galería muestra dos escritorios.
- Unifica el contraste `Glass V1 → V2` en un solo plano limpio y corrige la lectura inconsistente (`14%` junto a `86%`).
- Cambia la portada repetida de prismas sobre bokeh espacial por un **prisma 3D isométrico + cápsulas de cristal ahumado** con identidad propia.
- **100 % ejecutable y exportable en navegador** sin OpenGL ni FFmpeg offline.
