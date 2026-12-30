// 玩家用户列表（分页 + 搜索）：管理后台「用户」标签页
// GET /api/admin/users?q=<uid/昵称/用户名>&page=1&pageSize=20
//   → 200 { total, page, pageSize, items: [{uid, nickname, username, hasWebLogin, source, createdAt, activeTokens, saveRev, saveSavedAt}] }
import { NextRequest, NextResponse } from 'next/server'
import { requireAdmin } from '@/lib/admin-server'
import { db } from '@/lib/db'

export const dynamic = 'force-dynamic'

export async function GET(req: NextRequest) {
  const r = await requireAdmin(req)
  if ('denied' in r) return r.denied

  const url = new URL(req.url)
  const q = (url.searchParams.get('q') || '').trim()
  const page = Math.max(1, Math.min(1000, Number(url.searchParams.get('page')) || 1))
  const pageSize = Math.max(1, Math.min(100, Number(url.searchParams.get('pageSize')) || 20))

  const where = q
    ? {
        OR: [
          { uid: { contains: q, mode: 'insensitive' as const } },
          { nickname: { contains: q, mode: 'insensitive' as const } },
          { username: { contains: q, mode: 'insensitive' as const } },
        ],
      }
    : {}

  const [total, rows] = await Promise.all([
    db.player.count({ where }),
    db.player.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * pageSize,
      take: pageSize,
      select: { uid: true, nickname: true, username: true, passwordHash: true, source: true, createdAt: true },
    }),
  ])

  // 页内聚合：活跃令牌数 + 存档元信息（两表 groupBy/findMany，避免逐行 N+1）
  const uids = rows.map((p) => p.uid)
  const [tokenGroups, saves]: [
    Array<{ uid: string; _count: { _all: number } }>,
    Array<{ uid: string; rev: number; savedAt: Date }>,
  ] = uids.length
    ? await Promise.all([
        db.authToken.groupBy({
          by: ['uid'],
          where: { uid: { in: uids }, revoked: false },
          _count: { _all: true },
        }),
        db.cloudSave.findMany({
          where: { uid: { in: uids } },
          select: { uid: true, rev: true, savedAt: true },
        }),
      ])
    : [[], []]
  const tokenMap = new Map(tokenGroups.map((g) => [g.uid, g._count._all]))
  const saveMap = new Map(saves.map((s) => [s.uid, s]))

  const items = rows.map((p) => {
    const save = saveMap.get(p.uid)
    return {
      uid: p.uid,
      nickname: p.nickname || '',
      username: p.username || '',
      hasWebLogin: !!p.passwordHash,
      source: p.source,
      createdAt: p.createdAt,
      activeTokens: tokenMap.get(p.uid) || 0,
      saveRev: save ? save.rev : null,
      saveSavedAt: save ? save.savedAt : null,
    }
  })
  return NextResponse.json({ total, page, pageSize, items })
}
