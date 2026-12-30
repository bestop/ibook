// 修改自己的密码（所有角色可用；初始账号 mustChange 在此清零）
// POST { oldPassword, newPassword } → 200 { ok } | 400 bad_request/bad_old_password | 401
import { NextRequest, NextResponse } from 'next/server'
import { bumpSessVersion, requireAdmin, sameOriginOk } from '@/lib/admin-server'
import { hashPassword, passwordOk, verifyPassword } from '@/lib/cloud-server'
import { db } from '@/lib/db'

export const dynamic = 'force-dynamic'

export async function POST(req: NextRequest) {
  if (!sameOriginOk(req)) return NextResponse.json({ error: 'bad_origin' }, { status: 403 })
  const r = await requireAdmin(req, { allowMustChange: true })
  if ('denied' in r) return r.denied
  const body = (await req.json().catch(() => null)) as { oldPassword?: unknown; newPassword?: unknown } | null
  const oldPassword = body ? passwordOk(body.oldPassword) : null
  const newPassword = body ? passwordOk(body.newPassword) : null
  if (!oldPassword || !newPassword) return NextResponse.json({ error: 'bad_request' }, { status: 400 })

  const me = await db.adminUser.findUnique({ where: { id: r.session.id } })
  if (!me || !verifyPassword(oldPassword, me.passwordHash)) {
    return NextResponse.json({ error: 'bad_old_password' }, { status: 400 })
  }
  await db.adminUser.update({
    where: { id: me.id },
    data: { passwordHash: hashPassword(newPassword), mustChange: false },
  })
  // 吊销本账号所有旧会话（含可能被拷走的 Cookie）；本次请求的响应不带新 Cookie，
  // 页面会话随 bump 失效 → 前端改密后重新登录（/admin 改密弹窗成功后刷新登录态）
  await bumpSessVersion(me.id)
  return NextResponse.json({ ok: true })
}
