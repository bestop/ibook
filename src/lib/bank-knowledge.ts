// 同步学习·单元核心知识点数据（Task 46）
// 需求：同步学习视图为「当前选择学科已解锁单元」显示核心知识点——
// 语文含重点字词、语句；数学含计算方法、几何公式；英语含重点词汇、语法和句型。
// 结构按「分组标签 + 条目」设计（标签按学科语义自定义，渲染层不区分学科），
// 键与进度分键一致：`${subjectId}:${unitId}`。
// 本次依据《义务教育教科书（五·四学制）英语 五年级上册 · 上海教育出版社》
// （2026 秋季学期使用版，Task 43 已逐页 OCR 对齐）填充 english（沪教版英语五上）
// 全部 11 关：重点词汇取自各单元 Topic words（附录 Words to use 词表），
// 语法·句型取自 Find the rule 板块，语音取自 Sound time 板块，故事·文化取自
// Story/Reading/Culture 板块——与题库（bank-english.ts）同源，学什么显什么。
// 其它科目（语文/数学/其余版本）暂无数据，知识点区不渲染，页面零变化。

export interface KnowledgeGroup {
  /** 分组标签：英语如「重点词汇 / 语法·句型 / 语音 / 故事·文化」；语文可用「重点字词 / 语句」；数学可用「计算方法 / 几何公式」 */
  label: string
  /** 该组知识点条目（英文词带简短中文释义，句型带例句） */
  items: string[]
}

