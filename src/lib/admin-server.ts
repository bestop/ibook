// 管理后台 · 服务端助手（/admin 页面 + /api/admin/* 路由共用）
//
// 与玩家侧（cloud-server.ts）隔离：管理员存 AdminUser 表，会话用 HMAC 签名的
// httpOnly Cookie + sessVersion 吊销位（退出/改密递增使旧会话全部失效）；玩家侧仍是 Bearer 令牌。
//
// 环境变量：
//   ADMIN_SESSION_SECRET  会话签名密钥（生产必需；未设置时用内置默认值，仅限本地开发）
//
// 安全口径（延续家庭自用产品，见 cloud-server.ts 头注）：
//   - 登录失败限速：同用户名 5 次失败锁 60s，成功清零（与玩家侧同款）；
//   - 写操作（POST/PATCH/DELETE）校验 Origin 同源（有 Origin 头时）防跨站；
//   - Cookie：httpOnly + sameSite=lax + 7 天有效，生产环境（https）加 secure；
//   - 每请求比对 AdminUser.sessVersion（一次主键查询，代价与玩家侧 Bearer 查库相当）；
//   - 密码复用 scrypt s2$<salt>$<key> 格式，与 Player 同款（cloud-server 导出）。
import { NextRequest, NextResponse } from 'next/server'
import { createHmac, timingSafeEqual } from 'crypto'
import { db } from '@/lib/db'

export const ADMIN_COOKIE = 'tx_admin_session'
const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000 // 7 天

export type AdminRole = 'admin' | 'staff'
export interface AdminSession {
  id: string
  username: string
  role: AdminRole
  mustChange: boolean
}

// ---------- 数据库未就绪识别 ----------

// 识别「该数据库还没准备好管理后台」类错误：连不上库（P1001/P1002）或 AdminUser 表/列缺失
// （P2021/P2022，线上最常见原因：代码已部署但未对该库执行 prisma db push + seed）。
// 识别出来后登录入口返回 503 + 明确提示，而不是把 500 伪装成「用户名或密码错误」。
export function dbNotReady(e: unknown): boolean {
  const code = (e as { code?: string } | null)?.code || ''
  if (code === 'P1001' || code === 'P1002' || code === 'P2021' || code === 'P2022') return true
  const msg = e instanceof Error ? e.message : String(e)
  return /does not exist in the current database|Can't reach database server/i.test(msg)
}

// ---------- 会话签发与校验 ----------

function secret(): string | null {
  if (process.env.ADMIN_SESSION_SECRET) return process.env.ADMIN_SESSION_SECRET
  // 生产未配置密钥时 fail-closed：不签发、不认任何会话（登录入口返回 503 提示配置），
  // 绝不用源码里的公开默认值签会话；本地开发才用内置值图省事
  return process.env.NODE_ENV === 'production' ? null : 'tx-adventure-admin-dev-secret'
}

export function adminSecretReady(): boolean {
  return secret() !== null
}

function b64url(input: string | Buffer): string {
  return Buffer.from(input).toString('base64url')
}

function sign(payload: string): string {
  const s = secret()
  if (!s) throw new Error('ADMIN_SESSION_SECRET not configured')
  return createHmac('sha256', s).update(payload).digest('base64url')
}

// 会话值：<payload b64url>.<sig b64url>，payload 为 JSON {id, u, r, sv, exp}
// sv = AdminUser.sessVersion（签发时快照）：退出/改密时服务端递增，旧值比对不上即失效
export function issueSessionValue(s: { id: string; username: string; role: AdminRole; sv: number }): string {
  const payload = b64url(JSON.stringify({ id: s.id, u: s.username, r: s.role, sv: s.sv, exp: Date.now() + SESSION_TTL_MS }))
  return payload + '.' + sign(payload)
}

// 校验签名与格式并解出载荷（未查库）：无效 → null（签名不符/过期/字段缺失 → null）
function parseSessionValue(value: string | undefined): { id: string; u: string; r: AdminRole; sv: number } | null {
  if (!value || !secret()) return null
  const dot = value.lastIndexOf('.')
  if (dot <= 0) return null
  const payload = value.slice(0, dot)
  const sig = value.slice(dot + 1)
  const expect = sign(payload)
  const a = Buffer.from(sig)
  const b = Buffer.from(expect)
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null
  try {
    const data = JSON.parse(Buffer.from(payload, 'base64url').toString()) as {
      id?: unknown
      u?: unknown
      r?: unknown
      sv?: unknown
      exp?: unknown
    }
    if (typeof data.id !== 'string' || typeof data.u !== 'string' || typeof data.sv !== 'number' || typeof data.exp !== 'number') return null
    if (data.r !== 'admin' && data.r !== 'staff') return null
    if (data.exp <= Date.now()) return null
    return { id: data.id, u: data.u, r: data.r, sv: data.sv }
  } catch (e) {
    return null
  }
}

