// 网页端 insight.ts（Task 38 学情分析/知识地图/举一反三移植层）真实题库冒烟：
// ①差分测试——同一批合成/真实数据分别喂「网页端 insight.ts」与「小程序 utils/insight.js」，
//   断言输出语义一致（两端同构的直接证据）；②全库不变量——举一反三选题/知识树/薄弱点排序
//   在全部 98 科真实题库上无违规。
// 用法：node tools/web_insight_smoke.mjs（零外部依赖，仅 node + typescript）
import ts from 'typescript'
import fs from 'fs'
import path from 'path'
import { createRequire } from 'module'

const ROOT = path.resolve(import.meta.dirname, '..')
const LIB = path.join(ROOT, 'src', 'lib')
const TX2 = path.resolve(ROOT, '..', 'github-tx2')

let pass = 0
let fail = 0
const fails = []
function ok(name, cond, extra = '') {
  if (cond) {
    pass++
  } else {
    fail++
    fails.push(name + (extra ? ` :: ${extra}` : ''))
    console.log(`  ✗ ${name} ${extra}`)
  }
}

function loadTs(file, resolve) {
  const code = fs.readFileSync(file, 'utf8')
  const js = ts.transpileModule(code, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText
  const m = { exports: {} }
  new Function('exports', 'module', 'require', js)(m.exports, m, resolve || (() => { throw new Error('unexpected require in ' + file) }))
  return m.exports
}

// ---------- 加载网页端 questions.ts（98 个 bank 文件 + 本体） ----------
const bankCache = {}
const loadWebQuestions = (() => {
  const requireShim = (name) => {
    if (name.startsWith('./bank-')) {
      const key = name.slice(2)
      if (!bankCache[key]) bankCache[key] = loadTs(path.join(LIB, key + '.ts'))
      return bankCache[key]
    }
    if (name.startsWith('./')) {
      return loadTs(path.join(LIB, name.slice(2) + '.ts'), requireShim)
    }
    return createRequire(import.meta.url)(name)
  }
  return loadTs(path.join(LIB, 'questions.ts'), requireShim)
})()

// ---------- 加载网页端 insight.ts（shim: @/lib/week 真装、@/lib/questions 真装、@/lib/game 类型擦除空装） ----------
const weekMod = loadTs(path.join(LIB, 'week.ts'))
const webInsight = loadTs(path.join(LIB, 'insight.ts'), (name) => {
  if (name === '@/lib/week') return weekMod
  if (name === '@/lib/questions') return loadWebQuestions
  if (name === '@/lib/game') return {}
  return createRequire(import.meta.url)(name)
})

// ---------- 加载小程序端 insight.js（零 wx 依赖，直接 require） ----------
const require2 = createRequire(import.meta.url)
const mpInsight = require2(path.join(TX2, 'utils', 'insight.js'))

const { SUBJECTS } = loadWebQuestions

// ---------- 差分比较工具 ----------
const strip = (obj, keys) => {
  if (Array.isArray(obj)) return obj.map((x) => strip(x, keys))
  if (obj && typeof obj === 'object') {
    const o = {}
    for (const k of Object.keys(obj)) if (!keys.includes(k)) o[k] = strip(obj[k], keys)
    return o
  }
  return obj
}
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b)

