// 错题本：本地快照展示 + 复习模式（答对即消灭）
// 列表排序与复习组卷（utils/quiz.js buildReviewQuestions → srsSortList）同规则：
// SRS 间隔调度（借鉴聪聪学堂 srs.ts Leitner 3 盒，两端同构）：
// 1) 到期题优先（nextReviewAt 缺失或 <= 今天）：盒低优先 → 越久未错优先 → 错次多者优先
// 2) 未到期补位：最近到期优先 → 盒低优先；卡片带间隔状态徽标（🔁 今日该练 / 🌙 日期 该练）
// 旧档快照无 SRS 字段时视作「盒 1 + 立即到期」，排序退化与历史行为一致（向后兼容）
const store = require('../../utils/store')
const quiz = require('../../utils/quiz')
const insight = require('../../utils/insight')
const week = require('../../utils/week')
const sfx = require('../../utils/sfx')

const PAGE_SIZE = 30 // 错题本每页渲染条数

Page({
  data: {
    items: [], // 当前已渲染页（分页追加）：{ qid, q, count, subjectId, subjectLabel, answerText, explain, tag, due, dueLabel, cause }
    hasMore: false, // 是否还有下一页（onReachBottom 追加）
    wrongCount: 0,
    weakTags: [], // 薄弱考点 Top3：{ tag, n }（聚合错题 tag 频次，与网页版同构）
    plan: { dueToday: 0, total: 0, due1: 0, due3: 0, due7: 0, bySubject: [], lastAccuracy: null },
    summary: { total: 0, mastered: 0, review: 0 }, // 错题总览：总数 / 已掌握 / 待复习
    calendar: [], // 本周学习打卡（Mon-Sun，来自 dayStats）
    causeOptions: insight.CAUSE_OPTIONS,
  },

  onShow() {
    this.refresh()
  },

  refresh() {
    const s = store.getState()
    const today = quiz.srsToday()
    // 科目友好名：从 manifest 映射 id → 「三年级数学」，离线无缓存时回退原始 id
    const nameMap = {}
    const manifest = getApp().globalData.manifest
    if (manifest && manifest.subjects) {
      manifest.subjects.forEach(function (sub) {
        nameMap[sub.id] = (sub.grade || '') + (sub.name || '')
      })
    }
    // srsSortList 返回「到期在前 + 未到期补位」的新数组（不原地排序）：
    // 必须接收返回值，否则列表停留在 Object.keys 的插入序，「容易忘的排最前」形同虚设
    const items = quiz.srsSortList(
      Object.keys(s.wrongBook).map(function (qid) {
        const snap = s.wrongSnaps[qid]
        const sid = snap ? snap.subjectId : ''
        const nextAt = (snap && snap.nextReviewAt) || ''
        const due = quiz.srsIsDue(nextAt, today)
        return {
          qid: qid,
          q: snap ? snap.q : '（题目快照缺失）',
          count: s.wrongBook[qid],
          subjectId: sid,
          subjectLabel: nameMap[sid] || sid,
          // 展示正确答案与解析（与网页版错题本同构）；快照缺失时留空由 WXML 兜底
          answerText: snap && snap.options && snap.options[snap.answer] != null ? snap.options[snap.answer] : '',
          explain: snap ? snap.explain || '' : '',
          tag: snap ? snap.tag || '' : '',
          cause: snap ? snap.cause || '' : '',
          // AI 错因分析：按已标记错因 + 考点生成一句可解释的建议（本地规则）
          aiAnalysis: (function () {
            const causeText = {
              calc: '计算时进位、退位或符号出了错',
              read: '题目条件没有读清',
              concept: '概念理解有偏差',
              other: '这个知识点还不够熟练',
            }[snap && snap.cause] || '这个知识点还需要再巩固'
            return 'AI 错因分析：' + causeText + (snap && snap.tag ? '，建议重点复习「' + snap.tag + '」。' : '。')
          })(),
          // 间隔状态徽标：到期题「今日该练」，未到期显示下次复习日（MM-DD）
          due: due,
          dueLabel: due ? '🔁 今日该练' : '🌙 ' + nextAt.slice(5) + ' 该练',
          // 排序字段：与复习组卷 srsSortList 同规则（旧档无字段视作最久未复习）
          _box: quiz.srsBoxOf(snap && snap.box),
          _nextReviewAt: nextAt,
          _lastWrongAt: snap && snap.lastWrongAt ? snap.lastWrongAt : '',
          _count: s.wrongBook[qid],
        }
      }),
      today
    )
    items.forEach(function (it) {
      delete it._box
      delete it._nextReviewAt
      delete it._lastWrongAt
      delete it._count
    })
    // 薄弱考点 Top3：聚合 tag 频次（对标聪聪学堂掌握度闭环，数据真实来自错题本）
    const tagMap = {}
    items.forEach(function (it) {
      if (!it.tag) return
      tagMap[it.tag] = (tagMap[it.tag] || 0) + 1
    })
    const weakTags = Object.keys(tagMap)
      .map(function (tag) { return { tag: tag, n: tagMap[tag] } })
      .sort(function (a, b) { return b.n - a.n })
      .slice(0, 3)
    // 错题总览：当前错题 + 累计消灭 = 错题总数；已掌握 = 累计消灭
    const summary = {
      total: Object.keys(s.wrongBook).length + (s.clearedTotal || 0),
      mastered: s.clearedTotal || 0,
      review: Object.keys(s.wrongBook).length,
    }
    // 智能复习计划：今日待复习/全部待复习/1·3·7 天后各多少题 + 到期题按学科分组 + 上次正确率
    const plan = insight.reviewPlan(s.wrongSnaps, today, nameMap)
    plan.lastAccuracy = insight.lastAccuracy(s.dayAccuracy, today)
    // 本周学习打卡（不是签到格）：当天学习满 1 分钟即视为打卡
    const report = week.weekReport(s.dayStats, today)
    const calendar = report.days.map(function (d) {
      return { label: d.label, isToday: d.isToday, active: d.minutes > 0 }
    })
    // 分页渲染：全量排序结果存实例变量，首屏只 setData 前 30 条（错题上百时全量含
    // explain/aiAnalysis 一次传视图层首屏明显卡顿），触底 onReachBottom 逐页追加。
    // refresh 即筛选/排序口径变化，分页从头重置
    this._allItems = items
    this._page = 1
    this.setData({
      items: items.slice(0, PAGE_SIZE),
      hasMore: items.length > PAGE_SIZE,
      wrongCount: items.length,
      weakTags: weakTags,
      plan: plan,
      summary: summary,
      calendar: calendar,
    })
  },

  startReview() {
    sfx.click()
    wx.navigateTo({ url: '/pages/quiz/index?mode=review' })
  },

  // 触底加载下一页：只追加新一页条目（路径 setData 逐项写入，不重传已渲染部分）
  onReachBottom() {
    const all = this._allItems || []
    if (this.data.items.length >= all.length) return
    const start = this.data.items.length
    const next = all.slice(start, start + PAGE_SIZE)
    const patch = { hasMore: start + next.length < all.length }
    next.forEach(function (it, i) {
      patch['items[' + (start + i) + ']'] = it
    })
    this._page = (this._page || 1) + 1
    this.setData(patch)
  },

  // 标记错因：四类里点一个，写入快照（学情分析「错因分布」聚合用）。
  // 只路径更新该条的 cause/aiAnalysis，不再全量 refresh 重建整表（分页位置也得以保留）
  pickCause(e) {
    const qid = e.currentTarget.dataset.qid
    const cause = e.currentTarget.dataset.cause
    if (!store.markWrongCause(qid, cause)) return
    sfx.click()
    const label = insight.causeLabel(cause)
    wx.showToast({ title: '已标记：' + label, icon: 'none' })
    const idx = this.data.items.findIndex(function (it) { return it.qid === qid })
    if (idx < 0) return
    const item = this.data.items[idx]
    const causeText = {
      calc: '计算时进位、退位或符号出了错',
      read: '题目条件没有读清',
      concept: '概念理解有偏差',
      other: '这个知识点还不够熟练',
    }[cause] || '这个知识点还需要再巩固'
    const patch = {}
    patch['items[' + idx + '].cause'] = cause
    patch['items[' + idx + '].aiAnalysis'] =
      'AI 错因分析：' + causeText + (item.tag ? '，建议重点复习「' + item.tag + '」。' : '。')
    this.setData(patch)
    // 同步实例变量全量表，翻页回来不丢标记
    const allIdx = (this._allItems || []).findIndex(function (it) { return it.qid === qid })
    if (allIdx >= 0) {
      this._allItems[allIdx].cause = cause
      this._allItems[allIdx].aiAnalysis = patch['items[' + idx + '].aiAnalysis']
    }
  },

  // 举一反三：带上错题 qid，进入变式训练
  openVariant(e) {
    const qid = e.currentTarget.dataset.qid
    if (!qid) return
    sfx.click()
    wx.navigateTo({ url: '/pages/variant/index?qid=' + encodeURIComponent(qid) })
  },
})
