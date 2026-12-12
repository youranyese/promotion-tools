import { calculate, type Inputs, type Mode, type Result } from './calculations';
import type { CalcStrings } from '../i18n/calc';
import { capacityBucket, fmtDays, fmtH, fmtSignedW, fmtW, fmtWh } from './format';
import { statCardHTML, warningHTML, type StatCard } from './template';

const esc = (s: string): string =>
  s.replace(/[&<>"']/g, (c) =>
    c === '&' ? '&amp;' : c === '<' ? '&lt;' : c === '>' ? '&gt;' : c === '"' ? '&quot;' : '&#39;',
  );

export interface HeroValue {
  label: string;
  value: string;
  sub: string;
  tone: 'accent' | 'danger';
  verdict?: { text: string; tone: 'ok' | 'danger' };
}

export function heroFor(r: Result, mode: Mode, s: CalcStrings, capacity = 0): HeroValue {
  const tone = r.headroom < 0 ? 'danger' : 'accent';
  if (mode === 'runtime') {
    return {
      label: s.stats.runtime,
      value: fmtH(r.runtime),
      sub: `${s.stats.usable} ${fmtWh(r.usableWh)}`,
      tone,
    };
  }
  if (mode === 'capacity') {
    const short = capacity > 0 && r.cReq > 0 && capacity < r.cReq;
    return {
      label: s.stats.cReq,
      value: fmtWh(r.cReq),
      sub: `${s.stats.targetEnergy} ${fmtWh(r.eTargetTotal)}`,
      tone,
      verdict:
        capacity > 0 && r.cReq > 0
          ? short
            ? { text: s.stats.verdictShort.replace('{v}', fmtWh(r.cReq - capacity)), tone: 'danger' }
            : { text: s.stats.verdictEnough, tone: 'ok' }
          : undefined,
    };
  }
  return {
    label: s.stats.pSolar,
    value: fmtW(r.pSolar),
    sub: `${s.stats.tCharge} ${fmtH(r.tCharge)}`,
    tone,
  };
}

export function heroHTML(r: Result, mode: Mode, s: CalcStrings, capacity = 0): string {
  const h = heroFor(r, mode, s, capacity);
  const verdict = h.verdict
    ? `<span class="hero__verdict hero__verdict--${h.verdict.tone}">${esc(h.verdict.text)}</span>`
    : '';
  return `<div class="hero hero--${h.tone}">
  <span class="hero__l">${esc(h.label)}</span>
  <span class="hero__v" data-hero-value>${esc(h.value)}</span>
  <span class="hero__sub">${esc(h.sub)}</span>${verdict}
</div>`;
}

export function secondaryCards(r: Result, mode: Mode, s: CalcStrings): StatCard[] {
  if (mode === 'runtime') {
    return [
      { key: 'usable', label: s.stats.usable, value: fmtWh(r.usableWh) },
      { key: 'pAvg', label: s.stats.pAvg, value: fmtW(r.pAvg), hint: s.stats.pAvgHint },
      { key: 'eDay', label: s.stats.eDay, value: fmtWh(r.eDay), sub: s.units.perDay },
    ];
  }
  if (mode === 'capacity') {
    return [
      { key: 'targetEnergy', label: s.stats.targetEnergy, value: fmtWh(r.eTargetTotal) },
      { key: 'pAvg', label: s.stats.pAvg, value: fmtW(r.pAvg), hint: s.stats.pAvgHint },
      { key: 'eDay', label: s.stats.eDay, value: fmtWh(r.eDay), sub: s.units.perDay },
    ];
  }
  return [
    {
      key: 'tCharge',
      label: s.stats.tCharge,
      value: fmtH(r.tCharge),
      sub: r.chargeDays >= 1 ? `${r.chargeDays.toFixed(1)} ${s.units.days}` : '',
    },
    { key: 'eDay', label: s.stats.eDay, value: fmtWh(r.eDay), sub: s.units.perDay },
    { key: 'pInst', label: s.stats.pInst, value: fmtW(r.pInst) },
  ];
}

export function secondaryHTML(r: Result, mode: Mode, s: CalcStrings): string {
  return secondaryCards(r, mode, s).map(statCardHTML).join('');
}

export function warningsHTML(r: Result, s: CalcStrings): string {
  return r.warnings.map((w) => warningHTML(w, s)).join('');
}

export function inlineWarnings(r: Result, s: CalcStrings): { inverter: string; battery: string } {
  const surge = r.warnings.find((w) => w.code === 'surge_over_inverter');
  const lead = r.warnings.find((w) => w.code === 'lead_dod');
  const cold = r.warnings.find((w) => w.code === 'low_temp_charge');
  const battery = [lead ? s.warnings.lead_dod : '', cold ? s.warnings.low_temp_charge : '']
    .filter(Boolean)
    .join(' ');
  return {
    inverter: surge ? s.warnings.surge_over_inverter.replace('{v}', fmtW(surge.value ?? 0)) : '',
    battery,
  };
}

export function lossesHTML(r: Result, s: CalcStrings): string {
  const total = r.losses.dod + r.losses.inv + r.losses.temp;
  if (total <= 0) return '';
  const row = (l: string, v: string, strong = false) =>
    `<div class="lossrow"${strong ? ' style="font-weight:600"' : ''}><span>${esc(l)}</span><span>${esc(v)}</span></div>`;
  return `<div class="losses__t">${esc(s.losses.title)}</div>
${row(s.losses.dod, `+${fmtWh(r.losses.dod)}`)}
${row(s.losses.inv, `+${fmtWh(r.losses.inv)}`)}
${row(s.losses.temp, `+${fmtWh(r.losses.temp)}`)}
${row(s.losses.total, `+${fmtWh(total)}`, true)}`;
}

export function curveSVG(r: Result, s: CalcStrings): string {
  const hours = r.hourly;
  const max = Math.max(...hours, 1);
  const W = 280;
  const H = 96;
  const left = 6;
  const base = 72;
  const top = 18;
  const bw = (W - left * 2) / 24;
  const bars = hours
    .map((v, i) => {
      const hgt = max > 0 ? (v / max) * (base - top) : 0;
      const x = left + i * bw + 0.8;
      return `<rect x="${x.toFixed(1)}" y="${(base - hgt).toFixed(1)}" width="${(bw - 1.6).toFixed(
        1,
      )}" height="${hgt.toFixed(1)}" rx="1" fill="currentColor" opacity="${v > 0 ? 0.75 : 0.1}"><title>${i}:00 · ${esc(
        fmtW(v),
      )}</title></rect>`;
    })
    .join('');
  const labels = [0, 6, 12, 18]
    .map(
      (h) =>
        `<text x="${(left + h * bw + bw / 2).toFixed(1)}" y="${base + 13}" text-anchor="middle" font-size="8" fill="currentColor" opacity="0.55">${h}:00</text>`,
    )
    .join('');
  const peak = Math.max(...hours);
  const peakHour = hours.indexOf(peak);
  const peakLabel =
    peak > 0
      ? `<text x="${W - 6}" y="10" text-anchor="end" font-size="7.5" fill="currentColor" opacity="0.6">${esc(
          s.charts.peak,
        )} ${esc(fmtW(peak))} @ ${peakHour}:00</text>`
      : '';
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(s.charts.load)}"><g color="var(--accent)">${bars}</g>${labels}${peakLabel}</svg>`;
}

