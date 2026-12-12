export interface CalcStrings {
  modeLabel: string;
  modes: { runtime: string; capacity: string; solar: string };
  modeShort: { runtime: string; capacity: string; solar: string };
  modeHints: { runtime: string; capacity: string; solar: string };
  scenarios: { title: string; subtitle: string; modified: string; applied: string };
  devices: {
    title: string;
    subtitle: string;
    add: string;
    addCustom: string;
    clear: string;
    empty: string;
    name: string;
    watts: string;
    surge: string;
    surgeOptional: string;
    qty: string;
    hours: string;
    duty: string;
    period: string;
    remove: string;
    advanced: string;
    customName: string;
    search: string;
    quickAdd: string;
    more: string;
    less: string;
    added: string;
    removed: string;
    cleared: string;
  };
  periods: { allDay: string; day: string; night: string; custom: string };
  battery: {
    title: string;
    subtitle: string;
    capacity: string;
    chemistry: string;
    dod: string;
    tempFactor: string;
    tempHint: string;
    usable: string;
    advanced: string;
  };
  system: {
    title: string;
    subtitle: string;
    inverter: string;
    etaInv: string;
    etaSys: string;
    etaCharge: string;
    psh: string;
    days: string;
    targetHours: string;
    chargeLimit: string;
    unlimited: string;
    advanced: string;
  };
  stats: {
    pInst: string;
    pInstHint: string;
    pAvg: string;
    pAvgHint: string;
    pSurge: string;
    pSurgeHint: string;
    eDay: string;
    runtime: string;
    usable: string;
    cReq: string;
    targetEnergy: string;
    pSolar: string;
    tCharge: string;
    headroom: string;
    bucket: string;
    verdictEnough: string;
    verdictShort: string;
  };
  losses: { title: string; dod: string; inv: string; temp: string; total: string };
  warnings: {
    title: string;
    no_load: string;
    surge_over_inverter: string;
    low_temp_charge: string;
    lead_dod: string;
    capacity_short: string;
    solar_worst_month: string;
    charge_limit: string;
  };
  charts: { load: string; loadHint: string; share: string; other: string; peak: string };
  actions: {
    copyLink: string;
    copied: string;
    copyText: string;
    exportPng: string;
    reset: string;
    undo: string;
    undone: string;
    resetDone: string;
  };
  details: { title: string };
  ladder: { title: string };
  resultbar: { details: string };
  a11y: { decrease: string; increase: string; help: string };
  help: { dod: string; duty: string; surge: string; etaSys: string; psh: string };
  notes: { disclaimer: string; assumptions: string };
  units: { perDay: string; battery: string; days: string };
}

