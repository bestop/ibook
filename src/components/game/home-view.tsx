'use client'

/**
 * 学习首页（Task 40 参考图布局改版：顶部横幅 + 伙伴卡 + 今日成长任务 + 学习中心 + 科目岛）
 * 配色：参照原系统多邻国绿收敛为「简洁高级优雅」——奶油纸底 + 白卡细边柔影 +
 * 深绿主强调（与侧栏同源）+ 琥珀金点缀；彩边硬描边与满页漂浮装饰移除。
 * 功能保全：科目岛/筛选药丸/学习中心四工具/今日目标进度/分享全部保留。
 */
import { motion } from 'framer-motion'
import { Progress } from '@/components/ui/progress'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { SUBJECTS, subjectsFor } from '@/lib/questions'
import type { SubjectId } from '@/lib/questions'
import { useGame, subjectStats, totalStars, DAILY_GOAL_SECONDS, TASK_REWARDS, DEFAULT_REWARDS, ACHIEVEMENTS } from '@/lib/game'
import type { TextbookChoice } from '@/lib/game'
// Task 50-R3：hero 问候/日期文案（时段问候 + 中文日期行）
function heroGreeting(hour: number): string {
  if (hour < 6) return '夜深啦'
  if (hour < 9) return '早上好'
  if (hour < 12) return '上午好'
  if (hour < 14) return '中午好'
  if (hour < 18) return '下午好'
  return '晚上好'
}
function heroDateLine(d: Date): string {
  const week = ['日', '一', '二', '三', '四', '五', '六'][d.getDay()]
  return `${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日 · 星期${week}`
}
import { petLevelProgress, petStageIndexOf, PET_STAGES } from '@/lib/pet'
import { sfx } from '@/lib/sound'
import { toast } from '@/hooks/use-toast'
import { GRADE_LABELS, TERM_LABELS, SHORT_PUB_LABEL, availablePublisherOptions } from '@/components/game/textbook-picker'
import type { PubOptionKey } from '@/components/game/textbook-picker'
import IconChip, { type IconTone } from '@/components/game/icon-chip'
import PetAvatar from '@/components/game/pet-avatar'

interface HomeViewProps {
  onSelectSubject: (subjectId: SubjectId) => void
  onOpenAnalytics: () => void
  onOpenKmap: () => void
  onOpenWrongbook: () => void
  onOpenVariant: () => void
  onOpenPet: () => void
  onOpenAchievements: () => void
  onOpenGifts: () => void
  user: { avatar: string; nickname: string } | null
}

// 首页徽章预览行：取成就清单前 5 项（定义序为难度递增的早期成就，孩子看得见够得着）
const HOME_BADGES = ACHIEVEMENTS.slice(0, 5)

const THEME = {
  orange: {
    title: 'text-ink',
    btn: 'bg-honey-500 shadow-[0_5px_0_0_rgba(58,82,102,0.22)]',
    bar: 'bg-honey-100 [&>div]:bg-honey-500',
    ring: 'ring-honey-200',
  },
  emerald: {
    title: 'text-ink',
    btn: 'bg-sage-500 shadow-[0_5px_0_0_rgba(58,82,102,0.22)]',
    bar: 'bg-sage-100 [&>div]:bg-sage-500',
    ring: 'ring-sage-200',
  },
  sky: {
    title: 'text-ink',
    btn: 'bg-mist-500 shadow-[0_5px_0_0_rgba(58,82,102,0.22)]',
    bar: 'bg-mist-100 [&>div]:bg-mist-500',
    ring: 'ring-mist-200',
  },
  rose: {
    title: 'text-ink',
    btn: 'bg-salmon-500 shadow-[0_5px_0_0_rgba(58,82,102,0.22)]',
    bar: 'bg-salmon-100 [&>div]:bg-salmon-500',
    ring: 'ring-salmon-200',
  },
  violet: {
    title: 'text-ink',
    btn: 'bg-lilac-500 shadow-[0_5px_0_0_rgba(58,82,102,0.22)]',
    bar: 'bg-lilac-100 [&>div]:bg-lilac-500',
    ring: 'ring-lilac-200',
  },
  teal: {
    title: 'text-ink',
    btn: 'bg-seafoam-500 shadow-[0_5px_0_0_rgba(58,82,102,0.22)]',
    bar: 'bg-seafoam-100 [&>div]:bg-seafoam-500',
    ring: 'ring-seafoam-200',
  },
  amber: {
    title: 'text-ink',
    btn: 'bg-apricot-500 shadow-[0_5px_0_0_rgba(58,82,102,0.22)]',
    bar: 'bg-apricot-100 [&>div]:bg-apricot-500',
    ring: 'ring-apricot-200',
  },
  lime: {
    title: 'text-ink',
    btn: 'bg-olive-500 shadow-[0_5px_0_0_rgba(58,82,102,0.22)]',
    bar: 'bg-olive-100 [&>div]:bg-olive-500',
    ring: 'ring-olive-200',
  },
  cyan: {
    title: 'text-ink',
    btn: 'bg-aqua-500 shadow-[0_5px_0_0_rgba(58,82,102,0.22)]',
    bar: 'bg-aqua-100 [&>div]:bg-aqua-500',
    ring: 'ring-aqua-200',
  },
  pink: {
    title: 'text-ink',
    btn: 'bg-blush-500 shadow-[0_5px_0_0_rgba(58,82,102,0.22)]',
    bar: 'bg-blush-100 [&>div]:bg-blush-500',
    ring: 'ring-blush-200',
  },
  indigo: {
    title: 'text-ink',
    btn: 'bg-iris-500 shadow-[0_5px_0_0_rgba(58,82,102,0.22)]',
    bar: 'bg-iris-100 [&>div]:bg-iris-500',
    ring: 'ring-iris-200',
  },
  fuchsia: {
    title: 'text-ink',
    btn: 'bg-orchid-500 shadow-[0_5px_0_0_rgba(58,82,102,0.22)]',
    bar: 'bg-orchid-100 [&>div]:bg-orchid-500',
    ring: 'ring-orchid-200',
  },
  blue: {
    title: 'text-ink',
    btn: 'bg-denim-500 shadow-[0_5px_0_0_rgba(58,82,102,0.22)]',
    bar: 'bg-denim-100 [&>div]:bg-denim-500',
    ring: 'ring-denim-200',
  },
  green: {
    title: 'text-ink',
    btn: 'bg-moss-500 shadow-[0_5px_0_0_rgba(58,82,102,0.22)]',
    bar: 'bg-moss-100 [&>div]:bg-moss-500',
    ring: 'ring-moss-200',
  },
  red: {
    title: 'text-ink',
    btn: 'bg-coral-500 shadow-[0_5px_0_0_rgba(58,82,102,0.22)]',
    bar: 'bg-coral-100 [&>div]:bg-coral-500',
    ring: 'ring-coral-200',
  },
} as const