export function barsHTML(r: Result, s: CalcStrings): string {
  if (!r.share.length) return '';
  const bar = (name: string, pct: number, wh: number, other = false): string =>
    `<div class="bar${other ? ' bar--other' : ''}" data-share-name="${esc(name)}" title="${esc(fmtWh(wh))}"><span class="bar__n">${esc(
      name,
    )}</span><span class="bar__track"><span class="bar__fill" style="width:${Math.max(
      1,
      pct,
    ).toFixed(1)}%"></span></span><span class="bar__v">${Math.round(pct)}%</span></div>`;
  const top = r.share.slice(0, 5);
  const rest = r.share.slice(5);
  const rows = top.map((item) => bar(item.name, item.pct, item.watts));
  if (rest.length) {
    rows.push(
      bar(
        s.charts.other,
        rest.reduce((sum, item) => sum + item.pct, 0),
        rest.reduce((sum, item) => sum + item.watts, 0),
        true,
      ),
    );
  }
  return `<div class="chart__t">${esc(s.charts.share)}</div><div class="bars">${rows.join('')}</div>`;
}

export function detailRowsHTML(r: Result, s: CalcStrings): string {
  const bucket = capacityBucket(r.cReq);
  const rows: Array<[string, string]> = [
    [s.stats.pInst, fmtW(r.pInst)],
    [s.stats.pSurge, fmtW(r.pSurge)],
    [s.stats.headroom, fmtSignedW(r.headroom)],
    [s.stats.pAvg, fmtW(r.pAvg)],
    [s.stats.eDay, `${fmtWh(r.eDay)} ${s.units.perDay}`],
    [s.stats.usable, fmtWh(r.usableWh)],
    [s.stats.runtime, `${fmtH(r.runtime)}${fmtDays(r.runtime) ? ` · ${fmtDays(r.runtime)}` : ''}`],
    [s.stats.targetEnergy, fmtWh(r.eTargetTotal)],
    [s.stats.cReq, `${fmtWh(r.cReq)}${bucket ? ` · ${bucket}` : ''}`],
    [s.stats.pSolar, fmtW(r.pSolar)],
    [s.stats.tCharge, fmtH(r.tCharge)],
  ];
  return rows.map(([l, v]) => `<span>${esc(l)}</span><span>${esc(v)}</span>`).join('');
}

