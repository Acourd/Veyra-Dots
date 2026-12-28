// MaterialYZen ThemeSwitcher widget for GNOME Shell.
// Quick selector for Material You palettes (Blue, Green, Pink, Red, Yellow, Gray),
// Auto (Wallpaper color extraction), Dark/Light mode, and Solid/Glass surface.

import Clutter from 'gi://Clutter';
import St from 'gi://St';

import {boxLayoutProps} from '../../utils/gnomeCompat.js';
import {STATIC_PALETTES} from '../../lib/materialYou.js';

export const type = 'themeswitcher';
export const label = 'Material You Theme Switcher';
export const defaultSize = 'medium';
export const supportedSizes = ['medium', 'large'];

const PALETTE_ORDER = ['blue', 'green', 'pink', 'red', 'yellow', 'gray'];

function makePillButton(text, active, material, onClick) {
    const bg = active ? material.primaryContainer : material.surfaceContainer;
    const fg = active ? material.onPrimaryContainer : material.onSurfaceVariant;
    const border = active ? material.primary : material.outlineVariant;

    const btn = new St.Button({
        can_focus: true,
        reactive: true,
        style: `padding: 5px 11px; border-radius: 999px; background-color: ${bg}; `
            + `border: 1px solid ${border}; color: ${fg}; font-size: 11px; font-weight: 700;`,
    });
    btn.set_child(new St.Label({
        text,
        y_align: Clutter.ActorAlign.CENTER,
    }));
    btn.connect('clicked', onClick);
    return btn;
}

export function style(theme) {
    return `
        background-color: ${theme.background};
        border: ${theme.borderWidth}px solid ${theme.border};
        border-radius: ${theme.radius}px;
        padding: 0px;
    `;
}

export function render({body, theme, widget, settings}) {
    const material = theme.material ?? {
        surface: theme.background,
        surfaceContainer: 'rgba(255,255,255,0.08)',
        primary: theme.accent,
        primaryContainer: 'rgba(168,199,250,0.2)',
        onPrimaryContainer: theme.text,
        onSurface: theme.text,
        onSurfaceVariant: theme.muted,
        outline: theme.accent,
        outlineVariant: theme.border,
    };

    const compact = widget?.size === 'medium';
    const activePalette = settings?.get_string('material-palette') || 'auto';
    const pad = compact ? 12 : 18;

    const root = new St.BoxLayout(boxLayoutProps({
        vertical: true,
        x_expand: true,
        y_expand: true,
        style: `padding: ${pad}px; spacing: ${compact ? 10 : 14}px;`,
    }));

    // Header row: Brand + Mode & Surface pills
    const header = new St.BoxLayout(boxLayoutProps({
        vertical: false,
        x_expand: true,
        style: 'spacing: 6px;',
    }));

    const titleBox = new St.BoxLayout(boxLayoutProps({
        vertical: true,
        x_expand: true,
        style: 'spacing: 1px;',
    }));
    titleBox.add_child(new St.Label({
        text: 'MaterialYZen',
        style: `color: ${material.onSurface}; font-size: ${compact ? 13 : 15}px; font-weight: 700;`,
    }));
    const subtitle = activePalette === 'auto'
        ? `Auto · ${theme.dark ? 'Oscuro' : 'Claro'}`
        : `${STATIC_PALETTES[activePalette]?.label ?? activePalette} · ${theme.dark ? 'Oscuro' : 'Claro'}`;
    titleBox.add_child(new St.Label({
        text: subtitle,
        style: `color: ${material.onSurfaceVariant}; font-size: 10px; font-weight: 500;`,
    }));
    header.add_child(titleBox);

    const modeBtn = makePillButton(
        theme.dark ? 'Oscuro' : 'Claro',
        false,
        material,
        () => {
            if (!settings) return;
            settings.set_boolean('use-custom-widget-theme', true);
            settings.set_boolean('use-same-theme-for-both', true);
            settings.set_string('widget-theme-unified', theme.dark ? 'light' : 'dark');
        }
    );
    const surfaceBtn = makePillButton(
        theme.isGlass ? 'Glass' : 'Solid',
        theme.isGlass,
        material,
        () => {
            if (!settings) return;
            settings.set_int('style-mode', theme.isGlass ? 1 : 0);
        }
    );
    header.add_child(surfaceBtn);
    header.add_child(modeBtn);
    root.add_child(header);

    // Swatches row: Auto (Wallpaper) + 6 Material You palettes
    const swatchRow = new St.BoxLayout(boxLayoutProps({
        vertical: false,
        x_expand: true,
        y_expand: true,
        y_align: Clutter.ActorAlign.CENTER,
        style: `spacing: ${compact ? 7 : 10}px;`,
    }));

    const autoBtn = makePillButton(
        'Auto',
        activePalette === 'auto',
        material,
        () => {
            if (!settings) return;
            settings.set_boolean('style-use-custom-accent', false);
            settings.set_string('material-palette', 'auto');
        }
    );
    swatchRow.add_child(autoBtn);

    const swatchSize = compact ? 22 : 28;
    for (const id of PALETTE_ORDER) {
        const p = STATIC_PALETTES[id];
        const selected = activePalette === id;
        const btn = new St.Button({
            can_focus: true,
            reactive: true,
            y_align: Clutter.ActorAlign.CENTER,
            style: `width: ${swatchSize}px; height: ${swatchSize}px; border-radius: 999px; `
                + `background-color: ${p.swatch}; `
                + `border: ${selected ? 3 : 1}px solid ${selected ? material.onSurface : material.outlineVariant};`,
        });
        btn.connect('clicked', () => {
            if (!settings) return;
            settings.set_boolean('style-use-custom-accent', false);
            settings.set_string('material-palette', id);
        });
        swatchRow.add_child(btn);
    }

    root.add_child(swatchRow);
    body.add_child(root);
}
