// Material You (Material Design 3) palette engine for Veyra-Dots Widgets.
// Supports 6 MaterialYZen static palettes + dynamic wallpaper color extraction
// via GdkPixbuf (pure GJS, no external dependencies).

import GdkPixbuf from 'gi://GdkPixbuf';
import Gio from 'gi://Gio';

const BACKGROUND_SCHEMA = 'org.gnome.desktop.background';

function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
}

function rgbToHsl(r, g, b) {
    r /= 255;
    g /= 255;
    b /= 255;
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    let h = 0;
    let s = 0;
    const l = (max + min) / 2;

    if (max !== min) {
        const d = max - min;
        s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
        switch (max) {
            case r: h = (g - b) / d + (g < b ? 6 : 0); break;
            case g: h = (b - r) / d + 2; break;
            default: h = (r - g) / d + 4; break;
        }
        h /= 6;
    }
    return {h: h * 360, s, l};
}

function hslToHex(h, s, l) {
    h = ((h % 360) + 360) % 360 / 360;
    s = clamp(s, 0, 1);
    l = clamp(l, 0, 1);

    const hue2rgb = (p, q, t) => {
        if (t < 0) t += 1;
        if (t > 1) t -= 1;
        if (t < 1 / 6) return p + (q - p) * 6 * t;
        if (t < 1 / 2) return q;
        if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
        return p;
    };

    let r, g, b;
    if (s === 0) {
        r = g = b = l;
    } else {
        const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
        const p = 2 * l - q;
        r = hue2rgb(p, q, h + 1 / 3);
        g = hue2rgb(p, q, h);
        b = hue2rgb(p, q, h - 1 / 3);
    }

    const hex = x => Math.round(clamp(x, 0, 1) * 255).toString(16).padStart(2, '0');
    return `#${hex(r)}${hex(g)}${hex(b)}`;
}

