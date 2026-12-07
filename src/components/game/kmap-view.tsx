'use client'

// 知识地图（网页版移植，与小程序 pages/kmap 逐区块同构，Task 38）：
// 学科切换 + 单元知识树（考点掌握状态：已掌握/待加强/待学习）+ 学科总览 + AI 推荐补漏。
// 考点掌握度来自 kpStats（真实答题记录）；网页端题库常驻内存，无加载态。
// 单元状态语义与锁定规则（第一关恒解锁，其后通关上一关解锁）与小程序完全一致。
import { useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { Button } from '@/components/ui/button'
import { SUBJECTS, getSubject } from '@/lib/questions'
import type { Subject, SubjectId } from '@/lib/questions'
import { isUnitUnlocked, useGame } from '@/lib/game'
import { sfx } from '@/lib/sound'
import { buildKmap, kmapRecommend, subjectsForTextbook } from '@/lib/insight'

interface KmapViewProps {
  onStartLevel: (subjectId: SubjectId, unitId: string) => void
  onGoHome: () => void
}

// 单元卡状态配色（与小程序 uc-mastered/uc-weak/uc-new/uc-progress 同语义）
const UNIT_TONE = {
  mastered: { ring: 'border-emerald-300 bg-emerald-50/60', chip: 'bg-emerald-100 text-emerald-700', bar: 'bg-emerald-500', label: 'text-emerald-600' },
  weak: { ring: 'border-rose-300 bg-rose-50/60', chip: 'bg-rose-100 text-rose-600', bar: 'bg-rose-500', label: 'text-rose-500' },
  progress: { ring: 'border-sky-300 bg-sky-50/60', chip: 'bg-sky-100 text-sky-700', bar: 'bg-sky-500', label: 'text-sky-600' },
  new: { ring: 'border-gray-200 bg-white', chip: 'bg-gray-100 text-gray-500', bar: 'bg-gray-300', label: 'text-gray-400' },
} as const

export default function KmapView({ onStartLevel, onGoHome }: KmapViewProps) {
  const textbook = useGame((s) => s.textbook)
  const kpStats = useGame((s) => s.kpStats || {})
  const levels = useGame((s) => s.levels)

  // 学科标签：同一学科多出版社版本按学科名去重，取第一个版本（与小程序 init 同构）
  const subjects = useMemo(() => {
    const all = subjectsForTextbook(SUBJECTS, textbook)
    const seen: Record<string, boolean> = {}
    const tabs: Subject[] = []
    for (const sub of all) {
      if (seen[sub.name]) continue
      seen[sub.name] = true
      tabs.push(sub)
    }
    return tabs
  }, [textbook])

  const [activeIndex, setActiveIndex] = useState(0)
  const active = subjects[Math.min(Math.max(0, activeIndex), subjects.length - 1)]

  const data = useMemo(() => {
    if (!active) return null
    const bank = getSubject(active.id)
    const units = buildKmap(bank, kpStats)
    // 已解锁的最远单元下标：AI 推荐只挑已解锁单元里的薄弱点；锁定态预计算
    let unlockedIndex = 0
    units.forEach((u, i) => {
      if (isUnitUnlocked(active.id, i, levels)) unlockedIndex = i
      else u.locked = true
    })
    const recommend = kmapRecommend(units, unlockedIndex)
    // 学科总览：考点掌握数 / 已通关单元 / 当前学习单元
    let masteredCount = 0
    let totalTags = 0
    let completedUnits = 0
    let currentUnitName = ''
    units.forEach((u, i) => {
      masteredCount += u.mastered
      totalTags += u.total
      const p = levels[`${active.id}:${u.id}`]
      if (p && p.completed) completedUnits++
      if (!currentUnitName && isUnitUnlocked(active.id, i, levels) && (!p || !p.completed)) currentUnitName = u.name
    })
    if (!currentUnitName && units.length > 0) currentUnitName = units[units.length - 1].name
    const progressPct = totalTags > 0 ? Math.round((masteredCount / totalTags) * 100) : 0
    return { units, recommend, masteredCount, totalTags, progressPct, completedUnits, currentUnitName }
  }, [active, kpStats, levels])

  if (!active || !data) {
    return (
      <div className="mx-auto flex w-full max-w-xl flex-col items-center gap-3 px-4 pb-24 pt-16 text-center">
        <span className="block text-6xl leading-none">🗺️</span>
        <h2 className="text-xl font-black text-gray-700">这个教材组合下暂无科目</h2>
        <p className="text-sm font-bold text-gray-500">先回首页换一个年级/册别试试吧</p>
        <Button
          variant="outline"
          onClick={() => {
            sfx.click()
            onGoHome()
          }}
          className="mt-2 rounded-2xl border-2 px-6 py-3 font-black"
        >
          ← 返回首页
        </Button>
      </div>
    )
  }

  const startUnit = (unitIndex: number, unitId: string) => {
    if (!isUnitUnlocked(active.id, unitIndex, levels)) {
      toastLock()
      return
    }
    sfx.click()
    onStartLevel(active.id, unitId)
  }
  const toastLock = () => {
    // 锁定单元点击：轻提示（与小程序 toast 同文案）
    import('@/hooks/use-toast').then(({ toast }) => toast({ title: '先通过上一关，才能练这个单元哦' }))
  }

  return (
    <div className="mx-auto w-full max-w-2xl px-3 pb-28 pt-4">
      <Button
        size="sm"
        variant="outline"
        onClick={() => {
          sfx.click()
          onGoHome()
        }}
        className="mb-3 rounded-xl border-2 font-black"
      >
        ← 返回
      </Button>

      {/* 头卡 */}
      <div className="mb-3 rounded-3xl border-2 border-emerald-200 bg-white p-4 dl-shadow-lift">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="text-3xl leading-none">🗺️</span>
            <div>
              <h2 className="text-lg font-black text-[#3c3c3c]">知识地图</h2>
              <p className="text-xs font-bold text-gray-400">发现薄弱点，找到学习方向</p>
            </div>
          </div>
          <span className="shrink-0 rounded-full bg-violet-100 px-2.5 py-1 text-xs font-black text-violet-600">✨ AI 推荐</span>
        </div>
      </div>

      {/* 学科标签 */}
      {subjects.length > 1 && (
        <div className="mb-3 flex gap-2 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {subjects.map((s, i) => (
            <button
              key={s.id}
              onClick={() => {
                sfx.click()
                setActiveIndex(i)
              }}
              className={`shrink-0 rounded-full px-3.5 py-1.5 text-sm font-black transition-all ${
                i === activeIndex ? 'bg-[#58cc02] text-white shadow-[0_2px_0_0_#58a700]' : 'bg-white text-gray-500 ring-2 ring-gray-200'
              }`}
            >
              {s.emoji} {s.name}
            </button>
          ))}
        </div>
      )}

      {/* 学科总览 */}
      <div className="mb-3 rounded-3xl border-2 border-gray-200 bg-white p-4">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-sm font-black text-[#3c3c3c]">
              {active.grade}
              {active.name}
            </p>
            <p className="mt-0.5 text-[11px] font-bold text-gray-400">
              已通关 {data.completedUnits}/{data.units.length} 单元 · 掌握 {data.masteredCount}/{data.totalTags} 个考点
            </p>
          </div>
          <p className="shrink-0 text-2xl font-black text-[#58cc02]">{data.progressPct}%</p>
        </div>
        <div className="mt-2 h-3 overflow-hidden rounded-full bg-gray-100">
          <div className="h-full rounded-full bg-[#58cc02] transition-all" style={{ width: `${data.progressPct}%` }} />
        </div>
        {data.currentUnitName && <p className="mt-2 text-xs font-bold text-gray-500">📍 当前学到：{data.currentUnitName}</p>}
      </div>

      {/* AI 推荐补漏 */}
      {data.recommend && (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-4 rounded-3xl border-2 border-violet-200 bg-gradient-to-b from-violet-50 to-white p-4"
        >
          <p className="text-xs font-black text-violet-500">✨ AI 推荐补漏</p>
          <p className="mt-1.5 text-[15px] font-black leading-relaxed text-[#3c3c3c]">
            优先复习 <span className="text-violet-600">{data.recommend.tag}</span>
          </p>
          <p className="mt-1 text-xs font-bold text-gray-500">前置知识：{data.recommend.prereq}</p>
          {data.recommend.unitName && <p className="mt-0.5 text-xs font-bold text-gray-500">来自单元：{data.recommend.unitName}</p>}
          {data.recommend.pct !== null && (
            <p className="mt-0.5 text-xs font-bold text-gray-500">当前正确率 {data.recommend.pct}%，练一练就能补上</p>
          )}
          <Button
            onClick={() => startUnit(data.recommend!.unitIndex, data.recommend!.unitId)}
            className="mt-3 w-full rounded-2xl bg-[#58cc02] py-3 font-black text-white shadow-[0_4px_0_0_#58a700] hover:bg-[#6fe113]"
          >
            开始专项练习
          </Button>
        </motion.div>
      )}

      {/* 单元目录 */}
      <p className="mb-2 text-sm font-black text-[#3c3c3c]">📚 单元目录</p>
      <div className="flex flex-col gap-3">
        {data.units.map((u, ui) => {
          const tone = UNIT_TONE[u.state]
          return (
            <motion.div
              key={u.id}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: Math.min(0.04 * ui, 0.4) }}
              className={`rounded-3xl border-2 p-4 ${tone.ring}`}
            >
              <div className="flex items-start gap-3">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white text-sm font-black text-gray-500 shadow-sm ring-2 ring-gray-100">
                  {u.index + 1}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-[15px] font-black text-[#3c3c3c]">
                      {u.emoji} {u.name}
                    </p>
                    <span className={`rounded-full px-2 py-0.5 text-[11px] font-black ${tone.chip}`}>{u.stateLabel}</span>
                  </div>
                  {u.title && <p className="mt-0.5 text-xs font-bold text-gray-400">{u.title}</p>}
                  {/* 考点掌握 chips */}
                  <div className="mt-2 flex flex-wrap items-center gap-1.5">
                    <span className="text-[11px] font-black text-gray-400">🎯 重点</span>
                    {u.tags.map((t) => (
                      <span
                        key={t.name}
                        title={t.pct === null ? '未作答' : `正确率 ${t.pct}%（${t.c}/${t.total}）`}
                        className={`rounded-full px-2 py-0.5 text-[11px] font-black ${tone.chip}`}
                      >
                        {t.emoji} {t.name}
                      </span>
                    ))}
                    {u.tags.length === 0 && <span className="text-[11px] font-bold text-gray-300">暂无考点</span>}
                  </div>
                  <div className="mt-2.5 flex items-center gap-2">
                    <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-white/80 ring-1 ring-gray-100">
                      <div className={`h-full rounded-full ${tone.bar} transition-all`} style={{ width: `${u.progressPct}%` }} />
                    </div>
                    <span className="shrink-0 text-[11px] font-black text-gray-400">
                      已掌握 {u.mastered}/{u.total}
                    </span>
                  </div>
                </div>
              </div>
              <div className="mt-3">
                {u.locked ? (
                  <button
                    onClick={() => toastLock()}
                    className="w-full rounded-2xl bg-gray-100 py-3 text-sm font-black text-gray-400"
                  >
                    🔒 通关上一单元解锁
                  </button>
                ) : (
                  <button
                    onClick={() => startUnit(ui, u.id)}
                    className="w-full rounded-2xl bg-[#58cc02] py-3 text-sm font-black text-white shadow-[0_3px_0_0_#58a700] transition-all active:translate-y-[3px] active:shadow-none"
                  >
                    ✏️ 同步练习
                  </button>
                )}
              </div>
            </motion.div>
          )
        })}
      </div>
    </div>
  )
}
