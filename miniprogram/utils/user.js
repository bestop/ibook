// 用户系统：微信登录身份 + 本地持久化（学习进度仍在 store 本机保存，本模块只管「身份层」）
//
// 登录阶梯（wx.login code → 服务端换取 openid；服务端未就绪时自动降级，登录永不失败）：
//   1) wx.login 静默取 code（5 分钟有效、一次性）；
//   2) api.exchangeLoginCode(code)：POST /api/mp/login，由服务端以 code2session 换 openid
//      （appid/secret 只在服务端，小程序端不接触任何敏感凭据）；
//   3) 换取失败（接口未实现 / 网络异常）→ 降级为「本机身份」：首次生成随机 gid 并持久化，
//      同一设备此后恒定（退出重登不变），登录体验不阻塞。
// 资料补全走微信官方「头像昵称填写能力」（open-type=chooseAvatar + type=nickname）：
// 登录成功且无资料时页面自动展开该表单（点头像可选微信头像、昵称键盘上方可一键填入微信昵称），
// 无需用户再手动找「完善资料」入口；不调用 getUserProfile（2022 年后对多数小程序已收敛为匿名数据），
// 也无需授权弹窗；登录本身一键直登，不强制填表。
// 安全红线：session_key 不出服务端；本端只落 openid / 本机 gid 与展示性资料（昵称/头像路径）。

const KEY = 'tx-user-v1'
const GUEST_KEY = 'tx-guest-id-v1'
// 统一账号云端令牌 storage 键（与 utils/cloud.js 的 TOKEN_KEY 保持一致：
// 登录换取成功即开通云端同步，令牌由本模块落盘、utils/cloud 读取使用）
const CLOUD_TOKEN_KEY = 'tx-cloud-token-v1'
const NICK_MAX = 12

const api = require('./api')

// 通知 cloud 层身份/令牌变化。cloud 反向 require 本模块读身份，顶层互引会循环依赖，
// 故在调用时懒加载：此时两模块都已完成初始化，拿到的是完整导出；
// 加载失败退回直接写 storage（cloud 下次 getToken 仍能读到），登录永不因此失败
function notifyCloud(token) {
  try {
    const cloud = require('./cloud')
    if (token) cloud.setToken(token) // 同步 cloud 内存缓存 + 触发身份对齐检查
    else cloud.notifyIdentityChanged()
    return true
  } catch (e) {
    return false
  }
}

// —— 内部工具 ——

// 本机降级身份：首次生成后持久化，同设备恒定（退出重登保持一致）
function localUid() {
  try {
    const gid = wx.getStorageSync(GUEST_KEY)
    if (typeof gid === 'string' && gid) return gid
  } catch (e) {}
  const gid = 'gid-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 10)
  try {
    wx.setStorageSync(GUEST_KEY, gid)
  } catch (e) {}
  return gid
}

function todayStr() {
  const d = new Date()
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0')
}

// 读取消毒：出口统一过一遍，防御手改 storage（脏字段按安全默认值收敛）
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/
function sanitizeUser(u) {
  if (!u || typeof u !== 'object') return null
  if (!u.session || typeof u.session.uid !== 'string' || !u.session.uid) return null
  const clean = {
    session: {
      uid: String(u.session.uid).slice(0, 64),
      source: u.session.source === 'server' ? 'server' : 'local',
    },
    profile: null,
    loginAt: typeof u.loginAt === 'string' && DATE_RE.test(u.loginAt) ? u.loginAt : todayStr(),
  }
  if (u.profile && typeof u.profile === 'object') {
    const nickname = String(u.profile.nickname || '').trim().slice(0, NICK_MAX)
    if (nickname) {
      clean.profile = {
        nickname: nickname,
        // 头像必须是字符串路径：非字符串（数字/对象）一律收敛为空，避免生成破损图片地址
        avatar: typeof u.profile.avatar === 'string' ? u.profile.avatar.slice(0, 256) : '',
      }
    }
  }
  return clean
}

function readUser() {
  try {
    const u = wx.getStorageSync(KEY)
    return sanitizeUser(u && typeof u === 'object' ? u : null)
  } catch (e) {
    return null
  }
}

function writeUser(u) {
  try {
    wx.setStorageSync(KEY, u)
  } catch (e) {
    /* 存储满时忽略：身份层缺失仅影响展示，不影响学习进度 */
  }
}

