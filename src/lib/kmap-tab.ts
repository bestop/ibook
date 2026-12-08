/**
 * 知识地图学科 tab 的多版本科目选择规则（Task 41，纯函数层）
 *
 * 背景：数学/英语同一年级册别下并存多个教材版本（沪教/人教/北师大/苏教/外研），
 * 旧逻辑按学科名去重后「取清单第一个版本」，导致「全部版本」下默认版本各年级
 * 不一致（如四上数学默认沪教、五下数学默认人教）。
 *
 * 新规则（用户指令「记忆式默认」）：
 *  ① 最近在玩：dayAccuracy 按日记录了各科目答题活动（'YYYY-MM-DD' → s[subjectId]），
 *     取组内出现活动日期最新的版本——真正的「最近」信号，数据云端互通、零迁移；
 *  ② 练得最多：并列或无学情记录时，比该版本全部单元的累计游玩次数之和（levels.plays）；
 *  ③ 清单默认：再并列保持 SUBJECTS 清单顺序第一个（与小程序 init 历史行为一致）。
 *
 * 全部为纯函数、零副作用；小程序端如需同构可在 tx2 镜像同一段逻辑。
 */
import type { Subject } from '@/lib/questions'

// 与 game.ts 的 DayAccuracy/LevelProgress 结构兼容的轻量类型（避免耦合大文件）
export type KmapDayAccuracyLite = Record<string, { s?: Record<string, { c?: number; w?: number }> }>
export type KmapLevelsLite = Record<string, { completed?: boolean; plays?: number }>

export interface SubjectVersionGroup {
  /** 学科名（语文/数学/英语），归并键 */
  name: string
  /** 同名多版本，保持清单顺序 */
  versions: Subject[]
}

/** 按学科名归并多版本（保持清单首次出现顺序；单版本科目组长度为 1） */
export function groupVersionsBySubject(list: Subject[]): SubjectVersionGroup[] {
  const groups: SubjectVersionGroup[] = []
  const index: Record<string, number> = {}
  for (const sub of list || []) {
    const name = sub.name || sub.id || '科目'
    const at = index[name]
    if (at === undefined) {
      index[name] = groups.length
      groups.push({ name, versions: [sub] })
    } else {
      groups[at].versions.push(sub)
    }
  }
  return groups
}

/**
 * 组内选默认版本（记忆式默认，见文件头规则 ①②③）
 * 比较键：最近活动日期（字典序即时间序）→ 累计 plays → 清单顺序（严格大于保证稳定）
 */
export function pickPreferredSubject(
  group: Subject[],
  dayAccuracy?: KmapDayAccuracyLite,
  levels?: KmapLevelsLite
): Subject {
  if (!group || group.length <= 1) return group?.[0]
  const acc = dayAccuracy || {}
  let best = group[0]
  let bestLastDate = ''
  let bestPlays = -1
  for (const sub of group) {
    // ① 最近在玩：该版本科目在 dayAccuracy 中出现答题活动的最新日期
    let lastDate = ''
    for (const d of Object.keys(acc)) {
      const s = acc[d]?.s?.[sub.id]
      if (s && (s.c || 0) + (s.w || 0) > 0 && d > lastDate) lastDate = d
    }
    // ② 练得最多：该版本全部单元累计游玩次数之和
    let plays = 0
    for (const u of sub.units || []) {
      plays += levels?.[`${sub.id}:${u.id}`]?.plays || 0
    }
    if (lastDate > bestLastDate || (lastDate === bestLastDate && plays > bestPlays)) {
      best = sub
      bestLastDate = lastDate
      bestPlays = plays
    }
  }
  return best
}
