// 学情分析 / 知识地图 / 举一反三 的纯计算层（零 React 依赖，可被 node 冒烟直接引用）
// 与小程序 utils/insight.js 逐函数同构移植（Task 38）：算法分支、排序规则、文案完全一致，
// 数据全部来自真实答题记录（game store 的 dayAccuracy / kpStats / wrongBook / wrongCause），
// 不生成任何示例数字；无数据时返回空值，由页面渲染空态与引导。
import { weekSignDays, weekReport } from '@/lib/week'
import { SUBJECTS } from '@/lib/questions'
import type { Subject, SubjectId, Question, LoadedSubject } from '@/lib/questions'
import type { TextbookChoice, LevelProgress } from '@/lib/game'

// ---------- 数据形状（与小程序 store 字段同构） ----------

// dayAccuracy['YYYY-MM-DD'] = { c, w, s: { subjectId: { c, w } } }
export interface DayAccuracyEntry {
  c: number
  w: number
  s: Record<string, { c: number; w: number }>
}
export type DayAccuracy = Record<string, DayAccuracyEntry>

// kpStats['subjectId:考点'] = { c, w, s: subjectId, u: unitId }（旧裸键双查兼容，见 kpLookup）
export interface KpStat {
  c: number
  w: number
  s: string
  u: string
}
export type KpStats = Record<string, KpStat>

// kpStats 双查（与小程序 kpLookup 同口径）：新键 subjectId:tag 优先；
// 旧裸键仅当其 s 与当前科目一致才采信，防同名考点跨科串扰
export function kpLookup(kpStats: KpStats | undefined, subjectId: string, tag: string): KpStat | null {
  if (!kpStats || !tag) return null
  if (subjectId && kpStats[`${subjectId}:${tag}`]) return kpStats[`${subjectId}:${tag}`]
  const bare = kpStats[tag]
  if (bare && subjectId && bare.s === subjectId) return bare
  return null
}

// 错题快照（举一反三/AI 分析用）：与小程序 wrongSnaps 条目同构；网页端按需从
// wrongBook + 题库常驻内存合成，不单独落库（见 wrongSnapOf / wrongSnapsFromState）
export interface WrongSnap {
  qid: string
  subjectId: SubjectId
  unitId: string
  type: string
  q: string
  options: string[]
  answer: number
  explain: string
  tag: string
  cause?: string
  lastWrongAt: string
  count: number
  box: number
  nextReviewAt: string
}

export const CAUSE_OPTIONS = [
  { id: 'calc', name: '计算粗心', color: '#ff9600' },
  { id: 'read', name: '审题不清', color: '#1cb0f6' },
  { id: 'concept', name: '概念混淆', color: '#ce82ff' },
  { id: 'other', name: '其他', color: '#afafaf' },
] as const

export type WrongCauseId = (typeof CAUSE_OPTIONS)[number]['id']

const CAUSE_NAME: Record<string, string> = { calc: '计算粗心', read: '审题不清', concept: '概念混淆', other: '其他' }

export const DAY_ACCURACY_LIMIT = 28 // 与小程序同款：每日正确率历史保尾 28 天
export const KP_STATS_LIMIT = 300 // 与小程序同款：考点统计封顶 300（低频旧考点让位）

// ---------- 基础函数 ----------

// 正确率（整数百分比）；无作答回 null，避免 0% 被误读为「全错」
export function accuracyPct(c: number, w: number): number | null {
  const total = (Number(c) || 0) + (Number(w) || 0)
  if (total <= 0) return null
  return Math.round(((Number(c) || 0) * 100) / total)
}

// 两个 YYYY-MM-DD 的自然日差（b - a；非法日期回退 0，跨月/跨年安全）
function diffDays(a: string, b: string): number {
  const pa = String(a || '')
    .split('-')
    .map(Number)
  const pb = String(b || '')
    .split('-')
    .map(Number)
  if (pa.length !== 3 || pb.length !== 3) return 0
  const da = new Date(pa[0], pa[1] - 1, pa[2]).getTime()
  const db = new Date(pb[0], pb[1] - 1, pb[2]).getTime()
  if (!isFinite(da) || !isFinite(db)) return 0
  return Math.round((db - da) / 86400000)
}

