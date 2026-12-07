// 题库质量体检·修复器：答案下标分布（全押 A 矫正）+ judge 模板统一 + 个例笔误
// 原则：题干/解析/选项文本一律不动，只做 ①选项位置互换（answer 同步改）②3 选项题补第 4 个干扰项
//       ③judge options 模板统一为 ['√ 对','✗ 错']（9 个旧文件）④个例解析笔误
// 范围：标准文件只动新增批（id 以 -11..-20 结尾）；4 个 qN 体系五四制文件（出生即全押 A）动全部选择题
// 用法: node scripts/fix_answer_spread.mjs [--apply]（缺省只预演不写盘）
import ts from 'typescript'
import { readFileSync, writeFileSync } from 'fs'
import path from 'path'

const ROOT = path.resolve(import.meta.dirname, '..')
const APPLY = process.argv.includes('--apply')
const TRANSPILE = { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }
const NEW_RE = /-(1[1-9]|20)$/
const QN_FILES = new Set(['bank-math3', 'bank-math4', 'bank-english3', 'bank-english4'])
const TPL_FILES = ['bank-math3', 'bank-math4', 'bank-english3', 'bank-english4', 'bank-chinese', 'bank-math', 'bank-english', 'bank-math6', 'bank-math54']
const SPECIAL_RE = /^(无法确定|都对|都不对|猜想都对|以上.*)$/

// —— bank-chinese.ts 3 选项题的第 4 个干扰项（与既有三项不重复、同语域、明显错误）——
const FOURTH = {
  'q1-15': '有点怀疑，不太相信', 'q1-16': '梨子、葡萄、柿子', 'q1-17': '秋风吹落的树叶', 'q1-18': '作者害怕珍珠鸟飞走',
  'q2-14': '亏欠', 'q2-15': '想把璧摔碎，出出气', 'q2-16': '渑池会规定必须表演一个节目', 'q2-18': '一个关口的粮食够一万人吃',
  'q3-11': '小白蛇想在人间找个朋友', 'q3-12': '侄女', 'q3-13': '把它的尾巴做成毛笔', 'q3-14': '织女的眼泪流成的', 'q3-15': '求织女赐一段好姻缘', 'q3-18': '把报酬退还给别人',
  'q4-11': '杭州城里的九条街', 'q4-12': '才、刚刚', 'q4-13': '唐朝的都城长安', 'q4-14': '圆明园的门票是全世界最贵的', 'q4-15': '由玉石雕刻而成', 'q4-16': '老年人的生活红红火火', 'q4-18': '反问',
  'q5-11': '作比较', 'q5-13': '太阳从东方升起，从西方落下', 'q5-14': '没有太阳，地球上也有白天黑夜', 'q5-15': '长城', 'q5-16': '作者爬上金字塔顶看到的风景', 'q5-17': '像写诗一样优美押韵',
  'q6-11': '《钢铁是怎样炼成的》', 'q6-12': '戴着金戒指的手', 'q6-13': '表现母亲换了好几个工作', 'q6-14': '一盒彩笔', 'q6-16': '玻璃被石头砸裂了', 'q6-17': '给“我”买了一大包零食', 'q6-18': '写上收信人的地址',
  'q7-11': '竹喧归浣女，莲动下渔舟', 'q7-12': '渔民烧火做饭的灶火', 'q7-13': '去世的老朋友的宅子', 'q7-14': '宋代', 'q7-15': '金黄的爪子和雪白的翅膀', 'q7-16': '说明白鹭捉鱼的本领最大', 'q7-17': '早上、中午、晚上', 'q7-18': '一位会写诗的老朋友',
  'q8-11': '读书要读三遍才有效', 'q8-12': '快速、迅速', 'q8-13': '明代', 'q8-14': '一台收音机', 'q8-15': '专挑最厚最难的书读', 'q8-16': '林徽因',
}

const FOURTH_FILE = 'bank-chinese'

function loadBankFile(rel) {
  const src = readFileSync(path.join(ROOT, 'src/lib', rel + '.ts'), 'utf8')
  const js = ts.transpileModule(src, TRANSPILE).outputText
  return new Function('exports', 'module', 'require', js + '\nreturn exports')({}, {}, () => ({}))
}

