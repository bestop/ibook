// 初始管理员播种：`npx prisma db seed`（package.json prisma.seed 已配置）
//
// 行为（幂等，可重复执行）：
//   - 不存在用户名 admin → 创建初始管理员：角色 admin、mustChange=true（首登强制改密）；
//     密码取环境变量 ADMIN_INITIAL_PASSWORD（≥6 位），未设置时用默认值 admin123456；
//   - 已存在 admin → 仅确保 role=admin（密码与 mustChange 一律不动，不覆盖线上已改密码）。
//
// 安全说明：默认密码仅供首登引导，登录后页面会强制走「修改密码」；生产建议
// 通过环境变量 ADMIN_INITIAL_PASSWORD 指定初始密码，首登后立即更换。
import { PrismaClient } from '@prisma/client'
import { randomBytes, scryptSync } from 'crypto'

// 与 src/lib/cloud-server.ts hashPassword 保持同格式（s2$<salt 16B hex>$<key 32B hex>）
function hashPassword(pw) {
  const salt = randomBytes(16)
  const key = scryptSync(pw, salt, 32)
  return 's2$' + salt.toString('hex') + '$' + key.toString('hex')
}

const prisma = new PrismaClient()

async function main() {
  const username = 'admin'
  const exist = await prisma.adminUser.findUnique({ where: { username } })
  if (exist) {
    if (exist.role !== 'admin') {
      await prisma.adminUser.update({ where: { id: exist.id }, data: { role: 'admin' } })
      console.log(`[seed] 已有账号 ${username} 角色提升为 admin（密码未改动）`)
    } else {
      console.log('[seed] 初始管理员已存在，跳过（不覆盖已改密码）')
    }
    return
  }
  const initialPassword = process.env.ADMIN_INITIAL_PASSWORD || 'admin123456'
  if (initialPassword.length < 6 || initialPassword.length > 32) {
    throw new Error('ADMIN_INITIAL_PASSWORD 需为 6-32 位')
  }
  await prisma.adminUser.create({
    data: {
      username,
      nickname: '管理员',
      passwordHash: hashPassword(initialPassword),
      role: 'admin',
      mustChange: true,
    },
  })
  const fromEnv = !!process.env.ADMIN_INITIAL_PASSWORD
  console.log(
    `[seed] 初始管理员创建成功：用户名 admin，角色 admin（首登强制改密）。` +
      `初始密码来自${fromEnv ? '环境变量 ADMIN_INITIAL_PASSWORD' : '默认值 admin123456（未设 ADMIN_INITIAL_PASSWORD）'}，首登后请立即修改。`
  )
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (e) => {
    console.error(e)
    await prisma.$disconnect()
    process.exit(1)
  })
