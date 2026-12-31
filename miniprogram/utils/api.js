// 数据同步层：教材与闯关内容全部从网页端获取
// manifest（科目清单）SWR：有缓存先返回缓存、后台刷新更新缓存并通知订阅者；
// bank（题库）按科目+版本号增量缓存，拉取失败回退旧缓存（stale）。
// 合法域名：主用 lx.hikid.vip（小程序专用数据域名），
// 网络异常时自动回退 www.hikid.org（网页版主域，同源同内容）。
//
// 双域回退策略（避免非幂等请求被重复执行）：
//   - 未收到响应（网络错误/超时）→ 可换域重试；
//   - 已收到 HTTP 状态码 → 不跨域重试（服务端已明确应答，换域只会重复执行），
//     例外：502/503 且为 GET（网关层故障、只读请求）可换域重试；
//   - 非幂等 POST（登录 code 交换、扫码确认）由调用点标 noFallback，任何失败都不跨域重试。
// 错误对象保留 statusCode（网络错误为 0 + isNetworkError），供 cloud 层做 401 失效处理。
const DOMAINS = ['https://lx.hikid.vip', 'https://www.hikid.org']
const BASE = DOMAINS[0]
const MANIFEST_KEY = 'mp-manifest-v1'
const BANK_KEY_PREFIX = 'mp-bank-v1-'
const BANK_INDEX_KEY = 'mp-bank-index-v1' // subjectId -> 最近使用时刻（题库缓存 LRU 淘汰依据）
const REQUEST_TIMEOUT = 8000 // 单域 8s（双域最坏 16s；旧值 15s 双域最坏 30s，冷启动等太久）

function httpError(statusCode) {
  const err = new Error('服务器返回 ' + statusCode)
  err.statusCode = statusCode
  return err
}

function networkError() {
  const err = new Error('网络异常，请检查网络后重试')
  err.statusCode = 0
  err.isNetworkError = true
  return err
}

// 单域单次请求：method/path/data/token 由各封装传入；token 为空时不带 Authorization
function requestOnce(base, method, path, data, token) {
  return new Promise((resolve, reject) => {
    const header = { 'content-type': 'application/json' }
    if (token) header.Authorization = 'Bearer ' + token
    wx.request({
      url: base + path,
      method: method,
      data: data,
      header: header,
      dataType: 'json',
      timeout: REQUEST_TIMEOUT,
      success(res) {
        if (res.statusCode === 200) resolve(res.data)
        else reject(httpError(res.statusCode))
      },
      fail() {
        reject(networkError())
      },
    })
  })
}

// 是否值得换备用域再试一次（见文件头策略）
function shouldFallback(err, method, opts) {
  if (opts && (opts.noFallback || opts.noRetry)) return false
  if (!err) return false
  if (err.isNetworkError) return true // 未收到响应：主域不可达，换域试
  if (method === 'GET' && (err.statusCode === 502 || err.statusCode === 503)) return true
  return false
}

// 依次尝试 DOMAINS：仅 shouldFallback 判定可重试时才切换备用域
function requestWithFallback(method, path, data, token, opts) {
  return new Promise((resolve, reject) => {
    let idx = 0
    const attempt = () => {
      requestOnce(DOMAINS[idx++], method, path, data, token).then(resolve, (err) => {
        if (idx < DOMAINS.length && shouldFallback(err, method, opts)) attempt()
        else reject(err)
      })
    }
    attempt()
  })
}

function request(path, opts) {
  return requestWithFallback('GET', path, null, '', opts)
}

function post(path, data, opts) {
  return requestWithFallback('POST', path, data, '', opts)
}

// 鉴权请求（Bearer 令牌；token 为空串时不带头，用于开通会话）
function requestAuth(method, path, data, token, opts) {
  return requestWithFallback(method, path, data, token, opts)
}

