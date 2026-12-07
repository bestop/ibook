// 逐单元核查新题(-11..-20)的 choice 答案下标分布：每单元 0-3 是否都出现、同下标是否 ≤3
// 用法: node tools/check_unit_answer_spread.mjs bank-math2b,bank-math3b,...（逗号分隔文件名，不带扩展名）
import ts from 'typescript'
import { readFileSync } from 'fs'
import path from 'path'

const ROOT = path.resolve(import.meta.dirname, '..')
if (!process.argv[2]) {
  console.error('用法: node tools/check_unit_answer_spread.mjs bank-math2b,bank-math3b,... [--all]')
  console.error('  --all: 检查全部 choice 题（适用于 qN 编号体系的五四制文件 math3/math4/english3/english4）')
  process.exit(2)
}
const files = process.argv[2].split(',')
const ALL = process.argv.includes('--all')
const NEW_RE = /-(1[1-9]|20)$/

function load(name) {
  const src = readFileSync(path.join(ROOT, 'src/lib', name + '.ts'), 'utf8')
  const js = ts.transpileModule(src, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText
  return new Function('exports', 'module', 'require', js + '\nreturn exports')({}, {}, () => ({}))
}

let badUnits = 0
for (const name of files) {
  const { QUESTIONS } = load(name)
  // qN 编号体系文件（如五四制 math3/math4/english3/english4）无 -11..-20 后缀，自动回退全量口径
  const hasNewIds = Object.values(QUESTIONS).some((qs) => qs.some((q) => NEW_RE.test(q.id)))
  const scopeAll = ALL || !hasNewIds
  for (const [uid, qs] of Object.entries(QUESTIONS)) {
    const news = qs.filter((q) => q.type === 'choice' && (scopeAll || NEW_RE.test(q.id)))
    const cnt = { 0: 0, 1: 0, 2: 0, 3: 0 }
    for (const q of news) cnt[q.answer]++
    const missing = [0, 1, 2, 3].filter((i) => cnt[i] === 0)
    const bound = Math.max(3, Math.ceil(news.length / 4)) // 7~8 题批上限 3；全量 15~16 题单元上限 4
    const over = [0, 1, 2, 3].filter((i) => cnt[i] > bound)
    if (missing.length || over.length) {
      badUnits++
      console.log(`✗ ${name}/${uid}: 下标分布 ${JSON.stringify(cnt)}${missing.length ? ' 缺' + missing.join(',') : ''}${over.length ? ' 超' + over.join(',') : ''}`)
    }
  }
}
console.log(badUnits ? `发现 ${badUnits} 个单元分布不合规` : `全部单元：0-3 全出现且同下标≤${ALL ? '自适应上限' : '3'}`)
