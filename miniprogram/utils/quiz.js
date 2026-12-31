// 组卷逻辑（与网页版一致：每关 10 题，选择题选项打乱，判断题保持顺序）
//
// 复习组卷采用 SRS 间隔调度（借鉴聪聪学堂 srs.ts Leitner 3 盒制，两端同构）：
//   - 每道错题带盒位 box(1|2|3) 与下次复习日 nextReviewAt（YYYY-MM-DD；缺失/空 = 立即到期，旧档兼容）
//   - 答错（任意模式）→ 回盒 1、今日到期（镜像参考 reviewSrsEntry 答错分支「今天就再练」）
//   - 非复习模式答对（闯关/每日挑战重玩命中错题本题目）→ 盒位晋升、复习推迟：
//     盒1→盒2（明天）/ 盒2→盒3（3 天后）/ 盒3→盒3（7 天后）——间隔里记住了，集中复习可以缓缓
//   - 复习模式答对 → 消灭出库（本项目既有「答对即消灭」语义，等价于参考的毕业出队）
//   - 组卷：到期题优先（盒低 → 越久未错 → 错次多），不足 10 题用未到期题补位（最近到期 → 盒低）。
//     补位是与参考 getDueSrsEntries 硬过滤的刻意差异：本项目复习绑定每日任务经济（答对 5 题 +10 金币），
//     硬过滤会让无到期日的当天任务不可完成；补位视为「提前复习」，提前答对照样消灭，无负效应
const QUESTIONS_PER_LEVEL = 10

// 盒位晋升表：当前盒 → { 晋升后盒位, 间隔天数 }（store.recordAnswer 非复习答对时消费）
const SRS_BOX_NEXT = {
  1: { box: 2, days: 1 },
  2: { box: 3, days: 3 },
  3: { box: 3, days: 7 },
}

function todayStr(offsetDays) {
  const d = new Date()
  d.setDate(d.getDate() + (offsetDays || 0))
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return d.getFullYear() + '-' + m + '-' + day
}

// 有效盒位：非法/缺失一律回盒 1（旧档快照与备份消毒的兜底口径）
function srsBoxOf(box) {
  return box === 2 || box === 3 ? box : 1
}

// 是否到期：nextReviewAt 缺失/空 = 立即到期；YYYY-MM-DD 字符串比较跨月/跨年安全
function srsIsDue(nextReviewAt, today) {
  return !nextReviewAt || nextReviewAt <= today
}

// 非复习答对的晋升结果：{ 晋升后盒位, 间隔天数 }（日期由调用方 todayStr(days) 落值）
function srsPromote(box) {
  return SRS_BOX_NEXT[srsBoxOf(box)] || SRS_BOX_NEXT[1]
}

// SRS 排序（复习组卷与错题本列表同规则，两端同构）：
//   到期题在前：盒低优先 → lastWrongAt 旧者优先（越久未练，遗忘风险越高）→ 错次多者优先（薄弱优先）
//   未到期补位在后：nextReviewAt 最近到期优先 → 盒低优先
// 条目需带 _box/_nextReviewAt/_lastWrongAt/_count 排序字段，调用方排序后自行剔除
function srsSortList(list, today) {
  const due = []
  const later = []
  list.forEach(function (it) {
    ;(srsIsDue(it._nextReviewAt, today) ? due : later).push(it)
  })
  due.sort(function (a, b) {
    if (a._box !== b._box) return a._box - b._box
    if (a._lastWrongAt !== b._lastWrongAt) return a._lastWrongAt < b._lastWrongAt ? -1 : 1
    return b._count - a._count
  })
  later.sort(function (a, b) {
    if (a._nextReviewAt !== b._nextReviewAt) return a._nextReviewAt < b._nextReviewAt ? -1 : 1
    return a._box - b._box
  })
  return due.concat(later)
}

function shuffle(arr) {
  const a = arr.slice()
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    const t = a[i]
    a[i] = a[j]
    a[j] = t
  }
  return a
}

function prepare(q, subjectId, unitId) {
  if (q.type === 'judge') {
    return Object.assign({}, q, { subjectId: subjectId, unitId: unitId, options: q.options, answer: q.answer })
  }
  const idx = shuffle(q.options.map(function (_, i) { return i }))
  return Object.assign({}, q, {
    subjectId: subjectId,
    unitId: unitId,
    options: idx.map(function (i) { return q.options[i] }),
    answer: idx.indexOf(q.answer),
  })
}

