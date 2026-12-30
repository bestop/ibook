'use client'

// 学情分析（网页版移植，与小程序 pages/analytics 逐卡片同构，Task 38）：
// 正确率 / 本周进度 / 近四周趋势 / 学科进度 / 错因分布 / 薄弱考点 TOP3 / AI 建议。
// 数据全部来自真实答题记录（dayAccuracy / kpStats / dayStats / wrongBook/wrongCause / levels），
// 无示例数字；无作答时渲染空态与引导。错题快照按需合成（wrongSnapsFromState）。
import { useMemo } from 'react'
import { motion } from 'framer-motion'
import { Button } from '@/components/ui/button'
import { SUBJECTS } from '@/lib/questions'
import { useQuestionsByIds } from '@/lib/use-bank'
import type { SubjectId } from '@/lib/questions'
import { useGame, todayStr } from '@/lib/game'
import { sfx } from '@/lib/sound'
import {
  accuracyPct,
  accuracyTrend,
  buildAdvice,
  causeDistribution,
  streakDays,
  subjectProgress,
  subjectsForTextbook,
  weakPoints,
  weeklyProgress,
} from '@/lib/insight'
import type { VariantEntry } from './variant-view'

interface AnalyticsViewProps {
  onGoHome: () => void
  onGoWrongbook: () => void
  onOpenVariant: (entry: VariantEntry) => void
  onOpenKmap: () => void
}

const subjectNameMap = () => {
  const m: Record<string, string> = {}
  SUBJECTS.forEach((s) => {
    m[s.id] = `${s.grade}${s.name}`
  })
  return m
}

