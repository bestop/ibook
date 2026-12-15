// 三年级题库答案修正（Task 50-R11 连带修复）：14 处 answer 下标所指文本与 explain/事实不符
// 修复方式：选项换位——把正确答案文本换到当前 answer 下标位（分布直方图不变、answer 与 explain 原文零改动，
// 与 Task 33 fix_answer_spread 的「题干/解析/答案文本不动，仅换位置」口径同向）
// 用法: bun tools/fix_grade3_answer_text.mjs   （幂等：已修复的目标会因快照不匹配而报错退出，防二次误换）
import { readFileSync, writeFileSync } from 'node:fs'

const TARGETS = [
  { file: 'src/lib/bank-chinese3b.ts', id: 'zi5-16', answer: 0, correctIdx: 3, note: '口水（explain：口水顺着树根流下来）' },
  { file: 'src/lib/bank-math3b.ts', id: 'zw2-13', answer: 1, correctIdx: 0, note: '1000 米（250×4=1000，explain 同）' },
  { file: 'src/lib/bank-english3b.ts', id: 'zti4-13', answer: 1, correctIdx: 0, note: '竹子（explain：熊猫抱着竹子啃）' },
  { file: 'src/lib/bank-english3b.ts', id: 'zti4-17', answer: 2, correctIdx: 0, note: 'bird（explain：bird 小鸟天上飞）' },
  { file: 'src/lib/bank-english3b.ts', id: 'zti5-14', answer: 1, correctIdx: 0, note: '皮球（explain：ball 皮球）' },
  { file: 'src/lib/bank-english3b.ts', id: 'zti6-16', answer: 2, correctIdx: 0, note: '衣服（explain：clothes 衣服）' },
  { file: 'src/lib/bank-english3b.ts', id: 'zti7-12', answer: 3, correctIdx: 2, note: '转得动滚得快（explain：圆滚滚才好转）' },
  { file: 'src/lib/bank-english3b.ts', id: 'zti7-13', answer: 1, correctIdx: 0, note: '正方形（explain：square 正方形）' },
  { file: 'src/lib/bank-english3b.ts', id: 'zti8-17', answer: 1, correctIdx: 0, note: '灰色（explain：grey 灰色）' },
  { file: 'src/lib/bank-english3b.ts', id: 'zti11-14', answer: 2, correctIdx: 1, note: '唱一首歌（explain：sing 唱 song 歌曲）' },
  { file: 'src/lib/bank-english3b.ts', id: 'zti11-17', answer: 1, correctIdx: 0, note: '六月一日（explain：June 1st 六月一日）' },
  { file: 'src/lib/bank-english3b.ts', id: 'zti12-12', answer: 1, correctIdx: 0, note: 'seasons 季节（explain：一年四个 seasons）' },
  { file: 'src/lib/bank-english3b.ts', id: 'zti12-15', answer: 1, correctIdx: 0, note: 'rectangle 长方形（explain：封面是长方形）' },
  { file: 'src/lib/bank-english3rjb.ts', id: 'ztc3-11', answer: 1, correctIdx: 0, note: 'schoolbag（explain：schoolbag 书包）' },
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
