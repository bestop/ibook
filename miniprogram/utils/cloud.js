// 云端同步编排：全自动后台同步（无任何界面入口）+ 扫码登录确认（网页端微信扫码通道）
//
// 与网页端（ibook src/lib/cloud.ts）共用同一套契约与对齐规则，见 README「云端同步与统一账号」：
//   - 开通：登录成功（服务端签发令牌）即自动开通，无任何手动开关；
//   - 自动上传：store 每次变更 → 节流上传（两次尝试最小间隔 45s，尾随补传一次），
//     app onHide 兜底 flush；恢复应用触发的变更不回环上传（applying 哨兵）；
//     上传 single-flight：飞行中的变更只记 dirty，完成后补传一次，不并发 PUT；
//   - 启动对齐：拉取云端档 —— 云端无档 → 首次上传本机；
//     云端 savedAt 较新（晚于本机最近一次成功上传）→ 其他设备推过新档 → 拉取应用；
//     否则本机即最新，不动。savedAt 由服务端生成，双端免时钟偏差；
//     对齐完成前（aligning 哨兵）本机变更一律不抢先上传，只记账待对齐结束后补传——
//     否则冷启动首屏 ensureToday 落盘会先于拉取把（可能过时的）本机档推上云，覆盖其他设备的新档；
//   - 对齐门禁：只有对齐判定为 in-sync / pushed（云端无档首推）/ pulled 后才允许上传。
//     对齐失败（error）或无身份（off）时禁止盲目上传覆盖云端——待传变更只记账，
//     error 时退避重试对齐，成功后再补传；登录身份变化（换账号/重新登录）触发重新对齐；
//   - lastPush 按 uid 分键存储：换账号不会拿旧账号的上传时间戳误判新账号云端档新旧；
//   - 令牌失效（401）：清令牌 → 重新开通会话 → 原请求重试一次（对齐/上传路径）；
//   - 所有网络失败均静默降级：云同步永远不影响游戏本体与本地进度。
// 扫码登录（confirmQrLogin）是「网页端微信扫码登录」的小程序侧确认通道，见 pages/web-login。
const api = require('./api')
const user = require('./user')
const store = require('./store')

const TOKEN_KEY = 'tx-cloud-token-v1' // 与 utils/user.js 的 CLOUD_TOKEN_KEY 保持一致
const LASTPUSH_KEY = 'tx-cloud-lastpush-v1' // 旧版全局键（迁移来源，见 lastPushKey）
const UPLOAD_MIN_INTERVAL = 45 * 1000
const ALIGN_RETRY_BASE = 30 * 1000 // 对齐失败退避重试：30s → 60s → 120s 封顶

let tokenCache = null
let applying = false // 恢复应用期间 store 变更不回环上传
let aligning = false // 启动对齐期间（拉取判定前）store 变更只记账不上传，对齐结束后统一补传
let alignedUid = null // 已完成对齐的身份键（uid，或无 uid 时的令牌占位）；null = 尚未对齐，禁止上传
let alignPromise = null // 对齐 in-flight 去重
let alignRetryTimer = null
let alignRetryCount = 0
let alignGeneration = 0 // logout/身份切换时递增，作废在途对齐结果
let lastTryAt = 0 // 最近一次自动上传尝试时刻（含失败，防网络差时高频重试）
let pendingTrailing = false // 节流窗口内仍有未上传的变更
let trailingTimer = null
let uploadPromise = null // 上传 single-flight
let uploadDirty = false // 上传飞行期间又有变更，完成后补传一次
let ensurePromise = null // 开通会话 in-flight 去重

function currentUid() {
  const u = user.getUser()
  return u && u.session && u.session.uid ? u.session.uid : ''
}

// 身份键：优先 uid；只有令牌无身份记录时用占位键（令牌本身即账号凭证）
function identityKey() {
  const uid = currentUid()
  if (uid) return uid
  return getToken() ? '__token__' : ''
}

