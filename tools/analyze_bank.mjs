// 分析指定 bank 文件：单元、题量、id 规则、tag 集、题型与答案分布
// 用法: node tools/analyze_bank.mjs bank-chinese6,bank-math6,...
import ts from 'typescript'
import { readFileSync } from 'fs'
import path from 'path'

const arg = process.argv[2] || ''
const FILES = arg.split(',').map((s) => s.trim()).filter(Boolean)
const ROOT = path.resolve(import.meta.dirname, '..')

function loadBank(name) {
  const src = readFileSync(path.join(ROOT, 'src/lib', name + '.ts'), 'utf8')
  const js = ts.transpileModule(src, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
  }).outputText
  return new Function('exports', 'module', 'require', js + '\nreturn exports')({}, {}, () => ({}))
}

for (const name of FILES) {
  const { UNITS, QUESTIONS } = loadBank(name)
  console.log(`===== ${name} (${UNITS.length} 单元) =====`)
  let total = 0
  for (const u of UNITS) {
    const qs = QUESTIONS[u.id] || []
    total += qs.length
    const ids = qs.map((q) => q.id)
    const prefixes = [...new Set(ids.map((id) => id.replace(/-?\d+$/, '')))]
    const tags = [...new Set(qs.map((q) => q.tag))]
    const types = {}
    const answers = {}
    let diff = {}
    for (const q of qs) {
      types[q.type] = (types[q.type] || 0) + 1
      if (q.type === 'choice') answers[q.answer] = (answers[q.answer] || 0) + 1
      diff[q.difficulty] = (diff[q.difficulty] || 0) + 1
    }
    console.log(
      `  ${u.id} | ${u.title} | ${qs.length}题 | id:${ids[0]}..${ids[ids.length - 1]} 前缀[${prefixes.join(',')}] | 题型 ${JSON.stringify(types)} | choice答案下标 ${JSON.stringify(answers)} | judge对错 ${qs.filter(q=>q.type==='judge').filter(q=>q.answer===0).length}对/${qs.filter(q=>q.type==='judge').filter(q=>q.answer===1).length}错 | 难度 ${JSON.stringify(diff)}`
    )
    console.log(`    tags: ${tags.join(' | ')}`)
  }
  console.log(`  合计 ${total} 题`)
}