// 主题色 → 图标芯片色调（统一图标体系：彩色扁平 + 轻微拟物光泽）
const CHIP_TONE: Record<keyof typeof THEME, IconTone> = {
  orange: 'orange', emerald: 'green', sky: 'sky', rose: 'pink', violet: 'violet',
  teal: 'teal', amber: 'amber', lime: 'green', cyan: 'sky', pink: 'pink',
  indigo: 'sky', fuchsia: 'violet', blue: 'sky', green: 'green', red: 'red',
}
// 小朋友看得懂的科目口号（未来新增科目时自动回退到 tagline）
const KID_LINES: Partial<Record<SubjectId, string>> = {
  chinese1: '天地人 · 拼音宝宝 · 雪地小画家！',
  math1: '数一数 · 凑十法 · 越算越聪明！',
  english1: '打招呼 · 小书包 · 趣味数字，宝宝也会说！',
  chinese2: '小蝌蚪 · 黄山奇石 · 狐假虎威！',
  math2: '乘法口诀 · 求商 · 角与直角，越背越灵！',
  english2: '我的早晨 · 四季水果 · 五感大发现！',
  chinese3: '大青树下 · 秋天的雨 · 古诗新唱！',
  math3: '一位数乘除 · 年月日 · 七巧板，越算越灵！',
  english3: '字母 ABC · 小花园 · 美食节，英语初体验！',
  chinese4: '看大潮 · 游长城 · 访古迹！',
  math4: '运算律 · 大数 · 抽屉原理，越算越聪明！',
  english4: '学校 · 动物 · 早餐 · 天气，开口就说！',
  chinese: '读课文 · 背古诗 · 闯名著关！',
  chinese6: '草原丁香 · 长征壮歌 · 走近鲁迅！',
  chinese54: '草原丁香 · 红色足迹 · 科学之光！',
  chinese1b: '春夏秋冬 · 荷叶圆圆 · 小壁虎借尾巴！',
  chinese2b: '村居咏柳 · 神州谣 · 羿射九日！',
  chinese3b: '燕子荷花 · 守株待兔 · 海底世界！',
  chinese4b: '田园诗歌 · 琥珀恐龙 · 中外童话！',
  chinese5b: '祖父的园子 · 草船借箭 · 刷子李！',
  chinese6b: '民风民俗 · 理想信念 · 难忘小学时光！',
  chinese54b: '民风民俗 · 科学精神 · 古诗词诵读！',
  math1rjb: '平面图形 · 退位减法 · 购物街开张！',
  math2rjb: '表内除法 · 万以内数 · 小小侦探！',
  math3rjb: '东南西北 · 面积 · 年月日，越算越灵！',
  math4rjb: '运算定律 · 小数朋友 · 三角形！',
  math5rjb: '因数倍数 · 分数王国 · 长方体！',
  math6rjb: '负数 · 圆柱圆锥 · 毕业大闯关！',
  math1b: '退位减法 · 认识100 · 身体上的尺子！',
  math2b: '千以内数 · 三位数加减 · 克与千克！',
  math3b: '两位数乘除 · 分数初识 · 周长！',
  math4b: '小数朋友 · 折线统计 · 垂直平行！',
  math5b: '正负数 · 方程应用 · 体积大冒险！',
  math54b: '有理数 · 一次方程 · 长方体再认识！',
  math6: '数对定位 · 圆与百分数 · 越算越厉害！',
  math54: '整除素数 · 比和比例 · 圆和扇形！',
  english6: '校园家庭 · 美食运动 · 动物旅行！',
  math: '算一算 · 比一比 · 越闯越聪明！',
  english: 'ABC 大冒险 · 边玩边开口说！',
  math1rj: '数学游戏 · 凑十法 · 越玩越聪明！',
  math2rj: '分类整理 · 表内乘除 · 量长量短！',
  math3rj: '混合运算 · 曹冲称象 · 分数初识！',
  math4rj: '万以上大数 · 乘法模型 · 找宝藏！',
  math5rj: '小数乘除 · 字母代数 · 图形面积！',
  english1rj: 'Hello! · 第一堂课 · 上学准备出发！',
  english2rj: '数字字母 · 帮忙做家务 · 快乐情绪！',
  english3rj: '交朋友 · 神奇动物 · 多彩世界！',
  english4rj: '在家帮忙 · 社区生活 · 天气四季！',
  english5rj: '不同的朋友 · 健康习惯 · 美食自然！',
  english6rj: '神奇地方 · 团圆佳节 · 探索太空！',
  english1rjb: '有礼貌 · 讲卫生 · 吃得好，宝贝真棒！',
  english2rjb: '穿外套 · 安全玩 · 我能行 · 设计公园！',
  english3rjb: '新朋友 · 表达自己 · 健康食物 · 数字生活！',
  english4rjb: '班级规则 · 家规 · 购物 · 农场一日游！',
  english5rjb: '我的一天 · 最爱季节 · 校园日历 · 文明标识！',
  english6rjb: '比较高矮 · 上周末 · 今昔对比 · 毕业冲刺！',
}

