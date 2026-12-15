// 三年级上册·沪教版（五四学制）英语（english3）单元核心知识点数据块
// 生产：逐单元归纳自 src/lib/bank-english3.ts 的 UNITS/QUESTIONS（与题库同源、学什么显什么）

export const BLOCK: Record<string, Array<{ label: string; items: string[] }>> = {
  'english3:fst': [
    { label: '重点词汇', items: [
      '四季单词：spring 春天、summer 夏天、autumn 秋天、winter 冬天（最冷会下雪），顺序春→夏→秋→冬',
      '易混数字：five 5 / fifteen 15 / fifty 50；thirteen 13（结尾 teen）/ thirty 30（结尾 ty）',
      'eight 8：ei 开头、gh 不发音；four 4、five 5、three 3、two 2',
      '国家名首字母要大写：China 中国、Canada 加拿大、America 美国；Chinese 是中国人/中文，不是国家名',
    ] },
    { label: '语音', items: [
      '字母表共 26 个字母，从 Aa 到 Zz，最后四个是 W, X, Y, Z——多背字母表、唱字母歌',
      '字母 B、C、D 的读音都以 /iː/ 结尾：B /biː/、C /siː/、D /diː/',
      '字母 F /ef/、M /em/ 的读音以 /e/ 开头；A、H、J 的读音里含 /eɪ/，与 /e/ 不同',
    ] },
    { label: '语法·句型', items: [
      'We are Chinese. 我们是中国人',
      'We are from Canada. 我们来自加拿大（Canada 是加拿大，China 才是中国）',
    ] },
  ],
  'english3:f1': [
    { label: '重点词汇', items: [
      'school 学校 / classmate 同班同学（class 班级＋mate 伙伴）/ teacher 老师（teach 教＋er 的人）',
      'read 阅读 / study 学习 / book 书 / friend 朋友：We are good friends. 我们是好朋友',
      'quietly 安静地：read quietly 安静地读书',
    ] },
    { label: '语法·句型', items: [
      'What is your goal? 你的目标是什么？回答：My goal is to read ten books. 我的目标是读十本书',
      'want to＋动词原形＝想做某事：I want to read more books. 我想读更多的书',
      '介绍自己用 I am…：I am a new student in Class 3. 我是三班的一名新生',
      'can＋动词原形：My friend can play basketball. 我的朋友会打篮球',
    ] },
    { label: '语音', items: [
      'b 读 /b/：book、bag、big 开头的 b 都读 /b/',
      '听音辨词：book 与 bag 开头都读 /b/；dog 开头读 /d/，cat 开头读 /k/，map 开头读 /m/',
    ] },
    { label: '习惯·养成', items: [
      '开学遇见新同学打招呼：Hello! Nice to meet you. 你好，很高兴认识你',
      '图书馆阅读时间要 read quietly（安静地读书），不跑不喊',
    ] },
  ],
  'english3:f2': [
    { label: '重点词汇', items: [
      '本领词：draw 画画 / dance 跳舞 / sing 唱歌 / run 跑步 / jump 跳',
      'tell a story 讲故事（复数 stories）/ use the computer 使用电脑',
      'proud 骄傲的：Proud of you! 为你骄傲！',
    ] },
    { label: '语法·句型', items: [
      'be good at（擅长）后接动词 ing：I am good at drawing. 我擅长画画 / I am good at singing. 我擅长唱歌',
      'can＋动词原形：She can jump very high. 她能跳得很高',
      '夸人要用对动词：You draw very well! 你画得真好 / You sing very well! 你唱得真好',
    ] },
    { label: '语音', items: [
      'd 读 /d/（振动声带）：dance、dog、dad 开头的 d 都读 /d/',
      '与 dance 开头读音相同的是 dog（都读 /d/）；cat 开头读 /k/，good 开头读 /g/',
    ] },
    { label: '习惯·养成', items: [
      '同学进步了要真诚夸奖：Proud of you! 为你骄傲！',
      '朋友赛跑摔倒了要关心（Are you OK?），不能嘲笑他',
    ] },
  ],
  'english3:f3': [
    { label: '重点词汇', items: [
      'garden 花园 / flower 花 / vegetable 蔬菜：tomato 西红柿、carrot 胡萝卜都是蔬菜',
      'plant 一词两用：名词「植物」、动词「种植」：We plant flowers in the garden. 我们在花园里种花',
      'orange tree 橘子树；胡萝卜是根长在泥土里，西红柿是果实长在藤上',
    ] },
    { label: '语法·句型', items: [
      '近处用 this（这个），远处用 that（那个）：This is a carrot. 这是一根胡萝卜 / What is that? It is a tree. 那是一棵树',
      'welcome to＋地点＝欢迎来到：Welcome to our garden! 欢迎来到我们的花园',
      'There are many flowers in the garden. 花园里有许多花（many 许多）',
      'The flowers are beautiful. 这些花真美（多朵花是复数，用 are）',
    ] },
    { label: '语音', items: [
      'g 读 /g/：garden、go、good 里 g 都读 /g/；giraffe 里 g 读 /dʒ/ 是特例',
      '与 garden 开头读音相同的是 good（都读 /g/）；carrot 开头读 /k/，tiger 开头读 /t/',
    ] },
    { label: '习惯·养成', items: [
      '植物生长需要水和阳光，花园里的花和蔬菜要常常浇水',
      '公园里的花是给大家一起欣赏的，不能随便摘',
    ] },
  ],
  'english3:f4': [
    { label: '重点词汇', items: [
      'water 水 / river 河 / lake 湖 / sea 海：水在河里流，在海里汇合',
      'cloud 云 / rain 雨 / snow 雪 / ice 冰：雪和冰都是水的样子',
      'water vapour 水蒸气：水受热变成水蒸气升上天空',
    ] },
    { label: '语法·句型', items: [
      'Where does the rain come from? 雨从哪里来？It comes from the clouds. 它来自云',
      'come from 用法：主语是 I 时用 come from；主语是 he/she/it（如 the rain）时用 comes from',
    ] },
    { label: '语音', items: [
      's 读 /s/：sea、snow、sun 开头的 s 都读 /s/',
      '与 sea 开头读音相同的是 sun（都读 /s/）；zoo 开头读 /z/，moon 开头读 /m/，tree 开头读 /t/',
    ] },
    { label: '故事·文化', items: [
      '水的循环之旅：海/湖水 → 水蒸气 → 云 → 雨 → 又流回江河湖海，循环往复',
      '冰、水和水蒸气都是水：水遇冷结成冰，受热变成水蒸气，样子不同都是水',
    ] },
  ],
  'english3:f5': [
    { label: '重点词汇', items: [
      'chore 家务：do the dishes 洗碗筷 / clean the table 擦桌子',
      'walk the dog 遛狗（walk 表示「牵着……散步」）',
      'cook 一词两用：动词「做饭」、名词「厨师」：Dad can cook. 爸爸会做饭 / My mother is a good cook. 我妈妈是个好厨师',
      'give your seat 让座：公交车上把座位让给老人',
    ] },
    { label: '语法·句型', items: [
      'Let me＋动词原形＝让我来：Let me help you, Dad. 爸爸，让我来帮你 / Let me clean the table. 让我来擦桌子',
      'Can you help me? 你能帮我吗？肯定回答：Yes, I can. 是的，我能',
      'help with＋事情＝帮忙做：Help with family chores 帮忙做家务',
    ] },
    { label: '语音', items: [
      'i 在 dish、big、fish 中读短音 /ɪ/；在 like、nice、kite 中读字母音 /aɪ/',
      '与 dish 里 i 读音相同的是 fish（都读 /ɪ/）；kite、like、nice 里的 i 读 /aɪ/',
    ] },
    { label: '习惯·养成', items: [
      '做一个好帮手（Being a good helper）：在家帮忙做家务，在学校也帮助老师和同学',
      '读家务计划：周二和周四遛狗，一周就遛两次（twice a week）',
    ] },
  ],
  'english3:f6': [
    { label: '重点词汇', items: [
      '心情词：happy 高兴 / sad 伤心 / tired 累 / scared 害怕 / excited 兴奋的',
      'un- 表示「不」：happy → unhappy 不高兴（＝ not happy）',
      'feel 感觉：I feel bad today. 我今天心情不好 / I feel good today. 我今天感觉很好',
    ] },
    { label: '语法·句型', items: [
      'How do you feel? 你感觉怎么样？回答：I am happy. / I am tired.',
      'be scared of… 害怕……：Minmin is scared of the big dog. 闵敏怕那条大狗',
      'was 表示「过去是」：I was scared, but now I am happy. 我原来害怕，现在开心了',
    ] },
    { label: '语音', items: [
      'a 在 happy、bad、sad、cat 中读 /æ/；在 name、cake、game 中读 /eɪ/',
      '与 happy 里 a 读音相同的是 sad（都读 /æ/）',
    ] },
    { label: '习惯·养成', items: [
      '心情没有好坏，要说出来多沟通；生气时先深呼吸冷静，不冲朋友喊叫',
      '朋友难过时安慰他：Do not be sad. I am here. 别难过，我在呢 / Do not be scared. I am with you. 别害怕，我陪着你',
    ] },
  ],
  'english3:f7': [
    { label: '重点词汇', items: [
      '职业词：doctor 医生 / driver 司机 / writer 作家 / chef 厨师 / engineer 工程师 / police officer 警察 / astronaut 宇航员',
      '-er 构词（做这件事的人）：write 写→writer 作家；drive 开车→driver 司机；teach 教→teacher 老师',
      '工作地点：doctor 医生在医院看病，chef 厨师在餐厅做饭',
    ] },
    { label: '语法·句型', items: [
      'What do you want to be? 你想做什么工作？回答：I want to be a writer. 我想成为一名作家',
      'want to be＋a/an＋职业，一个都不能少：I want to be an astronaut. 我想成为一名宇航员 / I want to be a police officer. 我想成为一名警察',
    ] },
    { label: '语音', items: [
      't 读 /t/（清辅音，声带不振动）：teacher、tomato、tiger 开头的 t 都读 /t/',
      '与 teacher 开头读音相同的是 tiger；dog 开头读 /d/，cat 开头读 /k/，museum 开头读 /m/',
    ] },
    { label: '习惯·养成', items: [
      '职业没有高低贵贱，每一种认真工作的职业都值得尊重',
      '为梦想努力：想当作家就每天多读书、多写字（Work hard for your dream.）',
    ] },
  ],
  'english3:f8': [
    { label: '重点词汇', items: [
      '地点词：library 图书馆（看书借书）/ museum 博物馆 / road 马路',
      '方向词：left 左 / right 右：turn left 左转 / turn right 右转 / go straight 直走',
      'find the way 认路（find 找到＋way 路，不是「修路」）',
    ] },
    { label: '语法·句型', items: [
      'Walk along the road. 沿着这条路走 / Go straight, then turn right. 先直走再右转',
      '问路：Excuse me, how can I get to the museum? 打扰一下，我怎么才能到博物馆？/ Where is the museum? 博物馆在哪里？（Where 问地点）',
      'between…and… 在……和……之间：The museum is between the library and the park. 博物馆在图书馆和公园之间',
    ] },
    { label: '语音', items: [
      'm 读 /m/（嘴巴闭住，鼻子出气）：many、museum、mother 开头的 m 都读 /m/',
      '与 museum 开头读音相同的是 many；noodles 开头读 /n/，lake 开头读 /l/，rice 开头读 /r/',
    ] },
    { label: '习惯·养成', items: [
      '问路先说 Excuse me（打扰一下），得到指路后说 Thank you!',
      '过马路先看左（left）再看右（right），确认安全再走',
      '看布告（Notice）：Open 9:00-16:00 表示 9 点到 16 点开放；Closed on Monday 表示周一闭馆',
    ] },
  ],
  'english3:f9': [
    { label: '重点词汇', items: [
      'festival 节日 / holiday 假期 / special 特别的 / celebrate 庆祝 / lantern 灯笼',
      'double 双重的 / ninth 第九：农历九月初九有两个九，所以叫 the Double Ninth Festival',
    ] },
    { label: '语法·句型', items: [
      'We celebrate the Spring Festival with our family. 我们和家人一起庆祝春节',
      '春节拜年说：Happy New Year! 新年快乐！（过生日才说 Happy birthday!）',
    ] },
    { label: '语音', items: [
      'e 在 festival、help、bed 中读短音 /e/；在 he、we、these 中读 /iː/',
      '与 festival 里 e 读音相同的是 help（都读 /e/）',
    ] },
    { label: '故事·文化', items: [
      'the Spring Festival 春节：中国最重要的传统节日，全家团聚（get together）吃年夜饭、拜年、拿压岁钱',
      'the Lantern Festival 元宵节：正月十五，看花灯（lanterns）、猜灯谜、吃汤圆',
      'the Double Ninth Festival 重阳节：农历九月初九，登高、赏菊，敬老爱老，看望爷爷奶奶',
    ] },
  ],
  'english3:f10': [
    { label: '重点词汇', items: [
      'food 食物词：noodles 面条 / pizza 披萨 / sandwich 三明治 / hot dog 热狗 / beef 牛肉（猪肉是 pork）/ bread 面包 / cake 蛋糕',
      'noodles 常用复数（一碗面里有许多根）：a bowl of noodles 一碗面条',
      'bread 是日常主食面包，cake 是庆祝时吃的甜蛋糕：过生日吃 birthday cake',
      'fish and chips 炸鱼薯条：固定说法，chips 末尾的 s 不能丢',
    ] },
    { label: '语法·句型', items: [
      'My favourite food is noodles. 我最喜欢的食物是面条（favourite 最喜欢的）',
      'I like fish and chips. 我喜欢炸鱼薯条（I 后面用 like，不加 s）',
    ] },
    { label: '语音', items: [
      'n 读 /n/（舌尖抵上齿龈，鼻子出气）：noodles、new、nice 开头的 n 都读 /n/',
      '与 noodles 开头读音相同的是 nice；milk 开头读 /m/，like 开头读 /l/，rice 开头读 /r/',
    ] },
    { label: '故事·文化', items: [
      'pizza 披萨来自意大利（Italy）；fish and chips 炸鱼薯条是英国（the UK）的经典食物',
      'hot dog 热狗是面包中间夹着热香肠，可不是真的狗',
      'Foods around the world 世界各地美食：不同国家都有自己的代表美食',
    ] },
  ],
}
