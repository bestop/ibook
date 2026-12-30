// Task 50-R14 全局题库体检（入仓版，防沙箱重置）：98 科 16420 题全量审计（题数以运行输出为准）
// A 结构：q/explain/tag 非空、options 2~4 无重复、answer 在范围、ID 唯一、判断题选项规范
// B 判断题矛盾（句首断言版）：explain 以「错」开头且 answer=0、或以「对，/对。/对！」开头且 answer=1 才判真矛盾
//    （「才对/不对/对家人/派对/出错/看错」等短语命中均为误报，已用句首断言排除）
// C1 answer 指错签名（判别式，需人工复核——已知误报形态是「explain 对比讲解提及错误选项」）：
//    答案连续 token（数字串/拉丁词≥2/汉字串≥2）未现于 explain 且 explain 含其它选项独有 token
// C2 意译存疑（仅计数不逐条列——语文/英语意译解释的常态，非缺陷）
// D 算术机验：a OP b = ？（全/半角问号）逐题正算核对 options[answer]（容差 1e-9；除法仅验整除；多数字串选项跳过）
// E 题干查重：同科内去空白归一化题干重复
// F 单元完整性：每单元有题、无孤儿题组
// 用法: bun tools/audit_bank_quality.ts
// 口径校准史（R14 实测）：B 句首断言 51 处短语误报全消；C 连续 token 版捕获全部 13 处真 bug
//   （2-gram 滑窗版会产生「个方/扔东」类跨词噪声，勿回退）；「=」跳过砍掉算术对比类 C2 误报 2/3
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const { SUBJECTS, loadSubjectBank } = await import(join(ROOT, 'src/lib/questions.ts'))
const BANKS = await Promise.all(SUBJECTS.map((s: any) => loadSubjectBank(s.id)))

const norm = (s: string) => (s || '').replace(/\s+/g, '')
let totalQ = 0
const A: string[] = [], B: string[] = [], C1: string[] = [], C2: string[] = [], D: string[] = [], E: string[] = [], F: string[] = []

const RE_ARITH = /^\s*([0-9.]+)\s*([+×x*÷/\-−])\s*([0-9.]+)\s*=\s*[?？]/
const op = (a: number, o: string, b: number) => o === '+' ? a + b : (o === '−' || o === '-') ? a - b
  : (o === '×' || o === 'x' || o === '*') ? a * b : (o === '÷' || o === '/') ? a / b : null

