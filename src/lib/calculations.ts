/**
 * 纯计算模块：不依赖 DOM，可被 UI 与测试同时引用。
 * 口径见方案 3.1：h_i = 每日在线小时，duty_i = 在线期间的平均负载率，
 * 所有能量均按交流（AC）侧计算。
 */

export type Mode = 'runtime' | 'capacity' | 'solar';
export type Chemistry = 'lifepo4' | 'lead' | 'nmc';
export type Period = 'allDay' | 'day' | 'night' | 'custom';

export interface Device {
  id: string;
  name: string;
  /** 铭牌运行功率 W */
  watts: number;
  /** 启动峰值 W；0 表示按运行功率处理 */
  surge: number;
  qty: number;
  /** 每日在线小时 0–24 */
  hours: number;
  /** 在线期间平均负载率 0–1 */
  duty: number;
  period: Period;
}

export interface Inputs {
  mode: Mode;
  devices: Device[];
  capacity: number;
  chemistry: Chemistry;
  /** 放电深度 0–1 */
  dod: number;
  /** 温度容量系数 0–1 */
  tempFactor: number;
  etaInv: number;
  /** 太阳能链路综合效率：面板温度降额 + MPPT + 线损 + 充电损耗 */
  etaSys: number;
  /** 日均峰值日照小时 */
  psh: number;
  /** 备电天数 */
  days: number;
  /** 目标单日在线小时（capacity 模式） */
  targetHours: number;
  inverterWatts: number;
  /** 电池最大充电功率，0 表示不限 */
  chargeLimitW: number;
}

export type WarningCode =
  | 'no_load'
  | 'surge_over_inverter'
  | 'low_temp_charge'
  | 'lead_dod'
  | 'capacity_short'
  | 'solar_worst_month'
  | 'charge_limit';

export interface Warning {
  code: WarningCode;
  severity: 'danger' | 'warn' | 'info';
  value?: number;
}

export interface Losses {
  /** 因 DoD 而无法使用的 Wh */
  dod: number;
  /** 逆变损耗 Wh */
  inv: number;
  /** 低温折减 Wh */
  temp: number;
}

export interface ShareItem {
  id: string;
  name: string;
  watts: number;
  pct: number;
}

export interface Result {
  pInst: number;
  pAvg: number;
  pSurge: number;
  eDay: number;
  usableWh: number;
  runtime: number;
  eTargetTotal: number;
  cReq: number;
  pSolar: number;
  tCharge: number;
  chargeDays: number;
  headroom: number;
  losses: Losses;
  warnings: Warning[];
  share: ShareItem[];
  hourly: number[];
}

const clamp = (v: number, min: number, max: number) =>
  Number.isFinite(v) ? Math.min(max, Math.max(min, v)) : min;

const HOUR_WINDOWS: Record<Period, [number, number]> = {
  allDay: [0, 24],
  day: [8, 20],
  night: [20, 32], // 20:00 至次日 08:00
  custom: [0, 24],
};

export function activeDevices(devices: Device[]): Device[] {
  return devices.filter((d) => d.watts > 0 && d.qty > 0 && d.hours > 0);
}

