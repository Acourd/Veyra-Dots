// SPDX-License-Identifier: GPL-3.0-only
import Gio from 'gi://Gio';
import GLib from 'gi://GLib';
import St from 'gi://St';
import Clutter from 'gi://Clutter';
import {boxLayoutProps} from '../../utils/gnomeCompat.js';

export const type = 'veyra';
export const label = 'Veyra System Hub';
export const defaultSize = 'large';
export const supportedSizes = ['medium', 'large'];

const decoder = new TextDecoder('utf-8');
const RATE_UNITS = ['B/s', 'KB/s', 'MB/s', 'GB/s'];

function readText(path) {
	try {
		const [success, contents] = Gio.File.new_for_path(path).load_contents(null);
		return success ? decoder.decode(contents) : '';
	} catch (_error) {
		return '';
	};
};

function clamp(value, minimum = 0, maximum = 100) {
	return Math.max(minimum, Math.min(maximum, Number(value) || 0));
};

function formatRate(bytesPerSecond) {
	let value = Math.max(0, Number(bytesPerSecond) || 0);
	let unit = 0;

	while (value >= 1024 && unit < RATE_UNITS.length - 1) {
		value /= 1024;
		unit += 1;
	};

	return value.toFixed(unit === 0 ? 0 : 1) + ' ' + RATE_UNITS[unit];
};

function formatStorage(bytes) {
	let value = Math.max(0, Number(bytes) || 0);
	const units = ['B', 'KB', 'MB', 'GB', 'TB'];
	let unit = 0;

	while (value >= 1024 && unit < units.length - 1) {
		value /= 1024;
		unit += 1;
	};

	return value.toFixed(unit === 0 ? 0 : 1) + ' ' + units[unit];
};

function formatUptime() {
	const seconds = Number.parseFloat(readText('/proc/uptime').split(/\s+/)[0]) || 0;
	const totalMinutes = Math.floor(seconds / 60);
	const days = Math.floor(totalMinutes / 1440);
	const hours = Math.floor((totalMinutes % 1440) / 60);
	const minutes = totalMinutes % 60;

	if (days > 0)
		return days + ' d · ' + hours + ' h';
	if (hours > 0)
		return hours + ' h · ' + minutes + ' min';
	return minutes + ' min';
};

function makeLabel(text, color, size, weight = 500, extra = '') {
	return new St.Label({
		text,
		x_expand: true,
		style: 'color: ' + color + '; font-size: ' + size + 'px; font-weight: ' + weight + '; ' + extra,
	});
};

function paletteFor(theme) {
	const dark = Boolean(theme?.dark);
	return {
		text: theme?.text || (dark ? '#E3E8F0' : '#1A1B20'),
		muted: theme?.muted || (dark ? '#A6B2C8' : '#5B606A'),
		primary: theme?.accent || '#A8C7FA',
		ram: dark ? '#A8DAB5' : '#397A55',
		disk: dark ? '#F5B2CF' : '#A34F78',
		surface: dark ? 'rgba(168, 199, 250, 0.075)' : 'rgba(80, 110, 180, 0.055)',
		track: dark ? 'rgba(227, 232, 240, 0.12)' : 'rgba(26, 27, 32, 0.10)',
		border: dark ? 'rgba(227, 232, 240, 0.10)' : 'rgba(26, 27, 32, 0.08)',
	};
};

function createBar(accent, track, count = 10) {
	const row = new St.BoxLayout({
		x_expand: true,
		style: 'spacing: 3px;',
	});
	const segments = [];

	for (let index = 0; index < count; index += 1) {
		const segment = new St.Widget({
			x_expand: true,
			y_expand: false,
			style: 'min-width: 5px; height: 6px; border-radius: 3px; background-color: ' + track + ';',
		});
		segments.push(segment);
		row.add_child(segment);
	};

	return {
		actor: row,
		set(value) {
			const active = Math.round(clamp(value) * count / 100);
			segments.forEach((segment, index) => {
				segment.style = 'min-width: 5px; height: 6px; border-radius: 3px; background-color: '
					+ (index < active ? accent : track) + ';';
			});
		},
	};
};

