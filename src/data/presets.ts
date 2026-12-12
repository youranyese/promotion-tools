import type { Device, Inputs, Period } from '../lib/calculations';
import { APPLIANCE_MAP } from './appliances';

export interface DeviceSpec {
  appliance: string;
  qty?: number;
  hours?: number;
  duty?: number;
  watts?: number;
  surge?: number;
  period?: Period;
  name?: string;
}

export interface Preset {
  id: string;
  name: { en: string; zh: string };
  hint: { en: string; zh: string };
  devices: DeviceSpec[];
  overrides?: Partial<Omit<Inputs, 'devices'>>;
}

export function toDevice(spec: DeviceSpec): Device {
  const def = APPLIANCE_MAP[spec.appliance];
  return {
    id: spec.appliance,
    name: spec.name ?? def?.name.en ?? spec.appliance,
    watts: spec.watts ?? def?.watts ?? 0,
    surge: spec.surge ?? def?.surge ?? 0,
    qty: spec.qty ?? 1,
    hours: spec.hours ?? def?.hoursHint ?? 1,
    duty: spec.duty ?? def?.dutyHint ?? 1,
    period: spec.period ?? def?.period ?? 'allDay',
  };
}

/** 系统级默认值，对应方案 2.4 参数表 */
export const SYSTEM_DEFAULTS: Omit<Inputs, 'devices'> = {
  mode: 'runtime',
  capacity: 1000,
  chemistry: 'lifepo4',
  dod: 0.9,
  tempFactor: 1,
  etaInv: 0.88,
  etaSys: 0.72,
  psh: 4,
  days: 1,
  targetHours: 8,
  inverterWatts: 2000,
  chargeLimitW: 0,
};

export const PRESETS: Preset[] = [
  {
    id: 'fridge-night',
    name: { en: 'One night without power', zh: '停电一夜' },
    hint: {
      en: 'Fridge, router, CPAP and two lights on a 1 kWh battery.',
      zh: '冰箱、路由器、CPAP 与两盏灯，1 kWh 电池。',
    },
    devices: [
      { appliance: 'fridge' },
      { appliance: 'router' },
      { appliance: 'cpap' },
      { appliance: 'light', qty: 2 },
    ],
    overrides: { mode: 'runtime', capacity: 1000, days: 1 },
  },
  {
    id: 'camping',
    name: { en: 'Camping weekend', zh: '露营周末' },
    hint: {
      en: '12 V fridge, two LED lanterns and phone charging for two nights.',
      zh: '12V 车载冰箱、两盏露营灯与手机充电，按两晚规划。',
    },
    devices: [
      { appliance: 'portable-fridge' },
      { appliance: 'camping-lantern', qty: 2 },
      { appliance: 'phone-charger' },
    ],
    overrides: { mode: 'capacity', capacity: 500, days: 2, targetHours: 8 },
  },
  {
    id: 'rv-weekend',
    name: { en: 'RV weekend off-grid', zh: '房车周末离网' },
    hint: {
      en: 'Fridge, laptop, water pump and lights, recharged by solar.',
      zh: '冰箱、笔记本、水泵与照明，靠太阳能回充。',
    },
    devices: [
      { appliance: 'fridge' },
      { appliance: 'laptop' },
      { appliance: 'pump' },
      { appliance: 'light', qty: 3 },
    ],
    overrides: { mode: 'solar', capacity: 2000, psh: 4.5, etaSys: 0.72 },
  },
  {
    id: 'cpap-3days',
    name: { en: 'CPAP + fridge, 3 days', zh: 'CPAP + 冰箱，三天备电' },
    hint: {
      en: 'Medical backup sized for three nights, not one.',
      zh: '按三晚而不是一晚规划的医疗备电。',
    },
    devices: [{ appliance: 'cpap' }, { appliance: 'fridge' }],
    overrides: { mode: 'capacity', capacity: 1000, days: 3, targetHours: 8 },
  },
  {
    id: 'tailgate',
    name: { en: 'Tailgate surge test', zh: '尾gate 大功率' },
    hint: {
      en: 'Kettle + microwave + portable AC: watch the startup surge.',
      zh: '电水壶 + 微波炉 + 便携空调：重点看启动峰值。',
    },
    devices: [
      { appliance: 'kettle' },
      { appliance: 'microwave' },
      { appliance: 'ac' },
    ],
    overrides: { mode: 'runtime', capacity: 2000, inverterWatts: 2000 },
  },
];

export const DEFAULT_PRESET_ID = 'fridge-night';

export function presetInput(id: string): Inputs {
  const preset = PRESETS.find((p) => p.id === id) ?? PRESETS[0]!;
  return {
    ...SYSTEM_DEFAULTS,
    ...preset.overrides,
    devices: preset.devices.map(toDevice),
  };
}

export function defaultInput(): Inputs {
  return presetInput(DEFAULT_PRESET_ID);
}
