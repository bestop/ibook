// 管理后台概览：玩家/令牌/存档/管理员总量统计 + 最近注册（登录后首页卡片用）
// GET → 200 { players, bySource, webLogins, activeTokens, saves, admins, recent7d, recentPlayers }
import { NextRequest, NextResponse } from 'next/server'
import { requireAdmin } from '@/lib/admin-server'
import { db } from '@/lib/db'

export const dynamic = 'force-dynamic'

export async function GET(req: NextRequest) {
  const r = await requireAdmin(req)
  if ('denied' in r) return r.denied

  const [bySource, webLogins, activeTokens, saves, admins, recent7d] = await Promise.all([
    db.player.groupBy({ by: ['source'], _count: { _all: true } }),
    db.player.count({ where: { passwordHash: { not: null } } }),
    db.authToken.count({ where: { revoked: false } }),
    db.cloudSave.count(),
    db.adminUser.count(),
    db.player.count({ where: { createdAt: { gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) } } }),
  ])
  const recentPlayers = await db.player.findMany({
    orderBy: { createdAt: 'desc' },
    take: 5,
    select: { uid: true, nickname: true, source: true, createdAt: true },
  })
  const players = bySource.reduce((n, g) => n + g._count._all, 0)
  const sourceMap: Record<string, number> = {}
  for (const g of bySource) sourceMap[g.source] = g._count._all
  return NextResponse.json({
    players,
    bySource: sourceMap,
    webLogins,
    activeTokens,
    saves,
    admins,
    recent7d,
    recentPlayers,
  })
}
