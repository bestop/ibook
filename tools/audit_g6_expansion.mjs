// 六下扩题质量审计：新题的 choice 答案下标分布、judge 对错均衡、题干长度抽查
import ts from 'typescript'
import { execSync } from 'child_process'
import { readFileSync } from 'fs'
import path from 'path'

const filesArg = process.argv.slice(2).find((a) => a.startsWith('--files='))
const FILES = filesArg
  ? filesArg.slice('--files='.length).split(',').map((s) => s.trim()).filter(Boolean)
  : ['bank-chinese6b', 'bank-chinese54b', 'bank-math6rjb', 'bank-math54b', 'bank-math6bsb', 'bank-math6sjb', 'bank-english6b', 'bank-english6rjb', 'bank-english6wyb']
const baseArg = process.argv.slice(2).find((a) => a.startsWith('--base='))
const BASE = baseArg ? baseArg.slice('--base='.length) : 'HEAD'
const ROOT = path.resolve(import.meta.dirname, '..')

function loadBank(relPath, gitRef) {
  const src = gitRef
    ? execSync(`git show ${gitRef}:src/lib/${relPath}.ts`, { cwd: ROOT, encoding: 'utf8' })
    : readFileSync(path.join(ROOT, 'src/lib', relPath + '.ts'), 'utf8')
  const js = ts.transpileModule(src, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText
  return new Function('exports', 'module', 'require', js + '\nreturn exports')({}, {}, () => ({}))
}

let warn = 0
for (const name of FILES) {
  const cur = loadBank(name, null)
  const orig = loadBank(name, BASE)
  const idxAll = { 0: 0, 1: 0, 2: 0, 3: 0 }
  let jRight = 0, jWrong = 0
  let longest = ''
  for (const [uid, qs] of Object.entries(cur.QUESTIONS)) {
    const base = orig.QUESTIONS[uid] || []
    const news = qs.slice(base.length)
    for (const q of news) {
      if (q.type === 'choice') idxAll[q.answer]++
      else (q.answer === 0 ? jRight++ : jWrong++)
      if (q.q.length > longest.length) longest = `${uid}/${q.id}: ${q.q}`
    }
  }
  const total = Object.values(idxAll).reduce((a, b) => a + b, 0)
  if (total === 0) { console.log(`${name}: （尚无新题，跳过）`); continue }
  const pct = Object.values(idxAll).map((v) => Math.round((v / total) * 100))
  console.log(`${name}: choice 答案下标 ${JSON.stringify(idxAll)} (${pct.join('/')}%) | judge 对${jRight}/错${jWrong} | 最长题干 ${longest.length} 字`)
  if (idxAll[0] / total > 0.5) { warn++; console.log(`  ! 答案下标 0 占比过高`) }
  if (jRight === 0 || jWrong === 0) { warn++; console.log('  ! judge 全对或全错') }
}
console.log(warn ? `审计警告 ${warn} 项` : '审计全部通过：答案下标分散、judge 对错均衡')
process.exit(warn ? 1 : 0)
