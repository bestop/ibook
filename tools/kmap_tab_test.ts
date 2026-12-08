/**
 * kmap-tab.ts 记忆式默认选择的单元断言（Task 41，bun 直接运行：bun tools/kmap_tab_test.ts）
 * 覆盖：按名归并保序 / 无记录回退清单默认 / 最近在玩优先 / 同日并列比 plays / plays 裁决
 */
import { groupVersionsBySubject, pickPreferredSubject } from '../src/lib/kmap-tab'
import type { Subject } from '../src/lib/questions'

let pass = 0
let fail = 0
function assert(cond: boolean, label: string) {
  if (cond) {
    pass++
    console.log(`  ✓ ${label}`)
  } else {
    fail++
    console.error(`  ✗ ${label}`)
  }
}

// 造两个版本的数学（manifest 顺序：she 在前）与一个单版本语文
const mathShe = { id: 'math4', name: '数学', publisherKey: 'she', units: [{ id: 'u1' }, { id: 'u2' }] } as unknown as Subject
const mathRj = { id: 'math4rj', name: '数学', publisherKey: 'rj', units: [{ id: 'u1' }, { id: 'u2' }] } as unknown as Subject
const cnRj = { id: 'chinese4', name: '语文', publisherKey: 'rj', units: [{ id: 'u1' }] } as unknown as Subject
const group = [mathShe, mathRj] // 清单顺序：沪教在前
const dayAcc: Record<string, { s: Record<string, { c: number; w: number }> }> = {}
const levels = (m: Record<string, { completed?: boolean; plays?: number }>) => m

console.log('— groupVersionsBySubject —')
const g = groupVersionsBySubject([cnRj, mathShe, mathRj])
assert(g.length === 2, '语文+数学归并为 2 组')
assert(g[0].name === '语文' && g[0].versions.length === 1, '语文单版本组')
assert(g[1].name === '数学' && g[1].versions.length === 2, '数学双版本组')
assert(g[1].versions[0] === mathShe && g[1].versions[1] === mathRj, '组内保持清单顺序（she 在前）')

console.log('— pickPreferredSubject：无任何记录 → 清单默认 —')
assert(pickPreferredSubject(group, dayAcc, levels({})) === mathShe, '无记录回退清单第一个（沪教）')

console.log('— pickPreferredSubject：最近在玩优先 —')
dayAcc['2026-12-07'] = { s: { math4: { c: 5, w: 1 } } } // 昨天玩了沪教
dayAcc['2026-12-08'] = { s: { math4rj: { c: 3, w: 0 } } } // 今天玩了人教
assert(pickPreferredSubject(group, dayAcc, levels({})) === mathRj, '今天玩过人教 → 人教优先（最近信号）')

console.log('— pickPreferredSubject：同日并列 → plays 裁决 —')
dayAcc['2026-12-08'] = { s: { math4: { c: 2, w: 0 }, math4rj: { c: 2, w: 0 } } } // 今天两个版本都玩过
const pick = pickPreferredSubject(group, dayAcc, levels({ 'math4:u1': { plays: 1 } }))
assert(pick === mathShe, '同日并列：沪教 plays=1 > 人教 plays=0 → 沪教')

console.log('— pickPreferredSubject：无学情时纯 plays 裁决 —')
const pick2 = pickPreferredSubject(group, {}, levels({ 'math4rj:u1': { plays: 9 } }))
assert(pick2 === mathRj, '无 dayAccuracy，人教 plays=9 → 人教')

console.log('— pickPreferredSubject：零作答日期不计入最近信号 —')
dayAcc['2026-12-08'] = { s: { math4: { c: 0, w: 0 }, math4rj: { c: 0, w: 0 } } } // 当日全零（无效活动）
const pick3 = pickPreferredSubject(group, dayAcc, levels({}))
assert(pick3 === mathShe, '今日记录全零视为无活动 → 回退昨天沪教')
assert(pickPreferredSubject([cnRj]) === cnRj, '单版本组直接返回唯一项')

console.log(`\n结果：${pass} 通过 / ${fail} 失败`)
process.exit(fail > 0 ? 1 : 0)
