// 生成 src/lib/subjects-meta.ts（科目元数据 + 单元轻量信息，首屏常驻）
// 与 src/lib/bank-loader.ts（按科动态 import 题库分片的加载器表）。
//
// 为什么需要：网页首屏只需科目/单元元数据，题目与完整单元信息（lessons/intro）
// 在进入科目岛/答题时按科懒加载，避免 98 科题库全量打进首屏 bundle。
//
// 用法：bun tools/gen_subjects_meta.mjs
// 维护：新增科目时先在 subjects-meta.ts 手工加一条元数据条目（units 可先填 []）
// 并新建 src/lib/bank-<id>.ts，再跑本脚本补齐 units 与 loader；
// 改单元 id/名称/标题后也要重跑。tools/check_subjects_meta.mjs 会校验两者一致。
import { writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const { SUBJECT_META } = await import(join(ROOT, 'src/lib/subjects-meta.ts'))

const subjects = []
for (const s of SUBJECT_META) {
  const bank = await import(join(ROOT, `src/lib/bank-${s.id}.ts`))
  if (!Array.isArray(bank.UNITS) || !bank.QUESTIONS) {
    throw new Error(`bank-${s.id}.ts 缺少 UNITS/QUESTIONS 导出`)
  }
  subjects.push({
    ...s,
    units: bank.UNITS.map((u) => ({ id: u.id, name: u.name, title: u.title, emoji: u.emoji, color: u.color })),
  })
}

const ids = subjects.map((s) => `'${s.id}'`).join(' | ')
const metaBody = subjects.map((s) => `  ${JSON.stringify(s)},`).join('\n')
writeFileSync(
  join(ROOT, 'src/lib/subjects-meta.ts'),
  `// 科目元数据注册表（由 tools/gen_subjects_meta.mjs 生成，勿手工改 units 部分）：
// 首屏常驻的轻量数据——科目信息 + 单元 id/名称/标题/图标/颜色。
// 题目与完整单元信息（lessons/intro）在 bank-<id>.ts 里，按科懒加载（见 bank-loader.ts）。
// 新增科目：先在此手工加一条条目（units 可填 []）+ 新建 bank-<id>.ts，再跑生成脚本。
import type { SubjectMeta } from './questions'

export type SubjectId = ${ids}

export const SUBJECT_META: SubjectMeta[] = [
${metaBody}
]
`
)

const loaderBody = subjects.map((s) => `  ${JSON.stringify(s.id)}: () => import('./bank-${s.id}'),`).join('\n')
writeFileSync(
  join(ROOT, 'src/lib/bank-loader.ts'),
  `// 按科题库分片加载器（由 tools/gen_subjects_meta.mjs 生成，勿手工改）：
// 每科一个动态 import，构建时拆成独立 chunk，进入科目岛/答题时才下载该科。
import type { Question, SubjectId, Unit } from './questions'

export interface SubjectBankModule {
  UNITS: Unit[]
  QUESTIONS: Record<string, Question[]>
}

export const BANK_LOADERS: Record<SubjectId, () => Promise<SubjectBankModule>> = {
${loaderBody}
}
`
)
console.log(`[gen] subjects-meta.ts + bank-loader.ts 已生成：${subjects.length} 科`)
