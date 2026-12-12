import type { Period } from '../lib/calculations';

export type Category =
  | 'network'
  | 'medical'
  | 'computing'
  | 'kitchen'
  | 'climate'
  | 'water'
  | 'mobility'
  | 'lighting'
  | 'living';

export interface ApplianceDef {
  id: string;
  name: { en: string; zh: string };
  watts: number;
  /** 启动峰值；0 表示电阻性/无冲击负载 */
  surge: number;
  /** 在线期间平均负载率 0–1 */
  dutyHint: number;
  hoursHint: number;
  period: Period;
  category: Category;
  source: string;
  reviewedAt: string;
}

const REVIEWED = '2026-12';

/**
 * 典型参考值，非铭牌承诺值。页面必须展示「以设备铭牌为准」与复核日期。
 * 压缩机类设备（冰箱 / 空调 / 水泵）峰值按 3–5 倍运行功率取整。
 * 覆盖三大场景：家用停电、露营、房车。
 */
export const APPLIANCES: ApplianceDef[] = [
  /* ---------- network ---------- */
  {
    id: 'router',
    name: { en: 'Wi-Fi router', zh: 'Wi-Fi 路由器' },
    watts: 15, surge: 0, dutyHint: 1, hoursHint: 24, period: 'allDay',
    category: 'network', source: 'Manufacturer typical', reviewedAt: REVIEWED,
  },
  {
    id: 'modem',
    name: { en: 'Cable / DSL modem', zh: '宽带调制解调器' },
    watts: 8, surge: 0, dutyHint: 1, hoursHint: 24, period: 'allDay',
    category: 'network', source: 'Manufacturer typical', reviewedAt: REVIEWED,
  },
  {
    id: 'mesh',
    name: { en: 'Mesh Wi-Fi node', zh: 'Mesh 路由节点' },
    watts: 10, surge: 0, dutyHint: 1, hoursHint: 24, period: 'allDay',
    category: 'network', source: 'Manufacturer typical', reviewedAt: REVIEWED,
  },
  {
    id: 'hotspot',
    name: { en: '4G / 5G hotspot', zh: '4G / 5G 热点' },
    watts: 10, surge: 0, dutyHint: 1, hoursHint: 24, period: 'allDay',
    category: 'network', source: 'Manufacturer typical', reviewedAt: REVIEWED,
  },
  {
    id: 'starlink',
    name: { en: 'Starlink terminal', zh: 'Starlink 终端' },
    watts: 75, surge: 0, dutyHint: 1, hoursHint: 12, period: 'allDay',
    category: 'network', source: 'Manufacturer typical', reviewedAt: REVIEWED,
  },

  /* ---------- medical ---------- */
  {
    id: 'cpap',
    name: { en: 'CPAP machine', zh: 'CPAP 呼吸机' },
    watts: 50, surge: 0, dutyHint: 1, hoursHint: 8, period: 'night',
    category: 'medical', source: 'Manufacturer typical (no humidifier)', reviewedAt: REVIEWED,
  },
  {
    id: 'oxygen-concentrator',
    name: { en: 'Oxygen concentrator (5 L/min)', zh: '制氧机（5 L/min）' },
    watts: 300, surge: 0, dutyHint: 1, hoursHint: 24, period: 'allDay',
    category: 'medical', source: 'Typical continuous draw', reviewedAt: REVIEWED,
  },
  {
    id: 'nebulizer',
    name: { en: 'Nebulizer', zh: '雾化器' },
    watts: 120, surge: 0, dutyHint: 1, hoursHint: 0.5, period: 'day',
    category: 'medical', source: 'Typical nameplate', reviewedAt: REVIEWED,
  },

  /* ---------- computing ---------- */
  {
    id: 'laptop',
    name: { en: 'Laptop', zh: '笔记本电脑' },
    watts: 65, surge: 0, dutyHint: 1, hoursHint: 8, period: 'day',
    category: 'computing', source: 'Charger rating', reviewedAt: REVIEWED,
  },
  {
    id: 'desktop',
    name: { en: 'Desktop PC', zh: '台式电脑' },
    watts: 200, surge: 0, dutyHint: 1, hoursHint: 4, period: 'day',
    category: 'computing', source: 'Typical nameplate', reviewedAt: REVIEWED,
  },
  {
    id: 'monitor',
    name: { en: 'Monitor (24")', zh: '显示器（24 寸）' },
    watts: 30, surge: 0, dutyHint: 1, hoursHint: 4, period: 'day',
    category: 'computing', source: 'ENERGY STAR typical', reviewedAt: REVIEWED,
  },
  {
    id: 'phone-charger',
    name: { en: 'Phone / tablet charger', zh: '手机 / 平板充电器' },
    watts: 12, surge: 0, dutyHint: 1, hoursHint: 12, period: 'allDay',
    category: 'computing', source: 'Charger rating', reviewedAt: REVIEWED,
  },
  {
    id: 'printer',
    name: { en: 'Laser printer', zh: '激光打印机' },
    watts: 450, surge: 900, dutyHint: 0.15, hoursHint: 0.3, period: 'day',
    category: 'computing', source: 'Heating peak while printing', reviewedAt: REVIEWED,
  },

  /* ---------- kitchen ---------- */
  {
    id: 'fridge',
    name: { en: 'Home refrigerator', zh: '家用冰箱' },
    watts: 150, surge: 800, dutyHint: 0.3, hoursHint: 24, period: 'allDay',
    category: 'kitchen', source: 'Typical nameplate + compressor LRA', reviewedAt: REVIEWED,
  },
  {
    id: 'chest-freezer',
    name: { en: 'Chest freezer', zh: '卧式冷柜' },
    watts: 100, surge: 500, dutyHint: 0.35, hoursHint: 24, period: 'allDay',
    category: 'kitchen', source: 'Typical nameplate + compressor LRA', reviewedAt: REVIEWED,
  },
  {
    id: 'mini-fridge',
    name: { en: 'Mini fridge', zh: '小冰箱' },
    watts: 60, surge: 250, dutyHint: 0.4, hoursHint: 24, period: 'allDay',
    category: 'kitchen', source: 'Typical nameplate + compressor LRA', reviewedAt: REVIEWED,
  },
  {
    id: 'microwave',
    name: { en: 'Microwave', zh: '微波炉' },
    watts: 1200, surge: 1200, dutyHint: 1, hoursHint: 0.5, period: 'day',
    category: 'kitchen', source: 'Typical nameplate', reviewedAt: REVIEWED,
  },
  {
    id: 'kettle',
    name: { en: 'Electric kettle', zh: '电水壶' },
    watts: 1500, surge: 1500, dutyHint: 1, hoursHint: 0.5, period: 'day',
    category: 'kitchen', source: 'Typical nameplate', reviewedAt: REVIEWED,
  },
  {
    id: 'coffee',
    name: { en: 'Drip coffee maker', zh: '滴滤咖啡机' },
    watts: 900, surge: 900, dutyHint: 1, hoursHint: 0.5, period: 'day',
    category: 'kitchen', source: 'Typical nameplate', reviewedAt: REVIEWED,
  },
  {
    id: 'toaster',
    name: { en: 'Toaster', zh: '烤面包机' },
    watts: 900, surge: 900, dutyHint: 1, hoursHint: 0.2, period: 'day',
    category: 'kitchen', source: 'Typical nameplate', reviewedAt: REVIEWED,
  },
  {
    id: 'air-fryer',
    name: { en: 'Air fryer', zh: '空气炸锅' },
    watts: 1500, surge: 1500, dutyHint: 1, hoursHint: 0.5, period: 'day',
    category: 'kitchen', source: 'Typical nameplate', reviewedAt: REVIEWED,
  },
  {
    id: 'induction',
    name: { en: 'Induction cooktop', zh: '电磁炉' },
    watts: 1800, surge: 1800, dutyHint: 1, hoursHint: 0.5, period: 'day',
    category: 'kitchen', source: 'Typical nameplate', reviewedAt: REVIEWED,
  },
  {
    id: 'pressure-cooker',
    name: { en: 'Electric pressure cooker', zh: '电压力锅' },
    watts: 1000, surge: 1000, dutyHint: 1, hoursHint: 0.7, period: 'day',
    category: 'kitchen', source: 'Typical nameplate', reviewedAt: REVIEWED,
  },
  {
    id: 'rice-cooker',
    name: { en: 'Rice cooker', zh: '电饭煲' },
    watts: 500, surge: 500, dutyHint: 1, hoursHint: 0.7, period: 'day',
    category: 'kitchen', source: 'Typical nameplate', reviewedAt: REVIEWED,
  },
  {
    id: 'blender',
    name: { en: 'Blender', zh: '搅拌机' },
    watts: 400, surge: 800, dutyHint: 1, hoursHint: 0.1, period: 'day',
    category: 'kitchen', source: 'Motor inrush ≈ 2× running watts', reviewedAt: REVIEWED,
  },
  {
    id: 'dishwasher',
    name: { en: 'Dishwasher', zh: '洗碗机' },
    watts: 1500, surge: 1500, dutyHint: 0.6, hoursHint: 1, period: 'day',
    category: 'kitchen', source: 'Heating element peak', reviewedAt: REVIEWED,
  },
  {
    id: 'washer',
    name: { en: 'Washing machine', zh: '洗衣机' },
    watts: 500, surge: 1500, dutyHint: 0.5, hoursHint: 1, period: 'day',
    category: 'kitchen', source: 'Motor inrush ≈ 3× running watts', reviewedAt: REVIEWED,
  },

  /* ---------- climate ---------- */
  {
    id: 'ac',
    name: { en: 'Portable AC', zh: '便携空调' },
    watts: 1400, surge: 4200, dutyHint: 0.6, hoursHint: 8, period: 'day',
    category: 'climate', source: 'Compressor LRA ≈ 3× running watts', reviewedAt: REVIEWED,
  },
  {
    id: 'rv-ac',
    name: { en: 'RV air conditioner (13,500 BTU)', zh: '房车空调（13,500 BTU）' },
    watts: 1500, surge: 4500, dutyHint: 0.7, hoursHint: 6, period: 'day',
    category: 'climate', source: 'Compressor LRA ≈ 3× running watts', reviewedAt: REVIEWED,
  },
  {
    id: 'heater',
    name: { en: 'Space heater', zh: '电暖器' },
    watts: 1500, surge: 1500, dutyHint: 1, hoursHint: 8, period: 'night',
    category: 'climate', source: 'Typical nameplate', reviewedAt: REVIEWED,
  },
  {
    id: 'fan',
    name: { en: 'Fan', zh: '风扇' },
    watts: 50, surge: 0, dutyHint: 1, hoursHint: 8, period: 'night',
    category: 'climate', source: 'Typical nameplate', reviewedAt: REVIEWED,
  },
  {
    id: 'dehumidifier',
    name: { en: 'Dehumidifier', zh: '除湿机' },
    watts: 400, surge: 1200, dutyHint: 0.6, hoursHint: 8, period: 'day',
    category: 'climate', source: 'Compressor LRA ≈ 3× running watts', reviewedAt: REVIEWED,
  },
  {
    id: 'evap-cooler',
    name: { en: 'Evaporative cooler', zh: '冷风扇（蒸发式）' },
    watts: 200, surge: 0, dutyHint: 1, hoursHint: 8, period: 'day',
    category: 'climate', source: 'Typical nameplate', reviewedAt: REVIEWED,
  },
  {
    id: 'electric-blanket',
    name: { en: 'Electric blanket', zh: '电热毯' },
    watts: 100, surge: 100, dutyHint: 1, hoursHint: 8, period: 'night',
    category: 'climate', source: 'Typical nameplate', reviewedAt: REVIEWED,
  },

  /* ---------- water ---------- */
  {
    id: 'sump-pump',
    name: { en: 'Sump pump (1/3 hp)', zh: '排水泵（1/3 hp）' },
    watts: 800, surge: 2400, dutyHint: 0.25, hoursHint: 24, period: 'allDay',
    category: 'water', source: 'Motor inrush ≈ 3× running watts', reviewedAt: REVIEWED,
  },
  {
    id: 'well-pump',
    name: { en: 'Well pump (1/2 hp)', zh: '井水泵（1/2 hp）' },
    watts: 1000, surge: 2500, dutyHint: 0.25, hoursHint: 24, period: 'allDay',
    category: 'water', source: 'Motor inrush ≈ 2.5× running watts', reviewedAt: REVIEWED,
  },
  {
    id: 'pump',
    name: { en: 'Water pump (RV / transfer)', zh: '水泵（房车 / 转水）' },
    watts: 500, surge: 1500, dutyHint: 1, hoursHint: 2, period: 'day',
    category: 'water', source: 'Motor inrush ≈ 3× running watts', reviewedAt: REVIEWED,
  },

  /* ---------- mobility ---------- */
  {
    id: 'rv-fridge',
    name: { en: 'RV fridge (12 V compressor)', zh: '房车冰箱（12V 压缩机）' },
    watts: 60, surge: 0, dutyHint: 0.5, hoursHint: 24, period: 'allDay',
    category: 'mobility', source: 'Typical 12 V compressor fridge', reviewedAt: REVIEWED,
  },
  {
    id: 'portable-fridge',
    name: { en: '12 V portable fridge', zh: '12V 车载冰箱' },
    watts: 45, surge: 0, dutyHint: 0.5, hoursHint: 24, period: 'allDay',
    category: 'mobility', source: 'Typical 12 V compressor fridge', reviewedAt: REVIEWED,
  },
  {
    id: 'rv-water-heater',
    name: { en: 'RV water heater (electric)', zh: '房车电热水器' },
    watts: 1400, surge: 1400, dutyHint: 0.5, hoursHint: 1, period: 'day',
    category: 'mobility', source: 'Typical nameplate', reviewedAt: REVIEWED,
  },
  {
    id: 'rv-furnace',
    name: { en: 'RV furnace fan', zh: '房车暖风机' },
    watts: 60, surge: 0, dutyHint: 0.5, hoursHint: 6, period: 'night',
    category: 'mobility', source: 'Typical blower motor', reviewedAt: REVIEWED,
  },
  {
    id: 'roof-vent',
    name: { en: 'Roof vent fan', zh: '车顶换气扇' },
    watts: 20, surge: 0, dutyHint: 1, hoursHint: 8, period: 'day',
    category: 'mobility', source: 'Typical 12 V fan', reviewedAt: REVIEWED,
  },
  {
    id: 'ebike-charger',
    name: { en: 'E-bike charger', zh: '电动自行车充电器' },
    watts: 200, surge: 0, dutyHint: 1, hoursHint: 3, period: 'day',
    category: 'mobility', source: 'Charger rating', reviewedAt: REVIEWED,
  },
  {
    id: 'tire-inflator',
    name: { en: 'Tire inflator', zh: '车载充气泵' },
    watts: 150, surge: 150, dutyHint: 1, hoursHint: 0.2, period: 'day',
    category: 'mobility', source: 'Typical nameplate', reviewedAt: REVIEWED,
  },
  {
    id: 'tool-charger',
    name: { en: 'Cordless tool charger', zh: '电动工具充电器' },
    watts: 120, surge: 0, dutyHint: 1, hoursHint: 2, period: 'day',
    category: 'mobility', source: 'Charger rating', reviewedAt: REVIEWED,
  },

  /* ---------- lighting ---------- */
  {
    id: 'light',
    name: { en: 'LED light', zh: 'LED 照明' },
    watts: 10, surge: 0, dutyHint: 1, hoursHint: 5, period: 'night',
    category: 'lighting', source: 'Typical nameplate', reviewedAt: REVIEWED,
  },
  {
    id: 'camping-lantern',
    name: { en: 'Camping lantern (LED)', zh: '露营灯（LED）' },
    watts: 5, surge: 0, dutyHint: 1, hoursHint: 5, period: 'night',
    category: 'lighting', source: 'Typical LED lantern', reviewedAt: REVIEWED,
  },
  {
    id: 'floodlight',
    name: { en: 'LED floodlight', zh: 'LED 泛光灯' },
    watts: 30, surge: 0, dutyHint: 1, hoursHint: 5, period: 'night',
    category: 'lighting', source: 'Typical LED floodlight', reviewedAt: REVIEWED,
  },

  /* ---------- living ---------- */
  {
    id: 'tv',
    name: { en: 'TV (32–43")', zh: '电视（32–43 寸）' },
    watts: 100, surge: 0, dutyHint: 1, hoursHint: 4, period: 'night',
    category: 'living', source: 'ENERGY STAR typical', reviewedAt: REVIEWED,
  },
  {
    id: 'console',
    name: { en: 'Game console', zh: '游戏主机' },
    watts: 150, surge: 0, dutyHint: 1, hoursHint: 3, period: 'night',
    category: 'living', source: 'Typical nameplate', reviewedAt: REVIEWED,
  },
  {
    id: 'vacuum',
    name: { en: 'Vacuum cleaner', zh: '吸尘器' },
    watts: 900, surge: 1200, dutyHint: 1, hoursHint: 0.5, period: 'day',
    category: 'living', source: 'Motor inrush ≈ 1.3× running watts', reviewedAt: REVIEWED,
  },
];

export const APPLIANCE_MAP: Record<string, ApplianceDef> = Object.fromEntries(
  APPLIANCES.map((a) => [a.id, a]),
);

export const CATEGORY_LABEL: Record<Category, { en: string; zh: string }> = {
  network: { en: 'Network & connectivity', zh: '网络与通信' },
  medical: { en: 'Medical', zh: '医疗设备' },
  computing: { en: 'Computing', zh: '计算设备' },
  kitchen: { en: 'Kitchen', zh: '厨房' },
  climate: { en: 'Heating & cooling', zh: '温控' },
  water: { en: 'Water & pumps', zh: '给水与排水' },
  mobility: { en: 'RV & camping', zh: '房车与露营' },
  lighting: { en: 'Lighting', zh: '照明' },
  living: { en: 'Living & home', zh: '客厅与家务' },
};
