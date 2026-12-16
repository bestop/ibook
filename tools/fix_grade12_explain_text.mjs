// 一、二年级题库解析文字修正（Task 50-R12 连带修复）：4 处 answer 正确但 explain 文字与事实不符
// 修复方式：仅改 explain 内的错文（题目/选项/answer 零改动；不影响答案下标分布）
// 用法: bun tools/fix_grade12_explain_text.mjs   （幂等：先查旧文存在与否，已修复会因找不到旧文而跳过报告）
import { readFileSync, writeFileSync } from 'node:fs'

const FIXES = [
  // zg7-6《小猴子下山》课文顺序：先掰玉米→扔玉米摘桃子→扔桃子摘西瓜→扔西瓜追兔子
  { file: 'src/lib/bank-chinese1b.ts', id: 'zg7-6', from: '看见玉米扔了桃子，看见西瓜扔了玉米', to: '看见桃子扔了玉米，看见西瓜扔了桃子', note: '课文顺序颠倒（应：扔玉米摘桃、扔桃摘瓜）' },
  // zv4-12 380+50：38 个十 + 5 个十 = 43 个十 = 430（原「8 个十加 5 个十是 13 个十」算理链错误）
  { file: 'src/lib/bank-math2b.ts', id: 'zv4-12', from: '8 个十加 5 个十是 13 个十，13 个十就是 430', to: '38 个十加 5 个十是 43 个十，43 个十就是 430', note: '算理链错误（13 个十=130≠430）' },
  // sb4-6 12÷4=3：也可以说 3 个 4 相加是 12（原「4 个 4 是 12」=16≠12）
  { file: 'src/lib/bank-math2sj.ts', id: 'sb4-6', from: '也可以说 4 个 4 是 12', to: '也可以说 3 个 4 相加是 12', note: '口诀错写（4 个 4=16）' },
  // i6-11 mum：mother 的昵称（mum 是妈妈的昵称，father 昵称是 dad——原文张冠李戴）
  { file: 'src/lib/bank-english1.ts', id: 'i6-11', from: 'father 的昵称', to: 'mother 的昵称', note: '昵称张冠李戴' },
]

let done = 0
for (const f of FIXES) {
  const src = readFileSync(f.file, 'utf8')
  const re = new RegExp("\\{ id: '" + f.id + "',[^\\n]*\\}")
  const m = src.match(re)
  if (!m) throw new Error(`${f.id}: 未找到题目行`)
  const line = m[0]
  if (!line.includes(f.from)) {
    if (line.includes(f.to)) { console.log(`○ ${f.id}: 已修复过，跳过`); done++; continue }
    throw new Error(`${f.id}: 快照不符，既无旧文「${f.from}」也无新文「${f.to}」`)
  }
  const newLine = line.replace(f.from, f.to)
  writeFileSync(f.file, src.replace(line, newLine))
  done++
  console.log(`✓ ${f.id}  explain：「${f.from}」→「${f.to}」（${f.note}）`)
}
console.log(`\n共修复 ${done} 处（仅 explain 文字，题面/选项/answer 零改动）`)
