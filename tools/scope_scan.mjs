// 题库质量体检·超纲扫描（数学数值口径）+ 数学难度启发式统计
//   超纲规则按注册表 gradeNum 逐级收紧，五四学制特例（math5b/math54/math54b）单独放行；
//   输出候选清单供人工复核（不自动改题）。
//   难度启发式：按题干算式步数与概念关键词分 基础/变式/拓展 三档，输出各文件分布。
// 用法: node scripts/qc_scope_scan.mjs
import ts from 'typescript'
import { readFileSync } from 'fs'
import path from 'path'

const ROOT = path.resolve(import.meta.dirname, '..')
const TRANSPILE = { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }

function loadBankFile(rel) {
  const src = readFileSync(path.join(ROOT, 'src/lib', rel + '.ts'), 'utf8')
  const js = ts.transpileModule(src, TRANSPILE).outputText
  return new Function('exports', 'module', 'require', js + '\nreturn exports')({}, {}, () => ({}))
}

// 提取题干中的算式片段；等号右侧视为结果不参与操作数口径
// 返回 { ops, maxOperand, hasDecimal, hasNegativeOperand, hasFrac, exprs }
function analyze(stem) {
  const fragments = stem.match(/[\d(（][\d\s＋+×x*÷/−\-.()（）]*\d\)？?]*/g) || []
  let maxOperand = 0
  const ops = new Set()
  let hasDecimal = false, hasNegativeOperand = false, hasFrac = false
  for (const f0 of fragments) {
    const lhs = f0.split(/[＝=]/)[0]
    if (/\(-\s*\d/.test(lhs)) hasNegativeOperand = true
    if (/\d+\.\d+/.test(lhs)) hasDecimal = true
    if (/\d+\/\d+/.test(lhs)) hasFrac = true
    for (const m of lhs.matchAll(/(\d+(?:\.\d+)?)/g)) maxOperand = Math.max(maxOperand, Number(m[1]))
    for (const m of lhs.matchAll(/[＋+×x*÷/−\-]/g)) ops.add(m[0])
  }
  return { ops, maxOperand, hasDecimal, hasNegativeOperand, hasFrac, exprs: fragments }
}

const MULTI = /两步|综合算式|先算|再算|数量关系|方程|应用题|估算|简便/
const CONCEPT = /口诀|竖式|位值|进位|退位|意义|单位|周长|面积|特征|认识|规律|统计|可能性|体积|容积/

function diffClass(q, a) {
  const steps = (String(q.q).match(/[＋+×x*÷/−－]/g) || []).length
  const text = q.q || ''
  const len = text.length
  if (steps >= 3 || (steps >= 2 && MULTI.test(text) && len > 42)) return '拓展'
  if (steps === 2 || (steps <= 1 && MULTI.test(text)) || (CONCEPT.test(text) && len > 30)) return '变式'
  return '基础'
}

// —— 超纲规则表：按 subject id 判定（空数组=该维度放行）——
function scopeHits(sid, gradeNum, a) {
  const hits = []
  const op = a.ops
  const mul = [...op].some((c) => '×x*'.includes(c))
  const div = op.has('÷') || op.has('/')
  const addsub = [...op].some((c) => '+−-'.includes(c))
  if (gradeNum === 1) {
    if (mul) hits.push('一年级出现乘法')
    if (div) hits.push('一年级出现除法')
    if (a.maxOperand > 100) hits.push(`数值${a.maxOperand}超100`)
    if (a.hasDecimal) hits.push('出现小数')
    if (a.hasNegativeOperand) hits.push('出现负数')
  } else if (gradeNum === 2) {
    if (mul && a.maxOperand > 12) hits.push(`乘法操作数${a.maxOperand}超口诀范围`)
    if (div && (a.maxOperand > 100)) hits.push(`除法操作数${a.maxOperand}超表内`)
    if (addsub && a.maxOperand > 1000) hits.push(`加减数值${a.maxOperand}超千以内`)
    if (a.hasDecimal) hits.push('出现小数')
    if (a.hasFrac) hits.push('出现分数')
    if (a.hasNegativeOperand) hits.push('出现负数')
  } else if (gradeNum === 3) {
    if (mul && a.maxOperand > 999) hits.push(`乘法操作数${a.maxOperand}`)
    if (div && a.maxOperand > 9999) hits.push(`除法被除数${a.maxOperand}`)
    if (addsub && a.maxOperand > 10000) hits.push(`加减数值${a.maxOperand}超万以内`)
    if (a.hasDecimal && /\d+\.\d{2,}/.test(a.exprs.join(' '))) hits.push('小数位数≥2超初步')
    if (a.hasNegativeOperand) hits.push('出现负数')
  } else if (gradeNum === 4) {
    if (mul && a.maxOperand > 9999) hits.push(`乘法操作数${a.maxOperand}`)
    if (a.hasNegativeOperand) hits.push('出现负数')
    // 人教/沪教/苏教四下无小数乘除（北师四下有小数乘法）
    if (/^(math4rjb|math4b|math4sjb)$/.test(sid) && a.hasDecimal && [...op].some((c) => '×x*÷/'.includes(c))) hits.push('四下(人教/沪教/苏教)小数乘除超纲')
  } else if (gradeNum === 5) {
    // math5b(沪教五四五下): 正负数不考四则
    if (sid === 'math5b' && a.hasNegativeOperand) hits.push('沪教五四五下负数四则超纲(红线)')
    if (a.hasNegativeOperand && !['math54', 'math54b'].includes(sid)) hits.push('负数四则(仅五四预备年级放行)')
  }
  return hits
}

