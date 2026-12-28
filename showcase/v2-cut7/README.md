# Veyra-Dots · Chapter II

[Reproductor por escenas](index.html) · [Hoja de planos](cache/Chapter-II-ES-16x9-review.jpg)

| Edición | 1920 × 1080 | 1080 × 1920 |
| --- | --- | --- |
| Español | [Horizontal](Chapter-II-ES-16x9.mp4) | [Vertical](Chapter-II-ES-9x16.mp4) |
| English | [Landscape](Chapter-II-EN-16x9.mp4) | [Portrait](Chapter-II-EN-9x16.mp4) |

Los másteres duran 34 segundos y tienen 2.040 fotogramas a 60 fps, H.264 y audio AAC estéreo de 48 kHz. Si el navegador restringe el vídeo local, ejecuta `node serve.cjs` en esta carpeta y abre [el estudio](http://127.0.0.1:48722/). Al cambiar el idioma o el formato se conserva la posición.

## Montaje

| Segundo | Plano |
| --- | --- |
| 0 | El número romano II se forma con dos prismas estriados. |
| 4 | Los 672 PNG forman un mosaico. Ocho paquetes cambian el aspecto de las mismas aplicaciones. |
| 9,5 | Un barrido compara batería, clima y memoria de Glass con sus variantes V2. |
| 13,5 | Smoked Glass, Liquid Crystal y Frosted Ice comparten una disposición de widgets. |
| 18 | Nothing combina fondo OLED, tipografía de puntos y acentos rojos. |
| 22,5 | El reloj de One UI se separa en bloques junto a batería y RAM. |
| 26,5 | Cinco composiciones de escritorio, una por familia. |
| 29,5 | Marca y dirección del repositorio. |

## Procedencia

El mosaico usa los ocho directorios de 84 PNG del proyecto. Los 220 widgets corresponden a las cinco suites base, sin sumar variantes V2. La galería combina capturas existentes de Material You y macOS con composiciones de Glass, Nothing y One UI. Estas últimas se reconstruyeron con fondos, iconos y formas del proyecto. Las lecturas y variaciones animadas son ilustrativas. Los diseños V2 pertenecen a la copia local de desarrollo. El vídeo no afirma que estén en el instalador publicado.

Se usan los datos de [v2-improved](../v2-improved/build-assets.js), incluidas las versiones anteriores disponibles en ese conjunto, y su [intérprete de widgets](../v2-improved/widget-render.js). Conservar assets.generated.js en esa carpeta. La partitura estéreo de 120 BPM se sintetiza en score.cjs. Los prismas se calculan en chapter.frag con OpenGL.

## Reproducir el render

En esta carpeta se necesitan Windows, OpenGL 4.6, Python con Pillow y NumPy, Node con @napi-rs/canvas y FFmpeg con FFprobe en PATH. Las variables FFMPEG y FFPROBE admiten rutas completas. VEYRA_DEPS permite indicar el directorio que contiene node_modules. Los archivos intermedios se guardan en cache.

```powershell
python plates.py
node assets.cjs mosaic
node render.cjs es 16x9 check
node render.cjs es 16x9
```

Usa es o en y 16x9 o 9x16. Revisa los MP4 en cache antes de copiarlos a esta carpeta. Ejecuta `python check.py` para comprobar los cuatro archivos, generar las portadas y revisar las hojas de fotogramas. El render usa los fondos 3D ya calculados si existen. Al modificar el shader, genera los fondos en una nueva carpeta con VEYRA_WORK.
