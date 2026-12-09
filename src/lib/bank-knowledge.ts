// 同步学习·单元核心知识点数据（Task 46 建，Task 47 补语文/数学并做移动端整宽渲染）
// 需求：同步学习视图为「当前选择学科已解锁单元」显示核心知识点——
// 语文含重点字词、语句；数学含计算方法、几何公式；英语含重点词汇、语法和句型。
// 结构按「分组标签 + 条目」设计（标签按学科语义自定义，渲染层不区分学科），
// 键与进度分键一致：`${subjectId}:${unitId}`。
// 数据与题库同源，学什么显什么：
// - english（沪教版英语五上，2026 新版·五四学制）：Task 43 逐页 OCR 对齐教材后填充，
//   重点词汇取各单元 Topic words（附录 Words to use 词表），语法·句型取 Find the rule 板块，
//   语音取 Sound time 板块，故事·文化取 Story/Reading/Culture 板块。
// - chinese（统编语文五上）/ math（沪教数学五上）：Task 47 按「题库摘要提取→知识点归纳」方法
//   （scripts/extract_cn5a_math5a_knowledge.ts）从对齐教材的题库提取填充：
//   语文分组＝重点字词 / 语句·理解 / 作家·作品 / 方法·拓展，
//   数学分组＝计算方法 / 公式·概念 / 易错提醒 / 常用结果·应用。
// 其余科目/版本暂无数据，知识点区不渲染，页面零变化。

export interface KnowledgeGroup {
  /** 分组标签：英语「重点词汇 / 语法·句型 / 语音 / 故事·文化」；语文「重点字词 / 语句·理解 / 作家·作品 / 方法·拓展」；数学「计算方法 / 公式·概念 / 易错提醒 / 常用结果·应用」 */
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

