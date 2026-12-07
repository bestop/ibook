// 管理后台登录：用户名 + 密码（AdminUser 表，与玩家账号隔离）
// POST { username, password } → 200 { username, role, mustChange } + Set-Cookie
//   | 401 bad_credentials（用户不存在/密码错误/被限速，不区分原因防枚举）| 400 bad_request
import { NextRequest, NextResponse } from 'next/server'
import {
  adminCookieHeader,
  adminLoginLocked,
  issueSessionValue,
  noteAdminLoginFail,
  noteAdminLoginOk,
  sameOriginOk,
} from '@/lib/admin-server'
import { normalizeUsername, passwordOk, verifyPassword } from '@/lib/cloud-server'
import { db } from '@/lib/db'

export const dynamic = 'force-dynamic'

export async function POST(req: NextRequest) {
  if (!sameOriginOk(req)) return NextResponse.json({ error: 'bad_origin' }, { status: 403 })
  const body = (await req.json().catch(() => null)) as { username?: unknown; password?: unknown } | null
  const username = body ? normalizeUsername(body.username) : null
  const password = body ? passwordOk(body.password) : null
  if (!username || !password) return NextResponse.json({ error: 'bad_request' }, { status: 400 })
  if (adminLoginLocked(username)) return NextResponse.json({ error: 'bad_credentials' }, { status: 401 })

  const user = await db.adminUser.findUnique({ where: { username } })
  if (!user || !verifyPassword(password, user.passwordHash)) {
    noteAdminLoginFail(username)
    return NextResponse.json({ error: 'bad_credentials' }, { status: 401 })
  }
  noteAdminLoginOk(username)
  await db.adminUser.update({ where: { id: user.id }, data: { lastLoginAt: new Date() } }).catch(() => {})
  const role: 'admin' | 'staff' = user.role === 'admin' ? 'admin' : 'staff'
  const value = issueSessionValue({ id: user.id, username: user.username, role, sv: user.sessVersion })
  const res = NextResponse.json({ username: user.username, role, mustChange: user.mustChange })
  res.headers.set('set-cookie', adminCookieHeader(value, 7 * 24 * 60 * 60))
  return res
}