// 微信登录 code 换取账号身份（服务端用 code2session 完成，appid/secret 不落小程序端）
// 接口约定：POST /api/mp/login  body { code }  →  200 { openid, token?, profile? }（详见 README「用户系统与微信登录」）
// 服务端未实现/响应不含 openid 一律 reject，由 user.login 降级本机身份，登录体验不阻塞；
// 响应带 token 时为统一账号令牌（云端同步用），user.login 会将其持久化供 utils/cloud 使用。
// code 一次性：跨域重试会拿已核销的 code 再换一次（必失败还可能误判），故 noFallback。
function exchangeLoginCode(code) {
  return post('/api/mp/login', { code: code }, { noFallback: true }).then((res) => {
    if (res && typeof res.openid === 'string' && res.openid) {
      return { openid: res.openid, token: typeof res.token === 'string' ? res.token : '', profile: res.profile || null }
    }
    throw new Error('登录响应缺少 openid')
  })
}

// —— manifest（科目清单）：SWR 缓存 ——
// 形态校验：subjects 必须是数组，否则视为坏数据——不落缓存、不进页面
// （旧缓存若形态不对同样丢弃，走网络拉取）
function isValidManifest(m) {
  return !!(m && typeof m === 'object' && Array.isArray(m.subjects))
}

function getCachedManifest() {
  try {
    const cached = wx.getStorageSync(MANIFEST_KEY)
    if (cached && isValidManifest(cached.data)) return cached.data
  } catch (e) {}
  return null
}

// 后台刷新完成通知：app.js 订阅后更新 globalData.manifest 并让首页重渲染
const manifestListeners = []
function onManifestUpdated(cb) {
  if (typeof cb === 'function') manifestListeners.push(cb)
}

let manifestRefreshing = null // 后台刷新 in-flight 去重
function refreshManifest() {
  if (manifestRefreshing) return manifestRefreshing
  manifestRefreshing = request('/api/mp/manifest')
    .then((manifest) => {
      if (!isValidManifest(manifest)) throw new Error('清单数据异常，请稍后重试')
      try {
        wx.setStorageSync(MANIFEST_KEY, { at: Date.now(), data: manifest })
      } catch (e) {
        /* 存储满时忽略：本次会话仍可用内存中的清单 */
      }
      manifestListeners.forEach(function (cb) {
        try { cb(manifest) } catch (e) {}
      })
      manifestRefreshing = null
      return manifest
    })
    .catch((err) => {
      manifestRefreshing = null
      throw err
    })
  return manifestRefreshing
}

// 拉取科目清单（含全库 version）：有缓存立即返回缓存、后台刷新（SWR），
// 冷启动不再等双域网络往返；无缓存时等网络结果，失败 reject 由页面展示错误/重试
function getManifest() {
  const cached = getCachedManifest()
  if (cached) {
    refreshManifest().catch(() => {}) // 后台刷新失败静默：继续用缓存，下次启动再刷
    return Promise.resolve(cached)
  }
  return refreshManifest()
}

// 把 manifest 里同 id 科目单元的元数据（name/title/emoji/intro/lessons/color）
// 按 id 合并进 bank.units——云端 /api/mp/bank 只返回 id+questions，
// 知识地图/举一反三需要关卡具体标题（如「万物有灵」），来源在 /api/mp/manifest。
// manifest 缺失或科目失配时原样返回（页面仍有「单元」兜底）。
function mergeBankMeta(bank, subjectId) {
  if (!bank || !Array.isArray(bank.units)) return bank
  const manifest = getCachedManifest()
  const subject = manifest && Array.isArray(manifest.subjects)
    ? manifest.subjects.find(function (s) { return s && s.id === subjectId })
    : null
  if (!subject || !Array.isArray(subject.units)) return bank
  const metaMap = {}
  subject.units.forEach(function (u) { if (u && u.id) metaMap[u.id] = u })
  bank.units.forEach(function (u, i) {
    const m = u && u.id ? metaMap[u.id] : null
    if (!m) return
    const merged = {}
    ;['name', 'title', 'emoji', 'intro', 'color', 'lessons'].forEach(function (k) {
      if (m[k] !== undefined) merged[k] = m[k]
    })
    bank.units[i] = Object.assign({}, u, merged)
  })
  return bank
}