function isAligned() {
  const key = identityKey()
  return !!key && alignedUid === key
}

// —— 令牌 ——
function getToken() {
  if (tokenCache) return tokenCache
  try {
    const t = wx.getStorageSync(TOKEN_KEY)
    if (typeof t === 'string' && t) tokenCache = t
  } catch (e) {}
  return tokenCache || ''
}

function setTokenInternal(t) {
  tokenCache = t || ''
  try {
    if (tokenCache) wx.setStorageSync(TOKEN_KEY, tokenCache)
    else wx.removeStorageSync(TOKEN_KEY)
  } catch (e) {}
}

// 对外写令牌（user.js 登录换取令牌时走这里）：同步内存缓存，
// 并检查身份是否变化——换了账号/新登录而未对齐时立即触发重新对齐
function setToken(t) {
  setTokenInternal(t)
  notifyIdentityChanged()
}

function clearToken() {
  setTokenInternal('')
}

// —— lastPush（按 uid 分键）——
// 旧版全局键迁移：新键不存在时读旧键并写入新键（旧键保留不动，降级旧版仍可读）
function lastPushKey(uid) {
  return uid ? LASTPUSH_KEY + ':' + uid : LASTPUSH_KEY
}

function getLastPushMs(uid) {
  const who = uid || currentUid()
  try {
    let iso = wx.getStorageSync(lastPushKey(who))
    if ((!iso || typeof iso !== 'string') && who) {
      const legacy = wx.getStorageSync(LASTPUSH_KEY)
      if (typeof legacy === 'string' && legacy) {
        iso = legacy
        try { wx.setStorageSync(lastPushKey(who), legacy) } catch (e) {}
      }
    }
    if (typeof iso === 'string' && iso) {
      const t = Date.parse(iso)
      if (isFinite(t)) return t
    }
  } catch (e) {}
  return 0
}

// 只接受更大值：迟到的旧响应/旧账号回写不能把时间戳拨回去（否则下次对齐误判云端较新反复拉取）
function setLastPush(iso, uid) {
  if (!iso) return
  const t = Date.parse(iso)
  if (!isFinite(t) || t <= getLastPushMs(uid)) return
  try {
    wx.setStorageSync(lastPushKey(uid || currentUid()), iso)
  } catch (e) {}
}

function is401(err) {
  return !!err && (err.statusCode === 401 || (err.message && err.message.indexOf('401') >= 0))
}

// —— 会话开通 ——
// 已有令牌直接用；否则用当前登录身份（微信 openid 或本机 gid）开通云端会话。
// 未登录（无身份）→ reject('need_login')，由调用方提示先登录。并发调用去重为一次请求。
function ensureToken() {
  const existing = getToken()
  if (existing) return Promise.resolve(existing)
  if (ensurePromise) return ensurePromise
  const u = user.getUser()
  const uid = u && u.session && u.session.uid
  if (!uid) return Promise.reject(new Error('need_login'))
  const nick = u.profile && u.profile.nickname ? u.profile.nickname : ''
  ensurePromise = api
    .ensureCloudSession(uid, nick)
    .then((res) => {
      ensurePromise = null
      if (!res || typeof res.token !== 'string' || !res.token) throw new Error('session 响应缺少 token')
      setTokenInternal(res.token)
      return res.token
    })
    .catch((err) => {
      ensurePromise = null
      // 账号已被其他设备占用（防顶号 403）：清掉本地旧令牌，下次变更/启动时重试开通
      const msg = err && err.message ? err.message : ''
      if (msg.indexOf('403') >= 0) clearToken()
      throw err
    })
  return ensurePromise
}

// 401 自愈包装：令牌失效 → 清令牌 → 重新开通 → 用新令牌重试一次。
// 重新开通失败（如微信账号不允许无令牌顶号）则原样 reject，调用方静默降级。
function withTokenRetry(fn) {
  return ensureToken().then((token) =>
    fn(token).catch((err) => {
      if (!is401(err)) throw err
      clearToken()
      return ensureToken().then((fresh) => fn(fresh))
    })
  )
}

