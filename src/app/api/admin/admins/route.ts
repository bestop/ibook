// 管理员账号管理（仅 admin 角色可用；staff 只能管玩家用户）
// GET  /api/admin/admins → 200 { items: [{id, username, nickname, role, mustChange, createdAt, lastLoginAt}] }
// POST { username, password, role: 'admin'|'staff' } → 200 { id } | 409 username_taken | 400 bad_request
import { NextRequest, NextResponse } from 'next/server'
import { requireRoleAdmin, sameOriginOk } from '@/lib/admin-server'
import { hashPassword, normalizeUsername, passwordOk } from '@/lib/cloud-server'
import { db } from '@/lib/db'

export const dynamic = 'force-dynamic'

export async function GET(req: NextRequest) {
  const r = await requireRoleAdmin(req)
  if ('denied' in r) return r.denied
  const items = await db.adminUser.findMany({
    orderBy: { createdAt: 'asc' },
    select: { id: true, username: true, nickname: true, role: true, mustChange: true, createdAt: true, lastLoginAt: true },
  })
  return NextResponse.json({ items })
}

export async function POST(req: NextRequest) {
  if (!sameOriginOk(req)) return NextResponse.json({ error: 'bad_origin' }, { status: 403 })
  const r = await requireRoleAdmin(req)
  if ('denied' in r) return r.denied

  const body = (await req.json().catch(() => null)) as {
    username?: unknown
    password?: unknown
    role?: unknown
  } | null
  const username = body ? normalizeUsername(body.username) : null
  const password = body ? passwordOk(body.password) : null
  const role = body && (body.role === 'admin' || body.role === 'staff') ? body.role : null
  if (!username || !password || !role) return NextResponse.json({ error: 'bad_request' }, { status: 400 })

  try {
    const created = await db.adminUser.create({
      data: { username, passwordHash: hashPassword(password), role, mustChange: true },
      select: { id: true },
    })
    return NextResponse.json({ id: created.id })
  } catch (e) {
    return NextResponse.json({ error: 'username_taken' }, { status: 409 })
  }
}
