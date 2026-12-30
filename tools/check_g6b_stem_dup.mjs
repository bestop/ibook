// 六下跨文件题干查重：chinese6b ↔ chinese54b（文件头承诺"题目不重复"），
// 以及四个数学版本之间的完全相同题干（不同版本允许同知识点，但不允许逐字相同）
import ts from 'typescript'
import { readFileSync } from 'fs'
import path from 'path'

const ROOT = path.resolve(import.meta.dirname, '..')
const GROUPS = [
  ['bank-chinese6b', 'bank-chinese54b'],
  ['bank-math6rjb', 'bank-math54b', 'bank-math6bsb', 'bank-math6sjb'],
]

function load(name) {
  const src = readFileSync(path.join(ROOT, 'src/lib', name + '.ts'), 'utf8')
  const js = ts.transpileModule(src, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText
  return new Function('exports', 'module', 'require', js + '\nreturn exports')({}, {}, () => ({}))
}
const norm = (s) => String(s || '').replace(/\s+/g, '').trim()

let dup = 0
for (const group of GROUPS) {
  const seen = new Map()
  for (const name of group) {
    const { QUESTIONS } = load(name)
    for (const [uid, qs] of Object.entries(QUESTIONS)) {
      for (const q of qs) {
        const key = norm(q.q)
        if (seen.has(key)) {
          dup++
          console.log(`✗ 题干重复: ${name}/${uid}/${q.id} ↔ ${seen.get(key)}`)
          console.log(`   "${q.q}"`)
        } else seen.set(key, `${name}/${uid}/${q.id}`)
      }
    }
  }
}
console.log(`\n跨文件查重: ${dup} 处重复`)
