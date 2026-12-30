'use client'

import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { getSubject, loadSubjectBank } from '@/lib/questions'
import type { SubjectId, Unit, UnitLite } from '@/lib/questions'
import type { KnowledgeGroup } from '@/lib/bank-knowledge'
import { useGame, isUnitUnlocked, DAILY_GOAL_SECONDS, TASK_REWARDS } from '@/lib/game'
import { sfx } from '@/lib/sound'

interface MapViewProps {
  subject: SubjectId
  onStartLevel: (unitId: string) => void
  onStartDaily: () => void
  onBackHome: () => void
}

// 二上新增科目专属 footer（与四上共用主题色，但文案按年级区分）
const SUBJECT_FOOTERS: Partial<Record<string, string>> = {
  chinese2: '🐸 小蝌蚪到风娃娃，把二年级语文岛全部点亮吧！',
  math2: '🪀 乘法口诀背熟啦，把二上数学岛全部点亮！',
  english1: '🐤 从 Greetings 到 Fun numbers，把一上英语岛闯个遍吧！',
  english2: '🌅 从 My morning 到 This is me，把二上英语岛闯个遍吧！',
  math6: '📏 数对定位、分数乘除、圆与百分数……把六三制数学岛全部点亮！',
  math54: '🎲 数的整除、比和比例、圆和扇形……把五四学制数学岛全部点亮！',
  english6: '🐬 School life、Sports、Travelling……把预备年级英语岛闯个遍吧！',
  math1rj: '🐻 数学游戏、凑十法、进位加法……把人教版一上数学岛全部点亮！',
  math2rj: '🐿️ 分类整理、表内乘除、东南西北……把人教版二上数学岛全部点亮！',
  math3rj: '🦊 混合运算、曹冲称象、分数初识……把人教版三上数学岛全部点亮！',
  math4rj: '🐼 万以上大数、乘法模型、寻找宝藏……把人教版四上数学岛全部点亮！',
  math5rj: '🦉 小数乘除、字母代数、有趣的密铺……把人教版五上数学岛全部点亮！',
  english1rj: '🐥 Hello!、My first class、Ready for school……把 PEP 一上英语岛闯个遍吧！',
  english2rj: '🦆 Fun numbers、Helpful hands、Work time……把 PEP 二上英语岛闯个遍吧！',
  english3rj: '🐞 Making friends、Amazing animals、Useful numbers……把 PEP 三上英语岛闯个遍吧！',
  english4rj: '🐳 Helping at home、My friends、The weather and us……把 PEP 四上英语岛闯个遍吧！',
  english5rj: '🦜 Different friends、Healthy habits、Food we eat……把 PEP 五上英语岛闯个遍吧！',
  english6rj: '🕊️ Amazing places、Exploring space、Managing money well……把 PEP 六上英语岛闯个遍吧！',
  chinese1b: '🌷 从春夏秋冬到小壁虎借尾巴，把一年级下册语文岛全部点亮！',
  chinese2b: '🪁 从村居咏柳到羿射九日，把二年级下册语文岛全部点亮！',
  chinese3b: '🦋 从燕子荷花到漏，把三年级下册语文岛全部点亮！',
  chinese4b: '🐝 从田园生活到中外童话，把四年级下册语文岛全部点亮！',
  chinese5b: '🍃 从祖父的园子到手指，把五年级下册语文岛全部点亮！',
  chinese6b: '🕊️ 从民风民俗到难忘小学生活，把六三制语文下册岛全部点亮！',
  chinese54b: '🎋 从民风民俗到古诗词诵读，把五四学制语文下册岛全部点亮！',
  math1rjb: '🐰 平面图形、退位减法、欢乐购物街……把人教版一下数学岛全部点亮！',
  math2rjb: '🐝 表内除法、混合运算、推理……把人教版二下数学岛全部点亮！',
  math3rjb: '🐬 位置与方向、两位数乘两位数、面积……把人教版三下数学岛全部点亮！',
  math4rjb: '🦋 运算定律、小数、三角形、鸡兔同笼……把人教版四下数学岛全部点亮！',
  math5rjb: '🐧 因数与倍数、长方体、分数加减……把人教版五下数学岛全部点亮！',
  math6rjb: '📐 负数、百分数、圆柱圆锥、比例……把六三制数学毕业岛全部点亮！',
  math1b: '🎈 退位减法、认识100、身体上的尺子……把沪教版一下数学岛全部点亮！',
  math2b: '🧩 千以内数、三位数加减、克与千克……把沪教版二下数学岛全部点亮！',
  math3b: '🥧 两位数乘除、分数初步、周长……把沪教版三下数学岛全部点亮！',
  math4b: '📊 小数、折线统计图、垂直与平行……把沪教版四下数学岛全部点亮！',
  math5b: '🧊 正数与负数、方程、体积……把沪教版五下数学岛全部点亮！',
  math54b: '🧭 有理数、一次方程、线段与角……把预备年级数学毕业岛全部点亮！',
  english1rjb: '🐣 Nice boys and girls、Eat well、My pet……把 PEP 一下英语岛闯个遍吧！',
  english2rjb: '🦢 Put on my coat!、Play safely、Summer camp……把 PEP 二下英语岛闯个遍吧！',
  english3rjb: '🦋 Meeting new people、Healthy food、Numbers in life……把 PEP 三下英语岛闯个遍吧！',
  english4rjb: '🐬 Class rules、Going shopping、On the farm……把 PEP 四下英语岛闯个遍吧！',
  english5rjb: '🐝 My day、My favourite season、Work quietly!……把 PEP 五下英语岛闯个遍吧！',
  english6rjb: '🎓 How tall are you?、Last weekend、小升初总复习……把 PEP 毕业岛闯个遍吧！',
  english1wy: '🐼 Hello!、Sit down!、Happy birthday……把外研一上英语岛闯个遍吧！',
  english2wy: '🐨 I like football、At 7, I get up、Happy New Year……把外研二上英语岛闯个遍吧！',
  english3wy: '🦁 Making a cake、I can jump、Hong Kong……把外研三上英语岛闯个遍吧！',
  english4wy: '🦒 I helped my mum、invented paper、the Great Wall……把外研四上英语岛闯个遍吧！',
  english5wy: '🦘 Halloween、It is mine、tidy your toys……把外研五上英语岛闯个遍吧！',
  english6wy: '🌍 The Great Wall、Collecting stamps、the UN building……把外研六上英语岛闯个遍吧！',
  english1wyb: "🐥 Doctor、Where's the bird?、There is a cat……把外研一下英语岛闯个遍吧！",
  english2wyb: "🦊 Weather、listening to the radio、Turn left……把外研二下英语岛闯个遍吧！",
  english3wyb: '🐳 Tower Bridge、Will you take your ball?、was and were……把外研三下英语岛闯个遍吧！',
  english4wyb: "🦜 Don't touch、Wolf, wolf!、Kangaroos……把外研四下英语岛闯个遍吧！",
  english5wyb: '🦉 driver before、Stonehenge、made a kite……把外研五下英语岛闯个遍吧！',
  english6wyb: '🚀 hot dog、Shenzhou V、Best wishes……把外研六下英语岛闯个遍吧！',
}