for (const s of BANKS) {
  const seenIds = new Set<string>()
  const seenStems = new Map<string, string>()
  for (const u of s.units) {
    const qs = s.questions[u.id]
    if (!qs || !qs.length) { F.push(`${s.id}:${u.id} 无题`); continue }
    for (const q of qs) {
      totalQ++
      // A 结构
      if (!q.id || !norm(q.q)) A.push(`${s.id}/${q.id}: q 为空`)
      if (!norm(q.explain || '')) A.push(`${s.id}/${q.id}: explain 为空`)
      if (!norm(q.tag || '')) A.push(`${s.id}/${q.id}: tag 为空`)
      const opts: string[] = q.options || []
      if (opts.length < 2 || opts.length > 4) A.push(`${s.id}/${q.id}: options 数量 ${opts.length}`)
      if (opts.some(o => !norm(o))) A.push(`${s.id}/${q.id}: 有空选项`)
      if (new Set(opts.map(norm)).size !== opts.length) A.push(`${s.id}/${q.id}: 选项重复 ${JSON.stringify(opts)}`)
      if (!(q.answer >= 0 && q.answer < opts.length)) A.push(`${s.id}/${q.id}: answer=${q.answer} 越界`)
      if (seenIds.has(q.id)) A.push(`${s.id}/${q.id}: ID 重复`)
      seenIds.add(q.id)
      if (q.type === 'judge' && JSON.stringify(opts) !== JSON.stringify(['√ 对', '✗ 错'])) A.push(`${s.id}/${q.id}: 判断题选项非规范 ${JSON.stringify(opts)}`)
      // B 判断题矛盾（句首断言）
      if (q.type === 'judge') {
        const ex = (q.explain || '').trim()
        if (q.answer === 0 && /^(错啦|错！|错，|错。|错的)/.test(ex)) B.push(`${s.id}/${q.id}: answer=0(√对) 但 explain 以「错」开头｜${ex.slice(0, 50)}`)
        if (q.answer === 1 && /^(对[，。！]|对的)/.test(ex)) B.push(`${s.id}/${q.id}: answer=1(✗错) 但 explain 以「对」开头｜${ex.slice(0, 50)}`)
      }
      // C1 answer 指错签名（判别式，需人工复核）
      if (q.type === 'choice' && opts[q.answer]) {
        const an = norm(opts[q.answer]), exn = norm(q.explain || '')
        const toks = (str: string) => [...(str.match(/[0-9][0-9.]*/g) || []), ...(str.match(/[A-Za-z]{2,}/g) || []), ...(str.match(/[\u4e00-\u9fa5]{2,}/g) || [])]
        const atoks = toks(an)
        const ansHit = exn.includes(an) || atoks.some(t => exn.includes(t))
        if (!ansHit && !exn.includes('=')) {
          let otherHit = ''
          for (let i = 0; i < opts.length; i++) {
            if (i === q.answer) continue
            const otoks = toks(norm(opts[i])).filter(t => !an.includes(t) && t.replace(/\./g, '').length >= 2)
            const hitTok = otoks.find(t => exn.includes(t))
            if (hitTok) { otherHit = `opt[${i}]「${opts[i]}」「${hitTok}」`; break }
          }
          if (otherHit) C1.push(`${s.id}/${q.id}: ${otherHit} 独有词现于 explain｜答「${opts[q.answer]}」｜${q.q.slice(0, 24)}｜${(q.explain || '').slice(0, 50)}`)
          else C2.push(`${s.id}/${q.id}: 意译存疑｜答「${opts[q.answer]}」｜${q.q.slice(0, 24)}｜${(q.explain || '').slice(0, 50)}`)
        }
      }
      // D 算术机验（容差 1e-9；除法仅验整除；选项含多个数字串跳过——方法链展示非纯数值）
      const m = (q.q || '').match(RE_ARITH)
      if (m && q.type === 'choice') {
        const a = Number(m[1]), b = Number(m[3])
        let r = op(a, m[2], b)
        if (m[2] === '÷' || m[2] === '/') r = (b !== 0 && a % b === 0) ? a / b : null
        if (r !== null && Number.isFinite(r)) {
          const runs = String(opts[q.answer]).match(/[0-9.]+/g) || []
          if (runs.length === 1 && Math.abs(Number(runs[0]) - r) > 1e-9) D.push(`${s.id}/${q.id}: ${m[1]}${m[2]}${m[3]} 应=${r} 但 options[${q.answer}]=「${opts[q.answer]}」`)
        }
      }
      // E 题干查重（同科）
      const stem = norm(q.q)
      if (seenStems.has(stem)) E.push(`${s.id}: 「${q.q.slice(0, 24)}」重复（${seenStems.get(stem)} 与 ${q.id}）`)
      else seenStems.set(stem, q.id)
    }
  }
  for (const k of Object.keys(s.questions)) {
    if (!s.units.some(u => u.id === k)) F.push(`${s.id}: 孤儿题组 ${k}（不在 UNITS）`)
  }
}

const rpt = (name: string, arr: string[], kind: string) => {
  console.log(`\n===== ${name}：${arr.length} 处（${kind}）=====`)
  for (const x of arr) console.log('  ' + x)
}
console.log(`扫描：${SUBJECTS.length} 科 ${totalQ} 题`)
rpt('A 结构', A, '硬伤')
rpt('B 判断题矛盾', B, '硬伤候选')
rpt('C1 answer 指错签名', C1, '硬伤候选·需人工复核')
console.log(`\n===== C2 意译存疑：${C2.length} 处（意译常态，仅计数不逐条列）=====`)
rpt('D 算式机验', D, '硬伤')
rpt('E 题干重复', E, '观察')
rpt('F 单元完整性', F, '硬伤')
console.log(`\n[汇总] A:${A.length} B:${B.length} C1:${C1.length} C2:${C2.length} D:${D.length} E:${E.length} F:${F.length}`)
if (A.length || B.length || D.length || F.length) process.exit(1)
