// 人教版PEP英语 四年级上册（三年级起点·六三制 2025秋新版·人民教育出版社）随堂知识点题库
// 教材：义务教育教科书 英语（PEP）四年级上册（2025 秋版）· 人民教育出版社
// 目录（电子课本网 dzkbw pep4s_2025 权威核对）：
//   Unit 1 Helping at home（A How are families different? / B How can we help our family?）
//   Unit 2 My friends（A Who are your friends? / B How do we choose our friends?）
//   Unit 3 Places we live in（A What can we see in a community? / B What do people do in a community?）
//   Unit 4 Helping in the community（A What jobs are important? / B How can young people help?）
//   Unit 5 The weather and us（A How can the weather be different? / B What do we do in different weather?）
//   Unit 6 Changing for the seasons（A What do we wear? / B What do we do in different seasons?）
//   Revision: Let's help!
// 每单元一关，每单元 20 题（2026-12 扩充，关卡组卷每次抽 10 题），共 7 关 140 题，题目 id 前缀 zd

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
    id: 'zd1',
    name: 'Unit 1',
    title: 'Helping at home',
    emoji: '🏠',
    color: 'amber',
    lessons: ['How are families different?', 'How can we help our family?', 'Project: Happy family poster'],
    intro: '家人每天都在忙什么？家务小帮手就是我！',
  },
  {
    id: 'zd2',
    name: 'Unit 2',
    title: 'My friends',
    emoji: '🧑‍🤝‍🧑',
    color: 'orange',
    lessons: ['Who are your friends?', 'How do we choose our friends?', 'Project: Friend book'],
    intro: '介绍我的好朋友，真诚友善才是友谊的魔法！',
  },
  {
    id: 'zd3',
    name: 'Unit 3',
    title: 'Places we live in',
    emoji: '🏘️',
    color: 'lime',
    lessons: ['What can we see in a community?', 'What do people do in a community?', 'Project: Dream community'],
    intro: '公园、医院、商店……我的社区生活真方便！',
  },
  {
    id: 'zd4',
    name: 'Unit 4',
    title: 'Helping in the community',
    emoji: '🦺',
    color: 'teal',
    lessons: ['What jobs are important?', 'How can young people help?', 'Project: School helpers'],
    intro: '医生、司机、清洁工……每个岗位都在帮助大家！',
  },
  {
    id: 'zd5',
    name: 'Unit 5',
    title: 'The weather and us',
    emoji: '🌦️',
    color: 'rose',
    lessons: ['How can the weather be different?', 'What do we do in different weather?', 'Project: Weather reminder'],
    intro: '晴天雨天大不同，看天出门有妙招！',
  },
  {
    id: 'zd6',
    name: 'Unit 6',
    title: 'Changing for the seasons',
    emoji: '🍂',
    color: 'cyan',
    lessons: ['What do we wear in different seasons?', 'What do we do in different seasons?', 'Project: Travel card'],
    intro: '春夏秋冬换衣裳，四季活动乐不停！',
  },
  {
    id: 'zdr',
    name: 'Revision',
    title: "Let's help!",
    emoji: '🌟',
    color: 'pink',
    lessons: ["Let's help!", '常用表达语', '综合复习'],
    intro: '帮助家人、帮助社区，把四上学过的本领全用上！',
  },
]