const en: CalcStrings = {
  modeLabel: 'What do you want to solve for?',
  modes: { runtime: 'Runtime', capacity: 'Battery size', solar: 'Solar size' },
  modeShort: { runtime: 'Runtime', capacity: 'Battery', solar: 'Solar' },
  modeHints: {
    runtime: 'How long will a battery this size last?',
    capacity: 'How much battery does this load need?',
    solar: 'How many watts of panels does this need?',
  },
  scenarios: {
    title: 'Quick scenarios',
    subtitle: 'One click loads the typical loads for that situation and calculates right away. Everything stays editable.',
    modified: 'Modified — pick a scenario to start over',
    applied: 'Loaded',
  },
  devices: {
    title: 'Loads',
    subtitle: 'Add what you actually run. Nameplate watts beat marketing watts.',
    add: 'Add appliance',
    addCustom: 'Custom device',
    clear: 'Clear all',
    empty: 'No loads yet — add an appliance or pick a scenario above.',
    name: 'Device',
    watts: 'Running W',
    surge: 'Surge W',
    surgeOptional: 'optional',
    qty: 'Qty',
    hours: 'Online h/day',
    duty: 'Duty cycle',
    period: 'When',
    remove: 'Remove',
    advanced: 'Advanced',
    customName: 'Device name',
    search: 'Search appliances',
    quickAdd: 'Quick add',
    more: 'More settings',
    less: 'Fewer settings',
    added: 'Appliance added',
    removed: 'Appliance removed',
    cleared: 'Loads cleared',
  },
  periods: { allDay: 'All day', day: 'Day', night: 'Night', custom: 'Custom' },
  battery: {
    title: 'Battery',
    subtitle: 'Nominal capacity, not usable capacity.',
    capacity: 'Capacity (Wh)',
    chemistry: 'Chemistry',
    dod: 'Depth of discharge (%)',
    tempFactor: 'Temperature factor (%)',
    tempHint: 'Below 0 °C, Li-ion cells must not be charged. Lower this factor only for cold ambient conditions.',
    usable: 'Usable energy',
    advanced: 'Advanced: depth of discharge & temperature',
  },
  system: {
    title: 'System',
    subtitle: 'Efficiency and solar assumptions. Every number here is adjustable.',
    inverter: 'Inverter rating (W)',
    etaInv: 'Inverter efficiency (%)',
    etaSys: 'Solar chain efficiency (%)',
    etaCharge: 'Charge efficiency (%)',
    psh: 'Peak sun hours / day',
    days: 'Backup days',
    targetHours: 'Hours to cover per day',
    chargeLimit: 'Max charge power (W)',
    unlimited: '0 = unlimited',
    advanced: 'Advanced: efficiency & charge limit',
  },
  stats: {
    pInst: 'Instant load',
    pInstHint: 'Everything on at once. This is what sizes the inverter.',
    pAvg: 'Average load',
    pAvgHint: 'After duty cycle. This drives energy use.',
    pSurge: 'Startup surge',
    pSurgeHint: 'Largest single surge plus everything else still running.',
    eDay: 'Energy per day',
    runtime: 'Runtime',
    usable: 'Usable energy',
    cReq: 'Battery required',
    targetEnergy: 'Energy to cover',
    pSolar: 'Solar required',
    tCharge: 'Recharge time',
    headroom: 'Inverter headroom',
    bucket: 'Capacity class',
    verdictEnough: 'Your battery covers this',
    verdictShort: 'Short by {v}',
  },
  losses: {
    title: 'Where the capacity goes',
    dod: 'Unusable (DoD)',
    inv: 'Inverter losses',
    temp: 'Temperature derating',
    total: 'Total overhead',
  },
  warnings: {
    title: 'Checks',
    no_load: 'Add at least one load to see results.',
    surge_over_inverter: 'Startup surge exceeds the inverter rating by {v}.',
    low_temp_charge: 'At this temperature the battery must not be charged. Warm it before charging.',
    lead_dod: 'Lead-acid at this depth of discharge will die early. Keep it at or below 50%.',
    capacity_short: 'The battery is {v} short of the target.',
    solar_worst_month:
      'This sun value looks like an annual or summer figure. If the system runs year-round, size it for the worst month.',
    charge_limit: 'Charging is limited by the battery, not the array ({v}).',
  },
  charts: {
    load: '24-hour load profile',
    loadHint: 'Illustrative only. Loads are spread across their online window.',
    share: 'Energy share',
    other: 'Other loads',
    peak: 'Peak',
  },
  actions: {
    copyLink: 'Copy link',
    copied: 'Copied',
    copyText: 'Copy summary',
    exportPng: 'Save image',
    reset: 'Reset',
    undo: 'Undo',
    undone: 'Undone',
    resetDone: 'Reset to the default scenario',
  },
  details: { title: 'All numbers, charts & assumptions' },
  ladder: { title: 'Quick comparison' },
  resultbar: { details: 'Details' },
  a11y: { decrease: 'Decrease', increase: 'Increase', help: 'Help' },
  help: {
    dod: 'Share of nominal capacity you plan to use. LiFePO₄ tolerates about 90%, lead-acid about 50%.',
    duty: 'Average load while the device is on. A fridge compressor at 30% draws its rated watts about one third of the time.',
    surge: 'Brief startup inrush, typically 2–5× running watts for motors and compressors. It sizes the inverter, not the battery.',
    etaSys: 'Combined panel temperature derating, MPPT, wiring and charging losses. 70–75% is typical for a well-matched system.',
    psh: 'Hours per day of full-strength sun. Use the worst month for year-round off-grid systems.',
  },
  notes: {
    disclaimer:
      'Estimates only. Verify against nameplate data before buying. For medical or life-safety backup, follow the device manual and a professional’s advice.',
    assumptions:
      'Surge is not counted as energy. All loads are assumed to be online at the same time, which is deliberately conservative.',
  },
  units: { perDay: '/ day', battery: 'battery', days: 'days' },
};

