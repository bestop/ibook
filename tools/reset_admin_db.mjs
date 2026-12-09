// 管理后台冒烟测试前置：把 AdminUser 清空回到「无管理员」状态（Task 42 建本地工具，Task 48 回档后重建）
// 之后 prisma/seed.mjs 复灌初始 admin/admin123456，seed-demo.mjs 复位 admin 与演示玩家
// 用法：DATABASE_URL=... node tools/reset_admin_db.mjs
import { PrismaClient } from '@prisma/client'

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