// 筛选药丸：白色胶囊 + emoji + 当前值 + ▾（共用一套外观）
function FilterPill({ emoji, label, children, title }: { emoji: string; label: string; children: React.ReactNode; title?: string }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          className="flex w-full items-center justify-center gap-1 rounded-full bg-white px-2 py-2.5 text-sm font-black text-[#3E4A5C] shadow-[0_2px_10px_rgba(58,82,102,0.08)] ring-1 ring-black/[0.04] transition-transform active:scale-95 sm:py-3"
          title={title}
        >
          <span className="truncate">
            {emoji} {label}
          </span>
          <span className="text-[10px] text-slate-400">▾</span>
        </button>
      </DropdownMenuTrigger>
      {children}
    </DropdownMenu>
  )
}

// 今日成长任务行（参考图：状态圈 + 任务名 + 子进度 + 右侧奖励金币）
function TaskRow({
  emoji,
  name,
  sub,
  reward,
  done,
}: {
  emoji: string
  name: string
  sub?: string
  reward: number
  done: boolean
}) {
  return (
    <li
      className={`flex items-center gap-3 rounded-2xl px-3 py-3 transition-colors ${
        done ? 'bg-sage-50/80' : 'bg-[#EEF3F9]'
      }`}
    >
      {done ? (
        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-sage-500 text-[11px] font-black text-white shadow-[0_2px_0_0_rgba(100,152,120,0.4)]">
          ✓
        </span>
      ) : (
        <span className="h-6 w-6 shrink-0 rounded-full border-2 border-[#E3EAF3] bg-white" />
      )}
      <span className="shrink-0 text-xl leading-none">{emoji}</span>
      <span className="min-w-0 flex-1">
        <span className={`block truncate text-sm font-black ${done ? 'text-sage-800' : 'text-[#3E4A5C]'}`}>{name}</span>
        {sub && <span className="mt-0.5 block text-[11px] font-bold text-gray-400">{sub}</span>}
      </span>
      <span className={`shrink-0 whitespace-nowrap text-sm font-black ${done ? 'text-sage-600' : 'text-apricot-600'}`}>
        +{reward} 金币
      </span>
    </li>
  )
}

// 横幅右上圆形小钮（Task 50-R3 已移除使用：奖杯/链接钮去掉，hero 只留成长信息；保留定义供未来需要时恢复）
// eslint-disable-next-line @typescript-eslint/no-unused-vars
function BannerRound({ emoji, label, onClick }: { emoji: string; label: string; onClick: () => void }) {
  return (
    <motion.button
      whileTap={{ scale: 0.88 }}
      onClick={() => {
        sfx.click()
        onClick()
      }}
      aria-label={label}
      title={label}
      className="flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-lg shadow-[0_3px_10px_rgba(125,85,39,0.16)] ring-1 ring-white/70 transition-colors hover:bg-white"
    >
      {emoji}
    </motion.button>
  )
}

