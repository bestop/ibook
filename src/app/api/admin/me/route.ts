// 管理后台会话查询：/admin 页面首屏用它判断登录态
// GET → 200 { id, username, role } | 401 unauthorized
import { NextRequest, NextResponse } from 'next/server'
import { requireAdmin } from '@/lib/admin-server'

export const dynamic = 'force-dynamic'

export async function GET(req: NextRequest) {
  const r = await requireAdmin(req, { allowMustChange: true })
  if ('denied' in r) return r.denied
  return NextResponse.json({ id: r.session.id, username: r.session.username, role: r.session.role, mustChange: r.session.mustChange })
}