// 考点风险分档（薄弱感知组卷的基础，kpStats 来自 store 真实答题记录）：
//   0 = 薄弱（有作答且正确率 < 80%，答过的错题优先回炉）
//   1 = 未练（没有作答记录，探新）
//   2 = 已稳（正确率 ≥ 80%，让熟练考点保持存在感但不占大头）
// kpStats 双查：新键 `subjectId:tag` 优先；旧裸键（网页版仍写裸键经云同步进来）
// 仅当其 s 字段与当前科目一致才采信，避免同名考点跨科目串扰（如各年级都有「加法」）
function kpLookup(kpStats, subjectId, tag) {
  if (!kpStats || !tag) return null
  if (subjectId && kpStats[subjectId + ':' + tag]) return kpStats[subjectId + ':' + tag]
  const bare = kpStats[tag]
  if (bare && subjectId && bare.s === subjectId) return bare
  return null
}

function riskOf(q, kpStats, subjectId) {
  const k = q && q.tag ? kpLookup(kpStats, subjectId || q.subjectId, q.tag) : null
  if (!k) return 1
  const c = Number(k.c) || 0
  const w = Number(k.w) || 0
  const total = c + w
  if (total <= 0) return 1
  return Math.round((c * 100) / total) < 80 ? 0 : 2
}

// 薄弱考点优先排序：先整体打散，再按风险分档稳定归并——
// 同档内保持随机（每次重玩侧重不同），档间保证薄弱题在前。
// 重玩同一关时，上次答错的考点会自动排到最前面回炉，把「重玩」变成「薄弱专项」
function weakFirstOrder(pool, kpStats, subjectId) {
  const buckets = [[], [], []]
  shuffle(pool).forEach(function (q) {
    buckets[riskOf(q, kpStats, subjectId)].push(q)
  })
  return buckets[0].concat(buckets[1]).concat(buckets[2])
}

// 加权抽样（不放回）：weightOf 给每题按风险赋权后复制进候选池，打散后按序去重取 N 题。
// 不用轮盘算法：复制数组法无浮点累计误差，权重全相等时退化为均匀随机（与旧逻辑等价）
function weightedSample(pool, weightOf, n) {
  const expanded = []
  pool.forEach(function (it) {
    const w = Math.max(1, Math.min(4, weightOf(it) || 1))
    for (let i = 0; i < w; i++) expanded.push(it)
  })
  const shuffled = shuffle(expanded) // shuffle 返回新数组，丢弃返回值会让每日挑战固定抽前 10 题
  const picked = []
  const used = {}
  for (let i = 0; i < shuffled.length && picked.length < n; i++) {
    const key = shuffled[i].q ? shuffled[i].q.id : shuffled[i].id
    if (used[key]) continue
    used[key] = true
    picked.push(shuffled[i])
  }
  return picked
}

// 每日挑战抽题权重：薄弱考点 ×3 / 未练 ×2 / 已稳 ×1——
// 每天 10 题自动打在最需要练的知识点上，而不是纯随机撒网
function dailyWeightOf(q, kpStats, subjectId) {
  const r = riskOf(q, kpStats, subjectId)
  return r === 0 ? 3 : r === 1 ? 2 : 1
}

// 普通关卡：从该单元题池抽 10 题。
// 题池超过 10 题（扩题后每单元 20 题）时按题型分层抽样：judge 额按池内占比四舍五入
// （扩题口径每单元 14 choice + 6 judge → 每卷恒 7 choice + 3 judge）；纯随机抽会让
// 判断题在 0~6 道间波动（约 31% 的卷子判断题不足 3 道），偏离扩题设计节奏。
// 抽样后整体再洗一次，choice/judge 交错出现；题池 ≤ 10 题（旧版小单元）保持原序全出。
// 重玩（completed 后再来）叠加薄弱考点优先排序，kpStats 来自本机真实答题记录——
// 同一关每次重玩侧重不同；排序只换顺序不换题，不破坏题型配比
function buildLevelQuestions(bank, unitId, kpStats, replay) {
  const unit = bank.units.find(function (u) { return u.id === unitId })
  const pool = unit ? unit.questions : []
  let picked
  if (pool.length <= QUESTIONS_PER_LEVEL) {
    picked = pool.slice()
  } else {
    const judges = pool.filter(function (q) { return q.type === 'judge' })
    const choices = pool.filter(function (q) { return q.type !== 'judge' })
    const nJudge = Math.min(judges.length, Math.max(0, Math.round((QUESTIONS_PER_LEVEL * judges.length) / pool.length)))
    picked = shuffle(choices).slice(0, QUESTIONS_PER_LEVEL - nJudge).concat(shuffle(judges).slice(0, nJudge))
    picked = shuffle(picked)
  }
  if (replay && kpStats && picked.length > 1) {
    picked = weakFirstOrder(picked, kpStats, bank.subjectId)
  }
  return picked.map(function (q) { return prepare(q, bank.subjectId, unitId) })
}

