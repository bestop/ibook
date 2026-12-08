'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { subjectsFor } from '@/lib/questions'
import { useGame } from '@/lib/game'
import type { TextbookChoice } from '@/lib/game'
import { sfx } from '@/lib/sound'
import IconChip from '@/components/game/icon-chip'

export const GRADE_LABELS: Record<number, string> = { 1: '一年级', 2: '二年级', 3: '三年级', 4: '四年级', 5: '五年级', 6: '六年级' }
export const TERM_LABELS: Record<'a' | 'b', string> = { a: '上册', b: '下册' }

// 可选的年级（含未开岛的占位）
const GRADE_OPTIONS: { num: number; open: boolean }[] = [
  { num: 1, open: true },
  { num: 2, open: true },
  { num: 3, open: true },
  { num: 4, open: true },
  { num: 5, open: true },
  { num: 6, open: true },
]

export type PubOptionKey = 'all' | 'rj' | 'rj54' | 'she' | 'bs' | 'sj' | 'wy'

// 版本短标签（首页筛选药丸 / 知识地图 tab 徽标共用，Task 41 统一到此处避免重复定义）
export const SHORT_PUB_LABEL: Record<PubOptionKey, string> = {
  all: '全部版本',
  rj: '人教版',
  rj54: '统编五四',
  she: '沪教版',
  bs: '北师大版',
  sj: '苏教版',
  wy: '外研版',
}

// 一～五年级：语文统编（人教社）；数学分沪教版、人教版、北师大版、苏教版四个版本；英语另有外研版（一年级起点）
const BASE_PUBLISHER_OPTIONS: { key: PubOptionKey; label: string }[] = [
  { key: 'all', label: '全部版本' },
  { key: 'she', label: '上海教育出版社（沪教数学 + 沪教英语）' },
  { key: 'rj', label: '人民教育出版社（统编语文 + 人教数学 + PEP英语）' },
  { key: 'bs', label: '北京师范大学出版社（北师大版数学）' },
  { key: 'sj', label: '江苏凤凰教育出版社（苏教版数学）' },
  { key: 'wy', label: '外语教学与研究出版社（外研版英语·一年级起点）' },
]

// 六年级语文、数学、英语分六三制与五四学制两个版本：六三制＝统编语文+人教数学+PEP英语（人教社），五四学制＝沪教数学+沪教英语（沪教社），另含统编语文五四学制版、北师大版与苏教版数学、外研版英语
const G6_PUBLISHER_OPTIONS: { key: PubOptionKey; label: string }[] = [
  { key: 'all', label: '全部版本' },
  { key: 'rj', label: '六三制 · 人民教育出版社（语文 + 数学 + PEP英语）' },
  { key: 'rj54', label: '五四学制 · 统编语文（人教社）' },
  { key: 'she', label: '五四学制 · 沪教数学 + 英语（上海教育出版社）' },
  { key: 'bs', label: '北师大版 · 数学（北京师范大学出版社）' },
  { key: 'sj', label: '苏教版 · 数学（江苏凤凰教育出版社）' },
  { key: 'wy', label: '外研版 · 英语（外语教学与研究出版社·一年级起点）' },
]

const publisherOptionsFor = (gradeNum: number) => (gradeNum === 6 ? G6_PUBLISHER_OPTIONS : BASE_PUBLISHER_OPTIONS)

// 下册：目前已开放统编语文（六年级分六三制/五四学制）、人教版数学与 PEP 英语（六三制）、沪教版数学、英语（五四学制·牛津上海版）、北师大版与苏教版数学、外研版英语（一年级起点）一至六年级
const B_PUBLISHER_OPTIONS: { key: PubOptionKey; label: string }[] = [
  { key: 'all', label: '全部版本' },
  { key: 'rj', label: '人民教育出版社（统编语文 + 人教数学 + PEP英语 · 六三制）' },
  { key: 'rj54', label: '人民教育出版社 · 统编语文（五·四学制）' },
  { key: 'she', label: '上海教育出版社（沪教数学 + 英语·五四学制）' },
  { key: 'bs', label: '北京师范大学出版社（北师大版数学）' },
  { key: 'sj', label: '江苏凤凰教育出版社（苏教版数学）' },
  { key: 'wy', label: '外研版 · 英语（外语教学与研究出版社·一年级起点）' },
]