// —— 上传（single-flight + dirty 补传）——
function doUpload() {
  return withTokenRetry((token) => api.uploadCloudSave(token, store.getState())).then((res) => {
    if (res && res.savedAt) setLastPush(res.savedAt)
    return res
  })
}

function uploadState() {
  if (uploadPromise) {
    uploadDirty = true // 飞行中又有变更：不并发 PUT，完成后补传一次
    return uploadPromise
  }
  const run = doUpload().then(
    (res) => {
      uploadPromise = null
      if (uploadDirty) {
        uploadDirty = false
        return uploadState() // 补传携带最新状态，调用方等补传完成才算成功
      }
      return res
    },
    (err) => {
      uploadPromise = null
      if (uploadDirty) {
        uploadDirty = false
        return uploadState() // 失败也补传一次（携带飞行期间的新变更），再失败由待传标记兜底
      }
      throw err
    }
  )
  uploadPromise = run
  return run
}

function tryUpload() {
  // 对齐门禁：未对齐（对齐中/对齐失败/身份已变）禁止盲目上传覆盖云端，
  // 只记账并触发（重新）对齐；对齐成功后由对齐收尾统一补传
  if (aligning || !isAligned()) {
    pendingTrailing = true
    if (!aligning && identityKey()) alignOnLaunch()
    return Promise.resolve(false)
  }
  lastTryAt = Date.now()
  return uploadState()
    .then(() => {
      pendingTrailing = false
      return true
    })
    .catch(() => {
      // 失败保留「有待上传变更」标记：下一次变更 / onHide 兜底 flush 会再试，
      // 不让这批变更因为一次网络抖动在本设备上无声丢失（静默，不提示）
      pendingTrailing = true
      return false
    })
}

// store 变更回调（store.save() 落盘后触发）：节流自动上传
function noteChange() {
  if (applying) return
  // 启动对齐未完成：先记账不上传，待 alignOnLaunch 判定（拉取/推送/不动）结束后统一补传，
  // 保证「其他设备推过新档」时本机不会抢先用旧档覆盖云端
  if (aligning) {
    pendingTrailing = true
    return
  }
  if (!getToken() && !user.getUser()) return // 未登录且无身份：完全静默
  // 身份变化（登录/换账号）后尚未对齐：先对齐再上传，变更记账待补传
  if (!isAligned()) {
    pendingTrailing = true
    alignOnLaunch()
    return
  }
  const now = Date.now()
  const wait = UPLOAD_MIN_INTERVAL - (now - lastTryAt)
  if (wait <= 0) {
    tryUpload()
    return
  }
  pendingTrailing = true
  if (trailingTimer) return // 尾随定时器已在排队
  trailingTimer = setTimeout(function () {
    trailingTimer = null
    if (pendingTrailing) tryUpload()
  }, wait)
}

// app onHide 兜底：把节流窗口内未上传的变更立即补传（fire-and-forget）
function flushUpload() {
  if (applying || aligning) return // 对齐中不抢跑，变更已记账，对齐结束后补传
  if (!pendingTrailing) return
  if (!isAligned()) {
    // 未对齐不盲目上传：触发对齐，成功后收尾补传（退后台时请求可能被系统挂起，下次启动继续）
    if (identityKey()) alignOnLaunch()
    return
  }
  tryUpload() // 令牌已被 401 清掉时 uploadState 内 ensureToken 会重新开通
}