// 每日挑战：从已解锁单元的题池加权抽 10 题（薄弱考点优先，不足则全科兜底）
// unitId 必须回填真实单元 id（题库题目对象不带单元字段，需按单元建反查表）：
// 错题快照与考点统计的 unitId 都从这里来——举一反三「同单元同考点优先」、
// 学情页薄弱考点溯源、错题本跳转变式题都消费它；
// 此前误用题目 id 冒充单元 id，每日挑战答的错进错题本后三档选题全部失真。
// 与网页端 cloud.ts questionIndex 的「题目 id → 单元 id」反查同构
function buildDailyQuestions(bank, unlockedUnitIds, kpStats) {
  const stats = kpStats && typeof kpStats === 'object' ? kpStats : {}
  const unitOfQid = {}
  bank.units.forEach(function (u) {
    ;(u.questions || []).forEach(function (q) { unitOfQid[q.id] = u.id })
  })
  let pool = bank.units
    .filter(function (u) { return unlockedUnitIds.indexOf(u.id) >= 0 })
    .reduce(function (arr, u) { return arr.concat(u.questions) }, [])
  if (pool.length < QUESTIONS_PER_LEVEL) {
    pool = bank.units.reduce(function (arr, u) { return arr.concat(u.questions) }, [])
  }
  const withUnit = pool.map(function (q) { return { q: q, unitId: unitOfQid[q.id] || q.id } })
  const picked = withUnit.length <= QUESTIONS_PER_LEVEL
    ? shuffle(withUnit).slice(0, QUESTIONS_PER_LEVEL)
    : weightedSample(withUnit, function (it) { return dailyWeightOf(it.q, stats, bank.subjectId) }, QUESTIONS_PER_LEVEL)
  return picked.map(function (it) {
    return prepare(it.q, bank.subjectId, it.unitId) // 真实单元 id（反查表缺失时退回题目 id 兜底）
  })
}

// 错题复习：SRS 间隔调度组卷（到期优先，不足 10 题用未到期题补位）
// 与网页版错题本排序同构；旧档快照无 SRS 字段时视作「盒 1 + 立即到期」，
// 排序退化为「越久未错优先 → 错次多者优先」，与历史行为完全一致（向后兼容）
function buildReviewQuestions(snaps) {
  const today = todayStr()
  const list = Object.keys(snaps).map(function (qid) {
    const s = snaps[qid]
    return {
      id: qid,
      subjectId: s.subjectId,
      unitId: s.unitId,
      type: s.type,
      q: s.q,
      options: s.options,
      answer: s.answer,
      explain: s.explain,
      tag: s.tag,
      _box: srsBoxOf(s.box),
      _nextReviewAt: s.nextReviewAt || '',
      _lastWrongAt: s.lastWrongAt || '',
      _count: s.count || 0,
    }
  })
  const ordered = srsSortList(list, today)
  return ordered.slice(0, QUESTIONS_PER_LEVEL).map(function (it) {
    delete it._box
    delete it._nextReviewAt
    delete it._lastWrongAt
    delete it._count
    // 选择题复习时重洗选项（复用 prepare）：快照里是上次答错时的选项顺序，
    // 不重洗孩子容易靠位置记忆蒙对；判断题 prepare 保持原序
    return prepare(it, it.subjectId, it.unitId)
  })
}

module.exports = {
  QUESTIONS_PER_LEVEL: QUESTIONS_PER_LEVEL,
  SRS_BOX_NEXT: SRS_BOX_NEXT,
  srsToday: todayStr,
  srsBoxOf: srsBoxOf,
  srsIsDue: srsIsDue,
  srsPromote: srsPromote,
  srsSortList: srsSortList,
  prepare: prepare,
  kpLookup: kpLookup,
  riskOf: riskOf,
  weakFirstOrder: weakFirstOrder,
  weightedSample: weightedSample,
  dailyWeightOf: dailyWeightOf,
  buildLevelQuestions: buildLevelQuestions,
  buildDailyQuestions: buildDailyQuestions,
  buildReviewQuestions: buildReviewQuestions,
}
