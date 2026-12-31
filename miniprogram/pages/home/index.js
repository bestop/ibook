// 首页：科目岛选择（数据来自网页端 manifest）
const api = require('../../utils/api')
const store = require('../../utils/store')
const sfx = require('../../utils/sfx')
const GRADE_LABELS = ['一年级', '二年级', '三年级', '四年级', '五年级', '六年级']
const TERM_LABELS = ['上册', '下册']
const PUBLISHER_OPTIONS = [
  { key: 'all', label: '全部版本' },
  { key: 'rj', label: '人教版' },
  { key: 'she', label: '沪教版' },
  { key: 'bs', label: '北师大版' },
  { key: 'sj', label: '苏教版' },
  { key: 'wy', label: '外研版' },
]


Page({
  data: {
    loading: true,
    error: '',
    gradeLabels: GRADE_LABELS,
    termLabels: TERM_LABELS,
    publisherLabels: PUBLISHER_OPTIONS.map(function (o) { return o.label }),
    gradeIndex: 4,
    termIndex: 0,
    pubIndex: 0,
    subjects: [],
    coins: 0,
    stars: 0,
    streak: 0,
    wrongCount: 0,
    todaySeconds: 0,
    todayMinutes: 0,
    goalSeconds: store.DAILY_GOAL_SECONDS,
    minutePct: 0,
    // 今日任务状态（首页不再展示任务胶囊，仅用 allTasksDone 触发达成庆祝；复习任务已按需求移除）
    dailyDone: { level: false, minutes: false, review: false },
  },

  onLoad() {
    this.bootstrap()
  },

  onShow() {
    this.refreshStats()
    if (getApp().globalData.manifest) this.applyFilter()
  },

  // 转发给好友/群（右上角菜单与首页分享按钮共用）
  onShareAppMessage() {
    sfx.click()
    return {
      title: '童学冒险岛：一至六年级语数英闯关，越玩越聪明！',
      path: '/pages/home/index',
    }
  },

  // 分享到朋友圈（右上角菜单）
  onShareTimeline() {
    return {
      title: '发现宝藏学习小程序：童学冒险岛，闯关赢金币学语数英！',
    }
  },

  bootstrap() {
    const that = this
    const saved = store.getState().textbook
    this.setData({
      gradeIndex: Math.min(5, Math.max(0, saved.gradeNum - 1)),
      termIndex: saved.term === 'b' ? 1 : 0,
      pubIndex: Math.max(0, PUBLISHER_OPTIONS.findIndex(function (o) { return o.key === saved.publisher })),
    })
    this.setData({ loading: true, error: '' })
    getApp()
      .loadManifest()
      .then(function () {
        store.setSubjects(getApp().globalData.manifest.subjects)
        that.setData({ loading: false })
        that.applyFilter()
      })
      .catch(function (err) {
        const cached = api.getCachedManifest()
        if (cached) {
          getApp().globalData.manifest = cached
          store.setSubjects(cached.subjects)
          that.setData({ loading: false })
          that.applyFilter()
        } else {
          that.setData({ loading: false, error: err.message || '加载失败' })
        }
      })
  },

  retry() {
    this.bootstrap()
  },

  refreshStats() {
    const s = store.getState()
    const wrongCount = Object.keys(s.wrongBook).length
    this.setData({
      coins: s.coins,
      stars: store.totalStars(),
      streak: s.streak,
      wrongCount: wrongCount,
      todaySeconds: s.todaySeconds,
      todayMinutes: Math.floor(s.todaySeconds / 60),
      minutePct: Math.min(100, Math.round((s.todaySeconds / store.DAILY_GOAL_SECONDS) * 100)),
      // 今日任务状态（与个人页同源；首页展示「闯关 + 20 分钟」双达标即庆祝）
      dailyDone: s.dailyDone,
      allTasksDone: !!(s.dailyDone && s.dailyDone.level && s.dailyDone.minutes),
    })
  },

  // 状态胶囊快捷入口：与 Dock 同款跳转语义（redirectTo 保持栈深一致）
  onChipTap(e) {
    sfx.click()
    wx.redirectTo({ url: e.currentTarget.dataset.url })
  },

  // 学习中心入口：错题本是 tab 页用 redirectTo 保持栈深一致，其余新页面 navigateTo
  goHub(e) {
    sfx.click()
    const url = e.currentTarget.dataset.url
    if (url.indexOf('/pages/wrongbook/index') >= 0) wx.redirectTo({ url: url })
    else wx.navigateTo({ url: url })
  },

  onPickGrade(e) {
    sfx.click()
    this.data.gradeIndex = Number(e.detail.value)
    this.applyFilter()
  },
  onPickTerm(e) {
    sfx.click()
    this.data.termIndex = Number(e.detail.value)
    this.applyFilter()
  },
  onPickPublisher(e) {
    sfx.click()
    this.data.pubIndex = Number(e.detail.value)
    this.applyFilter()
  },

  // 年级 + 册别 + 出版社 → 科目岛列表（与网页版 subjectsFor 同语义）
  applyFilter() {
    const manifest = getApp().globalData.manifest
    if (!manifest) return
    const gi = this.data.gradeIndex
    const ti = this.data.termIndex
    const pi = this.data.pubIndex
    const gradeNum = gi + 1
    const term = ti === 1 ? 'b' : 'a'
    const publisher = PUBLISHER_OPTIONS[pi].key
    store.setTextbook({ gradeNum: gradeNum, term: term, publisher: publisher })
    const subjects = manifest.subjects.filter(function (s) {
      if (s.gradeNum !== gradeNum || s.term !== term) return false
      if (publisher === 'all') return true
      if (publisher === 'rj') return s.publisherKey === 'rj' || s.publisherKey === 'rj54'
      return s.publisherKey === publisher
    }).map(function (s) {
      // 瘦身：只传 wxml 实际渲染字段，整科对象（含 units 元数据数组）不进 data；
      // 学科岛图标随科目 emoji 裸直出（全站去芯片后无需按学科派发色调类）
      return {
        id: s.id,
        name: s.name,
        grade: s.grade,
        emoji: s.emoji,
        badge: s.badge || '',
        publisher: s.publisher || '',
        tagline: s.tagline || '',
      }
    })
    // 不再顺带 refreshStats：筛选变化不改变金币/星星等统计，onShow 已统一刷新一次，
    // 旧实现 onShow 里 applyFilter+refreshStats 叠加调用、统计 setData 两遍
    this.setData({ gradeIndex: gi, termIndex: ti, pubIndex: pi, subjects: subjects })
  },

  openSubject(e) {
    sfx.click()
    const id = e.currentTarget.dataset.id
    const name = e.currentTarget.dataset.name
    wx.navigateTo({ url: '/pages/map/index?subjectId=' + id + '&name=' + encodeURIComponent(name) })
  },
})
