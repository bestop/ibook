// 六年级上册扩题插入工具：在每单元题目数组末尾追加 10 题（7 choice + 3 judge）
// Type A（单行排版）：QUESTIONS 记录内按 `  uid: [` 定位，插入单行对象
// Type B（分单元常量）：按 `const UNITn: RawQuestion[] = [` 定位，插入多行对象
// 用法（数据脚本内）：
//   await expand('bank-chinese54', { style: 'single', headerFrom: '...', headerTo: '...',
//     idPrefix: { u1: 'y1', ... }, newByUnit: { u1: [...], ... } })
import { readFileSync, writeFileSync } from 'fs'

function tsStr(s) {
  if (s.includes('\\')) throw new Error('字符串含反斜杠: ' + s)
  if (s.includes('\n')) throw new Error('字符串含换行: ' + s)
  if (s.includes("'")) return '"' + s.replace(/"/g, '\\"') + '"'
  return `'${s}'`
}

function fmtSingle(q, id) {
  return `    { id: '${id}', type: '${q.type}', q: ${tsStr(q.q)}, options: [${q.options.map(tsStr).join(', ')}], answer: ${q.answer}, explain: ${tsStr(q.explain)}, tag: '${q.tag}' },`
}

function fmtMulti(q, id) {
  return [
    '  {',
    `    id: '${id}', type: '${q.type}', tag: '${q.tag}',`,
    `    q: ${tsStr(q.q)},`,
    `    options: [${q.options.map(tsStr).join(', ')}],`,
    `    answer: ${q.answer},`,
    `    explain: ${tsStr(q.explain)},`,
    '  },',
  ].join('\n')
}

export function expand(name, opts) {
  const file = 'src/lib/' + name + '.ts'
  let src = readFileSync(file, 'utf8')

  // 1) 头注释
  if (opts.headerFrom) {
    if (!src.includes(opts.headerFrom)) throw new Error(`${name}: 未找到头注释 ${opts.headerFrom}`)
    src = src.replace(opts.headerFrom, opts.headerTo)
  }

  // 2) 逐单元插入
  for (const [uid, qs] of Object.entries(opts.newByUnit)) {
    if (qs.length !== 10) throw new Error(`${name}/${uid}: 新题必须 10 道，实际 ${qs.length}`)
    const nC = qs.filter((q) => q.type === 'choice').length
    const nJ = qs.filter((q) => q.type === 'judge').length
    if (nC !== 7 || nJ !== 3) throw new Error(`${name}/${uid}: 应为 7 选择 + 3 判断，实际 choice=${nC} judge=${nJ}`)
    // 答案下标合法性 + 选项互异
    for (const q of qs) {
      if (new Set(q.options).size !== q.options.length) throw new Error(`${name}/${uid}: 选项有重复`)
      if (!(q.answer >= 0 && q.answer < q.options.length)) throw new Error(`${name}/${uid}: answer 越界`)
    }
    const prefix = (opts.idPrefix && opts.idPrefix[uid]) || uid
    const lines = qs.map((q, i) => {
      const id = `${prefix}-${11 + i}`
      return opts.style === 'const' ? fmtMulti(q, id) : fmtSingle(q, id)
    })
    const block = lines.join('\n')

    if (opts.style === 'const') {
      const UNIT = opts.unitConsts[uid]
      const startMark = `const ${UNIT}: RawQuestion[] = [`
      const start = src.indexOf(startMark)
      if (start < 0) throw new Error(`${name}: 未找到 ${startMark}`)
      const rest = src.slice(start)
      const m = rest.match(/\n(\]),?\n/)
      if (!m) throw new Error(`${name}/${UNIT}: 未找到数组结束`)
      const end = start + m.index
      const tail = rest.slice(0, m.index)
      if (!tail.includes(`id: '${prefix}-10'`)) throw new Error(`${name}/${UNIT}: 锚点缺少原题 ${prefix}-10`)
      src = src.slice(0, end) + '\n' + block + src.slice(end)
    } else {
      const startMark = `  ${uid}: [`
      const start = src.indexOf(startMark)
      if (start < 0) throw new Error(`${name}: 未找到 ${startMark}`)
      const rest = src.slice(start)
      const closeIdx = rest.indexOf('\n  ],')
      if (closeIdx < 0) throw new Error(`${name}/${uid}: 未找到单元数组结束`)
      const head = rest.slice(0, closeIdx)
      if (!head.includes(`id: '${prefix}-10'`)) throw new Error(`${name}/${uid}: 锚点缺少原题 ${prefix}-10`)
      const insertAt = start + closeIdx
      src = src.slice(0, insertAt) + '\n' + block + src.slice(insertAt)
    }
  }

  writeFileSync(file, src)
  const total = Object.values(opts.newByUnit).reduce((s, qs) => s + qs.length, 0)
  console.log(`${name}: 已追加 ${Object.keys(opts.newByUnit).length} 单元共 ${total} 题`)
}
