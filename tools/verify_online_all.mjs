// 全科目线上验证：manifest 枚举 98 科 → 逐科拉 /api/mp/bank
// 校验 ①每单元 20 题 ②bank.version 与 manifest.version 同源同值（af4c76b 版本链）
const BASE = 'https://lx.hikid.vip'

const manifest = await (await fetch(BASE + '/api/mp/manifest')).json()
const subjects = manifest.subjects
console.log(`manifest: ${subjects.length} 科目, 全库 version=${manifest.version}`)

let okN = 0, badN = 0, versionMismatch = 0, totalQ = 0
const bad = []

async function check(s) {
  try {
    const res = await fetch(`${BASE}/api/mp/bank?subject=${s.id}`)
    const j = await res.json()
    if (j.error) { bad.push(`${s.id}: ${j.error}`); badN++; return }
    const counts = [...new Set(j.units.map((u) => u.questions.length))]
    const total = j.units.reduce((a, u) => a + u.questions.length, 0)
    totalQ += total
    if (counts.length === 1 && counts[0] === 20) okN++
    else { badN++; bad.push(`${s.id}: 单元题数分布 ${JSON.stringify(counts)}`) }
    if (j.version && s.version && j.version !== s.version) {
      versionMismatch++
      bad.push(`${s.id}: 版本链不一致 manifest=${s.version} bank=${j.version}`)
    }
  } catch (e) {
    badN++; bad.push(`${s.id}: ${e.message}`)
  }
}

// 并发 8 路拉取
const queue = [...subjects]
await Promise.all(Array.from({ length: 8 }, async () => {
  while (queue.length) await check(queue.shift())
}))

console.log(`\n线上普查: ${okN}/${subjects.length} 科每单元20题, 总题数 ${totalQ}, 版本链不一致 ${versionMismatch}`)
if (bad.length) { console.log('\n异常明细:'); for (const b of bad) console.log('  ✗ ' + b) }
process.exit(badN ? 1 : 0)