export default function HomeView({ onSelectSubject, onOpenAnalytics, onOpenKmap, onOpenWrongbook, onOpenVariant, onOpenPet, onOpenAchievements, onOpenGifts, user }: HomeViewProps) {
  const levels = useGame((s) => s.levels)
  const coins = useGame((s) => s.coins)
  const streak = useGame((s) => s.streak)
  const achievements = useGame((s) => s.achievements)
  const todaySeconds = useGame((s) => s.todaySeconds)
  const todayReviewCorrect = useGame((s) => s.todayReviewCorrect)
  const dailyDone = useGame((s) => s.dailyDone)
  const pet = useGame((s) => s.pet)
  const wrongBook = useGame((s) => s.wrongBook)
  const textbook = useGame((s) => s.textbook)
  const setTextbook = useGame((s) => s.setTextbook)

  const wrongCount = Object.keys(wrongBook).length
  const minutes = Math.floor(todaySeconds / 60)
  const pct = Math.min(100, (todaySeconds / DAILY_GOAL_SECONDS) * 100)
  const stars = totalStars(levels)
  // hero 日期：手账扉页的当日日期行（渲染时取一次，不随分针跳）
  const today = new Date()

  // 按筛选药丸（年级/册别/版本）筛选当前要展示的科目岛
  const visibleSubjects = subjectsFor(textbook)
  const hasContent = visibleSubjects.length > 0

  // 伙伴数据（未领养时 pet 为 null）
  const petProg = pet ? petLevelProgress(pet.exp) : null
  const petStage = pet ? PET_STAGES[petStageIndexOf(petProg!.level)] : null
  const taskDoneCount = [dailyDone.level, dailyDone.minutes, dailyDone.review, dailyDone.variant].filter(Boolean).length

  const gradeText = GRADE_LABELS[textbook.gradeNum] ?? `${textbook.gradeNum}年级`
  const pubOptions = availablePublisherOptions(textbook.gradeNum, textbook.term)
  const currentPub = pubOptions.find((p) => p.key === textbook.publisher)
  const pubText = currentPub ? SHORT_PUB_LABEL[currentPub.key] : '全部版本'

  const pick = (patch: Partial<TextbookChoice>) => {
    sfx.click()
    let next = { ...textbook, ...patch }
    // 版本选项随年级/册别变化：切换后若当前版本不可用，自动回退到全部
    if (
      (patch.gradeNum !== undefined && patch.gradeNum !== textbook.gradeNum) ||
      (patch.term !== undefined && patch.term !== textbook.term)
    ) {
      const validKeys = availablePublisherOptions(next.gradeNum, next.term).map((p) => p.key)
      if (!validKeys.includes(next.publisher as PubOptionKey)) next = { ...next, publisher: 'all' }
    }
    setTextbook(next)
  }

  // 点分享钮：优先调起系统分享，不支持时复制链接并轻提示（与小程序「点小岛分享」同语义）
  // Task 50-R3：hero 已去链接钮，保留函数供未来需要（eslint 豁免）
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const shareIsland = () => {
    const url = typeof window !== 'undefined' ? window.location.origin : ''
    if (typeof navigator !== 'undefined' && navigator.share) {
      navigator
        .share({ title: '童学冒险岛', text: '一至六年级语数英闯关，越玩越聪明！', url })
        .catch(() => {})
    } else if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard
        .writeText(url)
        .then(() => toast({ title: '🔗 链接已复制，快分享给小伙伴吧！' }))
        .catch(() => toast({ title: '🔗 快把网址分享给小伙伴吧！' }))
    } else {
      toast({ title: '🔗 快把网址分享给小伙伴吧！' })
    }
  }

  return (
    <div className="relative mx-auto w-full max-w-5xl px-3 pb-24 pt-4 sm:px-5 sm:pt-6 lg:px-6">
      <div className="relative z-10">
        {/* 顶部横幅（参考图同构）：米黄手账扉页 + 时段问候/日期 + 成长简报 + 宠物气泡 */}
        <motion.section
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="home-banner relative overflow-hidden rounded-[1.75rem] border border-apricot-900/[0.08] p-5 shadow-[0_14px_34px_rgba(125,85,39,0.12)] sm:p-6"
        >
          {/* 装饰：云朵与小帆船（手账角落小贴纸，低调不抢信息） */}
          <span aria-hidden className="pointer-events-none absolute right-2 top-2 select-none text-2xl opacity-70">☁️</span>
          <span aria-hidden className="pointer-events-none absolute bottom-3 left-[42%] select-none text-xl opacity-50">⛵</span>

          <div className="flex items-start gap-3">
            <div className="min-w-0 flex-1">
              {/* 日期行：手账扉页的日期钢笔字 */}
              <p className="text-[11px] font-black tracking-[0.12em] text-apricot-800/60">
                {heroDateLine(today)}
              </p>
              <div className="mt-1 flex items-center gap-2.5">
                <IconChip tone="sky" size="lg" round className="hidden sm:inline-flex">🏝️</IconChip>
                <div className="min-w-0">
                  <h1 className="truncate text-xl font-black leading-snug tracking-tight text-[#65441F] sm:text-3xl">
                    {heroGreeting(today.getHours())}，{user?.nickname ?? '小岛民'}
                  </h1>
                  <p className="mt-0.5 truncate text-[11px] font-bold text-apricot-900/55 sm:mt-1 sm:text-sm">
                    {pet ? `每一次努力，都陪 ${pet.name} 一起成长` : '每一座小岛，都藏着新惊喜'}
                  </p>
                </div>
              </div>

              {/* 成长简报行：今日时长/星星/连续天数，信息从伙伴卡上提一层 */}
              <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1.5">
                <span className="flex items-center gap-1 rounded-full bg-white/75 px-2.5 py-1 text-[11px] font-black text-apricot-800 shadow-[0_1px_4px_rgba(125,85,39,0.08)]">
                  ⏱ 今日 {minutes} 分钟
                </span>
                <span className="flex items-center gap-1 rounded-full bg-white/75 px-2.5 py-1 text-[11px] font-black text-apricot-800 shadow-[0_1px_4px_rgba(125,85,39,0.08)]">
                  ⭐ {stars} 颗星星
                </span>
                <span className="flex items-center gap-1 rounded-full bg-white/75 px-2.5 py-1 text-[11px] font-black text-apricot-800 shadow-[0_1px_4px_rgba(125,85,39,0.08)]">
                  🔥 连续 {streak} 天
                </span>
                <span className="flex items-center gap-1 rounded-full bg-white/75 px-2.5 py-1 text-[11px] font-black text-apricot-800 shadow-[0_1px_4px_rgba(125,85,39,0.08)]">
                  🪙 {coins} 金币
                </span>
              </div>
            </div>

            {/* 右侧伙伴形象 + 白色气泡（参考图同构；未领养时手账贴纸插画） */}
            <div className="relative mr-1 shrink-0 pt-6 sm:mr-2 sm:pt-8">
              {pet && petProg ? (
                <>
                  <motion.div
                    animate={{ y: [0, -6, 0] }}
                    transition={{ repeat: Infinity, duration: 3.2, ease: 'easeInOut' }}
                    className="drop-shadow-[0_10px_14px_rgba(125,85,39,0.22)]"
                  >
                    <PetAvatar kind={pet.kind} stage={petStageIndexOf(petProg.level)} size={92} />
                  </motion.div>
                  <motion.div
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.25 }}
                    className="absolute -left-32 top-3 hidden sm:block"
                  >
                    <div className="relative rounded-2xl bg-white px-3.5 py-2 text-xs font-black text-[#7D5527] shadow-[0_6px_18px_rgba(125,85,39,0.18)]">
                      {pet.name}陪你一起学习！
                      <span className="absolute -right-1.5 top-1/2 h-3 w-3 -translate-y-1/2 rotate-45 rounded-[2px] bg-white" />
                    </div>
                  </motion.div>
                </>
              ) : (
                <motion.div
                  animate={{ y: [0, -8, 0] }}
                  transition={{ repeat: Infinity, duration: 3.4, ease: 'easeInOut' }}
                  className="relative mr-1 shrink-0 pt-6 sm:mr-2 sm:pt-8"
                >
                  {/* 手账贴纸插画：书中小岛（与奶油杏黄横幅同色系） */}
                  <span aria-hidden className="dl-tape absolute -top-0.5 left-1/2 z-10 -translate-x-1/2" />
                  <img
                    src="/illus/hero-island.webp"
                    alt=""
                    width={118}
                    height={118}
                    draggable={false}
                    className="block h-[118px] w-[118px] rounded-[2rem] bg-white/85 p-1.5 shadow-[0_12px_24px_rgba(125,85,39,0.2)] ring-1 ring-white/80 sm:h-[136px] sm:w-[136px]"
                  />
                </motion.div>
              )}
            </div>
          </div>
        </motion.section>

        {/* 我的伙伴卡（参考图宠物信息卡同构；未领养时引导领养） */}
        <motion.section
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
          className="home-card mt-4 rounded-[1.75rem] p-4 sm:p-5"
        >
          {pet && petProg ? (
            <button onClick={() => { sfx.click(); onOpenPet() }} className="flex w-full items-center gap-4 text-left" title="去宠物乐园">
              <span className="flex h-[92px] w-[92px] shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-sage-50 to-sage-100 ring-1 ring-sage-900/[0.06]">
                <PetAvatar kind={pet.kind} stage={petStageIndexOf(petProg.level)} size={78} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="flex flex-wrap items-center gap-2">
                  <span className="text-xl font-black text-[#3E4A5C]">{pet.name}</span>
                  <span className="rounded-full bg-sage-100 px-2.5 py-0.5 text-xs font-black text-sage-700">Lv.{petProg.level}</span>
                  <span className="text-[11px] font-bold text-gray-400">{petStage?.name} · {petStage?.title}</span>
                </span>
                <span className="mt-2 block text-xs font-bold text-gray-400">
                  成长值 {petProg.cur} / {petProg.need}
                </span>
                <Progress value={petProg.pct * 100} className="mt-1 h-3.5 rounded-full bg-[#E9EFF6] [&>div]:bg-gradient-to-r [&>div]:from-apricot-400 [&>div]:to-apricot-500" />
                <span className="mt-2.5 flex items-center gap-4">
                  <span className="flex items-baseline gap-1">
                    <span className="text-[11px] font-bold text-gray-400">我的金币</span>
                    <span className="text-2xl font-black text-apricot-500">🪙 {coins}</span>
                  </span>
                  <span className="hidden h-6 w-px bg-[#E9EFF6] sm:block" />
                  <span className="hidden items-center gap-3 text-xs font-black text-gray-500 sm:flex">
                    <span title="星星总数">⭐ {stars}</span>
                    <span title="连续签到">🔥 {streak} 天</span>
                  </span>
                </span>
              </span>
              <span className="shrink-0 self-center text-lg font-black text-gray-300">›</span>
            </button>
          ) : (
            <div className="flex items-center gap-4">
              <span className="flex h-[92px] w-[92px] shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-sage-50 to-sage-100 text-5xl ring-1 ring-sage-900/[0.06]">🐾</span>
              <div className="min-w-0 flex-1">
                <p className="text-lg font-black text-[#3E4A5C]">还没有学习伙伴</p>
                <p className="mt-0.5 text-xs font-bold text-gray-400">领养一只小猫或小狗，让它陪你一起闯关成长～</p>
                <button
                  onClick={() => { sfx.click(); onOpenPet() }}
                  className="mt-2.5 inline-flex items-center gap-1.5 rounded-2xl bg-mist-500 px-4 py-2 text-sm font-black text-white shadow-[0_4px_0_0_rgba(58,82,102,0.5)] transition-transform active:translate-y-[3px] active:shadow-none"
                >
                  🐶 去领养
                </button>
              </div>
            </div>
          )}
        </motion.section>

        {/* 今日成长任务卡（参考图任务清单同构 + 原今日 20 分钟进度融合） */}
        <motion.section
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.08 }}
          className="home-card relative mt-4 rounded-[1.75rem] p-4 sm:p-5"
        >
          {/* 手账纸胶带：卡片顶端斜贴一条，呼应内页质感 */}
          <span aria-hidden className="dl-tape absolute -top-2 left-7" />
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-base font-black text-[#3E4A5C]">
              <IconChip tone="sky" size="md">⛵</IconChip> 今日成长任务
            </h2>
            <span className={`rounded-full px-2.5 py-1 text-xs font-black text-white ${taskDoneCount === 4 ? 'bg-sage-500' : 'bg-apricot-400'}`}>
              {taskDoneCount}/4
            </span>
          </div>

          {/* 学习时长主进度（小帆船）——mx-5 内缩让帆船行程不溢出卡片，leading-none 防行高下探压字 */}
          <div className="relative mx-5 mt-3">
            <Progress value={pct} className="h-4 rounded-full bg-[#E9EFF6] [&>div]:bg-mist-500" />
            <span
              className="absolute -top-1 text-2xl leading-none transition-all duration-700"
              style={{ left: `calc(${pct}% - 14px)` }}
            >
              ⛵
            </span>
          </div>
          <p className="mt-1.5 text-xs font-bold text-gray-400">
            {todaySeconds === 0
              ? '挑一座岛开启冒险吧，小帆船会跟着你前进哦～'
              : dailyDone.minutes
                ? '🎉 今日学习目标达成！明天继续来冒险～'
                : `已学 ${minutes}/${DAILY_GOAL_SECONDS / 60} 分钟，再学 ${DAILY_GOAL_SECONDS / 60 - minutes} 分钟小帆船就到终点啦！`}
          </p>

          <ul className="mt-3 space-y-2">
            <TaskRow emoji="🏰" name="通关 1 关" sub="任意科目岛闯过一关" reward={TASK_REWARDS.level} done={dailyDone.level} />
            <TaskRow
              emoji="⏰"
              name="累计学习 20 分钟"
              sub={`今天已学 ${minutes} 分钟`}
              reward={TASK_REWARDS.minutes}
              done={dailyDone.minutes}
            />
            <TaskRow
              emoji="🎯"
              name="复习答对 5 道题"
              sub={`错题本复习已答对 ${todayReviewCorrect}/5 题`}
              reward={TASK_REWARDS.review}
              done={dailyDone.review}
            />
            <TaskRow emoji="🔬" name="完成一次举一反三" sub="一道错题变式练三题" reward={TASK_REWARDS.variant} done={dailyDone.variant} />
          </ul>

          {taskDoneCount === 4 && (
            <div className="mt-3 rounded-2xl bg-sage-50 px-3 py-2 text-center text-xs font-black text-sage-700">
              🎉 今日任务全部达成，太棒了！
            </div>
          )}
        </motion.section>

        {/* 积分商城（参考图同构：礼物屋精选三瓦片 + 金币余额 + 去礼物屋入口） */}
        <motion.section
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.11 }}
          className="home-card mt-4 rounded-[1.75rem] p-4 sm:p-5"
        >
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <IconChip tone="amber" size="md">🎁</IconChip>
            <h2 className="text-base font-black text-[#3E4A5C]">积分商城</h2>
            <span className="hidden text-[11px] font-bold text-gray-400 sm:block">攒金币，换心愿礼物</span>
            <span className="ml-auto flex items-center gap-2">
              <span className="rounded-full bg-apricot-50 px-2.5 py-1 text-xs font-black text-apricot-600 ring-1 ring-apricot-100" title="金币可在礼物屋兑换奖励">🪙 {coins}</span>
              <button
                onClick={() => { sfx.click(); onOpenGifts() }}
                className="rounded-full bg-[#996830] px-3.5 py-1.5 text-xs font-black text-white shadow-[0_3px_0_0_rgba(125,85,39,0.5)] transition-transform active:translate-y-[2px] active:shadow-none"
              >
                去礼物屋 ›
              </button>
            </span>
          </div>
          <div className="grid grid-cols-3 gap-2.5">
            {DEFAULT_REWARDS.slice(0, 3).map((r) => (
              <motion.button
                key={r.id}
                whileTap={{ scale: 0.95 }}
                onClick={() => { sfx.click(); onOpenGifts() }}
                title={r.desc}
                className="rounded-2xl bg-[#EEF3F9] px-2 py-3.5 text-center transition-colors hover:bg-[#F7F1E3]"
              >
                <span className="block text-3xl leading-none">{r.emoji}</span>
                <span className="mt-1.5 block truncate text-xs font-black text-[#3E4A5C]">{r.name}</span>
                <span className="mt-0.5 block text-[11px] font-black text-apricot-600">{r.cost} 金币</span>
              </motion.button>
            ))}
          </div>
        </motion.section>

        {/* 我的学习徽章（参考图同构：成就预览行 + 成就墙入口） */}
        <motion.section
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.13 }}
          className="home-card mt-4 rounded-[1.75rem] p-4 sm:p-5"
        >
          <div className="mb-3 flex items-center gap-2">
            <IconChip tone="amber" size="md">🏅</IconChip>
            <h2 className="text-base font-black text-[#3E4A5C]">我的学习徽章</h2>
            <button
              onClick={() => { sfx.click(); onOpenAchievements() }}
              className="ml-auto rounded-full bg-[#996830] px-3.5 py-1.5 text-xs font-black text-white shadow-[0_3px_0_0_rgba(125,85,39,0.5)] transition-transform active:translate-y-[2px] active:shadow-none"
            >
              成就墙 ›
            </button>
          </div>
          <div className="grid grid-cols-5 gap-2">
            {HOME_BADGES.map((a) => {
              const got = achievements.includes(a.id)
              return (
                <div key={a.id} className="flex flex-col items-center gap-1.5" title={`${a.name} · ${a.desc}`}>
                  <span
                    className={`flex h-14 w-14 items-center justify-center rounded-full text-2xl ring-2 transition-all ${
                      got
                        ? 'bg-gradient-to-br from-apricot-300 to-apricot-500 ring-apricot-200/80 shadow-[0_4px_10px_rgba(188,128,58,0.28)]'
                        : 'bg-[#EEF3F9] text-gray-400 opacity-70 ring-[#E3EAF3] grayscale'
                    }`}
                  >
                    {a.emoji}
                  </span>
                  <span className={`truncate text-center text-[11px] font-black ${got ? 'text-[#3E4A5C]' : 'text-gray-400'}`}>{a.name}</span>
                </div>
              )
            })}
          </div>
        </motion.section>

        {/* 学习中心（与小程序首页 hub 同构）：学情分析 / 知识地图 / 智能复习 / 举一反三 */}
        <motion.section
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="home-card relative mt-4 rounded-[1.75rem] p-4 sm:p-5"
        >
          <span aria-hidden className="dl-tape absolute -top-2 right-8" />
          <div className="mb-3 flex items-center gap-2">
            <IconChip tone="violet" size="md">📚</IconChip>
            <h2 className="text-base font-black text-[#3E4A5C]">学习中心</h2>
            <span className="text-[11px] font-bold text-gray-400">四个小帮手，学习更清楚</span>
          </div>
          <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
            {(
              [
                { emoji: '📊', name: '学情分析', desc: '正确率与趋势', onClick: onOpenAnalytics, tone: 'bg-mist-50 text-mist-700' },
                { emoji: '🗺️', name: '知识地图', desc: '找到薄弱点', onClick: onOpenKmap, tone: 'bg-sage-50 text-sage-700' },
                { emoji: '🧠', name: '智能复习', desc: '间隔复习计划', onClick: onOpenWrongbook, tone: 'bg-coral-50 text-coral-700' },
                { emoji: '🔬', name: '举一反三', desc: '一道错题练三题', onClick: onOpenVariant, tone: 'bg-lilac-50 text-lilac-700' },
              ] as const
            ).map((it) => (
              <motion.button
                key={it.name}
                whileTap={{ scale: 0.96 }}
                onClick={() => {
                  sfx.click()
                  it.onClick()
                }}
                className={`flex items-center gap-2.5 rounded-2xl p-3 text-left transition-colors hover:brightness-[0.98] ${it.tone}`}
              >
                <span className="text-2xl leading-none">{it.emoji}</span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-black text-[#3E4A5C]">{it.name}</span>
                  <span className="block text-[11px] font-bold text-gray-400">{it.desc}</span>
                </span>
                <span className="text-lg font-black text-gray-300">›</span>
              </motion.button>
            ))}
          </div>
        </motion.section>

        {/* 筛选药丸：年级 / 上下册 / 版本 */}
        <div className="mt-4 grid grid-cols-3 gap-2.5">
          <FilterPill emoji="🎓" label={gradeText} title="切换年级">
            <DropdownMenuContent align="start" className="max-h-72 w-32 overflow-y-auto rounded-2xl">
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <DropdownMenuItem key={n} onClick={() => pick({ gradeNum: n })}>
                  {GRADE_LABELS[n]}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </FilterPill>
          <FilterPill emoji="📖" label={TERM_LABELS[textbook.term]} title="切换上 / 下册">
            <DropdownMenuContent align="center" className="w-28 rounded-2xl">
              {(['a', 'b'] as const).map((term) => (
                <DropdownMenuItem key={term} onClick={() => pick({ term })}>
                  {TERM_LABELS[term]}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </FilterPill>
          <FilterPill emoji="📚" label={pubText} title="切换出版社 / 版本">
            <DropdownMenuContent align="end" className="max-h-72 w-64 overflow-y-auto rounded-2xl">
              {pubOptions.map((p) => (
                <DropdownMenuItem key={p.key} onClick={() => pick({ publisher: p.key })}>
                  {p.label}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </FilterPill>
        </div>

        {/* 科目岛列表（简洁高级收敛：白卡细边柔影，主题色留在图标/进度条/按钮） */}
        {!hasContent ? (
          <div className="home-card mt-5 rounded-[1.75rem] p-8 text-center">
            <div className="flex justify-center">
              <IconChip tone="amber" size="lg" className="h-20 w-20 text-5xl">🚧</IconChip>
            </div>
            <p className="mt-2 text-base font-black text-apricot-600">这片海域还没开岛哦！</p>
            <p className="mt-1 text-xs font-bold text-gray-400">
              {GRADE_LABELS[textbook.gradeNum] ?? textbook.gradeNum + '年级'}
              {TERM_LABELS[textbook.term]}的教材正在赶来，先回上册继续冒险吧～
            </p>
            <button
              onClick={() => {
                sfx.click()
                pick({ term: 'a' })
              }}
              className="mt-4 rounded-2xl bg-apricot-500 px-5 py-2.5 text-sm font-black text-white shadow-[0_4px_0_0_rgba(188,128,58,0.5)] active:translate-y-[3px] active:shadow-none"
            >
              ⛵ 回到上册
            </button>
          </div>
        ) : (
          <div className="mt-5 flex flex-col gap-4">
            {visibleSubjects.map((subject, i) => {
              const t = THEME[subject.theme]
              const stats = subjectStats(levels, subject.id)
              return (
                <motion.button
                  key={subject.id}
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.08 * i, type: 'spring', stiffness: 220, damping: 20 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => {
                    sfx.click()
                    onSelectSubject(subject.id)
                  }}
                  className="home-card w-full rounded-[1.75rem] p-5 text-left"
                >
                  <div className="flex items-center gap-4">
                    <motion.span
                      animate={{ rotate: [0, -6, 6, 0] }}
                      transition={{ repeat: Infinity, duration: 4.5, delay: i * 0.8, ease: 'easeInOut' }}
                      className="shrink-0"
                    >
                      <IconChip tone={CHIP_TONE[subject.theme]} size="lg" className="h-[72px] w-[72px] text-4xl sm:h-20 sm:w-20 sm:text-5xl">
                        {subject.emoji}
                      </IconChip>
                    </motion.span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <p className="text-xl font-black text-[#3E4A5C] sm:text-2xl">{subject.name}岛</p>
                        {subject.badge && (
                          <span className="rounded-full bg-lilac-100 px-2 py-0.5 text-[10px] font-black text-lilac-500">
                            {subject.badge}
                          </span>
                        )}
                        <span className="rounded-full bg-[#F7F1E3] px-2 py-0.5 text-[10px] font-black text-gray-500">
                          {subject.grade}
                        </span>
                      </div>
                      <p className="mt-0.5 truncate text-xs font-bold text-gray-400 sm:text-sm">
                        {KID_LINES[subject.id] ?? subject.tagline}
                      </p>
                      <div className="mt-1.5 flex items-center gap-1.5 text-sm font-black">
                        <span className="text-apricot-500">⭐ {stats.stars}</span>
                        <span className="text-gray-300">·</span>
                        <span className="text-gray-400">✅ {stats.completed}/{stats.total} 关</span>
                      </div>
                    </div>
                  </div>
                  <Progress value={(stats.completed / stats.total) * 100} className={`mt-3 h-2.5 rounded-full ${t.bar}`} />
                  <span
                    className={`mt-3.5 flex items-center justify-center gap-1.5 rounded-2xl py-3 text-base font-black text-white transition-transform active:translate-y-[3px] active:shadow-none sm:text-lg ${t.btn}`}
                  >
                    {stats.completed > 0 ? '继续冒险' : '出发冒险'}
                    <span className="text-xl">🚀</span>
                  </span>
                </motion.button>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
