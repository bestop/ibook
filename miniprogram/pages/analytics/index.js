// 学情分析：正确率 / 本周进度 / 近四周趋势 / 学科进度 / 错因分布 / 薄弱考点 / AI 建议
// 数据全部来自本地真实答题记录（store.dayAccuracy / kpStats / wrongSnaps），无示例数字
const store = require('../../utils/store')
const insight = require('../../utils/insight')
const sfx = require('../../utils/sfx')

Page({
  data: {
    empty: true,
    accuracyText: '—',
    totalAnswers: 0,
    weekPct: 0,
    weekMinutes: 0,
    streak: 0,
    trend: [],
    trendHint: '',
    subjects: [],
    causes: [],
    weakPoints: [],
    advice: { text: '', sub: '', cta: '' },
  },

  onShow() {
    this.refresh()
  },

  refresh() {
    const s = store.getState()
    const d = new Date()
    const today =
      d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0')
    const accuracy = insight.accuracyPct(s.totalCorrect, s.totalWrong)
    const empty = accuracy === null
    const trend = insight.accuracyTrend(s.dayAccuracy, today).map(function (t) {
      return Object.assign({}, t, {
        // 柱高：0% 也保留 10% 底座；无数据用 6% 灰柱
        height: t.pct === null ? 6 : Math.max(10, Math.round(t.pct * 0.8)),
      })
    })
    const weekProg = insight.weeklyProgress(s.dayStats, today, 20)
    // 连续学习天数：今天没学不清零（从昨天起算），显示在「本周学习进度」卡上
    const streak = insight.streakDays(s.dayAccuracy, today)
    const manifest = getApp().globalData.manifest
    const subjects = manifest ? insight.subjectProgress(insight.subjectsForTextbook(manifest, s.textbook), s.levels) : []
    const causes = insight.causeDistribution(s.wrongSnaps)
    const weak = insight.weakPoints(s.kpStats, s.wrongSnaps, 3)
    // 考点所属学科友好名（薄弱考点行展示）
    const nameMap = {}
    if (manifest && manifest.subjects) {
      manifest.subjects.forEach(function (sub) {
        nameMap[sub.id] = (sub.grade || '') + (sub.name || '')
      })
    }
    const weakPoints = weak.map(function (x) {
      return Object.assign({}, x, { subjectLabel: nameMap[x.subjectId] || '', bad: x.pct !== null && x.pct < 60 })
    })
    const advice = insight.buildAdvice({ empty: empty, accuracy: accuracy, weakPoints: weak })
    // 趋势提示：有上周数据时给环比，否则鼓励继续积累；本周没答题但前几周有数据时，
    // 不能说「近四周还没有答题记录」（与上面柱状图自相矛盾）
    const hasAnyWeek = trend.some(function (t) { return t.pct !== null })
    let trendHint = hasAnyWeek ? '本周还没有答题记录，去闯一关让趋势延续吧' : '近四周还没有答题记录，先去闯一关吧'
    if (trend[3].pct !== null) {
      const last = trend[2].pct
      if (last !== null) {
        const delta = trend[3].pct - last
        trendHint =
          delta > 0
            ? '本周正确率 ' + trend[3].pct + '%，比上周高 ' + delta + ' 个百分点'
            : delta < 0
              ? '本周正确率 ' + trend[3].pct + '%，比上周低 ' + Math.abs(delta) + ' 个百分点'
              : '本周正确率与上周持平，继续保持'
      } else {
        trendHint = '本周正确率 ' + trend[3].pct + '%，再练一周就能看到趋势'
      }
    }
    this.setData({
      empty: empty,
      accuracyText: accuracy === null ? '—' : String(accuracy),
      totalAnswers: s.totalCorrect + s.totalWrong,
      weekPct: weekProg.pct,
      weekMinutes: weekProg.minutes,
      streak: streak,
      trend: trend,
      trendHint: trendHint,
      subjects: subjects,
      causes: causes,
      weakPoints: weakPoints,
      advice: advice,
    })
  },

  // AI 建议按钮：按建议动作分流（闯关 / 复习 / 针对薄弱考点训练）
  startTraining() {
    sfx.click()
    const advice = this.data.advice
    if (advice.action === 'wrongbook') {
      wx.redirectTo({ url: '/pages/wrongbook/index' })
      return
    }
    if (advice.action === 'variant' && advice.tag) {
      const q = []
      q.push('tag=' + encodeURIComponent(advice.tag))
      if (advice.subjectId) q.push('subjectId=' + encodeURIComponent(advice.subjectId))
      if (advice.unitId) q.push('unitId=' + encodeURIComponent(advice.unitId))
      wx.navigateTo({ url: '/pages/variant/index?' + q.join('&') })
      return
    }
    wx.redirectTo({ url: '/pages/home/index' })
  },

  goWrongbook() {
    sfx.click()
    wx.redirectTo({ url: '/pages/wrongbook/index' })
  },

  goHome() {
    sfx.click()
    wx.redirectTo({ url: '/pages/home/index' })
  },

  openKmap() {
    sfx.click()
    wx.navigateTo({ url: '/pages/kmap/index' })
  },
})
