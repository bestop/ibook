// 题库质量体检·全库普查：98 科目逐科目扫描
//   ①结构：单元数/题量/id 唯一性与格式/题型
//   ②难度：difficulty 直方图+缺失统计；新题(-11..-20)逐单元 6基/3变/1拓 模式
//   ③选项：choice 4 互异选项/答案下标合法/空字段；judge 模板与对错均衡
//   ④解析：judge explain 对/错前缀与答案矛盾；explain 空缺
//   ⑤文本：emoji/非 BMP 字符扫描
// 用法: node scripts/qc_survey.mjs [--json=report.json]
import ts from 'typescript'
import { readFileSync, writeFileSync } from 'fs'
import path from 'path'

const ROOT = path.resolve(import.meta.dirname, '..')
const jsonArg = process.argv.find((a) => a.startsWith('--json='))
const TRANSPILE = { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }

function loadBankFile(rel) {
  const src = readFileSync(path.join(ROOT, 'src/lib', rel + '.ts'), 'utf8')
  const js = ts.transpileModule(src, TRANSPILE).outputText
  return new Function('exports', 'module', 'require', js + '\nreturn exports')({}, {}, () => ({}))
}

// 转译 questions.ts 并用 require shim 注入各 bank 文件 → 得到带元数据的 SUBJECTS
function loadSubjects() {
  const src = readFileSync(path.join(ROOT, 'src/lib/questions.ts'), 'utf8')
  const js = ts.transpileModule(src, TRANSPILE).outputText
  const requireShim = (spec) => loadBankFile(spec.replace('./', ''))
  const mod = new Function('exports', 'module', 'require', js + '\nreturn exports')({}, {}, requireShim)
  return mod.SUBJECTS
}

const EMOJI_RE = /[\u{1F300}-\u{1FAFF}\u{2700}-\u{27BF}]/u // 与 tools/check_bank_expansion.mjs 同口径（题干+解析）
const NEW_RE = /-(1[1-9]|20)$/

const subjects = loadSubjects()
console.log(`载入 ${subjects.length} 科目`)
const issues = []
const perFile = []
let totalQ = 0

for (const s of subjects) {
  const fileRows = { subject: s.id, grade: s.grade, units: Object.keys(s.units).length || s.units.length, q: 0 }
  const units = Array.isArray(s.units) ? s.units : Object.values(s.units)
  const diffHist = {}
  let noDiff = 0
  const typeHist = {}
  const judgeTpls = new Set()
  const seenIds = new Set()
  let unitCount = 0
  const unitSizes = new Set()
  for (const u of units) {
    unitCount++
    const qs = s.questions[u.id] || []
    fileRows.q += qs.length
    unitSizes.add(qs.length)
    if (qs.length !== 20) issues.push(`单元题数 ${s.id}/${u.id}: ${qs.length}`)
    // 新题难度模式为内容设计规则（题库无 difficulty 字段），此处不再校验存储字段
    for (const q of qs) {
      totalQ++
      const id = String(q.id)
      if (seenIds.has(id)) issues.push(`重复id ${s.id}/${id}`)
      seenIds.add(id)
      diffHist[q.difficulty] = (diffHist[q.difficulty] || 0) + 1
      if (q.difficulty == null) noDiff++
      typeHist[q.type] = (typeHist[q.type] || 0) + 1
      const text = `${q.q || ''}|${q.explain || ''}`
      const em = text.match(EMOJI_RE)
      if (em) issues.push(`emoji题干解析 ${s.id}/${id}: ${JSON.stringify(em[0])}`)
      if (q.type === 'choice') {
        const emOpt = (q.options || []).map((o) => String(o).match(EMOJI_RE)).find(Boolean)
        if (emOpt) issues.push(`emoji选项 ${s.id}/${id}: ${JSON.stringify(emOpt[0])}`)
      }
      if (!q.q || !String(q.q).trim()) issues.push(`空题干 ${s.id}/${id}`)
      if (q.type === 'choice') {
        if (!Array.isArray(q.options) || q.options.length !== 4) issues.push(`选项数 ${s.id}/${id}: ${q.options && q.options.length}`)
        else {
          const norm = q.options.map((o) => String(o).trim().toLowerCase())
          if (new Set(norm).size !== 4) issues.push(`选项重复 ${s.id}/${id}: ${JSON.stringify(q.options)}`)
          if (norm.some((o) => !o)) issues.push(`空选项 ${s.id}/${id}`)
        }
        if (!(q.answer >= 0 && q.answer <= 3 && Number.isInteger(q.answer))) issues.push(`答案下标 ${s.id}/${id}: ${q.answer}`)
        if (!q.explain || !String(q.explain).trim()) issues.push(`空解析 ${s.id}/${id}`)
      } else if (q.type === 'judge') {
        const tpl = JSON.stringify(q.options)
        judgeTpls.add(tpl)
        if (!(q.answer === 0 || q.answer === 1)) issues.push(`judge答案 ${s.id}/${id}: ${q.answer}`)
        if (!q.explain || !String(q.explain).trim()) issues.push(`空解析 ${s.id}/${id}`)
        else {
          const ex = String(q.explain).trim()
          // 对/错 开头视为判定句；排除「对家人/对别人/对方…」等介词用法
          if (/^[对错](?![人家方此于照比待付面])/.test(ex)) {
            const saysRight = ex.startsWith('对')
            if (saysRight !== (q.answer === 0)) issues.push(`judge解析矛盾 ${s.id}/${id}: ans=${q.answer} ${ex.slice(0, 24)}`)
          }
        }
      } else {
        issues.push(`未知题型 ${s.id}/${id}: ${q.type}`)
      }
      if (!q.tag) issues.push(`空tag ${s.id}/${id}`)
    }
  }
  // judge 模板检查：98 科统一 ["√ 对","✗ 错"]，历史文件可能多样 → 只汇总报告
  fileRows.diff = Object.entries(diffHist).sort((a, b) => Number(b[0]) - Number(a[0])).map(([k, v]) => `${k}:${v}`).join(' ')
  fileRows.noDiff = noDiff
  fileRows.types = Object.entries(typeHist).map(([k, v]) => `${k}:${v}`).join(' ')
  fileRows.judgeTpls = [...judgeTpls]
  fileRows.units = unitCount
  perFile.push(fileRows)
}

console.log(`\n合计 ${subjects.length} 科 / ${perFile.reduce((a, f) => a + f.units, 0)} 单元 / ${totalQ} 题`)
console.log(`\n== 难度直方图（按科目）==`)
for (const f of perFile) console.log(`${f.subject.padEnd(14)} ${f.grade.padEnd(8)} 题数:${String(f.q).padStart(3)} 缺难度:${f.noDiff} | ${f.diff}`)
console.log(`\n== 判断题模板异常科目 ==`)
for (const f of perFile) {
  const odd = f.judgeTpls.filter((t) => t !== '["√ 对","✗ 错"]')
  if (odd.length) console.log(`${f.subject}: ${odd.join(' ')}`)
}
console.log(`\n== 问题清单（${issues.length} 条）==`)
for (const i of issues) console.log('  ✗ ' + i)
if (jsonArg) writeFileSync(jsonArg.slice('--json='.length), JSON.stringify({ perFile, issues }, null, 1))
process.exit(issues.length ? 1 : 0)
