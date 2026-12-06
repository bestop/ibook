// 人教版PEP英语 二年级下册（一起点·预备级 2026春版·人民教育出版社）随堂知识点题库
// 教材：义务教育教科书 英语（一年级起点·预备级）二年级下册（2026 春版）· 人民教育出版社（PEP 新版）
// 目录（英语朗读宝 51jiaoxi 2026 新课本同步资源 + 教材销售渠道书目交叉核对）：
//   Unit 1 Put on my coat! / Unit 2 Play safely / Unit 3 I can do it!
//   Unit 4 Let's design a park! / Unit 5 Let's play together! / Revision: Summer camp
// 每单元一关，每单元 20 题（2026-12 扩充，关卡组卷每次抽 10 题），共 6 关 60 题，题目 id 前缀 ztb

export type QType = 'choice' | 'judge'

export interface Question {
  id: string
  type: QType
  q: string
  options: string[]
  answer: number
  explain: string
  tag: string
}

export interface Unit {
  id: string
  name: string
  title: string
  emoji: string
  color: string
  lessons: string[]
  intro: string
}

export const UNITS: Unit[] = [
  {
    id: 'ztb1',
    name: 'Unit 1',
    title: 'Put on my coat!',
    emoji: '🧥',
    color: 'sky',
    lessons: ['Put on my coat!', 'Clothes for seasons', 'Getting dressed'],
    intro: '天冷穿外套，衣服穿对季，自己穿衣我最棒！',
  },
  {
    id: 'ztb2',
    name: 'Unit 2',
    title: 'Play safely',
    emoji: '🦺',
    color: 'amber',
    lessons: ['Play safely', 'Safe or not?', 'Safety rules'],
    intro: '不推不挤不乱爬，安全玩耍笑哈哈！',
  },
  {
    id: 'ztb3',
    name: 'Unit 3',
    title: 'I can do it!',
    emoji: '💪',
    color: 'lime',
    lessons: ['I can do it!', 'Helping hands', 'Little helper'],
    intro: '会传递、会使用小工具，我是能干的小帮手！',
  },
  {
    id: 'ztb4',
    name: 'Unit 4',
    title: "Let's design a park!",
    emoji: '🌳',
    color: 'teal',
    lessons: ["Let's design a park!", 'In the park', 'Trees and lakes'],
    intro: '小山小湖大树花，一起设计美丽的公园！',
  },
  {
    id: 'ztb5',
    name: 'Unit 5',
    title: "Let's play together!",
    emoji: '🤸',
    color: 'pink',
    lessons: ["Let's play together!", 'Fun games', 'Good friends'],
    intro: '一起跳绳一起爬，好朋友一起玩最开心！',
  },
  {
    id: 'ztbr',
    name: 'Revision',
    title: '夏令营时光',
    emoji: '⛺',
    color: 'cyan',
    lessons: ['Summer camp', '常用表达语', '全册单词表'],
    intro: '夏令营集合啦！用一学期的英语本领闯关吧！',
  },
]