function createMetricCard(title, accent, palette, compact) {
	const pad = compact ? 8 : 14;
	const valueSize = compact ? 18 : 29;
	const card = new St.BoxLayout(boxLayoutProps({
		vertical: true,
		x_expand: true,
		y_expand: true,
		style: 'padding: ' + pad + 'px; spacing: ' + (compact ? 5 : 10)
			+ 'px; border-radius: 18px; background-color: ' + palette.surface
			+ '; border: 1px solid ' + palette.border + ';',
	}));
	const titleLabel = makeLabel(title, palette.muted, compact ? 8 : 10, 700,
		'letter-spacing: 0.7px;');
	const valueLabel = makeLabel('--%', palette.text, valueSize, 700);
	const bar = createBar(accent, palette.track);
	const detailLabel = makeLabel('EN ESPERA', palette.muted, compact ? 8 : 10, 500);

	card.add_child(titleLabel);
	card.add_child(valueLabel);
	card.add_child(bar.actor);
	card.add_child(detailLabel);

	return {
		actor: card,
		set(value, detail) {
			const percent = clamp(value);
			valueLabel.set_text(Math.round(percent) + '%');
			detailLabel.set_text(detail);
			bar.set(percent);
		},
	};
};

function sampleCpu(previous) {
	const line = readText('/proc/stat').split('\n')[0] || '';
	const match = line.match(/^cpu\s+(.+)$/);

	if (!match)
		return {value: 0, previous};

	const values = match[1].trim().split(/\s+/).map(Number);
	const idle = (values[3] || 0) + (values[4] || 0);
	const total = values.reduce((sum, value) => sum + (Number(value) || 0), 0);
	let value = 0;

	if (previous && total > previous.total) {
		const totalDelta = total - previous.total;
		const idleDelta = idle - previous.idle;
		value = totalDelta > 0 ? 1 - idleDelta / totalDelta : 0;
	};

	return {value: clamp(value, 0, 1), previous: {total, idle}};
};

function sampleMemory() {
	const text = readText('/proc/meminfo');
	const total = Number(text.match(/^MemTotal:\s+(\d+)/m)?.[1]) || 0;
	const available = Number(text.match(/^MemAvailable:\s+(\d+)/m)?.[1]) || 0;
	return total > 0 ? clamp((total - available) * 100 / total) : 0;
};

function sampleNetwork(previous) {
	let received = 0;
	let sent = 0;
	const lines = readText('/proc/net/dev').split('\n');

	for (const line of lines.slice(2)) {
		const parts = line.trim().split(':');
		if (parts.length < 2 || parts[0].trim() === 'lo')
			continue;
		const values = parts[1].trim().split(/\s+/).map(Number);
		received += Number(values[0]) || 0;
		sent += Number(values[8]) || 0;
	};

	const now = GLib.get_monotonic_time();
	let down = 0;
	let up = 0;

	if (previous && now > previous.time) {
		const elapsed = (now - previous.time) / 1000000;
		down = Math.max(0, (received - previous.received) / elapsed);
		up = Math.max(0, (sent - previous.sent) / elapsed);
	};

	return {
		down,
		up,
		previous: {received, sent, time: now},
	};
};

function sampleDisk() {
	try {
		const info = Gio.File.new_for_path('/').query_filesystem_info(
			'filesystem::size,filesystem::free', null);
		const total = Number(info.get_attribute_uint64('filesystem::size'));
		const free = Number(info.get_attribute_uint64('filesystem::free'));
		if (total <= 0)
			return null;
		const used = Math.max(0, total - free);
		return {
			percent: clamp(used * 100 / total),
			detail: formatStorage(free) + ' libres · raíz',
		};
	} catch (_error) {
		return null;
	};
};

export function style(theme) {
	return `
		background-color: ${theme.background};
		border: ${theme.borderWidth}px solid ${theme.border};
		border-radius: ${theme.radius}px;
		padding: 0px;
	`;
};

