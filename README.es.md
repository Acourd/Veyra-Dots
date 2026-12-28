# Veyra-Dots

[English](README.md) | **Español**

Configuraciones de escritorio para Windows 11 — widgets de Rainmeter, iconos, fondos de pantalla y estilos web — organizadas por temática. Sin software pesado ni plugins `.dll` externos de Rainmeter.

[Instalación rápida](#instalación-rápida) · [Temáticas](#temáticas) · [Instaladores](releases/) · [Linux / GNOME](Linux/veyra-desktop-widgets/README.md)

---

## Tráiler · Veyra-Dots REMIX

https://github.com/user-attachments/assets/8fd3982a-bad1-4840-ad51-f41f1e6546ac

<details>
<summary>Montajes anteriores y edición interactiva</summary>

https://github.com/user-attachments/assets/16a8c861-c458-4227-ac5a-5ca4d9b1222f

> **Chapter II** · [Ver los MP4 en español e inglés](showcase/v2-cut7/README.md) · [Edición interactiva](showcase/v2-cut8/README.md) · [Primer tráiler](showcase/teaser.html)
>
> Para la edición interactiva, abre `showcase/v2-cut8/teaser-v2-cut8.html` en Chromium desde una copia local del repositorio. Conserva la estructura de `showcase/`.

</details>

## Capturas de escritorio

### Material You (Oscuro y Claro)
| Ámbar — Oscuro | Ámbar — Claro |
| :---: | :---: |
| ![Material You Ámbar Oscuro](showcase/material-you-amber-dark.jpg) | ![Material You Ámbar Claro](showcase/material-you-amber-light.jpg) |
| **Salvia — Oscuro** | **Salvia — Claro** |
| ![Material You Salvia Oscuro](showcase/material-you-sage-dark.jpg) | ![Material You Salvia Claro](showcase/material-you-sage-light.jpg) |

### Samsung One UI 7 / 8 (OLED Oscuro y Pure Snow)
| Azul — OLED Oscuro | Azul — Pure Snow Claro |
| :---: | :---: |
| ![One UI Azul Oscuro](showcase/one-ui-blue.jpg) | ![One UI Azul Claro](showcase/one-ui-blue-light.jpg) |
| **Coral — OLED Oscuro** | **Coral — Pure Snow Claro** |
| ![One UI Coral Oscuro](showcase/one-ui-coral.jpg) | ![One UI Coral Claro](showcase/one-ui-coral-light.jpg) |

### macOS Sonoma / Sequoia
| Grafito — Oscuro | Grafito — Claro |
| :---: | :---: |
| ![macOS Grafito Oscuro](showcase/macos-graphite-dark.png) | ![macOS Grafito Claro](showcase/macos-graphite-light.jpg) |
| **Magenta — Auto Wall Oscuro** | **Magenta — Auto Wall Claro** |
| ![macOS Magenta Oscuro](showcase/macos-magenta-darkwall.jpg) | ![macOS Magenta Claro](showcase/macos-magenta-lightwall.jpg) |

---

## Temáticas

| Estilo | Guía | Versión del paquete | Contenido |
| :--- | :--- | :--- | :--- |
| **Material You** | [`themes/material-you/`](themes/material-you/README.md) | 2.0.0 | Widgets Material You (Oscuro/Claro, ES/EN, 6 paletas + Auto Wallpaper), estilos web Stylus v4.2.1, **72 wallpapers 4K** (Material You Flat + AuraYou), 84 iconos Pastel Expressive (`m3-pastel`) + 12 paletas tonales (`m3-palettes`) |
| **One UI** | [`themes/one-ui/`](themes/one-ui/README.md) | 3.1.1 | Widgets `OneUIZen` (OLED Dark / Pure Snow Light, 5 acentos + Auto Wallpaper, Retro Cassette, Now Bar, Weather), **36 wallpapers 4K**, 168 iconos (`oneui-vibrant` + `oneui-dark`) |
| **macOS** | [`themes/macos/`](themes/macos/README.md) | 2.0.0 | Widgets `MacOSZen` (Sonoma/Sequoia): Menu Bar, Control Center, StandBy Clock, Dynamic Notch Hub, Weather, Audio, Battery, Activity Rings, 6 acentos + anillo activo, 84 iconos (`macos-sequoia`) |
| **Glass / Mica** | [`themes/glass/`](themes/glass/README.md) | 2.0.0 | Widgets Direct2D `GlassZen` (Smoked Glass / Frosted Ice / Liquid Crystal, Weather, CPU Ring, Mic Slider, Focus Tracker, 6 acentos Fluent + Auto Wall), **24 wallpapers QHD** (12 horizontales y 12 verticales), 168 iconos Frosted Ice |
| **Nothing OS** | [`themes/nothing/`](themes/nothing/README.md) | 2.4.0 | Widgets Direct2D `NothingZen` (OLED Matte `#141416`, 85–95% monocromo + rojo `#D71921`, matrices dot-matrix, Flip Clock, GPU Dial, Power Deck), **30 wallpapers 4K**, 168 iconos (`nothing-mono` + `nothing-chalk`) |

### Herramientas e Iconos

- **Widgets.** Los cinco paquetes incluyen 220 widgets de Rainmeter, sin plugins `.dll` de terceros. Cada guía detalla su contenido.
- **Variantes V2.** El script de instalación también copia 14 variantes de desarrollo de [Glass](themes/glass/rainmeter/Skins/GlassZen_V2/), [One UI](themes/one-ui/rainmeter/Skins/OneUIZen_V2/) y [Nothing](themes/nothing/rainmeter/Skins/NothingZen_V2/) al instalar esas temáticas. Los paquetes `.rmskin` solo incluyen las suites base.
- **Dock:** Las capturas usan **[Muelle](https://github.com/crafter-station/Muelle)**. Tanto Muelle como el Escritorio y la Barra de Tareas nativa de Windows 11 tienen scripts reversibles en `scripts/`.
- **Navegador:** Estilos Stylus v4.2.1 (`themes/material-you/stylus/`) para Google, YouTube, Reddit, GitHub, WhatsApp Web, Linear, Wikipedia, X, Twitch y apps de IA (ChatGPT, Gemini, Claude, Grok, Perplexity, DeepSeek, AI Studio y NotebookLM), junto con **[Mynt New Tab](https://chromewebstore.google.com/detail/mynt-material-you-new-tab/jjpokbgpiljgndebfoljdeihhkpcpfgl)**.
- **Iconos.** Ocho estilos para las mismas 84 aplicaciones suman **672 iconos** en PNG de 256 × 256 e ICO multirresolución. Material You añade [12 paletas tonales](themes/material-you/icons/m3-palettes/) aparte.

| Material You — Expressive Pastel (84) | One UI — Vibrant (84) | One UI — OLED Dark (84) |
| :---: | :---: | :---: |
| ![Iconos Material You](themes/material-you/icons/preview.png) | ![Iconos One UI Vibrant](themes/one-ui/icons/preview.png) | ![Iconos One UI Dark](themes/one-ui/icons/preview-dark.png) |
| **Glass — Frosted Ice Oscuro (84)** | **Glass — Frosted Ice Claro (84)** | **macOS — Sequoia Glass (84)** |
| ![Iconos Glass Oscuro](themes/glass/icons/preview.png) | ![Iconos Glass Claro](themes/glass/icons/preview-light.png) | ![Iconos macOS](themes/macos/icons/preview.png) |
| **Nothing OS — OLED Matte (84)** | **Nothing OS — Chalk Paper Claro (84)** | |
| ![Iconos Nothing OLED](themes/nothing/icons/preview.png) | ![Iconos Nothing Chalk](themes/nothing/icons/preview-chalk.png) | |

---

## Integraciones a Futuro (Roadmap)

- **Diseños de escritorio.** Los [cinco diseños para 1920 × 1080](layouts/) ya están disponibles en beta. Queda pendiente la adaptación a otras resoluciones y escalas de pantalla.
- **Nuevas suites visuales:** en exploración identidades adicionales (`Kinetic Obsidian` / `Paper Ink`).

---

## Instalación rápida

Para los widgets y diseños, instala [Rainmeter 4.5 o posterior](https://www.rainmeter.net/). Elige una de las dos primeras opciones para instalar los widgets. Los iconos se pueden aplicar por separado.

<details>
<summary><strong>Opción 1 — Paquetes <code>.rmskin</code> en doble clic (la más fácil, sin terminal)</strong></summary>

Descarga un paquete y haz doble clic para instalarlo. Si el selector no se abre, carga el archivo de `ThemeSwitcher` desde **Administrar Rainmeter**.

- [`MaterialYZen-v2.rmskin`](releases/MaterialYZen-v2.rmskin?raw=true) (48 widgets)
- [`OneUIZen-v2.rmskin`](releases/OneUIZen-v2.rmskin?raw=true) (63 widgets)
- [`MacOSZen-v2.rmskin`](releases/MacOSZen-v2.rmskin?raw=true) (32 widgets)
- [`GlassZen-v2.rmskin`](releases/GlassZen-v2.rmskin?raw=true) (38 widgets)
- [`NothingZen-v2.rmskin`](releases/NothingZen-v2.rmskin?raw=true) (39 widgets)

</details>

<details>
<summary><strong>Opción 2 — Widgets por PowerShell y extras opcionales</strong></summary>

Si ya tienes el repositorio, abre PowerShell en la raíz de `Veyra-Dots` y empieza en el paso 2. El script sobrescribe los archivos de las suites elegidas. Guarda antes tus ajustes personalizados.

```powershell
# 1. Clona el repositorio
git clone --depth 1 https://github.com/Acourd/Veyra-Dots.git
Set-Location Veyra-Dots

# 2. Instala los widgets de Rainmeter (material-you, one-ui, macos, glass, nothing o all)
.\scripts\install-rainmeter.ps1 -Theme all
```

**Diseños opcionales (beta).** Instala los widgets de la temática antes de cargar su diseño. El primer comando copia los cinco diseños para 1920 × 1080. Quita el `#` del segundo comando para activar el de One UI y sustituir la disposición actual.

```powershell
.\scripts\install-layouts.ps1 -Layout all
# .\scripts\install-layouts.ps1 -Layout Veyra_OneUI -Load Veyra_OneUI

# Diseños disponibles
# Veyra_OneUI | Veyra_Nothing | Veyra_Glass | Veyra_MacOS | Veyra_MaterialYou
```

**Iconos de Muelle.** Si usas [Muelle](https://github.com/crafter-station/Muelle), ejecuta un solo comando. Para usar otra variante o restaurar tus iconos, quita el `#` de la línea elegida. `-Scale` admite valores de `0.90` a `1.08` y usa `1.05` por defecto.

```powershell
.\scripts\apply-muelle-icons.ps1 -Theme material-you
# .\scripts\apply-muelle-icons.ps1 -Theme one-ui -Variant vibrant
# .\scripts\apply-muelle-icons.ps1 -Theme one-ui -Variant dark
# .\scripts\apply-muelle-icons.ps1 -Theme macos
# .\scripts\apply-muelle-icons.ps1 -Theme glass
# .\scripts\apply-muelle-icons.ps1 -Theme nothing

# Restaura los iconos originales de Muelle cuando quieras:
# .\scripts\apply-muelle-icons.ps1 -Restore
```

</details>

<details>
<summary><strong>Opción 3 — Iconos para Escritorio y Barra de Tareas nativa de Windows 11 (sin Muelle)</strong></summary>

Abre PowerShell en la raíz del repositorio y elige un ejemplo. Si la línea empieza por `#`, quítalo antes de ejecutarla. El script modifica los accesos directos `.lnk` compatibles y guarda una copia de sus ajustes en `%LOCALAPPDATA%\VeyraDots\`. `-RestartExplorer` reinicia el Explorador de Windows para actualizar los iconos.

```powershell
# Aplicar en Escritorio y Barra de Tareas (-Scope All | Desktop | Taskbar)
.\scripts\apply-windows-icons.ps1 -Theme material-you -RestartExplorer
# .\scripts\apply-windows-icons.ps1 -Theme one-ui -Variant dark -RestartExplorer
# .\scripts\apply-windows-icons.ps1 -Theme one-ui -Variant vibrant -Scope Taskbar -RestartExplorer

# Restaurar los iconos originales de Windows cuando quieras:
# .\scripts\apply-windows-icons.ps1 -Restore -RestartExplorer
```

</details>

Consulta la [guía de Material You](themes/material-you/README.md) para instalar Stylus y Mynt New Tab.

---

## Créditos, Aviso Legal y Licencia

- Base de siluetas de iconos: **[Graphite-Elegance](https://github.com/Acourd/Graphite-Elegance)** de Acourd.
- Dock en las capturas: **[Muelle](https://github.com/crafter-station/Muelle)** de Crafter Station.
- Extensión de Nueva Pestaña: **[Mynt — Material You New Tab](https://chromewebstore.google.com/detail/mynt-material-you-new-tab/jjpokbgpiljgndebfoljdeihhkpcpfgl)**.
- **Aviso de Marcas Registradas:** Veyra-Dots es un proyecto independiente, gratuito y de código abierto sin fines de lucro. **No** está afiliado, patrocinado ni respaldado por Google LLC, Samsung Electronics, Apple Inc. ni por los creadores de las aplicaciones o videojuegos representados en los packs de iconos opcionales. Todos los nombres de productos, marcas comerciales y logotipos pertenecen a sus respectivos propietarios y se utilizan únicamente con fines identificativos en el escritorio del usuario.
- El proyecto usa la licencia **MIT**. La [extensión de GNOME](Linux/veyra-desktop-widgets/README.md) conserva su [licencia GPL-3.0](Linux/veyra-desktop-widgets/LICENSE).
