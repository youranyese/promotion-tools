export interface GuideSection {
  h: string;
  p: string[];
  ul?: string[];
}

export interface Guide {
  slug: string;
  title: string;
  description: string;
  lede: string;
  sections: GuideSection[];
}

export const GUIDES_EN: Guide[] = [
  {
    slug: 'fridge-runtime',
    title: 'How long will a battery run a fridge?',
    description:
      'The arithmetic behind fridge runtime: duty cycle, usable energy, inverter losses and temperature — with a worked 1 kWh example.',
    lede:
      'A 1 kWh battery does not run a fridge for a day, and it does not run one for two hours either. The real answer sits in the duty cycle.',
    sections: [
      {
        h: 'Start with the compressor, not the sticker',
        p: [
          'A typical home fridge is rated around 150 W. That is what it draws while the compressor is running — which is roughly 30% of the time in a normal kitchen. The other 70% it is just sitting there, drawing almost nothing.',
          'That is why the honest number is 45 W average (150 × 0.30), not 150 W. Multiply by 24 hours and you get 1,080 Wh per day. Using the sticker value instead would give you 3,600 Wh and an answer that is wrong by more than three times.',
        ],
      },
      {
        h: 'The formula',
        p: [
          'Runtime equals usable energy divided by average load. Usable energy is nominal capacity after depth of discharge, inverter efficiency and temperature derating:',
        ],
        ul: [
          'Runtime (h) = Wh × DoD × η_inverter × η_temp ÷ average load (W)',
          'Usable energy for 1,000 Wh LiFePO₄ at 90% DoD and 88% inverter efficiency = 792 Wh',
          'Average fridge load = 150 W × 30% duty = 45 W',
          '792 Wh ÷ 45 W ≈ 17.6 hours',
        ],
      },
      {
        h: 'Now add the rest of the house',
        p: [
          'A fridge alone is rarely the whole story. Add a router (15 W, always on), a CPAP at 50 W for eight hours, and two LED lights at 10 W for five hours:',
        ],
        ul: [
          'Fridge: 45 W average → 1,080 Wh/day',
          'Router: 15 W × 24 h → 360 Wh/day',
          'CPAP: 50 W × 8 h → 400 Wh/day',
          'Two lights: 20 W × 5 h → 100 Wh/day',
          'Total: 1,940 Wh/day — a 1 kWh battery now covers about 9.8 hours, not 17.6',
        ],
      },
      {
        h: 'Where the estimate goes wrong',
        p: ['Almost every bad fridge answer comes from one of these four mistakes:'],
        ul: [
          'Adding nameplate watts and calling it the load — it ignores duty cycle',
          'Counting hours and duty separately — a fridge is online 24 h, not 8 h at 30%',
          'Ignoring startup surge — a 800 W surge can trip a 600 W inverter even though average load is 45 W',
          'Ignoring temperature — a garage fridge in winter loses 20–30% of usable capacity',
        ],
      },
      {
        h: 'Size for the outage you actually expect',
        p: [
          'One night is 12–14 hours. A multi-day outage is not: if you want three days of fridge backup, multiply daily energy by three and add margin for opening the door less often than you think you will.',
          'Run your own numbers in the calculator — it applies all of the above, and shows you the surge check separately from the energy answer.',
        ],
      },
    ],
  },
  {
    slug: 'cpap-battery',
    title: 'What size battery does a CPAP need?',
    description:
      'CPAP power draw, nightly energy, humidifier impact and how to size a battery for one night or three — with worked numbers.',
    lede:
      'CPAP backup is the most common reason people buy a battery and the most common place to under-size one. The math is simple; the assumptions are not.',
    sections: [
      {
        h: 'Measure the machine, not the marketing',
        p: [
          'A CPAP without a heated humidifier typically draws 30–50 W. With humidification and a heated tube it can exceed 100 W. That single choice can double your battery requirement, so check the power supply label before anything else.',
          'Assume 40 W for eight hours: that is 320 Wh per night at the AC side.',
        ],
      },
      {
        h: 'Convert nightly energy into battery capacity',
        p: [
          'Required capacity is nightly energy divided by the losses. For three nights at 40 W × 8 h:',
        ],
        ul: [
          'Energy needed: 40 W × 8 h × 3 nights = 960 Wh (AC side)',
          'Divide by DoD 0.90, inverter 0.88 and temperature 1.00',
          'Required capacity ≈ 1,212 Wh',
          'A 1,000 Wh unit covers about 2.5 nights, not three',
        ],
      },
      {
        h: 'Do not plan on 100% depth of discharge',
        p: [
          'Manufacturers quote capacity at the cell level. Real usable energy is lower, and running to 0% every night shortens life. Planning to 90% DoD on LiFePO₄ is reasonable; planning to 100% is not.',
          'Cold bedrooms matter too. Below 0 °C, LiFePO₄ cells must not be charged at all — which is a different problem from capacity loss, and one worth knowing before winter.',
        ],
      },
      {
        h: 'Add margin for the things you forgot',
        p: ['Medical backup deserves more headroom than a camping trip. Common omissions:'],
        ul: [
          'Humidifier turned on halfway through the night',
          'A second machine or a travel unit with different draw',
          'Charging the battery from a car socket that cannot deliver enough current',
          'Battery age — a three-year-old pack is not at nameplate capacity',
        ],
      },
      {
        h: 'Check the inverter, not just the battery',
        p: [
          'CPAP loads are small and continuous, so surge is rarely the issue. What does bite is efficiency: a large inverter idling a 40 W load wastes a surprising share of the pack. If your device accepts 12 V DC directly, using a DC adapter instead of the inverter often buys you a whole extra night.',
        ],
      },
    ],
  },
  {
    slug: 'solar-sizing',
    title: 'How to size solar panels for off-grid weekends',
    description:
      'Panel watts from daily energy, peak sun hours and the full efficiency chain — including why the annual average is the wrong input.',
    lede:
      'Panel sizing is one division problem, but only if you include the losses most calculators quietly skip.',
    sections: [
      {
        h: 'Start from daily energy, not battery size',
        p: [
          'The array has to replace what you use in a day, not fill the battery from empty. If your loads draw 1,080 Wh per day, that is the number to replace — plus whatever the inverter and charging chain waste on the way in.',
        ],
      },
      {
        h: 'The formula, with the losses included',
        p: ['Panel watts equals daily energy divided by peak sun hours and the whole chain:'],
        ul: [
          'P_solar = E_day ÷ (η_inverter × η_system × peak sun hours)',
          'η_system ≈ 0.70–0.75 covers panel temperature derating, MPPT, wiring and charging losses',
          'Example: 1,080 Wh ÷ (0.88 × 0.72 × 4 h) ≈ 426 W',
          'The naive version (1,080 ÷ (4 × 0.9) = 300 W) understates the array by about 40%',
        ],
      },
      {
        h: 'Use the worst month, not the annual average',
        p: [
          'Four peak sun hours is a pleasant annual average for much of the US and southern Europe. December is not four. If the system runs year-round, size against the worst month — often 40–60% below the annual figure — or accept that you will need to charge from the grid in winter.',
          'A weekend-only system is different: it can be sized on the season you actually use it, as long as you are honest about that.',
        ],
      },
      {
        h: 'Check what the battery can absorb',
        p: [
          'A 600 W array on a 100 Ah lead-acid bank will not charge at 600 W. Lead-acid prefers roughly 0.2C, so a 1,200 Wh bank accepts only about 240 W. The extra panel watts are wasted unless you add capacity or switch chemistry.',
          'LiFePO₄ tolerates 0.5–1C, so it can absorb far more of what the array produces.',
        ],
      },
      {
        h: 'Tilt, shade and realistic derating',
        p: [
          'Flat-mounted panels on an RV roof lose 10–20% versus a tilted array at the right angle. A single tree shadow across a series string can cost more than the whole wiring loss. If the array is shaded part of the day, use parallel strings or a panel-level MPPT rather than assuming the nameplate figure.',
        ],
      },
    ],
  },
];

