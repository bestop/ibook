// 人教版PEP英语 一年级上册（一起点·预备级 2024版·人民教育出版社）随堂知识点题库
// 教材：义务教育教科书 英语（一年级起点）一年级上册 · 人民教育出版社（PEP 新版预备级）
// 目录（电子课本网 + 人民教育出版社官网 + renjiaoshe 2024 版同步资源核对）：
//   Unit 1 Hello! / Unit 2 My first class / Unit 3 Look, listen and learn
//   Unit 4 Ready for school / Unit 5 People around me / Revision
// 每单元 20 题（2026-12 扩充，关卡组卷每次抽 10 题），共 6 关 120 题，题目 id 前缀 za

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
    id: 'za1',
    name: 'Unit 1',
    title: 'Hello!',
    emoji: '👋',
    color: 'amber',
    lessons: ['Hello!', 'Greet your friends', 'Say goodbye'],
    intro: '挥挥小手说 Hello，认识新朋友，学会说再见！',
  },
  {
    id: 'za2',
    name: 'Unit 2',
    title: 'My first class',
    emoji: '🏫',
    color: 'orange',
    lessons: ['My first class', 'In the classroom', 'Meet my teacher'],
    intro: '走进第一堂课，认识教室和新老师，做课堂小主人！',
  },
  {
    id: 'za3',
    name: 'Unit 3',
    title: 'Look, listen and learn',
    emoji: '👀',
    color: 'rose',
    lessons: ['Look, listen and learn', 'Eyes and ears', 'Point and say'],
    intro: '用眼睛看、用耳朵听，指着图片大声说英语！',
  },
  {
    id: 'za4',
    name: 'Unit 4',
    title: 'Ready for school',
    emoji: '🎒',
    color: 'lime',
    lessons: ['Ready for school', 'My schoolbag', 'School things'],
    intro: '整理小书包，认识铅笔橡皮，上学准备我能行！',
  },
  {
    id: 'za5',
    name: 'Unit 5',
    title: 'People around me',
    emoji: '👨‍👩‍👧',
    color: 'teal',
    lessons: ['People around me', 'My family', 'My friends and teachers'],
    intro: '爸爸妈妈、老师朋友，身边的人都来认识一下！',
  },
  {
    id: 'zar',
    name: 'Revision',
    title: '快乐复习站',
    emoji: '🌟',
    color: 'cyan',
    lessons: ['常用表达语', '全册单词表', '小故事时间'],
    intro: '把一上学期学的单词句子串一串，快乐大复习！',
  },
]

