// 管理后台退出登录：清会话 Cookie + 递增 sessVersion 吊销所有已签发会话
// （含可能被拷走的同名 Cookie，防「退出后旧值仍可用」；同账号其他端会一并失效）
import { NextRequest, NextResponse } from 'next/server'
import { adminCookieHeader, adminSession, bumpSessVersion, sameOriginOk } from '@/lib/admin-server'

export const dynamic = 'force-dynamic'

export async function POST(req: NextRequest) {
  if (!sameOriginOk(req)) return NextResponse.json({ error: 'bad_origin' }, { status: 403 })
  const s = await adminSession(req)
  if (s) await bumpSessVersion(s.id)
  const res = NextResponse.json({ ok: true })
  res.headers.set('set-cookie', adminCookieHeader('', 0))
  return res
}