  // ===================== 统编语文五年级上册（chinese，2026 新版） =====================
  // 第一单元 万物有灵：落花生/桂花雨/珍珠鸟——字词 + 借物喻人 + 三位作家
  'chinese:u1': [
    {
      label: '重点字词',
      items: [
        '亩 mǔ（半亩空地）/ 浸 jìn（浸在香气里）/ 榨 zhà（榨油）',
        '便 pián（便宜）· biàn（方便）——多音字按意思定音',
        '爱慕（喜欢而向往）/ 体面（外表好看）/ 居然（出乎意料）',
        '糕饼：米字旁的「糕」、食字旁的「饼」，都和食物有关',
      ],
    },
    {
      label: '语句·理解',
      items: [
        '「人要做有用的人，不要做只讲体面，而对别人没有好处的人。」',
        '「信赖，往往创造出美好的境界。」（人与动物互相信赖）',
        '「这里的桂花再香，也比不上家乡院子里的桂花。」（藏着乡情）',
      ],
    },
    {
      label: '作家·作品',
      items: ['许地山《落花生》/ 琦君《桂花雨》/ 冯骥才《珍珠鸟》'],
    },
    {
      label: '方法·拓展',
      items: ['借物喻人：借花生朴实有用的特点，讲做人的道理', '桂花雨＝摇桂花时纷纷飘落的桂花，藏着童年回忆'],
    },
  ],
  // 第二单元 古典名著：将相和（史记）/ 冀中的地道战
  'chinese:u2': [
    {
      label: '重点字词',
      items: [
        '渑 miǎn（渑池）/ 颇 pō（廉颇）/ 缶 fǒu（击缶）',
        '完璧归赵：把和氏璧完好无损地送回赵国',
        '负荆请罪：负＝背着；廉颇背荆条请罪，知错就改',
        '一夫当关，万夫莫开：孑口只容一人爬过，易守难攻',
      ],
    },
    {
      label: '语句·理解',
      items: [
        '将＝大将军廉颇，相＝上卿蔺相如',
        '三个故事顺序：完璧归赵 → 渑池会面 → 负荆请罪',
        '蔺相如避让廉颇不是胆小，是把国家利益放在第一位（顾全大局）',
      ],
    },
    {
      label: '作家·作品',
      items: ['《将相和》选自司马迁（西汉）《史记》，鲁迅评「史家之绝唱，无韵之《离骚》」'],
    },
    {
      label: '方法·拓展',
      items: ['地道里的设施：瞭望孔、气孔、迷惑洞、陷阱（没有游泳池哦）', '地道战是冀中人民智慧的结晶'],
    },
  ],
  // 第三单元 民间故事：猎人海力布 / 牛郎织女
  'chinese:u3': [
    {
      label: '重点字词',
      items: [
        '酬 chóu（酬谢）/ 牺 xī（牺牲）/ 塌 tā（崩塌）/ 嘱 zhǔ（叮嘱）',
        '酬谢＝用财物表示感谢；叮嘱＝再三嘱咐',
      ],
    },
    {
      label: '语句·理解',
      items: [
        '海力布：救小白蛇得宝石 → 说出实情变成石头（舍己救人）',
        '老牛帮牛郎会织女，临死前嘱咐留下牛皮急用',
        '王母娘娘玉簪一划出天河，七月初七鹊桥相会',
      ],
    },
    {
      label: '作家·作品',
      items: ['四大民间故事：牛郎织女 / 孟姜女 / 梁山伯与祝英台 / 白蛇传'],
    },
    {
      label: '方法·拓展',
      items: [
        '民间故事特点：口耳相传、情节曲折、充满幻想、寄托美好愿望',
        '七夕又叫乞巧节：姑娘们向织女乞求巧艺',
      ],
    },
  ],
  // 第四单元 爱国情怀：古诗三首 / 少年中国说 / 圆明园的毁灭 / 梅兰芳蓄须明志
  'chinese:u4': [
    {
      label: '重点字词',
      items: [
        '乃翁＝你的父亲（乃＝你的，翁＝父亲）',
        '九州＝中国的代称；但＝只是；汴州＝北宋都城',
        '众星拱月：许多小园环绕着圆明园；玲珑剔透：精巧美观',
      ],
    },
    {
      label: '语句·理解',
      items: [
        '「王师北定中原日，家祭无忘告乃翁」（陆游盼望国家统一）',
        '「暖风熏得游人醉，直把杭州作汴州」（林升讽刺只顾享乐）',
        '「我劝天公重抖擞，不拘一格降人才」（龚自珍渴求人才）',
        '「少年强则国强」——一连串「少年…则国…」是排比',
      ],
    },
    {
      label: '作家·作品',
      items: [
        '陆游（南宋）/ 林升（南宋）/ 龚自珍（清代）/ 梁启超（近代）',
        '1860 年 10 月英法联军掠走奇珍异宝并火烧圆明园',
        '梅兰芳：京剧表演艺术家，蓄须明志拒为日本人演出',
      ],
    },
    {
      label: '方法·拓展',
      items: ['圆明园的毁灭是祖国文化史上、也是世界文化史上「不可估量」的损失'],
    },
  ],
  // 第五单元 习作单元·说明文：太阳 / 金字塔——说明方法专题
  'chinese:u5': [
    {
      label: '重点字词',
      items: ['摄 shè（摄氏度）/ 殖 zhí（繁殖）/ 埃 āi（埃及）'],
    },
    {
      label: '方法·拓展',
      items: [
        '列数字：「约一亿五千万千米」——说明准确',
        '作比较：「一百三十万个地球才抵得上一个太阳」——突出大',
        '打比方：「是个大火球」——生动形象',
        '「约」「差不多」不能删：体现说明文语言的严谨',
        '非连续性文本：《金字塔》散文＋图表，文字和图表结合看',
      ],
    },
    {
      label: '语句·理解',
      items: ['太阳的三个特点：远、大、热', '「没有太阳，就没有我们这个美丽可爱的世界。」'],
    },
    {
      label: '常识·拓展',
      items: ['金字塔是古埃及法老的陵墓，最大的胡夫金字塔由约 230 万块巨石砌成'],
    },
  ],
  // 第六单元 父母之爱：慈母情深 / 父爱之舟 / 航天员写给孩子的信（书信格式）
  'chinese:u6': [
    {
      label: '重点字词',
      items: [
        '龟 jūn 裂（皮肤因干燥开裂）/ 攥 zuàn（攥着钱）',
        '震耳欲聋：噪声大得耳朵快聋了（车间环境恶劣）',
      ],
    },
    {
      label: '语句·理解',
      items: [
        '「我挺高兴他爱看书的！」——穷苦日子里的母爱',
        '「背直起来了，我的母亲……」反复句强调母亲的辛劳',
        '小渔船是《父爱之舟》的线索，也是父爱的象征',
      ],
    },
    {
      label: '作家·作品',
      items: ['梁晓声《慈母情深》（当代作家）/ 吴冠中《父爱之舟》（著名画家）'],
    },
    {
      label: '方法·拓展',
      items: [
        '书信格式：称呼顶格写，先写问候语再写正文',
        '署名和日期写在信的右下方，先名字后日期',
      ],
    },
  ],
  // 第七单元 自然之景：古诗词三首 / 第一场雪 / 白鹭
  'chinese:u7': [
    {
      label: '重点字词',
      items: ['酥＝酥油，写春雨的润滑 / 渔火＝渔船上的灯火 / 故园＝故乡 / 聒＝吵闹'],
    },
    {
      label: '语句·理解',
      items: [
        '「空山新雨后，天气晚来秋」（王维《山居秋暝》）',
        '「姑苏城外寒山寺，夜半钟声到客船」（张继《枫桥夜泊》）',
        '「聒碎乡心梦不成，故园无此声」（纳兰性德《长相思》思乡）',
        '「今冬麦盖三层被，来年枕着馒头睡」——瑞雪兆丰年',
      ],
    },
    {
      label: '作家·作品',
      items: [
        '王维（唐，苏轼评「诗中有画」）/ 张继（唐）/ 纳兰性德（清）',
        '郭沫若《白鹭》（比作精巧的诗）/ 峻青《第一场雪》',
      ],
    },
    {
      label: '方法·拓展',
      items: ['《白鹭》提醒我们：要善于发现身边的美', '《第一场雪》按时间顺序写雪前—雪中—雪后'],
    },
  ],
  // 第八单元 读书明理：古人谈读书 / 忆读书 / 走遍天下书为侣
  'chinese:u8': [
    {
      label: '重点字词',
      items: [
        '诲 huì（教诲）/ 识 zhì（默而识之，＝记住）',
        '浒 hǔ（水浒）/ 传 zhuàn（水浒传、三国演义）',
      ],
    },
    {
      label: '语句·理解',
      items: [
        '朱熹读书「三到」：心到、眼到、口到（心到最「急」＝要紧）',
        '「敏而好学，不耻下问」「知之为知之，不知为不知，是知也」',
        '曾国藩读书「三要」：有志、有识、有恒',
        '冰心送给儿童的话：「读书好，多读书，读好书」',
      ],
    },
    {
      label: '作家·作品',
      items: [
        '《论语》记录孔子及其弟子言行（不是孟子哦）',
        '朱熹是宋代思想家；冰心原名谢婉莹（《繁星》《春水》）',
      ],
    },
    {
      label: '方法·拓展',
      items: ['一本喜爱的书不管看多少遍，都可能有新的发现——好书不厌百回读'],
    },
  ],