// 载入注册表
const qsrc = readFileSync(path.join(ROOT, 'src/lib/questions.ts'), 'utf8')
const qjs = ts.transpileModule(qsrc, TRANSPILE).outputText
const subjects = new Function('exports', 'module', 'require', qjs + '\nreturn exports')({}, {}, (spec) => loadBankFile(spec.replace('./', ''))).SUBJECTS

// 收集需要修改的文件与题目计划
// plan: file -> { inserts: Map(qid->text), swaps: Map(qid->{from,to}), typo: bool }
const plans = new Map()
function plan(file) {
  if (!plans.has(file)) plans.set(file, { inserts: new Map(), swaps: new Map(), typo: [] })
  return plans.get(file)
}

let unitTouched = 0, qTouched = 0, stat = { inserted: 0, swapped: 0, tpl: 0 }

for (const s of subjects) {
  const file = 'bank-' + s.id
  const units = Array.isArray(s.units) ? s.units : Object.values(s.units)
  const isQN = QN_FILES.has(file)
  for (const u of units) {
    const qs = s.questions[u.id] || []
    const choice = qs.filter((q) => q.type === 'choice' && (isQN || NEW_RE.test(String(q.id))))
    const n = choice.length
    if (n < 4) continue
    // 目标配额：尽量均匀，0-3 各至少 1
    const base = Math.floor(n / 4), rem = n % 4
    const quota = [base, base, base, base]
    for (let i = 0; i < rem; i++) quota[i]++
    const c = [0, 0, 0, 0]
    for (const q of choice) c[q.answer]++
    const bound = Math.max(3, Math.ceil(n / 4))
    const satisfies = [0, 1, 2, 3].every((i) => c[i] > 0 && c[i] <= bound)
    if (satisfies) continue // 已合规（如 3/2/1/1 类分布）→ 不动
    unitTouched++
    const deficit = [0, 1, 2, 3].map((i) => quota[i] - c[i])
    const DBG = process.env.DEBUG_PLAN && (file === process.env.DEBUG_PLAN)
    // 特殊选项守卫：answer 位于特殊选项位置 → 该题固定；目标位置不得是特殊选项
    const fixed = new Set()
    const allowed = new Map()
    for (const q of choice) {
      const sp = q.options.map((o, i) => (SPECIAL_RE.test(String(o).trim()) ? i : -1)).filter((i) => i >= 0)
      if (sp.includes(q.answer)) { fixed.add(q.id); continue }
      allowed.set(q.id, [0, 1, 2, 3].filter((i) => !sp.includes(i)))
    }
    // 逐缺额指派（动态记账）：优先从仍超配额的下标取题，避免把原均衡下标掏空
    const pool = []
    for (let idx = 0; idx < 4; idx++) for (const q of choice) if (!fixed.has(q.id) && q.answer === idx) pool.push({ q, from: idx })
    const moved = new Set()
    const finalCount = [...c]
    const overOf = (i) => finalCount[i] - quota[i]
    const needOf = (i) => quota[i] - finalCount[i]
    if (DBG) console.log(`[DBG] ${file}/${u.id}: n=${n} c=${JSON.stringify(c)} quota=${JSON.stringify(quota)} pool=${pool.length}`)
    for (let guard = 0; guard < n * 4 + 8; guard++) {
      const d = [0, 1, 2, 3].find((i) => needOf(i) > 0)
      if (d === undefined) break
      const cand = pool.find(({ q, from }) => !moved.has(q.id) && from !== d && overOf(from) > 0 && allowed.get(q.id).includes(d))
        || pool.find(({ q, from }) => !moved.has(q.id) && from !== d && overOf(from) >= 0 && allowed.get(q.id).includes(d))
      if (!cand) { if (DBG) console.log(`[DBG]   下标 ${d} 无法指派`); break }
      moved.add(cand.q.id)
      finalCount[cand.from]--; finalCount[d]++
      if (DBG) console.log(`[DBG]   ${cand.q.id}: ${cand.from}→${d}`)
      plan(file).swaps.set(cand.q.id, { from: cand.from, to: d })
      qTouched++
    }
  }
}

