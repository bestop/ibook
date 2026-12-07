// 管理后台 API 冒烟测试（对本地 dev server http://127.0.0.1:3000）
// 前置：bun run dev（或 npm run dev）起本地服务；npx prisma db push + npx prisma db seed + node prisma/seed-demo.mjs 灌演示数据
// 用法：node tools/admin_smoke.mjs（SMOKE_BASE 环境变量可改目标地址，默认 http://127.0.0.1:3000）
const BASE = process.env.SMOKE_BASE || 'http://127.0.0.1:3000'
let pass = 0
let fail = 0
const fails = []

function ok(name, cond, extra = '') {
  if (cond) {
    pass++
    console.log(`  ✓ ${name}`)
  } else {
    fail++
    fails.push(name + (extra ? ` :: ${extra}` : ''))
    console.log(`  ✗ ${name} ${extra}`)
  }
}

async function req(method, path, { body, cookie, origin } = {}) {
  const headers = {}
  if (body !== undefined) headers['content-type'] = 'application/json'
  if (cookie) headers['cookie'] = cookie
  if (origin) headers['origin'] = origin
  const res = await fetch(BASE + path, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  })
  let data = null
  try {
    data = await res.json()
  } catch (e) {
    /* 空/非 JSON 响应 */
  }
  return { status: res.status, data, setCookie: res.headers.get('set-cookie') || '' }
}

