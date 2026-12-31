// 学情分析 / 知识地图 / 智能复习 / 举一反三 的纯计算层（零 wx 依赖，可被 node 行为测试直接引用）
// 数据全部来自本地真实答题记录（store.dayAccuracy / store.kpStats / store.wrongSnaps），
// 不生成任何示例数字；无数据时返回空值，由页面渲染空态与引导。
const week = require('./week')

// 错因四分类（错题本可标记；学情分析按当前错题本聚合分布）
const CAUSE_OPTIONS = [
  { id: 'calc', name: '计算粗心', color: '#ff9600' },
  { id: 'read', name: '审题不清', color: '#1cb0f6' },
  { id: 'concept', name: '概念混淆', color: '#ce82ff' },
  { id: 'other', name: '其他', color: '#afafaf' },
]

const CAUSE_NAME = { calc: '计算粗心', read: '审题不清', concept: '概念混淆', other: '其他' }

// 正确率（整数百分比）；无作答回 null，避免 0% 被误读为「全错」
function accuracyPct(c, w) {
  const total = (Number(c) || 0) + (Number(w) || 0)
  if (total <= 0) return null
  return Math.round(((Number(c) || 0) * 100) / total)
}

// 两个 YYYY-MM-DD 的自然日差（b - a；非法日期回退 0，跨月/跨年安全）
function diffDays(a, b) {
  const pa = String(a || '').split('-').map(Number)
  const pb = String(b || '').split('-').map(Number)
  if (pa.length !== 3 || pb.length !== 3) return 0
  const da = new Date(pa[0], pa[1] - 1, pa[2]).getTime()
  const db = new Date(pb[0], pb[1] - 1, pb[2]).getTime()
  if (!isFinite(da) || !isFinite(db)) return 0
  return Math.round((db - da) / 86400000)
}

function shiftDays(key, n) {
  const p = String(key || '').split('-').map(Number)
  if (p.length !== 3 || p.some(function (x) { return !isFinite(x) })) return key
  const d = new Date(p[0], p[1] - 1, p[2] + (n || 0))
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0')
}

// 近四周正确率：按周一起始的日历周聚合，本周在最右；无作答回 null
function accuracyTrend(dayAccuracy, today) {
  const stats = dayAccuracy && typeof dayAccuracy === 'object' ? dayAccuracy : {}
  const labels = ['三周前', '两周前', '上周', '本周']
  const out = []
  for (let i = 3; i >= 0; i--) {
    const anchor = shiftDays(today, -7 * i)
    const keys = week.weekSignDays([], anchor).map(function (d) { return d.key })
    let c = 0
    let w = 0
    keys.forEach(function (k) {
      const d = stats[k]
      if (!d) return
      c += Number(d.c) || 0
      w += Number(d.w) || 0
    })
    out.push({
      label: labels[3 - i],
      pct: accuracyPct(c, w),
      c: c,
      w: w,
      isCurrent: i === 0,
    })
  }
  return out
}

// 本周学习进度：本周分钟 / (每日目标 × 7)，封顶 100
function weeklyProgress(dayStats, today, goalMinutes) {
  const report = week.weekReport(dayStats, today)
  const goal = Math.max(1, (goalMinutes || 20) * 7)
  return {
    minutes: report.totalMinutes,
    pct: Math.min(100, Math.round((report.totalMinutes / goal) * 100)),
  }
}

// 连续学习天数：从最近一个「有作答」的日子往回数。
// 今天没学不打断连续（从昨天起算），鼓励「每天来一局」不因当天未学而清零展示。
function dayBefore(dateStr, n) {
  const p = String(dateStr || '').split('-')
  const d = new Date(Number(p[0]), (Number(p[1]) || 1) - 1, Number(p[2]) || 1)
  d.setDate(d.getDate() - (n || 0))
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0')
}

