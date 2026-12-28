# Veyra-Dots

**English** | [Español](README.es.md)

Windows 11 desktop setups — Rainmeter widgets, custom icons, wallpapers, and browser styles — grouped by visual theme. No bloatware and no third-party Rainmeter `.dll` plugins.

[Quick start](#quick-start) · [Themes](#themes) · [Installers](releases/) · [Linux / GNOME](Linux/veyra-desktop-widgets/README.md)

---

## Veyra-Dots REMIX · Trailer

https://github.com/user-attachments/assets/723bba55-a008-4491-95de-7e538743506a

<details>
<summary>Previous trailers and interactive edition</summary>

https://github.com/user-attachments/assets/689d621e-6450-416e-b4cd-c3631081fab4

> **Chapter II** · [Watch the English and Spanish MP4s](showcase/v2-cut7/README.md) · [Interactive edition](showcase/v2-cut8/README.md) · [First trailer](showcase/teaser.html)
>
> For the interactive edition, open `showcase/v2-cut8/teaser-v2-cut8.html` in Chromium from a local checkout. Keep the `showcase/` folder structure intact.

</details>

## Desktop screenshots

### Material You (Dark & Light)
| Amber — Dark | Amber — Light |
| :---: | :---: |
| ![Material You Amber Dark](showcase/material-you-amber-dark.jpg) | ![Material You Amber Light](showcase/material-you-amber-light.jpg) |
| **Sage — Dark** | **Sage — Light** |
| ![Material You Sage Dark](showcase/material-you-sage-dark.jpg) | ![Material You Sage Light](showcase/material-you-sage-light.jpg) |

### Samsung One UI 7 / 8 (OLED Dark & Pure Snow)
| Blue — OLED Dark | Blue — Pure Snow Light |
| :---: | :---: |
| ![One UI Blue Dark](showcase/one-ui-blue.jpg) | ![One UI Blue Light](showcase/one-ui-blue-light.jpg) |
| **Coral — OLED Dark** | **Coral — Pure Snow Light** |
| ![One UI Coral Dark](showcase/one-ui-coral.jpg) | ![One UI Coral Light](showcase/one-ui-coral-light.jpg) |

### macOS Sonoma / Sequoia
| Graphite — Dark | Graphite — Light |
| :---: | :---: |
| ![macOS Graphite Dark](showcase/macos-graphite-dark.png) | ![macOS Graphite Light](showcase/macos-graphite-light.jpg) |
| **Magenta — Auto Wall Dark** | **Magenta — Auto Wall Light** |
| ![macOS Magenta Dark](showcase/macos-magenta-darkwall.jpg) | ![macOS Magenta Light](showcase/macos-magenta-lightwall.jpg) |

---

## Themes

| Theme | Guide | Package version | Contents |
| :--- | :--- | :--- | :--- |
| **Material You** | [`themes/material-you/`](themes/material-you/README.md) | 2.0.0 | Material You widgets (Dark/Light, EN/ES, 6 palettes + Auto Wallpaper), Stylus v4.2.1 web styles, **72 4K wallpapers** (Material You Flat + AuraYou), 84 Expressive Pastel icons + 12 tonal palettes |
| **One UI** | [`themes/one-ui/`](themes/one-ui/README.md) | 3.1.1 | `OneUIZen` widgets (OLED Dark / Pure Snow Light, 5 accents + Auto Wallpaper, Retro Cassette, Now Bar, Weather), **36 4K wallpapers**, 168 icons (`oneui-vibrant` + `oneui-dark`) |
| **macOS** | [`themes/macos/`](themes/macos/README.md) | 2.0.0 | `MacOSZen` widgets (Sonoma/Sequoia): Menu Bar, Control Center, StandBy Clock, Dynamic Notch Hub, Weather, Audio, Battery, Activity Rings, 6 accents + active ring, 84 icons (`macos-sequoia`) |
| **Glass / Mica** | [`themes/glass/`](themes/glass/README.md) | 2.0.0 | `GlassZen` Direct2D widgets (Smoked Glass / Frosted Ice / Liquid Crystal, Weather, CPU Ring, Mic Slider, Focus Tracker, 6 Fluent accents + Auto Wall), **24 QHD wallpapers** (12 landscape and 12 portrait), 168 Frosted Ice icons |
| **Nothing OS** | [`themes/nothing/`](themes/nothing/README.md) | 2.4.0 | `NothingZen` Direct2D widgets (OLED Matte `#141416`, 85–95% monochrome + surgical `#D71921` red, dot-matrix telemetry, Flip Clock, GPU Dial, Power Deck), **30 4K wallpapers**, 168 icons (`nothing-mono` + `nothing-chalk`) |

### Companion Tools & Icons

- **Widgets.** The five packages include 220 Rainmeter widgets with no third-party `.dll` plugins. See each theme guide for its catalog.
- **V2 variants.** The installation script also copies 14 development variants across [Glass](themes/glass/rainmeter/Skins/GlassZen_V2/), [One UI](themes/one-ui/rainmeter/Skins/OneUIZen_V2/) and [Nothing](themes/nothing/rainmeter/Skins/NothingZen_V2/) when you install those themes. The `.rmskin` packages contain the base suites only.
- **Dock:** Screenshots use **[Muelle](https://github.com/crafter-station/Muelle)**. Both Muelle and the default Windows 11 Taskbar/Desktop have reversible icon scripts under `scripts/`.
- **Browser:** Stylus v4.2.1 userstyles (`themes/material-you/stylus/`) for Google, YouTube, Reddit, GitHub, WhatsApp Web, Linear, Wikipedia, X, Twitch, and AI apps (ChatGPT, Gemini, Claude, Grok, Perplexity, DeepSeek, AI Studio, NotebookLM), paired with **[Mynt New Tab](https://chromewebstore.google.com/detail/mynt-material-you-new-tab/jjpokbgpiljgndebfoljdeihhkpcpfgl)**.
- **Icons.** Eight styles for the same 84 apps give you **672 icons** in 256 × 256 PNG and multi-resolution ICO formats. Material You also includes [12 tonal palettes](themes/material-you/icons/m3-palettes/).

| Material You — Expressive Pastel (84) | One UI — Vibrant (84) | One UI — OLED Dark (84) |
| :---: | :---: | :---: |
| ![Material You Icons](themes/material-you/icons/preview.png) | ![One UI Vibrant Icons](themes/one-ui/icons/preview.png) | ![One UI Dark Icons](themes/one-ui/icons/preview-dark.png) |
| **Glass — Frosted Ice Dark (84)** | **Glass — Frosted Ice Light (84)** | **macOS — Sequoia Glass (84)** |
| ![Glass Dark Icons](themes/glass/icons/preview.png) | ![Glass Light Icons](themes/glass/icons/preview-light.png) | ![macOS Icons](themes/macos/icons/preview.png) |
| **Nothing OS — OLED Matte (84)** | **Nothing OS — Chalk Paper Light (84)** | |
| ![Nothing OLED Icons](themes/nothing/icons/preview.png) | ![Nothing Chalk Icons](themes/nothing/icons/preview-chalk.png) | |

---

## Future Integrations (Roadmap)

- **Desktop layouts.** The [five 1920 × 1080 layouts](layouts/) are available in beta. Support for additional resolutions and display scaling is planned.
- **New visual suites:** exploring additional distinct aesthetics (`Kinetic Obsidian` / `Paper Ink`).

---

## Quick Start

Install [Rainmeter 4.5 or later](https://www.rainmeter.net/) for widgets and layouts. Choose either of the first two options to install widgets. You can apply icons separately.

<details>
<summary><strong>Option 1 — Double-click <code>.rmskin</code> packages (easiest, no terminal)</strong></summary>

Download a package and double-click it to install. If the theme switcher does not open, load the file under `ThemeSwitcher` in **Manage Rainmeter**.

- [`MaterialYZen-v2.rmskin`](releases/MaterialYZen-v2.rmskin?raw=true) (48 widgets)
- [`OneUIZen-v2.rmskin`](releases/OneUIZen-v2.rmskin?raw=true) (63 widgets)
- [`MacOSZen-v2.rmskin`](releases/MacOSZen-v2.rmskin?raw=true) (32 widgets)
- [`GlassZen-v2.rmskin`](releases/GlassZen-v2.rmskin?raw=true) (38 widgets)
- [`NothingZen-v2.rmskin`](releases/NothingZen-v2.rmskin?raw=true) (39 widgets)

</details>

<details>
<summary><strong>Option 2 — PowerShell setup and optional extras</strong></summary>

If you already have the repository, open PowerShell in the `Veyra-Dots` root and start at step 2. Back up any custom settings first. The script overwrites files in the selected suites.

```powershell
# 1. Clone the repo
git clone --depth 1 https://github.com/Acourd/Veyra-Dots.git
Set-Location Veyra-Dots

# 2. Install Rainmeter widgets (material-you, one-ui, macos, glass, nothing, or all)
.\scripts\install-rainmeter.ps1 -Theme all
```

**Optional layouts (beta).** Install the matching widgets before loading a layout. The first command copies all five 1920 × 1080 layouts. Uncomment the second command to activate One UI and replace the current arrangement.

```powershell
.\scripts\install-layouts.ps1 -Layout all
# .\scripts\install-layouts.ps1 -Layout Veyra_OneUI -Load Veyra_OneUI

# Available layouts
# Veyra_OneUI | Veyra_Nothing | Veyra_Glass | Veyra_MacOS | Veyra_MaterialYou
```

**Muelle icons.** If you use [Muelle](https://github.com/crafter-station/Muelle), run just one command. Remove the leading `#` to use an alternative or restore your icons. `-Scale` accepts `0.90` to `1.08` and defaults to `1.05`.

```powershell
.\scripts\apply-muelle-icons.ps1 -Theme material-you
# .\scripts\apply-muelle-icons.ps1 -Theme one-ui -Variant vibrant
# .\scripts\apply-muelle-icons.ps1 -Theme one-ui -Variant dark
# .\scripts\apply-muelle-icons.ps1 -Theme macos
# .\scripts\apply-muelle-icons.ps1 -Theme glass
# .\scripts\apply-muelle-icons.ps1 -Theme nothing

# Restore original Muelle icons anytime:
# .\scripts\apply-muelle-icons.ps1 -Restore
```

</details>

<details>
<summary><strong>Option 3 — Default Windows 11 Desktop & Taskbar icons (no Muelle needed)</strong></summary>

Open PowerShell at the repository root and choose one example. For a commented command, remove the leading `#` before running it. The script updates supported `.lnk` shortcuts and backs up their settings under `%LOCALAPPDATA%\VeyraDots\`. `-RestartExplorer` restarts Windows Explorer to refresh the icons.

```powershell
# Apply to Desktop & pinned Taskbar (-Scope All | Desktop | Taskbar)
.\scripts\apply-windows-icons.ps1 -Theme material-you -RestartExplorer
# .\scripts\apply-windows-icons.ps1 -Theme one-ui -Variant dark -RestartExplorer
# .\scripts\apply-windows-icons.ps1 -Theme one-ui -Variant vibrant -Scope Taskbar -RestartExplorer

# Restore original Windows shortcut icons anytime:
# .\scripts\apply-windows-icons.ps1 -Restore -RestartExplorer
```

</details>

See the [Material You guide](themes/material-you/README.md) for Stylus and Mynt New Tab setup.

---

## Credits, Disclaimer & License

- Icon silhouette base: **[Graphite-Elegance](https://github.com/Acourd/Graphite-Elegance)** by Acourd.
- Dock in screenshots: **[Muelle](https://github.com/crafter-station/Muelle)** by Crafter Station.
- New Tab extension: **[Mynt — Material You New Tab](https://chromewebstore.google.com/detail/mynt-material-you-new-tab/jjpokbgpiljgndebfoljdeihhkpcpfgl)**.
- **Trademark Disclaimer:** Veyra-Dots is an independent, non-commercial, open-source project. It is **not** affiliated with, endorsed by, or sponsored by Google LLC, Samsung Electronics, Apple Inc., or any app/game publisher represented in the optional icon packs. All product names, trademarks, and logos belong to their respective owners and are used solely for nominative identification on the user's desktop.
- The project uses the **MIT** license. The [GNOME extension](Linux/veyra-desktop-widgets/README.md) retains its [GPL-3.0 license](Linux/veyra-desktop-widgets/LICENSE).