// 新增科目专属 tip（主题色复用语数主题时，每日任务提示文案按科目覆盖）
const SUBJECT_TIPS: Partial<Record<string, string>> = {
  english1wy: '每天玩 20 分钟，闯关赢金币，快乐学英语！',
  english2wy: '每天玩 20 分钟，闯关赢金币，快乐学英语！',
  english3wy: '每天玩 20 分钟，闯关赢金币，快乐学英语！',
  english4wy: '每天玩 20 分钟，闯关赢金币，快乐学英语！',
  english5wy: '每天玩 20 分钟，闯关赢金币，快乐学英语！',
  english6wy: '每天玩 20 分钟，闯关赢金币，快乐学英语！',
  english1wyb: '每天玩 20 分钟，闯关赢金币，快乐学英语！',
  english2wyb: '每天玩 20 分钟，闯关赢金币，快乐学英语！',
  english3wyb: '每天玩 20 分钟，闯关赢金币，快乐学英语！',
  english4wyb: '每天玩 20 分钟，闯关赢金币，快乐学英语！',
  english5wyb: '每天玩 20 分钟，闯关赢金币，快乐学英语！',
  english6wyb: '每天玩 20 分钟，闯关赢金币，快乐学英语！',
}

const UNIT_STYLES: Record<string, { card: string; badge: string; btn: string; locked: string }> = {
  orange: { card: 'border-honey-300 bg-honey-50', badge: 'bg-honey-100 text-honey-700', btn: 'bg-honey-500 hover:bg-honey-600 shadow-[0_4px_0_0_rgba(58,82,102,0.18)]', locked: 'from-honey-100 to-honey-50' },
  emerald: { card: 'border-sage-300 bg-sage-50', badge: 'bg-sage-100 text-sage-700', btn: 'bg-sage-500 hover:bg-sage-600 shadow-[0_4px_0_0_rgba(58,82,102,0.18)]', locked: 'from-sage-100 to-sage-50' },
  sky: { card: 'border-mist-300 bg-mist-50', badge: 'bg-mist-100 text-mist-700', btn: 'bg-mist-500 hover:bg-mist-600 shadow-[0_4px_0_0_rgba(58,82,102,0.18)]', locked: 'from-mist-100 to-mist-50' },
  rose: { card: 'border-salmon-300 bg-salmon-50', badge: 'bg-salmon-100 text-salmon-700', btn: 'bg-salmon-500 hover:bg-salmon-600 shadow-[0_4px_0_0_rgba(58,82,102,0.18)]', locked: 'from-salmon-100 to-salmon-50' },
  violet: { card: 'border-lilac-300 bg-lilac-50', badge: 'bg-lilac-100 text-lilac-700', btn: 'bg-lilac-500 hover:bg-lilac-600 shadow-[0_4px_0_0_rgba(58,82,102,0.18)]', locked: 'from-lilac-100 to-lilac-50' },
  teal: { card: 'border-seafoam-300 bg-seafoam-50', badge: 'bg-seafoam-100 text-seafoam-700', btn: 'bg-seafoam-500 hover:bg-seafoam-600 shadow-[0_4px_0_0_rgba(58,82,102,0.18)]', locked: 'from-seafoam-100 to-seafoam-50' },
  amber: { card: 'border-apricot-300 bg-apricot-50', badge: 'bg-apricot-100 text-apricot-700', btn: 'bg-apricot-500 hover:bg-apricot-600 shadow-[0_4px_0_0_rgba(58,82,102,0.18)]', locked: 'from-apricot-100 to-apricot-50' },
  lime: { card: 'border-olive-300 bg-olive-50', badge: 'bg-olive-100 text-olive-700', btn: 'bg-olive-500 hover:bg-olive-600 shadow-[0_4px_0_0_rgba(58,82,102,0.18)]', locked: 'from-olive-100 to-olive-50' },
  cyan: { card: 'border-aqua-300 bg-aqua-50', badge: 'bg-aqua-100 text-aqua-700', btn: 'bg-aqua-500 hover:bg-aqua-600 shadow-[0_4px_0_0_rgba(58,82,102,0.18)]', locked: 'from-aqua-100 to-aqua-50' },
  pink: { card: 'border-blush-300 bg-blush-50', badge: 'bg-blush-100 text-blush-700', btn: 'bg-blush-500 hover:bg-blush-600 shadow-[0_4px_0_0_rgba(58,82,102,0.18)]', locked: 'from-blush-100 to-blush-50' },
  indigo: { card: 'border-iris-300 bg-iris-50', badge: 'bg-iris-100 text-iris-700', btn: 'bg-iris-500 hover:bg-iris-600 shadow-[0_4px_0_0_rgba(58,82,102,0.18)]', locked: 'from-iris-100 to-iris-50' },
  fuchsia: { card: 'border-orchid-300 bg-orchid-50', badge: 'bg-orchid-100 text-orchid-700', btn: 'bg-orchid-500 hover:bg-orchid-600 shadow-[0_4px_0_0_rgba(58,82,102,0.18)]', locked: 'from-orchid-100 to-orchid-50' },
  blue: { card: 'border-denim-300 bg-denim-50', badge: 'bg-denim-100 text-denim-700', btn: 'bg-denim-500 hover:bg-denim-600 shadow-[0_4px_0_0_rgba(58,82,102,0.18)]', locked: 'from-denim-100 to-denim-50' },
  green: { card: 'border-moss-300 bg-moss-50', badge: 'bg-moss-100 text-moss-700', btn: 'bg-moss-500 hover:bg-moss-600 shadow-[0_4px_0_0_rgba(58,82,102,0.18)]', locked: 'from-moss-100 to-moss-50' },
  red: { card: 'border-coral-300 bg-coral-50', badge: 'bg-coral-100 text-coral-700', btn: 'bg-coral-500 hover:bg-coral-600 shadow-[0_4px_0_0_rgba(58,82,102,0.18)]', locked: 'from-coral-100 to-coral-50' },
}

