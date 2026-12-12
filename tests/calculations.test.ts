import { describe, expect, it } from 'vitest';
import { calculate, type Device, type Inputs } from '../src/lib/calculations';
import { SYSTEM_DEFAULTS } from '../src/data/presets';

const input = (over: Partial<Inputs> = {}): Inputs => ({
  ...SYSTEM_DEFAULTS,
  devices: [],
  ...over,
});

const device = (over: Partial<Device> = {}): Device => ({
  id: 'fridge',
  name: 'Appliance',
  watts: 150,
  surge: 800,
  qty: 1,
  hours: 24,
  duty: 0.3,
  period: 'allDay',
  ...over,
});

const fridge = () => device();

describe('golden cases (plan 3.6)', () => {
  it('#1 fridge overnight: 17.6 h runtime', () => {
    const r = calculate(input({ devices: [fridge()], capacity: 1000 }));
    expect(r.pAvg).toBeCloseTo(45, 6);
    expect(r.eDay).toBeCloseTo(1080, 6);
    expect(r.usableWh).toBeCloseTo(792, 6);
    expect(r.runtime).toBeCloseTo(17.6, 2);
  });

  it('#2 CPAP three nights: 1212 Wh required', () => {
    const r = calculate(
      input({
        mode: 'capacity',
        devices: [device({ id: 'cpap', watts: 40, surge: 0, hours: 8, duty: 1, period: 'night' })],
        targetHours: 8,
        days: 3,
      }),
    );
    expect(r.eDay).toBeCloseTo(320, 6);
    expect(r.eTargetTotal).toBeCloseTo(960, 6);
    expect(r.cReq).toBeCloseTo(1212.12, 1);
  });

  it('#3 surge = largest single peak + everything else running', () => {
    const r = calculate(
      input({
        devices: [
          device({ id: 'kettle', watts: 1500, surge: 1500, hours: 0.5, duty: 1, period: 'day' }),
          device({ id: 'fridge', watts: 150, surge: 800, hours: 24, duty: 0.3 }),
          device({ id: 'router', watts: 15, surge: 0, hours: 24, duty: 1 }),
        ],
      }),
    );
    expect(r.pInst).toBeCloseTo(1665, 6);
    expect(r.pSurge).toBeCloseTo(2315, 6);
  });

  it('#4 solar array accounts for inverter and system losses', () => {
    const r = calculate(input({ devices: [fridge()], etaInv: 0.88, etaSys: 0.72, psh: 4 }));
    expect(r.pSolar).toBeCloseTo(426.14, 1);
    // v1.0 的旧式 E/(psh*η_charge) 只有 300 W
    expect(r.pSolar / (1080 / (4 * 0.9))).toBeCloseTo(1.42, 1);
  });

  it('#5 lead-acid at DoD 0.5 gives ~9.8 h', () => {
    const r = calculate(input({ devices: [fridge()], capacity: 1000, chemistry: 'lead', dod: 0.5 }));
    expect(r.runtime).toBeCloseTo(9.78, 1);
    expect(r.runtime / 17.6).toBeCloseTo(0.556, 2);
  });

  it('#6 low temperature reduces runtime to 12.3 h', () => {
    const r = calculate(input({ devices: [fridge()], capacity: 1000, tempFactor: 0.7 }));
    expect(r.runtime).toBeCloseTo(12.32, 1);
    expect(r.warnings.map((w) => w.code)).toContain('low_temp_charge');
  });

  it('#7 recharge time uses the smaller of array and charge limit', () => {
    const r = calculate(input({ devices: [fridge()], capacity: 1000, dod: 0.9 }));
    const deliverable = r.pSolar * 0.72;
    expect(deliverable).toBeCloseTo(306.8, 0);
    expect(r.tCharge).toBeCloseTo(900 / deliverable, 4);
    expect(r.chargeDays).toBeCloseTo(r.tCharge / 4, 4);

    const limited = calculate(
      input({ devices: [fridge()], capacity: 1000, dod: 0.9, chargeLimitW: 200 }),
    );
    expect(limited.tCharge).toBeCloseTo(900 / 200, 4);
  });

  it('#8 surge over inverter produces a negative headroom warning', () => {
    const r = calculate(
      input({
        devices: [
          device({ id: 'kettle', watts: 1500, surge: 1500, hours: 0.5, duty: 1, period: 'day' }),
          device({ id: 'fridge', watts: 150, surge: 800, hours: 24, duty: 0.3 }),
          device({ id: 'router', watts: 15, surge: 0, hours: 24, duty: 1 }),
        ],
        inverterWatts: 2000,
      }),
    );
    expect(r.headroom).toBeCloseTo(-315, 6);
    expect(r.warnings.map((w) => w.code)).toContain('surge_over_inverter');
  });

  it('#9 empty input never produces NaN', () => {
    const r = calculate(input({ devices: [] }));
    for (const v of [r.pInst, r.pAvg, r.pSurge, r.eDay, r.runtime, r.cReq, r.pSolar]) {
      expect(Number.isFinite(v)).toBe(true);
    }
    expect(r.runtime).toBe(0);
    expect(r.warnings.map((w) => w.code)).toContain('no_load');
  });

  it('#10 out-of-range watts still computes a finite result', () => {
    const r = calculate(input({ devices: [device({ watts: 10000, surge: 0, hours: 1, duty: 1 })] }));
    expect(Number.isFinite(r.runtime)).toBe(true);
    expect(r.pInst).toBe(10000);
  });

  it('#11 devices with zero hours are excluded from the load', () => {
    const r = calculate(input({ devices: [device({ hours: 0 })] }));
    expect(r.pInst).toBe(0);
    expect(r.eDay).toBe(0);
  });

  it('#12 two laptops: 1040 Wh/day', () => {
    const r = calculate(
      input({
        devices: [device({ id: 'laptop', watts: 65, surge: 0, qty: 2, hours: 8, duty: 1, period: 'day' })],
      }),
    );
    expect(r.eDay).toBeCloseTo(1040, 6);
    expect(r.pInst).toBeCloseTo(130, 6);
  });
});

