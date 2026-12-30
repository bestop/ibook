// 校验 subjects-meta.ts 与 bank-*.ts 一致（防元数据漂移）：
// 每科 bank 文件存在、单元 id/名称/标题/图标/颜色与元数据逐项一致、loader 覆盖全部科目。
// 用法：bun tools/check_subjects_meta.mjs（已并入 bun run check:bank）
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const { SUBJECT_META } = await import(join(ROOT, 'src/lib/subjects-meta.ts'))
const { BANK_LOADERS } = await import(join(ROOT, 'src/lib/bank-loader.ts'))

let problems = 0
const ids = new Set()
for (const s of SUBJECT_META) {
  if (ids.has(s.id)) {
    console.log(`✗ 科目 id 重复: ${s.id}`)
    problems++
  }
  ids.add(s.id)
  if (!BANK_LOADERS[s.id]) {
    console.log(`✗ ${s.id}: bank-loader 缺少加载器（跑 bun tools/gen_subjects_meta.mjs）`)
    problems++
    continue
  }
  const bank = await import(join(ROOT, `src/lib/bank-${s.id}.ts`))
  const lite = bank.UNITS.map((u) => ({ id: u.id, name: u.name, title: u.title, emoji: u.emoji, color: u.color }))
  if (JSON.stringify(lite) !== JSON.stringify(s.units)) {
    console.log(`✗ ${s.id}: 元数据 units 与 bank-${s.id}.ts 不一致（跑 bun tools/gen_subjects_meta.mjs）`)
    problems++
  }
}
for (const id of Object.keys(BANK_LOADERS)) {
  if (!ids.has(id)) {
    console.log(`✗ bank-loader 多余条目: ${id}`)
    problems++
  }
}
console.log(`subjects-meta 校验：${SUBJECT_META.length} 科，问题 ${problems}`)
if (problems > 0) process.exit(1)