export const QUESTIONS: Record<string, Question[]> = {
  za1: [
    { id: 'za1-1', type: 'choice', q: '早上见到小朋友，打招呼说：', options: ['Hello!', 'Goodbye!', 'Thank you!', 'Sorry!'], answer: 0, explain: 'Hello! 你好！是见面打招呼最常用的说法，也可以说 Hi!。', tag: '打招呼' },
    { id: 'za1-2', type: 'choice', q: '"Hello, I\'m Bill." 的意思是：', options: ['你好，我是比尔。', '你好，比尔再见。', '你好，这是比尔。', '比尔，谢谢你。'], answer: 0, explain: 'I\'m... 我是……，介绍自己名字用 I\'m + 名字。', tag: '自我介绍' },
    { id: 'za1-3', type: 'choice', q: '放学和好朋友说再见，应该说：', options: ['Goodbye!', 'Hello!', 'Good morning!', 'Nice to meet you!'], answer: 0, explain: 'Goodbye! 再见！道别时说，也可以说 Bye-bye!。', tag: '打招呼' },
    { id: 'za1-4', type: 'choice', q: '想知道对方叫什么名字，应该问：', options: ['What\'s your name?', 'How are you?', 'How old are you?', 'Where are you?'], answer: 0, explain: 'What\'s your name? 你叫什么名字？回答：I\'m... / My name is...。', tag: '句型' },
    { id: 'za1-5', type: 'judge', q: '"Good night." 是早上见面问好用的。', options: ['√ 对', '✗ 错'], answer: 1, explain: 'Good night 是睡前说的晚安；早上问好要说 Good morning!，中午用 Good afternoon!。', tag: '打招呼' },
    { id: 'za1-6', type: 'choice', q: '别人向你问好，你可以回答：', options: ['Hello! Hi!', 'Goodbye!', 'I\'m fine.', 'Thank you!'], answer: 0, explain: '别人说 Hello，你也回 Hello! 或 Hi!，礼貌又友好。', tag: '打招呼' },
    { id: 'za1-7', type: 'choice', q: '"Hi, I\'m Lily." 中 Lily 是：', options: ['名字', '动物', '颜色', '文具'], answer: 0, explain: 'Lily 是女孩的名字，英语里名字开头字母要大写哦。', tag: '名字' },
    { id: 'za1-8', type: 'choice', q: '和新朋友第一次见面，可以说：', options: ['Nice to meet you!', 'See you!', 'Good night!', 'Excuse me!'], answer: 0, explain: 'Nice to meet you! 很高兴见到你！对方会回答 Nice to meet you, too!。', tag: '句型' },
    { id: 'za1-9', type: 'judge', q: '用英语打招呼时要看着对方的眼睛，面带微笑。', options: ['√ 对', '✗ 错'], answer: 0, explain: '打招呼时微笑、眼睛看着对方，是有礼貌的好孩子！', tag: '习惯养成' },
    { id: 'za1-10', type: 'choice', q: '睡觉前和爸爸妈妈道晚安，可以说：', options: ['Good night!', 'Good morning!', 'Good afternoon!', 'Goodbye!'], answer: 0, explain: 'Good night! 晚安，是睡前道别用语，别和 Good morning 记混哦。', tag: '打招呼' },
    { id: 'za1-11', type: 'choice', q: '上午见到老师和同学，问好说：', options: ['Good morning!', 'Good night!', 'Goodbye!', 'Thank you!'], answer: 0, explain: 'Good morning! 早上好！上午见面问好就用它，下午要说 Good afternoon!。', tag: '打招呼' },
    { id: 'za1-12', type: 'choice', q: '别人问你 "What\'s your name?"，你可以回答：', options: ['Goodbye!', 'My name is Lily.', 'Thank you!', 'Good night!'], answer: 1, explain: 'What\'s your name? 你叫什么名字？回答 My name is... 我的名字叫……。', tag: '句型' },
    { id: 'za1-13', type: 'choice', q: '"I\'m Joy." 中 Joy 是：', options: ['一只小猫', '一种颜色', '一个小朋友的名字', '一支铅笔'], answer: 2, explain: 'Joy 是一个小朋友的名字，I\'m Joy 我叫乔伊。英语名字第一个字母要大写哦。', tag: '名字' },
    { id: 'za1-14', type: 'choice', q: '开学第一天，向新同学介绍自己，可以说：', options: ['This is my book.', 'Goodbye!', 'Open your book, please.', 'Hello! I\'m Bill.'], answer: 3, explain: '先打招呼再介绍自己：Hello! I\'m Bill. 你好，我是比尔，新朋友马上就认识你啦。', tag: '自我介绍' },
    { id: 'za1-15', type: 'choice', q: '下午见到好朋友，问好说：', options: ['Good afternoon!', 'Good night!', 'Goodbye!', 'Sorry!'], answer: 0, explain: 'Good afternoon! 下午好！中午以后见面问好用它，早上要说 Good morning!。', tag: '打招呼' },
    { id: 'za1-16', type: 'choice', q: '老师把新同学比尔带到班里，介绍时说：', options: ['Goodbye, Bill.', 'This is Bill.', 'Thank you, Bill.', 'Sit down, Bill.'], answer: 1, explain: 'This is... 这是……：This is Bill. 这是比尔，介绍别人用这句话。', tag: '句型' },
    { id: 'za1-17', type: 'choice', q: '早上进校门，见到老师和门卫爷爷，你会：', options: ['低着头快快走过去', '装作没看见', '笑一笑，说 Good morning!', '躲到同学身后'], answer: 2, explain: '见面主动笑一笑，说 Good morning!，有礼貌的孩子人人都喜欢。', tag: '习惯养成' },
    { id: 'za1-18', type: 'judge', q: '"Hello!" 和 "Goodbye!" 的意思一样。', options: ['√ 对', '✗ 错'], answer: 1, explain: 'Hello! 你好，是见面问好；Goodbye! 再见，是分别时说的，两个意思不一样。', tag: '打招呼' },
    { id: 'za1-19', type: 'judge', q: '"My name is Bill." 的意思是"我的名字叫比尔"。', options: ['√ 对', '✗ 错'], answer: 0, explain: 'name 名字：My name is... 我的名字叫……，介绍名字还可以这样说。', tag: '名字' },
    { id: 'za1-20', type: 'judge', q: '见到老师不用打招呼，偷偷走开就行。', options: ['√ 对', '✗ 错'], answer: 1, explain: '见到老师要主动问好，说 Hello! 或 Good morning!，做有礼貌的好孩子。', tag: '习惯养成' },
  ],
  za2: [
    { id: 'za2-1', type: 'choice', q: '"My first class" 的意思是：', options: ['我的第一堂课', '我的第一本书', '我的第一个朋友', '我的第一节体育课'], answer: 0, explain: 'class 课堂/班级，my first class 我的第一堂课，小学的英语课开始啦！', tag: '短语理解' },
    { id: 'za2-2', type: 'choice', q: '教我们学习的"老师"是：', options: ['teacher', 'doctor', 'driver', 'farmer'], answer: 0, explain: 'teacher 老师，schoolbag 里装课本，教室里有 teacher 带我们学习。', tag: '校园词汇' },
    { id: 'za2-3', type: 'choice', q: '上课想发言，应该先：', options: ['举手 raise my hand', '大声喊', '跑上台', '和同学聊天'], answer: 0, explain: '课堂上举手再发言：raise your hand，课堂规则要记牢。', tag: '课堂规则' },
    { id: 'za2-4', type: 'choice', q: '"classroom" 指的是：', options: ['教室', '卧室', '操场', '图书馆'], answer: 0, explain: 'class 班级 + room 房间 = classroom 教室，我们上课的地方。', tag: '校园词汇' },
    { id: 'za2-5', type: 'judge', q: '"This is my teacher." 意思是"这是我的学校"。', options: ['√ 对', '✗ 错'], answer: 1, explain: 'This is... 是"这是……"，teacher 是老师：这句是"这是我的老师"，用来介绍老师；school 才是学校。', tag: '句型' },
    { id: 'za2-6', type: 'choice', q: '上课铃响了，我们应该：', options: ['快快坐好等老师', '继续玩玩具', '跑出教室', '吃零食'], answer: 0, explain: '铃响回座位坐好，安静等老师来上课，课堂好习惯从小养成。', tag: '课堂规则' },
    { id: 'za2-7', type: 'choice', q: '老师夸你做得好，会对你说：', options: ['Good! / Great!', 'Stand up, please.', 'Open your book.', 'Listen to me.'], answer: 0, explain: 'Good! 真棒！Great! 太好了！都是老师表扬时的常用语。', tag: '课堂用语' },
    { id: 'za2-8', type: 'choice', q: '"May I come in?" 的意思是：', options: ['我可以进来吗？', '我可以吃吗？', '我可以走吗？', '我可以玩吗？'], answer: 0, explain: '迟到或敲门时说 May I come in? 我可以进来吗？多礼貌呀。', tag: '课堂用语' },
    { id: 'za2-9', type: 'judge', q: '在教室里要轻声说话，不能追跑打闹。', options: ['√ 对', '✗ 错'], answer: 0, explain: '教室是学习的地方，轻声慢步，大家一起遵守课堂规则。', tag: '习惯养成' },
    { id: 'za2-10', type: 'choice', q: '老师让"起立"，会说：', options: ['Stand up, please.', 'Sit down, please.', 'Turn around.', 'Come here.'], answer: 0, explain: 'Stand up, please. 请起立；Sit down, please. 请坐下。', tag: '课堂用语' },
    { id: 'za2-11', type: 'choice', q: '"Meet my teacher" 的意思是：', options: ['和老师说再见', '认识我的老师', '收拾我的书包', '打开我的课本'], answer: 1, explain: 'meet 见到、认识，teacher 老师：Meet my teacher 认识我的老师，开学第一天记得向老师问好哦。', tag: '短语理解' },
    { id: 'za2-12', type: 'choice', q: '老师对你说 "Sit down, please."，你应该：', options: ['站起来', '举起手', '快快坐下', '跑出教室'], answer: 2, explain: 'Sit down, please. 请坐下；Stand up, please. 请起立。听清老师的要求再行动。', tag: '课堂用语' },
    { id: 'za2-13', type: 'choice', q: '把好朋友介绍给老师认识，可以说：', options: ['Miss Li, good night!', 'Miss Li, goodbye!', 'Miss Li, stand up, please.', 'Miss Li, this is my friend.'], answer: 3, explain: 'This is... 这是……：Miss Li, this is my friend. 李老师，这是我的朋友。', tag: '句型' },
    { id: 'za2-14', type: 'choice', q: '"In the classroom" 的意思是：', options: ['在教室里', '在家里', '在书包里', '在黑板上'], answer: 0, explain: 'classroom 教室：In the classroom 在教室里，我们的英语课就在教室里上。', tag: '短语理解' },
    { id: 'za2-15', type: 'choice', q: '"学校"的英语是：', options: ['classroom', 'school', 'schoolbag', 'book'], answer: 1, explain: 'school 学校，classroom 教室，schoolbag 书包：背着书包去上学，go to school！', tag: '校园词汇' },
    { id: 'za2-16', type: 'choice', q: '上课时想去厕所，应该：', options: ['大声哭', '自己偷偷跑出去', '先举手告诉老师', '忍着一节课不说'], answer: 2, explain: '先举手 raise your hand 告诉老师，老师同意了再去，这才是遵守课堂规则的好孩子。', tag: '课堂规则' },
    { id: 'za2-17', type: 'choice', q: '放学离开教室时，你应该：', options: ['把橡皮藏在讲台上', '推倒椅子就跑', '大声喊叫着冲出去', '摆好桌椅，和老师说 Goodbye!'], answer: 3, explain: '离开教室前把桌椅摆整齐，和老师说 Goodbye! 再走，好习惯要天天做。', tag: '习惯养成' },
    { id: 'za2-18', type: 'judge', q: '"Stand up, please." 的意思是"请起立"。', options: ['√ 对', '✗ 错'], answer: 0, explain: 'Stand up 起立，Sit down 坐下：老师说 Stand up, please. 时，要快快站好。', tag: '课堂用语' },
    { id: 'za2-19', type: 'judge', q: '上课想发言，不用举手，直接喊出来就行。', options: ['√ 对', '✗ 错'], answer: 1, explain: '想发言要先举手 raise your hand，等老师同意再开口，课堂规则人人要遵守。', tag: '课堂规则' },
    { id: 'za2-20', type: 'judge', q: '"This is my teacher." 是在介绍老师。', options: ['√ 对', '✗ 错'], answer: 0, explain: 'This is... 这是……：This is my teacher. 这是我的老师，介绍人就用这句话。', tag: '句型' },
  ],
  za3: [
    { id: 'za3-1', type: 'choice', q: '"look" 的意思是：', options: ['看', '听', '说', '写'], answer: 0, explain: 'look 看，用眼睛看：Look at me! 看着我！', tag: '动词' },
    { id: 'za3-2', type: 'choice', q: '"listen" 的意思是：', options: ['听', '看', '指', '画'], answer: 0, explain: 'listen 听，用耳朵听：Listen! 听好了！', tag: '动词' },
    { id: 'za3-3', type: 'choice', q: '用来看东西的"眼睛"是：', options: ['eye', 'ear', 'nose', 'hand'], answer: 0, explain: 'eye 眼睛用来看 look；ear 耳朵用来听 listen。', tag: '身体部位' },
    { id: 'za3-4', type: 'choice', q: '用来听声音的"耳朵"是：', options: ['ear', 'eye', 'mouth', 'foot'], answer: 0, explain: 'ear 耳朵，两只耳朵是 ears，听音乐、听老师讲课都靠它。', tag: '身体部位' },
    { id: 'za3-5', type: 'judge', q: '"Point and say." 意思是"指着说"。', options: ['√ 对', '✗ 错'], answer: 0, explain: 'point 指，point and say 指着图片大声说，是学英语的好方法。', tag: '短语理解' },
    { id: 'za3-6', type: 'choice', q: '老师问"这是什么颜色"，是在说：', options: ['What colour is it?', 'What is this?', 'How are you?', 'Who is she?'], answer: 0, explain: 'What colour is it? 它是什么颜色？colour 颜色。', tag: '句型' },
    { id: 'za3-7', type: 'choice', q: '"Say it aloud, please." 是让大家：', options: ['大声说出来', '安静下来', '打开书', '写下来'], answer: 0, explain: 'aloud 大声地，学英语要大声开口说，越说越流利！', tag: '课堂用语' },
    { id: 'za3-8', type: 'choice', q: '上课认真听老师讲，就是：', options: ['Listen to the teacher carefully.', 'Talk to my friends.', 'Play with my toys.', 'Look out of the window.'], answer: 0, explain: 'listen to... 听……，carefully 认真地，认真听讲才能学到本领。', tag: '课堂规则' },
    { id: 'za3-9', type: 'judge', q: '学英语要敢开口、多开口，说错了也没关系。', options: ['√ 对', '✗ 错'], answer: 0, explain: '学语言就是要多说多练，大胆开口才会进步快！', tag: '学习方法' },
    { id: 'za3-10', type: 'choice', q: '"hands" 指的是：', options: ['手', '脚', '头', '腿'], answer: 0, explain: 'hand 手，两只手是 hands；Clap your hands! 拍拍手！', tag: '身体部位' },
    { id: 'za3-11', type: 'choice', q: '"point" 的意思是：', options: ['写', '唱', '指', '跑'], answer: 2, explain: 'point 指：Point and say! 指着图片说一说，小手指到哪，就说到哪。', tag: '动词' },
    { id: 'za3-12', type: 'choice', q: '闻气味的"鼻子"是：', options: ['eye', 'ear', 'hand', 'nose'], answer: 3, explain: 'nose 鼻子，闻香味全靠它；eye 眼睛、ear 耳朵，别记混哦。', tag: '身体部位' },
    { id: 'za3-13', type: 'choice', q: '"Clap your hands." 是让我们：', options: ['拍拍手', '跺跺脚', '点点头', '闭上眼睛'], answer: 0, explain: 'clap 拍，hand 手：Clap your hands! 拍拍手，节奏小游戏真好玩。', tag: '短语理解' },
    { id: 'za3-14', type: 'choice', q: '"Look at me." 的意思是：', options: ['听我说', '看着我', '跟我走', '帮帮我'], answer: 1, explain: 'look at 看着：Look at me! 看着我！老师说这句话时，小眼睛要看老师。', tag: '句型' },
    { id: 'za3-15', type: 'choice', q: '吃东西、说话都要用的"嘴巴"是：', options: ['nose', 'eye', 'mouth', 'ear'], answer: 2, explain: 'mouth 嘴巴：Open your mouth! 张开嘴巴，大声说英语。', tag: '身体部位' },
    { id: 'za3-16', type: 'choice', q: '老师说 "Listen to me, please."，大家要：', options: ['一起唱歌', '出去游戏', '低头画画', '安静听老师讲'], answer: 3, explain: 'listen to me 听我说：老师说 Listen to me, please. 时，竖起小耳朵认真听。', tag: '课堂用语' },
    { id: 'za3-17', type: 'choice', q: '在家复习英语，好方法是：', options: ['指着图片大声说 point and say', '只听不说', '把书藏起来', '天天玩游戏'], answer: 0, explain: 'Point and say 指着图片大声说，在家也能练，多说多练进步快！', tag: '学习方法' },
    { id: 'za3-18', type: 'judge', q: '"Listen and do." 的意思是"看一看"。', options: ['√ 对', '✗ 错'], answer: 1, explain: 'listen 听，do 做：Listen and do. 听一听，做一做，听指令做动作的小游戏。', tag: '短语理解' },
    { id: 'za3-19', type: 'judge', q: '"eyes" 指的是两只眼睛。', options: ['√ 对', '✗ 错'], answer: 0, explain: '一只眼睛是 eye，两只眼睛是 eyes；ear 耳朵也一样，两只就是 ears。', tag: '身体部位' },
    { id: 'za3-20', type: 'judge', q: '上课时可以随便离开座位去玩。', options: ['√ 对', '✗ 错'], answer: 1, explain: '上课要坐好，眼睛看 look、耳朵听 listen；想离开座位，先举手告诉老师。', tag: '课堂规则' },
  ],
  za4: [
    { id: 'za4-1', type: 'choice', q: '"Ready for school" 的意思是：', options: ['为上学做好准备', '放学回家', '在学校玩', '去学校看老师'], answer: 0, explain: 'ready 准备好的，ready for school 为上学做好准备，头天晚上整理好书包！', tag: '短语理解' },
    { id: 'za4-2', type: 'choice', q: '装课本和文具的"书包"是：', options: ['schoolbag', 'pencil', 'ruler', 'desk'], answer: 0, explain: 'school 学校 + bag 包 = schoolbag 书包，上学必备。', tag: '文具词汇' },
    { id: 'za4-3', type: 'choice', q: '写字用的"铅笔"是：', options: ['pencil', 'eraser', 'book', 'bag'], answer: 0, explain: 'pencil 铅笔，pencil case 铅笔盒，注意别和 pen 钢笔弄混。', tag: '文具词汇' },
    { id: 'za4-4', type: 'choice', q: '写错字可以擦掉的"橡皮"是：', options: ['eraser', 'ruler', 'pencil', 'book'], answer: 0, explain: 'eraser 橡皮，写错了用橡皮轻轻擦，本子干净又整齐。', tag: '文具词汇' },
    { id: 'za4-5', type: 'judge', q: '"This is my schoolbag." 意思是"这是我的书包"。', options: ['√ 对', '✗ 错'], answer: 0, explain: 'my 我的，后面跟东西：my schoolbag 我的书包。', tag: '句型' },
    { id: 'za4-6', type: 'choice', q: '用来画直线的"尺子"是：', options: ['ruler', 'rubber duck', 'book', 'bag'], answer: 0, explain: 'ruler 尺子，画直线、量长短都用它。', tag: '文具词汇' },
    { id: 'za4-7', type: 'choice', q: '"Open your book." 的意思是：', options: ['打开你的书', '合上你的书', '给我你的书', '买一本书'], answer: 0, explain: 'open 打开，open your book 打开课本；合上用 close。', tag: '动词短语' },
    { id: 'za4-8', type: 'choice', q: '上学前要做的准备是：', options: ['整理书包、带好文具', '多玩一会儿游戏', '多睡懒觉', '不吃早饭'], answer: 0, explain: '睡前整理好书包和文具，第二天上学不慌张，做有准备的小学生。', tag: '习惯养成' },
    { id: 'za4-9', type: 'judge', q: '同学借橡皮给你用，你要说 Thank you!。', options: ['√ 对', '✗ 错'], answer: 0, explain: 'Thank you! 谢谢你！得到帮助要说谢谢，有礼貌的孩子人人爱。', tag: '礼貌用语' },
    { id: 'za4-10', type: 'choice', q: '"desk" 指的是：', options: ['书桌', '椅子', '黑板', '窗户'], answer: 0, explain: 'desk 书桌，chair 椅子，blackboard 黑板，都是教室里的家当。', tag: '校园词汇' },
    { id: 'za4-11', type: 'choice', q: '上课要读的"课本"是：', options: ['bag', 'ruler', 'eraser', 'book'], answer: 3, explain: 'book 书、课本：Open your book. 打开课本，读一读里面的小故事。', tag: '文具词汇' },
    { id: 'za4-12', type: 'choice', q: '"Close your book." 的意思是：', options: ['打开你的书', '合上你的书', '举起你的书', '拿走你的书'], answer: 0, explain: 'close 合上：Close your book. 合上课本；open 打开，两个正相反。', tag: '动词短语' },
    { id: 'za4-13', type: 'choice', q: '装铅笔和橡皮的"铅笔盒"是：', options: ['pencil case', 'schoolbag', 'desk', 'chair'], answer: 1, explain: 'pencil case 铅笔盒：铅笔、橡皮都住在里面，用完要送它们"回家"。', tag: '文具词汇' },
    { id: 'za4-14', type: 'choice', q: '"This is my pencil." 的意思是：', options: ['这是我的书包。', '那是我的橡皮。', '这是我的铅笔。', '给你一把尺子。'], answer: 2, explain: 'This is my... 这是我的……：This is my pencil. 这是我的铅笔，介绍文具用这句话。', tag: '句型' },
    { id: 'za4-15', type: 'choice', q: '不小心碰掉了同学的铅笔，应该说：', options: ['Great!', 'Good night!', 'Hello!', 'Sorry!'], answer: 3, explain: 'Sorry! 对不起！不小心碰到别人要先道歉，做有礼貌的小朋友。', tag: '礼貌用语' },
    { id: 'za4-16', type: 'choice', q: '上学前检查书包，是要看看：', options: ['课本和文具带齐了没有', '游戏机装进去了没', '零食装满了没', '玩具熊塞进去了没'], answer: 0, explain: '上学前检查 schoolbag：课本、文具都带齐，上课才不会着急。', tag: '习惯养成' },
    { id: 'za4-17', type: 'choice', q: '"pen" 指的是：', options: ['铅笔', '钢笔', '橡皮', '尺子'], answer: 1, explain: 'pen 钢笔：pencil 铅笔和 pen 钢笔都是写字的笔，别记混哦。', tag: '文具词汇' },
    { id: 'za4-18', type: 'judge', q: '"This is my ruler." 是在介绍我的尺子。', options: ['√ 对', '✗ 错'], answer: 0, explain: 'This is my... 这是我的……：ruler 尺子，这句话是在介绍自己的文具。', tag: '句型' },
    { id: 'za4-19', type: 'judge', q: '用完的铅笔橡皮，可以随手扔在桌上和地上。', options: ['√ 对', '✗ 错'], answer: 1, explain: '用完的文具要放回 pencil case 铅笔盒，随手乱丢容易弄丢，也不整洁。', tag: '习惯养成' },
    { id: 'za4-20', type: 'judge', q: '睡觉前整理好书包，第二天上学不慌张。', options: ['√ 对', '✗ 错'], answer: 0, explain: '睡前检查 schoolbag：铅笔削好、书本放好，Ready for school 为上学做好准备！', tag: '习惯养成' },
  ],
  za5: [
    { id: 'za5-1', type: 'choice', q: '"People around me" 的意思是：', options: ['我身边的人', '我的动物朋友', '我的玩具', '我的学校'], answer: 0, explain: 'people 人们，around me 在我身边，身边的人最值得珍惜。', tag: '短语理解' },
    { id: 'za5-2', type: 'choice', q: '"妈妈"的英语是：', options: ['mum', 'dad', 'grandma', 'sister'], answer: 0, explain: 'mum 妈妈，dad 爸爸，grandma 奶奶/外婆，grandpa 爷爷/外公。', tag: '家庭词汇' },
    { id: 'za5-3', type: 'choice', q: '"This is my dad." 的意思是：', options: ['这是我的爸爸。', '这是我的老师。', '我的爸爸在家。', '我爱我的爸爸。'], answer: 0, explain: 'This is my... 这是我的……，介绍家人用这个句型。', tag: '句型' },
    { id: 'za5-4', type: 'choice', q: '一起玩耍的"朋友"是：', options: ['friend', 'teacher', 'brother', 'cousin'], answer: 0, explain: 'friend 朋友，We are friends. 我们是朋友。', tag: '人际词汇' },
    { id: 'za5-5', type: 'judge', q: '"I love my family." 意思是"我爱我的家人"。', options: ['√ 对', '✗ 错'], answer: 0, explain: 'family 家人/家庭，爱家人就要常常表达出来哦！', tag: '句型' },
    { id: 'za5-6', type: 'choice', q: '爸爸的爸爸是你的：', options: ['grandpa 爷爷', 'dad 爸爸', 'brother 哥哥', 'uncle 叔叔'], answer: 0, explain: 'grandpa 爷爷/外公，grandma 奶奶/外婆，是爸爸妈妈的爸爸妈妈。', tag: '家庭词汇' },
    { id: 'za5-7', type: 'choice', q: '和小伙伴一起玩得开心，可以说：', options: ['Let\'s play!', 'Let\'s go home.', 'Let\'s eat.', 'Let\'s sleep.'], answer: 0, explain: 'Let\'s... 我们一起……吧！Let\'s play! 我们一起玩吧！', tag: '句型' },
    { id: 'za5-8', type: 'choice', q: '妈妈生病了，你应该：', options: ['关心照顾她', '大声吵闹', '只顾自己玩', '不理她'], answer: 0, explain: '家人不舒服要关心照顾，一句 Are you OK? 温暖又贴心。', tag: '品德养成' },
    { id: 'za5-9', type: 'judge', q: '见到长辈要主动问好，做有礼貌的小朋友。', options: ['√ 对', '✗ 错'], answer: 0, explain: '主动说 Hello!/Good morning!，长辈都会夸你有礼貌！', tag: '礼貌用语' },
    { id: 'za5-10', type: 'choice', q: '"sister" 指的是：', options: ['姐姐或妹妹', '哥哥或弟弟', '姑姑', '阿姨'], answer: 0, explain: 'sister 姐姐/妹妹，brother 哥哥/弟弟，英语里不分大小哦。', tag: '家庭词汇' },
    { id: 'za5-11', type: 'choice', q: '"爸爸"的英语是：', options: ['mum', 'dad', 'grandma', 'sister'], answer: 1, explain: 'dad 爸爸，mum 妈妈：爸爸是 dad，妈妈是 mum，别记混哦。', tag: '家庭词汇' },
    { id: 'za5-12', type: 'choice', q: '"I love you, Mum!" 的意思是：', options: ['你好，妈妈！', '再见，妈妈！', '对不起，妈妈！', '我爱你，妈妈！'], answer: 3, explain: 'love 爱：I love you, Mum! 我爱你，妈妈！把爱说出口，妈妈会很开心。', tag: '句型' },
    { id: 'za5-13', type: 'choice', q: '妈妈的妈妈是你的：', options: ['grandma 奶奶或外婆', 'sister 姐姐', 'dad 爸爸', 'friend 朋友'], answer: 0, explain: 'grandma 奶奶/外婆：妈妈的妈妈、爸爸的妈妈，都是 grandma。', tag: '家庭词汇' },
    { id: 'za5-14', type: 'choice', q: '"We are friends." 的意思是：', options: ['我们是家人。', '我们是老师。', '我们是朋友。', '我们是同学。'], answer: 2, explain: 'friend 朋友：We are friends. 我们是朋友，好朋友一起玩最开心。', tag: '人际词汇' },
    { id: 'za5-15', type: 'choice', q: '把妈妈介绍给好朋友认识，可以说：', options: ['This is my mum.', 'This is my book.', 'This is my bag.', 'This is my pen.'], answer: 0, explain: 'This is my... 这是我的……：This is my mum. 这是我的妈妈。', tag: '句型' },
    { id: 'za5-16', type: 'choice', q: '早上见到爷爷，问好说：', options: ['Good night, Grandpa!', 'Goodbye, Grandpa!', 'Sorry, Grandpa!', 'Good morning, Grandpa!'], answer: 3, explain: 'Good morning 早上好，加上称呼 Grandpa 爷爷，问好更有礼貌。', tag: '礼貌用语' },
    { id: 'za5-17', type: 'choice', q: '奶奶买了好多东西提不动，你应该：', options: ['自己跑开玩', '跑过去帮忙提东西', '躲到一边假装没看见', '坐在地上哭'], answer: 1, explain: '长辈拿重东西，快去帮忙提一提，做懂事的好孩子。', tag: '品德养成' },
    { id: 'za5-18', type: 'judge', q: '"grandpa" 指的是"奶奶或外婆"。', options: ['√ 对', '✗ 错'], answer: 1, explain: 'grandpa 爷爷/外公，grandma 奶奶/外婆：一男一女，别记混哦。', tag: '家庭词汇' },
    { id: 'za5-19', type: 'judge', q: '好玩具要和好朋友一起分享，一起玩更开心。', options: ['√ 对', '✗ 错'], answer: 0, explain: '你玩一下，我玩一下，分享让快乐变成双份，朋友越来越喜欢你。', tag: '人际词汇' },
    { id: 'za5-20', type: 'judge', q: '爸爸妈妈下班回家，可以不理他们，继续玩自己的。', options: ['√ 对', '✗ 错'], answer: 1, explain: '爸爸妈妈上班很辛苦，回家要主动问好 Hello!，还可以给他们一个大大的拥抱。', tag: '品德养成' },
  ],
  zar: [
    { id: 'zar-1', type: 'choice', q: '早上到校见到老师，应该说：', options: ['Good morning, Miss Li!', 'Good night!', 'Goodbye!', 'See you!'], answer: 0, explain: '早上问好 Good morning + 称呼，对女老师用 Miss/Ms，男老师用 Mr。', tag: '打招呼' },
    { id: 'zar-2', type: 'choice', q: '下面哪个是文具？', options: ['pencil 铅笔', 'dog 小狗', 'apple 苹果', 'mum 妈妈'], answer: 0, explain: 'pencil 铅笔是文具；schoolbag、ruler、eraser 也都是文具。', tag: '单词分类' },
    { id: 'zar-3', type: 'choice', q: '介绍自己的好朋友，可以说：', options: ['This is my friend.', 'This is my book.', 'This is my bag.', 'This is my desk.'], answer: 0, explain: 'This is my friend. 这是我的朋友，介绍人用 This is...。', tag: '句型' },
    { id: 'zar-4', type: 'choice', q: '"listen and point" 的意思是：', options: ['听一听，指一指', '看一看，写一写', '站起来，坐下去', '打开，合上'], answer: 0, explain: 'listen 听、point 指，听音指图是课堂上常玩的小游戏。', tag: '动词短语' },
    { id: 'zar-5', type: 'judge', q: 'schoolbag（书包）是用来装玩具的。', options: ['√ 对', '✗ 错'], answer: 1, explain: '书包是用来装课本和文具的，玩具要留在家里玩哦。', tag: '生活常识' },
    { id: 'zar-6', type: 'choice', q: '放学回家和老师同学告别，说：', options: ['Goodbye! See you!', 'Good morning!', 'Nice to meet you!', 'How are you?'], answer: 0, explain: 'Goodbye! / See you! 再见！和老师同学挥挥手说再见。', tag: '打招呼' },
    { id: 'zar-7', type: 'choice', q: '"eyes and ears" 指的是：', options: ['眼睛和耳朵', '手和脚', '嘴巴和鼻子', '头和肩膀'], answer: 0, explain: 'eye→eyes 眼睛，ear→ears 耳朵，两个用复数，词尾加 s。', tag: '身体部位' },
    { id: 'zar-8', type: 'choice', q: '想认识新朋友，可以先说：', options: ['Hello! I\'m...', 'Goodbye!', 'You\'re wrong!', 'Give me that!'], answer: 0, explain: '先打招呼再自我介绍：Hello! I\'m...，交朋友就是这么简单！', tag: '交友' },
    { id: 'zar-9', type: 'judge', q: '每天自己整理书包，是上学前的好习惯。', options: ['√ 对', '✗ 错'], answer: 0, explain: '自己的事情自己做，睡前整理书包，做能干的小学生！', tag: '习惯养成' },
    { id: 'zar-10', type: 'choice', q: '"family" 的意思是：', options: ['家庭', '学校', '教室', '朋友'], answer: 0, explain: 'family 家庭，家里的爸爸妈妈和你，组成温暖的一家人。', tag: '家庭词汇' },
    { id: 'zar-11', type: 'choice', q: '下面哪个是文具？', options: ['ear 耳朵', 'dad 爸爸', 'ruler 尺子', 'teacher 老师'], answer: 2, explain: 'ruler 尺子是文具；ear 是身体部位，dad 是家人，teacher 是老师。', tag: '单词分类' },
    { id: 'zar-12', type: 'choice', q: '下面哪个是身体部位？', options: ['eye 眼睛', 'book 书本', 'mum 妈妈', 'pen 钢笔'], answer: 0, explain: 'eye 眼睛是身体部位；book 和 pen 是文具，mum 是家人。', tag: '单词分类' },
    { id: 'zar-13', type: 'choice', q: '"What\'s your name?" 是在：', options: ['和对方说再见', '谢谢对方', '向对方问好', '问对方的名字'], answer: 3, explain: 'What\'s your name? 你叫什么名字？想知道新朋友的名字，就这么问。', tag: '句型' },
    { id: 'zar-14', type: 'choice', q: '"Open your pencil case." 是让我们：', options: ['合上铅笔盒', '打开铅笔盒', '打开课本', '背起书包'], answer: 1, explain: 'open 打开：Open your pencil case. 打开铅笔盒，拿出小铅笔吧。', tag: '动词短语' },
    { id: 'zar-15', type: 'choice', q: '在学校见到老师，用英语问好，可以说：', options: ['Goodbye, Miss Li!', 'Good night, Miss Li!', 'Sorry, Miss Li!', 'Hello, Miss Li!'], answer: 3, explain: 'Hello, Miss Li! 你好，李老师！也可以说 Good morning, Miss Li!，主动问好有礼貌。', tag: '打招呼' },
    { id: 'zar-16', type: 'choice', q: '"grandma" 指的是：', options: ['爷爷或外公', '奶奶或外婆', '爸爸', '姐姐'], answer: 1, explain: 'grandma 奶奶/外婆，是爸爸的妈妈或妈妈的妈妈，最爱我们的人。', tag: '家庭词汇' },
    { id: 'zar-17', type: 'choice', q: '想请新朋友一起做游戏，可以说：', options: ['Go away!', 'Stand up!', 'Let\'s play!', 'Sit down!'], answer: 2, explain: 'Let\'s play! 我们一起玩吧！礼貌地邀请，新朋友会越来越多。', tag: '交友' },
    { id: 'zar-18', type: 'judge', q: '上学要按时到校，不迟到。', options: ['√ 对', '✗ 错'], answer: 0, explain: '背着 schoolbag 按时到校，上课不迟到，做守时的好学生。', tag: '生活常识' },
    { id: 'zar-19', type: 'judge', q: '"hand" 的意思是"脚"。', options: ['√ 对', '✗ 错'], answer: 1, explain: 'hand 手，foot 脚：写字画画用 hand，走路跑步用 foot。', tag: '身体部位' },
    { id: 'zar-20', type: 'judge', q: '"Nice to meet you, too." 的意思是"也很高兴见到你"。', options: ['√ 对', '✗ 错'], answer: 0, explain: 'too 是"也"：别人说 Nice to meet you!，你就回答 Nice to meet you, too!。', tag: '句型' },
  ],
}