describe('invariants', () => {
  it('runtime and required capacity are inverse operations', () => {
    for (let i = 0; i < 40; i++) {
      const watts = 30 + Math.round(Math.random() * 1200);
      const hours = 1 + Math.round(Math.random() * 20);
      const duty = 0.2 + Math.random() * 0.8;
      const capacity = 200 + Math.round(Math.random() * 8000);
      const dod = 0.4 + Math.random() * 0.55;
      const etaInv = 0.75 + Math.random() * 0.2;
      const tempFactor = 0.6 + Math.random() * 0.4;

      const dev = device({ watts, surge: 0, hours, duty });
      const runtime = calculate(input({ devices: [dev], capacity, dod, etaInv, tempFactor })).runtime;

      // targetHours 是「单日在线小时」，上限 24；超过一天的续航用 days 表达
      const targetHours = Math.min(runtime, 24);
      const days = runtime > 24 ? runtime / 24 : 1;

      const required = calculate(
        input({
          mode: 'capacity',
          devices: [dev],
          dod,
          etaInv,
          tempFactor,
          targetHours,
          days,
        }),
      ).cReq;

      expect(required).toBeCloseTo(capacity, 6);
    }
  });

  it('surge is never below the instantaneous load', () => {
    const r = calculate(
      input({
        devices: [
          device({ watts: 100, surge: 0, hours: 4, duty: 1 }),
          device({ watts: 200, surge: 0, hours: 4, duty: 1 }),
        ],
      }),
    );
    expect(r.pSurge).toBeGreaterThanOrEqual(r.pInst);
    expect(r.pSurge).toBeCloseTo(300, 6);
  });

  it('hourly profile sums to daily energy', () => {
    const devices = [
      device({ hours: 24, duty: 0.3, period: 'allDay' }),
      device({ id: 'cpap', watts: 50, surge: 0, hours: 8, duty: 1, period: 'night' }),
    ];
    const r = calculate(input({ devices }));
    const total = r.hourly.reduce((a, b) => a + b, 0);
    expect(total).toBeCloseTo(r.eDay, 6);
  });
});
