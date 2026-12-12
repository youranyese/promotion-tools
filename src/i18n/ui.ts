export interface UIStrings {
  brand: string;
  nav: { calc: string; wattage: string; guides: string; method: string };
  footer: { privacy: string; method: string; guides: string; note: string };
  langName: string;
  other: { code: 'en' | 'zh'; label: string };
  skip: string;
}

export const UI: Record<'en' | 'zh', UIStrings> = {
  en: {
    brand: 'PowerCalc',
    nav: { calc: 'Calculator', wattage: 'Wattage chart', guides: 'Guides', method: 'Method' },
    footer: {
      privacy: 'Privacy',
      method: 'Methodology',
      guides: 'Guides',
      note: 'Free, no signup, no ads. Estimates only — always check the nameplate.',
    },
    langName: 'English',
    other: { code: 'zh', label: '中文' },
    skip: 'Skip to content',
  },
  zh: {
    brand: 'PowerCalc',
    nav: { calc: '计算器', wattage: '功率速查', guides: '指南', method: '方法' },
    footer: {
      privacy: '隐私',
      method: '计算方法',
      guides: '指南',
      note: '免费、无需注册、无广告。结果仅为估算，请以设备铭牌为准。',
    },
    langName: '中文',
    other: { code: 'en', label: 'English' },
    skip: '跳到正文',
  },
};

export const paths = (lang: 'en' | 'zh') => ({
  home: lang === 'zh' ? '/zh/' : '/',
  wattage: lang === 'zh' ? '/zh/appliance-wattage/' : '/appliance-wattage/',
  guides: lang === 'zh' ? '/zh/guides/' : '/guides/',
  method: lang === 'zh' ? '/zh/methodology/' : '/methodology/',
  privacy: lang === 'zh' ? '/zh/privacy/' : '/privacy/',
});
