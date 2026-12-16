// 一、二年级题库答案修正（Task 50-R12 连带修复）：6 处 answer 下标所指文本与 explain/事实不符
// 修复方式：选项换位——把正确答案文本换到当前 answer 下标位（分布直方图不变、answer 与 explain 原文零改动，
// 与 Task 33 / R11 fix_grade3_answer_text.mjs 口径一致）
// 用法: bun tools/fix_grade12_answer_text.mjs   （幂等：已修复的目标会因快照不匹配而报错退出，防二次误换）
import { readFileSync, writeFileSync } from 'node:fs'

const TARGETS = [
  { file: 'src/lib/bank-english2b.ts', id: 'zth5-13', answer: 2, correctIdx: 0, note: 'soup 汤（explain：soup 汤，soap 是肥皂）' },
  { file: 'src/lib/bank-english1rj.ts', id: 'za4-12', answer: 0, correctIdx: 1, note: '合上你的书（explain：close 合上：Close your book. 合上课本）' },
  { file: 'src/lib/bank-english1rj.ts', id: 'za4-13', answer: 1, correctIdx: 0, note: 'pencil case 铅笔盒（explain：pencil case 铅笔盒）' },
  { file: 'src/lib/bank-english1rjb.ts', id: 'zta3-11', answer: 1, correctIdx: 0, note: 'bread 面包（explain：bread 面包）' },
  { file: 'src/lib/bank-math2bsb.ts', id: 'kh4-6', answer: 0, correctIdx: 1, note: '998（explain：十位 9 > 8，所以 998 最大；989≠最大）' },
  { file: 'src/lib/bank-english2wyb.ts', id: 'wh2-12', answer: 2, correctIdx: 1, note: '收音机（explain：radio 收音机：listen to the radio）' },
]

let done = 0
for (const t of TARGETS) {
  const src = readFileSync(t.file, 'utf8')
  const re = new RegExp("\\{ id: '" + t.id + "',[^\\n]*\\}")
  const m = src.match(re)
  if (!m) throw new Error(`${t.id}: 未找到题目行`)
  const line = m[0]
  const om = line.match(/options: \[(.*?)\], answer: (\d+),/)
  if (!om) throw new Error(`${t.id}: 解析 options/answer 失败`)
  const answerNow = Number(om[2])
  if (answerNow !== t.answer) throw new Error(`${t.id}: answer 快照不符（现 ${answerNow} 期望 ${t.answer}），可能已修复过`)
  const strs = om[1].match(/'[^']*'/g)
  if (!strs || strs.length < 2) throw new Error(`${t.id}: options 解析失败`)
  const opts = strs.map(s => s.slice(1, -1))
  if (t.correctIdx >= opts.length) throw new Error(`${t.id}: correctIdx 越界`)
  // 换位：把正确答案文本换到 answer 下标位
  const tmp = opts[t.answer]
  opts[t.answer] = opts[t.correctIdx]
  opts[t.correctIdx] = tmp
  const newOpts = 'options: [' + opts.map(o => `'${o}'`).join(', ') + '], answer: ' + t.answer + ','
  const newLine = line.replace(/options: \[.*?\], answer: \d+,/, newOpts)
  writeFileSync(t.file, src.replace(line, newLine))
  done++
  console.log(`✓ ${t.id}  answer=${t.answer} 指向「${opts[t.answer]}」（${t.note}）`)
}
console.log(`\n共修复 ${done} 处（选项换位，answer/解析/题干零改动）`)