export function render({body, theme, widget}) {
	const compact = widget?.size === 'medium';
	const palette = paletteFor(theme);
	const padding = compact ? 10 : 20;
	const spacing = compact ? 8 : 15;
	const root = new St.BoxLayout(boxLayoutProps({
		vertical: true,
		x_expand: true,
		y_expand: true,
		style: 'padding: ' + padding + 'px; spacing: ' + spacing + 'px;',
	}));
	const header = new St.BoxLayout({
		x_expand: true,
		style: 'spacing: ' + (compact ? 8 : 12) + 'px;',
	});
	const emblem = new St.Bin({
		x_expand: false,
		y_expand: false,
		style: 'padding: ' + (compact ? 7 : 9) + 'px; border-radius: 15px; background-color: ' + palette.surface + ';',
	});
	emblem.set_child(new St.Icon({
		icon_name: 'utilities-system-monitor-symbolic',
		icon_size: compact ? 19 : 23,
		style: 'color: ' + palette.primary + ';',
	}));
	const headerCopy = new St.BoxLayout(boxLayoutProps({
		vertical: true,
		x_expand: true,
		style: 'spacing: 4px;',
	}));
	const brand = makeLabel('VEYRA · SYSTEM', palette.muted, compact ? 9 : 10, 700,
		'letter-spacing: 1px;');
	const tagline = makeLabel('Rendimiento en tiempo real', palette.text, compact ? 10 : 14, 500);
	headerCopy.add_child(brand);
	headerCopy.add_child(tagline);

	const timeLabel = makeLabel('--:--', palette.text, compact ? 27 : 38, 700,
		'text-align: right;');
	timeLabel.x_expand = false;
	const timeBox = new St.BoxLayout(boxLayoutProps({
		vertical: true,
		x_expand: false,
		x_align: Clutter.ActorAlign.END,
		style: 'spacing: 2px;',
	}));
	const dateLabel = makeLabel('', palette.muted, compact ? 9 : 10, 500);
	dateLabel.x_align = Clutter.ActorAlign.END;
	timeBox.add_child(timeLabel);
	timeBox.add_child(dateLabel);
	header.add_child(emblem);
	header.add_child(headerCopy);
	header.add_child(timeBox);

	const metrics = new St.BoxLayout({
		x_expand: true,
		y_expand: true,
		style: 'spacing: ' + (compact ? 8 : 11) + 'px;',
	});
	const cpu = createMetricCard('CPU', palette.primary, palette, compact);
	const ram = createMetricCard('MEMORIA', palette.ram, palette, compact);
	const disk = createMetricCard('ALMACENAMIENTO', palette.disk, palette, compact);
	metrics.add_child(cpu.actor);
	metrics.add_child(ram.actor);
	metrics.add_child(disk.actor);

	const network = new St.BoxLayout({
		x_expand: true,
		style: 'padding: ' + (compact ? 7 : 12)
			+ 'px; spacing: ' + (compact ? 7 : 12) + 'px; border-radius: 16px; background-color: ' + palette.surface
			+ '; border: 1px solid ' + palette.border + ';',
	});
	const networkTitle = makeLabel('RED', palette.muted, compact ? 8 : 10, 700,
		'letter-spacing: 0.7px;');
	networkTitle.x_expand = false;
	const downLabel = makeLabel('↓ 0 B/s', palette.text, compact ? 11 : 13, 600);
	const upLabel = makeLabel('↑ 0 B/s', palette.text, compact ? 11 : 13, 600);
	const spacer = new St.Widget({x_expand: true});
	const uptimeLabel = makeLabel('EN LÍNEA · ' + formatUptime(), palette.muted, compact ? 8 : 10, 500);
	uptimeLabel.x_expand = false;
	network.add_child(networkTitle);
	network.add_child(downLabel);
	network.add_child(upLabel);
	network.add_child(spacer);
	network.add_child(uptimeLabel);

	root.add_child(header);
	root.add_child(metrics);
	root.add_child(network);
	body.add_child(root);

	let previousCpu = null;
	let previousNetwork = null;
	let ticks = 0;
	let timerId = 0;
	let destroyed = false;

	const refreshClock = () => {
		const now = new Date();
		timeLabel.set_text(now.toLocaleTimeString(undefined, {
			hour: '2-digit',
			minute: '2-digit',
		}));
		dateLabel.set_text(now.toLocaleDateString(undefined, {
			weekday: 'short',
			day: 'numeric',
			month: 'short',
		}));
	};

	const refreshMetrics = () => {
		const cpuSample = sampleCpu(previousCpu);
		previousCpu = cpuSample.previous;
		const ramPercent = sampleMemory();
		const networkSample = sampleNetwork(previousNetwork);
		previousNetwork = networkSample.previous;
		cpu.set(cpuSample.value * 100, 'USO ACTUAL');
		ram.set(ramPercent, 'EN USO');
		downLabel.set_text('↓ ' + formatRate(networkSample.down));
		upLabel.set_text('↑ ' + formatRate(networkSample.up));
	};

	const refreshDisk = () => {
		const diskSample = sampleDisk();
		if (diskSample)
			disk.set(diskSample.percent, diskSample.detail);
		else
			disk.set(0, 'NO DISPONIBLE');
	};

	const cleanup = () => {
		if (destroyed)
			return;
		destroyed = true;
		if (timerId) {
			GLib.Source.remove(timerId);
			timerId = 0;
		};
	};

	refreshClock();
	refreshMetrics();
	refreshDisk();

	timerId = GLib.timeout_add_seconds(GLib.PRIORITY_DEFAULT, 1, () => {
		if (destroyed)
			return GLib.SOURCE_REMOVE;
		ticks += 1;
		refreshClock();
		if (ticks % 3 === 0)
			refreshMetrics();
		if (ticks % 30 === 0) {
			refreshDisk();
			uptimeLabel.set_text('EN LÍNEA · ' + formatUptime());
		};
		return GLib.SOURCE_CONTINUE;
	});
	body.connect('destroy', cleanup);
	root.connect('destroy', cleanup);
};
