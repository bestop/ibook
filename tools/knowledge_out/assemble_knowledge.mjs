// knowledge_out 数据块汇编器：把 tools/knowledge_out/*.ts 的 BLOCK 增量插入 src/lib/bank-knowledge.ts
// 校验：键必须命中 SUBJECTS 的 subject+unit、不得与 UNIT_KNOWLEDGE 现存键重复、结构合法（非空分组/无重复标签/非空条目）
// 用法: bun tools/knowledge_out/assemble_knowledge.mjs [--write]   （不带 --write 只校验预览）
import { readFileSync, writeFileSync, readdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'

const HERE = dirname(fileURLToPath(import.meta.url))
const ROOT = join(HERE, '..', '..')
const BANK_KNOWLEDGE = join(ROOT, 'src/lib/bank-knowledge.ts')

const { UNIT_KNOWLEDGE } = await import(join(ROOT, 'src/lib/bank-knowledge.ts'))
const { SUBJECTS } = await import(join(ROOT, 'src/lib/questions.ts'))

// 1. 收集全部数据块
const files = readdirSync(HERE).filter(f => f.endsWith('.ts')).sort()
const blocks = {}
for (const f of files) {
  const { BLOCK } = await import(join(HERE, f))
  for (const [k, v] of Object.entries(BLOCK)) {
    if (blocks[k]) throw new Error(`重复键 ${k}（${f}）`)
    blocks[k] = v
  }
}

// 2. 校验（幂等：键已存在于 UNIT_KNOWLEDGE 且内容逐字符一致 → 视为已合并，跳过；内容不同 → 报冲突）
const deepEqual = (a, b) => JSON.stringify(a) === JSON.stringify(b)
const unitIndex = new Map()
for (const s of SUBJECTS) for (const u of s.units) unitIndex.set(`${s.id}:${u.id}`, s.id)
const problems = []
let alreadyMerged = 0
const pending = {}
for (const [k, groups] of Object.entries(blocks)) {
  if (!unitIndex.has(k)) { problems.push(`${k}: 键不在 SUBJECTS 单元集内`); continue }
  if (UNIT_KNOWLEDGE[k]) {
    if (deepEqual(UNIT_KNOWLEDGE[k], groups)) { alreadyMerged++; continue }
    problems.push(`${k}: 已存在于 UNIT_KNOWLEDGE 且内容不一致（禁止覆盖）`); continue
  }
  pending[k] = groups
  if (!Array.isArray(groups) || !groups.length) { problems.push(`${k}: 空分组`); continue }
  const labels = groups.map(g => g.label)
  if (new Set(labels).size !== labels.length) problems.push(`${k}: 标签重复`)
  for (const g of groups) {
    if (!g.items || !g.items.length) problems.push(`${k}/${g.label}: 空条目`)
    for (const it of g.items) if (typeof it !== 'string' || !it.trim()) problems.push(`${k}/${g.label}: 非字符串或空白条目`)
  }
}
if (problems.length) { console.log(problems.join('\n')); process.exit(1) }

// 3. 生成插入文本（仅待插入新键；格式与既有条目逐字符一致：键 2 空格、组 4 空格、items 8 空格，末项无逗号）
const q = (s) => "'" + s.replace(/\\/g, '\\\\').replace(/'/g, "\\'") + "'"
const entries = []
for (const [k, groups] of Object.entries(pending)) {
  const lines = [`  ${q(k)}: [`]
  for (const g of groups) {
    lines.push('    {')
    lines.push(`      label: ${q(g.label)},`)
    lines.push('      items: [')
    g.items.forEach((it, i) => lines.push('        ' + q(it) + (i < g.items.length - 1 ? ',' : '')))
    lines.push('      ],')
    lines.push('    },')
  }
  lines.push('  ],')
  entries.push(lines.join('\n'))
}
const insertText = entries.join('\n')

// 4. 拼接进 bank-knowledge.ts（在 UNIT_KNOWLEDGE 收口大括号前插入）
const text = readFileSync(BANK_KNOWLEDGE, 'utf8')
const MARK = '\n}\n\n/** 取某科目某单元的知识点分组'
const at = text.indexOf(MARK)
if (at < 0) throw new Error('未找到插入锚点（UNIT_KNOWLEDGE 收口）')
const before = text.slice(0, at)                    // 止于最后一个条目的 '],'（无换行）
const after = text.slice(at + 2)                    // 跳过 '\n' 与收口 '}' → 从 '\n\n/** 注释' 起
const merged = before + '\n' + insertText + '\n}' + after

// 统计（仅计待插入新键；alreadyMerged 为已在 bank-knowledge.ts 且内容一致的既有数据块键）
const nKeys = Object.keys(pending).length
const nGroups = Object.values(pending).reduce((a, g) => a + g.length, 0)
const nItems = Object.values(pending).reduce((a, g) => a + g.reduce((b, x) => b + x.items.length, 0), 0)
console.log(`待插入：${nKeys} 键 / ${nGroups} 分组 / ${nItems} 条目（已合并跳过 ${alreadyMerged} 键，扫描 ${files.length} 个数据块文件）`)
console.log(`拼装后 UNIT_KNOWLEDGE 总键数：${Object.keys(UNIT_KNOWLEDGE).length + nKeys}`)

if (nKeys === 0) {
  console.log('没有待插入的新键（全部为已合并数据块），无需写盘，结束')
  process.exit(0)
}

if (process.argv.includes('--write')) {
  writeFileSync(BANK_KNOWLEDGE, merged)
  console.log('已写入 src/lib/bank-knowledge.ts')
} else {
  console.log('（预览模式，未写盘；加 --write 执行写入）')
}
