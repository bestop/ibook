// 管理后台登录：用户名 + 密码（AdminUser 表，与玩家账号隔离）
// POST { username, password } → 200 { username, role, mustChange } + Set-Cookie
//   | 401 bad_credentials（用户不存在/密码错误/被限速，不区分原因防枚举）| 400 bad_request
//   | 503 admin_db_not_ready（该数据库未建 AdminUser 表/连不上库：先 prisma db push + seed）
import { NextRequest, NextResponse } from 'next/server'
import {
  adminCookieHeader,
  adminSecretReady,
  adminLoginLocked,
  dbNotReady,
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
  if (!adminSecretReady()) {
    return NextResponse.json(
      { error: 'admin_secret_missing', hint: '生产环境未配置 ADMIN_SESSION_SECRET，后台已拒绝登录；请在部署环境变量中设置随机密钥后重启' },
      { status: 503 }
    )
  }

  // 库未就绪（未跑 db push/seed、连不上库）→ 503 + 明确提示，而非 500 被前端误报成密码错误
  let user: Awaited<ReturnType<typeof db.adminUser.findUnique>>
  try {
    user = await db.adminUser.findUnique({ where: { username } })
  } catch (e) {
    if (dbNotReady(e)) {
      return NextResponse.json(
        {
          error: 'admin_db_not_ready',
          hint: 'AdminUser 表缺失/数据库不可达：请对该数据库执行 prisma db push 建表并运行 prisma/seed.mjs 播种初始管理员，Vercel 部署需在环境变量生效后重新部署',
        },
        { status: 503 },
      )
    }
    throw e
  }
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