export const QUESTIONS: Record<string, Question[]> = {
  ztb1: [
    { id: 'ztb1-1', type: 'choice', q: '"Put on my coat!" 的意思是：', options: ['穿上我的外套！', '脱下我的外套！', '洗我的外套！', '买一件外套！'], answer: 0, explain: 'put on 穿上，coat 外套，天冷了记得说 Put on your coat! 快穿上外套！', tag: '短语理解' },
    { id: 'ztb1-2', type: 'choice', q: '冬天保暖穿的"毛衣"是：', options: ['sweater', 'skirt', 'shirt', 'shoe'], answer: 0, explain: 'sweater 毛衣，冬天穿上暖和和；skirt 是短裙。', tag: '服装词汇' },
    { id: 'ztb1-3', type: 'choice', q: '夏天天气热，适合穿：', options: ['a skirt 一条短裙', 'a big coat 一件厚外套', 'a sweater 一件毛衣', 'two scarves 两条围巾'], answer: 0, explain: 'skirt 短裙凉快适合夏天；sweater 毛衣、coat 外套都是保暖的，留给冬天。', tag: '生活常识' },
    { id: 'ztb1-4', type: 'choice', q: '下雨出门要带的"雨伞"是：', options: ['umbrella', 'sweater', 'coat', 'skirt'], answer: 0, explain: 'umbrella 雨伞，下雨打伞，别淋湿衣服哦。', tag: '日常用品' },
    { id: 'ztb1-5', type: 'judge', q: '"Take off your shoes." 的意思是"脱下你的鞋子"。', options: ['√ 对', '✗ 错'], answer: 0, explain: 'put on 穿上，take off 脱下，一对反义短语。', tag: '动词短语' },
    { id: 'ztb1-6', type: 'choice', q: '早上自己穿衣服，可以对妈妈说：', options: ['I can get dressed!', 'I can\'t do it!', 'Help me all the time!', 'You do it for me.'], answer: 0, explain: 'get dressed 穿好衣服，自己的事情自己做，能干又自信！', tag: '习惯养成' },
    { id: 'ztb1-7', type: 'choice', q: '"裤子"的英语是：', options: ['trousers', 'jacket', 'hat', 'glove'], answer: 0, explain: 'trousers 裤子，两条裤腿，所以总是带 s 哦。', tag: '服装词汇' },
    { id: 'ztb1-8', type: 'judge', q: '天冷了要穿外套，天热就不用穿了。', options: ['√ 对', '✗ 错'], answer: 0, explain: 'Cold day, put on a coat. 天冷加衣，热天减衣，跟着季节穿衣服。', tag: '生活常识' },
    { id: 'ztb1-9', type: 'choice', q: '外套穿反了，应该：', options: ['脱下来重新穿好', '就这样穿一天', '把外套扔掉', '再套一件外套'], answer: 0, explain: '穿反了 take off 脱下再穿好，检查一下袖子和扣子！', tag: '习惯养成' },
    { id: 'ztb1-10', type: 'choice', q: '"cold" 的意思是：', options: ['寒冷的', '炎热的', '暖和的', '凉快的'], answer: 0, explain: 'cold 冷的，hot 热的，warm 暖和的，天气词要分清。', tag: '形容词' },
    { id: 'ztb1-11', type: 'choice', q: '"Put on" 的反义短语是：', options: ['put up', 'get up', 'take off', 'sit down'], answer: 2, explain: 'put on 穿上，take off 脱下——一对反义短语，穿衣脱衣都用得上。', tag: '动词短语' },
    { id: 'ztb1-12', type: 'choice', q: '穿在脚上的"鞋子"是：', options: ['shoe', 'hat', 'skirt', 'bag'], answer: 0, explain: 'shoe 鞋子，穿在脚上跑得快；hat 是帽子，戴在头上。', tag: '服装词汇' },
    { id: 'ztb1-13', type: 'choice', q: '"hot" 的意思是：', options: ['寒冷的', '温暖的', '凉快的', '炎热的'], answer: 3, explain: 'hot 热的，cold 冷的，warm 暖和的，cool 凉快的，天气词要分清。', tag: '形容词' },
    { id: 'ztb1-14', type: 'choice', q: '戴在手上保暖的"手套"是：', options: ['scarf', 'glove', 'coat', 'hat'], answer: 1, explain: 'glove 手套，一双套在小手上，冬天不怕冻。', tag: '服装词汇' },
    { id: 'ztb1-15', type: 'choice', q: '"get dressed" 的意思是：', options: ['脱衣服', '去睡觉', '穿好衣服', '去洗澡'], answer: 2, explain: 'get dressed 穿好衣服，早上自己穿衣服，能干又自信！', tag: '短语理解' },
    { id: 'ztb1-16', type: 'choice', q: '夏天出太阳，出门要戴上：', options: ['a cap 一顶帽子', 'a scarf 一条围巾', 'a big coat 一件厚外套', 'two sweaters 两件毛衣'], answer: 0, explain: 'a cap 遮阳帽，戴头上挡太阳；围巾和毛衣是冷天才用的。', tag: '生活常识' },
    { id: 'ztb1-17', type: 'choice', q: '睡觉前脱下的鞋子要：', options: ['扔到床底下', '穿进被窝里', '放到窗台上', '摆放整齐'], answer: 3, explain: '鞋子摆放整齐，早上起来一穿就走，好习惯天天见。', tag: '习惯养成' },
    { id: 'ztb1-18', type: 'judge', q: '天冷出门前，要把外套穿好、扣子扣好。', options: ['√ 对', '✗ 错'], answer: 0, explain: '对！Cold day, put on a coat. 天冷加衣，扣好扣子才暖和。', tag: '习惯养成' },
    { id: 'ztb1-19', type: 'judge', q: '"sweater" 是夏天穿的。', options: ['√ 对', '✗ 错'], answer: 1, explain: '错！sweater 是保暖的毛衣，冬天穿；夏天要穿凉快的衣服。', tag: '服装词汇' },
    { id: 'ztb1-20', type: 'judge', q: '"Put on your shoes." 是让你把鞋脱掉。', options: ['√ 对', '✗ 错'], answer: 1, explain: '错！put on 是穿上，这句话是"穿上你的鞋子"；脱下要用 take off。', tag: '短语理解' },
  ],
  ztb2: [
    { id: 'ztb2-1', type: 'choice', q: '"Play safely" 的意思是：', options: ['安全地玩耍', '大声地喊叫', '飞快地奔跑', '开心地吃饭'], answer: 0, explain: 'safely 安全地，play safely 安全玩耍，安全第一要记牢！', tag: '短语理解' },
    { id: 'ztb2-2', type: 'choice', q: '下课在走廊里，应该：', options: ['慢慢走 walk slowly', '用力推 push', '大声喊 shout', '追着跑 run fast'], answer: 0, explain: '走廊里要 walk slowly 慢慢走，推、喊、跑都会伤到人。', tag: '安全规则' },
    { id: 'ztb2-3', type: 'choice', q: '"Don\'t push!" 的意思是：', options: ['不要推挤！', '不要睡觉！', '不要吃饭！', '不要说话！'], answer: 0, explain: 'push 推，Don\'t... 不要……，劝阻别人时用这个句型。', tag: '句型' },
    { id: 'ztb2-4', type: 'choice', q: '荡秋千时正确的做法是：', options: ['坐稳、双手抓紧', '站着荡', '推前面的同学', '荡得越高越站起来'], answer: 0, explain: '坐稳抓紧再荡，危险动作 Don\'t do it! 一个都不能做。', tag: '安全规则' },
    { id: 'ztb2-5', type: 'judge', q: '上下楼梯要靠右慢行，不推不挤。', options: ['√ 对', '✗ 错'], answer: 0, explain: '上下楼梯靠右走，一步一步踩踏实，安全习惯天天有。', tag: '安全规则' },
    { id: 'ztb2-6', type: 'choice', q: '看到小伙伴要摔倒，你应该：', options: ['赶紧扶一把', '哈哈大笑', '快跑开', '推他一把'], answer: 0, explain: '扶一把、问一句 Are you OK?，互相帮助才安全。', tag: '品德养成' },
    { id: 'ztb2-7', type: 'choice', q: '在马路边玩耍是：', options: ['危险的 dangerous', '安全的 safe', '好玩的 fun', '安静的 quiet'], answer: 0, explain: 'dangerous 危险的，马路边车多，千万不能玩耍！', tag: '安全词汇' },
    { id: 'ztb2-8', type: 'judge', q: '玩滑梯不用排队，谁跑得快谁先玩。', options: ['√ 对', '✗ 错'], answer: 1, explain: '玩滑梯要排队 wait for my turn，一个一个来，推推挤挤会摔伤。', tag: '安全规则' },
    { id: 'ztb2-9', type: 'choice', q: '"shout" 的意思是：', options: ['大喊大叫', '轻轻说话', '安静看书', '慢慢走路'], answer: 0, explain: 'shout 喊叫，图书馆和走廊里 Don\'t shout! 不要大喊大叫。', tag: '动词' },
    { id: 'ztb2-10', type: 'choice', q: '玩耍时受伤了，应该先：', options: ['告诉老师或家长', '自己躲起来', '继续玩', '哭个不停'], answer: 0, explain: '受伤先告诉大人：Tell your teacher. 告诉老师，及时处理好得快。', tag: '安全规则' },
    { id: 'ztb2-11', type: 'choice', q: '"Wait for my turn." 的意思是：', options: ['抢先去玩', '等轮到自己再玩', '不玩了', '看着别人玩'], answer: 1, explain: 'wait for my turn 等着轮到自己，排队守序人人夸。', tag: '短语理解' },
    { id: 'ztb2-12', type: 'choice', q: "\"Don't shout!\" 的意思是：", options: ['大声喊吧！', '吃点东西！', '跑快点！', '不要大喊大叫！'], answer: 3, explain: "Don't... 不要……，Don't shout! 在教室和走廊里要保持安静。", tag: '句型' },
    { id: 'ztb2-13', type: 'choice', q: '荡秋千时下面有小伙伴，应该：', options: ['等他走开再荡', '直接荡过去', '用力推他', '荡得更快'], answer: 0, explain: '等下面的人走开再荡，小心不伤人，安全玩耍笑哈哈。', tag: '安全规则' },
    { id: 'ztb2-14', type: 'choice', q: '"safe" 的意思是：', options: ['危险的', '伤心的', '安全的', '拥挤的'], answer: 2, explain: 'safe 安全的，dangerous 危险的，这一对反义词要记牢。', tag: '安全词汇' },
    { id: 'ztb2-15', type: 'choice', q: '"run" 的意思是：', options: ['走路', '跑', '坐', '睡'], answer: 1, explain: "run 跑，走廊里 Don't run! 要 walk slowly 慢慢走。", tag: '动词' },
    { id: 'ztb2-16', type: 'choice', q: '看到小伙伴在危险的地方玩，你应该：', options: ['拍手叫好', '躲远点不管', '跟着一起玩', '劝他离开，告诉大人'], answer: 3, explain: '劝一劝、告诉大人，把危险消灭在发生之前，才是好朋友。', tag: '品德养成' },
    { id: 'ztb2-17', type: 'choice', q: '提醒同学别推人，可以说：', options: ["Don't push!", "Don't eat!", "Don't sleep!", "Don't sing!"], answer: 0, explain: "push 推，Don't push! 不要推挤——推来推去会摔伤。", tag: '句型' },
    { id: 'ztb2-18', type: 'judge', q: '上下楼梯可以扶着扶手蹦着往下跳。', options: ['√ 对', '✗ 错'], answer: 1, explain: '错！上下楼梯要靠右慢行，一步一步踩踏实，蹦跳容易摔伤。', tag: '安全规则' },
    { id: 'ztb2-19', type: 'judge', q: '小伙伴摔倒受伤了，先告诉老师，再陪着他。', options: ['√ 对', '✗ 错'], answer: 0, explain: '对！先找大人帮忙，再陪陪小伙伴，互相帮助才安全。', tag: '品德养成' },
    { id: 'ztb2-20', type: 'judge', q: '马路边车多，在那里玩耍很安全。', options: ['√ 对', '✗ 错'], answer: 1, explain: '错！马路边车来车往，很危险 dangerous，千万不能在那儿玩。', tag: '安全词汇' },
  ],
  ztb3: [
    { id: 'ztb3-1', type: 'choice', q: '"I can do it!" 的意思是：', options: ['我能做到！', '我不想做！', '你帮我做！', '我做不到！'], answer: 0, explain: 'I can do it! 我能行！相信自己，大声说出来！', tag: '短语理解' },
    { id: 'ztb3-2', type: 'choice', q: '把书"递给"同学，用动词：', options: ['pass', 'push', 'wash', 'draw'], answer: 0, explain: 'pass 递、传，Pass me the book, please. 请把书递给我。', tag: '动词' },
    { id: 'ztb3-3', type: 'choice', q: '"use" 的意思是：', options: ['使用', '扔掉', '踩踏', '藏起来'], answer: 0, explain: 'use 使用，Use the scissors carefully. 小心使用剪刀。', tag: '动词' },
    { id: 'ztb3-4', type: 'choice', q: '用剪刀剪纸时应该：', options: ['小心使用，用完收好', '拿着剪刀跑', '把剪刀指向别人', '乱剪一气'], answer: 0, explain: 'Use it carefully. 小心用，用完收好，安全第一！', tag: '安全规则' },
    { id: 'ztb3-5', type: 'judge', q: '同学搬不动书箱，我可以帮忙一起搬。', options: ['√ 对', '✗ 错'], answer: 0, explain: 'Let me help you. 我来帮你，互相帮助真温暖。', tag: '品德养成' },
    { id: 'ztb3-6', type: 'choice', q: '想请同学帮忙，可以说：', options: ['Can you help me?', 'You must go away.', 'I don\'t need you.', 'Watch TV with me.'], answer: 0, explain: 'Can you help me? 你能帮我吗？客气请求，别人更愿意帮。', tag: '句型' },
    { id: 'ztb3-7', type: 'choice', q: '擦桌子要用到的工具是：', options: ['a cloth 一块抹布', 'a spoon 一个勺子', 'a cup 一个杯子', 'a toothbrush 一把牙刷'], answer: 0, explain: 'cloth 抹布，Use a cloth to clean the table. 用抹布擦桌子。', tag: '日常用品' },
    { id: 'ztb3-8', type: 'judge', q: '自己的书包都让爸爸妈妈整理，我不用动手。', options: ['√ 对', '✗ 错'], answer: 1, explain: 'I can do it! 自己的事情自己做，整理书包是小本领，小小年纪有担当。', tag: '习惯养成' },
    { id: 'ztb3-9', type: 'choice', q: '妈妈做饭时，你可以帮忙：', options: ['摆碗筷 set the table', '玩玩具', '看电视', '跑来跑去'], answer: 0, explain: 'set the table 摆碗筷，做个能干的小帮手！', tag: '劳动习惯' },
    { id: 'ztb3-10', type: 'choice', q: '别人帮了你，除了说谢谢还可以：', options: ['下次也帮助他', '转身就跑', '假装没发生', '让他再帮一次'], answer: 0, explain: 'Thank you! + 下次我也帮你，友谊就是这样暖暖的。', tag: '品德养成' },
    { id: 'ztb3-11', type: 'choice', q: '"wash" 的意思是：', options: ['画', '扔', '洗', '买'], answer: 2, explain: 'wash 洗，Wash your hands. 洗洗手，讲卫生。', tag: '动词' },
    { id: 'ztb3-12', type: 'choice', q: '"Can you help me?" 的意思是：', options: ['我不需要你。', '你能帮我吗？', '你走开。', '我帮你。'], answer: 1, explain: 'Can you help me? 你能帮我吗？客气地请求，别人更愿意帮。', tag: '短语理解' },
    { id: 'ztb3-13', type: 'choice', q: '剪刀用完应该：', options: ['递给同学玩', '插在桌子上', '放在地上', '收进文具盒里'], answer: 3, explain: '用完收好再说话——剪刀尖尖的，收进盒子里才安全。', tag: '安全规则' },
    { id: 'ztb3-14', type: 'choice', q: '在学校值日，可以帮忙：', options: ['扫地、擦黑板', '只玩不干活', '把扫把藏起来', '活儿全推给别人'], answer: 0, explain: '扫地、擦黑板都是值日小任务，做能干的小帮手！', tag: '劳动习惯' },
    { id: 'ztb3-15', type: 'choice', q: '递东西给同学时，可以说：', options: ["I don't know.", 'Go home!', 'Here you are.', 'Stand up!'], answer: 2, explain: 'Here you are. 给你——递东西时说这句，礼貌又大方。', tag: '句型' },
    { id: 'ztb3-16', type: 'choice', q: '扫地要用到的工具是：', options: ['a cup 一个杯子', 'a broom 一把扫把', 'a knife 一把小刀', 'a hat 一顶帽子'], answer: 1, explain: 'a broom 扫把，拿着它把地扫得干干净净。', tag: '日常用品' },
    { id: 'ztb3-17', type: 'choice', q: '早上起床后，能干的小朋友会自己：', options: ['一直睡懒觉', '等妈妈喂饭', '玩着不上学', '穿好衣服'], answer: 3, explain: 'get dressed 自己穿衣，自己的事情自己做！', tag: '习惯养成' },
    { id: 'ztb3-18', type: 'judge', q: '帮助别人是快乐的，看到有困难要主动搭把手。', options: ['√ 对', '✗ 错'], answer: 0, explain: '对！Let me help you. 我来帮你——帮助别人，自己也开心。', tag: '品德养成' },
    { id: 'ztb3-19', type: 'judge', q: '拿着剪刀和同学打闹很有趣，可以做。', options: ['√ 对', '✗ 错'], answer: 1, explain: '错！剪刀尖尖的，打闹会伤到人，Use it carefully. 要小心使用。', tag: '安全规则' },
    { id: 'ztb3-20', type: 'judge', q: '摆碗筷、擦桌子都是我能帮上的小家务。', options: ['√ 对', '✗ 错'], answer: 0, explain: '对！set the table 摆碗筷，擦桌子也不难，小家务我也能行。', tag: '劳动习惯' },
  ],
  ztb4: [
    { id: 'ztb4-1', type: 'choice', q: '"Let\'s design a park!" 的意思是：', options: ['我们来设计一座公园吧！', '我们去公园玩吧！', '我们把公园弄脏吧！', '我们住进公园吧！'], answer: 0, explain: 'design 设计，design a park 设计公园，动手又动脑！', tag: '短语理解' },
    { id: 'ztb4-2', type: 'choice', q: '公园里的"大树"是：', options: ['tree', 'flower', 'lake', 'hill'], answer: 0, explain: 'tree 树，Trees are green. 大树绿油油，还能净化空气。', tag: '自然词汇' },
    { id: 'ztb4-3', type: 'choice', q: '公园里能划船的"湖"是：', options: ['lake', 'tree', 'road', 'bench'], answer: 0, explain: 'lake 湖，There is a lake in the park. 公园里有个湖。', tag: '自然词汇' },
    { id: 'ztb4-4', type: 'choice', q: '香香的"花"是：', options: ['flower', 'tree', 'grass', 'hill'], answer: 0, explain: 'flower 花，Don\'t pick the flowers! 不要摘花哦。', tag: '自然词汇' },
    { id: 'ztb4-5', type: 'judge', q: '"hill" 的意思是"小山"。', options: ['√ 对', '✗ 错'], answer: 0, explain: 'hill 小山，爬上小山看风景：Climb the hill! 爬上小山！', tag: '自然词汇' },
    { id: 'ztb4-6', type: 'choice', q: '说公园里"有一个湖"，用：', options: ['There is a lake.', 'I have a lake.', 'It\'s a lake.', 'They are lakes.'], answer: 0, explain: 'There is... 有（一个）……，介绍景物用这个句型。', tag: '句型' },
    { id: 'ztb4-7', type: 'choice', q: '公园的长椅是用来：', options: ['坐下来休息的', '站上去跳的', '刻字画画的', '推来推去的'], answer: 0, explain: 'bench 长椅，坐一坐歇一歇，爱护公物人人夸。', tag: '公物爱护' },
    { id: 'ztb4-8', type: 'judge', q: '公园里的花很漂亮，可以摘一朵带回家。', options: ['√ 对', '✗ 错'], answer: 1, explain: 'Don\'t pick the flowers! 花是大家的，留在公园里大家看。', tag: '品德养成' },
    { id: 'ztb4-9', type: 'choice', q: '设计公园时，下面哪个想法最好？', options: ['留一块草坪给大家野餐', '把湖水抽干', '砍掉所有大树', '到处盖满房子'], answer: 0, explain: '好公园要有树、有湖、有草坪，大家一起玩耍才快乐！', tag: '创意表达' },
    { id: 'ztb4-10', type: 'choice', q: '在公园里看到垃圾，应该：', options: ['捡起来扔进垃圾桶', '踢来踢去', '假装没看见', '再扔一个'], answer: 0, explain: 'Keep the park clean! 捡起垃圾扔进桶，公园美丽我做主。', tag: '环保意识' },
    { id: 'ztb4-11', type: 'choice', q: '公园里绿绿的"小草"是：', options: ['lake', 'flower', 'tree', 'grass'], answer: 3, explain: 'grass 小草，绿油油的草坪别乱踩。', tag: '自然词汇' },
    { id: 'ztb4-12', type: 'choice', q: '"design" 的意思是：', options: ['设计', '睡觉', '跑步', '吃饭'], answer: 0, explain: 'design 设计，design a park 设计公园，动手又动脑！', tag: '短语理解' },
    { id: 'ztb4-13', type: 'choice', q: '公园的长椅上不能：', options: ['坐下来休息', '等爸爸妈妈', '用刀刻字画画', '看风景'], answer: 2, explain: '长椅是大家的，坐一坐歇一歇可以，刻字画画会把椅弄伤。', tag: '公物爱护' },
    { id: 'ztb4-14', type: 'choice', q: '说"公园里有许多树"，用哪句？', options: ['I like trees.', 'There are many trees in the park.', 'Trees are green.', "Let's plant trees."], answer: 1, explain: 'There are... 有（很多）……，介绍公园的景物就用它。', tag: '句型' },
    { id: 'ztb4-15', type: 'choice', q: '设计公园时，我想在大树下放：', options: ['什么也不放', '一堵高墙把路堵住', '很多垃圾', '长椅和秋千，让大家休息玩耍'], answer: 3, explain: '大树配长椅和秋千，累了能歇，玩得好笑，人人喜欢这样的公园。', tag: '创意表达' },
    { id: 'ztb4-16', type: 'choice', q: '爱护公园，下面哪种做法对？', options: ['走在小路上，不踩花草', '在树上刻名字', '把垃圾扔进湖里', '摘花带回家'], answer: 0, explain: '花草是公园的宝贝，走小路、不踩踏，Keep the park clean! 保持公园干净。', tag: '环保意识' },
    { id: 'ztb4-17', type: 'choice', q: '公园里能听到"小鸟"唱歌，小鸟是：', options: ['fish', 'duck', 'bird', 'bee'], answer: 2, explain: 'bird 小鸟，在枝头唱歌；fish 小鱼游在水里。', tag: '自然词汇' },
    { id: 'ztb4-18', type: 'judge', q: '"lake" 的意思是"小山"。', options: ['√ 对', '✗ 错'], answer: 1, explain: '错！lake 是湖，hill 才是小山，两个词别弄混了。', tag: '自然词汇' },
    { id: 'ztb4-19', type: 'judge', q: '喝完的饮料瓶可以随手扔在公园草地上。', options: ['√ 对', '✗ 错'], answer: 1, explain: '错！要捡起来扔进垃圾桶，公园干净美丽，大家玩得才开心。', tag: '环保意识' },
    { id: 'ztb4-20', type: 'judge', q: '公园是大家的，爱护公园人人有责。', options: ['√ 对', '✗ 错'], answer: 0, explain: '对！公园里的花、草、长椅都是大家的，一起爱护它。', tag: '品德养成' },
  ],
  ztb5: [
    { id: 'ztb5-1', type: 'choice', q: '"Let\'s play together!" 的意思是：', options: ['我们一起玩吧！', '我们一起睡觉吧！', '我们一起学习吧！', '我们一起吃饭吧！'], answer: 0, explain: 'together 一起，Let\'s play together! 一起玩最开心！', tag: '短语理解' },
    { id: 'ztb5-2', type: 'choice', q: '两个人轮流跳的"绳"是：', options: ['rope 跳绳', 'ball 皮球', 'kite 风筝', 'bike 自行车'], answer: 0, explain: 'rope 绳，跳绳 jump rope，锻炼身体顶呱呱。', tag: '玩具词汇' },
    { id: 'ztb5-3', type: 'choice', q: '玩皮球时可以说：', options: ['Let\'s play ball!', 'Let\'s play sleep!', 'Let\'s play eat!', 'Let\'s play cry!'], answer: 0, explain: 'play ball 玩球，play 后面接球类运动不加 the。', tag: '表达' },
    { id: 'ztb5-4', type: 'choice', q: '输了游戏应该：', options: ['大方握手祝贺赢家', '把玩具扔掉', '再也不玩了', '哭闹耍赖'], answer: 0, explain: '胜不骄败不馁，说声 Good game! 下次再努力！', tag: '品德养成' },
    { id: 'ztb5-5', type: 'judge', q: '和小伙伴一起玩玩具，要轮流分享。', options: ['√ 对', '✗ 错'], answer: 0, explain: 'Take turns. 轮流玩，Share your toys. 分享玩具真快乐。', tag: '品德养成' },
    { id: 'ztb5-6', type: 'choice', q: '好朋友摔倒了，你应该：', options: ['扶他起来问他疼不疼', '跑开不管', '笑话他', '再推一下'], answer: 0, explain: 'Are you OK? Let me help you. 关心伙伴，友谊长长久久。', tag: '品德养成' },
    { id: 'ztb5-7', type: 'choice', q: '想加入小伙伴的游戏，先说：', options: ['Can I play, too?', 'Go away!', 'This is mine!', 'I\'m leaving!'], answer: 0, explain: 'Can I play, too? 我也能一起玩吗？有礼貌地加入大家更欢迎。', tag: '句型' },
    { id: 'ztb5-8', type: 'judge', q: '玩得满头大汗，可以马上脱掉衣服吹冷风。', options: ['√ 对', '✗ 错'], answer: 1, explain: '出汗后吹冷风容易感冒，先擦汗休息一会儿再脱外套。', tag: '健康习惯' },
    { id: 'ztb5-9', type: 'choice', q: '游戏结束后要：', options: ['把玩具收好', '把玩具乱扔', '把玩具藏起来', '把玩具弄坏'], answer: 0, explain: 'Put away the toys. 收好玩具，下次再玩，教室也整洁。', tag: '习惯养成' },
    { id: 'ztb5-10', type: 'choice', q: '和小伙伴玩得开心，可以说：', options: ['I\'m so happy!', 'I\'m so sad.', 'I\'m tired of you.', 'Go away!'], answer: 0, explain: 'I\'m so happy! 我太开心啦！把快乐说出来，感染小伙伴。', tag: '表达' },
    { id: 'ztb5-11', type: 'choice', q: '蓝蓝天空飞的"风筝"是：', options: ['ball', 'kite', 'bike', 'rope'], answer: 1, explain: 'kite 风筝，天上飞得高；ball 皮球在地上滚。', tag: '玩具词汇' },
    { id: 'ztb5-12', type: 'choice', q: '邀请好朋友一起玩，可以说：', options: ["I'm tired.", 'No games!', "Let's play together!", 'Goodbye!'], answer: 2, explain: "Let's play together! 我们一起玩吧——有礼貌地邀请，大家一起乐。", tag: '句型' },
    { id: 'ztb5-13', type: 'choice', q: '"bike" 的意思是：', options: ['自行车', '皮球', '风筝', '跳绳'], answer: 0, explain: 'bike 自行车，骑车要戴好头盔，注意安全哦。', tag: '玩具词汇' },
    { id: 'ztb5-14', type: 'choice', q: '玩了一个小时游戏，应该：', options: ['继续玩不休息', '躺着不动了', '把玩具扔掉', '休息一会儿，喝点水'], answer: 3, explain: '玩一会儿歇一歇，喝点水，劳逸结合身体好。', tag: '健康习惯' },
    { id: 'ztb5-15', type: 'choice', q: '好朋友赢了比赛，你可以说：', options: ['You lose!', 'Well done!', "I'm first!", 'Go away!'], answer: 1, explain: 'Well done! 干得好——为朋友鼓掌，友谊更长久。', tag: '表达' },
    { id: 'ztb5-16', type: 'choice', q: '小伙伴的玩具想借来玩，先要：', options: ['直接拿走', '藏起来', '得到同意再玩', '弄坏了再说'], answer: 2, explain: '别人的玩具要先用嘴巴问："可以借我玩吗？"同意了再拿。', tag: '品德养成' },
    { id: 'ztb5-17', type: 'choice', q: '玩具弄坏了要：', options: ['主动告诉大人，一起修好', '偷偷藏起来', '说不知道', '怪别人弄的'], answer: 0, explain: '做错事不害怕，主动说出来，大家一起想办法修好它。', tag: '习惯养成' },
    { id: 'ztb5-18', type: 'judge', q: '玩累了先擦擦汗、歇一歇，再喝水休息。', options: ['√ 对', '✗ 错'], answer: 0, explain: '对！先休息再喝水，身体慢慢缓过来，才不容易生病。', tag: '健康习惯' },
    { id: 'ztb5-19', type: 'judge', q: '输了游戏就大发脾气，把玩具踢飞。', options: ['√ 对', '✗ 错'], answer: 1, explain: '错！输了大方握手说 Good game，下次再努力，才是好孩子。', tag: '品德养成' },
    { id: 'ztb5-20', type: 'judge', q: "\"I'm so happy.\" 的意思是\"我很生气\"。", options: ['√ 对', '✗ 错'], answer: 1, explain: '错！happy 是开心，这句话是"我太开心啦"；生气是 angry。', tag: '表达' },
  ],
  ztbr: [
    { id: 'ztbr-1', type: 'choice', q: '"Summer camp" 的意思是：', options: ['夏令营', '冬令营', '运动会', '生日会'], answer: 0, explain: 'summer 夏天 + camp 营地 = summer camp 夏令营，快乐集合啦！', tag: '短语理解' },
    { id: 'ztbr-2', type: 'choice', q: '下面哪件是冬天穿的？', options: ['sweater 毛衣', 'skirt 短裙', 'T-shirt T恤', 'shorts 短裤'], answer: 0, explain: 'sweater 毛衣保暖冬天穿；短裙短裤是夏天的凉快装备。', tag: '单词分类' },
    { id: 'ztbr-3', type: 'choice', q: '在走廊里看到"禁止奔跑"的标志，你应该：', options: ['慢慢走', '跑快点', '蹦蹦跳跳', '推着同学跑'], answer: 0, explain: 'Don\'t run. 标志在提醒：walk slowly 慢慢走，安全最重要。', tag: '安全规则' },
    { id: 'ztbr-4', type: 'choice', q: '"Pass me the pencil, please." 的意思是：', options: ['请把铅笔递给我。', '请把铅笔借给我。', '请帮我削铅笔。', '请把铅笔收起来。'], answer: 0, explain: 'pass 递给，Pass me..., please. 请递给我……，礼貌请求。', tag: '句型' },
    { id: 'ztbr-5', type: 'judge', q: '公园里的湖水很美，但不能独自下水游泳。', options: ['√ 对', '✗ 错'], answer: 0, explain: 'Don\'t swim alone! 不独自下水，安全时刻记心间。', tag: '安全规则' },
    { id: 'ztbr-6', type: 'choice', q: '公园里有的景物是：', options: ['trees, flowers and a lake', 'beds, desks and sofas', 'knives, forks and plates', 'cars, buses and trains'], answer: 0, explain: '树、花、湖都在公园里；床桌沙发在家里，餐具在餐桌上。', tag: '单词分类' },
    { id: 'ztbr-7', type: 'choice', q: '想帮妈妈拿东西，可以说：', options: ['Let me help you.', 'You help me.', 'I can\'t help.', 'Go away, Mum!'], answer: 0, explain: 'Let me help you. 让我来帮你，做妈妈的贴心小帮手。', tag: '句型' },
    { id: 'ztbr-8', type: 'choice', q: '和夏令营的新朋友认识，先说：', options: ['Hello! I\'m...', 'Goodbye!', 'Don\'t talk to me.', 'Give me that!'], answer: 0, explain: 'Hello! I\'m... 你好，我是……，自我介绍交新朋友。', tag: '交友' },
    { id: 'ztbr-9', type: 'judge', q: '玩滑梯时不推不挤，排队等候。', options: ['√ 对', '✗ 错'], answer: 0, explain: 'Wait for your turn. 等待轮到自己，安全玩耍人人夸。', tag: '安全规则' },
    { id: 'ztbr-10', type: 'choice', q: '夏令营要出发了，你准备的东西是：', options: ['水壶、帽子和背包', '很多很多糖果', '十件厚外套', '一整箱玩具'], answer: 0, explain: '收拾行装要实用：water bottle, cap and backpack，轻装出发！', tag: '生活常识' },
    { id: 'ztbr-11', type: 'choice', q: '下面哪个是衣服？', options: ['ball 球', 'lake 湖', 'sweater 毛衣', 'tree 树'], answer: 2, explain: 'sweater 毛衣是衣服；球是玩具，湖和树是公园里的景物。', tag: '单词分类' },
    { id: 'ztbr-12', type: 'choice', q: '"take off" 的意思是：', options: ['穿上', '举起', '坐下', '脱下'], answer: 3, explain: 'take off 脱下，put on 穿上——一对反义短语再见面啦。', tag: '短语理解' },
    { id: 'ztbr-13', type: 'choice', q: '夏令营去爬山，要穿的鞋子是：', options: ['拖鞋', '运动鞋', '大人的高跟鞋', '旱冰鞋'], answer: 1, explain: '爬山要走好多路，运动鞋防滑又舒服，安全第一。', tag: '生活常识' },
    { id: 'ztbr-14', type: 'choice', q: '夏令营的新朋友问你叫什么名字，你回答：', options: ["I'm Li Ming.", 'Goodbye!', 'No!', 'Thank you!'], answer: 0, explain: "I'm... 我是……，说出自己的名字，新朋友就认识你啦。", tag: '交友' },
    { id: 'ztbr-15', type: 'choice', q: '想请营友帮忙递水壶，可以说：', options: ['Give it to me now!', "I don't want it.", 'Please pass me the bottle.', 'You go away.'], answer: 2, explain: 'Please pass me... 请递给我……，加上 please 更有礼貌。', tag: '句型' },
    { id: 'ztbr-16', type: 'choice', q: '下面哪个不是公园里的景物？', options: ['tree 树', 'flower 花', 'lake 湖', 'bus 公共汽车'], answer: 3, explain: '树、花、湖都在公园里，公共汽车在马路上跑。', tag: '单词分类' },
    { id: 'ztbr-17', type: 'choice', q: '夏令营划船时应该：', options: ['站起来摇晃小船', '穿好救生衣，坐稳', '把水泼向别人', '一个人偷偷下水'], answer: 1, explain: '穿好救生衣坐稳不乱动，划船安全又开心。', tag: '安全规则' },
    { id: 'ztbr-18', type: 'judge', q: '大冷天穿 T-shirt 和短裤最合适。', options: ['√ 对', '✗ 错'], answer: 1, explain: '错！大冷天要穿 sweater 毛衣保暖，短袖短裤是夏天的装备。', tag: '单词分类' },
    { id: 'ztbr-19', type: 'judge', q: '"Let me help you." 的意思是"我来帮你"。', options: ['√ 对', '✗ 错'], answer: 0, explain: '对！Let me help you. 我来帮你——夏令营里互相帮助最温暖。', tag: '短语理解' },
    { id: 'ztbr-20', type: 'judge', q: '和新朋友分别时说 "Goodbye!"，很有礼貌。', options: ['√ 对', '✗ 错'], answer: 0, explain: '对！Goodbye! 再见——好好告别，下次再一起玩。', tag: '交友' },
  ],
}
