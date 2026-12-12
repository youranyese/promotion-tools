/** 确定性格式化：服务端与客户端输出必须一致，不使用 toLocaleString。 */

const group = (s: string): string => s.replace(/\B(?=(\d{3})+(?!\d))/g, ',');

const trim = (s: string): string => s.replace(/\.0+$/, '').replace(/(\.\d*?)0+$/, '$1');

export function fmtW(w: number): string {
  if (!Number.isFinite(w) || w <= 0) return '0 W';
  if (w >= 10000) return `${group(String(Math.round(w)))} W`;
  if (w >= 1000) return `${group(String(Math.round(w)))} W`;
  if (w >= 100) return `${Math.round(w)} W`;
  return `${trim(w.toFixed(1))} W`;
}

export function fmtSignedW(w: number): string {
  if (!Number.isFinite(w)) return '0 W';
  return w < 0 ? `−${fmtW(-w)}` : fmtW(w);
}

export function fmtWh(wh: number): string {
  if (!Number.isFinite(wh) || wh <= 0) return '0 Wh';
  if (wh < 1000) return `${group(String(Math.round(wh)))} Wh`;
  return `${trim((wh / 1000).toFixed(2))} kWh`;
}

export function fmtH(h: number): string {
  if (!Number.isFinite(h) || h <= 0) return '0 h';
  if (h < 0.1) return '<0.1 h';
  if (h < 10) return `${trim(h.toFixed(1))} h`;
  if (h < 100) return `${trim(h.toFixed(1))} h`;
  return `${group(String(Math.round(h)))} h`;
}

export function fmtDays(h: number): string {
  if (!Number.isFinite(h) || h <= 0) return '0 d';
  const d = h / 24;
  if (d < 0.1) return '';
  return `${trim(d.toFixed(1))} d`;
}

/** 容量档位参考：纯算术分类，不涉及品牌 */
export function capacityBucket(wh: number): string {
  if (wh <= 0) return '';
  const tiers = [500, 1000, 1500, 2000, 3000, 5000];
  if (wh > 6000) return '>5 kWh';
  let best = tiers[0]!;
  for (const t of tiers) {
    if (Math.abs(t - wh) < Math.abs(best - wh)) best = t;
  }
  return `≈ ${best / 1000} kWh`;
}

export const round = (n: number): number => Math.round(n);