const zh: CalcStrings = {
  modeLabel: '你想求什么？',
  modes: { runtime: '能撑多久', capacity: '需要多大电池', solar: '需要多少太阳能' },
  modeShort: { runtime: '续航', capacity: '电池', solar: '太阳能' },
  modeHints: {
    runtime: '这个容量的电池能支撑当前负载多久？',
    capacity: '这组负载需要多大的电池？',
    solar: '这组日耗电需要多少瓦的太阳能板？',
  },
  scenarios: {
    title: '场景快捷计算',
    subtitle: '一键载入该场景的常用电器，立刻出结果。载入后每个数值都能改。',
    modified: '已修改——选一个场景重新开始',
    applied: '已载入',
  },
  devices: {
    title: '负载',
    subtitle: '按你实际要用的设备填。铭牌功率比宣传功率可信。',
    add: '添加设备',
    addCustom: '自定义设备',
    clear: '清空负载',
    empty: '还没有负载——添加设备，或从上方选一个场景。',
    name: '设备',
    watts: '运行功率 W',
    surge: '启动峰值 W',
    surgeOptional: '可选',
    qty: '数量',
    hours: '每日在线小时',
    duty: '占空比',
    period: '时段',
    remove: '删除',
    advanced: '高级',
    customName: '设备名称',
    search: '搜索电器',
    quickAdd: '快捷添加',
    more: '更多设置',
    less: '收起设置',
    added: '已添加设备',
    removed: '已删除设备',
    cleared: '已清空负载',
  },
  periods: { allDay: '全天', day: '白天', night: '夜间', custom: '自定义' },
  battery: {
    title: '电池',
    subtitle: '这里填标称容量，不是可用容量。',
    capacity: '容量（Wh）',
    chemistry: '电池类型',
    dod: '放电深度（%）',
    tempFactor: '温度系数（%）',
    tempHint: '低于 0 °C 时锂电池禁止充电。只在低温环境下调低该系数。',
    usable: '可用能量',
    advanced: '高级：放电深度与温度',
  },
  system: {
    title: '系统参数',
    subtitle: '效率与太阳能假设，每一项都可以改。',
    inverter: '逆变器额定功率（W）',
    etaInv: '逆变效率（%）',
    etaSys: '太阳能链路效率（%）',
    etaCharge: '充电效率（%）',
    psh: '日均峰值日照小时',
    days: '备电天数',
    targetHours: '每天要覆盖的小时数',
    chargeLimit: '最大充电功率（W）',
    unlimited: '0 = 不限',
    advanced: '高级：效率与充电上限',
  },
  stats: {
    pInst: '瞬时负载',
    pInstHint: '所有设备同时开着的功率，决定逆变器大小。',
    pAvg: '平均功耗',
    pAvgHint: '按占空比折算后的功耗，决定用电量。',
    pSurge: '启动峰值',
    pSurgeHint: '最大单台峰值 + 其余设备仍在运行的功率。',
    eDay: '日耗电量',
    runtime: '预计续航',
    usable: '可用能量',
    cReq: '所需电池容量',
    targetEnergy: '需覆盖的能量',
    pSolar: '所需太阳能',
    tCharge: '充满耗时',
    headroom: '逆变器余量',
    bucket: '容量档位',
    verdictEnough: '现有电池够用',
    verdictShort: '还差 {v}',
  },
  losses: {
    title: '容量都去哪了',
    dod: '放电深度占用',
    inv: '逆变损耗',
    temp: '低温折减',
    total: '合计额外占用',
  },
  warnings: {
    title: '检查项',
    no_load: '至少添加一个负载才能出结果。',
    surge_over_inverter: '启动峰值超出逆变器额定功率 {v}。',
    low_temp_charge: '当前温度下电池禁止充电，请先回温再充。',
    lead_dod: '铅酸电池用到这个放电深度会严重缩短寿命，建议不超过 50%。',
    capacity_short: '现有电池距离目标还差 {v}。',
    solar_worst_month: '这个日照值偏乐观。若全年使用，应按最差月设计。',
    charge_limit: '回充受电池最大充电功率限制，而不是面板（{v}）。',
  },
  charts: {
    load: '24 小时负载曲线',
    loadHint: '仅作示意，设备能量摊在各自在线时段内。',
    share: '耗电占比',
    other: '其他设备',
    peak: '峰值',
  },
  actions: {
    copyLink: '复制链接',
    copied: '已复制',
    copyText: '复制摘要',
    exportPng: '保存图片',
    reset: '重置',
    undo: '撤销',
    undone: '已撤销',
    resetDone: '已重置为默认场景',
  },
  details: { title: '全部数值、图表与假设' },
  ladder: { title: '快速对比' },
  resultbar: { details: '详情' },
  a11y: { decrease: '减少', increase: '增加', help: '说明' },
  help: {
    dod: '你计划使用的标称容量比例。磷酸铁锂约 90%，铅酸约 50%。',
    duty: '设备开机期间的平均负载率。冰箱压缩机 30% 表示约三分之一时间按额定功率运行。',
    surge: '启动瞬间的冲击电流，电机和压缩机通常为运行功率的 2–5 倍。它决定逆变器大小，不计入电量。',
    etaSys: '面板温度降额、MPPT、线损与充电损耗的综合效率。匹配良好的系统通常为 70–75%。',
    psh: '每天满功率日照小时数。全年离网使用应按最差月份取值。',
  },
  notes: {
    disclaimer:
      '结果均为估算，购买前请核对设备铭牌。医疗或生命支持设备备电，请以说明书和专业意见为准。',
    assumptions: '峰值不计入能量消耗。所有设备按同时在线处理，这是刻意保守的假设。',
  },
  units: { perDay: '/ 日', battery: '电池', days: '天' },
};

export const CALC_STRINGS: Record<'en' | 'zh', CalcStrings> = { en, zh };
