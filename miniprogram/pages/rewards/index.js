// 礼物屋：金币兑换亲子奖励 + 兑换券（家长兑现）+ 自定义奖励
const store = require('../../utils/store')
const sfx = require('../../utils/sfx')

Page({
  data: {
    coins: 0,
    rewards: [],
    redeemLog: [],
    showForm: false,
    formName: '',
    formEmoji: '🎁',
    formCost: '',
  },

  onShow() {
    this.refresh()
  },

  refresh() {
    const s = store.getState()
    const rewards = store.DEFAULT_REWARDS.concat(s.customRewards).map(function (r) {
      return Object.assign({}, r, { affordable: s.coins >= r.cost })
    })
    // 券包只渲染最近 20 条（新兑换在前）：兑换记录长期累积，全量 setData 无意义；
    // store 内记录不删，仅展示截断
    const redeemLog = s.redeemLog.slice(0, 20).map(function (r) { // store unshift 入队，队首即最新
      const d = new Date(r.at)
      return Object.assign({}, r, {
        timeText:
          d.getMonth() + 1 + '月' + d.getDate() + '日 ' + String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'),
      })
    })
    this.setData({ coins: s.coins, rewards: rewards, redeemLog: redeemLog, wrongCount: Object.keys(s.wrongBook).length })
  },

  redeem(e) {
    const id = e.currentTarget.dataset.id
    const name = e.currentTarget.dataset.name
    const cost = Number(e.currentTarget.dataset.cost)
    const that = this
    // 金币不足的奖品按钮只有置灰样式（button 未设 disabled），点了会弹「用 500 金币兑换？」
    // 确认后又提示「金币不够哦」——死胡同体验；在弹确认前就挡下并给出明确引导
    const reward = this.data.rewards.find(function (r) { return r.id === id })
    if (reward && !reward.affordable) {
      wx.showToast({ title: '金币不够哦，先去闯关攒金币吧', icon: 'none' })
      return
    }
    wx.showModal({
      title: '兑换确认',
      content: '用 ' + cost + ' 金币兑换「' + name + '」？',
      confirmText: '兑换',
      cancelText: '再想想',
      success(res) {
        if (!res.confirm) return
        const r = store.redeemReward(id)
        wx.showToast({ title: r.msg, icon: r.ok ? 'success' : 'none', duration: 2200 })
        if (r.ok) {
          sfx.coin()
          that.refresh()
        }
      },
    })
  },

  // 标记兑现需家长确认：此前孩子点一下就自助标记「已兑现」，与指南「家长兑现后点」矛盾。
  // 二次确认弹窗明示家长操作（长按在按钮上易误触/难发现，弹窗更明确）
  fulfill(e) {
    const id = e.currentTarget.dataset.id
    const name = e.currentTarget.dataset.name || '这个奖励'
    const that = this
    wx.showModal({
      title: '家长确认兑现',
      content: '请爸爸妈妈确认：「' + name + '」已经兑现了吗？',
      confirmText: '已兑现',
      cancelText: '还没呢',
      success(res) {
        if (!res.confirm) return
        store.markRedeemFulfilled(id)
        wx.showToast({ title: '已标记兑现 🎉', icon: 'success' })
        sfx.coin()
        that.refresh()
      },
    })
  },

  toggleForm() {
    this.setData({ showForm: !this.data.showForm, formName: '', formEmoji: '🎁', formCost: '' })
  },

  onFormName(e) {
    this.setData({ formName: e.detail.value })
  },
  onFormEmoji(e) {
    this.setData({ formEmoji: e.detail.value })
  },
  onFormCost(e) {
    this.setData({ formCost: e.detail.value })
  },

  saveReward() {
    const r = store.addCustomReward(this.data.formName, this.data.formEmoji, Number(this.data.formCost))
    wx.showToast({ title: r.msg, icon: r.ok ? 'success' : 'none' })
    if (r.ok) {
      sfx.coin()
      this.setData({ showForm: false })
      this.refresh()
    }
  },

  removeReward(e) {
    const id = e.currentTarget.dataset.id
    const that = this
    wx.showModal({
      title: '删除自定义奖励？',
      content: '删除后不可恢复',
      confirmText: '删除',
      cancelText: '取消',
      success(res) {
        if (res.confirm) {
          store.removeCustomReward(id)
          that.refresh()
        }
      },
    })
  },
})