function streakDays(dayAccuracy, today) {
  if (!dayAccuracy || typeof dayAccuracy !== 'object') return 0
  function has(t) {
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

// 按当前教材选择（年级/册别/出版社）筛出科目；publisher=all 时保留全部版本
// 与首页 applyFilter 同语义（rj 版包含 rj54），供学情分析/知识地图复用
function subjectsForTextbook(manifest, textbook) {
  const subs = (manifest && manifest.subjects) || []
  const tb = textbook || { gradeNum: 5, term: 'a', publisher: 'all' }
  return subs.filter(function (s) {
    if (s.gradeNum !== tb.gradeNum || s.term !== tb.term) return false
    if (tb.publisher === 'all') return true
    if (tb.publisher === 'rj') return s.publisherKey === 'rj' || s.publisherKey === 'rj54'
    return s.publisherKey === tb.publisher
  })
}

// 各学科进度：按学科名归并多个出版社版本，取「完成关数最多」的版本作为展示口径
function subjectProgress(subjects, levels) {
  const groups = {}
  const order = []
  ;(subjects || []).forEach(function (sub) {
    const key = sub.name || sub.id || '科目'
    if (!groups[key]) {
      groups[key] = []
      order.push(key)
    }
    groups[key].push(sub)
  })
  const lv = levels || {}
  return order.map(function (name) {
    let best = null
    let bestDone = -1
    groups[name].forEach(function (sub) {
      let done = 0
      ;(sub.units || []).forEach(function (u) {
        const p = lv[sub.id + ':' + u.id]
        if (p && p.completed) done++
      })
      if (done > bestDone) {
        bestDone = done
        best = sub
      }
    })
    const total = (best && best.units ? best.units.length : 0) || 0
    return {
      id: best ? best.id : '',
      name: name,
      emoji: best && best.emoji ? best.emoji : '📚',
      completed: bestDone < 0 ? 0 : bestDone,
      total: total,
      pct: total > 0 ? Math.round((Math.max(0, bestDone) / total) * 100) : 0,
    }
  })
}

// 错因分布：只统计已标记错因的当前错题；未标记不进入分母
function causeDistribution(snaps) {
  const counts = { calc: 0, read: 0, concept: 0, other: 0 }
  Object.keys(snaps || {}).forEach(function (qid) {
    const sn = snaps[qid]
    if (sn && counts[sn.cause] != null) counts[sn.cause]++
  })
  const total = counts.calc + counts.read + counts.concept + counts.other
  if (total <= 0) return []
  return CAUSE_OPTIONS.map(function (c) {
    return {
      id: c.id,
      name: c.name,
      color: c.color,
      n: counts[c.id],
      pct: Math.round((counts[c.id] * 100) / total),
    }
  }).filter(function (c) { return c.n > 0 })
}

// 薄弱知识点：按正确率升序 → 作答次数降序，取 Top N；无 kpStats 时回退到错题本 tag 频次。
// kpStats 新键 `subjectId:tag` 与旧裸键（网页版经云同步写回）并存时按 (科目,考点) 去重、
// 新键优先，避免同一薄弱点在列表里出现两次。只报真薄弱：正确率 <80% 且作答 ≥2 次——
// 已稳考点（≥80%）或只答过 1 次的样本不算薄弱，无薄弱时返回空，advice 走继续闯关分支
function weakPoints(kpStats, snaps, limit) {
  const n = limit || 3
  const byKey = {}
  Object.keys(kpStats || {}).forEach(function (key) {
    const k = kpStats[key] || {}
    const colon = key.indexOf(':')
    const isNewKey = colon > 0
    const tag = isNewKey ? key.slice(colon + 1) : key
    const subjectId = k.s || (isNewKey ? key.slice(0, colon) : '')
    const dedupeKey = subjectId + ':' + tag
    if (byKey[dedupeKey] && byKey[dedupeKey]._newKey) return // 新键已占位，裸键不再覆盖
    const c = Number(k.c) || 0
    const w = Number(k.w) || 0
    byKey[dedupeKey] = {
      tag: tag,
      c: c,
      w: w,
      total: c + w,
      pct: accuracyPct(c, w),
      subjectId: subjectId,
      unitId: k.u || '',
      _newKey: isNewKey,
    }
  })
  const all = Object.keys(byKey).map(function (k) {
    const x = byKey[k]
    delete x._newKey
    return x
  })
  const list = all.filter(function (x) { return x.total >= 2 && x.pct !== null && x.pct < 80 })
  if (all.length > 0) {
    list.sort(function (a, b) {
      if (a.pct !== b.pct) return a.pct - b.pct
      return b.total - a.total
    })
    return list.slice(0, n)
  }
  // 兼容旧档：没有 kpStats 时用当前错题 tag 频次兜底（标注为错题数，不伪造正确率）
  const tagMap = {}
  Object.keys(snaps || {}).forEach(function (qid) {
    const tag = snaps[qid] && snaps[qid].tag
    if (!tag) return
    tagMap[tag] = (tagMap[tag] || 0) + 1
  })
  return Object.keys(tagMap)
    .map(function (tag) {
      return {
        tag: tag,
        c: 0,
        w: tagMap[tag],
        total: tagMap[tag],
        pct: null,
        subjectId: '',
        unitId: '',
        fallback: true,
      }
    })
    .sort(function (a, b) { return b.total - a.total })
    .slice(0, n)
}

// 上次答题正确率：最近一个有作答记录的日期（不晚于今天）
function lastAccuracy(dayAccuracy, today) {
  const stats = dayAccuracy && typeof dayAccuracy === 'object' ? dayAccuracy : {}
  const keys = Object.keys(stats)
    .filter(function (k) { return k <= today })
    .sort()
  for (let i = keys.length - 1; i >= 0; i--) {
    const d = stats[keys[i]]
    const p = accuracyPct(d && d.c, d && d.w)
    if (p !== null) return p
  }
  return null
}

// 智能复习计划：今日待复习 / 全部待复习 / 1 天、3 天、7 天后各多少题 / 到期题按学科分组
function reviewPlan(snaps, today, nameMap) {
  let dueToday = 0
  let due1 = 0
  let due3 = 0
  let due7 = 0
  const bySubject = {}
  const keys = Object.keys(snaps || {})
  keys.forEach(function (qid) {
    const sn = snaps[qid] || {}
    const next = sn.nextReviewAt || ''
    const diff = next ? diffDays(today, next) : 0
    if (!next || diff <= 0) {
      dueToday++
      const sid = sn.subjectId || ''
      bySubject[sid] = (bySubject[sid] || 0) + 1
    } else if (diff === 1) {
      due1++
    } else if (diff <= 3) {
      due3++
    } else if (diff <= 7) {
      due7++
    }
  })
  const subjects = Object.keys(bySubject)
    .map(function (sid) {
      return {
        id: sid,
        label: (nameMap && nameMap[sid]) || sid || '其他',
        n: bySubject[sid],
      }
    })
    .sort(function (a, b) { return b.n - a.n })
  return {
    dueToday: dueToday,
    total: keys.length,
    due1: due1,
    due3: due3,
    due7: due7,
    bySubject: subjects.slice(0, 4),
  }
}

// 知识地图：题库单元 → 考点树 + 掌握状态（已掌握 / 待加强 / 待学习）
function buildKmap(bank, kpStats, subjectId) {
  const stats = kpStats && typeof kpStats === 'object' ? kpStats : {}
  const sid = subjectId || (bank && bank.subjectId) || ''
  return ((bank && bank.units) || []).map(function (u, i) {
    const tags = []
    ;(u.questions || []).forEach(function (q) {
      if (q && q.tag && tags.indexOf(q.tag) < 0) tags.push(q.tag)
    })
    const tagList = tags.map(function (tag) {
      // 双查：新键 `subjectId:tag` 优先；旧裸键仅当其 s 与当前科目一致才采信（防同名考点串科）
      const bare = stats[tag]
      const k = (sid && stats[sid + ':' + tag]) || (bare && sid && bare.s === sid ? bare : {})
      const c = Number(k.c) || 0
      const w = Number(k.w) || 0
      const total = c + w
      const pct = accuracyPct(c, w)
      let state = 'new'
      let stateLabel = '待学习'
      let stateClass = 'kp-new'
      let emoji = '○'
      if (total >= 2 && pct !== null && pct >= 80) {
        state = 'mastered'
        stateLabel = '已掌握'
        stateClass = 'kp-mastered'
        emoji = '✅'
      } else if (total > 0) {
        state = 'weak'
        stateLabel = '待加强'
        stateClass = 'kp-weak'
        emoji = '⚠️'
      }
      return {
        name: tag,
        c: c,
        w: w,
        total: total,
        pct: pct,
        state: state,
        stateLabel: stateLabel,
        stateClass: stateClass,
        emoji: emoji,
      }
    })
    const withData = tagList.filter(function (t) { return t.total > 0 })
    const masteredCount = tagList.filter(function (t) { return t.state === 'mastered' }).length
    const weakCount = tagList.filter(function (t) { return t.state === 'weak' }).length
    const total = tagList.length
    const progressPct = total > 0 ? Math.round((masteredCount / total) * 100) : 0
    // 单元状态：全部考点已掌握 → 已掌握；有薄弱考点 → 待加强；有学过但未全掌握 → 进行中；否则待学习
    let state = 'new'
    let stateLabel = '待学习'
    let stateClass = 'unit-new'
    let cardClass = 'uc-new'
    if (total > 0 && masteredCount === total) {
      state = 'mastered'
      stateLabel = '已掌握'
      stateClass = 'unit-mastered'
      cardClass = 'uc-mastered'
    } else if (weakCount > 0) {
      state = 'weak'
      stateLabel = '待加强'
      stateClass = 'unit-weak'
      cardClass = 'uc-weak'
    } else if (withData.length > 0) {
      state = 'progress'
      stateLabel = '进行中'
      stateClass = 'unit-doing'
      cardClass = 'uc-progress'
    }
    // 主标题用关卡里的具体内容（u.title，如「自然之美」），
    // 「第一单元」这类序号（u.name）退为副标题；题库缺 title / 空白 title / title===name 时回退用 name
    const cleanTitle = (u.title || '').trim()
    const mainName = cleanTitle && cleanTitle !== u.name ? cleanTitle : (u.name || '单元')
    const subName = cleanTitle && cleanTitle !== u.name ? (u.name || '') : ''
    return {
      id: u.id,
      name: mainName,
      title: subName,
      emoji: u.emoji || '📘',
      intro: u.intro || '',
      index: i,
      tags: tagList,
      mastered: masteredCount,
      total: total,
      progressPct: progressPct,
      state: state,
      stateLabel: stateLabel,
      stateClass: stateClass,
      cardClass: cardClass,
    }
  })
}

// AI 推荐补漏：优先挑已解锁单元里正确率最低（<80%）的考点；没有薄弱点时推荐第一个未学考点
function kmapRecommend(units, unlockedIndex) {
  let weakest = null
  units.forEach(function (u, ui) {
    if (ui > unlockedIndex) return
    u.tags.forEach(function (t) {
      if (t.total > 0 && t.pct !== null && t.pct < 80) {
        if (!weakest || t.pct < weakest.pct || (t.pct === weakest.pct && t.total > weakest.total)) {
          weakest = {
            tag: t.name,
            pct: t.pct,
            total: t.total,
            unitIndex: ui,
            unitId: u.id,
            unitName: u.name,
          }
        }
      }
    })
  })
  if (!weakest) {
    for (let ui = 0; ui < units.length && ui <= unlockedIndex; ui++) {
      const u = units[ui]
      const t = u.tags.find(function (x) { return x.total === 0 })
      if (t) {
        weakest = { tag: t.name, pct: null, total: 0, unitIndex: ui, unitId: u.id, unitName: u.name }
        break
      }
    }
  }
  if (!weakest) return null
  const prev = units[weakest.unitIndex - 1]
  return {
    tag: weakest.tag,
    pct: weakest.pct,
    total: weakest.total,
    unitId: weakest.unitId,
    unitIndex: weakest.unitIndex,
    unitName: weakest.unitName,
    prereq: prev
      ? prev.name + (prev.tags.length ? '（' + prev.tags.slice(0, 2).map(function (t) { return t.name }).join('、') + '）' : '')
      : '本单元是起点，先把基础打牢',
  }
}

// 举一反三选题：从题库挑「基础巩固 / 同类变式 / 进阶挑战」三题（同题去重，不足则逐级放宽）
function pickVariantQuestions(bank, snap, qid) {
  if (!bank || !Array.isArray(bank.units) || !snap) return []
  const units = bank.units
  const curIdx = units.findIndex(function (u) { return u.id === snap.unitId })
  const pool = []
  units.forEach(function (u, ui) {
    ;(u.questions || []).forEach(function (q) {
      pool.push({ q: q, unitIndex: ui, unitId: u.id, unitName: u.title || u.name || '单元' })
    })
  })
  const used = {}
  if (qid) used[qid] = true
  // 候选先整体打散再按档位取题：否则每次举一反三都固定抽中题库顺序最靠前的同档题
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    const t = pool[i]
    pool[i] = pool[j]
    pool[j] = t
  }
  function take(pred) {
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
    take(function (it) { return it.unitId === snap.unitId && it.q.tag === snap.tag }) ||
    take(function (it) { return it.unitId === snap.unitId }) ||
    take(function (it) { return it.q.tag === snap.tag })
  const variant =
    take(function (it) { return it.q.tag === snap.tag && it.unitId !== snap.unitId }) ||
    take(function (it) { return it.unitId === snap.unitId }) ||
    take(function (it) { return it.unitId !== snap.unitId })
  const advanced =
    take(function (it) { return curIdx >= 0 && it.unitIndex > curIdx }) ||
    take(function (it) { return it.unitId !== snap.unitId }) ||
    take(function () { return true })
  return [
    basic && Object.assign({}, basic, { label: '基础巩固', emoji: '🌱' }),
    variant && Object.assign({}, variant, { label: '同类变式', emoji: '🔁' }),
    advanced && Object.assign({}, advanced, { label: '进阶挑战', emoji: '🚀' }),
  ].filter(Boolean)
}

// 原题 AI 分析（规则生成，不伪造大模型结果）：按考点 + 已标记错因给出针对性建议
function buildAnalysis(snap) {
  const tag = snap && snap.tag ? snap.tag : '这个知识点'
  const cause = snap && snap.cause
  let text = '这道题考的是「' + tag + '」。'
  if (cause === 'calc') text += '计算时容易在进位、退位或符号上出错，建议算完后再验算一遍。'
  else if (cause === 'read') text += '先把题目中的关键词和单位圈出来，弄清楚问的是什么再动笔。'
  else if (cause === 'concept') text += '把这个概念和相近的概念对比一下，用自己的话复述一遍。'
  else text += '先回顾课本中的相关概念，再一步一步推理，不要急着看答案。'
  return text
}

function causeLabel(cause) {
  return CAUSE_NAME[cause] || ''
}

// 学情页 AI 建议（规则生成）：有薄弱点 → 巩固后变式；正确率偏低 → 先复习；否则继续闯关
function buildAdvice(input) {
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
      text: '先巩固「' + weak[0].tag + '」，再进行变式训练。',
      sub: '这个知识点正确率 ' + weak[0].pct + '%，建议先复习课本，再练 3 道变式题。',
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
      sub: '错题本里有 ' + weak[0].total + ' 道相关错题，复习答对即消灭。',
      cta: '去复习',
      action: 'wrongbook',
    }
  }
  if (accuracy !== null && accuracy < 70) {
    return {
      text: '先复习错题本，把基础打牢。',
      sub: '当前正确率 ' + accuracy + '%，复习答对 5 道就能完成今日任务。',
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

module.exports = {
  CAUSE_OPTIONS: CAUSE_OPTIONS,
  accuracyPct: accuracyPct,
  accuracyTrend: accuracyTrend,
  streakDays: streakDays,
  weeklyProgress: weeklyProgress,
  subjectsForTextbook: subjectsForTextbook,
  subjectProgress: subjectProgress,
  causeDistribution: causeDistribution,
  weakPoints: weakPoints,
  lastAccuracy: lastAccuracy,
  reviewPlan: reviewPlan,
  buildKmap: buildKmap,
  kmapRecommend: kmapRecommend,
  pickVariantQuestions: pickVariantQuestions,
  buildAnalysis: buildAnalysis,
  causeLabel: causeLabel,
  buildAdvice: buildAdvice,
}