// 载入注册表（require shim）
const qsrc = readFileSync(path.join(ROOT, 'src/lib/questions.ts'), 'utf8')
const qjs = ts.transpileModule(qsrc, TRANSPILE).outputText
const subjects = new Function('exports', 'module', 'require', qjs + '\nreturn exports')({}, {}, (spec) => loadBankFile(spec.replace('./', ''))).SUBJECTS

const scopeFlags = []
const optFlags = []
const engFlags = []
const diffStats = {}
const newDiffStats = {}
const NEW_ID = /-(1[1-9]|20)$/
const PAST_RE = /\b(was|were|did|went|saw|ate|came|got|made|took|bought|had)\b/i
const COMP_RE = /\b(bigger|smaller|taller|shorter|longer|faster|slower|older|younger|better|worse|more|most|best)\b/i
let totalMath = 0
for (const s of subjects) {
  if (s.name === '数学') {
    totalMath++
    const units = Array.isArray(s.units) ? s.units : Object.values(s.units)
    const dc = { 基础: 0, 变式: 0, 拓展: 0 }
    const ndc = { 基础: 0, 变式: 0, 拓展: 0 }
    for (const u of units) {
      for (const q of s.questions[u.id] || []) {
        const a = analyze(String(q.q || ''))
        const hits = scopeHits(s.id, s.gradeNum, a)
        for (const h of hits) scopeFlags.push(`${s.id}/${u.id}/${q.id}: ${h} | ${String(q.q).slice(0, 40)}`)
        // 选项携带大数二次口径（仅报数值域类问题，乘除开度仍以题干为准）
        if (q.type === 'choice' && s.gradeNum <= 3) {
          const optMax = Math.max(...(q.options || []).map((o) => [...String(o).matchAll(/\d+/g)].reduce((m, x) => Math.max(m, Number(x)), 0)))
          const limit = s.gradeNum === 1 ? 100 : s.gradeNum === 2 ? 1000 : 100000
          if (Number.isFinite(optMax) && optMax > limit) optFlags.push(`${s.id}/${u.id}/${q.id}: 选项最大数${optMax}超${limit} | ${String(q.q).slice(0, 36)}`)
        }
        dc[diffClass(q, a)]++
        if (NEW_ID.test(String(q.id))) ndc[diffClass(q, a)]++
      }
    }
    diffStats[s.id] = dc
    newDiffStats[s.id] = ndc
  }
  // 低年级英语过去式/比较级快扫
  if (s.name === '英语' && s.gradeNum <= 3) {
    const units = Array.isArray(s.units) ? s.units : Object.values(s.units)
    for (const u of units) {
      for (const q of s.questions[u.id] || []) {
        const text = `${q.q} ${(q.options || []).join(' ')}`
        if (PAST_RE.test(text)) engFlags.push(`${s.id}/${u.id}/${q.id}: 疑似过去式 | ${String(q.q).slice(0, 44)}`)
        else if (COMP_RE.test(text)) engFlags.push(`${s.id}/${u.id}/${q.id}: 疑似比较级/最高级 | ${String(q.q).slice(0, 44)}`)
      }
    }
  }
}

console.log(`数学科目 ${totalMath} 个`)
console.log(`\n== 超纲候选（${scopeFlags.length} 条，待人工复核）==`)
for (const f of scopeFlags) console.log('  ? ' + f)
console.log(`\n== 选项携带大数（${optFlags.length} 条，仅一年级/二年级/三年级上限复检）==`)
for (const f of optFlags.slice(0, 40)) console.log('  ? ' + f)
console.log(`\n== 低年级英语过去式/比较级快扫（${engFlags.length} 条）==`)
for (const f of engFlags.slice(0, 30)) console.log('  ? ' + f)
console.log(`\n== 扩题批次(-11..-20)难度构成（参考口径 6:3:1）==`)
for (const [sid, ndc] of Object.entries(newDiffStats)) {
  const t = ndc.基础 + ndc.变式 + ndc.拓展
  if (!t) continue
  console.log(`${sid.padEnd(12)} 基础${String(ndc.基础).padStart(3)} 变式${String(ndc.变式).padStart(3)} 拓展${String(ndc.拓展).padStart(3)}  (整卷口径: ${diffStats[sid].基础}/${diffStats[sid].变式}/${diffStats[sid].拓展})`)
}
console.log(`\n== 数学全卷难度启发式分布（基础/变式/拓展）==`)
for (const [sid, dc] of Object.entries(diffStats)) {
  const t = dc.基础 + dc.变式 + dc.拓展
  const p = [dc.基础, dc.变式, dc.拓展].map((v) => Math.round((v / t) * 100))
  const skew = p[0] > 75 ? ' ←基础占比偏高' : p[2] < 5 ? ' ←拓展偏少' : ''
  console.log(`${sid.padEnd(12)} 基础${String(dc.基础).padStart(3)} 变式${String(dc.变式).padStart(3)} 拓展${String(dc.拓展).padStart(3)}  (${p.join('/')}%)${skew}`)
}