function shiftDays(key: string, n: number): string {
  const p = String(key || '')
    .split('-')
    .map(Number)
  if (p.length !== 3 || p.some((x) => !isFinite(x))) return key
  const d = new Date(p[0], p[1] - 1, p[2] + (n || 0))
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

export interface TrendPoint {
  label: string
  pct: number | null
  c: number
  w: number
  isCurrent: boolean
}

// 近四周正确率：按周一起始的日历周聚合，本周在最右；无作答回 null
export function accuracyTrend(dayAccuracy: DayAccuracy | undefined, today: string): TrendPoint[] {
  const stats = dayAccuracy && typeof dayAccuracy === 'object' ? dayAccuracy : {}
  const labels = ['三周前', '两周前', '上周', '本周']
  const out: TrendPoint[] = []
  for (let i = 3; i >= 0; i--) {
    const anchor = shiftDays(today, -7 * i)
    const keys = weekSignDays([], anchor).map((d) => d.key)
    let c = 0
    let w = 0
    keys.forEach((k) => {
      const d = stats[k]
      if (!d) return
      c += Number(d.c) || 0
      w += Number(d.w) || 0
    })
    out.push({ label: labels[3 - i], pct: accuracyPct(c, w), c, w, isCurrent: i === 0 })
  }
  return out
}

// 本周学习进度：本周分钟 / (每日目标分钟 × 7)，封顶 100
export function weeklyProgress(dayStats: Record<string, number> | undefined, today: string, goalMinutes = 20) {
  const report = weekReport(dayStats, today)
  const goal = Math.max(1, goalMinutes * 7)
  return {
    minutes: report.totalMinutes,
    pct: Math.min(100, Math.round((report.totalMinutes / goal) * 100)),
  }
}

// 连续学习天数：从最近一个「有作答」的日子往回数。
// 今天没学不打断连续（从昨天起算），鼓励「每天来一局」不因当天未学而清零展示。
function dayBefore(dateStr: string, n: number): string {
  const p = String(dateStr || '').split('-')
  const d = new Date(Number(p[0]), (Number(p[1]) || 1) - 1, Number(p[2]) || 1)
  d.setDate(d.getDate() - (n || 0))
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

export function streakDays(dayAccuracy: DayAccuracy | undefined, today: string): number {
  if (!dayAccuracy || typeof dayAccuracy !== 'object') return 0
  const has = (t: string) => {
    const rec = dayAccuracy[t]
    return !!(rec && (Number(rec.c) || 0) + (Number(rec.w) || 0) > 0)
  }
  let off = has(today) ? 0 : 1
  let n = 0
  while (n < 365 && has(dayBefore(today, off))) {
    n++
    off++
  }
  return n
}

// 按当前教材选择（年级/册别/出版社）筛出科目；publisher=all 时保留全部版本；
// rj 版包含 rj54（统编五四），与首页筛选同语义，供学情分析/知识地图复用
export function subjectsForTextbook(manifest: Subject[], textbook: TextbookChoice | undefined): Subject[] {
  const subs = (manifest || []) as Subject[]
  const tb = textbook || { gradeNum: 5, term: 'a', publisher: 'all' }
  return subs.filter((s) => {
    if (s.gradeNum !== tb.gradeNum || s.term !== tb.term) return false
    if (tb.publisher === 'all') return true
    if (tb.publisher === 'rj') return s.publisherKey === 'rj' || s.publisherKey === 'rj54'
    return s.publisherKey === (tb.publisher as Subject['publisherKey'])
  })
}

export interface SubjectProgressRow {
  id: SubjectId
  name: string
  emoji: string
  completed: number
  total: number
  pct: number
}

// 各学科进度：按学科名归并多个出版社版本，取「完成关数最多」的版本作为展示口径
export function subjectProgress(subjects: Subject[], levels: Record<string, LevelProgress>): SubjectProgressRow[] {
  const groups: Record<string, Subject[]> = {}
  const order: string[] = []
  for (const sub of subjects || []) {
    const key = sub.name || sub.id || '科目'
    if (!groups[key]) {
      groups[key] = []
      order.push(key)
    }
    groups[key].push(sub)
  }
  const lv = levels || {}
  return order.map((name) => {
    let best: Subject | null = null
    let bestDone = -1
    for (const sub of groups[name]) {
      let done = 0
      for (const u of sub.units || []) {
        const p = lv[`${sub.id}:${u.id}`]
        if (p && p.completed) done++
      }
      if (done > bestDone) {
        bestDone = done
        best = sub
      }
    }
    const chosen: Subject | null = best
    const total = (chosen && chosen.units ? chosen.units.length : 0) || 0
    return {
      id: chosen ? chosen.id : ('chinese1' as SubjectId),
      name,
      emoji: chosen && chosen.emoji ? chosen.emoji : '📚',
      completed: bestDone < 0 ? 0 : bestDone,
      total,
      pct: total > 0 ? Math.round((Math.max(0, bestDone) / total) * 100) : 0,
    }
  })
}

// 错因分布：只统计已标记错因的当前错题；未标记不进入分母
export function causeDistribution(causes: Record<string, string | undefined>): Array<{ id: WrongCauseId; name: string; color: string; n: number; pct: number }> {
  const counts: Record<WrongCauseId, number> = { calc: 0, read: 0, concept: 0, other: 0 }
  Object.keys(causes || {}).forEach((qid) => {
    const c = causes[qid]
    if (c && counts[c as WrongCauseId] != null) counts[c as WrongCauseId]++
  })
  const total = counts.calc + counts.read + counts.concept + counts.other
  if (total <= 0) return []
  return CAUSE_OPTIONS.map((c) => ({
    id: c.id,
    name: c.name,
    color: c.color,
    n: counts[c.id],
    pct: Math.round((counts[c.id] * 100) / total),
  })).filter((c) => c.n > 0)
}

export interface WeakPoint {
  tag: string
  c: number
  w: number
  total: number
  pct: number | null
  subjectId: string
  unitId: string
  fallback?: boolean
}

// 薄弱知识点：按正确率升序 → 作答次数降序，取 Top N；无 kpStats 时回退到错题本 tag 频次
export function weakPoints(kpStats: KpStats | undefined, snaps: Record<string, WrongSnap> | undefined, limit = 3): WeakPoint[] {
  // 新旧键按（科目，考点）去重、新键优先（与小程序同口径）；只报 pct<80 且样本>=2 的真薄弱点
  const byKey: Record<string, WeakPoint & { _newKey?: boolean }> = {}
  Object.keys(kpStats || {}).forEach((key) => {
    const k = (kpStats as KpStats)[key] || { c: 0, w: 0, s: '', u: '' }
    const colon = key.indexOf(':')
    const isNewKey = colon > 0
    const tag = isNewKey ? key.slice(colon + 1) : key
    const subjectId = k.s || (isNewKey ? key.slice(0, colon) : '')
    const dedupeKey = `${subjectId}:${tag}`
    if (byKey[dedupeKey] && byKey[dedupeKey]._newKey) return // 新键已占位，裸键不再覆盖
    const c = Number(k.c) || 0
    const w = Number(k.w) || 0
    byKey[dedupeKey] = {
      tag,
      c,
      w,
      total: c + w,
      pct: accuracyPct(c, w),
      subjectId,
      unitId: k.u || '',
      _newKey: isNewKey,
    }
  })
  const all = Object.keys(byKey).map((k) => byKey[k])
  const list = all
    .filter((x) => x.total >= 2 && x.pct !== null && x.pct < 80)
    .map(({ _newKey, ...rest }) => rest)
  // 有 kpStats 记录（哪怕无薄弱点）就走主路径返回空，不回退错题频次（与小程序同口径）
  if (all.length > 0) {
    list.sort((a, b) => {
      if (a.pct !== b.pct) return (a.pct as number) - (b.pct as number)
      return b.total - a.total
    })
    return list.slice(0, limit)
  }
  // 兼容旧档：没有 kpStats 时用当前错题 tag 频次兜底（标注为错题数，不伪造正确率）
  const tagMap: Record<string, number> = {}
  Object.keys(snaps || {}).forEach((qid) => {
    const tag = (snaps as Record<string, WrongSnap>)[qid] && (snaps as Record<string, WrongSnap>)[qid].tag
    if (!tag) return
    tagMap[tag] = (tagMap[tag] || 0) + 1
  })
  return Object.keys(tagMap)
    .map((tag) => ({ tag, c: 0, w: tagMap[tag], total: tagMap[tag], pct: null, subjectId: '', unitId: '', fallback: true }))
    .sort((a, b) => b.total - a.total)
    .slice(0, limit)
}

// 上次答题正确率：最近一个有作答记录的日期（不晚于今天）
export function lastAccuracy(dayAccuracy: DayAccuracy | undefined, today: string): number | null {
  const stats = dayAccuracy && typeof dayAccuracy === 'object' ? dayAccuracy : {}
  const keys = Object.keys(stats)
    .filter((k) => k <= today)
    .sort()
  for (let i = keys.length - 1; i >= 0; i--) {
    const d = stats[keys[i]]
    const p = accuracyPct(d && d.c, d && d.w)
    if (p !== null) return p
  }
  return null
}

// ---------- 知识地图 ----------

export interface KmapTag {
  name: string
  c: number
  w: number
  total: number
  pct: number | null
  state: 'new' | 'weak' | 'mastered'
  stateLabel: string
  emoji: string
}

export interface KmapUnit {
  id: string
  name: string
  title: string
  emoji: string
  intro: string
  index: number
  tags: KmapTag[]
  mastered: number
  total: number
  progressPct: number
  state: 'new' | 'weak' | 'progress' | 'mastered'
  stateLabel: string
  locked?: boolean
}

// 知识地图：题库单元 → 考点树 + 掌握状态（已掌握 / 待加强 / 待学习）
export function buildKmap(bank: LoadedSubject, kpStats: KpStats | undefined): KmapUnit[] {
  const stats = kpStats && typeof kpStats === 'object' ? kpStats : {}
  return ((bank && bank.units) || []).map((u, i) => {
    const tags: string[] = []
    for (const q of bank.questions[u.id] || []) {
      if (q && q.tag && tags.indexOf(q.tag) < 0) tags.push(q.tag)
    }
    const tagList: KmapTag[] = tags.map((tag) => {
      const k = kpLookup(stats, bank.id, tag) || { c: 0, w: 0 }
      const c = Number(k.c) || 0
      const w = Number(k.w) || 0
      const total = c + w
      const pct = accuracyPct(c, w)
      let state: KmapTag['state'] = 'new'
      let stateLabel = '待学习'
      let emoji = '○'
      if (total >= 2 && pct !== null && pct >= 80) {
        state = 'mastered'
        stateLabel = '已掌握'
        emoji = '✅'
      } else if (total > 0) {
        state = 'weak'
        stateLabel = '待加强'
        emoji = '⚠️'
      }
      return { name: tag, c, w, total, pct, state, stateLabel, emoji }
    })
    const withData = tagList.filter((t) => t.total > 0)
    const masteredCount = tagList.filter((t) => t.state === 'mastered').length
    const weakCount = tagList.filter((t) => t.state === 'weak').length
    const total = tagList.length
    const progressPct = total > 0 ? Math.round((masteredCount / total) * 100) : 0
    // 单元状态：全部考点已掌握 → 已掌握；有薄弱考点 → 待加强；有学过但未全掌握 → 进行中；否则待学习
    let state: KmapUnit['state'] = 'new'
    let stateLabel = '待学习'
    if (total > 0 && masteredCount === total) {
      state = 'mastered'
      stateLabel = '已掌握'
    } else if (weakCount > 0) {
      state = 'weak'
      stateLabel = '待加强'
    } else if (withData.length > 0) {
      state = 'progress'
      stateLabel = '进行中'
    }
    // 主标题用关卡里的具体内容（u.title，如「自然之美」），「第一单元」这类序号（u.name）退为副标题；
    // 题库缺 title / 空白 title / title===name 时回退用 name
    const cleanTitle = (u.title || '').trim()
    const mainName = cleanTitle && cleanTitle !== u.name ? cleanTitle : u.name || '单元'
    const subName = cleanTitle && cleanTitle !== u.name ? u.name || '' : ''
    return {
      id: u.id,
      name: mainName,
      title: subName,
      emoji: u.emoji || '📘',
      intro: u.intro || '',
      index: i,
      tags: tagList,
      mastered: masteredCount,
      total,
      progressPct,
      state,
      stateLabel,
    }
  })
}

export interface KmapRecommend {
  tag: string
  pct: number | null
  total: number
  unitIndex: number
  unitId: string
  unitName: string
  prereq: string
}

// AI 推荐补漏：优先挑已解锁单元里正确率最低（<80%）的考点；没有薄弱点时推荐第一个未学考点
export function kmapRecommend(units: KmapUnit[], unlockedIndex: number): KmapRecommend | null {
  let weakest: { tag: string; pct: number | null; total: number; unitIndex: number; unitId: string; unitName: string } | null = null
  units.forEach((u, ui) => {
    if (ui > unlockedIndex) return
    u.tags.forEach((t) => {
      if (t.total > 0 && t.pct !== null && t.pct < 80) {
        if (!weakest || (t.pct as number) < (weakest.pct as number) || (t.pct === weakest.pct && t.total > weakest.total)) {
          weakest = { tag: t.name, pct: t.pct, total: t.total, unitIndex: ui, unitId: u.id, unitName: u.name }
        }
      }
    })
  })
  if (!weakest) {
    for (let ui = 0; ui < units.length && ui <= unlockedIndex; ui++) {
      const u = units[ui]
      const t = u.tags.find((x) => x.total === 0)
      if (t) {
        weakest = { tag: t.name, pct: null, total: 0, unitIndex: ui, unitId: u.id, unitName: u.name }
        break
      }
    }
  }
  const wk = weakest as { tag: string; pct: number | null; total: number; unitIndex: number; unitId: string; unitName: string } | null
  if (!wk) return null
  const prev = units[wk.unitIndex - 1]
  return {
    tag: wk.tag,
    pct: wk.pct,
    total: wk.total,
    unitId: wk.unitId,
    unitIndex: wk.unitIndex,
    unitName: wk.unitName,
    prereq: prev
      ? `${prev.name}${prev.tags.length ? `（${prev.tags.slice(0, 2).map((t) => t.name).join('、')}）` : ''}`
      : '本单元是起点，先把基础打牢',
  }
}

// ---------- 举一反三 ----------

export interface VariantItem {
  id: string
  label: string
  emoji: string
  unitId: string
  unitName: string
  tag: string
  q: Question
}

// 举一反三选题：从题库挑「基础巩固 / 同类变式 / 进阶挑战」三题（同题去重，不足则逐级放宽）
export function pickVariantQuestions(bank: LoadedSubject, snap: { unitId: string; tag: string }, qid?: string): VariantItem[] {
  if (!bank || !Array.isArray(bank.units) || !snap) return []
  const units = bank.units
  const curIdx = units.findIndex((u) => u.id === snap.unitId)
  const pool: Array<{ q: Question; unitIndex: number; unitId: string; unitName: string }> = []
  units.forEach((u, ui) => {
    ;(bank.questions[u.id] || []).forEach((q) => {
      pool.push({ q, unitIndex: ui, unitId: u.id, unitName: u.title || u.name || '单元' })
    })
  })
  const used: Record<string, boolean> = {}
  if (qid) used[qid] = true
  function take(pred: (it: { q: import('@/lib/questions').Question; unitId: string; unitIndex: number }) => boolean) {
    for (let i = 0; i < pool.length; i++) {
      const it = pool[i]
      if (!it.q || used[it.q.id]) continue
      if (pred(it)) {
        used[it.q.id] = true
        return it
      }
    }
    return null
  }
  const basic =
    take((it) => it.unitId === snap.unitId && it.q.tag === snap.tag) ||
    take((it) => it.unitId === snap.unitId) ||
    take((it) => it.q.tag === snap.tag)
  const variant =
    take((it) => it.q.tag === snap.tag && it.unitId !== snap.unitId) ||
    take((it) => it.unitId === snap.unitId) ||
    take((it) => it.unitId !== snap.unitId)
  const advanced =
    take((it) => curIdx >= 0 && it.unitIndex > curIdx) ||
    take((it) => it.unitId !== snap.unitId) ||
    take(() => true)
  const out: VariantItem[] = []
  const add = (it: { q: Question; unitId: string; unitName: string } | null, label: string, emoji: string) => {
    if (it) out.push({ id: it.q.id, label, emoji, unitId: it.unitId, unitName: it.unitName, tag: it.q.tag || snap.tag, q: it.q })
  }
  add(basic, '基础巩固', '🌱')
  add(variant, '同类变式', '🔁')
  add(advanced, '进阶挑战', '🚀')
  return out
}

// 原题 AI 分析（规则生成，不伪造大模型结果）：按考点 + 已标记错因给出针对性建议
export function buildAnalysis(snap: { tag?: string; cause?: string }): string {
  const tag = snap && snap.tag ? snap.tag : '这个知识点'
  const cause = snap && snap.cause
  let text = `这道题考的是「${tag}」。`
  if (cause === 'calc') text += '计算时容易在进位、退位或符号上出错，建议算完后再验算一遍。'
  else if (cause === 'read') text += '先把题目中的关键词和单位圈出来，弄清楚问的是什么再动笔。'
  else if (cause === 'concept') text += '把这个概念和相近的概念对比一下，用自己的话复述一遍。'
  else text += '先回顾课本中的相关概念，再一步一步推理，不要急着看答案。'
  return text
}

export function causeLabel(cause: string | undefined): string {
  return CAUSE_NAME[cause || ''] || ''
}

// 逐步提示（AI 学习助手）：三级渐进，本地规则不联网
export function buildHints(snap: { tag?: string; cause?: string; explain?: string }): string[] {
  const tag = snap && snap.tag ? snap.tag : '这个知识点'
  const cause = snap && snap.cause
  const explain = snap && snap.explain ? snap.explain : ''
  const method =
    cause === 'calc'
      ? '计算题最容易错在进位和退位，先列竖式，一步一步来。'
      : cause === 'read'
        ? '先读题，弄清楚问的是什么，再动笔。'
        : cause === 'concept'
          ? `先回想「${tag}」的定义，用自己的话说一遍。`
          : `先回想课本里「${tag}」的方法，再套到这道题上。`
  return [
    `先找关键词：这道题考的是「${tag}」。把题目里的数字和条件圈出来。`,
    method,
    explain ? `解析思路：${explain}` : '把步骤写出来，每一步都检查一遍。',
  ]
}

// ---------- AI 学习建议 ----------

export interface Advice {
  text: string
  sub: string
  cta: string
  action: 'home' | 'wrongbook' | 'variant'
  tag?: string
  subjectId?: string
  unitId?: string
}

// 学情页 AI 建议（规则生成）：有薄弱点 → 巩固后变式；正确率偏低 → 先复习；否则继续闯关
export function buildAdvice(input: { empty: boolean; accuracy: number | null; weakPoints: WeakPoint[] }): Advice {
  const accuracy = input.accuracy
  const weak = input.weakPoints || []
  if (input.empty) {
    return {
      text: '先去闯一关，AI 就能根据你的答题记录定制学习建议啦。',
      sub: '从第一次答题开始积累，建议会越来越准。',
      cta: '开始闯关',
      action: 'home',
    }
  }
  if (weak.length > 0 && weak[0].pct !== null) {
    return {
      text: `先巩固「${weak[0].tag}」，再进行变式训练。`,
      sub: `这个知识点正确率 ${weak[0].pct}%，建议先复习课本，再练 3 道变式题。`,
      cta: '开始训练',
      action: 'variant',
      tag: weak[0].tag,
      subjectId: weak[0].subjectId,
      unitId: weak[0].unitId,
    }
  }
  if (weak.length > 0) {
    return {
      text: '先复习错题本，把薄弱考点补一补。',
      sub: `错题本里有 ${weak[0].total} 道相关错题，复习答对即消灭。`,
      cta: '去复习',
      action: 'wrongbook',
    }
  }
  if (accuracy !== null && accuracy < 70) {
    return {
      text: '先复习错题本，把基础打牢。',
      sub: `当前正确率 ${accuracy}%，复习答对 5 道就能完成今日任务。`,
      cta: '去复习',
      action: 'wrongbook',
    }
  }
  return {
    text: '正确率很棒，去挑战新关卡吧！',
    sub: '保持每天 20 分钟，知识地图会越来越亮。',
    cta: '继续闯关',
    action: 'home',
  }
}

// ---------- 网页端错题快照合成（按需从题库常驻内存 + wrongBook 映射合成） ----------

function findSubjectAndUnit(subjectId: SubjectId, unitId: string): { subject: Subject } {
  const subject = SUBJECTS.find((s) => s.id === subjectId)
  return { subject: subject || (SUBJECTS[0] as Subject) }
}

// 单条错题快照：与小程序 wrongSnaps[qid] 同构（cause 来自 wrongCause 标记）
export function wrongSnapOf(
  qid: string,
  st: {
    wrongBook: Record<string, number>
    wrongLastAt?: Record<string, string>
    wrongBox?: Record<string, number>
    wrongNextAt?: Record<string, string>
    wrongCause?: Record<string, string>
  },
  meta: { q: import('@/lib/questions').Question; subjectId: SubjectId; unitId: string }
): WrongSnap {
  findSubjectAndUnit(meta.subjectId, meta.unitId) // 校验科目存在（防御式，未命中回退首科目）
  return {
    qid,
    subjectId: meta.subjectId,
    unitId: meta.unitId,
    type: meta.q.type,
    q: meta.q.q,
    options: meta.q.options,
    answer: meta.q.answer,
    explain: meta.q.explain,
    tag: meta.q.tag,
    cause: st.wrongCause?.[qid],
    lastWrongAt: st.wrongLastAt?.[qid] || '',
    count: st.wrongBook[qid] || 1,
    box: st.wrongBox?.[qid] || 1,
    nextReviewAt: st.wrongNextAt?.[qid] || '',
  }
}

// 全量错题快照（学情分析聚合用）：qid → snap；题库已下线的旧题跳过
export function wrongSnapsFromState(
  st: {
    wrongBook: Record<string, number>
    wrongLastAt?: Record<string, string>
    wrongBox?: Record<string, number>
    wrongNextAt?: Record<string, string>
    wrongCause?: Record<string, string>
  },
  findQuestion: (qid: string) => { q: import('@/lib/questions').Question; subjectId: SubjectId; unitId: string } | null
): Record<string, WrongSnap> {
  const out: Record<string, WrongSnap> = {}
  Object.keys(st.wrongBook || {}).forEach((qid) => {
    const meta = findQuestion(qid)
    if (!meta) return
    out[qid] = wrongSnapOf(qid, st, meta)
  })
  return out
}
