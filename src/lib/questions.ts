// 多科目题库注册中心（首屏轻量版）
//
// 拆分原则（2026-12-30 首屏瘦身）：
//   - 本文件只常驻科目元数据（subjects-meta.ts，gzip 约 21KB）：科目信息 +
//     单元 id/名称/标题/图标/颜色，首页/筛选/进度统计足够用；
//   - 题目与完整单元信息（lessons/intro）在 bank-<id>.ts 里，经 bank-loader.ts
//     按科动态 import，进入科目岛/答题/错题本时才下载该科分片（单科约 35-80KB 源码）；
//   - 单元知识点（bank-knowledge.ts，1.2MB）只在服务端，经 /api/web/knowledge 按科下发。
// 服务端（小程序题库接口/manifest）同样走 loadSubjectBank 按科加载，内容与版本哈希不变。
import { SUBJECT_META, type SubjectId } from './subjects-meta'
import { BANK_LOADERS } from './bank-loader'

export type { SubjectId }

export type QType = 'choice' | 'judge'

export interface Question {
  id: string
  type: QType
  q: string
  options: string[]
  answer: number
  explain: string
  tag: string
}

export interface Unit {
  id: string
  name: string
  title: string
  emoji: string
  color: string
  lessons: string[]
  intro: string
}

// 首屏常驻的单元轻量信息（完整 lessons/intro 随题库分片加载）
export type UnitLite = Pick<Unit, 'id' | 'name' | 'title' | 'emoji' | 'color'>

// 出版社/版本 key：rj 人民教育出版社（统编语文 + 人教数学 + PEP 英语）、rj54 人民教育出版社统编教材（五·四学制）、she 上海教育出版社（沪教数学/英语）、bs 北京师范大学出版社（北师大数学）、sj 江苏凤凰教育出版社（苏教数学）、wy 外语教学与研究出版社（外研英语）
export type PublisherKey = 'rj' | 'rj54' | 'she' | 'bs' | 'sj' | 'wy'

export interface SubjectMeta {
  id: SubjectId
  name: string
  grade: string // 展示用，如「四年级上册」
  gradeNum: number
  term: 'a' | 'b' // a 上册 / b 下册
  publisher: string // 完整出版信息
  publisherKey: PublisherKey
  badge?: string // 版本徽章（同一年级同一科目有多个版本时显示，如六三制/五四学制）
  emoji: string
  theme: 'orange' | 'emerald' | 'sky' | 'rose' | 'violet' | 'teal' | 'amber' | 'lime' | 'cyan' | 'pink' | 'indigo' | 'fuchsia' | 'blue' | 'green' | 'red'
  qidPrefix: string
  tagline: string
  units: UnitLite[]
}

// 兼容旧命名：Subject = 科目元数据（不含题目）
export type Subject = SubjectMeta

// 已加载的完整科目（元数据 + 完整单元 + 题目）
export interface LoadedSubject extends Omit<SubjectMeta, 'units'> {
  units: Unit[]
  questions: Record<string, Question[]>
}

export const SUBJECTS: SubjectMeta[] = SUBJECT_META

export function getSubject(id: SubjectId): SubjectMeta {
  const s = SUBJECTS.find((x) => x.id === id)
  if (!s) throw new Error(`unknown subject: ${id}`)
  return s
}

export function findSubject(id: string): SubjectMeta | undefined {
  return SUBJECTS.find((x) => x.id === id)
}

// 教材选择条件：年级 + 学期 + 出版社（'all' 不限出版社）
export interface TextbookFilter {
  gradeNum: number
  term: 'a' | 'b'
  publisher: 'all' | PublisherKey
}

export function subjectsFor(filter: TextbookFilter): SubjectMeta[] {
  return SUBJECTS.filter(
    (s) => s.gradeNum === filter.gradeNum && s.term === filter.term && (filter.publisher === 'all' || s.publisherKey === filter.publisher)
  )
}

export const PUBLISHER_LABELS: Record<PublisherKey, string> = {
  rj: '人民教育出版社 · 统编语文/人教数学/PEP英语（六三制）',
  rj54: '人民教育出版社 · 统编语文（五·四学制）',
  she: '上海教育出版社 · 沪教数学/英语',
  bs: '北京师范大学出版社 · 北师大版数学',
  sj: '江苏凤凰教育出版社 · 苏教版数学',
  wy: '外语教学与研究出版社 · 外研版英语（一年级起点）',
}

// ---------- 按科懒加载题库分片 ----------

const bankCache = new Map<SubjectId, Promise<LoadedSubject>>()

