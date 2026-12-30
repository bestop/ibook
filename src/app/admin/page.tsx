'use client'

// 管理后台（网页版运营侧）：/admin
//   - 登录：AdminUser 用户名 + 密码（初始账号由 prisma db seed 播种：admin / 首登强制改密）
//   - 概览卡片：玩家总量 / 网页登录 / 来源分布 / 活跃令牌 / 云端存档 / 近 7 日新增
//   - 用户管理：搜索分页、资料详情（令牌+存档）、改昵称、设置/重置网页登录账号、
//     解除网页账号、踢下线（吊销令牌）、删除账号（级联）
//   - 管理员管理（仅 admin 角色）：列表、新增、重置密码、删除（保护自己与最后一个 admin）
// 会话为 HMAC 签名 httpOnly Cookie（src/lib/admin-server.ts），页面只与 /api/admin/* 相对地址通信。
import { useCallback, useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { toast } from '@/hooks/use-toast'
import {
  Ban,
  Eye,
  KeyRound,
  LogOut,
  Plus,
  RefreshCw,
  Search,
  ShieldCheck,
  Trash2,
  UserPlus,
  Users,
} from 'lucide-react'

// ---------- 类型与工具 ----------

type Role = 'admin' | 'staff'
interface Session {
  username: string
  role: Role
}
interface Overview {
  players: number
  bySource: Record<string, number>
  webLogins: number
  activeTokens: number
  saves: number
  admins: number
  recent7d: number
  recentPlayers: { uid: string; nickname: string; source: string; createdAt: string }[]
}
interface UserRow {
  uid: string
  nickname: string
  username: string
  hasWebLogin: boolean
  source: string
  createdAt: string
  activeTokens: number
  saveRev: number | null
  saveSavedAt: string | null
}
interface UserDetail {
  profile: {
    uid: string
    nickname: string
    username: string
    hasWebLogin: boolean
    avatarEmoji: string
    source: string
    createdAt: string
  }
  tokens: { token: string; platform: string; revoked: boolean; createdAt: string; lastSeenAt: string }[]
  save: { rev: number; savedAt: string; bytes: number } | null
}
interface AdminRow {
  id: string
  username: string
  nickname: string | null
  role: string
  mustChange: boolean
  createdAt: string
  lastLoginAt: string | null
}

class ApiErr extends Error {
  status: number
  constructor(msg: string, status: number) {
    super(msg)
    this.status = status
  }
}

// 统一请求：JSON 体 + 401 抛 ApiErr（上层统一退回登录态）
async function api<T>(path: string, init?: RequestInit): Promise<T> {
  const headers = init?.body ? { 'content-type': 'application/json', ...(init.headers || {}) } : init?.headers
  const res = await fetch(path, { ...init, headers })
  const data = (await res.json().catch(() => ({}))) as Record<string, unknown>
  if (res.status === 401) throw new ApiErr('unauthorized', 401)
  if (!res.ok) throw new ApiErr(typeof data.error === 'string' ? data.error : 'error', res.status)
  return data as T
}

const fmtTime = (s?: string | null) =>
  s ? new Date(s).toLocaleString('zh-CN', { year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' }) : '—'
const fmtKB = (b: number) => (b < 1024 ? `${b} B` : `${(b / 1024).toFixed(1)} KB`)
const shortUid = (uid: string) => (uid.length > 20 ? uid.slice(0, 17) + '…' : uid)

function SourceBadge({ source }: { source: string }) {
  const map: Record<string, { label: string; cls: string }> = {
    wechat: { label: '微信', cls: 'bg-sage-100 text-sage-700' },
    web: { label: '网页', cls: 'bg-mist-100 text-mist-700' },
    local: { label: '本机', cls: 'bg-apricot-100 text-apricot-700' },
  }
  const it = map[source] || { label: source || '未知', cls: 'bg-gray-100 text-gray-600' }
  return <span className={`inline-block rounded-full px-2 py-0.5 text-xs font-bold ${it.cls}`}>{it.label}</span>
}

function StatCard({ label, value, hint, icon }: { label: string; value: React.ReactNode; hint?: string; icon: string }) {
  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm">
      <p className="flex items-center gap-1.5 text-xs font-bold text-gray-500">
        <span aria-hidden>{icon}</span> {label}
      </p>
      <p className="mt-1.5 text-2xl font-black tracking-tight text-gray-900">{value}</p>
      {hint && <p className="mt-0.5 text-xs text-gray-400">{hint}</p>}
    </div>
  )
}

// 通用确认弹窗（踢下线/删除/解除绑定等危险操作）
function ConfirmDialog({
  open,
  title,
  desc,
  confirmText = '确认',
  danger,
  busy,
  onConfirm,
  onClose,
}: {
  open: boolean
  title: string
  desc: string
  confirmText?: string
  danger?: boolean
  busy?: boolean
  onConfirm: () => void
  onClose: () => void
}) {
  return (
    <Dialog open={open} onOpenChange={(v) => !v && !busy && onClose()}>
      <DialogContent className="rounded-3xl sm:max-w-sm">
        <DialogHeader>
          <DialogTitle className="text-left">{title}</DialogTitle>
          <DialogDescription className="whitespace-pre-line text-left">{desc}</DialogDescription>
        </DialogHeader>
        <DialogFooter className="gap-2">
          <Button variant="outline" onClick={onClose} disabled={busy}>
            取消
          </Button>
          <Button
            variant={danger ? 'destructive' : 'default'}
            onClick={onConfirm}
            disabled={busy}
            className="bg-[#4262ea] hover:bg-[#3350cf]"
          >
            {busy ? '处理中…' : confirmText}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

// ---------- 登录视图 ----------

function LoginView({ onOk }: { onOk: (s: Session, mustChange: boolean) => void }) {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (busy) return
    setBusy(true)
    setErr('')
    try {
      const r = await api<{ username: string; role: Role; mustChange: boolean }>('/api/admin/login', {
        method: 'POST',
        body: JSON.stringify({ username, password }),
      })
      onOk({ username: r.username, role: r.role }, !!r.mustChange)
    } catch (e2) {
      // 401 才是「凭据不对」；503=服务端库未初始化（表缺失/连不上）、其余=服务异常、
      // fetch 网络层失败（非 ApiErr）=服务不在线——都不能误报成「用户名或密码错误」
      if (e2 instanceof ApiErr) {
        if (e2.status === 400) setErr('请输入合法的用户名与密码（6-32 位）')
        else if (e2.status === 401) setErr('用户名或密码错误')
        else if (e2.status === 503)
          setErr('服务端管理后台尚未初始化：请对生产数据库执行 prisma db push 建表，再运行 prisma/seed.mjs 播种初始管理员（admin），完成后重试')
        else setErr('服务异常，请稍后重试')
      } else {
        setErr('无法连接服务端，请确认部署已上线后重试')
      }
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <form onSubmit={submit} className="w-full max-w-sm rounded-3xl border border-gray-200 bg-white p-7 shadow-md">
        <div className="mb-6 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#e8f0fe] text-3xl" aria-hidden>
            🛡️
          </div>
          <h1 className="mt-3 text-xl font-black text-gray-900">童学冒险岛 · 管理后台</h1>
          <p className="mt-1 text-sm font-bold text-gray-400">仅限管理员登录</p>
        </div>
        <div className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="admin-username">用户名</Label>
            <Input
              id="admin-username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="admin"
              autoComplete="username"
              className="h-11 rounded-xl"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="admin-password">密码</Label>
            <Input
              id="admin-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••"
              autoComplete="current-password"
              className="h-11 rounded-xl"
            />
          </div>
          {err && <p className="text-sm font-bold text-coral-600">{err}</p>}
          <Button type="submit" disabled={busy || !username || !password} className="h-11 w-full rounded-xl bg-[#6B8DAB] text-base font-black text-white shadow-[0_4px_0_0_#3A5266] hover:bg-[#89ACC7]">
            {busy ? '登录中…' : '登 录'}
          </Button>
        </div>
        <p className="mt-5 text-center text-xs leading-relaxed text-gray-400">
          初始账号由部署时播种（用户名 admin），首登后需修改密码。
        </p>
      </form>
    </div>
  )
}

// ---------- 修改自己的密码（首登强制 / 主动改密共用） ----------

function ChangePasswordDialog({
  open,
  forced,
  username,
  onDone,
  onLogout,
  onClose,
}: {
  open: boolean
  forced: boolean
  username: string
  onDone: () => void
  onLogout: () => void
  onClose: () => void
}) {
  const [oldPassword, setOldPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirm2, setConfirm2] = useState('')
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')

  const reset = () => {
    setOldPassword('')
    setNewPassword('')
    setConfirm2('')
    setErr('')
  }

  const submit = async () => {
    if (busy) return
    if (newPassword.length < 6 || newPassword.length > 32) {
      setErr('新密码需为 6-32 位')
      return
    }
    if (newPassword !== confirm2) {
      setErr('两次输入的新密码不一致')
      return
    }
    setBusy(true)
    setErr('')
    try {
      await api('/api/admin/change-password', {
        method: 'POST',
        body: JSON.stringify({ oldPassword, newPassword }),
      })
      reset()
      toast({ title: '密码已更新' })
      onDone()
    } catch (e) {
      setErr(e instanceof ApiErr && e.status === 400 ? '旧密码不正确' : '修改失败，请重试')
    } finally {
      setBusy(false)
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(v) => {
        if (!v && !forced && !busy) {
          reset()
          onClose()
        }
      }}
    >
      <DialogContent className="rounded-3xl sm:max-w-sm">
        <DialogHeader>
          <DialogTitle className="text-left">修改登录密码</DialogTitle>
          <DialogDescription className="text-left">
            {forced ? `账号 ${username} 仍在使用初始密码，首次登录请先设置新密码。` : `为账号 ${username} 设置新密码。`}
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-3">
          <div className="space-y-1.5">
            <Label htmlFor="cp-old">旧密码</Label>
            <Input id="cp-old" type="password" value={oldPassword} onChange={(e) => setOldPassword(e.target.value)} className="rounded-xl" autoComplete="current-password" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="cp-new">新密码（6-32 位）</Label>
            <Input id="cp-new" type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} className="rounded-xl" autoComplete="new-password" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="cp-new2">确认新密码</Label>
            <Input id="cp-new2" type="password" value={confirm2} onChange={(e) => setConfirm2(e.target.value)} className="rounded-xl" autoComplete="new-password" />
          </div>
          {err && <p className="text-sm font-bold text-coral-600">{err}</p>}
        </div>
        <DialogFooter className="gap-2">
          {forced && (
            <Button
              variant="outline"
              onClick={onLogout}
              className="mr-auto"
            >
              <LogOut className="h-4 w-4" /> 退出登录
            </Button>
          )}
          {!forced && <Button variant="outline" onClick={() => { reset(); onClose() }} disabled={busy}>取消</Button>}
          <Button onClick={submit} disabled={busy || !oldPassword || !newPassword} className="bg-[#6B8DAB] font-black text-white shadow-[0_4px_0_0_#3A5266] hover:bg-[#89ACC7]">
            {busy ? '提交中…' : '确认修改'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

// ---------- 用户管理 ----------

function UsersTab({ onChanged, onUnauthorized }: { onChanged: () => void; onUnauthorized: () => void }) {
  const [q, setQ] = useState('')
  const [query, setQuery] = useState('') // 已提交的搜索词
  const [page, setPage] = useState(1)
  const [pageSize] = useState(20)
  const [total, setTotal] = useState(0)
  const [items, setItems] = useState<UserRow[]>([])
  const [loading, setLoading] = useState(false)

  const [detail, setDetail] = useState<UserDetail | null>(null)
  const [detailOpen, setDetailOpen] = useState(false)
  const [nicknameDraft, setNicknameDraft] = useState('')
  const [busyDetail, setBusyDetail] = useState(false)

  const [credUser, setCredUser] = useState<UserRow | null>(null)
  const [credUsername, setCredUsername] = useState('')
  const [credPassword, setCredPassword] = useState('')
  const [credBusy, setCredBusy] = useState(false)

  const [confirm, setConfirm] = useState<{ kind: 'revoke' | 'delete' | 'clear'; row: UserRow } | null>(null)
  const [confirmBusy, setConfirmBusy] = useState(false)

  const fail = useCallback(
    (e: unknown) => {
      if (e instanceof ApiErr && e.status === 401) onUnauthorized()
      else toast({ title: '操作失败', description: e instanceof ApiErr ? e.message : String(e), variant: 'destructive' })
    },
    [onUnauthorized]
  )

  const load = useCallback(
    async (p: number, query2: string) => {
      setLoading(true)
      try {
        const r = await api<{ total: number; items: UserRow[] }>(
          `/api/admin/users?q=${encodeURIComponent(query2)}&page=${p}&pageSize=${pageSize}`
        )
        setItems(r.items)
        setTotal(r.total)
      } catch (e) {
        fail(e)
      } finally {
        setLoading(false)
      }
    },
    [pageSize, fail]
  )

  useEffect(() => {
    load(page, query)
  }, [load, page, query])

  const search = () => {
    setPage(1)
    setQuery(q.trim())
  }

  const openDetail = async (uid: string) => {
    try {
      const d = await api<UserDetail>(`/api/admin/users/${encodeURIComponent(uid)}`)
      setDetail(d)
      setNicknameDraft(d.profile.nickname)
      setDetailOpen(true)
    } catch (e) {
      fail(e)
    }
  }

  const saveNickname = async () => {
    if (!detail || busyDetail) return
    const nickname = nicknameDraft.trim()
    if (!nickname) {
      toast({ title: '昵称不能为空', variant: 'destructive' })
      return
    }
    setBusyDetail(true)
    try {
      await api(`/api/admin/users/${encodeURIComponent(detail.profile.uid)}`, {
        method: 'PATCH',
        body: JSON.stringify({ nickname }),
      })
      toast({ title: '昵称已更新' })
      setDetail(null)
      setDetailOpen(false)
      load(page, query)
      onChanged()
    } catch (e) {
      fail(e)
    } finally {
      setBusyDetail(false)
    }
  }

  const openCred = (row: UserRow) => {
    setCredUser(row)
    setCredUsername(row.username || '')
    setCredPassword('')
  }

  const submitCred = async () => {
    if (!credUser || credBusy) return
    setCredBusy(true)
    try {
      await api(`/api/admin/users/${encodeURIComponent(credUser.uid)}/actions`, {
        method: 'POST',
        body: JSON.stringify({ action: 'set-credentials', username: credUsername, password: credPassword }),
      })
      toast({ title: '网页登录账号已更新' })
      setCredUser(null)
      load(page, query)
    } catch (e) {
      if (e instanceof ApiErr && e.status === 409) toast({ title: '用户名已被占用', variant: 'destructive' })
      else if (e instanceof ApiErr && e.status === 400) toast({ title: '用户名需 2-24 位、密码 6-32 位', variant: 'destructive' })
      else fail(e)
    } finally {
      setCredBusy(false)
    }
  }

  const runConfirm = async () => {
    if (!confirm || confirmBusy) return
    setConfirmBusy(true)
    const { kind, row } = confirm
    try {
      if (kind === 'revoke') {
        const r = await api<{ revoked: number }>(`/api/admin/users/${encodeURIComponent(row.uid)}/actions`, {
          method: 'POST',
          body: JSON.stringify({ action: 'revoke-tokens' }),
        })
        toast({ title: `已吊销 ${r.revoked} 个令牌` })
      } else if (kind === 'clear') {
        await api(`/api/admin/users/${encodeURIComponent(row.uid)}/actions`, {
          method: 'POST',
          body: JSON.stringify({ action: 'clear-credentials' }),
        })
        toast({ title: '网页登录账号已解除' })
      } else if (kind === 'delete') {
        await api(`/api/admin/users/${encodeURIComponent(row.uid)}`, { method: 'DELETE' })
        toast({ title: '账号已删除（令牌/绑定码/存档一并清除）' })
      }
      setConfirm(null)
      load(page, query)
      onChanged()
    } catch (e) {
      fail(e)
    } finally {
      setConfirmBusy(false)
    }
  }

  const totalPages = Math.max(1, Math.ceil(total / pageSize))
  const confirmTexts = {
    revoke: { title: '踢下线确认', desc: '将吊销该账号全部活跃令牌，所有端（小程序/网页）都会退出登录，需重新登录才能继续云同步。学习进度不受影响。', text: '全部吊销' },
    clear: { title: '解除网页登录账号', desc: '解除后该账号将无法再用「用户名+密码」登录网页端，小程序使用不受影响。', text: '解除绑定' },
    delete: { title: '删除账号确认', desc: '将永久删除该玩家账号及其令牌、绑定码、云端存档，不可恢复。确定继续？', text: '永久删除' },
  } as const

  return (
    <div className="space-y-4">
      {/* 搜索栏 */}
      <div className="flex gap-2">
        <Input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && search()}
          placeholder="搜索 uid / 昵称 / 登录用户名"
          className="h-10 rounded-xl"
        />
        <Button onClick={search} variant="outline" className="h-10 shrink-0 rounded-xl px-4">
          <Search className="h-4 w-4" /> 搜索
        </Button>
        <Button onClick={() => { setQ(''); setPage(1); setQuery('') }} variant="outline" className="h-10 shrink-0 rounded-xl px-3" title="清空搜索">
          <RefreshCw className="h-4 w-4" />
        </Button>
      </div>

      {/* 用户表 */}
      <div className="rounded-2xl border border-gray-200 bg-white shadow-sm">
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead className="min-w-[150px]">用户</TableHead>
              <TableHead>昵称</TableHead>
              <TableHead>登录账号</TableHead>
              <TableHead>来源</TableHead>
              <TableHead>注册时间</TableHead>
              <TableHead className="text-center">活跃令牌</TableHead>
              <TableHead>云端存档</TableHead>
              <TableHead className="min-w-[210px] text-right">操作</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading && (
              <TableRow>
                <TableCell colSpan={8} className="py-10 text-center text-sm font-bold text-gray-400">
                  加载中…
                </TableCell>
              </TableRow>
            )}
            {!loading && items.length === 0 && (
              <TableRow>
                <TableCell colSpan={8} className="py-10 text-center text-sm font-bold text-gray-400">
                  {query ? '没有匹配的用户' : '还没有用户'}
                </TableCell>
              </TableRow>
            )}
            {!loading &&
              items.map((u) => (
                <TableRow key={u.uid}>
                  <TableCell className="font-mono text-xs text-gray-600" title={u.uid}>
                    {shortUid(u.uid)}
                  </TableCell>
                  <TableCell className="font-bold">{u.nickname || '—'}</TableCell>
                  <TableCell>
                    {u.username ? (
                      <span className="font-bold text-gray-700">{u.username}</span>
                    ) : (
                      <span className="text-xs text-gray-400">未设置</span>
                    )}
                  </TableCell>
                  <TableCell>
                    <SourceBadge source={u.source} />
                  </TableCell>
                  <TableCell className="whitespace-nowrap text-xs text-gray-500">{fmtTime(u.createdAt)}</TableCell>
                  <TableCell className="text-center font-bold">{u.activeTokens}</TableCell>
                  <TableCell className="whitespace-nowrap text-xs text-gray-500">
                    {u.saveRev === null ? '—' : `rev${u.saveRev} · ${fmtTime(u.saveSavedAt)}`}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="inline-flex items-center gap-1">
                      <Button variant="ghost" size="sm" className="h-8 px-2 text-xs" onClick={() => openDetail(u.uid)} title="详情">
                        <Eye className="mr-0.5 h-3.5 w-3.5" /> 详情
                      </Button>
                      <Button variant="ghost" size="sm" className="h-8 px-2 text-xs" onClick={() => openCred(u)} title="设置/重置网页登录账号">
                        <KeyRound className="mr-0.5 h-3.5 w-3.5" /> {u.hasWebLogin ? '改密' : '设账'}
                      </Button>
                      <Button variant="ghost" size="sm" className="h-8 px-2 text-xs text-apricot-600" onClick={() => setConfirm({ kind: 'revoke', row: u })} title="踢下线">
                        <Ban className="h-3.5 w-3.5" />
                      </Button>
                      <Button variant="ghost" size="sm" className="h-8 px-2 text-xs text-coral-600" onClick={() => setConfirm({ kind: 'delete', row: u })} title="删除">
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
          </TableBody>
        </Table>
      </div>

      {/* 分页 */}
      <div className="flex items-center justify-between text-sm font-bold text-gray-500">
        <span>
          共 {total} 人 · 第 {page}/{totalPages} 页
        </span>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage((p) => Math.max(1, p - 1))} className="rounded-xl">
            上一页
          </Button>
          <Button variant="outline" size="sm" disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)} className="rounded-xl">
            下一页
          </Button>
        </div>
      </div>

      {/* 详情弹窗 */}
      <Dialog open={detailOpen} onOpenChange={(v) => !v && setDetailOpen(false)}>
        <DialogContent className="max-h-[85vh] overflow-y-auto rounded-3xl sm:max-w-lg">
          {detail && (
            <>
              <DialogHeader>
                <DialogTitle className="text-left">用户详情</DialogTitle>
                <DialogDescription className="font-mono text-left text-xs">{detail.profile.uid}</DialogDescription>
              </DialogHeader>
              <div className="space-y-4 text-sm">
                <div className="grid grid-cols-2 gap-3 rounded-2xl bg-gray-50 p-3">
                  <div className="flex items-center gap-2">
                    <span className="text-lg">{detail.profile.avatarEmoji || '🧒'}</span>
                    <div>
                      <p className="text-xs text-gray-400">头像/昵称</p>
                      <p className="font-bold">{detail.profile.nickname || '—'}</p>
                    </div>
                  </div>
                  <div>
                    <p className="text-xs text-gray-400">来源</p>
                    <SourceBadge source={detail.profile.source} />
                  </div>
                  <div>
                    <p className="text-xs text-gray-400">注册时间</p>
                    <p className="font-bold">{fmtTime(detail.profile.createdAt)}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-400">网页登录</p>
                    <p className="font-bold">{detail.profile.username ? detail.profile.username : '未设置'}</p>
                  </div>
                </div>

                {/* 改昵称 */}
                <div className="flex items-end gap-2">
                  <div className="flex-1 space-y-1.5">
                    <Label htmlFor="nick-edit">修改昵称（≤12 字，跨端同步）</Label>
                    <Input id="nick-edit" value={nicknameDraft} onChange={(e) => setNicknameDraft(e.target.value)} className="rounded-xl" />
                  </div>
                  <Button onClick={saveNickname} disabled={busyDetail} className="rounded-xl bg-[#6B8DAB] font-black text-white shadow-[0_4px_0_0_#3A5266] hover:bg-[#89ACC7]">
                    保存
                  </Button>
                </div>

                {/* 云端存档 */}
                <div className="rounded-2xl bg-mist-50 p-3">
                  <p className="text-xs font-bold text-mist-600">☁️ 云端存档</p>
                  <p className="mt-1 font-bold">
                    {detail.save ? `rev ${detail.save.rev} · ${fmtTime(detail.save.savedAt)} · ${fmtKB(detail.save.bytes)}` : '尚无云端存档'}
                  </p>
                </div>

                {/* 令牌列表 */}
                <div>
                  <p className="mb-1.5 text-xs font-bold text-gray-500">🔑 登录令牌（{detail.tokens.length}）</p>
                  <div className="max-h-44 space-y-1.5 overflow-y-auto rounded-2xl bg-gray-50 p-2">
                    {detail.tokens.length === 0 && <p className="p-2 text-xs text-gray-400">无令牌</p>}
                    {detail.tokens.map((t) => (
                      <div key={t.token} className="flex items-center justify-between gap-2 rounded-xl bg-white px-3 py-1.5 text-xs">
                        <span className="font-mono text-gray-500">{t.token}</span>
                        <span className="shrink-0 font-bold">
                          {t.platform === 'web' ? '网页' : '小程序'} · {t.revoked ? <span className="text-gray-400">已吊销</span> : <span className="text-sage-600">活跃</span>} · 最后活跃 {fmtTime(t.lastSeenAt)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* 设置/重置网页登录账号 */}
      <Dialog open={!!credUser} onOpenChange={(v) => !v && !credBusy && setCredUser(null)}>
        <DialogContent className="rounded-3xl sm:max-w-sm">
          <DialogHeader>
            <DialogTitle className="text-left">{credUser?.hasWebLogin ? '重置网页登录密码' : '设置网页登录账号'}</DialogTitle>
            <DialogDescription className="text-left">
              为 {credUser?.nickname || credUser?.uid.slice(0, 12)} 设置「用户名 + 密码」，可在网页端登录同一账号。
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <div className="space-y-1.5">
              <Label htmlFor="cred-username">登录用户名（2-24 位）</Label>
              <Input id="cred-username" value={credUsername} onChange={(e) => setCredUsername(e.target.value)} className="rounded-xl" placeholder="如 xiaoming2026" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="cred-password">登录密码（6-32 位）</Label>
              <Input id="cred-password" value={credPassword} onChange={(e) => setCredPassword(e.target.value)} className="rounded-xl" placeholder="新密码" />
            </div>
            {credUser?.hasWebLogin && (
              <button
                type="button"
                className="text-xs font-bold text-coral-500 underline-offset-2 hover:underline"
                onClick={() => credUser && setConfirm({ kind: 'clear', row: credUser })}
              >
                解除网页登录账号（而非重置）
              </button>
            )}
          </div>
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setCredUser(null)} disabled={credBusy}>
              取消
            </Button>
            <Button onClick={submitCred} disabled={credBusy || !credUsername || !credPassword} className="bg-[#6B8DAB] font-black text-white shadow-[0_4px_0_0_#3A5266] hover:bg-[#89ACC7]">
              {credBusy ? '提交中…' : '保存'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 危险操作确认 */}
      {confirm && (
        <ConfirmDialog
          open
          title={confirmTexts[confirm.kind].title}
          desc={`${confirmTexts[confirm.kind].desc}\n（${confirm.row.nickname || shortUid(confirm.row.uid)}）`}
          confirmText={confirmTexts[confirm.kind].text}
          danger
          busy={confirmBusy}
          onConfirm={runConfirm}
          onClose={() => setConfirm(null)}
        />
      )}
    </div>
  )
}

// ---------- 管理员管理（仅 admin 角色） ----------

function AdminsTab({ meId, onUnauthorized }: { meId: string; onUnauthorized: () => void }) {
  const [items, setItems] = useState<AdminRow[]>([])
  const [loading, setLoading] = useState(false)
  const [addOpen, setAddOpen] = useState(false)
  const [addUsername, setAddUsername] = useState('')
  const [addPassword, setAddPassword] = useState('')
  const [addRole, setAddRole] = useState<'staff' | 'admin'>('staff')
  const [addBusy, setAddBusy] = useState(false)
  const [resetRow, setResetRow] = useState<AdminRow | null>(null)
  const [resetPassword, setResetPassword] = useState('')
  const [resetBusy, setResetBusy] = useState(false)
  const [delRow, setDelRow] = useState<AdminRow | null>(null)
  const [delBusy, setDelBusy] = useState(false)

  const fail = useCallback(
    (e: unknown) => {
      if (e instanceof ApiErr && e.status === 401) onUnauthorized()
      else toast({ title: '操作失败', description: e instanceof ApiErr ? e.message : String(e), variant: 'destructive' })
    },
    [onUnauthorized]
  )

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const r = await api<{ items: AdminRow[] }>('/api/admin/admins')
      setItems(r.items)
    } catch (e) {
      fail(e)
    } finally {
      setLoading(false)
    }
  }, [fail])

  useEffect(() => {
    load()
  }, [load])

  const submitAdd = async () => {
    if (addBusy) return
    setAddBusy(true)
    try {
      await api('/api/admin/admins', {
        method: 'POST',
        body: JSON.stringify({ username: addUsername, password: addPassword, role: addRole }),
      })
      toast({ title: '管理员已创建', description: `${addUsername}（${addRole === 'admin' ? '管理员' : '运营'}）首登需改密` })
      setAddOpen(false)
      setAddUsername('')
      setAddPassword('')
      setAddRole('staff')
      load()
    } catch (e) {
      if (e instanceof ApiErr && e.status === 409) toast({ title: '用户名已被占用', variant: 'destructive' })
      else if (e instanceof ApiErr && e.status === 400) toast({ title: '用户名需 2-24 位、密码 6-32 位', variant: 'destructive' })
      else fail(e)
    } finally {
      setAddBusy(false)
    }
  }

  const submitReset = async () => {
    if (!resetRow || resetBusy) return
    setResetBusy(true)
    try {
      await api(`/api/admin/admins/${resetRow.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ password: resetPassword }),
      })
      toast({ title: '密码已重置', description: `${resetRow.username} 下次登录需改密` })
      setResetRow(null)
      setResetPassword('')
      load()
    } catch (e) {
      fail(e)
    } finally {
      setResetBusy(false)
    }
  }

  const submitDelete = async () => {
    if (!delRow || delBusy) return
    setDelBusy(true)
    try {
      await api(`/api/admin/admins/${delRow.id}`, { method: 'DELETE' })
      toast({ title: '管理员已删除' })
      setDelRow(null)
      load()
    } catch (e) {
      if (e instanceof ApiErr && e.status === 400) toast({ title: '无法删除', description: '最后一个管理员不可删除', variant: 'destructive' as never })
      else fail(e)
    } finally {
      setDelBusy(false)
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm font-bold text-gray-500">
          管理员可管理用户与管理员；运营（staff）仅可管理用户。
        </p>
        <Button onClick={() => setAddOpen(true)} className="h-10 shrink-0 rounded-xl bg-[#6B8DAB] font-black text-white shadow-[0_4px_0_0_#3A5266] hover:bg-[#89ACC7]">
          <UserPlus className="mr-1 h-4 w-4" /> 新增
        </Button>
      </div>

      <div className="rounded-2xl border border-gray-200 bg-white shadow-sm">
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead>用户名</TableHead>
              <TableHead>角色</TableHead>
              <TableHead>状态</TableHead>
              <TableHead>创建时间</TableHead>
              <TableHead>最近登录</TableHead>
              <TableHead className="text-right">操作</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading && (
              <TableRow>
                <TableCell colSpan={6} className="py-10 text-center text-sm font-bold text-gray-400">
                  加载中…
                </TableCell>
              </TableRow>
            )}
            {!loading && items.map((a) => (
              <TableRow key={a.id}>
                <TableCell className="font-bold">
                  {a.username}
                  {a.id === meId && <Badge variant="secondary" className="ml-2">我</Badge>}
                </TableCell>
                <TableCell>
                  <Badge variant={a.role === 'admin' ? 'default' : 'outline'} className={a.role === 'admin' ? 'bg-[#6B8DAB] font-bold text-white' : 'font-bold text-gray-500'}>
                    {a.role === 'admin' ? '管理员' : '运营'}
                  </Badge>
                </TableCell>
                <TableCell className="text-xs text-gray-500">{a.mustChange ? '待首登改密' : '正常'}</TableCell>
                <TableCell className="whitespace-nowrap text-xs text-gray-500">{fmtTime(a.createdAt)}</TableCell>
                <TableCell className="whitespace-nowrap text-xs text-gray-500">{fmtTime(a.lastLoginAt)}</TableCell>
                <TableCell className="text-right">
                  <div className="inline-flex items-center gap-1">
                    <Button variant="ghost" size="sm" className="h-8 px-2 text-xs" onClick={() => { setResetRow(a); setResetPassword('') }}>
                      <KeyRound className="mr-0.5 h-3.5 w-3.5" /> 重置密码
                    </Button>
                    <Button variant="ghost" size="sm" className="h-8 px-2 text-xs text-coral-600 disabled:opacity-40" disabled={a.id === meId} onClick={() => setDelRow(a)} title={a.id === meId ? '不能删除自己' : '删除'}>
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {/* 新增管理员 */}
      <Dialog open={addOpen} onOpenChange={(v) => !v && !addBusy && setAddOpen(false)}>
        <DialogContent className="rounded-3xl sm:max-w-sm">
          <DialogHeader>
            <DialogTitle className="text-left">新增后台账号</DialogTitle>
            <DialogDescription className="text-left">创建后用「用户名 + 密码」登录 /admin，首登会强制修改密码。</DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <div className="space-y-1.5">
              <Label htmlFor="add-username">用户名（2-24 位）</Label>
              <Input id="add-username" value={addUsername} onChange={(e) => setAddUsername(e.target.value)} className="rounded-xl" placeholder="如 parent_admin" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="add-password">初始密码（6-32 位）</Label>
              <Input id="add-password" value={addPassword} onChange={(e) => setAddPassword(e.target.value)} className="rounded-xl" placeholder="告知对方后其首登应改密" />
            </div>
            <div className="space-y-1.5">
              <Label>角色</Label>
              <div className="flex gap-2">
                {(['staff', 'admin'] as const).map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setAddRole(r)}
                    className={`flex-1 rounded-xl border-2 px-3 py-2 text-sm font-black transition-colors ${
                      addRole === r ? 'border-[#6B8DAB] bg-[#e8f8dc] text-[#4aa302]' : 'border-gray-200 bg-white text-gray-400'
                    }`}
                  >
                    {r === 'admin' ? '管理员（可管管理员）' : '运营（仅管用户）'}
                  </button>
                ))}
              </div>
            </div>
          </div>
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setAddOpen(false)} disabled={addBusy}>
              取消
            </Button>
            <Button onClick={submitAdd} disabled={addBusy || !addUsername || !addPassword} className="bg-[#6B8DAB] font-black text-white shadow-[0_4px_0_0_#3A5266] hover:bg-[#89ACC7]">
              {addBusy ? '创建中…' : '创建'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 重置管理员密码 */}
      <Dialog open={!!resetRow} onOpenChange={(v) => !v && !resetBusy && setResetRow(null)}>
        <DialogContent className="rounded-3xl sm:max-w-sm">
          <DialogHeader>
            <DialogTitle className="text-left">重置密码</DialogTitle>
            <DialogDescription className="text-left">
              为 {resetRow?.username} 设置新密码，重置后其下次登录需再次修改。
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-1.5">
            <Label htmlFor="reset-password">新密码（6-32 位）</Label>
            <Input id="reset-password" value={resetPassword} onChange={(e) => setResetPassword(e.target.value)} className="rounded-xl" />
          </div>
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setResetRow(null)} disabled={resetBusy}>
              取消
            </Button>
            <Button onClick={submitReset} disabled={resetBusy || !resetPassword} className="bg-[#6B8DAB] font-black text-white shadow-[0_4px_0_0_#3A5266] hover:bg-[#89ACC7]">
              {resetBusy ? '提交中…' : '确认重置'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 删除管理员确认 */}
      <ConfirmDialog
        open={!!delRow}
        title="删除管理员确认"
        desc={`将永久删除后台账号 ${delRow?.username ?? ''}，不可恢复。确定继续？`}
        confirmText="永久删除"
        danger
        busy={delBusy}
        onConfirm={submitDelete}
        onClose={() => setDelRow(null)}
      />
    </div>
  )
}

// ---------- 页面主体 ----------

export default function AdminPage() {
  const [phase, setPhase] = useState<'loading' | 'anon' | 'ready'>('loading')
  const [session, setSession] = useState<Session | null>(null)
  const [mustChange, setMustChange] = useState(false)
  const [pwOpen, setPwOpen] = useState(false)
  const [tab, setTab] = useState<'users' | 'admins'>('users')
  const [overview, setOverview] = useState<Overview | null>(null)
  const [meId, setMeId] = useState('')

  const logout = useCallback(async () => {
    try {
      await api('/api/admin/logout', { method: 'POST', body: JSON.stringify({}) })
    } catch (e) {
      /* 忽略：无论如何都回登录页 */
    }
    setSession(null)
    setMustChange(false)
    setPwOpen(false)
    setPhase('anon')
  }, [])

  const loadMe = useCallback(async () => {
    try {
      const s = await api<Session & { id: string; mustChange?: boolean }>('/api/admin/me')
      setSession({ username: s.username, role: s.role })
      setMeId(s.id)
      // 刷新恢复会话时同样强制改密（与登录入口一致，服务端亦已拦截其余接口）
      if (s.mustChange) {
        setMustChange(true)
        setPwOpen(true)
      }
      setPhase('ready')
    } catch (e) {
      if (e instanceof ApiErr && e.status === 401) {
        setSession(null)
        setPhase('anon')
      }
    }
  }, [])

  useEffect(() => {
    loadMe()
  }, [loadMe])

  const loadOverview = useCallback(async () => {
    try {
      const o = await api<Overview>('/api/admin/overview')
      setOverview(o)
    } catch (e) {
      if (e instanceof ApiErr && e.status === 401) {
        setSession(null)
        setPhase('anon')
      }
    }
  }, [])

  useEffect(() => {
    if (phase === 'ready') loadOverview()
  }, [phase, loadOverview])

  // meId：管理员表「我」徽标与禁删自己（loadMe 已从会话带回）

  if (phase === 'loading') {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-sm font-bold text-gray-400">加载中…</p>
      </div>
    )
  }

  if (phase === 'anon' || !session) {
    return (
      <LoginView
        onOk={(s, mc) => {
          setSession(s)
          setMustChange(mc)
          setPhase('ready')
          if (mc) setPwOpen(true)
          toast({ title: `欢迎，${s.username}` })
        }}
      />
    )
  }

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-6">
      {/* 顶栏 */}
      <header className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#e8f0fe] text-2xl" aria-hidden>
            🛡️
          </div>
          <div>
            <h1 className="text-lg font-black leading-tight text-gray-900">童学冒险岛 · 管理后台</h1>
            <p className="text-xs font-bold text-gray-400">
              {session.username} · {session.role === 'admin' ? '管理员' : '运营'}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" className="rounded-xl" onClick={() => setPwOpen(true)}>
            <KeyRound className="mr-1 h-4 w-4" /> 修改密码
          </Button>
          <Button variant="outline" className="rounded-xl text-gray-600" onClick={logout}>
            <LogOut className="mr-1 h-4 w-4" /> 退出
          </Button>
        </div>
      </header>

      {/* 标签页 */}
      <div className="mb-4 flex gap-2">
        <button
          type="button"
          onClick={() => setTab('users')}
          className={`flex items-center gap-1.5 rounded-2xl px-4 py-2.5 text-sm font-black transition-colors ${
            tab === 'users' ? 'bg-white text-gray-900 shadow-sm ring-1 ring-gray-200' : 'text-gray-400 hover:text-gray-600'
          }`}
        >
          <Users className="h-4 w-4" /> 用户
        </button>
        {session.role === 'admin' && (
          <button
            type="button"
            onClick={() => setTab('admins')}
            className={`flex items-center gap-1.5 rounded-2xl px-4 py-2.5 text-sm font-black transition-colors ${
              tab === 'admins' ? 'bg-white text-gray-900 shadow-sm ring-1 ring-gray-200' : 'text-gray-400 hover:text-gray-600'
            }`}
          >
            <ShieldCheck className="h-4 w-4" /> 管理员
          </button>
        )}
      </div>

      {/* 概览卡片 */}
      <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        <StatCard label="总用户" value={overview ? overview.players : '…'} icon="👥" />
        <StatCard label="网页登录" value={overview ? overview.webLogins : '…'} hint="已设用户名密码" icon="🌐" />
        <StatCard label="活跃令牌" value={overview ? overview.activeTokens : '…'} hint="登录中的设备" icon="🔑" />
        <StatCard label="云端存档" value={overview ? overview.saves : '…'} icon="☁️" />
        <StatCard label="近 7 日新增" value={overview ? overview.recent7d : '…'} icon="📈" />
        <StatCard label="后台账号" value={overview ? overview.admins : '…'} icon="🛡️" />
      </div>

      {tab === 'users' && <UsersTab onChanged={loadOverview} onUnauthorized={logout} />}
      {tab === 'admins' && session.role === 'admin' && <AdminsTab meId={meId} onUnauthorized={logout} />}

      {/* 修改密码（首登强制时不关；成功后 sessVersion 递增、旧会话失效 → 回登录页） */}
      <ChangePasswordDialog
        open={pwOpen}
        forced={mustChange}
        username={session.username}
        onDone={() => {
          setMustChange(false)
          setPwOpen(false)
          setSession(null)
          setPhase('anon')
          toast({ title: '密码已更新，请重新登录' })
        }}
        onLogout={logout}
        onClose={() => setPwOpen(false)}
      />
    </div>
  )
}
