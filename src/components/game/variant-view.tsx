'use client'

// 举一反三（网页版移植，与小程序 pages/variant 逐功能同构，Task 38）：
// 从一道错题出发 → 原题 + AI 学习助手（逐步提示）+ 基础巩固/同类变式/进阶挑战三题；
// 只进学情统计（recordPracticeAnswer），不写错题本、不动 SRS 盒位；
// 完成一次计入每日任务（finishVariant：答对 1 题 +5 金币，首次完成 +10 金币）。
// 错题快照按需从题库常驻内存 + wrongBook 映射合成（wrongSnapsFromState），无示例数据。
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { Button } from '@/components/ui/button'
import { getSubject, shuffle, loadQuestionsByIds, loadSubjectBank } from '@/lib/questions'
import { useSubjectBank } from '@/lib/use-bank'
import type { SubjectId } from '@/lib/questions'
import { useGame, ACHIEVEMENTS } from '@/lib/game'
import { sfx } from '@/lib/sound'
import { buildAnalysis, buildHints, causeLabel, pickVariantQuestions, wrongSnapOf } from '@/lib/insight'
import type { WrongSnap } from '@/lib/insight'
import { toast } from '@/hooks/use-toast'

export interface VariantEntry {
  qid?: string // 从错题本进入：错题 id
  tag?: string // 从学情建议进入：薄弱考点
  subjectId?: SubjectId
  unitId?: string
}

interface VariantViewProps {
  entry: VariantEntry
  onGoWrongbook: () => void
  onGoHome: () => void
  onBack: () => void
}

interface PracticeState {
  id: string
  label: string
  emoji: string
  unitId: string
  unitName: string
  tag: string
  q: string
  options: string[]
  answer: number
  explain: string
  picked: number
  submitted: boolean
}

const LETTERS = ['A', 'B', 'C', 'D']