// —— 启动对齐 ——
// 返回动作：'off'（无令牌且无身份）/ 'pulled' / 'pushed' / 'in-sync' / 'error'
// 无令牌但已登录：先开通会话再拉取判定（而不是直接上传——云端可能已有该账号的档）
function doAlign() {
  const key = identityKey()
  if (!key) return Promise.resolve('off')
  const gen = alignGeneration
  const uid = currentUid()
  const stale = () => gen !== alignGeneration || identityKey() !== key
  return withTokenRetry((token) => api.downloadCloudSave(token))
    .then((res) => {
      if (stale()) return 'error' // 对齐期间已退出/换号：结果作废，不应用、不记对齐
      if (!res) return 'error'
      if (res.empty) {
        return uploadState()
          .then(() => (stale() ? 'error' : 'pushed'))
          .catch(() => 'error')
      }
      const cloudAt = res.savedAt ? Date.parse(res.savedAt) : 0
      if (isFinite(cloudAt) && cloudAt > getLastPushMs(uid)) {
        applyCloudPayload(res)
        setLastPush(res.savedAt || '', uid)
        return 'pulled'
      }
      return 'in-sync'
    })
    .catch(() => 'error')
}

function scheduleAlignRetry() {
  if (alignRetryTimer) return
  const delay = Math.min(ALIGN_RETRY_BASE * Math.pow(2, alignRetryCount), ALIGN_RETRY_BASE * 4)
  alignRetryCount++
  alignRetryTimer = setTimeout(function () {
    alignRetryTimer = null
    if (identityKey() && !isAligned()) alignOnLaunch()
  }, delay)
  if (alignRetryTimer && typeof alignRetryTimer.unref === 'function') alignRetryTimer.unref()
}

// 对齐入口（init/身份变化/待传补传共用）：去重 + 门禁状态维护 + 结局收尾
function alignOnLaunch() {
  if (alignPromise) return alignPromise
  aligning = true
  const key = identityKey()
  alignPromise = doAlign().then(function (action) {
    aligning = false
    alignPromise = null
    if (action === 'pushed' || action === 'pulled' || action === 'in-sync') {
      alignedUid = key
      alignRetryCount = 0
      if (alignRetryTimer) {
        clearTimeout(alignRetryTimer)
        alignRetryTimer = null
      }
    }
    // 'pushed'（云端无档，首推已携带本机全部变更）与 'pulled'（本机已被云端档整体替换，
    // 对齐前记的账已失效）两种结局不再补传；'in-sync' 按待传标记补传；
    // 'error'/'off' 禁止盲目上传：待传账保留，error 退避重试对齐，成功后再补传
    if (action === 'pushed' || action === 'pulled') pendingTrailing = false
    if (action === 'in-sync' && pendingTrailing) tryUpload()
    if (action === 'error' && identityKey()) scheduleAlignRetry()
    return action
  })
  return alignPromise
}

// 登录身份变化通知（user.js 登录完成/写令牌时调用；noteChange/flush 也会兜底检查）：
// 当前身份未对齐且具备对齐条件（有令牌或已登录）→ 立即重新对齐
function notifyIdentityChanged() {
  if (aligning) return
  if (identityKey() && !isAligned()) alignOnLaunch()
}

// 应用云端档（启动对齐判定云端较新时拉取应用）：消毒合并 → 跨天归一化 → 成就重算；
// applying 哨兵保证恢复期间的 store 变更不回环上传
// 说明：网页端 canonical 档不含小程序新增的学情/商城字段（dayAccuracy/kpStats/pet.home 等），
// 云端缺失时保留本机数据，避免一次网页端同步把小程序侧的学情记录与已购狗窝清空
function applyCloudPayload(payload) {
  applying = true
  try {
    const st = payload && payload.state && typeof payload.state === 'object' ? payload.state : {}
    const local = store.getState()
    if (local.dayAccuracy && Object.keys(local.dayAccuracy).length > 0 && (!st.dayAccuracy || Object.keys(st.dayAccuracy).length === 0)) {
      st.dayAccuracy = local.dayAccuracy
    }
    if (local.kpStats && Object.keys(local.kpStats).length > 0 && (!st.kpStats || Object.keys(st.kpStats).length === 0)) {
      st.kpStats = local.kpStats
    }
    if (st.pet && local.pet) {
      if (st.pet.home === undefined) st.pet.home = local.pet.home
      if (!st.pet.shop) st.pet.shop = local.pet.shop
      if (st.pet.playDate === undefined) st.pet.playDate = local.pet.playDate
    }
    // 错因标记也是小程序扩展字段：云端快照缺 cause 时沿用本机标记
    if (st.wrongSnaps && local.wrongSnaps) {
      Object.keys(local.wrongSnaps).forEach(function (qid) {
        if (st.wrongSnaps[qid] && !st.wrongSnaps[qid].cause && local.wrongSnaps[qid].cause) {
          st.wrongSnaps[qid].cause = local.wrongSnaps[qid].cause
        }
      })
    }
    return store.replaceState(st)
  } finally {
    applying = false
  }
}

