// emoji 清洗验收：①quality_survey 同口径全库 0 匹配；②宽口径(2600-26FF/FE0F)choice选项补充扫描；③judge模板白名单
import ts from 'typescript'
import { readFileSync } from 'fs'
import path from 'path'

const ROOT = path.resolve(import.meta.dirname, '..')
const TRANSPILE = { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }
function loadBankFile(rel) {
  const src = readFileSync(path.join(ROOT, 'src/lib', rel + '.ts'), 'utf8')
  const js = ts.transpileModule(src, TRANSPILE).outputText
  return new Function('exports', 'module', 'require', js + '\nreturn exports')({}, {}, () => ({}))
}
function loadSubjects() {
  const src = readFileSync(path.join(ROOT, 'src/lib/questions.ts'), 'utf8')
  const js = ts.transpileModule(src, TRANSPILE).outputText
  const requireShim = (spec) => loadBankFile(spec.replace('./', ''))
  const mod = new Function('exports', 'module', 'require', js + '\nreturn exports')({}, {}, requireShim)
  return mod.SUBJECTS
}

const EMOJI_RE = /[\u{1F300}-\u{1FAFF}\u{2700}-\u{27BF}]/u            // quality_survey 原口径
const WIDE_RE = /[\u{2600}-\u{26FF}\u{FE0F}]/u                        // 宽口径补充：☀⛅⚡★ 等 + 变体选择符残留
const JUDGE_OK = JSON.stringify(['√ 对', '✗ 错'])

const subjects = loadSubjects()
let hits = 0
for (const s of subjects) {
  const units = Array.isArray(s.units) ? s.units : Object.values(s.units)
  for (const u of units) {
    for (const q of s.questions[u.id] || []) {
      const id = `${s.id}/${q.id}`
      const em = `${q.q || ''}|${q.explain || ''}`.match(EMOJI_RE)
      if (em) { console.log(`✗ 题干解析 ${id}: ${JSON.stringify(em[0])}`); hits++ }
      if (q.type === 'choice') {
        for (const [i, o] of (q.options || []).entries()) {
          const m1 = String(o).match(EMOJI_RE)
          const m2 = String(o).match(WIDE_RE)
          if (m1 || m2) { console.log(`✗ 选项 ${id} opt[${i}]: ${JSON.stringify(o)} (${m1 || m2})`); hits++ }
        }
      } else if (q.type === 'judge') {
        if (JSON.stringify(q.options) !== JUDGE_OK) { console.log(`✗ judge模板 ${id}: ${JSON.stringify(q.options)}`); hits++ }
      }
    }
  }
}
console.log(hits ? `\n${hits} 处残留/异常` : '\n验收通过：全库 0 emoji（题干/解析/choice选项 + 宽口径补充 + judge模板统一）')
process.exit(hits ? 1 : 0)
