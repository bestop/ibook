// Task 50-R14 题干去重改写：4 处同科题干重复（体检 E 档），改写后一处的题干/选项/解析，
// answer 下标全部保持不变（直方图零扰动）；math54/v6-16 为多行对象由主流程单独处理
// 用法: bun tools/fix_r14_dup_stems.mjs   （幂等：旧文本不匹配即报错，已改写会因找不到旧文退出）
import { readFileSync, writeFileSync } from 'node:fs'

// 每项：file + id + 旧整行关键片段（断言） + 新整行
const REWRITES = [
  {
    file: 'src/lib/bank-math1bs.ts', id: 'ka8-10',
    oldLine: `{ id: 'ka8-10', type: 'judge', q: '0 + 5 = 0。', options: ['√ 对', '✗ 错'], answer: 1, explain: '错啦：加上 0 等于没加，0 + 5 = 5 才对。', tag: '0的加法' },`,
    newLine: `{ id: 'ka8-10', type: 'judge', q: '5 + 0 = 0。', options: ['√ 对', '✗ 错'], answer: 1, explain: '错啦：加上 0 等于没加，5 + 0 = 5 才对。', tag: '0的加法' },`,
    note: '与 ka2-18「0 + 5 = 0。」同科重复 → 变体 5+0（同规则同知识点，answer=1 保持）',
  },
  {
    file: 'src/lib/bank-math1b.ts', id: 'zu8-9',
    oldLine: `{ id: 'zu8-9', type: 'choice', q: '1 米 = ? 厘米', options: ['100 厘米', '10 厘米', '50 厘米', '1000 厘米'], answer: 0, explain: '1 米 = 100 厘米，这是长度单位重要的进率。', tag: '长度单位' },`,
    newLine: `{ id: 'zu8-9', type: 'choice', q: '2 米 = ? 厘米', options: ['200 厘米', '20 厘米', '100 厘米', '2000 厘米'], answer: 0, explain: '2 米 = 200 厘米，1 米 = 100 厘米，进率不变。', tag: '长度单位' },`,
    note: '与 zu5-3「1 米 = ? 厘米」同科重复 → 2 米变体（同进率知识点，answer=0 保持）',
  },
  {
    file: 'src/lib/bank-english1rj.ts', id: 'zar-11',
    oldLine: `{ id: 'zar-11', type: 'choice', q: '下面哪个是文具？', options: ['ear 耳朵', 'dad 爸爸', 'ruler 尺子', 'teacher 老师'], answer: 2, explain: 'ruler 尺子是文具；ear 是身体部位，dad 是家人，teacher 是老师。', tag: '单词分类' },`,
    newLine: `{ id: 'zar-11', type: 'choice', q: '下面哪个不是文具？', options: ['ruler 尺子', 'pencil 铅笔', 'dog 小狗', 'eraser 橡皮'], answer: 2, explain: '尺子、铅笔、橡皮都是文具；dog 小狗是动物，不是文具。', tag: '单词分类' },`,
    note: '与 zar-2 同单元（热身站）同题干重复 → 反向问法（分类知识点同源，answer=2 保持）',
  },
  {
    file: 'src/lib/bank-english6rjb.ts', id: 'ztf1-13',
    oldLine: `{ id: 'ztf1-13', type: 'choice', q: 'big 的比较级是：', options: ['biger', 'more big', 'biggest', 'bigger'], answer: 3, explain: '重读闭音节双写 g 再加 er：big→bigger 更大的。', tag: '比较级' },`,
    newLine: `{ id: 'ztf1-13', type: 'choice', q: 'hot 的比较级是：', options: ['hoter', 'more hot', 'hottest', 'hotter'], answer: 3, explain: '重读闭音节双写 t 再加 er：hot→hotter 更热的。', tag: '比较级' },`,
    note: '与 ztf1-4 同单元同题干重复 → hot 变体（同双写规则，answer=3 保持）',
  },
]

let done = 0
for (const r of REWRITES) {
  const src = readFileSync(r.file, 'utf8')
  if (!src.includes(r.oldLine)) {
    if (src.includes(r.newLine)) { console.log(`○ ${r.id}: 已改写过，跳过`); done++; continue }
    throw new Error(`${r.id}: 旧行快照不符，请人工核查`)
  }
  writeFileSync(r.file, src.replace(r.oldLine, r.newLine))
  done++
  console.log(`✓ ${r.id}  ${r.note}`)
}
console.log(`\n共改写 ${done} 处（answer 下标不变，直方图零扰动）`)
