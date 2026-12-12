import { describe, expect, it } from 'vitest';
import { decodeState, encodeState, buildShareUrl } from '../src/lib/state';
import { defaultInput } from '../src/data/presets';

describe('state encoding', () => {
  it('round-trips a full input', () => {
    const input = defaultInput();
    input.capacity = 1500;
    input.chemistry = 'lead';
    input.dod = 0.5;
    input.psh = 4.5;
    input.devices = [
      { id: 'fridge', name: 'Fridge', watts: 150, surge: 800, qty: 1, hours: 24, duty: 0.3, period: 'allDay' },
      { id: 'x', name: 'Chest freezer — garage', watts: 90, surge: 450, qty: 2, hours: 24, duty: 0.25, period: 'allDay' },
    ];

    const decoded = decodeState(encodeState(input));
    expect(decoded).not.toBeNull();
    expect(decoded!.capacity).toBe(1500);
    expect(decoded!.chemistry).toBe('lead');
    expect(decoded!.dod).toBeCloseTo(0.5, 6);
    expect(decoded!.psh).toBeCloseTo(4.5, 6);
    expect(decoded!.devices).toHaveLength(2);
    expect(decoded!.devices[1]!.name).toBe('Chest freezer — garage');
    expect(decoded!.devices[1]!.qty).toBe(2);
  });

  it('rejects unknown versions so old links fall back to the default preset', () => {
    expect(decodeState('v0;m=r;b=1000')).toBeNull();
    expect(decodeState('')).toBeNull();
    expect(decodeState(null)).toBeNull();
  });

  it('fills missing fields with defaults instead of failing', () => {
    const decoded = decodeState('#s=v1;m=c;dev=');
    expect(decoded).not.toBeNull();
    expect(decoded!.mode).toBe('capacity');
    expect(decoded!.devices).toHaveLength(0);
    expect(decoded!.etaInv).toBeCloseTo(0.88, 6);
  });

  it('keeps the preset devices when the dev key is absent', () => {
    const decoded = decodeState('#s=v1;m=r');
    expect(decoded!.devices.length).toBe(defaultInput().devices.length);
  });

  it('clamps out-of-range values', () => {
    const decoded = decodeState('#s=v1;b=999999;psh=99;nd=99;inv=1;dod=1000;dev=');
    expect(decoded!.capacity).toBe(30000);
    expect(decoded!.psh).toBe(8);
    expect(decoded!.days).toBe(14);
    expect(decoded!.inverterWatts).toBe(100);
    expect(decoded!.dod).toBe(1);
  });

  it('builds a fragment-based share url', () => {
    const url = buildShareUrl('https://example.com/', defaultInput());
    expect(url.startsWith('https://example.com/#s=v1;')).toBe(true);
    expect(url).not.toContain('?');
  });
});