export function detailsHTML(r: Result, input: Inputs, s: CalcStrings): string {
  const losses = input.mode === 'capacity' ? lossesHTML(r, s) : '';
  return `<div class="kvt">${detailRowsHTML(r, s)}</div>
${losses}
<div class="chart">
  <div class="chart__t">${esc(s.charts.load)}</div>
  ${curveSVG(r, s)}
  <p class="fine">${esc(s.charts.loadHint)}</p>
</div>
${barsHTML(r, s)}
<p class="fine">${esc(s.notes.assumptions)}</p>
<p class="fine">${esc(s.notes.disclaimer)}</p>`;
}

export function ladderHTML(input: Inputs, s: CalcStrings): string {
  type Item = { field: string; value: number; k: string; v: string; active: boolean };
  let items: Item[];
  if (input.mode === 'runtime') {
    items = [500, 1000, 2000, 3000].map((c) => {
      const res = calculate({ ...input, capacity: c });
      return { field: 'capacity', value: c, k: fmtWh(c), v: fmtH(res.runtime), active: input.capacity === c };
    });
  } else if (input.mode === 'capacity') {
    items = [4, 8, 12, 24].map((h) => {
      const res = calculate({ ...input, targetHours: h });
      return { field: 'targetHours', value: h, k: `${h} h`, v: fmtWh(res.cReq), active: input.targetHours === h };
    });
  } else {
    items = [3, 4, 5, 6].map((p) => {
      const res = calculate({ ...input, psh: p });
      return { field: 'psh', value: p, k: `${p} h`, v: fmtW(res.pSolar), active: input.psh === p };
    });
  }
  return `<div class="ladder"><div class="chart__t">${esc(s.ladder.title)}</div><div class="ladder__row">${items
    .map(
      (it) =>
        `<button type="button" class="ladder__item" data-ladder-field="${it.field}" data-ladder-value="${it.value}" aria-pressed="${it.active}"><span class="ladder__k">${esc(
          it.k,
        )}</span><span class="ladder__v">${esc(it.v)}</span></button>`,
    )
    .join('')}</div></div>`;
}