// 加载单科完整题库（完整单元 + 题目）；同科只下载一次，失败清缓存可重试
export function loadSubjectBank(id: SubjectId): Promise<LoadedSubject> {
  let p = bankCache.get(id)
  if (!p) {
    p = BANK_LOADERS[id]().then((mod) => ({ ...getSubject(id), units: mod.UNITS, questions: mod.QUESTIONS }))
    bankCache.set(id, p)
    p.catch(() => bankCache.delete(id))
  }
  return p
}

// 预加载（首页点岛/悬停时调用，进地图/答题不等待）
export function preloadSubjectBank(id: SubjectId): void {
  void loadSubjectBank(id).catch(() => {})
}

export function subjectOfQuestion(qid: string): SubjectMeta {
  // 最长前缀匹配：避免「双字母前缀科目被单字母前缀科目抢匹配」
  let best: SubjectMeta | undefined
  for (const x of SUBJECTS) {
    if (qid.startsWith(x.qidPrefix) && (!best || x.qidPrefix.length > best.qidPrefix.length)) best = x
  }
  if (!best) throw new Error(`unknown subject for question: ${qid}`)
  return best
}

export interface QuestionHit {
  q: Question
  subjectId: SubjectId
  unitId: string
}

// 按 qid 集合只加载涉及科目，返回 qid → 题目索引（错题本/学情/云同步快照合成用）
export async function loadQuestionsByIds(qids: string[]): Promise<Map<string, QuestionHit>> {
  const subjectIds = new Set<SubjectId>()
  for (const qid of qids) {
    try {
      subjectIds.add(subjectOfQuestion(qid).id)
    } catch {
      /* 题库已下线的旧题跳过 */
    }
  }
  const banks = await Promise.all([...subjectIds].map((id) => loadSubjectBank(id).catch(() => null)))
  const index = new Map<string, QuestionHit>()
  for (const bank of banks) {
    if (!bank) continue
    for (const [unitId, qs] of Object.entries(bank.questions)) {
      for (const q of qs) index.set(q.id, { q, subjectId: bank.id, unitId })
    }
  }
  return index
}

export const QUESTIONS_PER_LEVEL = 10
export const TIME_PER_QUESTION = 40 // 每题倒计时（秒）
export const LIVES = 3 // 生命值

// 洗牌（Fisher-Yates）
export function shuffle<T>(arr: T[]): T[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

export interface PreparedQuestion {
  question: Question
  options: string[]
  answer: number
  subjectId: SubjectId
  unitId: string
}

function prepare(q: Question, subjectId: SubjectId, unitId: string): PreparedQuestion {
  if (q.type === 'judge') return { question: q, options: q.options, answer: q.answer, subjectId, unitId }
  const idx = shuffle(q.options.map((_, i) => i))
  return {
    question: q,
    options: idx.map((i) => q.options[i]),
    answer: idx.indexOf(q.answer),
    subjectId,
    unitId,
  }
}

// 生成一次闯关的题目序列（选项也打乱，judge 保持顺序）。
// 题池超过 10 题（扩题后每单元 20 题）时按题型分层抽样：judge 额按池内占比四舍五入；
// 抽样后整体再洗一次，choice/judge 交错出现；题池 ≤ 10 题保持原序全出。
export function buildLevelQuestions(bank: LoadedSubject, unitId: string): PreparedQuestion[] {
  const pool = bank.questions[unitId] || []
  let picked: Question[]
  if (pool.length <= QUESTIONS_PER_LEVEL) {
    picked = pool
  } else {
    const judges = pool.filter((q) => q.type === 'judge')
    const choices = pool.filter((q) => q.type !== 'judge')
    const nJudge = Math.min(judges.length, Math.max(0, Math.round((QUESTIONS_PER_LEVEL * judges.length) / pool.length)))
    picked = [...shuffle(choices).slice(0, QUESTIONS_PER_LEVEL - nJudge), ...shuffle(judges).slice(0, nJudge)]
    picked = shuffle(picked)
  }
  return picked.map((q) => prepare(q, bank.id, unitId))
}

// 每日挑战：从本科目已解锁单元中随机抽题
export function buildDailyQuestions(bank: LoadedSubject, unlockedUnitIds: string[]): PreparedQuestion[] {
  const pool = bank.units
    .filter((u) => unlockedUnitIds.includes(u.id))
    .flatMap((u) => (bank.questions[u.id] || []).map((q) => ({ q, unitId: u.id })))
  const source =
    pool.length >= QUESTIONS_PER_LEVEL
      ? pool
      : bank.units.flatMap((u) => (bank.questions[u.id] || []).map((q) => ({ q, unitId: u.id })))
  return shuffle(source)
    .slice(0, QUESTIONS_PER_LEVEL)
    .map(({ q, unitId }) => prepare(q, bank.id, unitId))
}

export function levelKey(subjectId: SubjectId, unitId: string): string {
  return `${subjectId}:${unitId}`
}
