// 玩家用户详情 / 资料修改 / 删除
// GET    /api/admin/users/[uid] → 200 { profile, tokens: [{token(掩码), platform, revoked, createdAt, lastSeenAt}], save: {rev, savedAt, bytes} | null }
// PATCH  { nickname }            → 200 { ok }（昵称 ≤12 字，与玩家侧口径一致）
// DELETE                          → 200 { ok }（级联删除令牌/绑定码/存档；扫码记录 SetNull）
import { NextRequest, NextResponse } from 'next/server'
import { requireAdmin, sameOriginOk } from '@/lib/admin-server'
import { uidOk } from '@/lib/cloud-server'
import { db } from '@/lib/db'

export const dynamic = 'force-dynamic'

export async function GET(req: NextRequest, { params }: { params: Promise<{ uid: string }> }) {
  const r = await requireAdmin(req)
  if ('denied' in r) return r.denied
  const { uid } = await params
  if (!uidOk(uid)) return NextResponse.json({ error: 'bad_request' }, { status: 400 })

  const p = await db.player.findUnique({
    where: { uid },
    include: {
      tokens: { orderBy: { createdAt: 'desc' } },
      save: { select: { rev: true, savedAt: true, data: true } },
    },
  })
  if (!p) return NextResponse.json({ error: 'not_found' }, { status: 404 })
  return NextResponse.json({
    profile: {
      uid: p.uid,
      nickname: p.nickname || '',
      username: p.username || '',
      hasWebLogin: !!p.passwordHash,
      avatarEmoji: p.avatar || '',
      source: p.source,
      createdAt: p.createdAt,
    },
    tokens: p.tokens.map((t) => ({
      token: t.token.slice(0, 6) + '…',
      platform: t.platform,
      revoked: t.revoked,
      createdAt: t.createdAt,
      lastSeenAt: t.lastSeenAt,
    })),
    save: p.save ? { rev: p.save.rev, savedAt: p.save.savedAt, bytes: p.save.data.length } : null,
  })
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ uid: string }> }) {
  if (!sameOriginOk(req)) return NextResponse.json({ error: 'bad_origin' }, { status: 403 })
  const r = await requireAdmin(req)
  if ('denied' in r) return r.denied
  const { uid } = await params
  if (!uidOk(uid)) return NextResponse.json({ error: 'bad_request' }, { status: 400 })

  const body = (await req.json().catch(() => null)) as { nickname?: unknown } | null
  const nickname = body && typeof body.nickname === 'string' ? body.nickname.trim().slice(0, 12) : ''
  if (!nickname) return NextResponse.json({ error: 'bad_request' }, { status: 400 })

  try {
    await db.player.update({ where: { uid }, data: { nickname } })
  } catch (e) {
    return NextResponse.json({ error: 'not_found' }, { status: 404 })
  }
  return NextResponse.json({ ok: true })
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ uid: string }> }) {
  if (!sameOriginOk(req)) return NextResponse.json({ error: 'bad_origin' }, { status: 403 })
  const r = await requireAdmin(req)
  if ('denied' in r) return r.denied
  const { uid } = await params
  if (!uidOk(uid)) return NextResponse.json({ error: 'bad_request' }, { status: 400 })

  try {
    await db.player.delete({ where: { uid } })
  } catch (e) {
    return NextResponse.json({ error: 'not_found' }, { status: 404 })
  }
  return NextResponse.json({ ok: true })
}