export const GUIDES_ZH: Guide[] = [
  {
    slug: 'fridge-runtime',
    title: '一块电池能让冰箱撑多久？',
    description: '冰箱续航背后的算术：占空比、可用能量、逆变损耗与温度，附 1 kWh 的完整算例。',
    lede: '1 kWh 的电池既撑不了一整天冰箱，也不是只撑两小时。真正的答案藏在占空比里。',
    sections: [
      {
        h: '从压缩机算起，而不是从铭牌算起',
        p: [
          '家用冰箱铭牌约 150 W，那是压缩机运行时的功率，而正常厨房里压缩机大约只有 30% 的时间在转。剩下 70% 的时间它基本不耗电。',
          '所以诚实的数字是平均 45 W（150 × 0.30），不是 150 W。乘以 24 小时得到每天 1,080 Wh。如果直接用铭牌值，会算出 3,600 Wh，答案差三倍以上。',
        ],
      },
      {
        h: '公式',
        p: ['续航 = 可用能量 ÷ 平均负载。可用能量是标称容量依次扣掉放电深度、逆变效率与温度折减后的结果：'],
        ul: [
          '续航（h）= Wh × DoD × η_逆变 × η_温度 ÷ 平均负载（W）',
          '1000 Wh 磷酸铁锂，90% DoD、88% 逆变效率 → 可用 792 Wh',
          '冰箱平均负载 = 150 W × 30% = 45 W',
          '792 Wh ÷ 45 W ≈ 17.6 小时',
        ],
      },
      {
        h: '再把家里其他设备加上',
        p: ['只算冰箱通常不够。加上路由器（15 W 常开）、CPAP（50 W 用 8 小时）、两盏 LED 灯（各 10 W 用 5 小时）：'],
        ul: [
          '冰箱：平均 45 W → 1,080 Wh/日',
          '路由器：15 W × 24 h → 360 Wh/日',
          'CPAP：50 W × 8 h → 400 Wh/日',
          '两盏灯：20 W × 5 h → 100 Wh/日',
          '合计 1,940 Wh/日——1 kWh 电池只能撑约 9.8 小时，而不是 17.6',
        ],
      },
      {
        h: '估算是在哪里出错的',
        p: ['几乎每一个离谱的冰箱答案都来自这四个错误之一：'],
        ul: [
          '把铭牌功率直接相加当作负载——忽略了占空比',
          '小时数与占空比重复打折——冰箱是在线 24 小时，不是以 30% 负载运行 8 小时',
          '忽略启动峰值——800 W 峰值可能顶掉 600 W 逆变器，哪怕平均只有 45 W',
          '忽略温度——冬天放在车库的冰箱会损失 20–30% 可用容量',
        ],
      },
      {
        h: '按你真正可能遇到的停电时长规划',
        p: [
          '一晚是 12–14 小时，多日停电则完全是另一个量级。若想覆盖三天，就把日耗电乘三，再留出「你比想象中更常开门」的余量。',
          '用计算器跑一遍你自己的数字：它会自动套用上面所有因素，并把峰值检查与能量结果分开显示。',
        ],
      },
    ],
  },
  {
    slug: 'cpap-battery',
    title: 'CPAP 需要多大电池？',
    description: 'CPAP 功耗、每晚用电量、加湿器的影响，以及一晚与三晚的备电容量怎么算。',
    lede: 'CPAP 备电是人们买电池最常见的原因，也是最容易买小的地方。算术很简单，假设不简单。',
    sections: [
      {
        h: '看设备标签，不看宣传页',
        p: [
          '不加湿的 CPAP 通常 30–50 W；带加热加湿与加热管路可能超过 100 W。这一个选择就能让电池需求翻倍，所以先看电源适配器上的标注。',
          '按 40 W 用 8 小时估算：交流侧每晚 320 Wh。',
        ],
      },
      {
        h: '把每晚用电量换算成电池容量',
        p: ['所需容量 = 每晚能量 ÷ 各项损耗。以三晚、40 W × 8 小时为例：'],
        ul: [
          '所需能量：40 W × 8 h × 3 晚 = 960 Wh（交流侧）',
          '除以 DoD 0.90、逆变 0.88、温度 1.00',
          '所需容量 ≈ 1,212 Wh',
          '1000 Wh 的机器大约只能覆盖 2.5 晚，而不是三晚',
        ],
      },
      {
        h: '不要按 100% 放电规划',
        p: [
          '厂商标称容量是电芯层面的数字，真实可用能量更低，而且每晚放到 0% 会明显缩短寿命。磷酸铁锂按 90% DoD 规划是合理的，按 100% 不是。',
          '卧室温度也要考虑。低于 0 °C 时磷酸铁锂禁止充电——这和容量衰减是两回事，入冬前值得知道。',
        ],
      },
      {
        h: '给「你忘了的东西」留余量',
        p: ['医疗备电应该比露营留更多余量。常见的遗漏：'],
        ul: [
          '半夜把加湿器打开',
          '第二台机器，或功耗不同的旅行款',
          '车充口电流不足，充不满电池',
          '电池老化——三年的电池已不是标称容量',
        ],
      },
      {
        h: '别只看电池，也看逆变器',
        p: [
          'CPAP 负载小而持续，峰值通常不是问题。真正吃亏的是效率：大逆变器带 40 W 小负载，空载损耗会吃掉可观的电量。如果设备支持 12 V 直流输入，用直流适配器替代逆变器，往往能多换一整晚。',
        ],
      },
    ],
  },
  {
    slug: 'solar-sizing',
    title: '离网周末出行，太阳能板怎么配？',
    description: '从日耗电、峰值日照小时与整条效率链路推出面板瓦数，以及为什么不能用年均值。',
    lede: '配板本来是一个除法，前提是你把大多数计算器悄悄跳过的损耗补回来。',
    sections: [
      {
        h: '从日耗电出发，而不是从电池容量出发',
        p: [
          '面板要补的是每天用掉的电，不是把空电池充满。如果负载每天用 1,080 Wh，就要补回这个数，再加上逆变与充电链路的损耗。',
        ],
      },
      {
        h: '把损耗算进去的公式',
        p: ['面板瓦数 = 日耗电 ÷ 峰值日照小时 ÷ 整条链路效率：'],
        ul: [
          'P_太阳能 = E_日 ÷ (η_逆变 × η_系统 × 峰值日照小时)',
          'η_系统 ≈ 0.70–0.75，覆盖面板温度降额、MPPT、线损与充电损耗',
          '例：1,080 Wh ÷ (0.88 × 0.72 × 4 h) ≈ 426 W',
          '粗糙算法（1,080 ÷ (4 × 0.9) = 300 W）会低估约 40%',
        ],
      },
      {
        h: '用最差月，而不是年均值',
        p: [
          '4 个峰值日照小时对很多地区是不错的年均值，但 12 月不是 4。全年使用就必须按最差月配，往往比年均低 40–60%；否则就要接受冬天靠市电补。',
          '只在周末使用的系统可以按实际使用季节配，前提是你对这个假设是诚实的。',
        ],
      },
      {
        h: '还要看电池吃不吃得下',
        p: [
          '600 W 面板接 100 Ah 铅酸并不会以 600 W 充电。铅酸建议约 0.2C，1,200 Wh 的电池组只能接受约 240 W，多出来的面板功率会被浪费，除非加容量或换化学体系。',
          '磷酸铁锂可以承受 0.5–1C，能吸收的多得多。',
        ],
      },
      {
        h: '倾角、遮挡与真实的降额',
        p: [
          '房车顶平装的面板比按最佳倾角安装少 10–20%。一串组件上的一片树影，损失可能超过全部线损。如果一天里有部分时间被遮，应该用并联组串或组件级 MPPT，而不是假设铭牌值。',
        ],
      },
    ],
  },
];