  // ===================== 沪教数学五年级上册（math） =====================
  // 第一关 符号表示数：用逆运算求符号代表的数
  'math:m1': [
    {
      label: '计算方法',
      items: [
        '□ + 7 = 15 → 15 − 7 = 8（和 − 一个加数 = 另一个加数）',
        '☆ × 6 = 42 → 42 ÷ 6 = 7（积 ÷ 一个乘数 = 另一个乘数）',
        '△ ÷ 4 = 12 → 12 × 4 = 48（商 × 除数 = 被除数）',
        '减数 = 被减数 − 差：15 − □ = 8.5 → 15 − 8.5 = 6.5',
        '☆ + ☆ + ☆ = 18 → 18 ÷ 3 = 6（几个相同加数用乘除想）',
      ],
    },
    {
      label: '概念·要点',
      items: [
        '同一道题里，同一个符号只能表示同一个数',
        '符号表示的数必须让等式成立（等量关系不能丢）',
      ],
    },
    {
      label: '易错提醒',
      items: ['☆ × 4 = ☆ + 15：4 个 ☆ 比 1 个 ☆ 多 3 个 ☆，15 ÷ 3 = 5', '算完要验算：把得数代回原等式看是否成立'],
    },
  ],
  // 第二关 小数乘法：竖式方法 + 凑整搭档 + 积的变化规律
  'math:m2': [
    {
      label: '计算方法',
      items: [
        '先按整数乘法算，因数共几位小数，积就点出几位：0.7 × 5 → 7 × 5 = 35 → 3.5',
        '乘 10、100，小数点向右移一、两位：3.05 × 10 = 30.5',
        '乘 0.5 就是取一半：3.6 × 0.5 = 1.8',
        '先估算再计算：4.8 × 3.9 ≈ 5 × 4 = 20',
      ],
    },
    {
      label: '常用结果·应用',
      items: [
        '凑整搭档：2.5 × 4 = 10、1.25 × 8 = 10、0.25 × 4 = 1、12.5 × 8 = 100',
        '单价 × 数量 = 总价：6.8 × 2 = 13.6（元）',
        '小数乘整数的意义与整数乘法相同：0.8 × 4 就是 4 个 0.8 相加',
      ],
    },
    {
      label: '易错提醒',
      items: [
        '0.3 × 0.3 = 0.09，不是 0.9（小数点点错差 10 倍）',
        '积的小数位数 = 两个因数小数位数之和：0.36 × 0.2 共三位小数',
        '乘大于 1 的数积变大，乘小于 1 的数积变小：2 × 0.99 = 1.98',
      ],
    },
  ],
  // 第三关 小数除法：商不变性质移位转化
  'math:m3': [
    {
      label: '计算方法',
      items: [
        '除数是小数 → 用商不变性质移位变整数：5.6 ÷ 0.7 → 56 ÷ 7 = 8',
        '除数右移几位，被除数也右移几位（同时扩大相同倍数）',
        '除数是整数时，商的小数点要与被除数的小数点对齐：7.2 ÷ 8 = 0.9',
      ],
    },
    {
      label: '公式·概念',
      items: [
        '商不变性质：被除数和除数同时扩大（缩小）相同的倍数，商不变',
        '除以小于 1 的数（0 除外），商比被除数大：0.5 ÷ 0.25 = 2',
        '除以大于 1 的数（0 除外），商比被除数小：6 ÷ 1.2 = 5',
      ],
    },
    {
      label: '常用结果·应用',
      items: [
        '常用结果要记熟：1 ÷ 2 = 0.5、1 ÷ 4 = 0.25、1 ÷ 5 = 0.2、1 ÷ 8 = 0.125',
        '平均分用除法：9.6 米剪成 6 段，每段 1.6 米',
      ],
    },
    {
      label: '易错提醒',
      items: ['3.6 ÷ 0.06 → 360 ÷ 6 = 60，末尾的 0 不能丢', '用「商 × 除数 = 被除数」验算每道除法'],
    },
  ],
  // 第四关 循环小数与近似值：循环节 + 四舍五入
  'math:m4': [
    {
      label: '概念·要点',
      items: [
        '循环小数：小数部分从某位起，一个数字或几个数字依次不断重复出现（3.33…）',
        '循环节 = 依次不断重复出现的数字：3.8787… 的循环节是 87',
        '循环小数一定是无限小数；无限不循环（如 3.1415926…）不是循环小数',
      ],
    },
    {
      label: '计算方法',
      items: [
        '四舍五入保留小数：看保留位数的下一位，满 5 进 1',
        '求商的近似值：只要除到比要保留的位数多一位',
        '保留两位小数就是精确到百分位，末尾的 0 要保留：3.695 ≈ 3.70',
      ],
    },
    {
      label: '易错提醒',
      items: [
        '4.99 ≈ 5.0 末尾的 0 表示精确到十分位，不能省',
        '比大小逐位比：3.65、3.655、3.6565… 第三位分别是 0、5、6',
        '付钱通常保留两位小数（精确到分）',
      ],
    },
  ],
  // 第五关 统计·平均数：数量关系式与逆用
  'math:m5': [
    {
      label: '公式·概念',
      items: [
        '总数量 ÷ 总份数 = 平均数',
        '逆用：平均数 × 份数 = 总数量（5 人平均身高 140 → 总身高 700）',
        '平均数代表一组数据的整体水平，不等于每个人的数据',
        '平均数一定在最大数和最小数之间（可用来快速检查）',
      ],
    },
    {
      label: '计算方法',
      items: [
        '先求总数再平均：(120 + 126 + 129) ÷ 3 = 125（个）',
        '已知平均求总数再加减：前 3 次平均 90 分 → 总分 270，加第 4 次再除以 4',
        '两组人数不同，要比平均就把各自总数 ÷ 各自人数',
      ],
    },
    {
      label: '易错提醒',
      items: [
        '平均水深 120 厘米 ≠ 处处 120 厘米，深处可能更深——下水要有大人陪',
        '歌唱比赛去掉最高分和最低分再平均，是为了更公平',
        '奶糖水果糖千克数不同，不能把两个单价直接平均（要算总价总重）',
      ],
    },
  ],
  // 第六关 图形的面积：三大多边形面积公式
  'math:m6': [
    {
      label: '公式·概念',
      items: [
        '平行四边形面积 = 底 × 高',
        '三角形面积 = 底 × 高 ÷ 2',
        '梯形面积 =（上底 + 下底）× 高 ÷ 2',
        '等底等高时，三角形面积是平行四边形面积的一半',
        '面积单位进率：1 平方米 = 100 平方分米',
      ],
    },
    {
      label: '计算方法',
      items: [
        '反求高：高 = 面积 × 2 ÷ 底（三角形）',
        '两个完全一样的三角形（梯形）能拼成一个平行四边形',
        '组合图形用分割法切成基本图形，或用添补法补大再减',
      ],
    },
    {
      label: '易错提醒',
      items: [
        '底和高要「对应」，别拿不配对的底和高相乘',
        '只有等底等高，三角形面积才是平行四边形的一半',
        '三角形面积别忘了 ÷ 2：8 × 5 ÷ 2 = 20（平方厘米）',
      ],
    },
  ],
  // 第七关 方程与字母表示数：方程概念 + 等式性质
  'math:m7': [
    {
      label: '概念·要点',
      items: [
        '方程 = 含有未知数的等式，两个条件缺一不可',
        '等式不一定是方程：3 + 5 = 8 是等式但没有未知数',
        '方程的解要代回原方程验算',
      ],
    },
    {
      label: '计算方法',
      items: [
        '等式两边同时加减：x + 5 = 12 → x = 12 − 5 = 7',
        '等式两边同时乘除：3x = 15 → x = 15 ÷ 3 = 5；x ÷ 6 = 3 → x = 3 × 6 = 18',
        '3 个 x 相加是 3x：x + x + x = 27 → 3x = 27 → x = 9',
      ],
    },
    {
      label: '字母表示数',
      items: [
        '乘号省略不写：0.5 × x 写成 0.5x，v × t 写成 vt',
        'a + a + a = 3a（3a 是 3 × a，不是 a × a × a）',
        '化简带字母：6a − 2a = 4a',
        '用字母表数量关系：爸爸比小明大 26 岁 → a + 26',
      ],
    },
  ],
  // 第八关 时间的计算与编码：时分秒进率 + 编码常识
  'math:m8': [
    {
      label: '计算方法',
      items: [
        '进率：1 时 = 60 分，1 分 = 60 秒（化「时」为「分」乘 60）',
        '经过时间 = 结束时刻 − 开始时刻：15:50 − 14:20 = 1 时 30 分',
        '分钟不够减，借 1 时化作 60 分：16:00 − 8:30 = 7 时 30 分',
        '出发时刻 + 经过时间 = 到达时刻；最晚出发 = 到校时刻 − 路上时间',
      ],
    },
    {
      label: '常识·拓展',
      items: [
        '身份证号码 18 位，第 7~14 位是出生日期（31010120150608223X → 2015 年 6 月 8 日）',
        '邮政编码 6 位数字：省 → 邮区 → 县（市）→ 投递局',
        '编码要做到不重复、好查找（学号、车牌、条形码）',
      ],
    },
    {
      label: '易错提醒',
      items: [
        '1 时 30 分 = 90 分，不是 130 分',
        '满 60 分要进位：2 时 50 分 + 40 分 = 3 时 30 分（90 分 = 1 时 30 分）',
      ],
    },
  ],
}

/** 取某科目某单元的知识点分组（无数据返回空数组，渲染层不渲染） */
export function getUnitKnowledge(subjectId: string, unitId: string): KnowledgeGroup[] {
  return UNIT_KNOWLEDGE[`${subjectId}:${unitId}`] ?? []
}