// —— 题库缓存：内存缓存 + in-flight 去重 + LRU 淘汰 ——
const bankMem = {} // subjectId -> { version, bank }（会话内命中免读 storage/免请求）
const bankInflight = {} // subjectId -> Promise（同科目并发只发一次请求）

function readBankIndex() {
  try {
    const idx = wx.getStorageSync(BANK_INDEX_KEY)
    if (idx && typeof idx === 'object' && !Array.isArray(idx)) return idx
  } catch (e) {}
  return {}
}

function touchBankIndex(subjectId) {
  try {
    const idx = readBankIndex()
    idx[subjectId] = Date.now()
    wx.setStorageSync(BANK_INDEX_KEY, idx)
  } catch (e) {}
}

// 淘汰最久未用的一个其它科目题库缓存（LRU），成功淘汰返回 true。
// 注意不能用 wx.clearStorageSync()——那会连用户学习进度
// （金币/错题/宠物/签到）与 manifest 缓存一起清掉，造成数据丢失。
function evictOldestBank(excludeSubjectId) {
  try {
    const info = wx.getStorageInfoSync()
    const index = readBankIndex()
    const candidates = (info.keys || [])
      .filter(function (k) { return k.indexOf(BANK_KEY_PREFIX) === 0 && k !== BANK_KEY_PREFIX + excludeSubjectId })
      .map(function (k) {
        const sid = k.slice(BANK_KEY_PREFIX.length)
        let at = Number(index[sid]) || 0
        if (!at) {
          // 索引缺失（旧缓存）：退回缓存条目自带的 at，再缺失视为最旧优先淘汰
          try {
            const entry = wx.getStorageSync(k)
            at = entry && Number(entry.at) ? Number(entry.at) : 0
          } catch (e) {}
        }
        return { key: k, sid: sid, at: at }
      })
      .sort(function (a, b) { return a.at - b.at })
    if (candidates.length === 0) return false
    const victim = candidates[0]
    wx.removeStorageSync(victim.key)
    delete bankMem[victim.sid]
    const idx = readBankIndex()
    if (victim.sid in idx) {
      delete idx[victim.sid]
      try { wx.setStorageSync(BANK_INDEX_KEY, idx) } catch (e) {}
    }
    return true
  } catch (e) {
    return false
  }
}

// 写题库缓存：存储满时按 LRU 逐个淘汰其它科目后重试，直到写成功或无可淘汰
function writeBankCache(subjectId, entry) {
  const key = BANK_KEY_PREFIX + subjectId
  for (;;) {
    try {
      wx.setStorageSync(key, entry)
      touchBankIndex(subjectId)
      return
    } catch (e) {
      if (!evictOldestBank(subjectId)) return // 无可淘汰：放弃本次缓存，不影响功能
    }
  }
}

function readBankCache(subjectId) {
  try {
    const cached = wx.getStorageSync(BANK_KEY_PREFIX + subjectId)
    if (cached && Array.isArray(cached.units)) return cached
  } catch (e) {}
  return null
}

