import type { Chemistry } from '../lib/calculations';

export interface ChemistryDef {
  id: Chemistry;
  label: { en: string; zh: string };
  dod: number;
  roundTrip: number;
  maxChargeC: number;
  cycleLife: string;
  /** 低于 0°C 是否禁止充电（安全相关，需单独提示） */
  noChargeBelowZero: boolean;
  /** 温度容量系数参考值 */
  temp: { '25': number; '0': number; '-10': number; '-20': number };
}

export const CHEMISTRIES: ChemistryDef[] = [
  {
    id: 'lifepo4',
    label: { en: 'LiFePO₄ (LFP)', zh: '磷酸铁锂' },
    dod: 0.9,
    roundTrip: 0.95,
    maxChargeC: 0.5,
    cycleLife: '3,000–6,000',
    noChargeBelowZero: true,
    temp: { '25': 1.0, '0': 0.9, '-10': 0.7, '-20': 0.6 },
  },
  {
    id: 'lead',
    label: { en: 'Lead-acid / AGM', zh: '铅酸 / AGM' },
    dod: 0.5,
    roundTrip: 0.82,
    maxChargeC: 0.2,
    cycleLife: '300–800',
    noChargeBelowZero: false,
    temp: { '25': 1.0, '0': 0.75, '-10': 0.55, '-20': 0.45 },
  },
  {
    id: 'nmc',
    label: { en: 'Li-ion NMC', zh: '三元锂' },
    dod: 0.85,
    roundTrip: 0.93,
    maxChargeC: 1.0,
    cycleLife: '500–1,000',
    noChargeBelowZero: true,
    temp: { '25': 1.0, '0': 0.85, '-10': 0.65, '-20': 0.55 },
  },
];

export const CHEMISTRY_MAP: Record<Chemistry, ChemistryDef> = Object.fromEntries(
  CHEMISTRIES.map((c) => [c.id, c]),
) as Record<Chemistry, ChemistryDef>;