export const UNIT_KNOWLEDGE: Record<string, KnowledgeGroup[]> = {
  // ===================== 沪教版英语五年级上册（english，2026 新版·五四学制） =====================
  // Starter 衔接关：复习问候语、数字、月份、家庭称谓与书写规范
  'english:st': [
    {
      label: '重点词汇',
      items: [
        'first 第一 / second 第二 / third 第三（序数词）',
        'thirty 三十 / fifteen 十五（数词）',
        'January 一月 / June 六月 / October 十月',
        'grandfather 爷爷 / grandmother 奶奶（grand- 祖辈）',
        'library 图书馆',
      ],
    },
    {
      label: '语法·句型',
      items: [
        'Can I join the Kung Fu Club? — Yes, you can.（请求许可）',
        'Have a great day! — You too.（互祝愉快）',
        'How are you? — I\'m fine, thank you.（问候近况）',
      ],
    },
    {
      label: '书写规范',
      items: ['句子第一个字母要大写', 'I（我）无论在句中哪里都大写', '月份首字母要大写'],
    },
    {
      label: '学习习惯',
      items: ['课前先学生词：I learn the new words before every class.'],
    },
  ],
  // Unit 1 Clubs in our school：社团名词 + be going to 计划句型 + ph 语音
  'english:e1': [
    {
      label: '重点词汇',
      items: [
        'club 社团：art club 美术 / music club 音乐 / science club 科学 / chess club 棋艺',
        'gardening 园艺 / storytelling 讲故事',
        'take photos 拍照 / join 加入',
      ],
    },
    {
      label: '语法·句型',
      items: [
        'be going to 表打算：I\'m going to join the Photo Club.',
        'be good at + doing 表擅长：She is good at singing.',
        'I want to join the... club.（表达愿望）',
      ],
    },
    {
      label: '语音',
      items: ['ph → /f/：photo、phone'],
    },
  ],
  // Unit 2 Traditional games：传统游戏词汇 + did 过去时提问 + ar 语音 + 舞龙故事
  'english:e2': [
    {
      label: '重点词汇',
      items: [
        'Chinese yo-yo 抖空竹 / sandbags 扔沙包',
        'skipping rope 跳绳 / tug of war 拔河',
        'hide-and-seek 捉迷藏（hide 躲 + seek 找）/ kite 风筝',
      ],
    },
    {
      label: '语法·句型',
      items: [
        'Let\'s play tug of war!（Let\'s + 动词原形）',
        'Did they play...? — Yes, they did.（过去的事用 did 问）',
        'We can\'t keep up with you! / Slow down!（跟不上啦 / 慢一点）',
      ],
    },
    {
      label: '语音',
      items: ['ar → /ɑː/：garden、party、star'],
    },
    {
      label: '故事·文化',
      items: ['舞龙 dragon dance：春节等喜庆节日表演，祈求好运', '游园会 garden party：盖章（stamp your card）赢奖品'],
    },
  ],
  // Unit 3 Amazing plants：植物部位词汇 + look(s) like 句型 + ow·ou 语音 + 植物科普
  'english:e3': [
    {
      label: '重点词汇',
      items: [
        'bamboo 竹子 / sunflower 向日葵',
        'root 根 / stem 茎 / leaf 叶子（复数 leaves）/ seed 种子',
        'water lily 睡莲 / pinecone 松果',
      ],
    },
    {
      label: '语法·句型',
      items: [
        'look(s) like 看起来像：That cloud looks like a rabbit.',
        '第三人称单数：The bamboo grows very fast.',
        'Plants need water, air and sunlight.',
      ],
    },
    {
      label: '语音',
      items: ['ow → /aʊ/：flower、how；ou → out、about'],
    },
    {
      label: '故事·科普',
      items: [
        '茎把水往上送（The stem moves water up the plant），根像吸管吸水分',
        '四点钟花一早合拢，预示 It is going to be rainy.（要下雨了）',
        '竹子是世界上长得最快的植物之一',
      ],
    },
  ],
  // Unit 4 Together with animals：动物与照料词汇 + look/feel/taste + adj. + air/ear 语音 + 饲养员日记
  'english:e4': [
    {
      label: '重点词汇',
      items: [
        'safari park 野生动物园 / hippo 河马 / elephant 大象',
        'feed the cat 喂猫 / walk the dog 遛狗',
        'protect animals 保护动物',
      ],
    },
    {
      label: '语法·句型',
      items: [
        'look / feel / taste + 形容词「看起来/摸起来/尝起来」：The panda cub looks so lovely.',
        'be kind to animals（善待动物）',
      ],
    },
    {
      label: '语音',
      items: ['air → /eə/：hair；ear → /eə/：wear；ere → there'],
    },
    {
      label: '故事·科普',
      items: [
        '饲养员日记：熊猫幼崽一出生是粉色的（pink with a little bit of white hair）',
        '大熊猫最爱吃竹子，野生大熊猫住在四川、陕西、甘肃的高山竹林',
      ],
    },
  ],
  // Unit 5 Seeing a doctor：生病症状词汇 + have a + 病名 + ce 语音 + 华佗故事
  'english:e5': [
    {
      label: '重点词汇',
      items: [
        'fever 发烧 / cough 咳嗽 / cold 感冒',
        'runny nose 流鼻涕 / headache 头疼',
        'temperature 体温 / medicine 药 / nurse 护士',
      ],
    },
    {
      label: '语法·句型',
      items: [
        'What\'s wrong with you? — I have a fever.（have a + 病名）',
        'Take this medicine three times a day.（医嘱吃药）',
        'I feel much better. / I can\'t see clearly.（好多了 / 看不清）',
      ],
    },
    {
      label: '语音',
      items: ['ce → /s/：nice、medicine（c + e 变软音）'],
    },
    {
      label: '故事·文化',
      items: ['华佗发明麻沸散——世界上最早的麻醉药之一（《The story of Hua Tuo》）'],
    },
  ],
  // Unit 6 Try my best：励志词汇 + was/were 过去式 + tr/fr/pr 语音 + 名言与《我的左脚》
  'english:e6': [
    {
      label: '重点词汇',
      items: [
        'try my best 尽最大努力 / have a try 试一试',
        'succeed 成功 / practice 练习',
        'give up 放弃 → Never give up! / believe in yourself 相信自己',
      ],
    },
    {
      label: '语法·句型',
      items: [
        'was / were 表过去：When I was four months old, I was very sick.',
        'Practice more and you will do better.（多练习会做得更好）',
      ],
    },
    {
      label: '语音',
      items: ['tr → /tr/：try、tree；fr → front；pr → practice'],
    },
    {
      label: '故事·名言',
      items: [
        'If at first you don\'t succeed, try, try again.（Hickson 名言：再试一次）',
        '《My left foot》：主人公用左脚夹粉笔写出第一个字母 A',
      ],
    },
  ],
  // Unit 7 Great scientists：科学家词汇 + This is... 介绍句型 + fl/pl 语音 + 袁隆平屠呦呦
  'english:e7': [
    {
      label: '重点词汇',
      items: [
        'scientist 科学家（science + -ist）',
        'explore 探索 / space 太空',
        'hybrid rice 杂交水稻',
        'invent 发明（造出没有的）/ discover 发现（找到已有的）',
        '(be) known as 被称为',
      ],
    },
    {
      label: '语法·句型',
      items: [
        'This is Tu Youyou, a Nobel Prize winner.（This is... 介绍人物）',
        'Mr Yuan is known as the "Father of Hybrid Rice".',
        'Scientists work hard to make the world better.',
      ],
    },
    {
      label: '语音',
      items: ['fl → fly；pl → explore、play'],
    },
    {
      label: '人物·故事',
      items: [
        '袁隆平：杂交水稻之父，creative and hard-working',
        '屠呦呦：发现青蒿素，2015 年获诺贝尔生理学或医学奖',
      ],
    },
  ],
  // Unit 8 Useful inventions：发明词汇 + It's important to + 四大发明与车轮
  'english:e8': [
    {
      label: '重点词汇',
      items: [
        'invention 发明 / machine 机器 / wheel 轮子',
        'paper 造纸术 / printing 印刷术 / compass 指南针 / gunpowder 火药',
        'television 电视机 / traffic lights 交通信号灯',
        'turn on 打开 / turn off 关掉（电器）',
      ],
    },
    {
      label: '语法·句型',
      items: [
        'It\'s important to...（做……很重要）',
        'want to + 动词原形：I want to invent a useful machine.',
      ],
    },
    {
      label: '故事·文化',
      items: [
        '中国古代四大发明：造纸术、印刷术、指南针、火药',
        '车轮有 5000 多年历史；手表、电风扇、洗衣机里都有轮子在转',
      ],
    },
  ],
  // Unit 9 Using computers：电脑词汇 + click/delete 等操作词 + 上网安全
  'english:e9': [
    {
      label: '重点词汇',
      items: [
        'keyboard 键盘 / mouse 鼠标',
        'click 点击 / delete 删除',
        'send an email 发电子邮件 / laptop 笔记本电脑',
        'online class 网络课 / password 密码',
      ],
    },
    {
      label: '语法·句型',
      items: [
        'Click "send" to email the file.（点击发送）',
        'send an email to + 人（给……发邮件）',
        'Don\'t play computer games for too long.',
      ],
    },
    {
      label: '安全·健康',
      items: [
        '密码和照片不告诉网上陌生人',
        '用电脑 20~30 分钟休息一下，眺望远方护眼',
        '不要边用电脑边喝饮料（西蒙的建议：液体洒进去会弄坏电脑）',
      ],
    },
    {
      label: '故事·文化',
      items: ['ENIAC 是最著名的早期计算机（the best-known early computer）'],
    },
  ],
  // Unit 10 A greener life：环保词汇 + turn off/Don't 祈使句 + 环保行动与 Baggie 故事
  'english:e10': [
    {
      label: '重点词汇',
      items: [
        'reduce 减少 / reuse 再利用 / recycle 回收利用',
        'save water 节约用水',
        'throw away 扔掉 / pick up 捡起',
        'plastic bag 塑料袋 / cloth bag 布袋子',
      ],
    },
    {
      label: '语法·句型',
      items: [
        'Turn off the lights when you leave.（离开随手关灯）',
        'Don\'t drop rubbish. / Do not throw the old toys away.',
        'We should use cloth bags instead of plastic ones.',
      ],
    },
    {
      label: '环保行动',
      items: [
        '绿色出行：步行、骑车、坐公交，减少污染',
        '旧玩具旧衣服送给需要的小朋友（reuse）',
      ],
    },
    {
      label: '故事·文化',
      items: ['《Baggie》：鲸鱼海龟误吞塑料袋很难受，小男孩把它捡起做成风筝'],
    },
  ],
}

/** 取某科目某单元的知识点分组（无数据返回空数组，渲染层不渲染） */
export function getUnitKnowledge(subjectId: string, unitId: string): KnowledgeGroup[] {
  return UNIT_KNOWLEDGE[`${subjectId}:${unitId}`] ?? []
}
