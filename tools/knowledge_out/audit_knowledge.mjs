// 知识点覆盖审计：SUBJECTS 全科目 × UNIT_KNOWLEDGE 逐单元命中统计 + 结构校验
// 用法: bun tools/knowledge_out/audit_knowledge.mjs [subjectId1,subjectId2,...]（默认全量）
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..')
const { UNIT_KNOWLEDGE } = await import(join(ROOT, 'src/lib/bank-knowledge.ts'))
const { SUBJECTS } = await import(join(ROOT, 'src/lib/questions.ts'))

const only = process.argv[2] ? process.argv[2].split(',') : null
let totalKeys = 0, problems = 0
const perSubject = []
for (const s of SUBJECTS) {
  if (only && !only.includes(s.id)) continue
  const unitIds = s.units.map(u => u.id)
  const hit = unitIds.filter(uid => UNIT_KNOWLEDGE[`${s.id}:${uid}`])
  const missing = unitIds.filter(uid => !UNIT_KNOWLEDGE[`${s.id}:${uid}`])
  totalKeys += hit.length
  if (hit.length > 0) {
    let bad = []
    for (const uid of hit) {
      const groups = UNIT_KNOWLEDGE[`${s.id}:${uid}`]
      const labels = groups.map(g => g.label)
      if (new Set(labels).size !== labels.length) bad.push(`${uid}:标签重复`)
      for (const g of groups) {
        if (!g.items || g.items.length === 0) bad.push(`${uid}:${g.label}:空条目`)
        for (const it of g.items) if (typeof it !== 'string' || !it.trim()) bad.push(`${uid}:${g.label}:空白条目`)
      }
    }
    problems += bad.length
    perSubject.push({ id: s.id, name: s.name, grade: s.grade, units: `${hit.length}/${unitIds.length}`, groups: hit.reduce((a, uid) => a + UNIT_KNOWLEDGE[`${s.id}:${uid}`].length, 0), items: hit.reduce((a, uid) => a + UNIT_KNOWLEDGE[`${s.id}:${uid}`].reduce((b, g) => b + g.items.length, 0), 0), missing: missing.join(','), bad: bad.slice(0, 3).join(';') })
  }
}
console.log(`科目覆盖: ${perSubject.length} 科有数据 / SUBJECTS 共 ${SUBJECTS.length} 科`)
console.log(`单元键总数: ${totalKeys}，结构问题: ${problems}`)
for (const p of perSubject) console.log(`  ${p.id.padEnd(12)} ${String(p.grade).padEnd(8)} ${String(p.name).padEnd(4)} 单元${p.units.padEnd(6)} 分组${String(p.groups).padStart(3)} 条目${String(p.items).padStart(4)}${p.missing ? ' 缺:' + p.missing : ''}${p.bad ? ' ⚠' + p.bad : ''}`)
const covered = new Set(perSubject.map(p => p.id))
const notCovered = SUBJECTS.filter(s => !covered.has(s.id)).map(s => s.id)
console.log(`\n无数据科目 ${notCovered.length} 个:`)
console.log(notCovered.join(' '))
if (problems > 0) process.exit(1) // 可作 CI 门禁：有结构问题必须红
