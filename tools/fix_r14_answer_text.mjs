// Task 50-R14 题库答案修正：13 处 answer 下标所指文本与 explain/事实不符
// （全局体检 C1 判别式定位：答案 token 未现于 explain 且 explain 含其它选项独有内容，主代理逐题 grep 原文核实）
// 修复方式：选项换位——把正确答案文本换到当前 answer 下标位（分布直方图不变、answer/题干/解析零改动，
// 与 Task 33 / R11 / R12 修复口径一致）
// 用法: bun tools/fix_r14_answer_text.mjs   （幂等：已修复的目标会因快照不匹配而报错退出，防二次误换）
import { readFileSync, writeFileSync } from 'node:fs'

const TARGETS = [
  { file: 'src/lib/bank-math1bs.ts', id: 'ka1-12', answer: 1, correctIdx: 0, note: '小熊多（7>5，explain：小熊多出 2 只）' },
  { file: 'src/lib/bank-math3bsb.ts', id: 'ki1-13', answer: 2, correctIdx: 0, note: '66 人（22×3=66，explain 同）' },
  { file: 'src/lib/bank-math3b.ts', id: 'zw7-13', answer: 3, correctIdx: 0, note: '12 种（4×3=12，explain 同）' },
  { file: 'src/lib/bank-math6sjb.ts', id: 'sl6-12', answer: 0, correctIdx: 3, note: '正比例（比值一定成正比例，explain 同）' },
  { file: 'src/lib/bank-english6wyb.ts', id: 'wl6-17', answer: 0, correctIdx: 1, note: '火箭（rocket 火箭，explain 同）' },
  { file: 'src/lib/bank-english4rjb.ts', id: 'ztd6-11', answer: 1, correctIdx: 0, note: '鸭子（duck 鸭子，explain 同）' },
  { file: 'src/lib/bank-english4rjb.ts', id: 'ztd1-11', answer: 2, correctIdx: 1, note: '认真听（listen carefully 认真听讲，explain 同）' },
  { file: 'src/lib/bank-english5rjb.ts', id: 'zte1-11', answer: 1, correctIdx: 0, note: '去上学（go to school 去上学，explain 同）' },
  { file: 'src/lib/bank-english5rjb.ts', id: 'zte2-17', answer: 1, correctIdx: 0, note: '去野餐（go on a picnic 去野餐，explain 同）' },
  { file: 'src/lib/bank-english5wyb.ts', id: 'wk2-17', answer: 2, correctIdx: 3, note: '三餐按时吃荤素搭配（健康的做法，explain 同）' },
  { file: 'src/lib/bank-english4b.ts', id: 'ztj2-12', answer: 1, correctIdx: 0, note: 'soft（软的 soft，explain 同）' },
  { file: 'src/lib/bank-chinese6.ts', id: 'x4-13', answer: 1, correctIdx: 0, note: 'kuí wú（魁梧 kuí wú，explain 同）' },
  { file: 'src/lib/bank-math5bsb.ts', id: 'kk6-11', answer: 0, correctIdx: 2, note: '南偏东 40° 方向 500 米处（方向+角度+距离才准确，explain 同）' },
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
console.log(`\n共修复 ${done} 处（选项换位，answer/题干/解析零改动，直方图零扰动）`)
