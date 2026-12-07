// 单个管理员账号操作（仅 admin 角色）
// PATCH  { password } → 重置该管理员密码（mustChange 置真，其本人下次登录须改密；同时吊销其所有旧会话）
// DELETE             → 删除该管理员（不能删自己；最后一个 admin 不可删）
import { NextRequest, NextResponse } from 'next/server'
import { bumpSessVersion, requireRoleAdmin, sameOriginOk } from '@/lib/admin-server'
import { hashPassword, passwordOk } from '@/lib/cloud-server'
import { db } from '@/lib/db'

export const dynamic = 'force-dynamic'

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!sameOriginOk(req)) return NextResponse.json({ error: 'bad_origin' }, { status: 403 })
  const r = await requireRoleAdmin(req)
  if ('denied' in r) return r.denied
  const { id } = await params
  const body = (await req.json().catch(() => null)) as { password?: unknown } | null
  const password = body ? passwordOk(body.password) : null
  if (!password) return NextResponse.json({ error: 'bad_request' }, { status: 400 })
  try {
    await db.adminUser.update({ where: { id }, data: { passwordHash: hashPassword(password), mustChange: true } })
    await bumpSessVersion(id) // 吊销被重置者所有旧会话（防止旧密码会话残留）
  } catch (e) {
    return NextResponse.json({ error: 'not_found' }, { status: 404 })
  }
  return NextResponse.json({ ok: true })
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!sameOriginOk(req)) return NextResponse.json({ error: 'bad_origin' }, { status: 403 })
  const r = await requireRoleAdmin(req)
  if ('denied' in r) return r.denied
  const { id } = await params
  if (id === r.session.id) return NextResponse.json({ error: 'cannot_delete_self' }, { status: 400 })

  const target = await db.adminUser.findUnique({ where: { id }, select: { id: true, role: true } })
  if (!target) return NextResponse.json({ error: 'not_found' }, { status: 404 })
  if (target.role === 'admin') {
    const adminCount = await db.adminUser.count({ where: { role: 'admin' } })
    if (adminCount <= 1) return NextResponse.json({ error: 'last_admin' }, { status: 400 })
  }
  await db.adminUser.delete({ where: { id } })
  return NextResponse.json({ ok: true })
}
