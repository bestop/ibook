// 玩家用户管理动作（一个入口收敛三个写操作，动作常量分发）
// POST /api/admin/users/[uid]/actions
//   { action: 'set-credentials',    username, password } → 设置/重置网页登录账号（409 username_taken）
//   { action: 'clear-credentials' }                      → 解除网页登录账号（小程序侧不受影响）
//   { action: 'revoke-tokens' }                          → 吊销全部活跃令牌（踢所有端下线，需重新登录）
import { NextRequest, NextResponse } from 'next/server'
import { requireAdmin, sameOriginOk } from '@/lib/admin-server'
import { normalizeUsername, passwordOk, setWebCredentials, uidOk } from '@/lib/cloud-server'
import { db } from '@/lib/db'

export const dynamic = 'force-dynamic'

export async function POST(req: NextRequest, { params }: { params: Promise<{ uid: string }> }) {
  if (!sameOriginOk(req)) return NextResponse.json({ error: 'bad_origin' }, { status: 403 })
  const r = await requireAdmin(req)
  if ('denied' in r) return r.denied
  const { uid } = await params
  if (!uidOk(uid)) return NextResponse.json({ error: 'bad_request' }, { status: 400 })

  const exists = await db.player.findUnique({ where: { uid }, select: { uid: true } })
  if (!exists) return NextResponse.json({ error: 'not_found' }, { status: 404 })

  const body = (await req.json().catch(() => null)) as {
    action?: unknown
    username?: unknown
    password?: unknown
  } | null

  if (body && body.action === 'set-credentials') {
    const username = normalizeUsername(body.username)
    const password = passwordOk(body.password)
    if (!username || !password) return NextResponse.json({ error: 'bad_request' }, { status: 400 })
    const result = await setWebCredentials(uid, username, password)
    if (result === 'taken') return NextResponse.json({ error: 'username_taken' }, { status: 409 })
    return NextResponse.json({ ok: true })
  }

  if (body && body.action === 'clear-credentials') {
    await db.player.update({ where: { uid }, data: { username: null, passwordHash: null } })
    return NextResponse.json({ ok: true })
  }

  if (body && body.action === 'revoke-tokens') {
    const out = await db.authToken.updateMany({ where: { uid, revoked: false }, data: { revoked: true } })
    return NextResponse.json({ ok: true, revoked: out.count })
  }

  return NextResponse.json({ error: 'bad_request' }, { status: 400 })
}