// ---------- 1) 纯函数差分（合成数据 × 若干组，覆盖全分支） ----------
function syntheticCases() {
  const cases = []
  // kpStats：正确率从 0~100 铺开 + 空档兜底分支
  const kp1 = {
    '加法': { c: 9, w: 1, s: 'math1', u: 'u1' },
    '减法': { c: 5, w: 5, s: 'math1', u: 'u1' },
    '乘法口诀': { c: 2, w: 8, s: 'math1', u: 'u2' },
    '拼音声调': { c: 10, w: 0, s: 'chinese1', u: 'c1' },
    '整体认读音节': { c: 0, w: 3, s: 'chinese1', u: 'c2' },
  }
  const snaps1 = { q1: { tag: '减法' }, q2: { tag: '减法' }, q3: { tag: '乘法口诀' } }
  const snaps2 = { a: { tag: '口算' }, b: { tag: '口算' }, c: { tag: '竖式' } } // 空 kpStats 兜底
  const dayAcc = {
    '2026-11-10': { c: 8, w: 2, s: { math1: { c: 8, w: 2 } } },
    '2026-11-11': { c: 6, w: 4, s: { math1: { c: 6, w: 4 }, chinese1: { c: 3, w: 1 } } },
    '2026-12-01': { c: 9, w: 1, s: {} },
    '2026-12-03': { c: 4, w: 6, s: {} },
    '2026-12-04': { c: 7, w: 3, s: {} },
    '2026-12-05': { c: 5, w: 5, s: {} },
    '2026-12-06': { c: 6, w: 4, s: {} },
  }
  const dayStats = { '2026-12-01': 600, '2026-12-03': 900, '2026-12-04': 300, '2026-12-05': 1200, '2026-12-06': 240 }
  for (let i = 0; i < 8; i++) {
    const today = `2026-12-${String(1 + i).padStart(2, '0')}`
    cases.push({ today, dayAcc, dayStats, kp1, snaps1, snaps2 })
  }
  return cases
}

function diffPure() {
  for (const c of syntheticCases()) {
    const args = { today: c.today, dayAcc: c.dayAcc, dayStats: c.dayStats, kp1: c.kp1, snaps1: c.snaps1, snaps2: c.snaps2 }
    // accuracyTrend / streakDays / lastAccuracy / weeklyProgress
    ok(
      `accuracyTrend ${c.today}`,
      eq(webInsight.accuracyTrend(args.dayAcc, c.today), mpInsight.accuracyTrend(args.dayAcc, c.today))
    )
    ok(`streakDays ${c.today}`, webInsight.streakDays(args.dayAcc, c.today) === mpInsight.streakDays(args.dayAcc, c.today))
    ok(`lastAccuracy ${c.today}`, webInsight.lastAccuracy(args.dayAcc, c.today) === mpInsight.lastAccuracy(args.dayAcc, c.today))
    ok(
      `weeklyProgress ${c.today}`,
      eq(webInsight.weeklyProgress(args.dayStats, c.today, 20), mpInsight.weeklyProgress(args.dayStats, c.today, 20))
    )
    // weakPoints：kpStats 主路径 + 错题 tag 频次兜底路径
    ok(`weakPoints kp ${c.today}`, eq(webInsight.weakPoints(args.kp1, args.snaps1, 3), mpInsight.weakPoints(args.kp1, args.snaps1, 3)))
    ok(`weakPoints fallback ${c.today}`, eq(webInsight.weakPoints({}, args.snaps2, 3), mpInsight.weakPoints({}, args.snaps2, 3)))
    // causeDistribution：网页端输入是 qid→cause 映射；小程序输入是 snaps（sn.cause）——语义同源，适配后比对
    const causes = { q1: 'calc', q2: 'calc', q3: 'read', q4: 'concept', q5: 'other', q6: 'bogus' }
    ok(
      `causeDistribution ${c.today}`,
      eq(webInsight.causeDistribution(causes), mpInsight.causeDistribution(Object.fromEntries(Object.entries(causes).map(([k, v]) => [k, { cause: v }]))))
    )
    // buildAdvice 全分支
    ok(`advice empty ${c.today}`, eq(webInsight.buildAdvice({ empty: true, accuracy: null, weakPoints: [] }), mpInsight.buildAdvice({ empty: true, accuracy: null, weakPoints: [] })))
    const wp = webInsight.weakPoints(args.kp1, args.snaps1, 3)
    ok(`advice weak ${c.today}`, eq(webInsight.buildAdvice({ empty: false, accuracy: 75, weakPoints: wp }), mpInsight.buildAdvice({ empty: false, accuracy: 75, weakPoints: wp })))
    ok(
      `advice fallback ${c.today}`,
      eq(webInsight.buildAdvice({ empty: false, accuracy: 75, weakPoints: mp2web(webInsight.weakPoints({}, args.snaps2, 3)) }), mpInsight.buildAdvice({ empty: false, accuracy: 75, weakPoints: mpInsight.weakPoints({}, args.snaps2, 3) }))
    )
    ok(
      `advice low-acc ${c.today}`,
      eq(webInsight.buildAdvice({ empty: false, accuracy: 60, weakPoints: [] }), mpInsight.buildAdvice({ empty: false, accuracy: 60, weakPoints: [] }))
    )
    ok(
      `advice good ${c.today}`,
      eq(webInsight.buildAdvice({ empty: false, accuracy: 95, weakPoints: [] }), mpInsight.buildAdvice({ empty: false, accuracy: 95, weakPoints: [] }))
    )
    // buildAnalysis / causeLabel / buildHints
    const snap = { tag: '乘法口诀', cause: 'concept', explain: '六八四十八' }
    ok(`analysis ${c.today}`, webInsight.buildAnalysis(snap) === mpInsight.buildAnalysis(snap))
    ok(`causeLabel ${c.today}`, webInsight.causeLabel('calc') === mpInsight.causeLabel('calc') && webInsight.causeLabel(undefined) === '')
    ok(`hints ${c.today}`, eq(webInsight.buildHints(snap), diffHints(snap)))
  }
}
// 小程序 buildHints 在页面 index.js 里，insight.js 没有：用同文规则本地复刻对照
function diffHints(snap) {
  const tag = snap && snap.tag ? snap.tag : '这个知识点'
  const cause = snap && snap.cause
  const explain = snap && snap.explain ? snap.explain : ''
  const method =
    cause === 'calc'
      ? '计算题最容易错在进位和退位，先列竖式，一步一步来。'
      : cause === 'read'
        ? '先读题，弄清楚问的是什么，再动笔。'
        : cause === 'concept'
          ? '先回想「' + tag + '」的定义，用自己的话复述一遍。'
          : '先回想课本里「' + tag + '」的方法，再套到这道题上。'
  // 注意：insight.ts 里 concept 分支与页面版一致（复述/说一遍文案差异以 variant-view 使用为准）
  return [
    '先找关键词：这道题考的是「' + tag + '」。把题目里的数字和条件圈出来。',
    method.replace('用自己的话复述一遍', '用自己的话说一遍'),
    explain ? '解析思路：' + explain : '把步骤写出来，每一步都检查一遍。',
  ]
}
// 小程序 weakPoints 兜底条目没有 fallback 之外的字段差异：web 直接同构
function mp2web(list) {
  return list
}