// —— 对外 ——

// 登录：静默换取身份（服务端优先，失败降级本机），永不 reject；
// 重复登录刷新 session，已有资料（昵称/头像）原样保留。
function login() {
  return new Promise((resolve) => {
    const prev = readUser()
    const settle = (session, tokenNotified) => {
      writeUser({ session: session, profile: prev ? prev.profile : null, loginAt: todayStr() })
      // 身份可能已变化（首次登录/换账号）：通知 cloud 重新对齐后再上传，
      // 避免拿新账号令牌把本机档盲目覆盖到云端（带令牌的路径已在 setToken 时通知）
      if (!tokenNotified) notifyCloud('')
      resolve(readUser())
    }
    wx.login({
      success(res) {
        if (res && res.code) {
          api
            .exchangeLoginCode(res.code)
            .then((r) => {
              // 服务端签发了统一账号令牌 → 统一走 cloud.setToken 落盘 + 同步内存缓存，
              // 身份写入后再通知对齐（settle 内 notifyCloud 触发，此时 uid 已落盘）
              let notified = false
              if (r && r.token) {
                // 先落盘身份再写令牌：cloud 对齐检查读的是 storage 里的 uid
                writeUser({ session: { uid: r.openid, source: 'server' }, profile: prev ? prev.profile : null, loginAt: todayStr() })
                notified = notifyCloud(r.token)
                if (!notified) {
                  try {
                    wx.setStorageSync(CLOUD_TOKEN_KEY, r.token)
                  } catch (e) {
                    /* 存储满时忽略：仅影响云同步，不影响登录身份 */
                  }
                }
              }
              settle({ uid: r.openid, source: 'server' }, notified)
            })
            .catch(() => {
              settle({ uid: localUid(), source: 'local' })
            })
        } else {
          settle({ uid: localUid(), source: 'local' })
        }
      },
      fail() {
        settle({ uid: localUid(), source: 'local' })
      },
    })
  })
}

// 保存展示资料：昵称必填（trim 后截断 NICK_MAX），头像路径可选；
// 未登录时拒绝写入（返回 null），脏输入静默忽略。
function saveProfile(input) {
  const cur = readUser()
  if (!cur) return null
  const nickname = String((input && input.nickname) || '').trim().slice(0, NICK_MAX)
  if (!nickname) return cur
  const prevAvatar = cur.profile ? cur.profile.avatar : ''
  const nextAvatar = String((input && input.avatar) || '')
  cur.profile = { nickname: nickname, avatar: nextAvatar }
  writeUser(cur)
  removeSavedAvatar(prevAvatar, nextAvatar)
  return readUser()
}

// 旧头像若是已持久化的用户文件（chooseAvatar 临时路径经 persistAvatar 落盘），换新后删除：
// 用户文件空间有 10MB 上限，每次换头像都 saveFile 一个新文件会一直堆积。
// 只删「以用户目录开头且与新头像不同」的路径；临时路径/网络路径/删除失败一律忽略
function removeSavedAvatar(prev, next) {
  if (!prev || typeof prev !== 'string' || prev === next) return
  try {
    const root = wx.env && wx.env.USER_DATA_PATH
    if (!root || prev.indexOf(root) !== 0) return
    wx.getFileSystemManager().removeSavedFile({ filePath: prev, fail() {} })
  } catch (e) {}
}

// chooseAvatar 返回的是临时路径（可能被微信回收），持久化为用户文件；
// 保存失败退回临时路径（本次会话仍可用）。
function persistAvatar(tempPath) {
  return new Promise((resolve) => {
    if (!tempPath || typeof tempPath !== 'string') {
      resolve('')
      return
    }
    try {
      wx.getFileSystemManager().saveFile({
        tempFilePath: tempPath,
        success(res) {
          resolve((res && res.savedFilePath) || tempPath)
        },
        fail() {
          resolve(tempPath)
        },
      })
    } catch (e) {
      resolve(tempPath)
    }
  })
}

// 退出登录：仅清身份与展示资料；学习进度（store 本机数据）不受影响
function logout() {
  try {
    wx.removeStorageSync(KEY)
  } catch (e) {}
}

function getUser() {
  return readUser()
}

module.exports = {
  NICK_MAX: NICK_MAX,
  login: login,
  saveProfile: saveProfile,
  persistAvatar: persistAvatar,
  logout: logout,
  getUser: getUser,
}