// 拉取单科题库：优先用「该科目的内容版本号」命中缓存（内存 → storage）。
// versionKey 来自 manifest 该科目的 version 字段（与 bank 接口返回的同源同值）；
// 传入 falsy（旧 manifest 无该字段）时不做版本比对，每次重新拉取（安全降级，与历史行为一致）。
// 版本不一致/无版本时拉取新版；拉取失败但有旧缓存 → 回退旧缓存并标 stale（离线也能玩旧题），
// 无缓存才 reject。同科目并发请求 in-flight 去重。
function getBank(subjectId, versionKey) {
  const mem = bankMem[subjectId]
  if (mem && versionKey && mem.version === versionKey) {
    touchBankIndex(subjectId)
    return Promise.resolve(mergeBankMeta(mem.bank, subjectId))
  }
  const cached = readBankCache(subjectId)
  if (cached && versionKey && cached.version === versionKey) {
    bankMem[subjectId] = { version: cached.version, bank: cached }
    touchBankIndex(subjectId)
    return Promise.resolve(mergeBankMeta(cached, subjectId))
  }
  if (bankInflight[subjectId]) return bankInflight[subjectId]
  const p = request('/api/mp/bank?subject=' + encodeURIComponent(subjectId))
    .then((bank) => {
      // 响应形态校验：units 非数组视为坏数据（不落缓存、不进页面），否则地图页 bank.units.some /
      // 组卷 bank.units.find 会直接 TypeError 白屏；统一转为可展示的错误文案
      if (!bank || typeof bank !== 'object' || !Array.isArray(bank.units)) {
        throw new Error('题库数据异常，请稍后重试')
      }
      bankMem[subjectId] = { version: bank.version, bank: bank }
      writeBankCache(subjectId, { version: bank.version, units: bank.units, at: Date.now() })
      mergeBankMeta(bank, subjectId)
      return bank
    })
    .catch((err) => {
      // 拉取失败回退旧缓存（标 stale 供页面感知；旧题照常可玩，好过白屏报错）
      const stale = cached || readBankCache(subjectId)
      if (stale) {
        const bank = Object.assign({}, stale, { stale: true })
        bankMem[subjectId] = { version: stale.version, bank: bank }
        return mergeBankMeta(bank, subjectId)
      }
      throw err
    })
    .then((bank) => {
      delete bankInflight[subjectId]
      return bank
    }, (err) => {
      delete bankInflight[subjectId]
      throw err
    })
  bankInflight[subjectId] = p
  return p
}

// —— 统一账号与云端同步接口（Bearer 令牌鉴权，双域回退策略同上）——
// 契约详见 README「云端同步与统一账号」；任一接口失败均 reject，由 utils/cloud 决定降级策略

// 开通云端会话（本机降级身份 gid- 首次开通 / 例行补签会话）
// POST /api/account/session  { uid, platform: 'mp', nickname? } → { uid, token, profile }
function ensureCloudSession(uid, nickname) {
  const body = { uid: uid, platform: 'mp' }
  if (nickname) body.nickname = nickname
  return requestAuth('POST', '/api/account/session', body, '')
}

// 上传云端存档：PUT /api/account/save  { state, platform: 'mp' } → { rev, savedAt }
function uploadCloudSave(token, state) {
  return requestAuth('PUT', '/api/account/save', { state: state, platform: 'mp' }, token)
}

// 拉取云端存档：GET /api/account/save → { empty: true } | { rev, savedAt, platform, state }
function downloadCloudSave(token) {
  return requestAuth('GET', '/api/account/save', null, token)
}

// 更新跨端资料（昵称同步到云端）：POST /api/account/profile  { nickname } → { profile }
function pushCloudProfile(token, nickname) {
  return requestAuth('POST', '/api/account/profile', { nickname: nickname }, token)
}

// 吊销云端会话令牌（退出登录时）：DELETE /api/account/session
function logoutCloudSession(token) {
  return requestAuth('DELETE', '/api/account/session', null, token)
}

// 扫码登录确认（网页端发起、小程序端确认）：POST /api/mp/qr/confirm  { token } → { ok: true }
// token 为扫码凭证（16 位 hex，来自网页二维码 scene）；410=二维码已过期、404=已使用或无效。
// 凭证一码一用：跨域重试可能重复核销，故 noFallback。
function confirmQrLogin(token, qrToken) {
  return requestAuth('POST', '/api/mp/qr/confirm', { token: qrToken }, token, { noFallback: true })
}

module.exports = {
  BASE: BASE,
  getManifest: getManifest,
  getCachedManifest: getCachedManifest,
  onManifestUpdated: onManifestUpdated,
  mergeBankMeta: mergeBankMeta,
  getBank: getBank,
  exchangeLoginCode: exchangeLoginCode,
  ensureCloudSession: ensureCloudSession,
  uploadCloudSave: uploadCloudSave,
  downloadCloudSave: downloadCloudSave,
  pushCloudProfile: pushCloudProfile,
  logoutCloudSession: logoutCloudSession,
  confirmQrLogin: confirmQrLogin,
}