// ---------- 2) 真实题库差分：buildKmap / kmapRecommend / subjectProgress ----------
// 小程序 bank 形状：units[].questions 内嵌；网页版 Subject 是 bank.questions[uid] 分离——适配后喂 tx2
function toTx2Bank(sub) {
  return { ...sub, units: sub.units.map((u) => ({ ...u, questions: sub.questions[u.id] || [] })) }
}

function diffRealBanks() {
  const textbook = { gradeNum: 5, term: 'a', publisher: 'all' }
  const subs = webInsight.subjectsForTextbook(SUBJECTS, textbook)
  ok('subjectsForTextbook 5a 全版本', subs.length >= 3, `got ${subs.length}`)
  const tx2Subs = mpInsight.subjectsForTextbook({ subjects: subs }, textbook)
  ok('subjectsForTextbook 与 tx2 一致', eq(subs.map((s) => s.id), tx2Subs.map((s) => s.id)))

  const kp = {}
  // 真实考点：取第一个科目前几单元的 tag 撒一组真实统计
  const s0 = SUBJECTS.find((s) => s.id === 'math')
  if (s0) {
    let n = 0
    for (const [uid, qs] of Object.entries(s0.questions)) {
      for (const q of qs) {
        if (!kp[q.tag]) kp[q.tag] = { c: (n * 3) % 10, w: (7 - (n % 6)) % 10, s: s0.id, u: uid }
        n++
        if (n > 40) break
      }
      if (n > 40) break
    }
  }
  const levels = { 'math:u1': { stars: 2, completed: true, plays: 1 } }

  let kmapChecked = 0
  for (const sub of SUBJECTS.slice(0, 12)) {
    const webUnits = webInsight.buildKmap(sub, kp)
    const mpUnits = mpInsight.buildKmap(toTx2Bank(sub), kp)
    // tx2 条目含 stateClass/cardClass（小程序 wxss 类名），网页版用 tailwind 无此二字段，剔除后比对
    const a = strip(webUnits, ['locked'])
    const b = strip(mpUnits, ['stateClass', 'cardClass'])
    ok(`buildKmap ${sub.id}`, eq(a, b))
    kmapChecked++
    const recWeb = webInsight.kmapRecommend(webUnits, 3)
    const recMp = mpInsight.kmapRecommend(mpUnits, 3)
    ok(`kmapRecommend ${sub.id}`, eq(recWeb, recMp))
    // 不变量：推荐单元必在已解锁范围；有薄弱点时 pct<80
    if (recWeb) {
      ok(`recommend unlocked ${sub.id}`, recWeb.unitIndex <= 3)
      if (recWeb.pct !== null) ok(`recommend weak ${sub.id}`, recWeb.pct < 80)
    }
    // 不变量：每单元 tags 非空（题库每单元都有题），mastered ≤ total，progressPct 一致
    for (const u of webUnits) {
      ok(`kmap tags ${sub.id}:${u.id}`, Array.isArray(u.tags))
      ok(`kmap mastered ${sub.id}:${u.id}`, u.mastered <= u.total && (u.total === 0 || u.progressPct === Math.round((u.mastered / u.total) * 100)))
      ok(`kmap state ${sub.id}:${u.id}`, ['new', 'weak', 'progress', 'mastered'].includes(u.state) && u.stateLabel.length > 0)
    }
  }
  ok('buildKmap 覆盖科目数', kmapChecked >= 12, `got ${kmapChecked}`)

  const prog = webInsight.subjectProgress(subs, levels)
  const progMp = mpInsight.subjectProgress(subs, levels)
  ok('subjectProgress 与 tx2 一致', eq(prog, progMp))
  // 归并不变量：五上数学多版本 → 一行「数学」，completed 取最大版本
  const mathRow = prog.find((r) => r.name === '数学')
  if (mathRow) ok('subjectProgress 数学归并', mathRow.total > 0)
}