/**
 * 当前年级/册别组合下真正有内容的版本选项（空选项自动隐藏）。
 * 供顶部选择器与首页筛选项共用。
 */
export function availablePublisherOptions(gradeNum: number, term: 'a' | 'b') {
  return (term === 'b' ? B_PUBLISHER_OPTIONS : publisherOptionsFor(gradeNum)).filter(
    (p) =>
      p.key === 'all' ||
      subjectsFor({ gradeNum, term, publisher: p.key }).length > 0
  )
}

/**
 * 教材选择器（顶部栏左上角）：
 * 按钮「📚 四年级·上册 ▼」+ 弹窗（年级 / 上下册 / 出版社 + 实时预览）
 * 选中状态存于全局 game store（localStorage 持久化），首页科目岛随之联动。
 */
export default function TextbookPicker() {
  const textbook = useGame((s) => s.textbook)
  const setTextbook = useGame((s) => s.setTextbook)
  const [open, setOpen] = useState(false)

  const visibleSubjects = subjectsFor(textbook)

  const pick = (patch: Partial<TextbookChoice>) => {
    sfx.click()
    let next = { ...textbook, ...patch }
    // 版本选项随年级/册别变化：切换后若当前版本不可用，自动回退到全部
    if (
      (patch.gradeNum !== undefined && patch.gradeNum !== textbook.gradeNum) ||
      (patch.term !== undefined && patch.term !== textbook.term)
    ) {
      const validKeys = availablePublisherOptions(next.gradeNum, next.term).map((p) => p.key)
      if (!validKeys.includes(next.publisher as PubOptionKey)) next = { ...next, publisher: 'all' }
    }
    setTextbook(next)
  }

  const gradeText = GRADE_LABELS[textbook.gradeNum] ?? `${textbook.gradeNum}年级`

  return (
    <>
      <motion.button
        whileTap={{ scale: 0.94 }}
        onClick={() => {
          sfx.click()
          setOpen(true)
        }}
        className="flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full border-2 border-violet-200 bg-white px-2 py-1 text-xs font-black text-violet-600 shadow-[0_3px_0_0_rgba(139,92,246,0.25)] transition-transform active:translate-y-[2px] active:shadow-none sm:px-3 sm:text-sm"
        aria-label="选择年级、册别和出版社"
        title="点击切换年级 / 上下册 / 出版社"
      >
        <span className="hidden sm:inline">📚</span>
        <span>
          {gradeText}·{TERM_LABELS[textbook.term]}
        </span>
        <span className="hidden text-[10px] text-violet-400 sm:inline">▼</span>
      </motion.button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[80vh] overflow-y-auto rounded-3xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-lg font-black"><IconChip tone="green" size="md">📚</IconChip>选择你的教材</DialogTitle>
            <DialogDescription className="text-left text-xs font-bold">
              选好年级、册别和出版社，对应的科目岛就会出现！
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            {/* 年级 */}
            <div>
              <p className="mb-2 text-sm font-black text-gray-700">🎒 年级</p>
              <div className="flex flex-wrap gap-2">
                {GRADE_OPTIONS.map((g) => {
                  const active = textbook.gradeNum === g.num
                  if (!g.open) {
                    return (
                      <span
                        key={g.num}
                        className="rounded-2xl border-2 border-gray-200 bg-gray-50 px-4 py-2 text-sm font-black text-gray-300"
                      >
                        {GRADE_LABELS[g.num]} 🚧
                      </span>
                    )
                  }
                  return (
                    <button
                      key={g.num}
                      onClick={() => pick({ gradeNum: g.num })}
                      className={`rounded-2xl border-2 px-4 py-2 text-sm font-black transition-transform active:translate-y-[2px] ${
                        active
                          ? 'border-violet-400 bg-violet-500 text-white shadow-[0_3px_0_0_rgba(124,58,237,0.45)]'
                          : 'border-gray-200 bg-white text-gray-600 shadow-sm'
                      }`}
                    >
                      {GRADE_LABELS[g.num]}
                    </button>
                  )
                })}
              </div>
            </div>

            {/* 上下册 */}
            <div>
              <p className="mb-2 text-sm font-black text-gray-700">🗓️ 上下册</p>
              {textbook.term === 'b' && (
                <p className="mb-2 text-[11px] font-bold text-violet-400">下册已开放统编语文一至六年级（六年级含六三制/五四学制）、人教版数学与 PEP 英语（六三制）、沪教版数学、英语（五四学制）以及北师大版与苏教版数学一至六年级（低年级为新教材/过渡期目录）～</p>
              )}
              <div className="flex flex-wrap gap-2">
                {(['a', 'b'] as const).map((term) => {
                  const active = textbook.term === term
                  return (
                    <button
                      key={term}
                      onClick={() => pick({ term })}
                      className={`rounded-2xl border-2 px-4 py-2 text-sm font-black transition-transform active:translate-y-[2px] ${
                        active
                          ? 'border-violet-400 bg-violet-500 text-white shadow-[0_3px_0_0_rgba(124,58,237,0.45)]'
                          : 'border-gray-200 bg-white text-gray-600 shadow-sm'
                      }`}
                    >
                      {term === 'a' ? '上册' : '下册'}
                    </button>
                  )
                })}
              </div>
            </div>

            {/* 版本/出版社 */}
            <div>
              <p className="mb-2 text-sm font-black text-gray-700">🏢 {textbook.term === 'b' ? '版本' : textbook.gradeNum === 6 ? '学制版本' : '出版社'}</p>
              {textbook.term === 'a' && textbook.gradeNum === 6 && (
                <p className="mb-2 text-[11px] font-bold text-violet-400">六年级上册：六三制为人教社（统编语文 + 人教数学 + PEP英语），五四学制为沪教社（沪教数学 + 英语，预备年级），另有北师大版数学与苏教版数学；选好版本再开岛哦～</p>
              )}
              {textbook.term === 'a' && textbook.gradeNum < 6 && (
                <p className="mb-2 text-[11px] font-bold text-violet-400">一至五年级数学有「沪教版」「人教版」「北师大版」「苏教版」四个版本（北师大版一～三年级选用 2024/2025 秋新教材目录，四～六年级为现行版目录；苏教版一～六年级上册为现行版目录，一二三年级新教材过渡期知识体系一致）；人教版数学选用 2024～2026 秋季新版教材，英语分沪教版与 PEP 新版；语文为统编教材，选好版本再开岛哦～</p>
              )}
              <div className="flex flex-col gap-2">
                {availablePublisherOptions(textbook.gradeNum, textbook.term).map((p) => {
                  const active = textbook.publisher === p.key
                  return (
                    <button
                      key={p.key}
                      onClick={() => pick({ publisher: p.key })}
                      className={`flex items-center justify-between rounded-2xl border-2 px-4 py-2.5 text-sm font-black transition-transform active:translate-y-[2px] ${
                        active
                          ? 'border-violet-400 bg-violet-500 text-white shadow-[0_3px_0_0_rgba(124,58,237,0.45)]'
                          : 'border-gray-200 bg-white text-gray-600 shadow-sm'
                      }`}
                    >
                      <span>{p.label}</span>
                      {active && <span>✓</span>}
                    </button>
                  )
                })}
              </div>
            </div>

            {/* 当前组合预览 */}
            <div className="rounded-2xl bg-amber-50 p-3">
              <p className="text-xs font-black text-amber-700">
                🗺️ {GRADE_LABELS[textbook.gradeNum] ?? textbook.gradeNum + '年级'}
                {TERM_LABELS[textbook.term]}
                （{textbook.publisher === 'all' ? availablePublisherOptions(textbook.gradeNum, textbook.term)[0].label : availablePublisherOptions(textbook.gradeNum, textbook.term).find((p) => p.key === textbook.publisher)?.label ?? '全部版本'}）
                已开岛 {visibleSubjects.length} 个科目岛 · 共 {visibleSubjects.reduce((n, s) => n + s.units.length, 0)} 关
              </p>
              <p className="mt-1 text-[11px] font-bold text-amber-500">
                {visibleSubjects.map((s) => `${s.emoji}${s.name}`).join(' · ') || '🚧 暂无教材，换个组合试试～'}
              </p>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}