function hexToRgba(hex, alpha) {
    const clean = hex.replace('#', '');
    const r = parseInt(clean.slice(0, 2), 16);
    const g = parseInt(clean.slice(2, 4), 16);
    const b = parseInt(clean.slice(4, 6), 16);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export const STATIC_PALETTES = {
    blue: {
        label: 'Blue',
        swatch: '#A8C7FA',
        dark: {
            surface: '#13171F',
            surfaceContainer: '#1D2430',
            primary: '#A8C7FA',
            onPrimary: '#062E6F',
            primaryContainer: '#1F3F73',
            onPrimaryContainer: '#D3E3FD',
            outline: 'rgba(110, 145, 204, 0.88)',
            outlineVariant: 'rgba(55, 73, 104, 0.72)',
            onSurface: '#E3E8F0',
            onSurfaceVariant: '#A6B2C8',
        },
        light: {
            surface: '#F4F7FE',
            surfaceContainer: '#E4ECFA',
            primary: '#1B5BC4',
            onPrimary: '#FFFFFF',
            primaryContainer: '#D3E3FD',
            onPrimaryContainer: '#0B2D66',
            outline: 'rgba(116, 147, 204, 0.88)',
            outlineVariant: 'rgba(190, 205, 232, 0.75)',
            onSurface: '#181C24',
            onSurfaceVariant: '#465266',
        },
    },
    green: {
        label: 'Green',
        swatch: '#A8DAB5',
        dark: {
            surface: '#111814',
            surfaceContainer: '#1A261F',
            primary: '#A8DAB5',
            onPrimary: '#0B381B',
            primaryContainer: '#1E4D2F',
            onPrimaryContainer: '#C4EED0',
            outline: 'rgba(104, 168, 126, 0.85)',
            outlineVariant: 'rgba(54, 88, 66, 0.72)',
            onSurface: '#E1EAE4',
            onSurfaceVariant: '#A3B8AA',
        },
        light: {
            surface: '#F3FAF5',
            surfaceContainer: '#E1F2E6',
            primary: '#1E6E3E',
            onPrimary: '#FFFFFF',
            primaryContainer: '#C4EED0',
            onPrimaryContainer: '#0A3319',
            outline: 'rgba(98, 160, 118, 0.85)',
            outlineVariant: 'rgba(182, 214, 192, 0.78)',
            onSurface: '#161F19',
            onSurfaceVariant: '#44594B',
        },
    },
    pink: {
        label: 'Pink',
        swatch: '#F5B2CF',
        dark: {
            surface: '#1B1317',
            surfaceContainer: '#291D23',
            primary: '#F5B2CF',
            onPrimary: '#521433',
            primaryContainer: '#6D2649',
            onPrimaryContainer: '#FFD8E8',
            outline: 'rgba(196, 120, 155, 0.85)',
            outlineVariant: 'rgba(98, 58, 76, 0.72)',
            onSurface: '#EFE2E8',
            onSurfaceVariant: '#C4A8B5',
        },
        light: {
            surface: '#FEF4F8',
            surfaceContainer: '#F8E3EC',
            primary: '#A33D6E',
            onPrimary: '#FFFFFF',
            primaryContainer: '#FFD8E8',
            onPrimaryContainer: '#420B26',
            outline: 'rgba(188, 110, 146, 0.85)',
            outlineVariant: 'rgba(226, 186, 205, 0.78)',
            onSurface: '#22171C',
            onSurfaceVariant: '#614653',
        },
    },
    red: {
        label: 'Red',
        swatch: '#F28B82',
        dark: {
            surface: '#1B1312',
            surfaceContainer: '#2A1D1B',
            primary: '#F28B82',
            onPrimary: '#5C120E',
            primaryContainer: '#7B231D',
            onPrimaryContainer: '#FFDAD6',
            outline: 'rgba(198, 114, 108, 0.85)',
            outlineVariant: 'rgba(102, 56, 52, 0.72)',
            onSurface: '#F0E2E1',
            onSurfaceVariant: '#C4A6A3',
        },
        light: {
            surface: '#FEF4F3',
            surfaceContainer: '#F9E3E1',
            primary: '#B3261E',
            onPrimary: '#FFFFFF',
            primaryContainer: '#FFDAD6',
            onPrimaryContainer: '#410E0B',
            outline: 'rgba(190, 104, 98, 0.85)',
            outlineVariant: 'rgba(226, 184, 180, 0.78)',
            onSurface: '#221716',
            onSurfaceVariant: '#614644',
        },
    },
    yellow: {
        label: 'Yellow',
        swatch: '#FDD663',
        dark: {
            surface: '#19160F',
            surfaceContainer: '#262217',
            primary: '#FDD663',
            onPrimary: '#423000',
            primaryContainer: '#5C4400',
            onPrimaryContainer: '#FFE8A3',
            outline: 'rgba(192, 162, 86, 0.85)',
            outlineVariant: 'rgba(94, 80, 44, 0.72)',
            onSurface: '#EDE7D9',
            onSurfaceVariant: '#BFB59B',
        },
        light: {
            surface: '#FEF9EE',
            surfaceContainer: '#F7ECD2',
            primary: '#8A6100',
            onPrimary: '#FFFFFF',
            primaryContainer: '#FFE8A3',
            onPrimaryContainer: '#2E1E00',
            outline: 'rgba(176, 144, 68, 0.85)',
            outlineVariant: 'rgba(220, 204, 164, 0.78)',
            onSurface: '#201C13',
            onSurfaceVariant: '#59503C',
        },
    },
    gray: {
        label: 'Gray',
        swatch: '#C4C7C5',
        dark: {
            surface: '#151617',
            surfaceContainer: '#212325',
            primary: '#C4C7C5',
            onPrimary: '#1F2120',
            primaryContainer: '#3B3E3C',
            onPrimaryContainer: '#E3E5E4',
            outline: 'rgba(148, 152, 156, 0.80)',
            outlineVariant: 'rgba(72, 75, 78, 0.72)',
            onSurface: '#E5E7E9',
            onSurfaceVariant: '#A9ADB2',
        },
        light: {
            surface: '#F6F7F8',
            surfaceContainer: '#E8EAED',
            primary: '#4A4E54',
            onPrimary: '#FFFFFF',
            primaryContainer: '#D8DCE0',
            onPrimaryContainer: '#1B1D1F',
            outline: 'rgba(130, 134, 140, 0.80)',
            outlineVariant: 'rgba(196, 200, 206, 0.78)',
            onSurface: '#1B1D1F',
            onSurfaceVariant: '#52565C',
        },
    },
};

export function paletteFromSeedHex(seedHex, dark) {
    const clean = String(seedHex || '#A8C7FA').replace('#', '');
    const r = parseInt(clean.slice(0, 2), 16) || 168;
    const g = parseInt(clean.slice(2, 4), 16) || 199;
    const b = parseInt(clean.slice(4, 6), 16) || 250;
    const {h, s} = rgbToHsl(r, g, b);
    const neutralS = Math.min(0.22, Math.max(0.06, s * 0.28));
    const accentS = s < 0.08 ? 0.08 : clamp(s, 0.55, 0.88);

    if (dark) {
        const primary = hslToHex(h, accentS, 0.78);
        const outlineHex = hslToHex(h, neutralS * 1.6, 0.58);
        const outlineVarHex = hslToHex(h, neutralS * 1.4, 0.30);
        return {
            surface: hslToHex(h, neutralS, 0.09),
            surfaceContainer: hslToHex(h, neutralS, 0.15),
            primary,
            onPrimary: hslToHex(h, accentS, 0.16),
            primaryContainer: hslToHex(h, accentS * 0.75, 0.28),
            onPrimaryContainer: hslToHex(h, accentS, 0.90),
            outline: hexToRgba(outlineHex, 0.86),
            outlineVariant: hexToRgba(outlineVarHex, 0.74),
            onSurface: hslToHex(h, 0.14, 0.91),
            onSurfaceVariant: hslToHex(h, 0.16, 0.72),
        };
    }

    const primary = hslToHex(h, accentS, 0.42);
    const outlineHex = hslToHex(h, neutralS * 1.6, 0.56);
    const outlineVarHex = hslToHex(h, neutralS * 1.4, 0.82);
    return {
        surface: hslToHex(h, neutralS, 0.97),
        surfaceContainer: hslToHex(h, neutralS * 1.2, 0.92),
        primary,
        onPrimary: '#FFFFFF',
        primaryContainer: hslToHex(h, accentS * 0.85, 0.88),
        onPrimaryContainer: hslToHex(h, accentS, 0.16),
        outline: hexToRgba(outlineHex, 0.85),
        outlineVariant: hexToRgba(outlineVarHex, 0.78),
        onSurface: hslToHex(h, 0.14, 0.12),
        onSurfaceVariant: hslToHex(h, 0.16, 0.34),
    };
}

let cachedWallpaper = {key: '', hex: null};

export function getWallpaperUri(dark) {
    try {
        const bg = new Gio.Settings({schema_id: BACKGROUND_SCHEMA});
        const darkUri = bg.get_string('picture-uri-dark');
        const lightUri = bg.get_string('picture-uri');
        return (dark && darkUri) ? darkUri : lightUri;
    } catch (_e) {
        return '';
    }
}

export function extractWallpaperSeedColor(dark) {
    const uri = getWallpaperUri(dark);
    if (!uri)
        return null;

    let path = '';
    try {
        path = uri.startsWith('file://') ? Gio.File.new_for_uri(uri).get_path() : uri;
    } catch (_e) {
        return null;
    }
    if (!path || !Gio.File.new_for_path(path).query_exists(null))
        return null;

    let mtime = 0;
    try {
        const info = Gio.File.new_for_path(path).query_info('time::modified', Gio.FileQueryInfoFlags.NONE, null);
        mtime = info.get_attribute_uint64('time::modified');
    } catch (_e) {}

    const cacheKey = `${path}|${mtime}`;
    if (cachedWallpaper.key === cacheKey && cachedWallpaper.hex)
        return cachedWallpaper.hex;

    try {
        const pixbuf = GdkPixbuf.Pixbuf.new_from_file_at_scale(path, 32, 32, true);
        const pixels = pixbuf.get_pixels();
        const nChannels = pixbuf.get_n_channels();
        const width = pixbuf.get_width();
        const height = pixbuf.get_height();
        const rowstride = pixbuf.get_rowstride();

        // 24 hue buckets weighted by chroma so vivid wallpaper tones win over gray/black
        const buckets = Array.from({length: 24}, () => ({weight: 0, r: 0, g: 0, b: 0}));
        let fallbackR = 0, fallbackG = 0, fallbackB = 0, count = 0;

        for (let y = 0; y < height; y++) {
            for (let x = 0; x < width; x++) {
                const idx = y * rowstride + x * nChannels;
                const r = pixels[idx];
                const g = pixels[idx + 1];
                const b = pixels[idx + 2];
                fallbackR += r;
                fallbackG += g;
                fallbackB += b;
                count++;

                const {h, s, l} = rgbToHsl(r, g, b);
                if (s < 0.14 || l < 0.08 || l > 0.92)
                    continue;
                const weight = s * s * (1 - Math.abs(l - 0.5));
                const bucket = buckets[Math.floor(h / 15) % 24];
                bucket.weight += weight;
                bucket.r += r * weight;
                bucket.g += g * weight;
                bucket.b += b * weight;
            }
        }

        let best = null;
        for (const b of buckets) {
            if (b.weight > 0 && (!best || b.weight > best.weight))
                best = b;
        }

        let r, g, b;
        if (best && best.weight > 0) {
            r = Math.round(best.r / best.weight);
            g = Math.round(best.g / best.weight);
            b = Math.round(best.b / best.weight);
        } else if (count > 0) {
            r = Math.round(fallbackR / count);
            g = Math.round(fallbackG / count);
            b = Math.round(fallbackB / count);
        } else {
            return null;
        }

        const hex = `#${[r, g, b].map(v => clamp(v, 0, 255).toString(16).padStart(2, '0')).join('')}`;
        cachedWallpaper = {key: cacheKey, hex};
        return hex;
    } catch (_e) {
        return null;
    }
}

export function resolveMaterialPalette(paletteId, dark) {
    if (paletteId === 'auto') {
        const seed = extractWallpaperSeedColor(dark);
        if (seed) {
            const tokens = paletteFromSeedHex(seed, dark);
            return {id: 'auto', seed, ...tokens};
        }
    }
    const entry = STATIC_PALETTES[paletteId] ?? STATIC_PALETTES.blue;
    const tokens = dark ? entry.dark : entry.light;
    return {id: entry ? paletteId : 'blue', seed: tokens.primary, ...tokens};
}
