// 六年级 4 版数学算式机验（分数增强版）：
// 从题干解析「a OP b =」式纯计算题（支持整数 / 小数 / 分数 / 负数带括号形式如 (-2) × 3 =），
// 核对 options[answer] 与精确值（分数按精确分数比较，避免浮点误差）。
// 应用题、图形题、百分数题无法安全解析，由人工抽检兜底。
import ts from 'typescript'
import { readFileSync } from 'fs'
import path from 'path'

const filesArg = process.argv.slice(2).find((a) => a.startsWith('--files='))
const FILES = filesArg
  ? filesArg.slice('--files='.length).split(',').map((s) => s.trim()).filter(Boolean)
  : ['bank-math6rjb', 'bank-math54b', 'bank-math6bsb', 'bank-math6sjb']
const ROOT = path.resolve(import.meta.dirname, '..')

function loadBank(name) {
  const src = readFileSync(path.join(ROOT, 'src/lib', name + '.ts'), 'utf8')
  const js = ts.transpileModule(src, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText
  return new Function('exports', 'module', 'require', js + '\nreturn exports')({}, {}, () => ({}))
}

// 精确分数（分母恒为正，否则负数除法会出现 -9/-1 这类未归一化形式）
function gcd(a, b) { return b ? gcd(b, a % b) : a }
function frac(n, d = 1) { if (d < 0) { n = -n; d = -d } const g = gcd(Math.abs(n), Math.abs(d)) || 1; return [n / g, d / g] }
function fAdd(a, b) { return frac(a[0] * b[1] + b[0] * a[1], a[1] * b[1]) }
function fSub(a, b) { return frac(a[0] * b[1] - b[0] * a[1], a[1] * b[1]) }
function fMul(a, b) { return frac(a[0] * b[0], a[1] * b[1]) }
function fDiv(a, b) { return frac(a[0] * b[1], a[1] * b[0]) }

function parseNum(tok) {
  // '3' | '0.5' | '3/4'
  if (tok.includes('/')) {
    const [a, b] = tok.split('/').map(Number)
    if (!b) return null
    return frac(a, b)
  }
  const v = Number(tok)
  if (Number.isNaN(v)) return null
  // 小数转精确分数
  const s = String(v)
  if (s.includes('.')) {
    const dec = s.split('.')[1].length
    return frac(Math.round(v * 10 ** dec), 10 ** dec)
  }
  return frac(v)
}

function calc(x, op, y) {
  switch (op) {
    case '+': return fAdd(x, y)
    case '-': case '−': return fSub(x, y)
    case '×': case 'x': case '*': return fMul(x, y)
    case '÷': case '/': return y[0] === 0 ? null : fDiv(x, y)
  }
  return null
}

function eq(a, b) { return a[0] === b[0] && a[1] === b[1] }

// 形如「A OP B = ？ / ? / （ ）」的纯算式（允许末尾接空格/句号）；
// 先去括号化简「(-2)」→「-2」，支持负数（六下有理数）
function normalizeStem(stem) {
  return stem
    .replace(/（/g, '(').replace(/）/g, ')')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/\((-?\d+(?:\.\d+)?(?:\/\d+)?)\)/g, '$1')
}
const STEM = /^\s*(-?\d+(?:\.\d+)?(?:\/\d+)?)\s*([+×x*÷\-−])\s*(-?\d+(?:\.\d+)?(?:\/\d+)?)\s*=\s*[(（]?\s*[？?）)]*\s*[。.]?\s*$/

let checked = 0, bad = 0
for (const name of FILES) {
  const { QUESTIONS } = loadBank(name)
  for (const [uid, qs] of Object.entries(QUESTIONS)) {
    for (const q of qs) {
      if (q.type !== 'choice') continue
      const m = normalizeStem(q.q).match(STEM)
      if (!m) continue
      const x = parseNum(m[1]); const y = parseNum(m[3])
      if (!x || !y) continue
      const r = calc(x, m[2], y)
      if (!r || r[1] === 0 || !isFinite(r[0])) continue
      checked++
      const ansTok = String(q.options[q.answer]).trim().replace(/（|）|\(|\)|\s|。/g, '')
      const ans = parseNum(ansTok)
      if (!ans || !eq(r, ans)) {
        bad++
        const pretty = r[1] === 1 ? String(r[0]) : `${r[0]}/${r[1]}`
        console.log(`  ✗ ${name}/${uid}/${q.id}: ${q.q.trim()} → 正确 ${pretty}, 标答 ${q.options[q.answer]}`)
      }
    }
  }
}
console.log(`六年级算式题机验(分数/负数增强): ${checked} 道可解析, ${bad} 道答案错误`)
process.exit(bad ? 1 : 0)