// 昵称改动同步到云端（fire-and-forget，失败静默）
function pushProfile(nickname) {
  if (!getToken() || !nickname) return
  api.pushCloudProfile(getToken(), nickname).catch(() => {})
}

// —— 扫码登录（网页端发起、小程序端确认） ——
// 网页展示小程序码 → 用户扫码进入 pages/web-login/index → 本机已登录身份确认本次网页登录。
// 返回 { ok, err? }；err 为原始「服务器返回 <状态码>」/「网络异常…」，由页面转译为友好文案。
function confirmQrLogin(qrToken) {
  return ensureToken()
    .then((token) => api.confirmQrLogin(token, qrToken).then(function () {
      return { ok: true }
    }))
    .catch((err) => ({ ok: false, err: err && err.message ? err.message : '网络异常' }))
}

// 退出登录：吊销云端令牌（fire-and-forget，失败静默）并清除本地令牌与历史资料缓存；
// 云端存档保留在服务端，重新登录后自动对齐恢复。
// lastPush 按 uid 分键保留（不删）：同账号重新登录时仍能正确判定云端档新旧，
// 不同账号互不干扰，天然隔离。
function logout() {
  const t = getToken()
  clearToken()
  alignGeneration++ // 作废在途对齐结果，避免退出后把旧账号云端档应用到本机
  alignedUid = null
  alignRetryCount = 0
  if (alignRetryTimer) {
    clearTimeout(alignRetryTimer)
    alignRetryTimer = null
  }
  // 节流态一并复位：退出前排队中的尾随补传定时器不再属于任何会话，取消掉避免下次登录后
  // 拿旧会话的待传标记立即触发一次上传；lastTryAt 归零让新会话的首次变更能立即上传
  if (trailingTimer) {
    clearTimeout(trailingTimer)
    trailingTimer = null
  }
  pendingTrailing = false
  uploadDirty = false
  lastTryAt = 0
  try {
    // 旧版本曾落盘统一账号资料缓存（tx-cloud-profile-v1），界面化能力下线后顺手清理残留
    wx.removeStorageSync('tx-cloud-profile-v1')
  } catch (e) {}
  if (t) api.logoutCloudSession(t).catch(() => {})
}

// app onLaunch 调用一次：订阅 store 变更 + 启动对齐（均静默）
function init() {
  store.onChange(noteChange)
  alignOnLaunch()
}

// 导出面 = 自动同步编排（app.js）+ 扫码登录确认（web-login 页）+ 最小内部复用；
// 手动上传/恢复/网页账号/绑定码等界面化能力已随云端同步卡下线（全自动同步不需要）。
module.exports = {
  init: init,
  noteChange: noteChange,
  flushUpload: flushUpload,
  alignOnLaunch: alignOnLaunch, // 启动对齐（init 内部调用；导出供行为测试）
  ensureToken: ensureToken,
  setToken: setToken, // user.js 登录写令牌统一走这里，同步内存缓存并触发身份对齐检查
  notifyIdentityChanged: notifyIdentityChanged,
  confirmQrLogin: confirmQrLogin,
  pushProfile: pushProfile,
  logout: logout,
  getToken: getToken,
}