// —— 逐文件文本手术 ——
const ITEM_RE = /"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'/g // 兼容单/双引号字面量（外研版同数组内混用）

function surgery(file, p) {
  const fpath = path.join(ROOT, 'src/lib', file + '.ts')
  let text = readFileSync(fpath, 'utf8')
  let edits = 0
  // ① judge 模板统一（兼容单/双引号字面量与共享常量两种形态；整文件精确替换）
  if (TPL_FILES.includes(file)) {
    const tplRe = /options: \[(['"])(?:对|√ 对)\1, (['"])(?:错|× 错|✗ 错)\2\]/g
    const cnt = (text.match(tplRe) || []).length
    if (cnt) { text = text.replace(tplRe, "options: ['√ 对', '✗ 错']"); edits += cnt; stat.tpl += cnt }
    if (file === 'bank-english') {
      const c2 = text.split("const JUDGE_OPTS = ['√ 对', '× 错']").length - 1
      if (c2) { text = text.replace("const JUDGE_OPTS = ['√ 对', '× 错']", "const JUDGE_OPTS = ['√ 对', '✗ 错']"); edits += c2; stat.tpl += c2 }
    }
  }
  // ② 个例解析笔误
  if (file === 'bank-chinese1' && text.includes('对错啦：')) {
    text = text.replace('对错啦：', '错啦：'); edits++; p.typo.push('a6-18 对错啦→错啦')
  }
  // ③ 第 4 选项插入（按 id 定位对象块）
  for (const [qid, addText] of p.inserts) {
    const idPos = text.indexOf(`id: '${qid}'`)
    if (idPos < 0) throw new Error(`${file}: 找不到 ${qid}`)
    const endPos = text.indexOf('}', idPos)
    const span = text.slice(idPos, endPos)
    const m = span.match(/options: \[([^\]]*)\]/)
    if (!m) throw new Error(`${file}/${qid}: 找不到 options 数组`)
    const items = m[1].match(ITEM_RE) || []
    if (items.length !== 3) throw new Error(`${file}/${qid}: 期望 3 个选项，实际 ${items.length}`)
    const newSpan = span.replace(/options: \[[^\]]*\]/, `options: [${items.join(', ')}, '${addText}']`)
    text = text.slice(0, idPos) + newSpan + text.slice(endPos)
    edits++; stat.inserted++
  }
  // ④ 答案下标换位（options[from]↔options[to]，answer 改 to）
  for (const [qid, sw] of p.swaps) {
    const idPos = text.indexOf(`id: '${qid}'`)
    if (idPos < 0) throw new Error(`${file}: 找不到 ${qid}`)
    const endPos = text.indexOf('}', idPos)
    const span = text.slice(idPos, endPos)
    const arrM = span.match(/options: \[([^\]]*)\]/)
    if (!arrM) throw new Error(`${file}/${qid}: 找不到 options 数组`)
    const items = arrM[1].match(ITEM_RE) || []
    const tmp = items[sw.from]; items[sw.from] = items[sw.to]; items[sw.to] = tmp
    let newSpan = span.replace(/options: \[[^\]]*\]/, `options: [${items.join(', ')}]`)
    newSpan = newSpan.replace(/answer: \d+/, `answer: ${sw.to}`)
    text = text.slice(0, idPos) + newSpan + text.slice(endPos)
    edits++; stat.swapped++
  }
  if (edits && APPLY) writeFileSync(fpath, text, 'utf8')
  return edits
}

let totalEdits = 0
if (!process.env.DEBUG_PLAN) {
  for (const [qid, txt] of Object.entries(FOURTH)) plan(FOURTH_FILE).inserts.set(qid, txt)
  for (const f of [...TPL_FILES, 'bank-chinese1']) plan(f) // 模板统一/笔误修复独立于分布修复
  for (const [file, p] of plans) totalEdits += surgery(file, p)
}
console.log(`计划: ${unitTouched} 个单元 / ${qTouched} 题换位 / ${stat.inserted} 题补第4选项 / ${stat.tpl} 处 judge 模板统一 / 1 处笔误`)
console.log(`文件编辑数: ${totalEdits}（${APPLY ? '已写盘' : '预演模式，未写盘'}）`)
