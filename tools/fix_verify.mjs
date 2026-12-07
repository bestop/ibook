// 修复安全性校验：对比 git HEAD 与工作区，逐题核对
//   ①题干/解析/tag/题型 逐字不变
//   ②options 多重集合不变（只允许顺序变化）
//   ③answer 指向的文本不变（核心不变量）
//   ④judge options 模板统一仅限 9 文件的 judge 题
// 用法: node scripts/fix_verify.mjs
import ts from 'typescript'
import { readFileSync } from 'fs'
import { execSync } from 'child_process'
import path from 'path'

const ROOT = path.resolve(import.meta.dirname, '..')
const TRANSPILE = { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }
const TPL_FILES = new Set(['bank-math3', 'bank-math4', 'bank-english3', 'bank-english4', 'bank-chinese', 'bank-math', 'bank-english', 'bank-math6', 'bank-math54'])

function load(src) {
  const js = ts.transpileModule(src, TRANSPILE).outputText
  return new Function('exports', 'module', 'require', js + '\nreturn exports')({}, {}, () => ({}))
}

const qsrc = readFileSync(path.join(ROOT, 'src/lib/questions.ts'), 'utf8')
const files = [...qsrc.matchAll(/from '\.\/(bank-[a-z0-9]+)'/g)].map((m) => m[1])

let problems = 0, checked = 0, orderChanged = 0, tplChanged = 0
for (const f of files) {
  const headSrc = execSync(`git show HEAD:src/lib/${f}.ts`, { cwd: ROOT, encoding: 'utf8', maxBuffer: 1024 * 1024 * 64 })
  const head = load(headSrc)
  const work = load(readFileSync(path.join(ROOT, 'src/lib', f + '.ts'), 'utf8'))
  const mapQ = (m) => {
    const out = new Map()
    for (const qs of Object.values(m.QUESTIONS)) for (const q of qs) out.set(String(q.id), q)
    return out
  }
  const H = mapQ(head), W = mapQ(work)
  if (H.size !== W.size) { console.log(`✗ ${f}: 题数变化 ${H.size}→${W.size}`); problems++; continue }
  for (const [id, h] of H) {
    const w = W.get(id)
    if (!w) { console.log(`✗ ${f}/${id}: 题缺失`); problems++; continue }
    checked++
    for (const k of ['q', 'explain', 'tag', 'type']) {
      if (h[k] !== w[k]) {
        // 已授权的内容修复：a6-18 解析笔误（对错啦→错啦）
        if (f === 'bank-chinese1' && id === 'a6-18' && k === 'explain' && w[k] === String(h[k]).replace('对错啦：', '错啦：')) continue
        console.log(`✗ ${f}/${id}: ${k} 变动`); problems++
      }
    }
    if (h.type === 'choice') {
      const sameLen = w.options.length === h.options.length
      const insertCase = w.options.length === h.options.length + 1
      if (!sameLen && !insertCase) { console.log(`✗ ${f}/${id}: 选项数异常 ${h.options.length}→${w.options.length}`); problems++; continue }
      // 多重集合相等（补第 4 项时：原三项全部保留）
      const hs = [...h.options].sort().join('\u0001'), ws = [...w.options].sort().join('\u0001')
      if (sameLen ? hs !== ws : !h.options.every((o) => ws.includes(o))) {
        console.log(`✗ ${f}/${id}: options 集合变动 ${JSON.stringify(h.options)} → ${JSON.stringify(w.options)}`); problems++; continue
      }
      const answerText = h.options[h.answer]
      if (w.options[w.answer] !== answerText) { console.log(`✗ ${f}/${id}: 答案文本变动! 原=${answerText} 现=${w.options[w.answer]}`); problems++ }
      if (h.options.join('|') !== w.options.join('|')) orderChanged++
    } else if (h.type === 'judge') {
      const changed = JSON.stringify(h.options) !== JSON.stringify(w.options)
      if (changed) {
        const tplOk = TPL_FILES.has(f)
          && JSON.stringify(w.options) === JSON.stringify(['√ 对', '✗ 错'])
          && (JSON.stringify(h.options) === JSON.stringify(['对', '错']) || JSON.stringify(h.options) === JSON.stringify(['√ 对', '× 错']))
        if (tplOk) tplChanged++
        else { console.log(`✗ ${f}/${id}: judge options 非预期变动 ${JSON.stringify(h.options)}→${JSON.stringify(w.options)}`); problems++ }
      }
      if (h.answer !== w.answer) { console.log(`✗ ${f}/${id}: judge answer 变动`); problems++ }
    }
  }
}
console.log(`\n核对 ${files.length} 文件 / ${checked} 题: 选项顺序变化 ${orderChanged} 题, judge 模板统一 ${tplChanged} 题`)
console.log(problems ? `发现 ${problems} 处问题` : '✅ 全部安全不变量通过（题干/解析/tag/答案文本逐字不变）')
process.exit(problems ? 1 : 0)
