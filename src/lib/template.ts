import type { Device, Period, Warning } from './calculations';
import type { CalcStrings } from '../i18n/calc';
import { fmtW, fmtWh } from './format';

export const escapeHTML = (s: string): string =>
  s.replace(/[&<>"']/g, (c) =>
    c === '&' ? '&amp;' : c === '<' ? '&lt;' : c === '>' ? '&gt;' : c === '"' ? '&quot;' : '&#39;',
  );

const esc = escapeHTML;

const PERIOD_ORDER: Period[] = ['allDay', 'day', 'night', 'custom'];

export interface NumberFieldOptions {
  label: string;
  /** 完整属性串，例如 data-sys="capacity" 或 data-dev="watts" */
  attr: string;
  value: string | number;
  min: number;
  max: number;
  step: number;
  inputmode?: 'numeric' | 'decimal';
  placeholder?: string;
  /** 外层 class，默认 fld */
  wrap?: string;
  /** 追加到外层的属性，例如 data-only="capacity" */
  extra?: string;
  help?: 'dod' | 'duty' | 'surge' | 'etaSys' | 'psh';
  /** 行内警告占位，客户端会按 key 更新文本 */
  warn?: { key: string; text: string };
  hint?: string;
  chips?: Array<{ field: string; value: string | number; label: string }>;
}

/** 带 −/+ 步进器的数字字段，服务端与客户端共用 */
export function numberFieldHTML(o: NumberFieldOptions, s: CalcStrings): string {
  const inputmode = o.inputmode ?? 'decimal';
  const help = o.help
    ? `<button type="button" class="help" data-help="${o.help}" aria-label="${esc(s.a11y.help)}" aria-expanded="false">i</button>`
    : '';
  const warn = o.warn
    ? `<p class="inlinewarn" data-inline="${esc(o.warn.key)}">${esc(o.warn.text)}</p>`
    : '';
  const chips = o.chips?.length
    ? `<span class="chips">${o.chips
        .map(
          (c) =>
            `<button type="button" class="chip" data-chip-field="${esc(c.field)}" data-chip-value="${esc(
              String(c.value),
            )}" aria-pressed="false">${esc(c.label)}</button>`,
        )
        .join('')}</span>`
    : '';
  const placeholder = o.placeholder ? ` placeholder="${esc(o.placeholder)}"` : '';
  const hint = o.hint ? `<span class="fld__hint">${esc(o.hint)}</span>` : '';

  return `<div class="${o.wrap ?? 'fld'}"${o.extra ? ` ${o.extra}` : ''}>
  <span class="fld__l">${esc(o.label)}${help}</span>
  <span class="num">
    <button type="button" class="num__btn" data-num-step="-1" aria-label="${esc(s.a11y.decrease)}" tabindex="-1">−</button>
    <input type="number" aria-label="${esc(o.label)}" ${o.attr} value="${esc(String(o.value))}" min="${o.min}" max="${o.max}" step="${o.step}" inputmode="${inputmode}"${placeholder}>
    <button type="button" class="num__btn" data-num-step="1" aria-label="${esc(s.a11y.increase)}" tabindex="-1">+</button>
  </span>
  ${warn}${chips}${hint}