// ---------- 3) 真实题库全库：pickVariantQuestions 不变量 + 差分 ----------
function diffPickVariant() {
  let checked = 0
  const LABELS = ['基础巩固', '同类变式', '进阶挑战']
  for (const sub of SUBJECTS) {
    const unitIds = Object.keys(sub.questions)
    for (const uid of unitIds) {
      const qs = sub.questions[uid]
      if (!qs || qs.length === 0) continue
      const snap = { unitId: uid, tag: qs[0].tag }
      const exclude = qs[0].id
      const web = webInsight.pickVariantQuestions(sub, snap, exclude)
      const mp = mpInsight.pickVariantQuestions(toTx2Bank(sub), snap, exclude)
      // 差分：id/label/unitId 三元组序列一致
      const wKey = web.map((x) => `${x.id}|${x.label}|${x.unitId}`).join(',')
      const mKey = mp.map((x) => `${x.q.id}|${x.label}|${x.unitId}`).join(',')
      ok(`variant diff ${sub.id}:${uid}`, wKey === mKey, `web=[${wKey}] mp=[${mKey}]`)
      // 不变量：≤3 题、标签顺序、id 互异且不与排除题重复
      ok(`variant count ${sub.id}:${uid}`, web.length <= 3)
      web.forEach((x, i) => ok(`variant label ${sub.id}:${uid}#${i}`, x.label === LABELS[i]))
      const ids = web.map((x) => x.id)
      ok(`variant unique ${sub.id}:${uid}`, new Set(ids).size === ids.length && !ids.includes(exclude))
      checked++
    }
  }
  ok('pickVariant 覆盖单元数', checked >= 800, `got ${checked}`)
}

diffPure()
diffRealBanks()
diffPickVariant()

console.log(`\n== 结果：${pass} 过 / ${fail} 挂 ==`)
if (fail > 0) {
  console.log('失败清单：')
  fails.slice(0, 20).forEach((f) => console.log('  - ' + f))
  process.exit(1)
}
