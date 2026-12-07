// 线上验证：32 科全部 20 题/单元 + version 更新
const subjects = []
for (const g of [2, 3, 4, 5]) {
  subjects.push(
    'chinese' + g + 'b',
    'math' + g + 'b', 'math' + g + 'rjb', 'math' + g + 'bsb', 'math' + g + 'sjb',
    'english' + g + 'b', 'english' + g + 'rjb', 'english' + g + 'wyb',
  )
}

let ok = 0, bad = 0
for (const s of subjects) {
  try {
    const res = await fetch('https://lx.hikid.vip/api/mp/bank?subject=' + s)
    const j = await res.json()
    if (j.error) { bad++; console.log(`✗ ${s}: ${j.error}`); continue }
    const counts = [...new Set(j.units.map((u) => u.questions.length))]
    const total = j.units.reduce((a, u) => a + u.questions.length, 0)
    if (counts.length === 1 && counts[0] === 20) { ok++; console.log(`✓ ${s}: ${j.units.length}单元 全20题 共${total}题 version=${(j.version || '').slice(0, 10)}`) }
    else { bad++; console.log(`✗ ${s}: 单元题数分布 ${JSON.stringify(counts)}`) }
  } catch (e) {
    bad++
    console.log(`✗ ${s}: ${e.message}`)
  }
}
console.log(`\n线上验证: ${ok} 科全绿, ${bad} 科异常`)
process.exit(bad ? 1 : 0)