// 从请求读会话（异步：比对库内 sessVersion，改密/退出后旧 Cookie 即刻失效）
// 库未就绪时视为未登录（返回 null）而非抛错：其余 /api/admin/* 因此退化为 401，
// 登录入口统一给出 503 + 初始化提示，页面不会白屏 500。
export async function adminSession(req: NextRequest): Promise<AdminSession | null> {
  const p = parseSessionValue(req.cookies.get(ADMIN_COOKIE)?.value)
  if (!p) return null
  let row: { username: string; role: string; sessVersion: number; mustChange: boolean } | null
  try {
    row = await db.adminUser.findUnique({
      where: { id: p.id },
      select: { username: true, role: true, sessVersion: true, mustChange: true },
    })
  } catch (e) {
    if (dbNotReady(e)) return null
    throw e
  }
  if (!row || row.sessVersion !== p.sv) return null
  return { id: p.id, username: row.username, role: row.role === 'admin' ? 'admin' : 'staff', mustChange: row.mustChange }
}

// 路由守卫：无有效会话 → 401；mustChange（初始/重置密码未改）默认全拒 403，
// 仅改密与会话查询入口传 allowMustChange 放行——首登改密必须服务端强制，
// 不能只靠前端弹窗（默认口令直调 API 即可绕过 UI 拿全部后台权限）
export async function requireAdmin(
  req: NextRequest,
  opts?: { allowMustChange?: boolean }
): Promise<{ session: AdminSession } | { denied: NextResponse }> {
  const s = await adminSession(req)
  if (!s) return { denied: NextResponse.json({ error: 'unauthorized' }, { status: 401 }) }
  if (s.mustChange && !opts?.allowMustChange) {
    return { denied: NextResponse.json({ error: 'must_change_password' }, { status: 403 }) }
  }
  return { session: s }
}

// 管理员权限守卫（管理员账号管理类接口用）：非 admin 角色 → 403
export async function requireRoleAdmin(
  req: NextRequest
): Promise<{ session: AdminSession } | { denied: NextResponse }> {
  const r = await requireAdmin(req)
  if ('denied' in r) return r
  if (r.session.role !== 'admin') {
    return { denied: NextResponse.json({ error: 'forbidden' }, { status: 403 }) }
  }
  return r
}

// 会话吊销：递增 sessVersion，使该账号所有已签发会话失效（退出登录/改密/重置密码时调用）
export async function bumpSessVersion(id: string): Promise<void> {
  await db.adminUser.update({ where: { id }, data: { sessVersion: { increment: 1 } } }).catch(() => {})
}

// ---------- 跨站防护 ----------

// 写操作同源校验：浏览器会带 Origin 头，非同源直接 403（无 Origin 的非浏览器请求放行，
// 与 Bearer 令牌接口一致——接口本来就可以被服务端脚本调用，关键是浏览器面防 CSRF）
export function sameOriginOk(req: NextRequest): boolean {
  const origin = req.headers.get('origin')
  if (!origin) return true
  try {
    const originHost = new URL(origin).host
    const forwarded = req.headers.get('x-forwarded-host')
    const host = forwarded ? forwarded.split(',')[0].trim() : req.headers.get('host') || ''
    return originHost === host
  } catch (e) {
    return false
  }
}

// ---------- 登录限速（与玩家侧同款：5 次失败锁 60s，成功清零） ----------

const loginFails = new Map<string, { n: number; until: number }>()
export function adminLoginLocked(username: string): boolean {
  const e = loginFails.get(username)
  return !!e && e.until > Date.now()
}
export function noteAdminLoginFail(username: string) {
  const e = loginFails.get(username) || { n: 0, until: 0 }
  e.n += 1
  if (e.n >= 5) {
    e.until = Date.now() + 60 * 1000
    e.n = 0
  }
  loginFails.set(username, e)
}
export function noteAdminLoginOk(username: string) {
  loginFails.delete(username)
}

// ---------- Cookie 组装 ----------

// 登录成功 / 退出时生成 Set-Cookie 头（退出传空值 + 立即过期）
export function adminCookieHeader(value: string, maxAgeSeconds: number): string {
  const secure = process.env.NODE_ENV === 'production' ? '; Secure' : ''
  return `${ADMIN_COOKIE}=${value}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAgeSeconds}${secure}`
}
