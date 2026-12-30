// 本地预览演示数据（仅沙箱/本地开发用，绝不入 prisma seed 配置、不在线上执行）：
// 造 8 个玩家（三种来源各若干）+ 活跃/吊销令牌 + 两份云端存档，让管理后台表格不空。
// uid 必须符合服务端 UID_RE（wu_/w1_ 后 40 位 hex，gid- 后 4-48 位 [0-9a-z-]）。
// 用法：node prisma/seed-demo.mjs（幂等：按演示 uid 清理后重建，含旧版非法 uid 清残留）
import { randomBytes, scryptSync } from 'crypto'

function hashPassword(pw) {
  const salt = randomBytes(16)
  const key = scryptSync(pw, salt, 32)
  return 's2$' + salt.toString('hex') + '$' + key.toString('hex')
}

// 硬护栏：本脚本会把 admin 复位为已知口令并造演示玩家，生产/远程库绝不允许误跑
if (process.env.NODE_ENV === 'production' || process.env.ALLOW_DEMO_SEED !== '1') {
  console.error('[seed-demo] 已拒绝执行：仅本地演示可用，且需显式 ALLOW_DEMO_SEED=1（例：ALLOW_DEMO_SEED=1 node prisma/seed-demo.mjs）')
  process.exit(1)
}

const { PrismaClient } = await import('@prisma/client')
const prisma = new PrismaClient()
// wu_/w1_ 后 40 位 hex（36 个 0 + d001/d002/d003），gid- 后 [0-9a-z-]
const DEMO_UIDS = [
  'wu_000000000000000000000000000000000000d001',
  'wu_000000000000000000000000000000000000d002',
  'wu_000000000000000000000000000000000000d003',
  'gid-demo-aaaa-bbbb-cccc-01',
  'gid-demo-aaaa-bbbb-cccc-02',
  'gid-demo-aaaa-bbbb-cccc-03',
  'w1_000000000000000000000000000000000000d001',
  'w1_000000000000000000000000000000000000d002',
]
const OLD_BAD_UIDS = [
  'wu_demo0000000000000000000000000001',
  'wu_demo0000000000000000000000000002',
  'wu_demo0000000000000000000000000003',
  'w1_demo0000000000000000000000000001',
  'w1_demo0000000000000000000000000002',
]
const DAY = 24 * 60 * 60 * 1000

async function main() {
  const cleanup = [...DEMO_UIDS, ...OLD_BAD_UIDS]
  await prisma.cloudSave.deleteMany({ where: { uid: { in: cleanup } } })
  await prisma.authToken.deleteMany({ where: { uid: { in: cleanup } } })
  await prisma.player.deleteMany({ where: { uid: { in: cleanup } } })

  const mk = (uid, patch, daysAgo) =>
    prisma.player.create({
      data: { uid, source: 'local', createdAt: new Date(Date.now() - daysAgo * DAY), updatedAt: new Date(Date.now() - daysAgo * DAY), ...patch },
    })

  await mk('wu_000000000000000000000000000000000000d001', { source: 'web', username: 'xiaoming', passwordHash: hashPassword('xm123456'), nickname: '小明' }, 30)
  await mk('wu_000000000000000000000000000000000000d002', { source: 'web', username: 'doudou', passwordHash: hashPassword('dd123456'), nickname: '豆豆' }, 12)
  await mk('wu_000000000000000000000000000000000000d003', { source: 'web', username: 'parent_li', passwordHash: hashPassword('pl123456'), nickname: '李爸爸' }, 2)
  await mk('gid-demo-aaaa-bbbb-cccc-01', { nickname: '乐乐' }, 45)
  await mk('gid-demo-aaaa-bbbb-cccc-02', {}, 6)
  await mk('gid-demo-aaaa-bbbb-cccc-03', { nickname: '糖糖' }, 1)
  await mk('w1_000000000000000000000000000000000000d001', { source: 'wechat', nickname: '微信小宝' }, 20)
  await mk('w1_000000000000000000000000000000000000d002', { source: 'wechat', nickname: '微信二宝' }, 3)

  await prisma.authToken.create({ data: { uid: 'wu_000000000000000000000000000000000000d001', token: randomBytes(24).toString('hex'), platform: 'web', lastSeenAt: new Date(Date.now() - 2 * DAY) } })
  await prisma.authToken.create({ data: { uid: 'gid-demo-aaaa-bbbb-cccc-01', token: randomBytes(24).toString('hex'), platform: 'mp' } })
  await prisma.authToken.create({ data: { uid: 'w1_000000000000000000000000000000000000d001', token: randomBytes(24).toString('hex'), platform: 'mp' } })
  await prisma.authToken.create({ data: { uid: 'gid-demo-aaaa-bbbb-cccc-01', token: randomBytes(24).toString('hex'), platform: 'mp', revoked: true } })

  await prisma.cloudSave.create({ data: { uid: 'wu_000000000000000000000000000000000000d001', rev: 42, data: JSON.stringify({ demo: true, coins: 320 }), savedAt: new Date(Date.now() - 1 * DAY) } })
  await prisma.cloudSave.create({ data: { uid: 'gid-demo-aaaa-bbbb-cccc-01', rev: 17, data: JSON.stringify({ demo: true, coins: 120 }), platform: 'mp' } })

  console.log(`[seed-demo] 演示数据就绪：${DEMO_UIDS.length} 个玩家 + 4 令牌 + 2 存档`)

  // 本地冒烟/演示可重复：把 admin 账号复位为播种初始态（仅本地！生产绝不可执行本脚本）
  const admin = await prisma.adminUser.findUnique({ where: { username: 'admin' } })
  if (admin) {
    await prisma.adminUser.update({
      where: { id: admin.id },
      data: { passwordHash: hashPassword('admin123456'), mustChange: true, sessVersion: { increment: 1 } },
    })
    console.log('[seed-demo] admin 已复位初始态：admin/admin123456，首登强制改密（旧会话全部吊销）')
  } else {
    console.log('[seed-demo] 未发现 admin 账号，请先 npx prisma db seed')
  }
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (e) => {
    console.error(e)
    await prisma.$disconnect()
    process.exit(1)
  })
