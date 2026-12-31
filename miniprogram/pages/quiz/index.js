// 答题页：3 命 + 每题 40 秒倒计时 + 连击金币 + 解析；支持 普通关/每日挑战/错题复习 三种模式
const api = require('../../utils/api')
const store = require('../../utils/store')
const quiz = require('../../utils/quiz')
const sfx = require('../../utils/sfx')
const pet = require('../../utils/pet')
const cheers = require('../../utils/cheers')

const TIME_PER_QUESTION = 40
const LIVES = 3

Page({
  data: {
    ready: false,
    loadError: '',
    mode: 'level', // level | daily | review
    title: '',
    subjectName: '',
    // 题目态
    question: null,
    options: [],
    index: 0,
    total: 0,
    answered: false,
    picked: -1,
    isCorrect: false,
    // 资源态
    lives: LIVES,
    combo: 0,
    coinsEarned: 0,
    wrongCount: 0,
    // 本局实际答对题数（逐题累计；不能用 total - wrongCount 推算——生命耗尽提前结束时，
    // 未作答的题会被算成答对，结算页「答对题数」虚高）
    correctCount: 0,
    timeLeft: TIME_PER_QUESTION,
    timePct: 100,
    // 考点锦囊（借鉴聪聪学堂知识讲解卡 + 网页版考点锦囊，两端同构）
    levelTags: [],
    tipOpen: true,
    // 连击里程碑特效（借鉴聪聪学堂 ComboOverlay：3/5/10 连击居中大徽章）
    comboMilestone: null,
    // 反馈标题（借鉴聪聪学堂 FeedbackPanel 随机鼓励语，答对夸奖/答错安慰轮换）
    feedbackTitle: '',
    // 宠物应援（借鉴聪聪学堂 Mascot reaction：答题后宠物随对错变化应援句）
    petCheerText: '',
    petFace: '',
    // 答错抖动（与网页版同构）
    shake: false,
    // 结算
    finished: false,
    passed: false,
    stars: 0,
    levelBonus: 0,
    taskCoins: 0,
    finalCoins: 0,
    comboAchievement: null,
    newly: [],
  },

  onLoad(options) {
    this.subjectId = options.subjectId || ''
    this.unitId = options.unitId || ''
    this.mode = options.mode || 'level'
    this.subjectName = decodeURIComponent(options.name || '')
    this.items = []
    this.timer = null
    this._comboTimer = null
    this._shakeTimer = null
    this.titles = {
      level: '关卡挑战',
      daily: '每日挑战',
      review: '错题复习',
    }
    this.timePerQuestion = TIME_PER_QUESTION // 低年级放宽到 60s（boot 内按年级覆盖）
    this.unitMeta = null // 本单元元数据（intro/lessons，来自 manifest 合并后的 bank）
    this.wrongTags = [] // 本局答错的考点（结算页薄弱回顾用）
    this.setData({ mode: this.mode, subjectName: this.subjectName, title: this.titles[this.mode] || '闯关' })
    this.boot()
  },

  boot() {
    const that = this
    this._gone = false
    if (this.mode === 'review') {
      // 复习模式：题目来自本地错题快照，无需联网
      const snaps = store.getState().wrongSnaps
      this.items = quiz.buildReviewQuestions(snaps)
      this.start()
      return
    }
    const manifest = getApp().globalData.manifest
    if (!manifest) {
      this.setData({ loadError: '内容加载失败，请返回首页重新进入' })
      return
    }
    const subject = manifest.subjects.find(function (s) { return s.id === that.subjectId })
    // 一、二年级识字量小读题慢，每题放宽到 60 秒；三年级起保持 40 秒
    if (subject && Number(subject.gradeNum) <= 2) this.timePerQuestion = 60
    // 科目级题库版本号：命中缓存用（manifest 无 version 字段时退回全库 version，旧行为）
    const bankVersion = (subject && subject.version) || manifest.version
    api
      .getBank(this.subjectId, bankVersion)
      .then(function (bank) {
        // 卸载守卫：题库下载中用户已返回，页面已销毁——不得再开考（否则启动的倒计时无
        // onUnload 可清理，持续计时并写出幻影答题记录）
        if (that._gone) return
        if (that.mode === 'daily') {
          // 防御：manifest 刷新后旧 subjectId 可能失配，直接取 units 会 TypeError 白屏
          if (!subject) {
            that.setData({ loadError: '科目信息已更新，请返回首页重新进入' })
            return
          }
          const unlockedIds = subject.units
            .filter(function (u, i) { return store.isUnitUnlocked(subject, i) })
            .map(function (u) { return u.id })
          that.items = quiz.buildDailyQuestions(bank, unlockedIds, store.getState().kpStats)
        } else {
          // 重玩已通关的关卡：组卷切换为「薄弱考点优先」，薄弱点自动排到最前面回炉
          const progress = store.getState().levels[that.subjectId + ':' + that.unitId]
          const replay = !!(progress && progress.completed)
          const unit = bank.units.find(function (u) { return u.id === that.unitId })
          that.unitMeta = unit || null
          that.items = quiz.buildLevelQuestions(bank, that.unitId, store.getState().kpStats, replay)
        }
        that.start()
      })
      .catch(function (err) {
        if (that._gone) return
        that.setData({ loadError: err.message || '题库加载失败' })
      })
  },

  // 课本锚点文案：把题目和课堂接上——语文说「课文」、数学说「知识点」、英语说「单元学什么」
  lessonsLabel() {
    const name = this.subjectName || ''
    if (name.indexOf('语文') >= 0) return '对应课文'
    if (name.indexOf('数学') >= 0) return '本关知识点'
    if (name.indexOf('英语') >= 0) return '本单元学什么'
    return '对应课本'
  },

  // 开考「本关学习卡」（借鉴聪聪学堂知识讲解卡）：
  //   level：单元主题简介 + 对应课本课文/知识点 + 薄弱考点预警（kpStats 真实数据）
  //   daily/review：仅考点行；薄弱考点前加 ⚠️，告诉孩子这关重点盯哪里
  buildTipLines(tags) {
    const kp = store.getState().kpStats || {}
    // 考点所属科目（复习模式题目跨科目，逐题溯源；其余模式即本页科目）
    const subjectOfTag = {}
    this.items.forEach(function (it) {
      if (it.tag && !(it.tag in subjectOfTag)) subjectOfTag[it.tag] = it.subjectId || ''
    })
    const pageSubjectId = this.subjectId
    function markWeak(tag) {
      // 双查：新键 `subjectId:tag` 优先，旧裸键仅当 s 与该考点科目一致才采信
      const sid = subjectOfTag[tag] || pageSubjectId
      const bare = kp[tag]
      const k = (sid && kp[sid + ':' + tag]) || (bare && sid && bare.s === sid ? bare : null)
      if (!k) return tag
      const total = (Number(k.c) || 0) + (Number(k.w) || 0)
      if (total <= 0) return tag
      return Math.round(((Number(k.c) || 0) * 100) / total) < 80 ? '⚠️' + tag : tag
    }
    const lines = []
    if (this.mode === 'level' && this.unitMeta) {
      const intro = (this.unitMeta.intro || '').trim()
      if (intro) lines.push('📘 ' + intro)
      const lessons = this.unitMeta.lessons || []
      if (lessons.length) lines.push('📖 ' + this.lessonsLabel() + '：' + lessons.slice(0, 4).join(' · '))
    }
    if (tags.length) {
      const head = this.mode === 'daily' ? '🎯 本卷考点：' : this.mode === 'review' ? '🎯 复习考点：' : '🎯 本关考点：'
      lines.push(head + tags.map(markWeak).join(' · '))
    }
    return lines
  },

  start() {
    if (this.items.length === 0) {
      // 复习空卷是好消息（错题清零），用庆祝态而非报错态展示
      const notice = this.mode === 'review'
      this.setData({ loadNotice: notice, loadError: notice ? '太棒了，错题本已经空啦！' : '该关卡暂无题目' })
      return
    }
    // 本关考点去重（最多 4 个，真实来自题库 tag，不剧透具体题目；与网页版同构）
    const tags = []
    this.items.forEach(function (it) {
      if (it.tag && tags.indexOf(it.tag) < 0) tags.push(it.tag)
    })
    const levelTags = tags.slice(0, 4)
    this.setData({
      ready: true,
      total: this.items.length,
      levelTags: levelTags,
      tipLines: this.buildTipLines(levelTags),
      tipOpen: true,
    })
    this.armExitGuard()
    this.showQuestion(0)
  },

  // 退出二次确认（借鉴聪聪学堂「退出二次确认」）：开考后启用返回拦截，防手滑丢进度；
  // 结算页 redirectTo 前主动解除。基础库不支持时静默跳过（保持原行为）
  armExitGuard() {
    try {
      if (typeof wx.enableAlertBeforeUnload !== 'function') return
      wx.enableAlertBeforeUnload({ message: '退出闯关？本局进度不会保存哦' })
    } catch (e) {}
  },

  disarmExitGuard() {
    try {
      if (typeof wx.disableAlertBeforeUnload !== 'function') return
      wx.disableAlertBeforeUnload({})
    } catch (e) {}
  },

  toggleTip() {
    const open = !this.data.tipOpen
    this.setData({ tipOpen: open })
    // 学习卡展开时暂停首题倒计时（读卡不该吃答题时间），收起后恢复；
    // 仅首题未作答时生效，其余题的学习卡不展示、toggle 不可达
    if (this.data.index === 1 && !this.data.answered && !this._finishing) {
      if (open) {
        this.pauseTimer() // 冻结剩余时间，读卡期间不计时
        this._tipPaused = true
      } else if (this._tipPaused) {
        this._tipPaused = false
        this.startTimer() // 按冻结的剩余毫秒续表
      }
    }
  },

  // 小 toast 队列：wx 同屏只保留一个 toast，任务达成/成就解锁可能同帧连发互相覆盖
  // （Task 5 遗留问题）；这里串行播放，2.1s 一档依次展示，并在页退出时清空
  queueToast(title) {
    const that = this
    if (!this._toastQueue) this._toastQueue = []
    this._toastQueue.push(title)
    if (this._toastPlaying) return
    const play = function () {
      const next = that._toastQueue && that._toastQueue.shift()
      if (!next) {
        that._toastPlaying = false
        return
      }
      that._toastPlaying = true
      wx.showToast({ title: next, icon: 'none', duration: 2000 })
      that._toastTimer = setTimeout(function () { play() }, 2100)
    }
    play()
  },

  clearToastQueue() {
    if (this._toastTimer) {
      clearTimeout(this._toastTimer)
      this._toastTimer = null
    }
    this._toastQueue = []
    this._toastPlaying = false
    // 正在展示的 toast 不随定时器消失（最长再挂 2s）：页退出/切后台时顺手收掉，
    // 避免上一题的成就提示叠在结算页上
    try { wx.hideToast({}) } catch (e) {}
  },

  // 连击里程碑：3/5/10 连击时居中弹出大徽章，弹入→上浮→淡出后自动清理
  showComboMilestone(combo) {
    const that = this
    if (this._comboTimer) clearTimeout(this._comboTimer)
    this.setData({ comboMilestone: combo })
    this._comboTimer = setTimeout(function () {
      that._comboTimer = null
      that.setData({ comboMilestone: null })
    }, 1400)
  },

  showQuestion(i) {
    const q = this.items[i]
    this.currentIndex = i
    this.setData({
      index: i + 1,
      question: q,
      // 选项包成 { i, text }：wx:key 用下标 i，选项文本重复时不撞 key（旧 *this 以文本为 key）
      options: (q.options || []).map(function (t, i) { return { i: i, text: t } }),
      answered: false,
      picked: -1,
      isCorrect: false,
      timeLeft: this.timePerQuestion,
      timePct: 100,
      shake: false,
      feedbackTitle: '',
      petCheerText: '',
    })
    // 首题学习卡默认展开：先读卡，收起时 toggleTip 再启动倒计时
    if (i === 0 && this.data.tipOpen && this.data.tipLines && this.data.tipLines.length > 0) {
      this._tipPaused = true
      this._remainMs = this.timePerQuestion * 1000
      this._deadline = null
      return
    }
    this._tipPaused = false
    this._remainMs = null
    this.startTimer()
  },

  // 宠物应援：有宠物才展示，答对夸奖/答错安慰（与网页版同构）
  petCheerFor(correct) {
    const s = store.getState()
    if (!s.pet) return ''
    return correct ? cheers.petCheer(s.pet.name) : cheers.petComfort(s.pet.name)
  },

  // 答错抖动：500ms 后复位（与网页版 shake 同构）
  playShake() {
    const that = this
    if (this._shakeTimer) clearTimeout(this._shakeTimer)
    this.setData({ shake: true })
    this._shakeTimer = setTimeout(function () {
      that._shakeTimer = null
      that.setData({ shake: false })
    }, 500)
  },

  // 倒计时以 deadline 时间戳为准（旧实现 interval 逐秒 -1：慢机/弹窗漂移，
  // 切后台停表回来还能无限暂停思考）。切后台只停 interval 不停 deadline，
  // 回前台按真实流逝扣减、已超时直接判超时；学习卡暂停走 pauseTimer 冻结剩余，不计流逝
  startTimer() {
    const that = this
    this.stopInterval()
    const remainMs = this._remainMs != null ? this._remainMs : this.timePerQuestion * 1000
    this._remainMs = null
    this._deadline = Date.now() + remainMs
    this.secondTick = 0
    this.timer = setInterval(function () {
      // 学习时长：每秒累计（每 5 秒落一次盘）；任务达成时及时反馈
      that.secondTick++
      const taskRet = store.addTodaySeconds(1)
      if (taskRet) {
        if (taskRet.taskDone === 'minutes') {
          that.queueToast(taskRet.allDone ? '🎉 今日任务全部达成！金币 +' + taskRet.coins : '⏰ 今日任务达成，金币 +' + taskRet.coins)
        }
        if (taskRet.newly && taskRet.newly.length) {
          that.queueToast('🏆 解锁成就：' + taskRet.newly[0].name)
        }
      }
      if (that.secondTick % 5 === 0) store.save()
      that.tickDeadline()
    }, 1000)
  },

  // 按 deadline 刷新剩余秒数；到期判超时。onShow 回前台也走这里立即校准
  tickDeadline() {
    if (!this._deadline || this.data.answered) return
    const leftMs = this._deadline - Date.now()
    if (leftMs <= 0) {
      this.setData({ timeLeft: 0, timePct: 0 })
      this.timeout()
      return
    }
    const left = Math.ceil(leftMs / 1000)
    if (left !== this.data.timeLeft) {
      this.setData({ timeLeft: left, timePct: Math.round((left / this.timePerQuestion) * 100) })
      if (left <= 7) sfx.tick() // 最后 7 秒滴答提示（与网页版一致）
    }
  },

  stopInterval() {
    if (this.timer) {
      clearInterval(this.timer)
      this.timer = null
    }
  },

  // 彻底停表（作答/超时/结算/卸载）：deadline 一并作废
  stopTimer() {
    this.stopInterval()
    this._deadline = null
    this._remainMs = null
  },

  // 学习卡暂停：冻结剩余毫秒，恢复时 startTimer 按剩余续表（暂停期间不计流逝）
  pauseTimer() {
    if (this._deadline) this._remainMs = Math.max(0, this._deadline - Date.now())
    this.stopInterval()
    this._deadline = null
  },

  onUnload() {
    this._gone = true
    this.stopTimer()
    this.clearToastQueue()
    if (this._comboTimer) {
      clearTimeout(this._comboTimer)
      this._comboTimer = null
    }
    if (this._shakeTimer) {
      clearTimeout(this._shakeTimer)
      this._shakeTimer = null
    }
    store.flushSave()
  },

  onHide() {
    // 切后台只停 interval 防补偿连跳，deadline 不停：回前台按真实流逝校准（见 onShow），
    // 不能靠切后台无限暂停思考
    this.stopInterval()
    this.clearToastQueue()
    if (this._comboTimer) {
      clearTimeout(this._comboTimer)
      this._comboTimer = null
    }
    if (this._shakeTimer) {
      clearTimeout(this._shakeTimer)
      this._shakeTimer = null
    }
    store.flushSave() // 退后台关键节点：防抖窗口内的进度立即落盘
  },

  onShow() {
    // 仅在答题中恢复倒计时（onLoad 后首次 onShow 时 ready 尚为 false，已作答/结算态无需计时；
    // 学习卡暂停中/结算跳转中不续表，避免后台切回把已暂停或已结束的倒计时复活）
    if (!this.data.ready || this.data.answered || this.timer || this._finishing || this._tipPaused) return
    if (this._deadline) {
      // 后台流逝真实扣减：先校准一次（可能直接超时），未超时再按剩余续 interval
      const remainMs = this._deadline - Date.now()
      if (remainMs <= 0) {
        this.setData({ timeLeft: 0, timePct: 0 })
        this.timeout()
        return
      }
      this._remainMs = remainMs
    }
    this.startTimer()
  },

  // 本局答错考点去重记录（结算页薄弱回顾用；超时同样算答错）
  trackWrongTag() {
    const tag = this.data.question && this.data.question.tag
    if (tag && this.wrongTags.indexOf(tag) < 0) this.wrongTags.push(tag)
  },

  pick(e) {
    if (this.data.answered) return
    const picked = Number(e.currentTarget.dataset.idx)
    this.stopTimer()
    const correct = picked === this.data.question.answer
    const combo = correct ? this.data.combo + 1 : 0
    // 金币展示口径：闯关模式答对过程奖励只作过程展示（关卡结算另有 coinForLevel 入账）；
    // 复习模式答对不入账答题金币，只展示真实入账的「消灭错题 +2」（store.removeWrong 已即时入账，
    // finish 不再重复入账，见 finish 注释），避免展示与「我的」页余额对不上
    const coins = correct && this.mode !== 'review' ? store.coinForAnswer(combo) : 0
    // 复习模式不扣命（借鉴聪聪学堂「错题复习不扣爱心且奖励经验值」）：
    // 复习是巩固不是惩罚，让孩子完整刷完复习题；普通关/每日挑战保持 3 命规则不变
    const lives = correct || this.mode === 'review' ? this.data.lives : this.data.lives - 1
    const wrongCount = correct ? this.data.wrongCount : this.data.wrongCount + 1

    const answerRet = store.recordAnswer(this.data.question, correct, this.mode === 'review')
    let comboAchievement = null
    if (correct && combo === 5) {
      const granted = store.grantCombo(5)
      if (granted) comboAchievement = granted
    }
    let clearedNewly = []
    let clearCoins = 0
    if (this.mode === 'review' && correct) {
      // 消灭错题：返回本次新解锁成就（如 clear10 错题克星），与连击成就一样当场提示，
      // 否则只能等到下次打开「我的」页才看得到；消灭同时 +2 金币（store.WRONG_CLEAR_COINS），
      // 计入本次反馈的 coinsEarned 一起展示。仅该题确在错题本里（真消灭）才计：
      // 云档残留的孤儿快照（有快照无计数）removeWrong 返回空、不入账，展示也不应虚报 +2
      const wasWrong = this.data.question.id in store.getState().wrongBook
      clearedNewly = store.removeWrong(this.data.question.id) || []
      clearCoins = wasWrong ? store.WRONG_CLEAR_COINS || 0 : 0
    }

    this.setData({
      answered: true,
      picked: picked,
      isCorrect: correct,
      combo: combo,
      coinsEarned: this.data.coinsEarned + coins + clearCoins,
      lives: lives,
      wrongCount: wrongCount,
      correctCount: correct ? this.data.correctCount + 1 : this.data.correctCount,
      comboAchievement: comboAchievement,
      // 随机反馈标题（答对夸奖/答错安慰，借鉴聪聪学堂 FeedbackPanel）+ 宠物应援
      feedbackTitle: correct ? cheers.praise(combo) : cheers.comfort(),
      petCheerText: this.petCheerFor(correct),
      petFace: cheers.petFace(store.getState().pet && store.getState().pet.kind),
    })
    if (!correct) {
      this.playShake()
      this.trackWrongTag()
    }
    if (correct && (combo === 3 || combo === 5 || combo === 10)) this.showComboMilestone(combo)
    // 音效：连击 3 次以上用连击音，答对用正确音，答错用错误音（与网页版一致）
    if (correct) {
      if (combo >= 3) sfx.combo()
      else sfx.correct()
    } else {
      sfx.wrong()
    }
    if (comboAchievement) {
      this.queueToast('🏆 解锁成就：' + comboAchievement.name)
    }
    if (clearedNewly.length) {
      this.queueToast('🏆 解锁成就：' + clearedNewly[0].name)
    }
    // 复习任务达成提示（此前 recordAnswer 返回值未消费，达成无提示）；全部达成时升级为庆祝文案
    if (answerRet && answerRet.allDone) {
      this.queueToast('🎉 今日任务全部达成！金币 +' + store.TASK_REWARDS.review)
    } else if (answerRet && answerRet.reviewDone) {
      this.queueToast('📕 复习任务达成，金币 +' + store.TASK_REWARDS.review)
    }
  },

  timeout() {
    if (this.data.answered) return
    this.stopTimer()
    // 复习模式不扣命（与 pick 同构；超时同样只记答错不扣红心）
    const lives = this.mode === 'review' ? this.data.lives : this.data.lives - 1
    const wrongCount = this.data.wrongCount + 1
    store.recordAnswer(this.data.question, false, this.mode === 'review')
    this.setData({
      answered: true,
      picked: -1,
      isCorrect: false,
      combo: 0,
      lives: lives,
      wrongCount: wrongCount,
      feedbackTitle: '⏰ 时间到！',
      petCheerText: this.petCheerFor(false),
      petFace: cheers.petFace(store.getState().pet && store.getState().pet.kind),
    })
    this.trackWrongTag()
    this.playShake()
    sfx.wrong()
  },

  next() {
    // 防连点：未作答时「下一题」不应推进（慢机子上解析卡的按钮还会残上一层帧，
    // 连点两次会跳过一题——该题既不计分也不入错题，结算对不上数）
    if (!this.data.answered) return
    const isLast = this.currentIndex >= this.items.length - 1
    // 复习模式无生命限制，永远走完整卷（普通关/每日挑战仍按 3 命判定）
    const dead = this.data.lives <= 0 && this.mode !== 'review'
    if (!isLast && !dead) {
      this.showQuestion(this.currentIndex + 1)
      return
    }
    this.finish(dead)
  },

  finish(dead) {
    // 双击防重：「下一题/查看结果」在末题被快速连点两次时会两次进入结算，
    // 金币/关卡进度/宠物经验会重复入账；redirectTo 之前先占位，二次调用直接忽略
    if (this._finishing) return
    this._finishing = true
    this.stopTimer()
    this.disarmExitGuard()
    // 实际答对数：逐题累计（生命耗尽提前结束时未作答的题不算答对，与网页版 correctCount 同构）
    const correctCount = this.data.correctCount
    let stars = 0
    let levelBonus = 0
    let taskCoins = 0
    let newly = []
    let allDone = false
    let finalCoins = 0
    const s = store.getState()

    if (dead) {
      // 挑战失败：本局答题金币减半后入账
      finalCoins = Math.floor(this.data.coinsEarned / 2)
      s.coins += finalCoins
    } else if (this.mode === 'review') {
      // 复习按答对率定星（错多 0 星未通过），不用 starsForWrong 的恒 ≥1 星口径
      stars = store.starsForReview(correctCount, correctCount + this.data.wrongCount)
      finalCoins = this.data.coinsEarned
    } else {
      stars = store.starsForWrong(this.data.wrongCount)
      if (this.mode === 'level') {
        levelBonus = store.coinForLevel(stars)
        const r = store.finishLevel(this.subjectId + ':' + this.unitId, stars) // 内部已加每日任务金币
        taskCoins = r.taskCoins
        newly = r.newly || []
        allDone = r.allDone
      } else if (this.mode === 'daily') {
        // 每日挑战完成计入「闯关」每日任务（此前不计任务、taskCoins 恒 0）
        const r = store.finishDaily()
        taskCoins = r.taskCoins
        newly = r.newly || []
        allDone = r.allDone
      }
      finalCoins = this.data.coinsEarned + levelBonus
      // 复习模式：消灭错题的 +2 已在 pick() 内由 store.removeWrong 即时入账，coinsEarned
      // 仅是过程展示；此处若再入账就等于每题双付（+4），且与「我的」页余额对不上
      if (this.mode !== 'review') s.coins += finalCoins
    }

    // 宠物经验：与金币同处结算，保证展示与发放一致（升级/剧情事件由结算页弹窗消费）
    let petExp = 0
    let petName = ''
    if (s.pet) {
      petName = s.pet.name
      if (dead) petExp = this.mode === 'review' ? 0 : pet.PET_EXP.failComfort
      else if (this.mode === 'level') petExp = pet.petExpForLevelStars(stars)
      else if (this.mode === 'daily') petExp = pet.PET_EXP.daily
      else if (this.mode === 'review') {
        // 复习宠物经验按答对率比例发放（全对满额，错多只给零头，0 答对不发）
        const answered = correctCount + this.data.wrongCount
        petExp = answered > 0 ? Math.round((pet.PET_EXP.review * correctCount) / answered) : 0
      }
    }
    if (petExp > 0) store.grantPetExp(petExp)

    store.flushSave() // 结算关键节点：金币/星级/任务立即落盘，不等防抖窗口

    // 金币入账后再补一次成就检查：finishLevel 内的检查发生在金币入账前，
    // 本局攒金类成就（小富翁/大富翁）可能恰好达标，不补查要等下一次动作才解锁；
    // 与 finishLevel 已返回的 newly 按 id 去重合并后传给结算页展示
    const moreNewly = store.refreshAchievements()
    if (moreNewly.length) {
      const seen = {}
      const merged = []
      newly.concat(moreNewly).forEach(function (a) {
        if (!seen[a.id]) {
          seen[a.id] = true
          merged.push(a)
        }
      })
      newly = merged
    }

    const passed = !dead && stars > 0
    wx.redirectTo({
      url:
        '/pages/result/index?mode=' +
        this.mode +
        '&passed=' +
        (passed ? 1 : 0) +
        '&stars=' +
        stars +
        '&total=' +
        this.data.total +
        '&correct=' +
        correctCount +
        '&finalCoins=' +
        finalCoins +
        '&levelBonus=' +
        levelBonus +
        '&taskCoins=' +
        taskCoins +
        '&name=' +
        encodeURIComponent(this.data.subjectName) +
        '&unit=' +
        // 真实单元名（旧实现传最后一题的考点 tag，结算页副标题张冠李戴）
        encodeURIComponent(
          this.mode === 'level'
            ? (this.unitMeta && (this.unitMeta.name || this.unitMeta.title)) || (this.titles || {})[this.mode] || ''
            : (this.titles || {})[this.mode] || ''
        ) +
        '&wrongTags=' +
        encodeURIComponent(this.wrongTags.slice(0, 3).join('、')) +
        '&newly=' +
        encodeURIComponent(newly.map(function (a) { return a.name }).join('、')) +
        '&allDone=' +
        (allDone ? 1 : 0) +
        '&petExp=' +
        petExp +
        '&petName=' +
        encodeURIComponent(petName),
    })
  },

  // 加载失败态的返回按钮：未开考无进度可谈，直接返回上一页，不弹确认弹窗
  back() {
    wx.navigateBack()
  },
})