</div>`;
}

/** 服务端与客户端共用同一份行模板，避免两套标记漂移 */
export function deviceRowHTML(d: Device, index: number, s: CalcStrings, eDay = 0, isNew = false): string {
  const duty = Math.round(d.duty * 100);
  const wh = d.watts * d.qty * d.duty * d.hours;
  const pct = eDay > 0 ? (wh / eDay) * 100 : 0;
  const use = wh > 0 ? `≈ ${fmtWh(wh)} ${s.units.perDay} · ${Math.round(pct)}%` : '';
  const options = PERIOD_ORDER.map(
    (p) => `<option value="${p}"${p === d.period ? ' selected' : ''}>${esc(s.periods[p])}</option>`,
  ).join('');

  const nameCell =
    d.id === 'x'
      ? `<input class="dev__nameinput" type="text" data-dev="name" value="${esc(d.name)}" aria-label="${esc(s.devices.customName)}" maxlength="40">`
      : `<span class="dev__name">${esc(d.name)}</span>`;

  return `<div class="dev${isNew ? ' is-open' : ''}" data-device-row data-index="${index}">
  <div class="dev__head">
    ${nameCell}
    <span class="dev__use" data-dev-use>${esc(use)}</span>
    <button type="button" class="dev__remove" data-remove aria-label="${esc(s.devices.remove)}" title="${esc(s.devices.remove)}">×</button>
  </div>
  <div class="dev__grid">
    ${numberFieldHTML({ label: s.devices.watts, attr: 'data-dev="watts"', value: d.watts, min: 1, max: 5000, step: 1, inputmode: 'decimal' }, s)}
    ${numberFieldHTML({ label: s.devices.hours, attr: 'data-dev="hours"', value: d.hours, min: 0, max: 24, step: 0.5, inputmode: 'decimal' }, s)}
    ${numberFieldHTML({ label: s.devices.qty, attr: 'data-dev="qty"', value: d.qty, min: 1, max: 20, step: 1, inputmode: 'numeric' }, s)}
  </div>
  <div class="dev__grid dev__adv">
    ${numberFieldHTML({ label: `${s.devices.duty} %`, attr: 'data-dev="duty"', value: duty, min: 5, max: 100, step: 5, inputmode: 'numeric', help: 'duty' }, s)}
    ${numberFieldHTML({ label: s.devices.surge, attr: 'data-dev="surge"', value: d.surge || '', min: 0, max: 30000, step: 10, inputmode: 'decimal', placeholder: s.devices.surgeOptional, help: 'surge' }, s)}
    <label class="fld"><span class="fld__l">${esc(s.devices.period)}</span>
      <select data-dev="period">${options}</select></label>
  </div>
  <button type="button" class="dev__toggle" data-toggle-adv aria-expanded="${isNew ? 'true' : 'false'}">${esc(isNew ? s.devices.less : s.devices.more)}</button>
</div>`;
}

export interface StatCard {
  key: string;
  label: string;
  value: string;
  hint?: string;
  only?: 'runtime' | 'capacity' | 'solar';
  tone?: 'default' | 'accent' | 'danger' | 'ok';
  sub?: string;
}

export function statCardHTML(c: StatCard): string {
  const only = c.only ? ` data-only="${c.only}"` : '';
  const tone = c.tone && c.tone !== 'default' ? ` stat--${c.tone}` : '';
  return `<div class="stat${tone}" data-card="${c.key}"${only}>
  <span class="stat__l">${esc(c.label)}</span>
  <span class="stat__v" data-stat="${c.key}">${esc(c.value)}</span>
  ${c.sub ? `<span class="stat__sub" data-sub="${c.key}">${esc(c.sub)}</span>` : ''}
  ${c.hint ? `<span class="stat__h">${esc(c.hint)}</span>` : ''}
</div>`;
}

export function warningHTML(w: Warning, s: CalcStrings): string {
  const raw = (s.warnings as Record<string, string>)[w.code] ?? w.code;
  let v = '';
  if (w.value !== undefined) {
    if (w.code === 'surge_over_inverter' || w.code === 'charge_limit') v = fmtW(w.value);
    else if (w.code === 'capacity_short') v = fmtWh(w.value);
    else if (w.code === 'lead_dod') v = `${Math.round(w.value * 100)}%`;
  }
  const body = raw.replace('{v}', v);
  const icon = w.severity === 'danger' ? '!' : w.severity === 'warn' ? '▲' : 'i';
  return `<div class="warn warn--${w.severity}"><span class="warn__icon" aria-hidden="true">${icon}</span><span>${esc(body)}</span></div>`;
}
