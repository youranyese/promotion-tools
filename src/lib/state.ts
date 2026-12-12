import type { Chemistry, Device, Inputs, Mode, Period } from './calculations';
import { DEFAULT_PRESET_ID, presetInput } from '../data/presets';
import { APPLIANCE_MAP } from '../data/appliances';

/**
 * 版本化状态编码。prefix 形如 `#s=v1;m=r;...`
 * 放在 fragment 而不是 query：搜索引擎视作同一 URL，不产生重复内容。
 */
export const STATE_VERSION = 'v1';
export const HASH_PREFIX = '#s=';

const PERIODS: Period[] = ['allDay', 'day', 'night', 'custom'];
const MODE_CODE: Record<Mode, string> = { runtime: 'r', capacity: 'c', solar: 's' };
const MODE_FROM_CODE: Record<string, Mode> = { r: 'runtime', c: 'capacity', s: 'solar' };

const num = (n: number, digits = 2): string => {
  if (!Number.isFinite(n)) return '0';
  const f = 10 ** digits;
  return String(Math.round(n * f) / f);
};

function encodeDevice(d: Device): string {
  const fields = [
    d.id,
    String(Math.max(1, Math.round(d.qty))),
    num(d.hours, 2),
    String(Math.round(d.duty * 100)),
    num(d.watts, 0),
    num(d.surge, 0),
    String(PERIODS.indexOf(d.period)),
  ];
  if (d.id === 'x' && d.name) fields.push(encodeURIComponent(d.name));
  return fields.join(':');
}

export function encodeState(input: Inputs): string {
  return [
    STATE_VERSION,
    `m=${MODE_CODE[input.mode]}`,
    `b=${num(input.capacity, 0)}`,
    `ch=${input.chemistry}`,
    `dod=${Math.round(input.dod * 100)}`,
    `tf=${Math.round(input.tempFactor * 100)}`,
    `ei=${Math.round(input.etaInv * 100)}`,
    `es=${Math.round(input.etaSys * 100)}`,
    `psh=${num(input.psh, 1)}`,
    `nd=${Math.max(1, Math.round(input.days))}`,
    `th=${num(input.targetHours, 1)}`,
    `inv=${num(input.inverterWatts, 0)}`,
    `cl=${num(input.chargeLimitW, 0)}`,
    `dev=${input.devices.map(encodeDevice).join(',')}`,
  ].join(';');
}

function decodeDevice(raw: string): Device | null {
  const f = raw.split(':');
  if (f.length < 7) return null;
  const id = f[0] ?? 'x';
  const def = APPLIANCE_MAP[id];
  const qty = Number(f[1]);
  const hours = Number(f[2]);
  const duty = Number(f[3]) / 100;
  const watts = Number(f[4]);
  const surge = Number(f[5]);
  const period = PERIODS[Number(f[6])] ?? 'allDay';
  const name =
    id === 'x' && f[7]
      ? safeDecode(f[7])
      : def?.name.en ?? 'Custom device';
  if (!Number.isFinite(watts) || watts <= 0) return null;
  return {
    id,
    name,
    watts,
    surge: Number.isFinite(surge) ? surge : 0,
    qty: Number.isFinite(qty) ? Math.min(20, Math.max(1, Math.round(qty))) : 1,
    hours: Number.isFinite(hours) ? Math.min(24, Math.max(0, hours)) : 0,
    duty: Number.isFinite(duty) ? Math.min(1, Math.max(0, duty)) : 1,
    period,
  };
}

function safeDecode(s: string): string {
  try {
    return decodeURIComponent(s);
  } catch {
    return s;
  }
}

/** 解析失败或版本不符返回 null，由调用方回落到默认预设 */
export function decodeState(raw: string | null | undefined): Inputs | null {
  if (!raw) return null;
  let s = raw.trim();
  if (s.startsWith('#')) s = s.slice(1);
  if (s.startsWith('s=')) s = s.slice(2);

  const parts = s.split(';');
  if (parts[0] !== STATE_VERSION) return null;

  const map = new Map<string, string>();
  for (const part of parts.slice(1)) {
    const i = part.indexOf('=');
    if (i > 0) map.set(part.slice(0, i), part.slice(i + 1));
  }

  const base = presetInput(DEFAULT_PRESET_ID);
  const readNum = (key: string, fallback: number): number => {
    const v = Number(map.get(key));
    return Number.isFinite(v) ? v : fallback;
  };
  const readPct = (key: string, fallback: number): number => {
    const v = Number(map.get(key));
    return Number.isFinite(v) ? Math.min(1, Math.max(0, v / 100)) : fallback;
  };

  const mode = MODE_FROM_CODE[map.get('m') ?? ''] ?? base.mode;
  const chemistryRaw = map.get('ch');
  const chemistry: Chemistry =
    chemistryRaw === 'lead' || chemistryRaw === 'nmc' || chemistryRaw === 'lifepo4'
      ? chemistryRaw
      : base.chemistry;

  let devices = base.devices;
  if (map.has('dev')) {
    const list = (map.get('dev') ?? '')
      .split(',')
      .map(decodeDevice)
      .filter((d): d is Device => d !== null);
    devices = list;
  }

  return {
    mode,
    devices,
    capacity: Math.min(30000, Math.max(0, readNum('b', base.capacity))),
    chemistry,
    dod: readPct('dod', base.dod),
    tempFactor: readPct('tf', base.tempFactor),
    etaInv: readPct('ei', base.etaInv),
    etaSys: readPct('es', base.etaSys),
    psh: Math.min(8, Math.max(1, readNum('psh', base.psh))),
    days: Math.min(14, Math.max(1, Math.round(readNum('nd', base.days)))),
    targetHours: Math.min(24, Math.max(0, readNum('th', base.targetHours))),
    inverterWatts: Math.min(15000, Math.max(100, readNum('inv', base.inverterWatts))),
    chargeLimitW: Math.min(15000, Math.max(0, readNum('cl', base.chargeLimitW))),
  };
}

export function buildShareUrl(baseUrl: string, input: Inputs): string {
  return `${baseUrl}${HASH_PREFIX}${encodeState(input)}`;
}
