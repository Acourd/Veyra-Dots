# Veyra-Dots

[English](README.md) | **Español**

Configuraciones de escritorio para Windows 11 — widgets de Rainmeter, iconos, fondos de pantalla y estilos web — organizadas por temática. Sin software pesado ni plugins `.dll` externos de Rainmeter.

---

## Showcase

https://github.com/user-attachments/assets/16a8c861-c458-4227-ac5a-5ca4d9b1222f

> Código fuente de la animación de arriba: [`showcase/teaser.html`](showcase/teaser.html) (ábrelo en cualquier navegador Chromium).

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

| Estilo | Carpeta | Estado | Qué incluye |
| :--- | :--- | :--- | :--- |
| **Material You** | [`themes/material-you/`](themes/material-you/README.md) | Listo (v3) | Widgets Material You (Oscuro/Claro, ES/EN, 6 paletas + Auto Wallpaper), estilos web Stylus v4.2.1, **59 wallpapers 4K** (Material You Flat + AuraYou Ceramic), 84 iconos Pastel Expressive (`m3-pastel`) + 12 paletas tonales (`m3-palettes`) |
| **One UI** | [`themes/one-ui/`](themes/one-ui/README.md) | Listo (v3.1) | Widgets `OneUIZen` (OLED Dark / Pure Snow Light, 5 acentos + Auto Wallpaper, Retro Cassette, Now Bar, Weather), **36 wallpapers 4K**, 168 iconos (`oneui-vibrant` + `oneui-dark`) |
| **macOS** | [`themes/macos/`](themes/macos/README.md) | Listo (v3) | Widgets `MacOSZen` (Sonoma/Sequoia): Menu Bar, Control Center, StandBy Clock, Dynamic Notch Hub, Weather, Audio, Battery, Activity Rings, 6 acentos + anillo activo, 84 iconos (`macos-sequoia`) |
| **Glass / Mica** | [`themes/glass/`](themes/glass/README.md) | Listo (v3) | Widgets Direct2D `GlassZen` (Smoked Glass / Frosted Ice / Liquid Crystal, Weather, CPU Ring, Mic Slider, Focus Tracker, 6 acentos Fluent + Auto Wall), **24 wallpapers QHD** (`Crystal`, `Ice`, `Smoked`), 168 iconos Frosted Ice |
| **Nothing OS** | [`themes/nothing/`](themes/nothing/README.md) | Listo (v3) | Widgets Direct2D `NothingZen` (OLED Matte `#141416`, 85–95% monocromo + rojo `#D71921`, matrices dot-matrix, Flip Clock, GPU Dial, Power Deck), **30 wallpapers 4K**, 168 iconos (`nothing-mono` + `nothing-chalk`) |

### Herramientas e Iconos

