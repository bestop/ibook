// 网页端数据源：单科目单元核心知识点（地图页知识点区）
// 用法：GET /api/web/knowledge?subject=chinese
// 知识点数据 1.2MB 只留服务端，网页按科拉取（单科约 5KB），不进首屏 bundle。
import { NextResponse } from 'next/server'
import { findSubject } from '@/lib/questions'
import { getUnitKnowledge } from '@/lib/bank-knowledge'

export const dynamic = 'force-dynamic' // 含查询参数，按科目返回

export function GET(req: Request) {
  const { searchParams } = new URL(req.url)
  const id = searchParams.get('subject') || ''
  const meta = findSubject(id)
  if (!meta) {
    return NextResponse.json({ error: `unknown subject: ${id}` }, { status: 404 })
  }
  const units: Record<string, ReturnType<typeof getUnitKnowledge>> = {}
  for (const u of meta.units) {
    const groups = getUnitKnowledge(meta.id, u.id)
    if (groups.length > 0) units[u.id] = groups
  }
  return new NextResponse(JSON.stringify({ subjectId: meta.id, units }), {
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'public, s-maxage=86400, stale-while-revalidate=604800',
    },
  })
}
