// 小程序端数据源：单科目题库（全部关卡 + 题目）
// 用法：GET /api/mp/bank?subject=chinese1
// 返回带 version（内容哈希，与 manifest 里同科目的 version 同源同值），
// 小程序缓存命中同 version 时无需重复下载。
import { NextResponse } from 'next/server'
import { bankUnitsPayload, bankVersionOf } from '@/lib/bank-version'
import { findSubject, loadSubjectBank } from '@/lib/questions'

export const dynamic = 'force-dynamic' // 含查询参数，按科目返回

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url)
  const id = searchParams.get('subject') || ''
  const meta = findSubject(id)
  if (!meta) {
    return NextResponse.json({ error: `unknown subject: ${id}` }, { status: 404 })
  }
  const subject = await loadSubjectBank(meta.id)
  const units = bankUnitsPayload(subject)
  const version = bankVersionOf(subject)
  return new NextResponse(JSON.stringify({ subjectId: subject.id, version, units }), {
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Access-Control-Allow-Origin': '*',
      'Cache-Control': 'public, s-maxage=86400, stale-while-revalidate=604800',
    },
  })
}