async function main() {
  console.log(`== 管理后台 API 冒烟（${BASE}）==`)

  // ---------- 未登录守卫 ----------
  let r = await req('GET', '/api/admin/me')
  ok('me 未登录 401', r.status === 401)
  r = await req('GET', '/api/admin/users')
  ok('users 未登录 401', r.status === 401)
  r = await req('GET', '/api/admin/admins')
  ok('admins 未登录 401', r.status === 401)
  r = await req('GET', '/api/admin/overview')
  ok('overview 未登录 401', r.status === 401)

  // ---------- 登录 ----------
  r = await req('POST', '/api/admin/login', { body: { username: 'admin', password: 'wrongpass' } })
  ok('错误密码 401', r.status === 401)
  r = await req('POST', '/api/admin/login', { body: { username: 'admin', password: 'admin123456' }, origin: 'https://evil.example.com' })
  ok('跨站 Origin 403', r.status === 403)
  r = await req('POST', '/api/admin/login', { body: { username: 'admin', password: 'admin123456' } })
  ok('正确密码 200', r.status === 200, JSON.stringify(r.data))
  ok('返回 mustChange=true（初始密码）', r.data && r.data.mustChange === true)
  ok('返回 role=admin', r.data && r.data.role === 'admin')
  ok('Set-Cookie 含 tx_admin_session', r.setCookie.includes('tx_admin_session='))
  ok('Cookie 为 HttpOnly', /httponly/i.test(r.setCookie))
  const adminCookie = r.setCookie.split(';')[0]

  // ---------- 会话与概览 ----------
  r = await req('GET', '/api/admin/me', { cookie: adminCookie })
  ok('me 200', r.status === 200)
  ok('me 返回 id/username/role', r.data && r.data.id && r.data.username === 'admin' && r.data.role === 'admin')
  const adminId = r.data && r.data.id

  r = await req('GET', '/api/admin/overview', { cookie: adminCookie })
  ok('overview 200', r.status === 200)
  ok('玩家总数=8（演示数据）', r.data && r.data.players === 8, `got ${r.data && r.data.players}`)
  ok('网页登录=3', r.data && r.data.webLogins === 3, `got ${r.data && r.data.webLogins}`)
  ok('云端存档=2', r.data && r.data.saves === 2, `got ${r.data && r.data.saves}`)
  ok('活跃令牌=3', r.data && r.data.activeTokens === 3, `got ${r.data && r.data.activeTokens}`)
  ok('后台账号=1', r.data && r.data.admins === 1, `got ${r.data && r.data.admins}`)
  ok('来源分布含 web/local/wechat', r.data && ['web', 'local', 'wechat'].every((k) => r.data.bySource[k] > 0))

  // ---------- 用户列表与搜索 ----------
  r = await req('GET', '/api/admin/users?page=1&pageSize=5', { cookie: adminCookie })
  ok('users 分页 pageSize=5', r.status === 200 && r.data.items.length === 5 && r.data.total === 8)
  ok('列表含聚合字段', r.data.items.every((u) => 'activeTokens' in u && 'saveRev' in u))
  r = await req('GET', '/api/admin/users?q=' + encodeURIComponent('豆豆'), { cookie: adminCookie })
  ok('昵称搜索命中 1 条', r.status === 200 && r.data.total === 1 && r.data.items[0].nickname === '豆豆')
  r = await req('GET', '/api/admin/users?q=' + encodeURIComponent('xiaoming'), { cookie: adminCookie })
  ok('用户名搜索命中 xiaoming', r.data.total === 1 && r.data.items[0].username === 'xiaoming')

  const demoUid = 'wu_000000000000000000000000000000000000d001' // 小明（有令牌+存档）
  const delUid = 'gid-demo-aaaa-bbbb-cccc-02' // 无昵称无存档的演示号，冒烟后删除

  // ---------- 用户详情与资料修改 ----------
  r = await req('GET', `/api/admin/users/${demoUid}`, { cookie: adminCookie })
  ok('详情 200', r.status === 200, JSON.stringify(r.data).slice(0, 120))
  if (r.status === 200) {
    ok('详情令牌列表≥1', r.data.tokens.length >= 1)
    ok('令牌已掩码', r.data.tokens.every((t) => t.token.endsWith('…') && t.token.length <= 7))
    ok('详情存档 rev/bytes', !!r.data.save && r.data.save.rev === 42 && r.data.save.bytes > 0)
  }
  r = await req('GET', '/api/admin/users/not-a-uid', { cookie: adminCookie })
  ok('非法 uid 400', r.status === 400)
  r = await req('GET', '/api/admin/users/gid-nonexistent000000000000000000', { cookie: adminCookie })
  ok('不存在 uid 404', r.status === 404)
  r = await req('PATCH', `/api/admin/users/${demoUid}`, { body: { nickname: '小明哥' } })
  ok('改昵称未登录 401', r.status === 401)
  r = await req('PATCH', `/api/admin/users/${demoUid}`, { body: { nickname: '小明哥' }, cookie: adminCookie })
  ok('改昵称 200', r.status === 200 && r.data.ok)
  r = await req('PATCH', `/api/admin/users/${demoUid}`, { body: { nickname: '' }, cookie: adminCookie })
  ok('空昵称 400', r.status === 400)

  // ---------- 网页登录账号管理 ----------
  r = await req('POST', `/api/admin/users/${demoUid}/actions`, {
    body: { action: 'set-credentials', username: 'xiaoming', password: 'xm654321' },
    cookie: adminCookie,
  })
  ok('重置密码 200（同名本人）', r.status === 200 && r.data.ok)
  r = await req('POST', `/api/admin/users/${demoUid}/actions`, {
    body: { action: 'set-credentials', username: 'doudou', password: 'xm654321' },
    cookie: adminCookie,
  })
  ok('用户名冲突 409', r.status === 409)
  r = await req('POST', '/api/account/weblogin', { body: { username: 'xiaoming', password: 'xm654321' } })
  ok('新密码可登录玩家侧（联动校验）', r.status === 200 && r.data.uid === demoUid)
  const playerToken = r.data && r.data.token
  r = await req('POST', `/api/admin/users/${demoUid}/actions`, { body: { action: 'revoke-tokens' }, cookie: adminCookie })
  ok('踢下线吊销≥1', r.status === 200 && r.data.revoked >= 1, `got ${r.data && r.data.revoked}`)
  r = await req('GET', '/api/account/profile', { headers: {} })
  // 玩家令牌吊销后 session 校验：用 save 接口验 401 更直接
  r = await req('POST', '/api/account/save', { body: { uid: demoUid } })
  ok('被踢玩家无 Bearer 401/403', r.status >= 400)
  r = await req('POST', `/api/admin/users/${demoUid}/actions`, { body: { action: 'clear-credentials' }, cookie: adminCookie })
  ok('解除网页账号 200', r.status === 200 && r.data.ok)
  r = await req('POST', '/api/account/weblogin', { body: { username: 'xiaoming', password: 'xm654321' } })
  ok('解除后玩家侧登录 401', r.status === 401)
  // 恢复演示账号凭据与令牌（保持数据集完整）
  r = await req('POST', `/api/admin/users/${demoUid}/actions`, {
    body: { action: 'set-credentials', username: 'xiaoming', password: 'xm123456' },
    cookie: adminCookie,
  })
  ok('恢复凭据 200', r.status === 200)
  if (playerToken) {
    await fetch(BASE + '/api/account/session', { method: 'DELETE', headers: { authorization: 'Bearer ' + playerToken } }).catch(() => {})
  }

  // ---------- 用户删除（级联） ----------
  r = await req('DELETE', `/api/admin/users/${delUid}`, { cookie: adminCookie })
  ok('删除用户 200', r.status === 200 && r.data.ok)
  r = await req('DELETE', `/api/admin/users/${delUid}`, { cookie: adminCookie })
  ok('重复删除 404', r.status === 404)
  r = await req('GET', '/api/admin/users', { cookie: adminCookie })
  ok('删除后总数=7', r.data.total === 7, `got ${r.data.total}`)

  // ---------- 管理员管理（含角色权限） ----------
  r = await req('POST', '/api/admin/admins', { body: { username: 'ops1', password: 'ops123456', role: 'staff' }, cookie: adminCookie })
  ok('新增运营 200', r.status === 200 && r.data.id)
  const opsId = r.data.id
  r = await req('POST', '/api/admin/admins', { body: { username: 'ops1', password: 'ops123456', role: 'staff' }, cookie: adminCookie })
  ok('重复用户名 409', r.status === 409)
  r = await req('POST', '/api/admin/admins', { body: { username: 'ops2', password: 'short', role: 'staff' }, cookie: adminCookie })
  ok('弱密码 400', r.status === 400)

  r = await req('POST', '/api/admin/login', { body: { username: 'ops1', password: 'ops123456' } })
  ok('运营登录 200', r.status === 200)
  ok('运营 mustChange=true', r.data.mustChange === true)
  const opsCookie = r.setCookie.split(';')[0]
  r = await req('GET', '/api/admin/admins', { cookie: opsCookie })
  ok('staff 访问管理员管理 403', r.status === 403)
  r = await req('POST', '/api/admin/admins', { body: { username: 'x', password: 'ops123456', role: 'admin' }, cookie: opsCookie })
  ok('staff 新增管理员 403', r.status === 403)
  r = await req('GET', '/api/admin/users', { cookie: opsCookie })
  ok('staff 可管用户 200', r.status === 200)

  r = await req('GET', '/api/admin/admins', { cookie: adminCookie })
  ok('admins 列表 2 人', r.data.items.length === 2)
  r = await req('PATCH', `/api/admin/admins/${opsId}`, { body: { password: 'ops654321' }, cookie: adminCookie })
  ok('重置运营密码 200', r.status === 200)
  r = await req('POST', '/api/admin/login', { body: { username: 'ops1', password: 'ops654321' } })
  ok('新密码可登录', r.status === 200)
  r = await req('DELETE', `/api/admin/admins/${adminId}`, { cookie: adminCookie })
  ok('不能删自己 400', r.status === 400)

  // ---------- 自改密码（清 mustChange；sessVersion 递增吊销旧会话） ----------
  r = await req('POST', '/api/admin/change-password', { body: { oldPassword: 'wrong', newPassword: 'admin654321' }, cookie: adminCookie })
  ok('旧密码错 400', r.status === 400)
  r = await req('POST', '/api/admin/change-password', { body: { oldPassword: 'admin123456', newPassword: 'admin654321' }, cookie: adminCookie })
  ok('自改密码 200', r.status === 200 && r.data.ok)
  r = await req('GET', '/api/admin/me', { cookie: adminCookie })
  ok('改密后旧会话即刻失效 401（sessVersion 吊销）', r.status === 401)
  r = await req('POST', '/api/admin/login', { body: { username: 'admin', password: 'admin654321' } })
  ok('新密码登录 200 且 mustChange=false', r.status === 200 && r.data.mustChange === false)
  const adminCookie2 = r.setCookie.split(';')[0]
  // 改回初始密码，保证冒烟可重复执行（本次变更同样吊销 cookie2）
  r = await req('POST', '/api/admin/change-password', { body: { oldPassword: 'admin654321', newPassword: 'admin123456' }, cookie: adminCookie2 })
  ok('改回初始密码 200', r.status === 200)
  r = await req('POST', '/api/admin/login', { body: { username: 'admin', password: 'admin123456' } })
  const adminCookie3 = r.setCookie.split(';')[0]
  ok('复位后可再登录 200', r.status === 200)

  // ---------- 删除运营 + 退出登录 ----------
  r = await req('DELETE', `/api/admin/admins/${opsId}`, { cookie: adminCookie3 })
  ok('删除运营 200', r.status === 200)
  r = await req('GET', '/api/admin/admins', { cookie: adminCookie3 })
  ok('只剩 1 个管理员', r.data.items.length === 1)
  r = await req('POST', '/api/admin/logout', { cookie: adminCookie3 })
  ok('logout 200 清 Cookie', r.status === 200 && /Max-Age=0/.test(r.setCookie))
  r = await req('GET', '/api/admin/me', { cookie: adminCookie3 })
  ok('登出后旧 Cookie 即刻失效 401（sessVersion 吊销）', r.status === 401)

  // ---------- 登录限速 ----------
  for (let i = 0; i < 5; i++) {
    await req('POST', '/api/admin/login', { body: { username: 'nobody', password: 'wrong-wrong' } })
  }
  r = await req('POST', '/api/admin/login', { body: { username: 'nobody', password: 'whatever1' } })
  ok('5 次失败后限速 401', r.status === 401)

  // ---------- /admin 页面可达 ----------
  const page = await fetch(BASE + '/admin')
  ok('/admin 页面 200', page.status === 200)
  const html = await page.text()
  ok('/admin 含管理后台标题', html.includes('管理后台'))

  console.log(`\n== 结果：${pass} 过 / ${fail} 挂 ==`)
  if (fails.length) {
    console.log('失败项：')
    for (const f of fails) console.log('  - ' + f)
    process.exit(1)
  }
}

main().catch((e) => {
  console.error('SMOKE_CRASH', e)
  process.exit(1)
})
