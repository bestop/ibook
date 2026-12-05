// 题库扩充校验：TS 转译加载 + 与 git 基线逐项比对
// 用法: node tools/check_bank_expansion.mjs [--files=bank-chinese4,bank-math4] [--base=HEAD]
//       不带参数时默认校验五年级上册 8 科（基线 HEAD）
import ts from 'typescript'
import { execSync } from 'child_process'
import { readFileSync } from 'fs'
import path from 'path'

const args = process.argv.slice(2)
const filesArg = args.find((a) => a.startsWith('--files='))
const baseArg = args.find((a) => a.startsWith('--base='))
const FILES = filesArg
  ? filesArg.slice('--files='.length).split(',').map((s) => s.trim()).filter(Boolean)
  : [
      'bank-chinese', 'bank-math', 'bank-english',
      'bank-math5rj', 'bank-math5bs', 'bank-math5sj',
      'bank-english5rj', 'bank-english5wy',
    ]
const BASE = baseArg ? baseArg.slice('--base='.length) : 'HEAD'
const ROOT = path.resolve(import.meta.dirname, '..')

function loadBank(relPath, gitRef) {
  const src = gitRef
    ? execSync(`git show ${gitRef}:src/lib/${relPath}.ts`, { cwd: ROOT, encoding: 'utf8' })
    : readFileSync(path.join(ROOT, 'src/lib', relPath + '.ts'), 'utf8')
  const js = ts.transpileModule(src, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
  }).outputText
  const factory = new Function('exports', 'module', 'require', js + '\nreturn exports')
  return factory({}, {}, () => ({}))
}

let pass = 0, fail = 0, notes = []
function ok(cond, label) {
  if (cond) { pass++ }
  else { fail++; console.log('  ✗ ' + label) }
}
const norm = (s) => String(s || '').replace(/\s+/g, '').trim()

for (const name of FILES) {
  console.log('== ' + name)
  const cur = loadBank(name, null)
  const orig = loadBank(name, BASE)
  ok(JSON.stringify(cur.UNITS) === JSON.stringify(orig.UNITS), name + ': UNITS 数组与基线一致(未改动)')
  ok(JSON.stringify(cur.QUESTIONS) !== undefined, name + ': QUESTIONS 可加载')

  const origQ = orig.QUESTIONS
  let allIds = new Set(), allTexts = new Map(), judgeTemplate = null
  // 从基线取 judge 选项模板与每单元原始 tag 集
  const origTagsByUnit = {}
  for (const [uid, qs] of Object.entries(origQ)) {
    origTagsByUnit[uid] = new Set(qs.map(q => q.tag))
    qs.forEach(q => { if (q.type === 'judge') judgeTemplate = JSON.stringify(q.options) })
  }
  let totalOrig = 0, totalNew = 0
  for (const [uid, qs] of Object.entries(cur.QUESTIONS)) {
    const base = origQ[uid] || []
    totalOrig += base.length
    totalNew += qs.length - base.length
    ok(qs.length === base.length + 10, `${name}/${uid}: 数量 ${base.length}+10=${qs.length}`)
    // 前 N 题逐字未动
    let unchanged = true
    for (let i = 0; i < base.length; i++) {
      if (JSON.stringify(qs[i]) !== JSON.stringify(base[i])) { unchanged = false; break }
    }
    ok(unchanged, `${name}/${uid}: 原 ${base.length} 题逐字未动`)
    // id 前缀与续排
    const prefix = (base[0] && base[0].id || '').replace(/-?\d+$/, '')
    const maxNum = Math.max(0, ...base.map(q => parseInt((q.id || '').match(/(\d+)$/)?.[1] || '0', 10)))
    for (let i = base.length; i < qs.length; i++) {
      const q = qs[i]
      const n = maxNum + i - base.length + 1
      ok(q.id === `${prefix}${n}` || q.id === `${prefix}-${n}`, `${name}/${q.id}: id 应为 ${prefix}-${n}（续排）`)
      ok(!allIds.has(q.id), `${name}: id 重复 ${q.id}`)
      allIds.add(q.id)
      ok(['choice', 'judge'].includes(q.type), `${name}/${q.id}: type 合法`)
      ok(origTagsByUnit[uid] && origTagsByUnit[uid].has(q.tag), `${name}/${q.id}: tag「${q.tag}」属本单元既有 tag`)
      ok(typeof q.explain === 'string' && q.explain.trim().length >= 5, `${name}/${q.id}: explain 有效`)
      const key = norm(q.q)
      if (allTexts.has(key)) ok(false, `${name}: 题干重复 ${q.id} ↔ ${allTexts.get(key)}`)
      allTexts.set(key, q.id)
      if (q.type === 'judge') {
        ok(JSON.stringify(q.options) === judgeTemplate, `${name}/${q.id}: judge 选项与文件模板一致`)
        ok(q.answer === 0 || q.answer === 1, `${name}/${q.id}: judge answer 合法`)
      } else {
        ok(Array.isArray(q.options) && q.options.length >= 3 && new Set(q.options).size === q.options.length, `${name}/${q.id}: 选项互不相同`)
        ok(Number.isInteger(q.answer) && q.answer >= 0 && q.answer < q.options.length, `${name}/${q.id}: answer 越界`)
      }
      ok(!/[\u{1F300}-\u{1FAFF}\u{2700}-\u{27BF}]/u.test(q.q + q.explain), `${name}/${q.id}: 无 emoji`)
    }
  }
  console.log(`  (${name}: 原 ${totalOrig} 题 + 新 ${totalNew} 题 = ${totalOrig + totalNew})`)
}

console.log(`\n结果: ${pass} 通过, ${fail} 失败`)
process.exit(fail ? 1 : 0)