export default function VariantView({ entry, onGoWrongbook, onGoHome, onBack }: VariantViewProps) {
  const wrongBook = useGame((s) => s.wrongBook)
  const wrongLastAt = useGame((s) => s.wrongLastAt)
  const wrongBox = useGame((s) => s.wrongBox || {})
  const wrongNextAt = useGame((s) => s.wrongNextAt || {})
  const wrongCause = useGame((s) => s.wrongCause || {})
  const pet = useGame((s) => s.pet)
  const recordPracticeAnswer = useGame((s) => s.recordPracticeAnswer)
  const finishVariant = useGame((s) => s.finishVariant)
  const markWrongCause = useGame((s) => s.markWrongCause)

  const recordedRef = useRef(false)
  void recordedRef
  const [hintLevel, setHintLevel] = useState(0)
  const [practices, setPractices] = useState<PracticeState[]>([])
  const [submitted, setSubmitted] = useState(false)

  // ----- 错题原题定位（与小程序 boot 同构）：1) 按 qid；2) 按考点在错题本找；3) SRS 复习顺序第一题；
  // 4) 学情建议进入且错题本无该考点 → 从题库挑一道同考点题作原题；都没有 → 空态。
  // 题库按科懒加载：只下载错题涉及科目（+ 学情入口指定科目）的分片。
  const [boot, setBoot] = useState<{ snap: WrongSnap | null; fromWrong: boolean } | null>(null)
  useEffect(() => {
    let alive = true
    const st = { wrongBook, wrongLastAt, wrongBox, wrongNextAt, wrongCause }
    ;(async () => {
      const index = await loadQuestionsByIds(Object.keys(wrongBook)).catch(() => new Map())
      if (!alive) return
      let snap: WrongSnap | null = null
      let fromWrong = false
      const synthesize = (qid: string): WrongSnap | null => {
        const hit = index.get(qid)
        if (!hit) return null
        return wrongSnapOf(qid, st, hit)
      }
      if (entry.qid && wrongBook[entry.qid] !== undefined) {
        snap = synthesize(entry.qid)
        fromWrong = !!snap
      }
      if (!snap && entry.tag) {
        for (const qid of Object.keys(wrongBook)) {
          const sn = synthesize(qid)
          if (sn && sn.tag === entry.tag) {
            snap = sn
            fromWrong = true
            break
          }
        }
      }
      if (!snap && !entry.tag && Object.keys(wrongBook).length > 0) {
        const today = new Date()
        const t = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`
        const list = Object.keys(wrongBook)
          .map((qid) => synthesize(qid))
          .filter((sn): sn is WrongSnap => !!sn)
        const due = list.filter((sn) => !sn.nextReviewAt || sn.nextReviewAt <= t)
        const later = list.filter((sn) => !!sn.nextReviewAt && sn.nextReviewAt > t)
        due.sort((a, b) => {
          if (a.box !== b.box) return a.box - b.box
          if (a.lastWrongAt !== b.lastWrongAt) return a.lastWrongAt < b.lastWrongAt ? -1 : 1
          return b.count - a.count
        })
        later.sort((a, b) => {
          if (a.nextReviewAt !== b.nextReviewAt) return a.nextReviewAt < b.nextReviewAt ? -1 : 1
          return a.box - b.box
        })
        const sorted = [...due, ...later]
        if (sorted.length > 0) {
          snap = sorted[0]
          fromWrong = true
        }
      }
      let pickedFromBank = false
      if (!snap && entry.tag && entry.subjectId) {
        const bank = await loadSubjectBank(entry.subjectId).catch(() => null)
        if (!alive) return
        if (bank) {
          outer: for (const u of bank.units) {
            for (const q of bank.questions[u.id] || []) {
              if (q.tag === entry.tag) {
                snap = {
                  qid: '',
                  subjectId: entry.subjectId,
                  unitId: u.id,
                  type: q.type,
                  q: q.q,
                  options: q.options,
                  answer: q.answer,
                  explain: q.explain,
                  tag: q.tag,
                  lastWrongAt: '',
                  count: 0,
                  box: 1,
                  nextReviewAt: '',
                }
                pickedFromBank = true
                break outer
              }
            }
          }
        }
      }
      if (alive) setBoot({ snap, fromWrong: fromWrong && !pickedFromBank })
    })()
    return () => {
      alive = false
    }
  }, [entry.qid, entry.tag, entry.subjectId]) // 仅按入口定位一次，错题本后续变化不重定位

  const snap = boot?.snap ?? null
  const fromWrong = boot?.fromWrong ?? false
  const subjectId = snap?.subjectId
  const { bank } = useSubjectBank(subjectId)

  // 三题变式（与小程序 render 同构：非判断题选项洗牌）
  const practicesInit = useMemo<PracticeState[]>(() => {
    if (!bank || !snap) return []
    return pickVariantQuestions(bank, snap, snap.qid || undefined).map((p) => {
      const isJudge = p.q.type === 'judge'
      const idx = isJudge ? p.q.options.map((_, i) => i) : shuffle(p.q.options.map((_, i) => i))
      return {
        id: p.q.id,
        label: p.label,
        emoji: p.emoji,
        unitId: p.unitId,
        unitName: p.unitName,
        tag: p.tag,
        q: p.q.q,
        options: idx.map((i) => p.q.options[i]),
        answer: idx.indexOf(p.q.answer),
        explain: p.q.explain || '',
        picked: -1,
        submitted: false,
      }
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bank, snap?.qid, snap?.unitId, snap?.tag])

  const submittedRef = useRef(false)

  // 练习状态随题组重置（picked/submitted 在 practices 上维护，题干来自 practicesInit）
  useEffect(() => {
    setPractices(practicesInit)
    setSubmitted(false)
    submittedRef.current = false
    recordedRef.current = false
  }, [practicesInit])

  const hints = useMemo(() => (snap ? buildHints(snap) : []), [snap])
  const hint = hintLevel > 0 && hints.length > 0 ? hints[Math.min(hintLevel, hints.length) - 1] : ''
  const tutorName = pet?.name || '豆豆'
  const tutorEmoji = pet?.kind === 'cat' ? '🐱' : '🐶'

  const pickOption = useCallback(
    (pi: number, oi: number) => {
      if (submittedRef.current) return
      setPractices((ps) => {
        if (!ps[pi] || ps[pi].submitted) return ps
        sfx.click()
        return ps.map((p, i) => (i === pi ? { ...p, picked: oi } : p))
      })
    },
    []
  )

  const submit = useCallback(() => {
    // 读当前作答状态 practices（picked/submitted），题组元数据对齐 practicesInit（同 index）
    const ps = practices
    const metas = practicesInit
    if (metas.length === 0 || ps.length === 0 || submittedRef.current) return
    const unanswered = ps.filter((p) => p.picked < 0).length
    if (unanswered > 0) {
      toast({ title: `还有 ${unanswered} 题没选哦`, description: undefined })
      return
    }
    submittedRef.current = true
    const snapCur = snap
    let correct = 0
    const next = ps.map((p) => {
      const ok = p.picked === p.answer
      if (ok) correct++
      return { ...p, submitted: true }
    })
    // 每题只记录一次（重复点提交不会重复计入统计）；只进学情统计，不写错题本
    if (snapCur) {
      ps.forEach((p, i) => {
        const meta = metas[i]
        recordPracticeAnswer({ subjectId: snapCur.subjectId, unitId: meta.unitId, tag: meta.tag }, p.picked === p.answer)
      })
    }
    const ret = finishVariant(correct)
    setPractices(next)
    setSubmitted(true)
    const text = `答对 ${correct}/${ps.length} 题 · 金币 +${ret.coins}${ret.taskDone ? ' · 今日任务达成！' : ''}`
    if (correct === ps.length) sfx.win()
    else if (correct > 0) sfx.coin()
    else sfx.wrong()
    toast({ title: text })
    if (ret.newly && ret.newly.length > 0) {
      const a = ACHIEVEMENTS.find((x) => x.id === ret.newly[0])
      if (a) setTimeout(() => toast({ title: `🏆 解锁成就：${a.name}` }), 1200)
    }
  }, [practices, practicesInit, snap, recordPracticeAnswer, finishVariant])

  // ----- 加载态 / 空态：错题本为空且无指定考点
  if (!boot) {
    return (
      <div className="mx-auto flex w-full max-w-xl flex-col items-center gap-3 px-4 pb-24 pt-16 text-center">
        <span className="block text-6xl leading-none">🔬</span>
        <p className="text-sm font-bold text-gray-500">正在准备变式练习…</p>
      </div>
    )
  }
  if (!snap) {
    return (
      <div className="mx-auto flex w-full max-w-xl flex-col items-center gap-3 px-4 pb-24 pt-16 text-center">
        <motion.span
          initial={{ scale: 0 }}
          animate={{ scale: 1, rotate: [0, -10, 10, 0] }}
          transition={{ duration: 0.6 }}
          className="flex justify-center"
        >
          <span className="block text-6xl leading-none">🎉</span>
        </motion.span>
        <h2 className="text-xl font-black text-gray-700">错题本还是空的！</h2>
        <p className="max-w-xs text-sm font-bold leading-relaxed text-gray-500">
          先去闯关收集错题，再来做变式训练吧
        </p>
        <Button
          onClick={() => {
            sfx.click()
            onGoHome()
          }}
          className="mt-2 rounded-2xl bg-[#6B8DAB] px-6 py-4 font-black text-white shadow-[0_4px_0_0_#3A5266] hover:bg-[#89ACC7]"
        >
          去闯关
        </Button>
        <Button
          onClick={() => {
            sfx.click()
            onBack()
          }}
          variant="outline"
          className="rounded-2xl border-2 px-6 font-black"
        >
          ← 返回
        </Button>
      </div>
    )
  }

  const subjectLabel = (() => {
    try {
      const sub = getSubject(snap.subjectId as SubjectId)
      return `${sub.grade}${sub.name}`
    } catch (e) {
      return String(snap.subjectId)
    }
  })()
  const answerText = snap.options[snap.answer] ?? ''
  const analysis = buildAnalysis(snap)
  const cause = causeLabel(snap.cause)

  return (
    <div className="mx-auto w-full max-w-5xl px-3 pb-28 pt-4 sm:px-5 lg:px-6">
      <Button
        size="sm"
        variant="outline"
        onClick={() => {
          sfx.click()
          onBack()
        }}
        className="mb-3 rounded-xl border-2 font-black"
      >
        ← 返回
      </Button>

      {/* 头卡 */}
      <div className="mb-4 rounded-3xl border-2 border-lilac-200 bg-white p-4 dl-shadow-lift">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="text-3xl leading-none">🔬</span>
            <div>
              <h2 className="text-lg font-black text-[#3E4A5C]">举一反三</h2>
              <p className="text-xs font-bold text-gray-400">从一道错题出发，练透一个知识点</p>
            </div>
          </div>
          {snap.tag && <span className="shrink-0 rounded-full bg-apricot-100 px-2.5 py-1 text-xs font-black text-apricot-700">{snap.tag}</span>}
        </div>
      </div>

      {/* 原题卡 */}
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="mb-3 rounded-3xl border-2 border-gray-200 bg-white p-4">
        <div className="mb-2 flex items-center gap-2">
          <span className="text-base leading-none">📕</span>
          <p className="text-sm font-black text-[#3E4A5C]">{fromWrong ? '原题 · 我的错题' : '原题 · 知识点练习'}</p>
          <span className="ml-auto rounded-md bg-mist-100 px-2 py-0.5 text-[11px] font-black text-mist-700">{subjectLabel}</span>
        </div>
        <p className="text-[15px] font-bold leading-relaxed text-gray-800">{snap.q}</p>
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          {snap.options.map((opt, i) => (
            <div
              key={i}
              className={`flex min-h-[44px] items-center gap-2 rounded-2xl border-2 px-3 py-2 text-sm font-bold ${
                i === snap.answer ? 'border-[#6B8DAB] bg-[#E3EDF4] text-[#456279]' : 'border-gray-200 bg-white text-gray-600'
              }`}
            >
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#E3EDF4] text-xs font-black text-[#567794]">
                {snap.type === 'judge' ? '' : LETTERS[i]}
              </span>
              <span className="leading-snug">{opt}</span>
            </div>
          ))}
        </div>
        <p className="mt-2 rounded-xl bg-sage-50 px-3 py-2 text-sm font-bold text-sage-700">✅ 正确答案：{answerText}</p>
        {snap.explain && <p className="mt-1.5 text-xs leading-relaxed text-gray-500">💡 {snap.explain}</p>}
      </motion.div>

      {/* AI 学习助手（与小程序同构：逐步提示 / 换一种方法讲 / 我再想想） */}
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }} className="mb-3 rounded-3xl border-2 border-lilac-200 bg-lilac-50/60 p-4">
        <div className="mb-2 flex items-center gap-2">
          <span className="text-base leading-none">✨</span>
          <p className="text-sm font-black text-[#3E4A5C]">AI 学习助手</p>
          <span className="ml-auto rounded-md bg-lilac-100 px-2 py-0.5 text-[11px] font-black text-lilac-700">{tutorName}</span>
        </div>
        <div className="flex items-start gap-2">
          <span className="text-3xl leading-none">{tutorEmoji}</span>
          <div className="rounded-2xl rounded-tl-sm bg-white px-3 py-2 shadow-sm">
            <p className="text-xs font-black text-lilac-600">{tutorName}</p>
            <p className="text-sm font-bold text-gray-600">别急，我陪你一步步想。先看看下面的提示～</p>
          </div>
        </div>
        <div className="mt-2 rounded-2xl bg-white px-3 py-2.5 text-sm font-bold leading-relaxed text-gray-700 shadow-sm">
          {hint || '点下面的按钮，我一步步提示你。'}
        </div>
        <div className="mt-2 flex flex-wrap gap-2">
          <button
            onClick={() => {
              if (hintLevel >= hints.length) {
                toast({ title: '提示都给你啦，试着自己算一算！' })
                return
              }
              sfx.click()
              setHintLevel((v) => v + 1)
            }}
            className="rounded-full bg-white px-3 py-1.5 text-xs font-black text-lilac-600 shadow-sm transition-transform active:scale-90"
          >
            💡 给我一点提示
          </button>
          <button
            onClick={() => {
              sfx.click()
              setHintLevel(-1) // 换一种方法讲：覆盖为换角度文案
              setPractices((ps) => ps)
            }}
            className="rounded-full bg-white px-3 py-1.5 text-xs font-black text-lilac-600 shadow-sm transition-transform active:scale-90"
          >
            🔁 换一种方法讲
          </button>
          <button
            onClick={() => {
              sfx.click()
              setHintLevel(0)
            }}
            className="rounded-full bg-white px-3 py-1.5 text-xs font-black text-lilac-600 shadow-sm transition-transform active:scale-90"
          >
            🤔 我再想想
          </button>
        </div>
        {/* 「换一种方法讲」覆盖文案（与小程序 askAnother 同文） */}
        {hintLevel === -1 && (
          <div className="mt-2 rounded-2xl bg-white px-3 py-2.5 text-sm font-bold leading-relaxed text-gray-700 shadow-sm">
            换个角度想：这道题的关键是「{snap.tag}」。先回忆课本里的例题，再对照这道题的条件，看看能不能用同样的方法。
          </div>
        )}
        <p className="mt-2.5 text-sm font-bold leading-relaxed text-lilac-700">✨ {analysis}</p>
        {cause ? (
          <p className="mt-1 text-xs font-black text-lilac-500">已标记错因：{cause}</p>
        ) : (
          <p className="mt-1 text-xs font-bold text-gray-400">去错题本给这道题标一个错因，分析会更准</p>
        )}
      </motion.div>

      {/* 三题变式练习 */}
      <div className="flex flex-col gap-3">
        {practicesInit.map((p, pi) => {
          const cur = practices[pi] || p
          return (
            <motion.div
              key={p.id}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.08 * pi }}
              className="rounded-3xl border-2 border-gray-200 bg-white p-4"
            >
              <div className="mb-2 flex flex-wrap items-center gap-2">
                <span className="text-base leading-none">{p.emoji}</span>
                <p className="text-sm font-black text-[#3E4A5C]">{p.label}</p>
                <span className="ml-auto rounded-md bg-gray-100 px-2 py-0.5 text-[11px] font-black text-gray-500">{p.unitName}</span>
              </div>
              <p className="text-[15px] font-bold leading-relaxed text-gray-800">{p.q}</p>
              <div className={`mt-3 grid gap-2 ${p.q.length > 0 && cur.options.length === 2 ? 'grid-cols-2' : 'grid-cols-1 sm:grid-cols-2'}`}>
                {cur.options.map((opt, oi) => {
                  const base = 'relative flex min-h-[48px] items-center gap-2 rounded-2xl border-2 px-3 py-2 text-left text-sm font-bold transition-all active:scale-[0.98]'
                  let cls = 'border-[#E3EAF3] bg-white text-gray-700 hover:border-[#89ACC7] hover:bg-[#E3EDF4]/40'
                  if (cur.submitted) {
                    if (oi === cur.answer) cls = 'border-[#6B8DAB] bg-[#E3EDF4] text-[#456279]'
                    else if (oi === cur.picked) cls = 'border-[#D07566] bg-[#FAE0DB] text-[#B75E50]'
                    else cls = 'border-gray-200 bg-gray-50 text-gray-400 opacity-60'
                  } else if (cur.picked === oi) {
                    cls = 'border-[#6B8DAB] bg-[#E3EDF4] text-[#567794]'
                  }
                  return (
                    <button key={oi} disabled={cur.submitted} onClick={() => pickOption(pi, oi)} className={`${base} ${cls}`}>
                      {cur.options.length !== 2 && (
                        <span
                          className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-black ${
                            cur.submitted && oi === cur.answer
                              ? 'bg-[#6B8DAB] text-white'
                              : cur.submitted && oi === cur.picked
                                ? 'bg-[#D07566] text-white'
                                : cur.picked === oi
                                  ? 'bg-[#6B8DAB] text-white'
                                  : 'bg-[#E3EDF4] text-[#567794]'
                          }`}
                        >
                          {LETTERS[oi]}
                        </span>
                      )}
                      <span className="leading-snug">{opt}</span>
                    </button>
                  )
                })}
              </div>
              {cur.submitted && (
                <p className={`mt-2 rounded-xl px-3 py-2 text-sm font-bold leading-relaxed ${cur.picked === cur.answer ? 'bg-sage-50 text-sage-700' : 'bg-coral-50 text-coral-600'}`}>
                  {cur.picked === cur.answer ? '🎉 答对啦！' : `再想想～正确答案：${cur.options[cur.answer]}`}
                  {cur.explain ? ` ${cur.explain}` : ''}
                </p>
              )}
            </motion.div>
          )
        })}
      </div>

      {/* 提交按钮 + 错因快捷标记 */}
      {practicesInit.length > 0 && (
        <>
          <Button
            onClick={submit}
            disabled={submitted}
            className={`mt-4 w-full rounded-2xl py-4 text-lg font-black text-white ${
              submitted
                ? 'bg-gray-300'
                : 'bg-[#6B8DAB] shadow-[0_4px_0_0_#3A5266] hover:bg-[#89ACC7]'
            }`}
          >
            {submitted ? `已提交 · 答对 ${practices.filter((p) => p.picked === p.answer).length}/${practices.length}` : '提交练习'}
          </Button>
          <p className="mt-2 text-center text-xs font-bold text-gray-400">💡 每答对 1 题得 5 金币；完成一次举一反三还能完成今日任务</p>
        </>
      )}
      {fromWrong && snap.qid && !submitted && (
        <div className="mt-4 rounded-2xl border-2 border-gray-200 bg-white p-3">
          <p className="mb-1.5 text-xs font-black text-gray-500">错因标记（学情分析聚合用）</p>
          <div className="flex flex-wrap gap-1.5">
            {[
              { id: 'calc', name: '计算粗心' },
              { id: 'read', name: '审题不清' },
              { id: 'concept', name: '概念混淆' },
              { id: 'other', name: '其他' },
            ].map((c) => {
              const on = wrongCause[snap.qid || ''] === c.id
              return (
                <button
                  key={c.id}
                  onClick={() => {
                    if (!snap.qid) return
                    sfx.click()
                    markWrongCause(snap.qid, c.id as 'calc' | 'read' | 'concept' | 'other')
                    toast({ title: `已标记错因：${c.name}` })
                  }}
                  className={`rounded-full px-3 py-1.5 text-xs font-black transition-transform active:scale-90 ${
                    on ? 'bg-lilac-500 text-white shadow-sm' : 'bg-gray-100 text-gray-500'
                  }`}
                >
                  {c.name}
                </button>
              )
            })}
          </div>
        </div>
      )}
      {fromWrong && (
        <button
          onClick={() => {
            sfx.click()
            onGoWrongbook()
          }}
          className="mt-3 w-full rounded-2xl border-2 border-gray-200 bg-white py-3 text-sm font-black text-gray-600"
        >
          📕 回错题本 ›
        </button>
      )}
    </div>
  )
}