export function calculate(input: Inputs): Result {
  const devices = activeDevices(input.devices);

  const pInst = devices.reduce((s, d) => s + d.watts * d.qty, 0);
  const pAvg = devices.reduce((s, d) => s + d.watts * d.qty * clamp(d.duty, 0, 1), 0);
  const eDay = devices.reduce(
    (s, d) => s + d.watts * d.qty * clamp(d.duty, 0, 1) * clamp(d.hours, 0, 24),
    0,
  );

  // 启动峰值 = 最大单台峰值 + 其余设备同时运行的瞬时功率
  let pSurge = 0;
  for (const d of devices) {
    const peak = Math.max(d.surge || 0, d.watts) * d.qty;
    const others = pInst - d.watts * d.qty;
    pSurge = Math.max(pSurge, peak + others);
  }

  const dod = clamp(input.dod, 0.05, 1);
  const etaInv = clamp(input.etaInv, 0.5, 1);
  const etaSys = clamp(input.etaSys, 0.3, 1);
  const tempFactor = clamp(input.tempFactor, 0.3, 1);
  const capacity = Math.max(0, input.capacity);
  const psh = Math.max(0, input.psh);

  const usableWh = capacity * dod * etaInv * tempFactor;
  const runtime = pAvg > 0 ? usableWh / pAvg : 0;

  const targetHours = clamp(input.targetHours, 0, 24);
  const days = Math.max(1, input.days);
  const eTargetTotal = pAvg * targetHours * days;

  // 反向容量：逐级扣减，便于展示每一项损失
  const afterDod = dod > 0 ? eTargetTotal / dod : 0;
  const afterInv = etaInv > 0 ? afterDod / etaInv : 0;
  const cReq = tempFactor > 0 ? afterInv / tempFactor : 0;

  const pSolar = eDay > 0 ? eDay / (etaInv * etaSys * Math.max(psh, 0.01)) : 0;

  // 回充时间：面板可用功率与电池最大充电功率取小值
  const energyNeeded = capacity * dod;
  const solarDeliverable = pSolar * etaSys;
  const deliverable =
    input.chargeLimitW > 0
      ? Math.min(solarDeliverable, input.chargeLimitW)
      : solarDeliverable;
  const tCharge = deliverable > 0 ? energyNeeded / deliverable : 0;
  const chargeDays = psh > 0 ? tCharge / psh : 0;

  const headroom = Math.max(0, input.inverterWatts) - pSurge;

  const losses: Losses = {
    dod: Math.max(0, afterDod - eTargetTotal),
    inv: Math.max(0, afterInv - afterDod),
    temp: Math.max(0, cReq - afterInv),
  };

  const share: ShareItem[] = devices
    .map((d) => {
      const wh = d.watts * d.qty * clamp(d.duty, 0, 1) * clamp(d.hours, 0, 24);
      return { id: d.id, name: d.name, watts: wh, pct: eDay > 0 ? (wh / eDay) * 100 : 0 };
    })
    .sort((a, b) => b.watts - a.watts);

  const hourly = buildHourly(devices);

  const warnings: Warning[] = [];
  if (pAvg === 0) warnings.push({ code: 'no_load', severity: 'info' });
  if (pSurge > input.inverterWatts && input.inverterWatts > 0) {
    warnings.push({
      code: 'surge_over_inverter',
      severity: 'danger',
      value: pSurge - input.inverterWatts,
    });
  }
  if ((input.chemistry === 'lifepo4' || input.chemistry === 'nmc') && tempFactor < 0.9) {
    warnings.push({ code: 'low_temp_charge', severity: 'danger' });
  }
  if (input.chemistry === 'lead' && dod > 0.55) {
    warnings.push({ code: 'lead_dod', severity: 'warn', value: dod });
  }
  if (input.mode === 'capacity' && capacity > 0 && cReq > 0 && capacity < cReq) {
    warnings.push({ code: 'capacity_short', severity: 'warn', value: cReq - capacity });
  }
  if (input.mode === 'solar' && psh >= 4.5) {
    warnings.push({ code: 'solar_worst_month', severity: 'info' });
  }
  if (input.mode === 'solar' && input.chargeLimitW > 0 && solarDeliverable > input.chargeLimitW) {
    warnings.push({ code: 'charge_limit', severity: 'info', value: input.chargeLimitW });
  }

  return {
    pInst,
    pAvg,
    pSurge,
    eDay,
    usableWh,
    runtime,
    eTargetTotal,
    cReq,
    pSolar,
    tCharge,
    chargeDays,
    headroom,
    losses,
    warnings,
    share,
    hourly,
  };
}

/** 24 小时平均功率曲线（示意，用于可视化负荷高峰） */
export function buildHourly(devices: Device[]): number[] {
  const hours = new Array<number>(24).fill(0);
  for (const d of devices) {
    const [start, end] = HOUR_WINDOWS[d.period] ?? HOUR_WINDOWS.allDay;
    const windowLen = end - start;
    const duration = Math.min(clamp(d.hours, 0, 24), windowLen);
    const power = d.watts * d.qty * clamp(d.duty, 0, 1);
    for (let i = 0; i < duration; i++) {
      const h = (start + i) % 24;
      // 支持 0.5h 这类小数时长，避免把它整体算成 1 小时
      hours[h] += power * Math.min(1, duration - i);
    }
  }
  return hours;
}