export function summaryText(r: Result, input: Inputs, s: CalcStrings, url: string): string {
  const lines = [
    `${s.stats.pInst}: ${fmtW(r.pInst)}`,
    `${s.stats.pSurge}: ${fmtW(r.pSurge)}`,
    `${s.stats.pAvg}: ${fmtW(r.pAvg)}`,
    `${s.stats.eDay}: ${fmtWh(r.eDay)}`,
  ];
  if (input.mode === 'runtime') lines.push(`${s.stats.runtime}: ${fmtH(r.runtime)}`);
  if (input.mode === 'capacity') lines.push(`${s.stats.cReq}: ${fmtWh(r.cReq)}`);
  if (input.mode === 'solar') {
    lines.push(`${s.stats.pSolar}: ${fmtW(r.pSolar)}`);
    lines.push(`${s.stats.tCharge}: ${fmtH(r.tCharge)}`);
  }
  lines.push(url);
  return lines.join('\n');
}

const CELL = { w: 520, h: 108 };

export function resultSVG(
  r: Result,
  input: Inputs,
  s: CalcStrings,
  opts: { brand: string; url: string; title: string },
): string {
  const primary =
    input.mode === 'runtime'
      ? [s.stats.runtime, fmtH(r.runtime)]
      : input.mode === 'capacity'
        ? [s.stats.cReq, fmtWh(r.cReq)]
        : [s.stats.pSolar, fmtW(r.pSolar)];

  const second =
    input.mode === 'runtime'
      ? [s.stats.usable, fmtWh(r.usableWh)]
      : input.mode === 'capacity'
        ? [s.stats.targetEnergy, fmtWh(r.eTargetTotal)]
        : [s.stats.tCharge, fmtH(r.tCharge)];

  const cells: Array<[string, string]> = [
    [s.stats.pInst, fmtW(r.pInst)],
    [s.stats.pSurge, fmtW(r.pSurge)],
    [s.stats.eDay, fmtWh(r.eDay)],
    primary as [string, string],
    second as [string, string],
    [s.stats.headroom, fmtSignedW(r.headroom)],
  ];

  const cellsSVG = cells
    .map(([label, value], i) => {
      const col = i % 2;
      const row = Math.floor(i / 2);
      const x = 60 + col * (CELL.w + 40);
      const y = 250 + row * (CELL.h + 16);
      return `<g>
  <rect x="${x}" y="${y}" width="${CELL.w}" height="${CELL.h}" rx="12" fill="#f6f7f9" stroke="#e2e8f0"></rect>
  <text x="${x + 20}" y="${y + 34}" font-size="17" fill="#64748b">${esc(label)}</text>
  <text x="${x + 20}" y="${y + 78}" font-size="34" font-weight="700" fill="#0f172a">${esc(value)}</text>
</g>`;
    })
    .join('');

  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="675" viewBox="0 0 1200 675" font-family="system-ui, -apple-system, 'Segoe UI', 'Noto Sans', 'PingFang SC', 'Microsoft YaHei', sans-serif">
  <rect width="1200" height="675" fill="#ffffff"></rect>
  <rect x="0" y="0" width="1200" height="8" fill="#0f766e"></rect>
  <text x="60" y="82" font-size="22" font-weight="700" fill="#0f766e">${esc(opts.brand)}</text>
  <text x="60" y="150" font-size="38" font-weight="700" fill="#0f172a">${esc(opts.title)}</text>
  <text x="60" y="196" font-size="19" fill="#64748b">${esc(s.modes[input.mode])} · ${esc(fmtWh(r.eDay))} ${esc(s.units.perDay)}</text>
  ${cellsSVG}
  <text x="60" y="622" font-size="17" fill="#0f766e">${esc(opts.url.replace(/^https?:\/\//, ''))}</text>
  <text x="60" y="650" font-size="14" fill="#64748b">${esc(s.notes.disclaimer)}</text>
</svg>`;
}
