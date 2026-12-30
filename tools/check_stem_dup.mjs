// 跨文件题干查重（通用版）：一组文件内完全相同题干（去空白归一化）计 1 处重复
// 用法: node tools/check_stem_dup.mjs --groups="bank-a,bank-b|bank-c,bank-d"
//       不带参数时默认校验六下组合（chinese6b↔chinese54b + 六下 4 版数学）
import ts from 'typescript'
import { readFileSync } from 'fs'
import path from 'path'

const ROOT = path.resolve(import.meta.dirname, '..')
const groupsArg = process.argv.slice(2).find((a) => a.startsWith('--groups='))
const GROUPS = groupsArg
  ? groupsArg.slice('--groups='.length).split('|').map((s) => s.split(',').map((x) => x.trim()).filter(Boolean)).filter((g) => g.length)
  : [
      ['bank-chinese6b', 'bank-chinese54b'],
      ['bank-math6rjb', 'bank-math54b', 'bank-math6bsb', 'bank-math6sjb'],
    ]

function load(name) {
  const src = readFileSync(path.join(ROOT, 'src/lib', name + '.ts'), 'utf8')
  const js = ts.transpileModule(src, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText
  return new Function('exports', 'module', 'require', js + '\nreturn exports')({}, {}, () => ({}))
}
const norm = (s) => String(s || '').replace(/\s+/g, '').trim()
const NEW_RE = /-(1[1-9]|20)$/
const newOnly = process.argv.slice(2).includes('--new-only')

let dup = 0
for (const group of GROUPS) {
  const seen = new Map()
  for (const name of group) {
    const { QUESTIONS } = load(name)
    for (const [uid, qs] of Object.entries(QUESTIONS)) {
      for (const q of qs) {
        const key = norm(q.q)
        if (seen.has(key)) {
          const other = seen.get(key)
          const otherId = other.split('/')[2] || ''
          if (newOnly && !NEW_RE.test(q.id) && !NEW_RE.test(otherId)) continue
          dup++
          console.log(`✗ 题干重复: ${name}/${uid}/${q.id} ↔ ${other}`)
          console.log(`   "${q.q}"`)
        } else seen.set(key, `${name}/${uid}/${q.id}`)
      }
    }
  }
}
console.log(`\n跨文件查重: ${dup} 处重复${newOnly ? '（仅统计涉及新题 -11..-20 的）' : ''}`)
process.exit(dup ? 1 : 0)