export const QUESTIONS: Record<string, Question[]> = {
  zd1: [
    { id: 'zd1-1', type: 'choice', q: '"Helping at home" 的意思是：', options: ['在家帮忙做家务', '在家里玩', '在家写作业', '在家睡觉'], answer: 0, explain: 'help 帮助，helping at home 在家帮忙，家务人人有份！', tag: '短语理解' },
    { id: 'zd1-2', type: 'choice', q: '"sweep the floor" 的意思是：', options: ['扫地', '洗碗', '浇花', '叠衣服'], answer: 0, explain: 'sweep 扫，sweep the floor 扫地；wash the dishes 洗碗。', tag: '家务' },
    { id: 'zd1-3', type: 'choice', q: '妈妈做饭很忙，你可以：', options: ['帮忙摆碗筷', '只顾看电视', '催她快点', '把零食吃光'], answer: 0, explain: 'Set the table. 摆碗筷，做家务小帮手，家人更轻松！', tag: '家务' },
    { id: 'zd1-4', type: 'choice', q: '"How are families different?" 是在问：', options: ['家庭之间有什么不同？', '家人在做什么？', '你爱家人吗？', '你家在哪里？'], answer: 0, explain: 'different 不同的，每个家庭的日常都不一样，互相了解真有趣。', tag: '句型' },
    { id: 'zd1-5', type: 'judge', q: '衣服脱下来应该叠好放整齐，而不是随手一扔。', options: ['√ 对', '✗ 错'], answer: 0, explain: 'Fold your clothes. 叠衣服，整理收纳好习惯，房间整齐心情好！', tag: '习惯养成' },
    { id: 'zd1-6', type: 'choice', q: '"My dad cooks dinner." 的意思是：', options: ['我爸爸做晚饭。', '我爸爸吃晚饭。', '我爸爸买菜。', '我爸爸洗碗。'], answer: 0, explain: 'cook 做饭（动词），cooks dinner 做晚饭，有的家庭是爸爸下厨哦。', tag: '句型' },
    { id: 'zd1-7', type: 'choice', q: '想主动帮忙，可以说：', options: ['What can I do?', 'Leave me alone!', 'It\'s not my job.', 'I\'m busy!'], answer: 0, explain: 'What can I do? 我能做点什么？主动询问，帮忙有方向！', tag: '句型' },
    { id: 'zd1-8', type: 'choice', q: '弟弟妹妹还小，作为哥哥姐姐应该：', options: ['照顾他们', '欺负他们', '抢他们玩具', '不理他们'], answer: 0, explain: 'care about... 关心照顾，家人之间要互相关爱。', tag: '品德养成' },
    { id: 'zd1-9', type: 'choice', q: '给花园里的花"浇水"是：', options: ['water the flowers', 'wash the flowers', 'cut the flowers', 'eat the flowers'], answer: 0, explain: 'water 作动词"浇水"，water the flowers 给花浇水。', tag: '动词短语' },
    { id: 'zd1-10', type: 'judge', q: '有些家庭爸爸做饭多，有些家庭妈妈做饭多，这都很正常。', options: ['√ 对', '✗ 错'], answer: 0, explain: '每个家庭的分工不同，互相体谅、彼此帮助才是关键！', tag: '情感态度' },
    { id: 'zd1-11', type: 'choice', q: '"wash the dishes" 的意思是：', options: ['扫地', '洗碗', '擦桌子', '叠衣服'], answer: 1, explain: 'wash 洗，dishes 盘子（dish 的复数），wash the dishes 就是洗碗，饭后帮忙洗洗碗吧！', tag: '家务' },
    { id: 'zd1-12', type: 'choice', q: '"make the bed" 的意思是：', options: ['做一张床', '整理床铺', '躺在床上', '起床'], answer: 1, explain: 'make the bed 整理床铺，这里的 make 不是"制作"，固定搭配要整体记住。', tag: '动词短语' },
    { id: 'zd1-13', type: 'choice', q: '想问"你会做什么家务？"，应该说：', options: ['How old are you?', 'What do you like?', 'What can you do?', 'Where are you?'], answer: 2, explain: 'What can you do? 你会做什么？回答：I can sweep the floor. 我会扫地。', tag: '句型' },
    { id: 'zd1-14', type: 'choice', q: '家里的地板脏了，应该做的家务是：', options: ['wash the dishes', 'water the flowers', 'sweep the floor', 'set the table'], answer: 2, explain: 'floor 地板，sweep the floor 扫地，看到脏了主动打扫，真是家务小能手！', tag: '家务' },
    { id: 'zd1-15', type: 'judge', q: '做完作业后，把书包和桌面整理好，是个好习惯。', options: ['√ 对', '✗ 错'], answer: 0, explain: 'Tidy up! 收拾整齐，自己的事情自己做，书包桌面理干净，学习更高效！', tag: '习惯养成' },
    { id: 'zd1-16', type: 'choice', q: '妈妈累了，坐在沙发上休息，你应该：', options: ['把玩具扔得到处都是', '大声唱歌吵她', '拉着她陪我玩', '给她倒杯水，轻声说话'], answer: 3, explain: '家人累了要体谅，Let me help you. 让我来帮你，一句关心暖人心！', tag: '品德养成' },
    { id: 'zd1-17', type: 'choice', q: '"Can you help me?" 的意思是：', options: ['你能帮我吗？', '你好吗？', '你是谁？', '你在做什么？'], answer: 0, explain: 'Can you...? 你能……吗？请求别人帮助时用，回答可以说 Sure! 当然可以！', tag: '句型' },
    { id: 'zd1-18', type: 'judge', q: '"fly a kite" 是做家务的短语。', options: ['√ 对', '✗ 错'], answer: 1, explain: '错！fly a kite 是放风筝，属于户外活动；sweep the floor、wash the dishes 才是家务。', tag: '动词短语' },
    { id: 'zd1-19', type: 'judge', q: '做家务只是大人的事情，小孩子不用参与。', options: ['√ 对', '✗ 错'], answer: 1, explain: '错！家务是全家人的事，小朋友做力所能及的家务，家庭更温馨！', tag: '情感态度' },
    { id: 'zd1-20', type: 'choice', q: '"Many hands make light work." 这句谚语的意思是：', options: ['人多力量大', '人多手杂', '手越多越乱', '工作很轻松'], answer: 0, explain: 'many hands 很多双手，light work 轻松的活儿，大家一起动手，活儿就变轻松了！', tag: '短语理解' },
  ],
  zd2: [
    { id: 'zd2-1', type: 'choice', q: '"My friends" 单元教你：', options: ['认识朋友、珍惜友谊', '一个人玩耍', '和同学吵架', '抄别人作业'], answer: 0, explain: 'friend 朋友，好朋友是成长路上最好的礼物！', tag: '主题理解' },
    { id: 'zd2-2', type: 'choice', q: '"Who are your friends?" 回答正确的是：', options: ['Mike and Amy are my friends.', 'I\'m nine.', 'It\'s sunny.', 'I like apples.'], answer: 0, explain: '问"谁是你的朋友"，回答要说出朋友的名字。', tag: '句型' },
    { id: 'zd2-3', type: 'choice', q: '形容朋友"个子高的"，用：', options: ['tall', 'short', 'small', 'old'], answer: 0, explain: 'tall 高的，short 矮的/短的；My friend is tall. 我朋友高高的。', tag: '形容词' },
    { id: 'zd2-4', type: 'choice', q: '"She is kind." 的意思是：', options: ['她很友善。', '她很调皮。', '她很高。', '她很强壮。'], answer: 0, explain: 'kind 友善的、好心的，kind 的朋友人人都想交！', tag: '形容词' },
    { id: 'zd2-5', type: 'judge', q: '选朋友要看他是不是真诚友善，而不是看他有多少玩具。', options: ['√ 对', '✗ 错'], answer: 0, explain: 'How do we choose our friends? 真诚、善良、爱帮助人，才是好朋友的标准！', tag: '友谊观' },
    { id: 'zd2-6', type: 'choice', q: '"strong" 的意思是：', options: ['强壮的', '瘦弱的', '年轻的', '开心的'], answer: 0, explain: 'strong 强壮的，He is strong. 他很强壮。', tag: '形容词' },
    { id: 'zd2-7', type: 'choice', q: '朋友比赛输了很难过，你应该：', options: ['安慰鼓励他', '笑话他', '到处宣传', '不理他'], answer: 0, explain: '安慰朋友：Don\'t worry. You can do it next time!，鼓励最温暖！', tag: '品德养成' },
    { id: 'zd2-8', type: 'choice', q: '"He often helps me." 中 often 的意思是：', options: ['经常', '从不', '很少', '将来'], answer: 0, explain: 'often 经常，频度副词；他经常帮助我，真够朋友！', tag: '频度副词' },
    { id: 'zd2-9', type: 'choice', q: '介绍朋友给大家认识，可以说：', options: ['This is my friend, Lily.', 'I am Lily.', 'Lily is my mother.', 'That is a dog.'], answer: 0, explain: 'This is my friend, + 名字，介绍朋友的万能句！', tag: '句型' },
    { id: 'zd2-10', type: 'judge', q: '好朋友之间也要说"请"和"谢谢"。', options: ['√ 对', '✗ 错'], answer: 0, explain: 'Please 和 Thank you 对谁都要说，礼貌让友谊更长久！', tag: '礼貌用语' },
    { id: 'zd2-11', type: 'choice', q: '"short" 用来形容朋友的个子，意思是：', options: ['高的', '矮的', '强壮的', '友善的'], answer: 1, explain: 'short 矮的（也可以说短的），和 tall 高的是一对反义词。', tag: '形容词' },
    { id: 'zd2-12', type: 'choice', q: '"friendly" 的意思是：', options: ['安静的', '友好的', '严格的', '调皮的'], answer: 1, explain: 'friend 朋友 + ly = friendly 友好的，friendly 的朋友最受欢迎！', tag: '形容词' },
    { id: 'zd2-13', type: 'choice', q: '"Who is your best friend?" 是在问：', options: ['你朋友多大了？', '你朋友住在哪里？', '谁是你最好的朋友？', '你有几个朋友？'], answer: 2, explain: 'Who 谁，best friend 最好的朋友，回答要说出朋友的名字。', tag: '句型' },
    { id: 'zd2-14', type: 'choice', q: '想介绍"这是我的朋友萨拉。"，应该说：', options: ['I am Sarah.', 'This is my sister, Sarah.', 'This is my friend, Sarah.', 'Where is Sarah?'], answer: 2, explain: 'This is my friend, + 名字，是把朋友介绍给大家认识的常用句。', tag: '句型' },
    { id: 'zd2-15', type: 'choice', q: '"always" 的意思是：', options: ['从不', '经常', '有时', '总是'], answer: 3, explain: 'always 总是，often 经常，sometimes 有时，never 从不，频度从高到低。', tag: '频度副词' },
    { id: 'zd2-16', type: 'judge', q: '朋友帮你捡起掉在地上的书，你要说 Thank you!。', options: ['√ 对', '✗ 错'], answer: 0, explain: 'Thank you! 谢谢你！朋友之间也要有礼貌，得到帮助要道谢。', tag: '礼貌用语' },
    { id: 'zd2-17', type: 'choice', q: '新同学刚转来，还没有朋友，你应该：', options: ['主动邀请他一起玩', '只和原来的朋友玩', '在背后议论他', '让他一个人坐着'], answer: 0, explain: 'Let\'s play together! 我们一起玩吧！主动友善，新同学很快就有朋友了。', tag: '友谊观' },
    { id: 'zd2-18', type: 'judge', q: '朋友想借你的彩笔，你应该学会分享，大方地借给他。', options: ['√ 对', '✗ 错'], answer: 0, explain: 'Here you are. 给你！好朋友要学会分享，分享让友谊更长久！', tag: '品德养成' },
    { id: 'zd2-19', type: 'judge', q: '好朋友犯了错，应该提醒他，而不是帮他隐瞒。', options: ['√ 对', '✗ 错'], answer: 0, explain: '真正的朋友会互相提醒、共同进步，提醒的时候要有礼貌哦！', tag: '友谊观' },
    { id: 'zd2-20', type: 'choice', q: '"A friend in need is a friend indeed." 这句谚语告诉我们：', options: ['患难见真情', '朋友越多越好', '朋友要长得漂亮', '朋友要住在附近'], answer: 0, explain: 'in need 在困难的时候，indeed 真正的，困难时帮助你的朋友才是真正的朋友。', tag: '主题理解' },
  ],
  zd3: [
    { id: 'zd3-1', type: 'choice', q: '"Places we live in" 的意思是：', options: ['我们居住的地方', '我们去旅行', '我们上学的地方', '动物园'], answer: 0, explain: 'places 地方，live in 居住，社区家园大发现！', tag: '短语理解' },
    { id: 'zd3-2', type: 'choice', q: '生病了要去的地方是：', options: ['hospital 医院', 'park 公园', 'shop 商店', 'zoo 动物园'], answer: 0, explain: 'hospital 医院，医生护士在这里帮我们看病。', tag: '场所词汇' },
    { id: 'zd3-3', type: 'choice', q: '"community" 的意思是：', options: ['社区', '国家', '班级', '家庭'], answer: 0, explain: 'community 社区，我们身边的小区、街道都属于社区。', tag: '词汇' },
    { id: 'zd3-4', type: 'choice', q: '在社区里可以散步、锻炼的地方是：', options: ['park 公园', 'hospital 医院', 'bank 银行', 'cinema 电影院'], answer: 0, explain: 'park 公园，跑步、散步、放风筝，社区公园真热闹！', tag: '场所词汇' },
    { id: 'zd3-5', type: 'judge', q: '"There is a big park near my home." 意思是"我家附近有一个大公园"。', options: ['√ 对', '✗ 错'], answer: 0, explain: 'There is... 有……；near my home 在我家附近。', tag: '句型' },
    { id: 'zd3-6', type: 'choice', q: '买文具、买水果可以去：', options: ['shop 商店', 'hospital 医院', 'park 公园', 'playground 操场'], answer: 0, explain: 'shop 商店，community 里的超市和小店都是 shop。', tag: '场所词汇' },
    { id: 'zd3-7', type: 'choice', q: '在社区图书馆应该：', options: ['安静看书', '大声唱歌', '奔跑打闹', '吃东西'], answer: 0, explain: 'library 图书馆，Be quiet! 保持安静，做个文明读者。', tag: '场所规则' },
    { id: 'zd3-8', type: 'choice', q: '"What do people do in a community?" 是在问：', options: ['人们在社区里做什么？', '社区里有什么？', '社区在哪里？', '你喜欢社区吗？'], answer: 0, explain: '问"人们做什么"，回答：They walk and play in the park。', tag: '句型' },
    { id: 'zd3-9', type: 'choice', q: '爱护社区环境，应该：', options: ['垃圾分类入箱', '乱扔垃圾', '踩踏草坪', '在墙上画画'], answer: 0, explain: '爱护社区人人有责，垃圾入箱、爱护绿地，家园更美好！', tag: '品德养成' },
    { id: 'zd3-10', type: 'judge', q: 'restaurant（餐馆）是吃饭的地方。', options: ['√ 对', '✗ 错'], answer: 0, explain: 'restaurant 餐馆，社区里还有 school、post office 等场所。', tag: '场所词汇' },
    { id: 'zd3-11', type: 'choice', q: '"post office" 的意思是：', options: ['医院', '邮局', '公园', '警察局'], answer: 1, explain: 'post 邮寄，office 办公场所，post office 邮局，寄信、取包裹都去那里。', tag: '场所词汇' },
    { id: 'zd3-12', type: 'choice', q: '想看一场电影，应该去：', options: ['hospital 医院', 'cinema 电影院', 'bank 银行', 'school 学校'], answer: 1, explain: 'cinema 电影院，see a film 看电影，周末和家人一起去看电影真开心！', tag: '场所词汇' },
    { id: 'zd3-13', type: 'choice', q: '"Is there a park near your home?" 的肯定回答是：', options: ['Yes, it is.', 'Yes, I am.', 'Yes, there is.', 'No, there isn\'t.'], answer: 2, explain: 'Is there...? 有……吗？肯定回答 Yes, there is. 否定回答 No, there isn\'t.', tag: '句型' },
    { id: 'zd3-14', type: 'choice', q: '在社区里可以安静看书、借书的地方是：', options: ['cinema 电影院', 'restaurant 餐馆', 'library 图书馆', 'park 公园'], answer: 2, explain: 'library 图书馆，borrow books 借书，图书馆里有好多好多书等着你！', tag: '场所词汇' },
    { id: 'zd3-15', type: 'choice', q: '"street" 的意思是：', options: ['楼房', '超市', '广场', '街道'], answer: 3, explain: 'street 街道，社区里一条条街道连接着家家户户。', tag: '词汇' },
    { id: 'zd3-16', type: 'judge', q: '在医院里要安静，不能大声喧哗。', options: ['√ 对', '✗ 错'], answer: 0, explain: 'hospital 医院，病人需要休息，Be quiet! 保持安静，做文明的小访客。', tag: '场所规则' },
    { id: 'zd3-17', type: 'choice', q: '"Where do you live?" 是在问：', options: ['你住在哪里？', '你在哪里玩？', '你去哪里上学？', '你在哪里工作？'], answer: 0, explain: 'live 居住，Where do you live? 你住在哪里？可以回答 I live near the park. 我住在公园附近。', tag: '句型' },
    { id: 'zd3-18', type: 'judge', q: '在公园里可以随便踩草坪、摘花朵。', options: ['√ 对', '✗ 错'], answer: 1, explain: '错！Please don\'t walk on the grass. 请勿踩踏草坪，爱护社区的一草一木！', tag: '品德养成' },
    { id: 'zd3-19', type: 'judge', q: '"bank" 是买东西的地方。', options: ['√ 对', '✗ 错'], answer: 1, explain: '错！bank 是银行，是存钱、取钱的地方；买东西要去 shop 商店。', tag: '场所词汇' },
    { id: 'zd3-20', type: 'choice', q: '"next to" 的意思是：', options: ['紧挨着', '在……对面', '在……中间', '离……很远'], answer: 0, explain: 'next to 紧挨着，The shop is next to the bank. 商店紧挨着银行，说位置很好用！', tag: '短语理解' },
  ],
  zd4: [
    { id: 'zd4-1', type: 'choice', q: '"Helping in the community" 的意思是：', options: ['在社区里互相帮助', '在家帮忙', '去社区玩', '搬家'], answer: 0, explain: 'community 社区，每个人出一份力，社区更温暖！', tag: '短语理解' },
    { id: 'zd4-2', type: 'choice', q: '给我们看病的职业是：', options: ['doctor 医生', 'driver 司机', 'farmer 农民', 'pilot 飞行员'], answer: 0, explain: 'doctor 医生治病救人，hospital 里的重要岗位！', tag: '职业词汇' },
    { id: 'zd4-3', type: 'choice', q: '开公交车的"司机"是：', options: ['driver', 'doctor', 'teacher', 'cook'], answer: 0, explain: 'driver 司机，drive 驾驶；bus driver 公交车司机。', tag: '职业词汇' },
    { id: 'zd4-4', type: 'choice', q: '教学生知识的职业是：', options: ['teacher', 'driver', 'cleaner', 'farmer'], answer: 0, explain: 'teacher 老师，school 里的重要角色，教给我们知识和本领。', tag: '职业词汇' },
    { id: 'zd4-5', type: 'judge', q: '清洁工的工作又脏又累，不值得尊重。', options: ['√ 对', '✗ 错'], answer: 1, explain: '错！每种工作都很重要，清洁工让城市干净美丽，值得我们尊重和感谢！', tag: '职业态度' },
    { id: 'zd4-6', type: 'choice', q: '"farmer" 的工作是：', options: ['种庄稼、养动物', '开车', '看病', '教书'], answer: 0, explain: 'farmer 农民，在 farm 农场辛苦劳动，为我们种出粮食！', tag: '职业词汇' },
    { id: 'zd4-7', type: 'choice', q: '小学生可以帮助社区的方式：', options: ['捡起地上的垃圾', '在墙上涂画', '破坏长椅', '乱按门铃'], answer: 0, explain: 'Young people can help too! 小手捡起垃圾，社区因你更美丽！', tag: '品德养成' },
    { id: 'zd4-8', type: 'choice', q: '"police officer" 指的是：', options: ['警察', '厨师', '邮递员', '理发师'], answer: 0, explain: 'police officer 警察，保护大家的安全，遇到困难可以找他们！', tag: '职业词汇' },
    { id: 'zd4-9', type: 'choice', q: '在学校帮助大家的门卫、保洁叔叔阿姨是：', options: ['school helpers', 'movie stars', 'visitors', 'players'], answer: 0, explain: 'school helpers 学校帮手们，他们让校园更安全更整洁，要说谢谢哦！', tag: '职业词汇' },
    { id: 'zd4-10', type: 'judge', q: '对帮助过你的人说 Thank you!，感恩之心要常有。', options: ['√ 对', '✗ 错'], answer: 0, explain: '每一份帮助都值得感谢，感恩让社区更有爱！', tag: '品德养成' },
    { id: 'zd4-11', type: 'choice', q: '"nurse" 指的是：', options: ['医生', '护士', '司机', '农民'], answer: 1, explain: 'nurse 护士，在医院里照顾病人，打针、量体温都离不开她们！', tag: '职业词汇' },
    { id: 'zd4-12', type: 'choice', q: '在餐厅里做饭给大家吃的人是：', options: ['driver 司机', 'cook 厨师', 'doctor 医生', 'teacher 老师'], answer: 1, explain: 'cook 厨师，也可以作动词表示"做饭"，餐厅里的厨师做出美味的饭菜！', tag: '职业词汇' },
    { id: 'zd4-13', type: 'choice', q: '把信件和包裹送到千家万户的职业是：', options: ['farmer 农民', 'police officer 警察', 'mail carrier 邮递员', 'nurse 护士'], answer: 2, explain: 'mail 邮件，carrier 搬运的人，mail carrier 邮递员，风雨无阻真辛苦！', tag: '职业词汇' },
    { id: 'zd4-14', type: 'choice', q: '开飞机的"飞行员"是：', options: ['cook', 'police officer', 'pilot', 'cleaner'], answer: 2, explain: 'pilot 飞行员，开着飞机把乘客安全送到目的地，真了不起！', tag: '职业词汇' },
    { id: 'zd4-15', type: 'choice', q: '同学的铅笔盒掉在地上，文具撒了一地，你应该：', options: ['捡一支自己用', '踩着文具走过去', '站在一旁大笑', '帮他一起捡起来'], answer: 3, explain: 'Helping each other! 互相帮助，伸出小手帮一把，同学心里暖暖的！', tag: '品德养成' },
    { id: 'zd4-16', type: 'judge', q: '每一种职业都在帮助别人，都值得我们尊重。', options: ['√ 对', '✗ 错'], answer: 0, explain: '医生治病、老师教书、司机开车，每个岗位都在为大家服务，缺一不可！', tag: '职业态度' },
    { id: 'zd4-17', type: 'judge', q: '"hospital" 是一种职业。', options: ['√ 对', '✗ 错'], answer: 1, explain: '错！hospital 是医院，属于场所；doctor、nurse、driver 才是职业。', tag: '职业词汇' },
    { id: 'zd4-18', type: 'choice', q: '关于职业，下面说法正确的是：', options: ['每一份工作都很重要', '只有赚很多钱的工作才重要', '清洁工的工作不重要', '农民的工作不重要'], answer: 0, explain: 'What jobs are important? 都重要！每一种工作都在帮助大家，尊重每一位劳动者。', tag: '职业态度' },
    { id: 'zd4-19', type: 'judge', q: '在公交车上给老爷爷让座，是帮助他人的表现。', options: ['√ 对', '✗ 错'], answer: 0, explain: '给需要的人让座是助人为乐的好行为，小小的举动也能温暖别人的心！', tag: '品德养成' },
    { id: 'zd4-20', type: 'choice', q: '"What do you want to be?" 是在问：', options: ['你想成为什么（做什么工作）？', '你现在在做什么？', '你在哪里工作？', '你喜欢什么？'], answer: 0, explain: 'want to be 想成为，回答可以说 I want to be a doctor. 我想成为一名医生。', tag: '短语理解' },
  ],
  zd5: [
    { id: 'zd5-1', type: 'choice', q: '"The weather and us" 的意思是：', options: ['天气和我们', '我们和宇宙', '四季变化', '水循环'], answer: 0, explain: 'weather 天气，天气影响我们的衣食住行。', tag: '短语理解' },
    { id: 'zd5-2', type: 'choice', q: '"sunny" 的意思是：', options: ['晴朗的', '下雨的', '下雪的', '刮风的'], answer: 0, explain: 'sunny 晴朗的，sun 太阳 + ny，晴天出门要防晒哦！', tag: '天气词汇' },
    { id: 'zd5-3', type: 'choice', q: '外面在下雨，出门要带：', options: ['umbrella 雨伞', 'sunglasses 太阳镜', 'fan 扇子', 'scarf 围巾'], answer: 0, explain: 'It\'s rainy. 下雨了，带上 umbrella 雨伞才不会淋湿！', tag: '生活常识' },
    { id: 'zd5-4', type: 'choice', q: '问"今天天气怎么样"，应该说：', options: ['What\'s the weather like today?', 'What time is it?', 'What\'s your name?', 'What day is it?'], answer: 0, explain: 'What\'s the weather like? 天气怎么样？回答：It\'s windy。', tag: '句型' },
    { id: 'zd5-5', type: 'judge', q: '"windy" 的意思是"刮风的"。', options: ['√ 对', '✗ 错'], answer: 0, explain: 'wind 风 + y = windy 刮风的，大风吹得头发飞起来！', tag: '天气词汇' },
    { id: 'zd5-6', type: 'choice', q: '"cloudy" 的意思是：', options: ['多云的', '晴朗的', '寒冷的', '炎热的'], answer: 0, explain: 'cloud 云 + y = cloudy 多云的，天上有许多云朵。', tag: '天气词汇' },
    { id: 'zd5-7', type: 'choice', q: '下雪天最有趣的活动是：', options: ['堆雪人 make a snowman', '游泳', '野餐', '放风筝'], answer: 0, explain: 'It\'s snowy. 下雪了，make a snowman 堆雪人，打雪仗真开心！', tag: '天气活动' },
    { id: 'zd5-8', type: 'choice', q: '雷雨天气，正确的做法是：', options: ['待在室内，远离窗户', '在大树下避雨', '在空旷处打伞跑', '爬到高处'], answer: 0, explain: '雷雨天待在安全的室内，不站树下，安全第一！', tag: '安全常识' },
    { id: 'zd5-9', type: 'choice', q: '"hot" 的意思是：', options: ['热的', '冷的', '凉的', '温的'], answer: 0, explain: 'hot 热的，cold 冷的；It\'s hot today. 今天好热呀！', tag: '天气词汇' },
    { id: 'zd5-10', type: 'judge', q: '天气变冷时要及时添加衣服，小心着凉。', options: ['√ 对', '✗ 错'], answer: 0, explain: '天气变化早知道，增减衣服身体好！', tag: '健康习惯' },
    { id: 'zd5-11', type: 'choice', q: '"rainy" 的意思是：', options: ['晴朗的', '下雨的', '刮风的', '下雪的'], answer: 1, explain: 'rain 雨 + y = rainy 下雨的，It\'s rainy. 下雨了，出门记得带伞！', tag: '天气词汇' },
    { id: 'zd5-12', type: 'choice', q: '"cold" 的意思是：', options: ['炎热的', '寒冷的', '温暖的', '凉爽的'], answer: 1, explain: 'cold 寒冷的，和 hot 炎热的是反义词，天冷了要穿暖和一点。', tag: '天气词汇' },
    { id: 'zd5-13', type: 'choice', q: '"What\'s the weather like today?" 的正确回答是：', options: ['It\'s 8 o\'clock.', 'It\'s Monday.', 'It\'s sunny.', 'It\'s a cat.'], answer: 2, explain: '问天气要用 It\'s + 天气词来回答，It\'s sunny. 今天天气晴朗。', tag: '句型' },
    { id: 'zd5-14', type: 'choice', q: '天上有太阳、阳光明媚，可以说：', options: ['It\'s rainy.', 'It\'s snowy.', 'It\'s sunny.', 'It\'s cloudy.'], answer: 2, explain: 'sun 太阳，sunny 晴朗的，It\'s sunny. 今天阳光明媚！', tag: '天气词汇' },
    { id: 'zd5-15', type: 'choice', q: '晴天最适合做的活动是：', options: ['躲在屋里避雨', '打着雨伞去玩水', '穿着雨靴踩水坑', '去公园放风筝'], answer: 3, explain: 'It\'s sunny. 晴天阳光正好，去公园 fly a kite 放风筝，享受好天气！', tag: '天气活动' },
    { id: 'zd5-16', type: 'judge', q: '晴天出门可以适当防晒，戴上帽子或太阳镜。', options: ['√ 对', '✗ 错'], answer: 0, explain: 'hat 帽子，sunglasses 太阳镜，阳光强烈时保护好皮肤和眼睛！', tag: '健康习惯' },
    { id: 'zd5-17', type: 'judge', q: '下雪天出门要穿暖和的靴子，小心路滑。', options: ['√ 对', '✗ 错'], answer: 0, explain: 'snowy 下雪的，地上又冷又滑，穿上 warm boots 暖和的靴子，慢慢走！', tag: '生活常识' },
    { id: 'zd5-18', type: 'choice', q: '大风天气，下面做法正确的是：', options: ['远离广告牌和大树', '站在广告牌下避风', '爬到大树上玩', '站在屋顶上'], answer: 0, explain: 'windy 刮风的，大风可能吹倒广告牌和树枝，要远离高处和悬挂物！', tag: '安全常识' },
    { id: 'zd5-19', type: 'judge', q: '"It\'s cold and windy today." 的意思是"今天又冷又刮风"。', options: ['√ 对', '✗ 错'], answer: 0, explain: 'cold 寒冷的，windy 刮风的，and 和，两个天气词可以用 and 连起来说。', tag: '天气词汇' },
    { id: 'zd5-20', type: 'choice', q: '问"天气怎么样"的两种说法是：', options: ['What\'s the weather like? / How is the weather?', 'What time is it? / What day is it?', 'How old are you? / How are you?', 'Where is it? / What is it?'], answer: 0, explain: '问天气可以说 What\'s the weather like? 也可以说 How is the weather? 意思一样。', tag: '句型' },
  ],
  zd6: [
    { id: 'zd6-1', type: 'choice', q: '"Changing for the seasons" 的意思是：', options: ['随季节而改变', '四季变化图', '季节旅行', '改变季节'], answer: 0, explain: 'season 季节，随着季节变化换衣服、换活动。', tag: '短语理解' },
    { id: 'zd6-2', type: 'choice', q: '一年有四个季节，spring 是：', options: ['春天', '夏天', '秋天', '冬天'], answer: 0, explain: 'spring 春、summer 夏、autumn/fall 秋、winter 冬。', tag: '季节词汇' },
    { id: 'zd6-3', type: 'choice', q: '冬天很冷，我们要：', options: ['wear warm clothes', 'eat ice cream', 'go swimming', 'wear T-shirt'], answer: 0, explain: 'winter 冬天，wear warm clothes 穿上暖和的衣服：coat、sweater。', tag: '季节穿搭' },
    { id: 'zd6-4', type: 'choice', q: '"In autumn, leaves turn yellow." 的意思是：', options: ['秋天树叶变黄了。', '春天树叶绿了。', '冬天树叶掉了。', '夏天树叶很多。'], answer: 0, explain: 'turn 变得，leaves 树叶（leaf 的复数），秋天金黄满地！', tag: '句型' },
    { id: 'zd6-5', type: 'judge', q: 'summer（夏天）很热，可以多吃冷饮、多吹空调。', options: ['√ 对', '✗ 错'], answer: 1, explain: '错！冷饮吃多、空调吹多容易生病，适量就好，多喝温水更健康。', tag: '健康习惯' },
    { id: 'zd6-6', type: 'choice', q: '最适合放风筝的季节是：', options: ['spring 春天', 'winter 冬天', '雨季', '任何时间'], answer: 0, explain: 'spring 春暖花开，微风习习，fly a kite 放风筝正合适！', tag: '季节活动' },
    { id: 'zd6-7', type: 'choice', q: '"warm" 的意思是：', options: ['温暖的', '寒冷的', '炎热的', '凉爽的'], answer: 0, explain: 'warm 温暖的，cool 凉爽的，hot 炎热的，cold 寒冷的。', tag: '形容词' },
    { id: 'zd6-8', type: 'choice', q: '夏天游泳最要注意：', options: ['有大人陪同，去正规泳池', '独自去河里', '吃饱马上游', '游到深水区'], answer: 0, explain: '安全第一！游泳要有大人陪同，去正规泳池，防溺水要牢记！', tag: '安全常识' },
    { id: 'zd6-9', type: 'choice', q: '"Which season do you like best?" 回答正确的是：', options: ['I like autumn best.', 'I like apples.', 'It\'s cold.', 'Yes, I do.'], answer: 0, explain: 'Which season... best? 最喜欢哪个季节？回答：I like + 季节 + best。', tag: '句型' },
    { id: 'zd6-10', type: 'judge', q: '不同的季节做不同的运动，坚持锻炼身体棒。', options: ['√ 对', '✗ 错'], answer: 0, explain: '春天放风筝、夏天游泳、秋天跑步、冬天跳绳，四季锻炼不停歇！', tag: '健康习惯' },
    { id: 'zd6-11', type: 'choice', q: '"summer" 是哪个季节？', options: ['春天', '夏天', '秋天', '冬天'], answer: 1, explain: 'summer 夏天，天气炎热，可以吃西瓜、去游泳。', tag: '季节词汇' },
    { id: 'zd6-12', type: 'choice', q: '"It\'s cold and snowy. I can make a snowman." 描写的季节是：', options: ['spring 春天', 'winter 冬天', 'summer 夏天', 'autumn 秋天'], answer: 1, explain: 'cold and snowy 又冷又下雪，make a snowman 堆雪人，这就是冬天！', tag: '季节词汇' },
    { id: 'zd6-13', type: 'choice', q: '夏天很热，应该穿：', options: ['sweater and gloves', 'coat and scarf', 'T-shirt and shorts', 'warm boots'], answer: 2, explain: 'T-shirt T恤，shorts 短裤，夏天穿得清凉一些；coat 大衣和 scarf 围巾是冬天穿的。', tag: '季节穿搭' },
    { id: 'zd6-14', type: 'choice', q: '"sweater" 的意思是：', options: ['短裤', '外套', '毛衣', '帽子'], answer: 2, explain: 'sweater 毛衣，秋天天气变凉，穿一件毛衣暖暖的。', tag: '季节穿搭' },
    { id: 'zd6-15', type: 'choice', q: '"cool" 形容天气时，意思是：', options: ['温暖的', '寒冷的', '炎热的', '凉爽的'], answer: 3, explain: 'cool 凉爽的，秋天的天气凉爽，不冷不热正舒服。', tag: '形容词' },
    { id: 'zd6-16', type: 'judge', q: '秋天是收获的季节，可以去果园摘苹果。', options: ['√ 对', '✗ 错'], answer: 0, explain: 'autumn 秋天，pick apples 摘苹果，果园里硕果累累，一起感受丰收的喜悦！', tag: '季节活动' },
    { id: 'zd6-17', type: 'judge', q: '冬天也要坚持锻炼，但运动前要先热身。', options: ['√ 对', '✗ 错'], answer: 0, explain: 'winter 冬天，天气寒冷，运动前先 warm up 热身，身体才不容易受伤！', tag: '健康习惯' },
    { id: 'zd6-18', type: 'choice', q: '"Why do you like spring?" 是在问：', options: ['你为什么喜欢春天？', '你喜欢春天吗？', '你最喜欢哪个季节？', '春天是什么样的？'], answer: 0, explain: 'Why 为什么，回答可以说 Because I can fly a kite. 因为我可以放风筝。', tag: '句型' },
    { id: 'zd6-19', type: 'judge', q: '冬天天气寒冷，去河里游泳也是很好的锻炼。', options: ['√ 对', '✗ 错'], answer: 1, explain: '错！冬天河水冰冷，去河里游泳非常危险；游泳要在夏天去正规泳池，还要有大人陪同！', tag: '安全常识' },
    { id: 'zd6-20', type: 'choice', q: '"take off your coat" 的意思是：', options: ['脱下你的外套', '穿上你的外套', '洗你的外套', '买一件外套'], answer: 0, explain: 'put on 穿上，take off 脱下，它们是一对反义短语；coat 外套，进屋暖和了就把外套脱下来吧。', tag: '短语理解' },
  ],
  zdr: [
    { id: 'zdr-1', type: 'choice', q: '"Let\'s help!" 的意思是：', options: ['让我们帮忙吧！', '让我们走吧！', '让我们玩吧！', '让我们吃吧！'], answer: 0, explain: 'Let\'s = Let us，让我们……吧！帮助别人快乐自己！', tag: '短语理解' },
    { id: 'zdr-2', type: 'choice', q: '奶奶拎着重东西，你应该：', options: ['帮她拎一些', '假装没看见', '跑开玩', '催她走快点'], answer: 0, explain: 'Let me help you. 让我帮您！尊老爱幼从我做起！', tag: '品德养成' },
    { id: 'zdr-3', type: 'choice', q: '下雨天送伞的说法是：', options: ['Here\'s an umbrella for you.', 'Bye-bye!', 'It\'s hot.', 'What a pity!'], answer: 0, explain: 'Here\'s... 给你……，Here\'s an umbrella for you. 给你一把伞。', tag: '句型' },
    { id: 'zdr-4', type: 'choice', q: '下面哪个是天气？', options: ['rainy 下雨的', 'river 河流', 'ruler 尺子', 'ready 准备'], answer: 0, explain: 'rainy 是天气词；sunny、windy、cloudy 也是。', tag: '单词分类' },
    { id: 'zdr-5', type: 'judge', q: 'It\'s sunny today. 意思是"今天天气晴朗"。', options: ['√ 对', '✗ 错'], answer: 0, explain: 'sunny 晴朗的，适合户外活动，记得做好防晒！', tag: '天气词汇' },
    { id: 'zdr-6', type: 'choice', q: '社区里发传单的叔叔递给你一张纸，你应该：', options: ['看看是什么，扔进分类垃圾箱', '随手扔地上', '扔到别人门口', '贴墙上'], answer: 0, explain: '看完的传单要扔进垃圾箱，爱护社区环境人人有责！', tag: '品德养成' },
    { id: 'zdr-7', type: 'choice', q: '夸朋友的新书包漂亮，可以说：', options: ['Your schoolbag is nice!', 'Your schoolbag is ugly!', 'Give it to me!', 'I don\'t care!'], answer: 0, explain: 'nice 漂亮的，学会赞美别人，大家都开心！', tag: '礼貌用语' },
    { id: 'zdr-8', type: 'choice', q: '"cleaner" 指的是：', options: ['清洁工', '老师', '司机', '医生'], answer: 0, explain: 'cleaner 清洁工，clean 打扫，他们让城市一尘不染！', tag: '职业词汇' },
    { id: 'zdr-9', type: 'judge', q: '帮助别人的时候，也要注意自己的安全。', options: ['√ 对', '✗ 错'], answer: 0, explain: '帮助他人很棒，但要在自己能力范围内，安全永远第一！', tag: '安全常识' },
    { id: 'zdr-10', type: 'choice', q: '这学期学到的"互相帮助"精神是：', options: ['Everyone helps each other.', 'I only help myself.', 'Never help anyone.', 'Help and ask for money.'], answer: 0, explain: 'Everyone helps each other. 人人互相帮助，家庭、社区都会更美好！', tag: '主题升华' },
    { id: 'zdr-11', type: 'choice', q: '同学帮你捡起掉在地上的铅笔，你应该说：', options: ['You\'re welcome!', 'Thank you!', 'No!', 'Go away!'], answer: 1, explain: 'Thank you! 谢谢你，得到帮助要道谢；You\'re welcome. 是回答感谢时说的"不客气"。', tag: '礼貌用语' },
    { id: 'zdr-12', type: 'choice', q: '别人对你说 "Thank you!"，你应该回答：', options: ['Thank you.', 'You\'re welcome.', 'I\'m fine.', 'Me too.'], answer: 1, explain: 'You\'re welcome. 不客气，这是回答别人感谢时的礼貌用语。', tag: '礼貌用语' },
    { id: 'zdr-13', type: 'choice', q: '"firefighter" 指的是：', options: ['医生', '警察', '消防员', '厨师'], answer: 2, explain: 'firefighter 消防员，fire 火，他们灭火救人，是勇敢的社区守护者！', tag: '职业词汇' },
    { id: 'zdr-14', type: 'judge', q: '"Sunday" 是一个表示天气的单词。', options: ['√ 对', '✗ 错'], answer: 1, explain: '错！Sunday 是星期日；sunny、windy、snowy 才是表示天气的单词。', tag: '单词分类' },
    { id: 'zdr-15', type: 'choice', q: '同学摔倒了，膝盖擦破了皮，你应该：', options: ['继续玩自己的', '在旁边笑他', '扶他去医务室，并告诉老师', '说他真笨'], answer: 2, explain: 'Are you OK? 你还好吗？Let me help you. 我来帮你，关心同学是一种美德！', tag: '品德养成' },
    { id: 'zdr-16', type: 'judge', q: '看到有人落水，应该大声呼救并找大人帮忙，而不是自己下水救人。', options: ['√ 对', '✗ 错'], answer: 0, explain: 'Help! 救命啊！小朋友力气小，大声呼救、找大人来帮忙才是正确做法！', tag: '安全常识' },
    { id: 'zdr-17', type: 'choice', q: '"Let me help you." 的意思是：', options: ['让我们走吧。', '让我看看你。', '你能帮我吗？', '让我来帮你。'], answer: 3, explain: 'Let me... 让我……，Let me help you. 让我来帮你，主动帮助别人时可以这样说。', tag: '句型' },
    { id: 'zdr-18', type: 'choice', q: '下面哪个单词不是做家务的动作？', options: ['floor 地板', 'sweep 扫', 'wash 洗', 'fold 叠'], answer: 0, explain: 'floor 地板，是物品；sweep 扫、wash 洗、fold 叠都是做家务的动作。', tag: '单词分类' },
    { id: 'zdr-19', type: 'judge', q: '"Helping others makes us happy." 的意思是"帮助别人让我们快乐"。', options: ['√ 对', '✗ 错'], answer: 0, explain: 'helping others 帮助别人，makes us happy 让我们快乐，助人为乐！', tag: '主题升华' },
    { id: 'zdr-20', type: 'choice', q: '"each other" 的意思是：', options: ['互相', '每一个', '另外的', '其他的'], answer: 0, explain: 'each other 互相，Help each other. 互相帮助，大家一起进步！', tag: '短语理解' },
  ],
}
