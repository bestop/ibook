'use client'

// 题库分片的 React 加载钩子（按科懒加载，见 questions.ts 拆分说明）
import { useEffect, useState } from 'react'
import { loadQuestionsByIds, loadSubjectBank } from './questions'
import type { LoadedSubject, QuestionHit, SubjectId } from './questions'

// 单科完整题库：切换科目时旧数据先清空，避免串科闪现
export function useSubjectBank(id: SubjectId | null | undefined): {
  bank: LoadedSubject | null
  loading: boolean
  error: boolean
} {
  const [state, setState] = useState<{ id: SubjectId | null; bank: LoadedSubject | null; error: boolean }>({
    id: null,
    bank: null,
    error: false,
  })
  useEffect(() => {
    if (!id) return
    let alive = true
    loadSubjectBank(id)
      .then((bank) => {
        if (alive) setState({ id, bank, error: false })
      })
      .catch(() => {
        if (alive) setState({ id, bank: null, error: true })
      })
    return () => {
      alive = false
    }
  }, [id])
  if (!id) return { bank: null, loading: false, error: false }
  if (state.id !== id) return { bank: null, loading: true, error: false }
  return { bank: state.bank, loading: !state.bank && !state.error, error: state.error }
}

// 按 qid 集合加载涉及科目并建索引（错题本/学情分析用）
export function useQuestionsByIds(qids: string[]): {
  index: Map<string, QuestionHit> | null
  loading: boolean
} {
  const key = qids.join(',')
  const [state, setState] = useState<{ key: string; index: Map<string, QuestionHit> | null }>({ key: '', index: null })
  useEffect(() => {
    let alive = true
    loadQuestionsByIds(key ? key.split(',') : [])
      .then((index) => {
        if (alive) setState({ key, index })
      })
      .catch(() => {
        if (alive) setState({ key, index: new Map() })
      })
    return () => {
      alive = false
    }
  }, [key])
  if (state.key !== key) return { index: null, loading: true }
  return { index: state.index, loading: false }
}