const SUBJECT_THEME = {
  orange: {
    hero: 'border-honey-300 bg-gradient-to-br from-honey-50 to-honey-50 dl-shadow-flat',
    heroTitle: 'text-honey-800',
    heroChip: 'bg-honey-400',
    heroBar: 'bg-honey-200',
    accent: 'text-honey-600',
    dailyBtn: 'border-mist-200 bg-white dl-shadow-flat',
    dailyTitle: 'text-ink',
    dailyDesc: 'text-ink-soft',
    coinBtn: 'border-apricot-200 bg-white dl-shadow-flat',
    coinTitle: 'text-ink',
    coinDesc: 'text-ink-soft',
    mapBadge: 'bg-honey-100 text-honey-700',
    backBtn: 'border-honey-300 bg-honey-50 text-honey-700 hover:bg-honey-100',
    footer: '🏮 每过一关点亮星星，把语文岛全部点亮吧！',
    tip: '每天玩 20 分钟，闯关赢金币，快乐学语文！',
  },
  emerald: {
    hero: 'border-sage-300 bg-gradient-to-br from-sage-50 to-sage-50 dl-shadow-flat',
    heroTitle: 'text-sage-800',
    heroChip: 'bg-sage-400',
    heroBar: 'bg-sage-200',
    accent: 'text-sage-600',
    dailyBtn: 'border-mist-200 bg-white dl-shadow-flat',
    dailyTitle: 'text-ink',
    dailyDesc: 'text-ink-soft',
    coinBtn: 'border-apricot-200 bg-white dl-shadow-flat',
    coinTitle: 'text-ink',
    coinDesc: 'text-ink-soft',
    mapBadge: 'bg-sage-100 text-sage-700',
    backBtn: 'border-sage-300 bg-sage-50 text-sage-700 hover:bg-sage-100',
    footer: '🧮 算得越准，金币越多，数学岛等你点亮！',
    tip: '每天玩 20 分钟，闯关赢金币，快乐学数学！',
  },
  sky: {
    hero: 'border-mist-300 bg-gradient-to-br from-mist-50 to-mist-50 dl-shadow-flat',
    heroTitle: 'text-mist-800',
    heroChip: 'bg-mist-400',
    heroBar: 'bg-mist-200',
    accent: 'text-mist-600',
    dailyBtn: 'border-mist-200 bg-white dl-shadow-flat',
    dailyTitle: 'text-ink',
    dailyDesc: 'text-ink-soft',
    coinBtn: 'border-apricot-200 bg-white dl-shadow-flat',
    coinTitle: 'text-ink',
    coinDesc: 'text-ink-soft',
    mapBadge: 'bg-mist-100 text-mist-700',
    backBtn: 'border-mist-300 bg-mist-50 text-mist-700 hover:bg-mist-100',
    footer: '🔤 大声读出来，把英语岛闯个遍吧！',
    tip: '每天玩 20 分钟，闯关赢金币，快乐学英语！',
  },
  rose: {
    hero: 'border-salmon-300 bg-gradient-to-br from-salmon-50 to-salmon-50 dl-shadow-flat',
    heroTitle: 'text-salmon-800',
    heroChip: 'bg-salmon-400',
    heroBar: 'bg-salmon-200',
    accent: 'text-salmon-600',
    dailyBtn: 'border-mist-200 bg-white dl-shadow-flat',
    dailyTitle: 'text-ink',
    dailyDesc: 'text-ink-soft',
    coinBtn: 'border-apricot-200 bg-white dl-shadow-flat',
    coinTitle: 'text-ink',
    coinDesc: 'text-ink-soft',
    mapBadge: 'bg-salmon-100 text-salmon-700',
    backBtn: 'border-salmon-300 bg-salmon-50 text-salmon-700 hover:bg-salmon-100',
    footer: '🐉 游长城、逛颐和园，把四年级语文岛点亮！',
    tip: '每天玩 20 分钟，闯关赢金币，快乐学语文！',
  },
  violet: {
    hero: 'border-lilac-300 bg-gradient-to-br from-lilac-50 to-lilac-50 dl-shadow-flat',
    heroTitle: 'text-lilac-800',
    heroChip: 'bg-lilac-400',
    heroBar: 'bg-lilac-200',
    accent: 'text-lilac-600',
    dailyBtn: 'border-mist-200 bg-white dl-shadow-flat',
    dailyTitle: 'text-ink',
    dailyDesc: 'text-ink-soft',
    coinBtn: 'border-apricot-200 bg-white dl-shadow-flat',
    coinTitle: 'text-ink',
    coinDesc: 'text-ink-soft',
    mapBadge: 'bg-lilac-100 text-lilac-700',
    backBtn: 'border-lilac-300 bg-lilac-50 text-lilac-700 hover:bg-lilac-100',
    footer: '🚀 抽屉原理、大数改写，把四上数学岛全部点亮！',
    tip: '每天玩 20 分钟，闯关赢金币，快乐学数学！',
  },
  teal: {
    hero: 'border-seafoam-300 bg-gradient-to-br from-seafoam-50 to-seafoam-50 dl-shadow-flat',
    heroTitle: 'text-seafoam-800',
    heroChip: 'bg-seafoam-400',
    heroBar: 'bg-seafoam-200',
    accent: 'text-seafoam-600',
    dailyBtn: 'border-mist-200 bg-white dl-shadow-flat',
    dailyTitle: 'text-ink',
    dailyDesc: 'text-ink-soft',
    coinBtn: 'border-apricot-200 bg-white dl-shadow-flat',
    coinTitle: 'text-ink',
    coinDesc: 'text-ink-soft',
    mapBadge: 'bg-seafoam-100 text-seafoam-700',
    backBtn: 'border-seafoam-300 bg-seafoam-50 text-seafoam-700 hover:bg-seafoam-100',
    footer: '⛵ My school、Weather……把四上英语岛闯个遍吧！',
    tip: '每天玩 20 分钟，闯关赢金币，快乐学英语！',
  },
  amber: {
    hero: 'border-apricot-300 bg-gradient-to-br from-apricot-50 to-apricot-50 dl-shadow-flat',
    heroTitle: 'text-apricot-800',
    heroChip: 'bg-apricot-400',
    heroBar: 'bg-apricot-200',
    accent: 'text-apricot-600',
    dailyBtn: 'border-mist-200 bg-white dl-shadow-flat',
    dailyTitle: 'text-ink',
    dailyDesc: 'text-ink-soft',
    coinBtn: 'border-apricot-200 bg-white dl-shadow-flat',
    coinTitle: 'text-ink',
    coinDesc: 'text-ink-soft',
    mapBadge: 'bg-apricot-100 text-apricot-700',
    backBtn: 'border-apricot-300 bg-apricot-50 text-apricot-700 hover:bg-apricot-100',
    footer: '🌱 大青树下、秋天的雨……把三上语文岛全部点亮吧！',
    tip: '每天玩 20 分钟，闯关赢金币，快乐学语文！',
  },
  lime: {
    hero: 'border-olive-300 bg-gradient-to-br from-olive-50 to-olive-50 dl-shadow-flat',
    heroTitle: 'text-olive-800',
    heroChip: 'bg-olive-400',
    heroBar: 'bg-olive-200',
    accent: 'text-olive-600',
    dailyBtn: 'border-mist-200 bg-white dl-shadow-flat',
    dailyTitle: 'text-ink',
    dailyDesc: 'text-ink-soft',
    coinBtn: 'border-apricot-200 bg-white dl-shadow-flat',
    coinTitle: 'text-ink',
    coinDesc: 'text-ink-soft',
    mapBadge: 'bg-olive-100 text-olive-700',
    backBtn: 'border-olive-300 bg-olive-50 text-olive-700 hover:bg-olive-100',
    footer: '🪁 一位数乘除、周长、七巧板，把三上数学岛全部点亮！',
    tip: '每天玩 20 分钟，闯关赢金币，快乐学数学！',
  },
  cyan: {
    hero: 'border-aqua-300 bg-gradient-to-br from-aqua-50 to-aqua-50 dl-shadow-flat',
    heroTitle: 'text-aqua-800',
    heroChip: 'bg-aqua-400',
    heroBar: 'bg-aqua-200',
    accent: 'text-aqua-600',
    dailyBtn: 'border-mist-200 bg-white dl-shadow-flat',
    dailyTitle: 'text-ink',
    dailyDesc: 'text-ink-soft',
    coinBtn: 'border-apricot-200 bg-white dl-shadow-flat',
    coinTitle: 'text-ink',
    coinDesc: 'text-ink-soft',
    mapBadge: 'bg-aqua-100 text-aqua-700',
    backBtn: 'border-aqua-300 bg-aqua-50 text-aqua-700 hover:bg-aqua-100',
    footer: '🌈 A B C、Our garden、Special days……把三上英语岛闯个遍吧！',
    tip: '每天玩 20 分钟，闯关赢金币，快乐学英语！',
  },
  pink: {
    hero: 'border-blush-300 bg-gradient-to-br from-blush-50 to-blush-50 dl-shadow-flat',
    heroTitle: 'text-blush-800',
    heroChip: 'bg-blush-400',
    heroBar: 'bg-blush-200',
    accent: 'text-blush-600',
    dailyBtn: 'border-mist-200 bg-white dl-shadow-flat',
    dailyTitle: 'text-ink',
    dailyDesc: 'text-ink-soft',
    coinBtn: 'border-apricot-200 bg-white dl-shadow-flat',
    coinTitle: 'text-ink',
    coinDesc: 'text-ink-soft',
    mapBadge: 'bg-blush-100 text-blush-700',
    backBtn: 'border-blush-300 bg-blush-50 text-blush-700 hover:bg-blush-100',
    footer: '🌸 天地人、拼音乐园、雪地小画家，把一上语文岛全部点亮吧！',
    tip: '每天玩 20 分钟，闯关赢金币，快乐学语文！',
  },
  indigo: {
    hero: 'border-iris-300 bg-gradient-to-br from-iris-50 to-iris-50 dl-shadow-flat',
    heroTitle: 'text-iris-800',
    heroChip: 'bg-iris-400',
    heroBar: 'bg-iris-200',
    accent: 'text-iris-600',
    dailyBtn: 'border-mist-200 bg-white dl-shadow-flat',
    dailyTitle: 'text-ink',
    dailyDesc: 'text-ink-soft',
    coinBtn: 'border-apricot-200 bg-white dl-shadow-flat',
    coinTitle: 'text-ink',
    coinDesc: 'text-ink-soft',
    mapBadge: 'bg-iris-100 text-iris-700',
    backBtn: 'border-iris-300 bg-iris-50 text-iris-700 hover:bg-iris-100',
    footer: '🧸 认识图形、凑十法……把一上数学岛全部点亮吧！',
    tip: '每天玩 20 分钟，闯关赢金币，快乐学数学！',
  },
  fuchsia: {
    hero: 'border-orchid-300 bg-gradient-to-br from-orchid-50 to-orchid-50 dl-shadow-flat',
    heroTitle: 'text-orchid-800',
    heroChip: 'bg-orchid-400',
    heroBar: 'bg-orchid-200',
    accent: 'text-orchid-600',
    dailyBtn: 'border-mist-200 bg-white dl-shadow-flat',
    dailyTitle: 'text-ink',
    dailyDesc: 'text-ink-soft',
    coinBtn: 'border-apricot-200 bg-white dl-shadow-flat',
    coinTitle: 'text-ink',
    coinDesc: 'text-ink-soft',
    mapBadge: 'bg-orchid-100 text-orchid-700',
    backBtn: 'border-orchid-300 bg-orchid-50 text-orchid-700 hover:bg-orchid-100',
    footer: '🐤 打招呼、小书包、趣味数字，把一上英语岛全部点亮吧！',
    tip: '每天玩 20 分钟，闯关赢金币，快乐学英语！',
  },
  blue: {
    hero: 'border-denim-300 bg-gradient-to-br from-denim-50 to-denim-50 dl-shadow-flat',
    heroTitle: 'text-denim-800',
    heroChip: 'bg-denim-400',
    heroBar: 'bg-denim-200',
    accent: 'text-denim-600',
    dailyBtn: 'border-mist-200 bg-white dl-shadow-flat',
    dailyTitle: 'text-ink',
    dailyDesc: 'text-ink-soft',
    coinBtn: 'border-apricot-200 bg-white dl-shadow-flat',
    coinTitle: 'text-ink',
    coinDesc: 'text-ink-soft',
    mapBadge: 'bg-denim-100 text-denim-700',
    backBtn: 'border-denim-300 bg-denim-50 text-denim-700 hover:bg-denim-100',
    footer: '🦌 草原、长征、鲁迅先生……把六三制语文岛全部点亮吧！',
    tip: '每天玩 20 分钟，闯关赢金币，快乐学语文！',
  },
  green: {
    hero: 'border-moss-300 bg-gradient-to-br from-moss-50 to-moss-50 dl-shadow-flat',
    heroTitle: 'text-moss-800',
    heroChip: 'bg-moss-400',
    heroBar: 'bg-moss-200',
    accent: 'text-moss-600',
    dailyBtn: 'border-mist-200 bg-white dl-shadow-flat',
    dailyTitle: 'text-ink',
    dailyDesc: 'text-ink-soft',
    coinBtn: 'border-apricot-200 bg-white dl-shadow-flat',
    coinTitle: 'text-ink',
    coinDesc: 'text-ink-soft',
    mapBadge: 'bg-moss-100 text-moss-700',
    backBtn: 'border-moss-300 bg-moss-50 text-moss-700 hover:bg-moss-100',
    footer: '🌿 红色足迹、科学之光……把五四学制语文岛全部点亮吧！',
    tip: '每天玩 20 分钟，闯关赢金币，快乐学语文！',
  },
  red: {
    hero: 'border-coral-300 bg-gradient-to-br from-coral-50 to-coral-50 dl-shadow-flat',
    heroTitle: 'text-coral-800',
    heroChip: 'bg-coral-400',
    heroBar: 'bg-coral-200',
    accent: 'text-coral-600',
    dailyBtn: 'border-mist-200 bg-white dl-shadow-flat',
    dailyTitle: 'text-ink',
    dailyDesc: 'text-ink-soft',
    coinBtn: 'border-apricot-200 bg-white dl-shadow-flat',
    coinTitle: 'text-ink',
    coinDesc: 'text-ink-soft',
    mapBadge: 'bg-coral-100 text-coral-700',
    backBtn: 'border-coral-300 bg-coral-50 text-coral-700 hover:bg-coral-100',
    footer: '📏 数对定位、圆与百分数……把六三制数学岛全部点亮吧！',
    tip: '每天玩 20 分钟，闯关赢金币，快乐学数学！',
  },
} as const

