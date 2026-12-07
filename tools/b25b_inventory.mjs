// 二~五年级下册 32 个 bank 文件扩题前清单：单元 key、id 前缀、tags、judge 模板、文件样式、头注释行
// 用法: node tools/b25b_inventory.mjs（无参数；扩题前结构勘察，后续轮次改 FILES 即可复用）
import ts from 'typescript'
import { readFileSync } from 'fs'
import path from 'path'

const ROOT = path.resolve(import.meta.dirname, '..')
const FILES = []
for (const g of [2, 3, 4, 5]) {
  FILES.push(
    'bank-chinese' + g + 'b',
    'bank-math' + g + 'b', 'bank-math' + g + 'rjb', 'bank-math' + g + 'bsb', 'bank-math' + g + 'sjb',
    'bank-english' + g + 'b', 'bank-english' + g + 'rjb', 'bank-english' + g + 'wyb',
  )
}

function loadBank(name) {
  const src = readFileSync(path.join(ROOT, 'src/lib', name + '.ts'), 'utf8')
  const js = ts.transpileModule(src, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText
  return new Function('exports', 'module', 'require', js + '\nreturn exports')({}, {}, () => ({}))
}

let totalUnits = 0, totalQ = 0
for (const name of FILES) {
  const src = readFileSync(path.join(ROOT, 'src/lib', name + '.ts'), 'utf8')
  const { UNITS, QUESTIONS } = loadBank(name)
  totalUnits += UNITS.length
  const headerLine = src.split('\n').find((l) => l.includes('10 题') && l.trim().startsWith('//')) || '(未找到每关10题头注释)'
  // 样式检测：Record 单行（  <uid>: [ ）还是 const 分单元
  const singleStyle = UNITS.every((u) => src.includes(`  ${u.id}: [`))
  const constStyle = UNITS.some((u) => src.includes(`const ${u.id}: RawQuestion[] = [`))
  // judge 模板：文件中最后一个 judge 题的 options
  let judgeTpl = null
  for (const qs of Object.values(QUESTIONS)) {
    for (const q of qs) if (q.type === 'judge') judgeTpl = JSON.stringify(q.options)
  }
  const lines = UNITS.map((u) => {
    const qs = QUESTIONS[u.id] || []
    totalQ += qs.length
    const ids = qs.map((q) => q.id)
    const prefix = ids[0].replace(/-\d+$/, '')
    const tags = [...new Set(qs.map((q) => q.tag))].join('/')
    const lastId = ids[ids.length - 1]
    return `    ${u.id}→${prefix} | ${u.title} | ${qs.length}题 末id:${lastId} | tags: ${tags}`
  })
  console.log(`== ${name} | ${UNITS.length}单元 | 判模板:${judgeTpl} | style:${singleStyle ? 'single' : constStyle ? 'const' : '??'} | 头: ${headerLine.trim()}`)
  console.log(lines.join('\n'))
}
console.log(`\n合计 ${FILES.length} 文件 / ${totalUnits} 单元 / 现 ${totalQ} 题 → 扩后 ${totalQ * 2} 题（+${totalQ}）`)