export default function AnalyticsView({ onGoHome, onGoWrongbook, onOpenVariant, onOpenKmap }: AnalyticsViewProps) {
  const totalCorrect = useGame((s) => s.totalCorrect)
  const totalWrong = useGame((s) => s.totalWrong)
  const dayAccuracy = useGame((s) => s.dayAccuracy || {})
  const dayStats = useGame((s) => s.dayStats || {})
  const kpStats = useGame((s) => s.kpStats || {})
  const wrongBook = useGame((s) => s.wrongBook)
  const wrongLastAt = useGame((s) => s.wrongLastAt)
  const wrongBox = useGame((s) => s.wrongBox || {})
  const wrongNextAt = useGame((s) => s.wrongNextAt || {})
  const wrongCause = useGame((s) => s.wrongCause || {})
  const levels = useGame((s) => s.levels)
  const textbook = useGame((s) => s.textbook)

  const { index: questionIndex } = useQuestionsByIds(Object.keys(wrongBook))
  const today = todayStr()
  const accuracy = accuracyPct(totalCorrect, totalWrong)
  const empty = accuracy === null

  const d = useMemo(() => {
    const trend = accuracyTrend(dayAccuracy, today).map((t) => ({
      ...t,
      // 柱高：0% 也保留 10% 底座；无数据用 6% 灰柱
      height: t.pct === null ? 6 : Math.max(10, Math.round(t.pct * 0.8)),
    }))
    const weekProg = weeklyProgress(dayStats, today, 20)
    const streak = streakDays(dayAccuracy, today)
    const subjects = subjectProgress(subjectsForTextbook(SUBJECTS, textbook), levels)
    const nameMap = subjectNameMap()
    // 错题快照按需合成（只加载错题涉及科目分片；题库已下线的旧题跳过）
    const snaps: Record<string, { tag: string; cause?: string }> = {}
    Object.keys(wrongBook).forEach((qid) => {
      const hit = questionIndex?.get(qid)
      if (hit) snaps[qid] = { tag: hit.q.tag, cause: wrongCause[qid] }
    })
    const weak = weakPoints(kpStats, snaps as never, 3)
    const weakRows = weak.map((x) => ({
      ...x,
      subjectLabel: nameMap[x.subjectId] || '',
      bad: x.pct !== null && x.pct < 60,
    }))
    const advice = buildAdvice({ empty, accuracy, weakPoints: weak })
    // 趋势提示：有上周数据时给环比，否则鼓励继续积累
    let trendHint = '近四周还没有答题记录，先去闯一关吧'
    if (trend[3].pct !== null) {
      const last = trend[2].pct
      if (last !== null) {
        const delta = trend[3].pct - last
        trendHint =
          delta > 0
            ? `本周正确率 ${trend[3].pct}%，比上周高 ${delta} 个百分点`
            : delta < 0
              ? `本周正确率 ${trend[3].pct}%，比上周低 ${Math.abs(delta)} 个百分点`
              : '本周正确率与上周持平，继续保持'
      } else {
        trendHint = `本周正确率 ${trend[3].pct}%，再练一周就能看到趋势`
      }
    }
    return {
      trend,
      trendHint,
      weekPct: weekProg.pct,
      weekMinutes: weekProg.minutes,
      streak,
      subjects,
      weakRows,
      advice,
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [questionIndex, dayAccuracy, dayStats, kpStats, wrongBook, wrongLastAt, wrongBox, wrongNextAt, wrongCause, levels, textbook, today, empty, accuracy])

  const causes = useMemo(
    () => causeDistribution(wrongCause),
    [wrongCause]
  )

  if (empty) {
    return (
      <div className="mx-auto flex w-full max-w-xl flex-col items-center gap-3 px-4 pb-24 pt-16 text-center">
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ duration: 0.5 }}
          className="flex justify-center"
        >
          <img
            src="/illus/study-journal.webp"
            alt=""
            width={132}
            height={132}
            draggable={false}
            className="block h-[132px] w-[132px] rounded-[2rem] bg-white p-1.5 shadow-[0_10px_24px_rgba(58,82,102,0.12)] ring-1 ring-[#E3EAF3]"
          />
        </motion.div>
        <h2 className="text-xl font-black text-gray-700">还没有答题记录</h2>
        <p className="max-w-xs text-sm font-bold leading-relaxed text-gray-500">
          先去闯一关，正确率、趋势和薄弱点就会出现在这里
        </p>
        <Button
          onClick={() => {
            sfx.click()
            onGoHome()
          }}
          className="mt-2 rounded-2xl bg-[#6B8DAB] px-6 py-4 font-black text-white shadow-[0_4px_0_0_#3A5266] hover:bg-[#89ACC7]"
        >
          开始闯关
        </Button>
      </div>
    )
  }

  return (
    <div className="mx-auto w-full max-w-5xl px-3 pb-28 pt-4 sm:px-5 lg:px-6">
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
      <div className="mb-4 rounded-3xl border-2 border-mist-200 bg-white p-4 dl-shadow-lift">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="text-3xl leading-none">📊</span>
            <div>
              <h2 className="text-lg font-black text-[#3E4A5C]">学情分析</h2>
              <p className="text-xs font-bold text-gray-400">根据你的答题记录生成，越练越准</p>
            </div>
          </div>
          <span className="shrink-0 rounded-full bg-lilac-100 px-2.5 py-1 text-xs font-black text-lilac-600">✨ AI 学习助手</span>
        </div>
      </div>

      {/* 两个核心指标 */}
      <div className="mb-4 grid grid-cols-2 gap-3">
        <div className="rounded-3xl border-2 border-gray-200 bg-white p-4 text-center">
          <p className="text-3xl font-black text-[#3E4A5C]">
            {accuracy}
            <span className="text-lg text-gray-400">%</span>
          </p>
          <p className="mt-1 text-xs font-black text-gray-500">独立答题正确率</p>
          <p className="mt-0.5 text-[11px] font-bold text-gray-400">累计 {totalCorrect + totalWrong} 道题</p>
        </div>
        <div className="rounded-3xl border-2 border-gray-200 bg-white p-4 text-center">
          <p className="text-3xl font-black text-[#3E4A5C]">
            {d.weekPct}
            <span className="text-lg text-gray-400">%</span>
          </p>
          <p className="mt-1 text-xs font-black text-gray-500">本周学习进度</p>
          <p className="mt-0.5 text-[11px] font-bold text-gray-400">
            本周 {d.weekMinutes} 分钟 · {d.streak > 0 ? `连续学习 ${d.streak} 天` : '今天来一局'}
          </p>
        </div>
      </div>

      {/* 近四周正确率 */}
      <p className="mb-2 mt-5 flex items-center gap-1.5 text-sm font-black text-[#3E4A5C]">📈 近四周正确率</p>
      <div className="rounded-3xl border-2 border-gray-200 bg-white p-4">
        <div className="grid grid-cols-4 items-end gap-2">
          {d.trend.map((t) => (
            <div key={t.label} className="flex flex-col items-center gap-1">
              <p className={`text-xs font-black ${t.pct === null ? 'text-gray-300' : 'text-[#3E4A5C]'}`}>{t.pct === null ? '—' : `${t.pct}%`}</p>
              <div className="flex h-28 w-full items-end justify-center rounded-xl bg-gray-100 p-1">
                <div
                  className={`w-full max-w-[42px] rounded-lg transition-all ${
                    t.pct === null ? 'bg-gray-200' : t.isCurrent ? 'bg-[#6B8DAB]' : 'bg-[#6B8DAB]/70'
                  }`}
                  style={{ height: `${t.height}%` }}
                />
              </div>
              <p className={`text-[11px] font-black ${t.isCurrent ? 'text-[#3A5266]' : 'text-gray-400'}`}>{t.label}</p>
            </div>
          ))}
        </div>
        <p className="mt-2 text-center text-[11px] font-bold text-gray-400">{d.trendHint}</p>
      </div>

      {/* 各学科进度 */}
      <p className="mb-2 mt-5 flex items-center gap-1.5 text-sm font-black text-[#3E4A5C]">📚 各学科进度</p>
      <div className="rounded-3xl border-2 border-gray-200 bg-white p-4">
        {d.subjects.length === 0 ? (
          <p className="py-4 text-center text-sm font-bold text-gray-400">暂无科目数据，先去首页选一个岛吧</p>
        ) : (
          <div className="flex flex-col gap-3">
            {d.subjects.map((s) => (
              <div key={`${s.id}-${s.name}`}>
                <div className="flex items-center justify-between">
                  <p className="text-sm font-black text-[#3E4A5C]">
                    {s.emoji} {s.name}
                  </p>
                  <p className="text-sm font-black text-gray-500">{s.pct}%</p>
                </div>
                <div className="mt-1 h-3 overflow-hidden rounded-full bg-gray-100">
                  <div className="h-full rounded-full bg-[#6B8DAB] transition-all" style={{ width: `${s.pct}%` }} />
                </div>
                <p className="mt-1 text-[11px] font-bold text-gray-400">
                  已通过 {s.completed}/{s.total} 关
                </p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 错因分布 */}
      <p className="mb-2 mt-5 flex items-center gap-1.5 text-sm font-black text-[#3E4A5C]">🧩 错因分布</p>
      <div className="rounded-3xl border-2 border-gray-200 bg-white p-4">
        {causes.length > 0 ? (
          <>
            <div className="flex h-4 overflow-hidden rounded-full">
              {causes.map((c) => (
                <div key={c.id} style={{ width: `${c.pct}%`, background: c.color }} />
              ))}
            </div>
            <div className="mt-3 flex flex-col gap-1.5">
              {causes.map((c) => (
                <div key={c.id} className="flex items-center gap-2 text-sm font-bold">
                  <span className="h-3 w-3 shrink-0 rounded-full" style={{ background: c.color }} />
                  <span className="flex-1 text-[#3E4A5C]">{c.name}</span>
                  <span className="text-gray-500">{c.n} 道</span>
                  <span className="w-12 text-right font-black text-gray-700">{c.pct}%</span>
                </div>
              ))}
            </div>
            <p className="mt-2 text-[11px] font-bold text-gray-400">错因来自错题本的标记，标记越多分析越准</p>
          </>
        ) : (
          <div className="py-2 text-center">
            <p className="text-sm font-black text-gray-600">还没有标记错因</p>
            <p className="mt-1 text-xs font-bold text-gray-400">去错题本给错题选一个错因，这里就能看出问题啦</p>
            <Button
              variant="outline"
              onClick={() => {
                sfx.click()
                onGoWrongbook()
              }}
              className="mt-3 rounded-2xl border-2 px-5 py-2.5 font-black"
            >
              去标记错因
            </Button>
          </div>
        )}
      </div>

      {/* 薄弱知识点 TOP3 */}
      <p className="mb-2 mt-5 flex items-center gap-1.5 text-sm font-black text-[#3E4A5C]">🎯 薄弱知识点 TOP3</p>
      <div className="rounded-3xl border-2 border-gray-200 bg-white p-4">
        {d.weakRows.length === 0 ? (
          <p className="py-2 text-center text-sm font-bold text-gray-400">暂无薄弱知识点，继续保持！</p>
        ) : (
          <div className="flex flex-col gap-2.5">
            {d.weakRows.map((w, i) => (
              <div key={w.tag} className="flex items-center gap-3">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-coral-100 text-sm font-black text-coral-500">
                  {i + 1}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-black text-[#3E4A5C]">{w.tag}</p>
                  <p className="text-[11px] font-bold text-gray-400">
                    {w.subjectLabel ? `${w.subjectLabel} · ` : ''}
                    {w.pct === null ? `错题 ${w.total} 道` : `答对 ${w.c}/${w.total} 道`}
                  </p>
                </div>
                <p className={`shrink-0 text-sm font-black ${w.bad ? 'text-coral-500' : 'text-gray-500'}`}>
                  {w.pct === null ? '—' : `${w.pct}%`}
                </p>
              </div>
            ))}
            <button
              onClick={() => {
                sfx.click()
                onOpenKmap()
              }}
              className="mt-1 text-left text-xs font-black text-mist-600"
            >
              🗺️ 去知识地图看完整掌握情况 ›
            </button>
          </div>
        )}
      </div>

      {/* AI 学习建议 */}
      <p className="mb-2 mt-5 flex items-center gap-1.5 text-sm font-black text-[#3E4A5C]">✨ AI 学习建议</p>
      <div className="rounded-3xl border-2 border-lilac-200 bg-gradient-to-b from-lilac-50 to-white p-4">
        <p className="text-[15px] font-black leading-relaxed text-[#3E4A5C]">{d.advice.text}</p>
        <p className="mt-1 text-sm font-bold leading-relaxed text-gray-500">{d.advice.sub}</p>
        <Button
          onClick={() => {
            sfx.click()
            if (d.advice.action === 'wrongbook') {
              onGoWrongbook()
              return
            }
            if (d.advice.action === 'variant' && d.advice.tag) {
              onOpenVariant({
                tag: d.advice.tag,
                subjectId: d.advice.subjectId ? (d.advice.subjectId as SubjectId) : undefined,
                unitId: d.advice.unitId,
              })
              return
            }
            onGoHome()
          }}
          className="mt-3 w-full rounded-2xl bg-[#6B8DAB] py-3.5 text-base font-black text-white shadow-[0_4px_0_0_#3A5266] hover:bg-[#89ACC7]"
        >
          {d.advice.cta}
        </Button>
      </div>
    </div>
  )
}
