// 举一反三：从一道错题出发 → 原题 + AI 分析 + 基础巩固/同类变式/进阶挑战三题
// 只进学情统计（recordPracticeAnswer），不写错题本、不动 SRS 盒位；完成一次计入每日任务
const api = require('../../utils/api')
const store = require('../../utils/store')
const quiz = require('../../utils/quiz')
const insight = require('../../utils/insight')
const sfx = require('../../utils/sfx')

Page({
  data: {
    empty: false,
    emptyText: '',
    loading: true,
    loadError: '',
    fromWrong: true,
    tag: '',
    subjectLabel: '',
    snap: null,
    answerText: '',
    analysis: '',
    causeLabel: '',
    practices: [],
    submitted: false,
    correctCount: 0,
    coinsEarned: 0,
    resultText: '',
    // AI 学习助手（借鉴参考图：逐步提示 / 换一种方法讲 / 我再想想）
    tutorName: '豆豆',
    tutorEmoji: '🐶',
    hintText: '',
  },

  onLoad(options) {
    this.qid = options.qid || ''
    this.tag = options.tag ? decodeURIComponent(options.tag) : ''
    this.subjectId = options.subjectId || ''
    this.unitId = options.unitId || ''
    this._recorded = false
    this._gone = false
    this.boot()
  },

  onUnload() {
    this._gone = true
    if (this._achTimer) {
      clearTimeout(this._achTimer)
      this._achTimer = null
    }
  },

  boot() {
    // 重进/重试（retry 调 boot）必须重置记录与提交态：否则第二轮练习
    // _recorded 残留 true 不再记学情、submitted 残留 true 无法再提交
    this._recorded = false
    this._gone = false
    if (this.data.submitted) this.setData({ submitted: false })
    const s = store.getState()
    let snap = this.qid ? s.wrongSnaps[this.qid] : null
    let fromWrong = !!snap
    // 1) 优先按 qid；2) 按考点在错题本里找；3) 取复习顺序第一题
    if (!snap && this.tag) {
      // 按考点在错题本里找原题：学情建议入口带 subjectId/unitId，优先同学科同单元，
      // 其次同学科，最后才任意命中——避免同名考点（如不同年级都有「加法」）抓到别的学科的题
      const qids = Object.keys(s.wrongSnaps)
      const wantedSubject = this.subjectId
      const wantedUnit = this.unitId
      const tiers = [
        function (sn) { return !!(wantedSubject && wantedUnit && sn.subjectId === wantedSubject && sn.unitId === wantedUnit) },
        function (sn) { return !!(wantedSubject && sn.subjectId === wantedSubject) },
        function () { return true },
      ]
      for (let t = 0; t < tiers.length && !snap; t++) {
        for (let i = 0; i < qids.length; i++) {
          const sn = s.wrongSnaps[qids[i]]
          if (sn && sn.tag === this.tag && tiers[t](sn)) {
            this.qid = qids[i]
            snap = sn
            fromWrong = true
            break
          }
        }
      }
    }
    if (!snap && !this.tag) {
      const qids = Object.keys(s.wrongSnaps)
      if (qids.length > 0) {
        const list = qids.map(function (qid) {
          const sn = s.wrongSnaps[qid]
          return Object.assign({}, sn, {
            qid: qid,
            _box: quiz.srsBoxOf(sn.box),
            _nextReviewAt: sn.nextReviewAt || '',
            _lastWrongAt: sn.lastWrongAt || '',
            _count: s.wrongBook[qid] || 0,
          })
        })
        const sorted = quiz.srsSortList(list, quiz.srsToday())
        if (sorted.length > 0) {
          this.qid = sorted[0].qid
          snap = s.wrongSnaps[this.qid]
          fromWrong = true
        }
      }
    }
    if (!snap && !this.tag) {
      this.setData({
        empty: true,
        loading: false,
        emptyText: '错题本还是空的，先去闯关收集错题吧！',
      })
      return
    }
    const subjectId = snap ? snap.subjectId : this.subjectId
    if (!subjectId) {
      this.setData({
        empty: true,
        loading: false,
        emptyText: '没有找到对应的题目，先去错题本看看吧',
      })
      return
    }
    this.setData({ empty: false, loading: true, loadError: '', practices: [], submitted: false, resultText: '' })
    const manifest = getApp().globalData.manifest
    if (!manifest) {
      this.setData({ loading: false, loadError: '内容加载失败，请回首页重新进入' })
      return
    }
    const that = this
    // 科目级题库版本号：命中缓存用（manifest 无 version 字段时退回全库 version，旧行为）
    const subjects = (manifest && manifest.subjects) || []
    const sub = subjects.find(function (s) { return s.id === subjectId })
    api
      .getBank(subjectId, (sub && sub.version) || manifest.version)
      .then(function (bank) {
        if (that._gone) return // 卸载后晚到响应丢弃，不对已销毁页面 setData
        that.render(snap, bank, subjectId, fromWrong)
      })
      .catch(function (err) {
        if (that._gone) return
        // 题库失败：若已有错题原题，仍展示原题 + AI 分析（不展示练习题）
        if (snap) {
          that.setData({
            loading: false,
            loadError: err.message || '题库加载失败',
            fromWrong: true,
            tag: snap.tag || that.tag,
            subjectLabel: that.subjectName(snap.subjectId),
            snap: snap,
            answerText: that.answerOf(snap),
            analysis: insight.buildAnalysis(snap),
            causeLabel: insight.causeLabel(snap.cause),
            practices: [],
          })
          that.initTutor(snap)
        } else {
          that.setData({ loading: false, loadError: err.message || '题库加载失败' })
        }
      })
  },

  render(snap, bank, subjectId, fromWrong) {
    // 从学情建议进入（无 qid）且错题本没有该考点：从题库挑一道同考点题作为练习原题
    if (!snap) {
      const wantedTag = this.tag
      let picked = null
      let pickedUnit = ''
      // 学情建议入口带 unitId：先在建议单元里挑，挑不到再全库找（同单元题更贴近课堂进度）
      const units = (bank.units || []).slice()
      if (this.unitId) {
        const at = units.findIndex(function (u) { return u.id === this.unitId }, this)
        if (at > 0) units.unshift(units.splice(at, 1)[0])
      }
      units.forEach(function (u) {
        if (picked) return
        ;(u.questions || []).forEach(function (q) {
          if (!picked && q.tag === wantedTag) {
            picked = q
            pickedUnit = u.id
          }
        })
      })
      if (!picked) {
        this.setData({ empty: true, loading: false, emptyText: '这个考点暂时没有可练习的题目' })
        return
      }
      snap = Object.assign({}, picked, { subjectId: subjectId, unitId: pickedUnit })
      // 挑出的题作为「原题」（答案已在原题卡展示）：必须从练习池排除，否则它必然成为
      // 「基础巩固」首题——孩子照抄答案必对，recordPracticeAnswer 还会把这次伪正确写进学情
      this.qid = picked.id
      fromWrong = false
    }
    const practices = insight
      .pickVariantQuestions(bank, snap, this.qid)
      .map(function (p) {
        const prepared = quiz.prepare(p.q, snap.subjectId, p.unitId)
        return {
          id: p.q.id,
          label: p.label,
          emoji: p.emoji,
          unitName: p.unitName,
          unitId: p.unitId,
          tag: p.q.tag || snap.tag,
          q: prepared.q,
          options: prepared.options,
          answer: prepared.answer,
          explain: p.q.explain || '',
          picked: -1,
          submitted: false,
        }
      })
    this.setData({
      loading: false,
      loadError: '',
      // 练习池为空（如单元仅一道题、排除原题后无题可练）：页面只剩原题与 AI 卡，给出说明而非空白
      noPractice: practices.length === 0,
      fromWrong: fromWrong,
      tag: snap.tag || this.tag,
      subjectLabel: this.subjectName(snap.subjectId),
      snap: snap,
      answerText: this.answerOf(snap),
      analysis: insight.buildAnalysis(snap),
      causeLabel: insight.causeLabel(snap.cause),
      practices: practices,
      submitted: false,
      correctCount: 0,
      coinsEarned: 0,
      resultText: '',
    })
    this.initTutor(snap)
  },

  // AI 学习助手：根据考点 / 错因 / 解析生成三级渐进提示（本地规则，不联网）
  initTutor(snap) {
    const s = store.getState()
    const p = s.pet
    this._hints = this.buildHints(snap)
    this._hintLevel = 0
    this.setData({
      tutorName: p && p.name ? p.name : '豆豆',
      tutorEmoji: p && p.kind === 'cat' ? '🐱' : '🐶',
      hintText: '别急，先想一想这道题考什么？点下面的按钮，我一步步提示你。',
    })
  },

  buildHints(snap) {
    const tag = snap && snap.tag ? snap.tag : '这个知识点'
    const cause = snap && snap.cause
    const explain = snap && snap.explain ? snap.explain : ''
    const method =
      cause === 'calc'
        ? '计算题最容易错在进位和退位，先列竖式，一步一步来。'
        : cause === 'read'
          ? '先读题，弄清楚问的是什么，再动笔。'
          : cause === 'concept'
            ? '先回想「' + tag + '」的定义，用自己的话说一遍。'
            : '先回想课本里「' + tag + '」的方法，再套到这道题上。'
    return [
      '先找关键词：这道题考的是「' + tag + '」。把题目里的数字和条件圈出来。',
      method,
      explain ? '解析思路：' + explain : '把步骤写出来，每一步都检查一遍。',
    ]
  },

  askHint() {
    if (!this._hints || this._hints.length === 0) return
    if (this._hintLevel >= this._hints.length) {
      wx.showToast({ title: '提示都给你啦，试着自己算一算！', icon: 'none' })
      return
    }
    sfx.click()
    this._hintLevel += 1
    this.setData({ hintText: this._hints[this._hintLevel - 1] })
  },

  askAnother() {
    if (!this._hints || this._hints.length === 0) return
    sfx.click()
    const tag = this.data.tag || '这个知识点'
    this.setData({
      hintText:
        '换个角度想：这道题的关键是「' +
        tag +
        '」。先回忆课本里的例题，再对照这道题的条件，看看能不能用同样的方法。',
    })
  },

  thinkAgain() {
    sfx.click()
    this._hintLevel = 0
    this.setData({ hintText: '好，不着急。想好了再选，我陪着你。' })
  },

  answerOf(snap) {
    return snap && snap.options && snap.options[snap.answer] != null ? snap.options[snap.answer] : ''
  },

  subjectName(subjectId) {
    const manifest = getApp().globalData.manifest
    if (!manifest || !manifest.subjects) return subjectId || ''
    const sub = manifest.subjects.find(function (x) { return x.id === subjectId })
    return sub ? (sub.grade || '') + (sub.name || '') : subjectId
  },

  pickOption(e) {
    if (this.data.submitted) return
    const pi = Number(e.currentTarget.dataset.pi)
    const oi = Number(e.currentTarget.dataset.oi)
    const p = this.data.practices[pi]
    if (!p || p.submitted) return
    sfx.click()
    this.setData({ ['practices[' + pi + '].picked']: oi })
  },

  submit() {
    if (this.data.submitted) return
    const ps = this.data.practices
    if (ps.length === 0) return
    const unanswered = ps.filter(function (p) { return p.picked < 0 }).length
    if (unanswered > 0) {
      wx.showToast({ title: '还有 ' + unanswered + ' 题没选哦', icon: 'none' })
      return
    }
    let correct = 0
    const next = ps.map(function (p) {
      const ok = p.picked === p.answer
      if (ok) correct++
      return Object.assign({}, p, { submitted: true })
    })
    // 每题只记录一次（重复点提交不会重复计入统计）
    if (!this._recorded) {
      this._recorded = true
      const snap = this.data.snap
      ps.forEach(function (p) {
        store.recordPracticeAnswer(
          { subjectId: snap.subjectId, unitId: p.unitId, tag: p.tag },
          p.picked === p.answer
        )
      })
    }
    const ret = store.finishVariant(correct)
    this.setData({
      practices: next,
      submitted: true,
      correctCount: correct,
      coinsEarned: ret.coins,
      resultText: '答对 ' + correct + '/' + ps.length + ' 题 · 金币 +' + ret.coins + (ret.taskDone ? ' · 今日任务达成！' : ''),
    })
    if (correct === ps.length) sfx.win()
    else if (correct > 0) sfx.coin()
    else sfx.wrong()
    wx.showToast({ title: this.data.resultText, icon: 'none', duration: 2500 })
    if (ret.newly && ret.newly.length) {
      const that = this
      if (this._achTimer) clearTimeout(this._achTimer)
      this._achTimer = setTimeout(function () {
        that._achTimer = null
        if (that._gone) return
        wx.showToast({ title: '🏆 解锁成就：' + ret.newly[0].name, icon: 'none' })
      }, 2600)
    }
  },

  retry() {
    this.boot()
  },

  goWrongbook() {
    sfx.click()
    wx.redirectTo({ url: '/pages/wrongbook/index' })
  },

  goHome() {
    sfx.click()
    wx.redirectTo({ url: '/pages/home/index' })
  },
})