- **Widgets:** 220 widgets de Rainmeter repartidos en las cinco suites (`MaterialYZen`: 48, `OneUIZen`: 63, `MacOSZen`: 32, `GlassZen`: 38, `NothingZen`: 39), sin `.dll` de terceros y auditados con trazos Direct2D enteros para máxima nitidez.
- **Dock:** Las capturas usan **[Muelle](https://github.com/crafter-station/Muelle)**. Tanto Muelle como el Escritorio y la Barra de Tareas nativa de Windows 11 tienen scripts reversibles en `scripts/`.
- **Navegador:** Estilos Stylus v4.2.1 (`themes/material-you/stylus/`) para Google, YouTube, Reddit, GitHub, WhatsApp Web, Linear, Wikipedia, X, Twitch y apps de IA (ChatGPT, Gemini, Claude, Grok, Perplexity, DeepSeek, AI Studio y NotebookLM), junto con **[Mynt New Tab](https://chromewebstore.google.com/detail/mynt-material-you-new-tab/jjpokbgpiljgndebfoljdeihhkpcpfgl)**.
- **Iconos (672 iconos principales en 8 estilos + 12 paletas tonales de Material You — 84 apps diarias c/u en PNG 256×256 + ICO de 6 resoluciones):** Navegadores (`Chrome`, `Edge`, `Firefox`, `Brave`, `Opera GX`, `Vivaldi`, `Zen Browser`, `Helium`), Juegos (`Steam`, `Epic`, `Riot`, `Valorant`, `GTA V`, `Minecraft`, `Roblox`, `CS2`, `League of Legends`, `Fortnite`, `Genshin`, `Xbox`, `Terraria`, etc.), Productividad (`VS Code`, `Notion`, `Obsidian`, `Linear`, `Figma`, `Blender`, `Word`, `Excel`, `PowerPoint`, etc.), Música/Redes (`Spotify`, `YouTube Music`, `YouTube`, `VLC`, `OBS`, `Discord`, `WhatsApp`, `Telegram`, `Reddit`), IA y Utilidades — sobre siluetas de **[Graphite-Elegance](https://github.com/Acourd/Graphite-Elegance)** + vectores 512px propios.

| Material You — Expressive Pastel (84) | One UI — Vibrant (84) | One UI — OLED Dark (84) |
| :---: | :---: | :---: |
| ![Iconos Material You](themes/material-you/icons/preview.png) | ![Iconos One UI Vibrant](themes/one-ui/icons/preview.png) | ![Iconos One UI Dark](themes/one-ui/icons/preview-dark.png) |
| **Glass — Frosted Ice Oscuro (84)** | **Glass — Frosted Ice Claro (84)** | **macOS — Sequoia Glass (84)** |
| ![Iconos Glass Oscuro](themes/glass/icons/preview.png) | ![Iconos Glass Claro](themes/glass/icons/preview-light.png) | ![Iconos macOS](themes/macos/icons/preview.png) |
| **Nothing OS — OLED Matte (84)** | **Nothing OS — Chalk Paper Claro (84)** | |
| ![Iconos Nothing OLED](themes/nothing/icons/preview.png) | ![Iconos Nothing Chalk](themes/nothing/icons/preview-chalk.png) | |

---

## Plantillas Listas de Escritorio (Rainmeter Layouts — Opcional / Beta)

> **Estado (en desarrollo):** los 5 diseños preconfigurados en [`layouts/`](layouts/) son **opcionales** y siguen en ajuste estético para distintas resoluciones y escalados DPI. Puedes instalarlos como punto de partida rápido o acomodar cada widget a tu gusto.

Incluye **5 Diseños (Layouts) con composiciones distintas por temática** en [`layouts/`](layouts/):

| Diseño | Suite | Widgets incluidos | Comando rápido de carga |
| :--- | :--- | :--- | :--- |
| **`Veyra_OneUI`** | `OneUIZen` | `OneUIDatePill`, `OneUIWeatherCard`, `OneUIQuote`, `OneUINowBar`, `OneUICassette`, `OneUIBatteryPill`, `OneUIRamCard`, `OneUIAiRail`, `OneUISwitcher` | `.\scripts\install-layouts.ps1 -Layout Veyra_OneUI -Load Veyra_OneUI` |
| **`Veyra_Nothing`** | `NothingZen` | `NothingFlipClock`, `NothingWeatherMatrix`, `NothingTodayDial`, `NothingMemoPad`, `NothingVinylPlayer`, `NothingBatteryPill`, `NothingRamMatrix`, `NothingAiPad`, `NothingSwitcher` | `.\scripts\install-layouts.ps1 -Layout Veyra_Nothing -Load Veyra_Nothing` |
| **`Veyra_Glass`** | `GlassZen` | `GlassTodaySquircle`, `GlassWeatherCard`, `GlassMemoCard`, `GlassMusicBar`, `GlassBatteryRing`, `GlassCpuRing`, `GlassRamCapsule`, `GlassMicSlider`, `GlassSwitcher` | `.\scripts\install-layouts.ps1 -Layout Veyra_Glass -Load Veyra_Glass` |
| **`Veyra_MacOS`** | `MacOSZen` | `MacOSCalendarDay`, `MacOSWeatherCard`, `MacOSNote`, `MacOSDock`, `MacOSNowPlayingCard`, `MacOSBatteryBar`, `MacOSAudioPill`, `MacOSSwitcher` | `.\scripts\install-layouts.ps1 -Layout Veyra_MacOS -Load Veyra_MacOS` |
| **`Veyra_MaterialYou`** | `MaterialYZen` | `ClockAnalogHybrid`, `WeatherSquircle`, `QuickMemo`, `MusicCompact`, `BatteryPill`, `RamCard`, `UptimePill`, `ThemeSwitcher` | `.\scripts\install-layouts.ps1 -Layout Veyra_MaterialYou -Load Veyra_MaterialYou` |

```powershell
# Instala todas las suites + todas las plantillas y carga OneUI al instante:
.\scripts\install-rainmeter.ps1 -Theme all
.\scripts\install-layouts.ps1 -Layout all -Load Veyra_OneUI
```

---

## Instalación rápida

Elige el método que prefieras y haz clic para desplegar los pasos:

<details>
<summary><strong>Opción 1 — Paquetes <code>.rmskin</code> en doble clic (la más fácil, sin terminal)</strong></summary>

Descarga y haz doble clic sobre el paquete que quieras en [`releases/`](releases/):
- [`MaterialYZen-v2.rmskin`](releases/MaterialYZen-v2.rmskin) (44 widgets)
- [`OneUIZen-v2.rmskin`](releases/OneUIZen-v2.rmskin) (54 widgets)
- [`MacOSZen-v2.rmskin`](releases/MacOSZen-v2.rmskin) (28 widgets)
- [`GlassZen-v2.rmskin`](releases/GlassZen-v2.rmskin) (24 widgets)
- [`NothingZen-v2.rmskin`](releases/NothingZen-v2.rmskin) (24 widgets)

</details>

<details>
<summary><strong>Opción 2 — Instalación completa por PowerShell (Widgets + Iconos en Muelle)</strong></summary>

```powershell
# 1. Clona el repositorio
git clone https://github.com/Acourd/Veyra-Dots.git
cd Veyra-Dots

# 2. Instala los widgets de Rainmeter (material-you, one-ui, macos, glass, nothing o all)
.\scripts\install-rainmeter.ps1 -Theme all

# 3. Instala las plantillas (Diseños / Layouts) con todos los widgets ya acomodados en 1920x1080
.\scripts\install-layouts.ps1 -Layout all -Load Veyra_OneUI

# (Opcional) Cambia entre cualquiera de las 5 plantillas ya listas:
# Veyra_OneUI | Veyra_Nothing | Veyra_Glass | Veyra_MacOS | Veyra_MaterialYou
.\scripts\install-layouts.ps1 -Layout Veyra_Nothing -Load Veyra_Nothing

# 4. (Opcional) Aplica los iconos en el dock Muelle (con respaldo automático; -Scale 0.90–1.08, por defecto 1.05)
.\scripts\apply-muelle-icons.ps1 -Theme material-you
.\scripts\apply-muelle-icons.ps1 -Theme one-ui -Variant vibrant
.\scripts\apply-muelle-icons.ps1 -Theme one-ui -Variant dark
.\scripts\apply-muelle-icons.ps1 -Theme macos
.\scripts\apply-muelle-icons.ps1 -Theme glass
.\scripts\apply-muelle-icons.ps1 -Theme nothing

# Restaura los iconos originales de Muelle cuando quieras:
.\scripts\apply-muelle-icons.ps1 -Restore
```

</details>

<details>
<summary><strong>Opción 3 — Iconos para Escritorio y Barra de Tareas nativa de Windows 11 (sin Muelle)</strong></summary>

Aplica los packs `.ico` directamente a tus accesos directos del Escritorio y las apps fijadas en la barra de tareas de Windows. Guarda copia de seguridad automática en `%LOCALAPPDATA%\VeyraDots\` para revertir cuando quieras.

```powershell
# Aplicar en Escritorio y Barra de Tareas (-Scope All | Desktop | Taskbar)
.\scripts\apply-windows-icons.ps1 -Theme material-you -RestartExplorer
.\scripts\apply-windows-icons.ps1 -Theme one-ui -Variant dark -RestartExplorer
.\scripts\apply-windows-icons.ps1 -Theme one-ui -Variant vibrant -Scope Taskbar -RestartExplorer

# Restaurar los iconos originales de Windows cuando quieras:
.\scripts\apply-windows-icons.ps1 -Restore -RestartExplorer
```

</details>

Para instalar **Stylus v4.2.1**, **Mynt New Tab** o ver el catálogo completo de widgets de cada estilo, abre el README correspondiente dentro de `themes/`.

---

## Créditos, Aviso Legal y Licencia

- Base de siluetas de iconos: **[Graphite-Elegance](https://github.com/Acourd/Graphite-Elegance)** de Acourd.
- Dock en las capturas: **[Muelle](https://github.com/crafter-station/Muelle)** de Crafter Station.
- Extensión de Nueva Pestaña: **[Mynt — Material You New Tab](https://chromewebstore.google.com/detail/mynt-material-you-new-tab/jjpokbgpiljgndebfoljdeihhkpcpfgl)**.
- **Aviso de Marcas Registradas:** Veyra-Dots es un proyecto independiente, gratuito y de código abierto sin fines de lucro. **No** está afiliado, patrocinado ni respaldado por Google LLC, Samsung Electronics, Apple Inc. ni por los creadores de las aplicaciones o videojuegos representados en los packs de iconos opcionales. Todos los nombres de productos, marcas comerciales y logotipos pertenecen a sus respectivos propietarios y se utilizan únicamente con fines identificativos en el escritorio del usuario.
- Licencia: **MIT**.