// 知识点面板（Task 47）：桌面端在内容列内、移动端在主行下方整宽横条，同一份数据两处渲染由 CSS 断点切换，
// 窄屏下内容列只有约 190px，知识点塞在中间会被夹成细竖条几乎没法读，所以移动端必须整宽
function KnowledgePanel({ knowledge, badgeCls }: { knowledge: KnowledgeGroup[]; badgeCls: string }) {
  return (
    <div className="rounded-2xl border-2 border-white/80 bg-white/80 p-2.5">
      <p className="text-[11px] font-black text-gray-500">📌 本单元核心知识点</p>
      <div className="mt-1.5 space-y-1.5">
        {knowledge.map((g) => (
          <div key={g.label} className="flex items-start gap-1.5">
            <span className={`mt-0.5 shrink-0 rounded-md px-1.5 py-0.5 text-[10px] font-black leading-tight ${badgeCls}`}>
              {g.label}
            </span>
            <div className="min-w-0 flex-1">
              {g.items.map((item, idx) => (
                <p key={idx} className="text-[11px] leading-relaxed text-gray-600 sm:text-xs">
                  {item}
                </p>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

function UnitCard({
  subject,
  unit,
  index,
  knowledge,
  onStart,
}: {
  subject: SubjectId
  unit: UnitLite & Partial<Pick<Unit, 'lessons' | 'intro'>>
  index: number
  knowledge: KnowledgeGroup[]
  onStart: () => void
}) {
  const levels = useGame((s) => s.levels)
  const progress = levels[`${subject}:${unit.id}`]
  const unlocked = isUnitUnlocked(subject, index, levels)
  const style = UNIT_STYLES[unit.color] || UNIT_STYLES.orange
  const subjectData = getSubject(subject)
  const prevTitle = subjectData.units[index - 1]?.title
  // 已解锁单元的知识点分组（按科接口下发，未加载/无数据时为空不渲染）
  if (!unlocked) knowledge = []

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.35, delay: 0.03 * (index % 4) }}
      className={`flex flex-col gap-3 rounded-3xl border-2 p-4 sm:flex-row sm:items-center sm:gap-4 sm:p-5 ${unlocked ? style.card : 'border-gray-200 bg-gray-50'}`}
    >
      {/* 主行：移动端＝徽章+标题+按钮横排；sm+ 由 sm:contents 释放为三列，与原桌面布局完全一致 */}
      <div className="flex items-center gap-3 sm:contents">
      {/* 关卡徽章 */}
      <div className={`flex h-16 w-16 shrink-0 flex-col items-center justify-center rounded-2xl text-3xl sm:h-20 sm:w-20 ${unlocked ? 'bg-white shadow-sm' : 'bg-gray-100 grayscale'}`}>
        <span>{unlocked ? unit.emoji : '🔒'}</span>
        {progress?.stars ? (
          <span className="mt-0.5 text-[10px] leading-none tracking-tight">
            {'⭐'.repeat(progress.stars)}
            <span className="opacity-25">{'☆'.repeat(3 - progress.stars)}</span>
          </span>
        ) : null}
      </div>

      {/* 内容 */}
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className={`rounded-md px-1.5 py-0.5 text-[11px] font-black ${unlocked ? style.badge : 'bg-gray-200 text-gray-500'}`}>
            {unit.name}
          </span>
          <span className={`truncate text-base font-black sm:text-lg ${unlocked ? 'text-gray-800' : 'text-gray-400'}`}>
            {unlocked ? unit.title : '待解锁'}
          </span>
        </div>
        <p className={`mt-1 line-clamp-1 text-xs sm:text-sm ${unlocked ? 'text-gray-500' : 'text-gray-400'}`}>
          {unlocked ? (unit.lessons || []).join(' · ') : `先通过「${prevTitle}」才能解锁`}
        </p>
        {/* 单元主题简介（借鉴聪聪学堂知识讲解形式，与小程序同构） */}
        {unlocked && unit.intro && (
          <p className="mt-0.5 line-clamp-1 text-[11px] text-mist-600/80 sm:text-xs">{unit.intro}</p>
        )}
        {/* 本单元核心知识点（已解锁且有数据时展示：英语=重点词汇/语法句型/语音/故事，语文=字词语句，数学=计算方法/几何公式）；桌面端位置与 Task 46 一致 */}
        {unlocked && knowledge.length > 0 && (
          <div className="mt-2 hidden sm:block">
            <KnowledgePanel knowledge={knowledge} badgeCls={style.badge} />
          </div>
        )}
        {progress?.completed && (
          <p className="mt-1 text-xs font-bold text-sage-600">
            ✅ 已通关 · 已挑战 {progress.plays} 次{progress.stars < 3 ? ' · 再拿 3 星试试！' : ' · 满星神童！'}
          </p>
        )}
      </div>

      <Button
        disabled={!unlocked}
        onClick={() => {
          sfx.click()
          onStart()
        }}
        className={`shrink-0 rounded-2xl px-4 py-2.5 font-black text-white sm:px-6 ${unlocked ? style.btn : 'bg-gray-300 text-gray-500 shadow-none'}`}
      >
        {progress?.completed ? '再战' : '挑战'}
      </Button>
      </div>
      {/* 移动端：知识点整宽横条（在主行下方，不再被徽章和按钮夹在中间） */}
      {unlocked && knowledge.length > 0 && (
        <div className="sm:hidden">
          <KnowledgePanel knowledge={knowledge} badgeCls={style.badge} />
        </div>
      )}
    </motion.div>
  )
}

export default function MapView({ subject, onStartLevel, onStartDaily, onBackHome }: MapViewProps) {
  const todaySeconds = useGame((s) => s.todaySeconds)
  const dailyDone = useGame((s) => s.dailyDone)
  const todayReviewCorrect = useGame((s) => s.todayReviewCorrect)
  const wrongBook = useGame((s) => s.wrongBook)
  const levels = useGame((s) => s.levels)
  const coins = useGame((s) => s.coins)

  const subjectData = getSubject(subject)
  const t = SUBJECT_THEME[subjectData.theme]

  // 完整单元信息（lessons/intro）随题库分片加载，知识点走按科接口；
  // 先用元数据轻量单元渲染，加载完成后填充（失败不阻塞闯关）
  const [fullUnits, setFullUnits] = useState<Record<string, Unit>>({})
  const [knowledgeByUnit, setKnowledgeByUnit] = useState<Record<string, KnowledgeGroup[]>>({})
  useEffect(() => {
    let alive = true
    loadSubjectBank(subject)
      .then((bank) => {
        if (alive) setFullUnits(Object.fromEntries(bank.units.map((u) => [u.id, u])))
      })
      .catch(() => {})
    fetch(`/api/web/knowledge?subject=${encodeURIComponent(subject)}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (alive && d && d.units) setKnowledgeByUnit(d.units)
      })
      .catch(() => {})
    return () => {
      alive = false
    }
  }, [subject])

  const minutes = Math.floor(todaySeconds / 60)
  const unlockedUnitIds = subjectData.units.filter((u) => levels[`${subject}:${u.id}`]?.completed).map((u) => u.id)
  const dailyUnlocked = unlockedUnitIds.length > 0
  const wrongCount = Object.keys(wrongBook).length

  const tasks = [
    { key: 'level', emoji: '🗺️', name: '完成 1 次闯关', reward: TASK_REWARDS.level, done: dailyDone.level, progress: dailyDone.level ? 1 : 0, total: 1, unit: '关' },
    { key: 'minutes', emoji: '⏰', name: '累计学习 20 分钟', reward: TASK_REWARDS.minutes, done: dailyDone.minutes, progress: Math.min(todaySeconds, DAILY_GOAL_SECONDS), total: DAILY_GOAL_SECONDS, unit: '秒' },
    { key: 'review', emoji: '🎯', name: '复习答对 5 道错题', reward: TASK_REWARDS.review, done: dailyDone.review, progress: Math.min(todayReviewCorrect, 5), total: 5, unit: '题' },
  ]

  return (
    <div className="mx-auto w-full max-w-5xl px-3 pb-24 pt-3 sm:px-5 sm:pt-5 lg:px-6">
      {/* 返回科目选择 */}
      <Button
        variant="outline"
        size="sm"
        onClick={() => {
          sfx.click()
          onBackHome()
        }}
        className={`mb-3 rounded-xl border-2 font-black ${t.backBtn}`}
      >
        ← 换科目
      </Button>

      {/* 每日学习进度 */}
      <motion.section
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className={`rounded-3xl border-2 p-4 sm:p-5 ${t.hero}`}
      >
        <div className="mb-2 flex items-center justify-between">
          <h2 className={`text-base font-black sm:text-lg ${t.heroTitle}`}>
            {subjectData.emoji} {subjectData.name}·今日学习任务（20 分钟）
          </h2>
          <span className={`rounded-full px-2.5 py-1 text-xs font-black text-white ${t.heroChip}`}>
            {minutes}/{DAILY_GOAL_SECONDS / 60} 分钟
          </span>
        </div>
        <Progress value={(todaySeconds / DAILY_GOAL_SECONDS) * 100} className={`h-3.5 ${t.heroBar}`} />
        <p className={`mt-2 text-xs font-bold ${t.accent}`}>
          {dailyDone.minutes ? '🎉 太厉害了！今日 20 分钟任务已完成！' : SUBJECT_TIPS[subject] ?? t.tip}
        </p>

        {/* 每日任务列表 */}
        <div className="mt-3 grid gap-2 sm:grid-cols-3">
          {tasks.map((task) => (
            <div key={task.key} className={`rounded-2xl border-2 p-2.5 ${task.done ? 'border-sage-300 bg-sage-50' : 'border-white/80 bg-white/80'}`}>
              <div className="flex items-center justify-between">
                <span className="text-sm font-black text-gray-700">{task.emoji} {task.name}</span>
                {task.done && <span className="text-sage-500">✅</span>}
              </div>
              <div className="mt-1.5 flex items-center gap-2">
                <Progress value={(task.progress / task.total) * 100} className="h-2 flex-1" />
                <span className="shrink-0 text-[11px] font-black text-apricot-600">+{task.reward}🪙</span>
              </div>
            </div>
          ))}
        </div>
      </motion.section>

      {/* 每日挑战 + 金币入口 */}
      <div className="mt-4 grid grid-cols-2 gap-3">
        <motion.button
          whileTap={{ scale: 0.97 }}
          onClick={() => {
            sfx.click()
            onStartDaily()
          }}
          disabled={!dailyUnlocked}
          className={`flex flex-col items-start gap-1 rounded-3xl border-2 p-4 text-left ${t.dailyBtn} ${!dailyUnlocked ? 'opacity-60' : ''}`}
        >
          <span className="text-3xl">🎲</span>
          <span className={`text-base font-black ${t.dailyTitle}`}>每日挑战</span>
          <span className={`text-xs font-bold ${t.dailyDesc}`}>
            {dailyUnlocked ? '随机 10 题大混战，看你能拿多少金币！' : '通过第一关后解锁'}
          </span>
        </motion.button>
        <motion.button
          whileTap={{ scale: 0.97 }}
          onClick={() => {
            sfx.click()
            const el = document.getElementById('unit-list')
            el?.scrollIntoView({ behavior: 'smooth' })
          }}
          className={`flex flex-col items-start gap-1 rounded-3xl border-2 p-4 text-left ${t.coinBtn}`}
        >
          <span className="text-3xl">💰</span>
          <span className={`text-base font-black ${t.coinTitle}`}>我的金币</span>
          <span className={`text-xs font-bold ${t.coinDesc}`}>
            已攒 {coins} 枚金币 · 错题本 {wrongCount} 道待消灭
          </span>
        </motion.button>
      </div>

      {/* 关卡地图 */}
      <h2 className="mb-3 mt-6 flex items-center gap-2 text-lg font-black text-gray-800">
        <span className="text-2xl">🏰</span> {subjectData.name}闯关地图
        <span className="text-xs font-bold text-gray-400">（过一关，解锁下一关哦）</span>
      </h2>
      <div id="unit-list" className="flex flex-col gap-3 sm:gap-4">
        {subjectData.units.map((unit, i) => (
          <div key={unit.id} className={i % 2 === 1 ? 'sm:translate-x-4' : ''}>
            <UnitCard
              subject={subject}
              unit={fullUnits[unit.id] || unit}
              index={i}
              knowledge={knowledgeByUnit[unit.id] || []}
              onStart={() => onStartLevel(unit.id)}
            />
          </div>
        ))}
      </div>

      <p className="mt-6 text-center text-xs font-bold text-gray-400">{SUBJECT_FOOTERS[subject] ?? t.footer}</p>
    </div>
  )
}
