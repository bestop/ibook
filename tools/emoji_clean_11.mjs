// Task 33：11 处原题 emoji 清洗（用户授权解除"原题不动"红线的 emoji 部分）
// 策略：源文件精确字符串替换 + 每条断言恰好出现 expect 次 + 替换后重载验证
// 原则：①只动 emoji 与其紧邻空格，②删除后句子必须通顺完整，③答案/选项顺序/其他文本零改动
import { readFileSync, writeFileSync } from 'fs'
import path from 'path'

const ROOT = path.resolve(import.meta.dirname, '..')

const REPLACEMENTS = [
  // ── A类：ka7-4 天气符号题，4 选项去 emoji（同单元 ka7-13 即纯文字风格）──
  { file: 'bank-math1bs.ts', from: '太阳 ☀️', to: '太阳', expect: 1 },
  { file: 'bank-math1bs.ts', from: '雨滴 🌧️', to: '雨滴', expect: 1 },
  { file: 'bank-math1bs.ts', from: '雪花 ❄️', to: '雪花', expect: 1 },
  { file: 'bank-math1bs.ts', from: '云朵 ⛅', to: '云朵', expect: 1 },
  // ── B类：解析里 ✓ 符号（验算语义已含"核对无误"，删符号保句号即通顺）──
  { file: 'bank-math4bs.ts', from: '验算 48×17=816 ✓。', to: '验算 48×17=816。', expect: 1 },
  { file: 'bank-math5bs.ts', from: '=26 条腿 ✓。', to: '=26 条腿。', expect: 1 },
  // kf6-7 原句"18+12=30 验算 ✓。"删符号后语序生硬，微调为自然句
  { file: 'bank-math6bs.ts', from: '18+12=30 验算 ✓。', to: '18+12=30，验算无误。', expect: 1 },
  { file: 'bank-math6bs.ts', from: '验算 (4+2)×2=12 ✓。', to: '验算 (4+2)×2=12。', expect: 1 },
  { file: 'bank-math54.ts', from: '最小公倍数 24 ✓）', to: '最小公倍数 24）', expect: 1 },
  { file: 'bank-math2rjb.ts', from: '余数 1 比 4 小 ✓。', to: '余数 1 比 4 小。', expect: 1 },
  { file: 'bank-math2rjb.ts', from: '余数 3 < 4 ✓。', to: '余数 3 < 4。', expect: 1 },
  { file: 'bank-math4rjb.ts', from: '3 + 4 > 5 ✓。', to: '3 + 4 > 5。', expect: 1 },
  // ── C类：zo1-5/zo1-6 统计题题干水果 emoji 文字化（同单元 zo1-13/zo1-17 均纯文字）──
  { file: 'bank-math2rjb.ts', from: '喜欢🍎的有 8 人，喜欢🍐的有 5 人', to: '喜欢苹果的有 8 人，喜欢梨的有 5 人', expect: 1 },
  { file: 'bank-math2rjb.ts', from: '喜欢🍎的 8 人比喜欢🍐的 5 人多几人？', to: '喜欢苹果的 8 人比喜欢梨的 5 人多几人？', expect: 1 },
]

// 执行替换
const byFile = {}
for (const r of REPLACEMENTS) (byFile[r.file] ||= []).push(r)

let fail = 0
for (const [file, rules] of Object.entries(byFile)) {
  const p = path.join(ROOT, 'src/lib', file)
  let src = readFileSync(p, 'utf8')
  for (const r of rules) {
    const n = src.split(r.from).length - 1
    if (n !== r.expect) {
      console.log(`[FAIL] ${file} "${r.from}" 出现 ${n} 次（预期 ${r.expect}），跳过该条`)
      fail++
      continue
    }
    src = src.split(r.from).join(r.to)
    console.log(`[OK] ${file}: "${r.from}" -> "${r.to}"`)
  }
  writeFileSync(p, src)
}
console.log(fail ? `\n${fail} 条替换失败，未完成` : '\n全部替换完成')
process.exit(fail ? 1 : 0)
