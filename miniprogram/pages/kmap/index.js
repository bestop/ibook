// 知识地图：学科切换 + 单元知识树（考点掌握状态）+ AI 推荐补漏
// 考点掌握度来自 store.kpStats（真实答题记录）；题库按科目懒加载并缓存
const api = require('../../utils/api')
const store = require('../../utils/store')
const insight = require('../../utils/insight')
const sfx = require('../../utils/sfx')

Page({
  data: {
    subjects: [],
    activeIndex: 0,
    subject: null,
    loading: true,
    error: '',
    units: [],
    recommend: null,
    // 学科/单元总览（参考图「同步学习」：学习进度、当前单元、每单元考点掌握数）
    masteredCount: 0,
    totalTags: 0,
    progressPct: 0,
    completedUnits: 0,
    totalUnits: 0,
    currentUnitName: '',
  },

  onLoad() {
    this._gone = false
    this.banks = {} // 科目 id -> bank（会话内缓存，切学科不重复请求）
  },

  onUnload() {
    this._gone = true
  },

  onShow() {
    this.init()
  },

  init() {
    const manifest = getApp().globalData.manifest
    if (!manifest) {
      this.setData({ loading: false, error: '内容加载失败，请回首页重新进入' })
      return
    }
    const s = store.getState()
    const all = insight.subjectsForTextbook(manifest, s.textbook)
    // 同一学科可能有多个出版社版本：标签按学科名去重，取第一个版本
    const seen = {}
    const tabs = []
    all.forEach(function (sub) {
      if (seen[sub.name]) return
      seen[sub.name] = true
      tabs.push(sub)
    })
    if (tabs.length === 0) {
      this.setData({ loading: false, error: '这个教材组合下暂无科目', subjects: [], subject: null, units: [] })
      return
    }
    const activeIndex = Math.min(Math.max(0, this.data.activeIndex), tabs.length - 1)
    // 瘦身：整科对象（含 units）只存实例变量供逻辑用，data.subjects 只传页签渲染字段
    this._tabs = tabs
    this.setData({
      subjects: tabs.map(function (sub) { return { id: sub.id, name: sub.name, emoji: sub.emoji } }),
      activeIndex: activeIndex,
    })
    this.loadBank(tabs[activeIndex])
  },

  loadBank(subject) {
    const that = this
    if (!subject) return
    // 请求序号：每次加载（含命中缓存的同步渲染）都推进，慢响应回来时序号已过期则丢弃——
    // 否则快速切页签时旧科目的题库晚到，会把新页签的标题下渲染成旧科目的知识树
    const seq = (this._loadSeq = (this._loadSeq || 0) + 1)
    this._subject = subject
    // data.subject 瘦身为 wxml 渲染字段（grade/name），整科对象走 this._subject
    this.setData({ loading: true, error: '', subject: { id: subject.id, grade: subject.grade, name: subject.name }, units: [] })
    const manifest = getApp().globalData.manifest
    if (this.banks[subject.id]) {
      this.render(subject, this.banks[subject.id])
      return
    }
    api
      .getBank(subject.id, subject.version || manifest.version)
      .then(function (bank) {
        if (that._gone || seq !== that._loadSeq) return // 卸载/慢响应守卫
        that.banks[subject.id] = bank
        that.render(subject, bank)
      })
      .catch(function (err) {
        if (that._gone || seq !== that._loadSeq) return
        that.setData({ loading: false, error: err.message || '题库加载失败' })
      })
  },

  render(subject, bank) {
    const s = store.getState()
    const units = insight.buildKmap(bank, s.kpStats, subject.id)
    // 已解锁的最远单元下标：AI 推荐只挑已解锁单元里的薄弱点
    let unlockedIndex = 0
    units.forEach(function (u, i) {
      if (store.isUnitUnlocked(subject, i)) unlockedIndex = i
      else u.locked = true // 预计算锁定态：WXML 按钮切「🔒 通关上一单元解锁」灰样式
    })
    const recommend = insight.kmapRecommend(units, unlockedIndex)
    // 学科总览：考点掌握数 / 已通关单元 / 当前学习单元
    let masteredCount = 0
    let totalTags = 0
    let completedUnits = 0
    let currentUnitName = ''
    units.forEach(function (u, i) {
      masteredCount += u.mastered
      totalTags += u.total
      const p = s.levels[subject.id + ':' + u.id]
      if (p && p.completed) completedUnits++
      if (!currentUnitName && store.isUnitUnlocked(subject, i) && (!p || !p.completed)) currentUnitName = u.name
    })
    if (!currentUnitName && units.length > 0) currentUnitName = units[units.length - 1].name
    const progressPct = totalTags > 0 ? Math.round((masteredCount / totalTags) * 100) : 0
    this.setData({
      loading: false,
      error: '',
      units: units,
      recommend: recommend,
      masteredCount: masteredCount,
      totalTags: totalTags,
      progressPct: progressPct,
      completedUnits: completedUnits,
      totalUnits: units.length,
      currentUnitName: currentUnitName,
    })
  },

  pickSubject(e) {
    const index = Number(e.currentTarget.dataset.index)
    if (index === this.data.activeIndex) return
    sfx.click()
    this.setData({ activeIndex: index })
    this.loadBank((this._tabs || [])[index])
  },

  // 点考点 / 点「练习本单元」/ AI 推荐按钮统一走这里：校验关卡解锁后进入该单元闯关
  startUnitByIndex(index, unitId) {
    const subject = this._subject
    if (!subject) return
    if (!store.isUnitUnlocked(subject, index)) {
      wx.showToast({ title: '先通过上一关，才能练这个单元哦', icon: 'none' })
      return
    }
    sfx.click()
    const name = (subject.grade || '') + (subject.name || '')
    wx.navigateTo({
      url:
        '/pages/quiz/index?subjectId=' +
        encodeURIComponent(subject.id) +
        '&unitId=' +
        encodeURIComponent(unitId) +
        '&mode=level&name=' +
        encodeURIComponent(name),
    })
  },

  startUnit(e) {
    this.startUnitByIndex(Number(e.currentTarget.dataset.index), e.currentTarget.dataset.unit)
  },

  startRecommend() {
    const r = this.data.recommend
    if (!r) return
    this.startUnitByIndex(r.unitIndex, r.unitId)
  },
})
