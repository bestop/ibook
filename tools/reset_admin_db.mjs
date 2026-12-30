// 管理后台冒烟测试前置：把 AdminUser 清空回到「无管理员」状态（Task 42 建本地工具，Task 48 回档后重建）
// 之后 prisma/seed.mjs 复灌初始 admin（随机口令打印一次），seed-demo.mjs 复位 admin 与演示玩家
// 用法：DATABASE_URL=... node tools/reset_admin_db.mjs

// 硬护栏：清空全部管理员是破坏性操作，须显式确认且不在生产环境执行
if (process.env.NODE_ENV === 'production' || !process.argv.includes('--yes')) {
  console.error('[reset] 已拒绝执行：用法 DATABASE_URL=<本地库> node tools/reset_admin_db.mjs --yes（生产环境禁止）')
  process.exit(1)
}

const { PrismaClient } = await import('@prisma/client')
const prisma = new PrismaClient()

async function main() {
  const del = await prisma.adminUser.deleteMany({})
  console.log(`[reset] AdminUser 已清空（删除 ${del.count} 条）`)
}

main()
  .then(() => prisma.$disconnect())
  .catch((e) => {
    console.error('[reset] 失败:', e.message)
    process.exit(1)
  })
