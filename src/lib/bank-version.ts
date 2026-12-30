// 题库内容载荷与版本号（服务端专用，仅 /api/mp/* 路由引用）：
// bank 与 manifest 两接口共用同一哈希算法，保证对同一科目算出的 version 完全一致。
// 小程序端把 manifest 里该科目的 version 与本地缓存的 bank.version 比对，
// 一致才命中缓存——题库内容更新（扩题/改题）后 version 变化，缓存自动失效重拉。
// 单独成文件而不放进 questions.ts：questions.ts 会被客户端组件引用，不能引入 node:crypto。
import { createHash } from 'crypto'
import type { LoadedSubject } from './questions'
import { getUnitKnowledge } from './bank-knowledge'

// 单科目题库载荷：与 /api/mp/bank 返回的 units 结构完全一致（字段裁剪后）。
// 附带本单元核心知识点（tx2 主端地图页渲染知识点区，伴侣端刻意不展示）；
// 无数据的单元省略 knowledge 字段。载荷内容/顺序不变则 version 哈希不变，
// 小程序端缓存不无谓失效（2026-12-30 懒加载改造已逐科比对 version 一致）。
export function bankUnitsPayload(s: LoadedSubject) {
  return s.units.map((u) => {
    const knowledge = getUnitKnowledge(s.id, u.id)
    return {
      id: u.id,
      questions: (s.questions[u.id] || []).map((q) => ({
        id: q.id,
        type: q.type,
        q: q.q,
        options: q.options,
        answer: q.answer,
        explain: q.explain,
        tag: q.tag,
      })),
      ...(knowledge.length > 0 ? { knowledge } : {}),
    }
  })
}

// 单科目题库内容版本号：sha1(units JSON) 前 12 位（与 bank 接口原实现同口径）
export function bankVersionOf(s: LoadedSubject) {
  return createHash('sha1')
    .update(JSON.stringify(bankUnitsPayload(s)))
    .digest('hex')
    .slice(0, 12)
}
