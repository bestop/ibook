// 数学题算术机验：从题干解析「a OP b = ？」式计算题，核对 options[answer]
// 覆盖纯算式题；应用题/图形题无法安全解析，由人工抽检兜底
import ts from 'typescript'
import { readFileSync } from 'fs'
import path from 'path'

const filesArg = process.argv.slice(2).find((a) => a.startsWith('--files='))
const FILES = filesArg
  ? filesArg.slice('--files='.length).split(',').map((s) => s.trim()).filter(Boolean)
  : [
      'bank-math', 'bank-math5rj', 'bank-math5bs', 'bank-math5sj',
      'bank-math4', 'bank-math4rj', 'bank-math4bs', 'bank-math4sj',
      'bank-math3', 'bank-math3rj', 'bank-math3bs', 'bank-math3sj',
      'bank-math2', 'bank-math2rj', 'bank-math2bs', 'bank-math2sj',
      'bank-math1', 'bank-math1rj', 'bank-math1bs', 'bank-math1sj',
      'bank-math1b', 'bank-math1rjb', 'bank-math1bsb', 'bank-math1sjb',
      'bank-math6', 'bank-math54', 'bank-math6bs', 'bank-math6sj',
    ]
const ROOT = path.resolve(import.meta.dirname, '..')

function loadBank(name) {
  const src = readFileSync(path.join(ROOT, 'src/lib', name + '.ts'), 'utf8')
  const js = ts.transpileModule(src, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText
  return new Function('exports', 'module', 'require', js + '\nreturn exports')({}, {}, () => ({}))
}

function calc(a, op, b) {
  a = Number(a); b = Number(b)
  switch (op) {
    case '+': return a + b
    case '-': case '−': return a - b
    case '×': case 'x': case '*': return a * b
    case '÷': case '/': return a / b
  }
  return null
}

let checked = 0, bad = 0
for (const name of FILES) {
  const { QUESTIONS } = loadBank(name)
  for (const [uid, qs] of Object.entries(QUESTIONS)) {
    for (const q of qs) {
      if (q.type !== 'choice') continue
      // 形如 「0.4 × 3 = ？」或「12.5 ÷ 0.5 = ？(纯算式)」
      const m = q.q.match(/^\s*([0-9.]+)\s*([+×x*÷/\-−])\s*([0-9.]+)\s*=\s*？/)
      if (!m) continue
      const r = calc(m[1], m[2], m[3])
      if (r === null || !isFinite(r)) continue
      const ans = Number(q.options[q.answer])
      checked++
      const match = Math.abs(ans - r) < 1e-9
      if (!match) {
        bad++
        console.log(`  ✗ ${name}/${uid}/${q.id}: ${q.q} → 计算 ${r}, 标答 ${ans}`)
      }
    }
  }
}
console.log(`算式题机验: ${checked} 道可解析, ${bad} 道答案错误`)
process.exit(bad ? 1 : 0)
