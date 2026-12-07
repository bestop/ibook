// 多科目题库注册中心
// 年级维度：一至六年级上册 + 语文数学英语一至六年级下册（term: 'a' 上册，'b' 下册）
// 上册：语文：统编教材（人民教育出版社）一上～五上各 8 关；六年级上册分两个学制版本：
//       六三制（2026 秋版 8 关，id chinese6，前缀 x）与 五·四学制（2024 秋版 7 关，id chinese54，前缀 y）
// 下册：语文统编版一～五下各 8 关（id chinese1b~chinese5b，前缀 zg/zh/zi/zj/zk）；
//       六年级下册分两个学制版本：六三制（7 关，id chinese6b，前缀 zl）与 五·四学制（6 关，id chinese54b，前缀 zm）；
//       数学人教版（六三制）一～六年级下册（id math1rjb~math6rjb，前缀 zn/zo/zp/zq/zr/zs，一下为新教材
//       2026 春版目录，二～六下为现行版目录）；
//       数学北师大版（北京师范大学出版社）一～六年级上册（id math1bs~math6bs，前缀 ka~kf，一二三年级用
//       2024/2025 秋新教材目录，四～六年级为现行版目录，2026 秋新教材过渡期知识体系一致）；
//       数学北师大版（北京师范大学出版社）一～六年级下册（id math1bsb~math6bsb，前缀 kg~kl，一二三年级用
//       2025/2026 春新教材目录，四～六年级为现行版目录）；
//       数学苏教版（江苏凤凰教育出版社）一～六年级下册（id math1sjb~math6sjb，前缀 sg~sl，现行版目录，
//       一至三年级新教材过渡期知识体系一致，六下毕业总复习拆数与代数、图形与统计两关）；
//       数学苏教版（江苏凤凰教育出版社）一～六年级上册（id math1sj~math6sj，前缀 sa~sf，现行版目录，
//       一至三年级 2024~2026 秋新教材滚动替换，过渡期知识体系一致）；
//       数学沪教版（五四学制）一～六年级下册（id math1b~math5b、math54b，前缀 zu/zv/zw/zx/zy/zz，一下为
//       2025 春新版目录，二～六下为现行版目录，六下为预备年级第二学期第五～八章）；
//       英语人教版 PEP（六三制）一～六年级下册（id english1rjb~english6rjb，前缀 zta/ztb/ztc/ztd/zte/ztf，
//       一/二下为一起点预备级 2025/2026 春版，三下 2025 春新版，四下 2026 春新版，五/六下为现行版目录，
//       六下现行版仅 4 单元 + Recycle，另编两个小升初总复习关）；
//       英语沪教版（牛津上海版·五四学制）一～六年级下册（id english1b~english5b、english6b，前缀
//       ztg/zth/zti/ztj/ztk/ztl，一～五下为现行版目录，六下预备年级为新教材 2025 春版目录）；
//       英语外研版（新标准·一年级起点）一～六年级上册（id english1wy~english6wy，前缀 wa~wf，
//       现行版目录，每册 10 个 Module）；
//       英语外研版（新标准·一年级起点）一～六年级下册（id english1wyb~english6wyb，前缀 wg~wl，
//       现行版目录，每册 10 个 Module）；
// 数学：一上～五上每级分三个版本——沪教版（上海教育出版社，id math1~math/math4，前缀 b/r/p/n/m）、
//       人教版（六三制·人民教育出版社 2024~2026 秋新版，id math1rj~math5rj，前缀 w/j/l/o/s）
//       与苏教版（江苏凤凰教育出版社，id math1sj~math5sj，前缀 sa~se，现行版目录）；
//       六年级上册分两个学制版本：六三制·人教版（2026 秋版 9 关，id math6，前缀 u）与 五·四学制·沪教版（预备年级 8 关，id math54，前缀 v），
//       另有北师大版（id math6bs，前缀 kf）与苏教版（id math6sj，前缀 sf）
// 英语：每级分两个版本——沪教版（五四学制·上海教育出版社，id english1~english/english4，前缀 i/h/f/g/e，三上起 Starter+10 单元；一上含 3 个 IPA 语音角）
//       与人教版 PEP（人民教育出版社 2024~2026 秋新版，id english1rj~english6rj，前缀 za~zf，一/二上为一起点预备级，三上起三年级起点六三制）；
//       六年级上册沪教版为 2024 新教材（五·四学制·预备年级）Starter + Unit 1-6，人教版为 2026 秋新版 PEP（六三制）；
//       另有外研版（外语教学与研究出版社·新标准一年级起点，id english1wy~english6wy 上册前缀 wa~wf、
//       english1wyb~english6wyb 下册前缀 wg~wl，每册 10 个 Module）
// 每关 10 题

import { UNITS as CN_UNITS, QUESTIONS as CN_QUESTIONS } from './bank-chinese'
import { UNITS as CN1_UNITS, QUESTIONS as CN1_QUESTIONS } from './bank-chinese1'
import { UNITS as CN2_UNITS, QUESTIONS as CN2_QUESTIONS } from './bank-chinese2'
import { UNITS as CN3_UNITS, QUESTIONS as CN3_QUESTIONS } from './bank-chinese3'
import { UNITS as CN4_UNITS, QUESTIONS as CN4_QUESTIONS } from './bank-chinese4'
import { UNITS as CN6_UNITS, QUESTIONS as CN6_QUESTIONS } from './bank-chinese6'
import { UNITS as CN54_UNITS, QUESTIONS as CN54_QUESTIONS } from './bank-chinese54'
import { UNITS as CN1B_UNITS, QUESTIONS as CN1B_QUESTIONS } from './bank-chinese1b'
import { UNITS as CN2B_UNITS, QUESTIONS as CN2B_QUESTIONS } from './bank-chinese2b'
import { UNITS as CN3B_UNITS, QUESTIONS as CN3B_QUESTIONS } from './bank-chinese3b'
import { UNITS as CN4B_UNITS, QUESTIONS as CN4B_QUESTIONS } from './bank-chinese4b'
import { UNITS as CN5B_UNITS, QUESTIONS as CN5B_QUESTIONS } from './bank-chinese5b'
import { UNITS as CN6B_UNITS, QUESTIONS as CN6B_QUESTIONS } from './bank-chinese6b'
import { UNITS as CN54B_UNITS, QUESTIONS as CN54B_QUESTIONS } from './bank-chinese54b'
import { UNITS as MATH_UNITS, QUESTIONS as MATH_QUESTIONS } from './bank-math'
import { UNITS as MATH1_UNITS, QUESTIONS as MATH1_QUESTIONS } from './bank-math1'
import { UNITS as MATH2_UNITS, QUESTIONS as MATH2_QUESTIONS } from './bank-math2'
import { UNITS as MATH3_UNITS, QUESTIONS as MATH3_QUESTIONS } from './bank-math3'
import { UNITS as MATH4_UNITS, QUESTIONS as MATH4_QUESTIONS } from './bank-math4'
import { UNITS as EN_UNITS, QUESTIONS as EN_QUESTIONS } from './bank-english'
import { UNITS as EN1_UNITS, QUESTIONS as EN1_QUESTIONS } from './bank-english1'
import { UNITS as EN2_UNITS, QUESTIONS as EN2_QUESTIONS } from './bank-english2'
import { UNITS as EN3_UNITS, QUESTIONS as EN3_QUESTIONS } from './bank-english3'
import { UNITS as EN4_UNITS, QUESTIONS as EN4_QUESTIONS } from './bank-english4'
import { UNITS as EN6_UNITS, QUESTIONS as EN6_QUESTIONS } from './bank-english6'
import { UNITS as MATH6_UNITS, QUESTIONS as MATH6_QUESTIONS } from './bank-math6'
import { UNITS as MATH54_UNITS, QUESTIONS as MATH54_QUESTIONS } from './bank-math54'
import { UNITS as MATH1RJ_UNITS, QUESTIONS as MATH1RJ_QUESTIONS } from './bank-math1rj'
import { UNITS as MATH2RJ_UNITS, QUESTIONS as MATH2RJ_QUESTIONS } from './bank-math2rj'
import { UNITS as MATH3RJ_UNITS, QUESTIONS as MATH3RJ_QUESTIONS } from './bank-math3rj'
import { UNITS as MATH4RJ_UNITS, QUESTIONS as MATH4RJ_QUESTIONS } from './bank-math4rj'
import { UNITS as MATH5RJ_UNITS, QUESTIONS as MATH5RJ_QUESTIONS } from './bank-math5rj'
import { UNITS as MATH1BS_UNITS, QUESTIONS as MATH1BS_QUESTIONS } from './bank-math1bs'
import { UNITS as MATH2BS_UNITS, QUESTIONS as MATH2BS_QUESTIONS } from './bank-math2bs'
import { UNITS as MATH3BS_UNITS, QUESTIONS as MATH3BS_QUESTIONS } from './bank-math3bs'
import { UNITS as MATH4BS_UNITS, QUESTIONS as MATH4BS_QUESTIONS } from './bank-math4bs'
import { UNITS as MATH5BS_UNITS, QUESTIONS as MATH5BS_QUESTIONS } from './bank-math5bs'
import { UNITS as MATH6BS_UNITS, QUESTIONS as MATH6BS_QUESTIONS } from './bank-math6bs'
import { UNITS as MATH1SJ_UNITS, QUESTIONS as MATH1SJ_QUESTIONS } from './bank-math1sj'
import { UNITS as MATH2SJ_UNITS, QUESTIONS as MATH2SJ_QUESTIONS } from './bank-math2sj'
import { UNITS as MATH3SJ_UNITS, QUESTIONS as MATH3SJ_QUESTIONS } from './bank-math3sj'
import { UNITS as MATH4SJ_UNITS, QUESTIONS as MATH4SJ_QUESTIONS } from './bank-math4sj'
import { UNITS as MATH5SJ_UNITS, QUESTIONS as MATH5SJ_QUESTIONS } from './bank-math5sj'
import { UNITS as MATH6SJ_UNITS, QUESTIONS as MATH6SJ_QUESTIONS } from './bank-math6sj'
import { UNITS as MATH1SJB_UNITS, QUESTIONS as MATH1SJB_QUESTIONS } from './bank-math1sjb'
import { UNITS as MATH2SJB_UNITS, QUESTIONS as MATH2SJB_QUESTIONS } from './bank-math2sjb'
import { UNITS as MATH3SJB_UNITS, QUESTIONS as MATH3SJB_QUESTIONS } from './bank-math3sjb'
import { UNITS as MATH4SJB_UNITS, QUESTIONS as MATH4SJB_QUESTIONS } from './bank-math4sjb'
import { UNITS as MATH5SJB_UNITS, QUESTIONS as MATH5SJB_QUESTIONS } from './bank-math5sjb'
import { UNITS as MATH6SJB_UNITS, QUESTIONS as MATH6SJB_QUESTIONS } from './bank-math6sjb'
import { UNITS as MATH1BSB_UNITS, QUESTIONS as MATH1BSB_QUESTIONS } from './bank-math1bsb'
import { UNITS as MATH2BSB_UNITS, QUESTIONS as MATH2BSB_QUESTIONS } from './bank-math2bsb'
import { UNITS as MATH3BSB_UNITS, QUESTIONS as MATH3BSB_QUESTIONS } from './bank-math3bsb'
import { UNITS as MATH4BSB_UNITS, QUESTIONS as MATH4BSB_QUESTIONS } from './bank-math4bsb'
import { UNITS as MATH5BSB_UNITS, QUESTIONS as MATH5BSB_QUESTIONS } from './bank-math5bsb'
import { UNITS as MATH6BSB_UNITS, QUESTIONS as MATH6BSB_QUESTIONS } from './bank-math6bsb'
import { UNITS as MATH1RJB_UNITS, QUESTIONS as MATH1RJB_QUESTIONS } from './bank-math1rjb'
import { UNITS as MATH2RJB_UNITS, QUESTIONS as MATH2RJB_QUESTIONS } from './bank-math2rjb'
import { UNITS as MATH3RJB_UNITS, QUESTIONS as MATH3RJB_QUESTIONS } from './bank-math3rjb'
import { UNITS as MATH4RJB_UNITS, QUESTIONS as MATH4RJB_QUESTIONS } from './bank-math4rjb'
import { UNITS as MATH5RJB_UNITS, QUESTIONS as MATH5RJB_QUESTIONS } from './bank-math5rjb'
import { UNITS as MATH6RJB_UNITS, QUESTIONS as MATH6RJB_QUESTIONS } from './bank-math6rjb'
import { UNITS as MATH1B_UNITS, QUESTIONS as MATH1B_QUESTIONS } from './bank-math1b'
import { UNITS as MATH2B_UNITS, QUESTIONS as MATH2B_QUESTIONS } from './bank-math2b'
import { UNITS as MATH3B_UNITS, QUESTIONS as MATH3B_QUESTIONS } from './bank-math3b'
import { UNITS as MATH4B_UNITS, QUESTIONS as MATH4B_QUESTIONS } from './bank-math4b'
import { UNITS as MATH5B_UNITS, QUESTIONS as MATH5B_QUESTIONS } from './bank-math5b'
import { UNITS as MATH54B_UNITS, QUESTIONS as MATH54B_QUESTIONS } from './bank-math54b'
import { UNITS as EN1RJ_UNITS, QUESTIONS as EN1RJ_QUESTIONS } from './bank-english1rj'
import { UNITS as EN2RJ_UNITS, QUESTIONS as EN2RJ_QUESTIONS } from './bank-english2rj'
import { UNITS as EN3RJ_UNITS, QUESTIONS as EN3RJ_QUESTIONS } from './bank-english3rj'
import { UNITS as EN4RJ_UNITS, QUESTIONS as EN4RJ_QUESTIONS } from './bank-english4rj'
import { UNITS as EN5RJ_UNITS, QUESTIONS as EN5RJ_QUESTIONS } from './bank-english5rj'
import { UNITS as EN6RJ_UNITS, QUESTIONS as EN6RJ_QUESTIONS } from './bank-english6rj'
import { UNITS as EN1RJB_UNITS, QUESTIONS as EN1RJB_QUESTIONS } from './bank-english1rjb'
import { UNITS as EN2RJB_UNITS, QUESTIONS as EN2RJB_QUESTIONS } from './bank-english2rjb'
import { UNITS as EN3RJB_UNITS, QUESTIONS as EN3RJB_QUESTIONS } from './bank-english3rjb'
import { UNITS as EN4RJB_UNITS, QUESTIONS as EN4RJB_QUESTIONS } from './bank-english4rjb'
import { UNITS as EN5RJB_UNITS, QUESTIONS as EN5RJB_QUESTIONS } from './bank-english5rjb'
import { UNITS as EN6RJB_UNITS, QUESTIONS as EN6RJB_QUESTIONS } from './bank-english6rjb'
import { UNITS as EN1B_UNITS, QUESTIONS as EN1B_QUESTIONS } from './bank-english1b'
import { UNITS as EN2B_UNITS, QUESTIONS as EN2B_QUESTIONS } from './bank-english2b'
import { UNITS as EN3B_UNITS, QUESTIONS as EN3B_QUESTIONS } from './bank-english3b'
import { UNITS as EN4B_UNITS, QUESTIONS as EN4B_QUESTIONS } from './bank-english4b'
import { UNITS as EN5B_UNITS, QUESTIONS as EN5B_QUESTIONS } from './bank-english5b'
import { UNITS as EN6B_UNITS, QUESTIONS as EN6B_QUESTIONS } from './bank-english6b'
import { UNITS as EN1WY_UNITS, QUESTIONS as EN1WY_QUESTIONS } from './bank-english1wy'
import { UNITS as EN2WY_UNITS, QUESTIONS as EN2WY_QUESTIONS } from './bank-english2wy'
import { UNITS as EN3WY_UNITS, QUESTIONS as EN3WY_QUESTIONS } from './bank-english3wy'
import { UNITS as EN4WY_UNITS, QUESTIONS as EN4WY_QUESTIONS } from './bank-english4wy'
import { UNITS as EN5WY_UNITS, QUESTIONS as EN5WY_QUESTIONS } from './bank-english5wy'
import { UNITS as EN6WY_UNITS, QUESTIONS as EN6WY_QUESTIONS } from './bank-english6wy'
import { UNITS as EN1WYB_UNITS, QUESTIONS as EN1WYB_QUESTIONS } from './bank-english1wyb'
import { UNITS as EN2WYB_UNITS, QUESTIONS as EN2WYB_QUESTIONS } from './bank-english2wyb'
import { UNITS as EN3WYB_UNITS, QUESTIONS as EN3WYB_QUESTIONS } from './bank-english3wyb'
import { UNITS as EN4WYB_UNITS, QUESTIONS as EN4WYB_QUESTIONS } from './bank-english4wyb'
import { UNITS as EN5WYB_UNITS, QUESTIONS as EN5WYB_QUESTIONS } from './bank-english5wyb'
import { UNITS as EN6WYB_UNITS, QUESTIONS as EN6WYB_QUESTIONS } from './bank-english6wyb'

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

export type SubjectId = 'chinese1' | 'chinese2' | 'chinese3' | 'chinese4' | 'chinese' | 'chinese6' | 'chinese54' | 'chinese1b' | 'chinese2b' | 'chinese3b' | 'chinese4b' | 'chinese5b' | 'chinese6b' | 'chinese54b' | 'math1' | 'math2' | 'math3' | 'math4' | 'math' | 'math6' | 'math54' | 'english1' | 'english2' | 'english3' | 'english4' | 'english' | 'english6' | 'math1rj' | 'math2rj' | 'math3rj' | 'math4rj' | 'math5rj' | 'math1rjb' | 'math2rjb' | 'math3rjb' | 'math4rjb' | 'math5rjb' | 'math6rjb' | 'math1b' | 'math2b' | 'math3b' | 'math4b' | 'math5b' | 'math54b' | 'english1rj' | 'english2rj' | 'english3rj' | 'english4rj' | 'english5rj' | 'english6rj' | 'english1rjb' | 'english2rjb' | 'english3rjb' | 'english4rjb' | 'english5rjb' | 'english6rjb' | 'english1b' | 'english2b' | 'english3b' | 'english4b' | 'english5b' | 'english6b' | 'math1bs' | 'math2bs' | 'math3bs' | 'math4bs' | 'math5bs' | 'math6bs' | 'math1bsb' | 'math2bsb' | 'math3bsb' | 'math4bsb' | 'math5bsb' | 'math6bsb' | 'math1sj' | 'math2sj' | 'math3sj' | 'math4sj' | 'math5sj' | 'math6sj' | 'math1sjb' | 'math2sjb' | 'math3sjb' | 'math4sjb' | 'math5sjb' | 'math6sjb' | 'english1wy' | 'english2wy' | 'english3wy' | 'english4wy' | 'english5wy' | 'english6wy' | 'english1wyb' | 'english2wyb' | 'english3wyb' | 'english4wyb' | 'english5wyb' | 'english6wyb'

// 出版社/版本 key：rj 人民教育出版社（统编语文 + 人教数学 + PEP 英语）、rj54 人民教育出版社统编教材（五·四学制）、she 上海教育出版社（沪教数学/英语）、bs 北京师范大学出版社（北师大数学）、sj 江苏凤凰教育出版社（苏教数学）、wy 外语教学与研究出版社（外研英语）
export type PublisherKey = 'rj' | 'rj54' | 'she' | 'bs' | 'sj' | 'wy'

export interface Subject {
  id: SubjectId
  name: string
  grade: string // 展示用，如「四年级上册」
  gradeNum: number // 2 / 3 / 4 / 5
  term: 'a' | 'b' // a 上册 / b 下册
  publisher: string // 完整出版信息
  publisherKey: PublisherKey
  badge?: string // 版本徽章（同一年级同一科目有多个版本时显示，如六三制/五四学制）
  emoji: string
  theme: 'orange' | 'emerald' | 'sky' | 'rose' | 'violet' | 'teal' | 'amber' | 'lime' | 'cyan' | 'pink' | 'indigo' | 'fuchsia' | 'blue' | 'green' | 'red'
  qidPrefix: string
  tagline: string
  units: Unit[]
  questions: Record<string, Question[]>
}

export const SUBJECTS: Subject[] = [
  {
    id: 'chinese1',
    name: '语文',
    grade: '一年级上册',
    gradeNum: 1,
    term: 'a',
    publisher: '统编教材（2024 秋版）· 人民教育出版社 · 一年级上册',
    publisherKey: 'rj',
    emoji: '🌸',
    theme: 'pink',
    qidPrefix: 'a',
    tagline: '天地人 → 拼音乐园 → 雪地里的小画家',
    units: CN1_UNITS,
    questions: CN1_QUESTIONS,
  },
  {
    id: 'math1',
    name: '数学',
    grade: '一年级上册',
    gradeNum: 1,
    term: 'a',
    publisher: '沪教版（2024 新版）· 上海教育出版社 · 一年级上册',
    publisherKey: 'she',
    badge: '沪教版',
    emoji: '🧸',
    theme: 'indigo',
    qidPrefix: 'b',
    tagline: '认识图形 → 10 以内加减 → 凑十法',
    units: MATH1_UNITS,
    questions: MATH1_QUESTIONS,
  },
  {
    id: 'english1',
    name: '英语',
    grade: '一年级上册',
    gradeNum: 1,
    term: 'a',
    publisher: '沪教版 2024 新教材 · 上海教育出版社 · 一年级上册',
    publisherKey: 'she',
    badge: '沪教版',
    emoji: '🐤',
    theme: 'fuchsia',
    qidPrefix: 'i',
    tagline: '打招呼 → 小书包 → 我爱我家 → 趣味数字（含 IPA 语音角）',
    units: EN1_UNITS,
    questions: EN1_QUESTIONS,
  },
  {
    id: 'chinese2',
    name: '语文',
    grade: '二年级上册',
    gradeNum: 2,
    term: 'a',
    publisher: '统编教材 · 人民教育出版社 · 二年级上册',
    publisherKey: 'rj',
    emoji: '🐸',
    theme: 'rose',
    qidPrefix: 'd',
    tagline: '小蝌蚪找妈妈 → 黄山奇石 → 狐假虎威',
    units: CN2_UNITS,
    questions: CN2_QUESTIONS,
  },
  {
    id: 'math2',
    name: '数学',
    grade: '二年级上册',
    gradeNum: 2,
    term: 'a',
    publisher: '沪教版 · 上海教育出版社 · 二年级上册',
    publisherKey: 'she',
    badge: '沪教版',
    emoji: '🪀',
    theme: 'violet',
    qidPrefix: 'r',
    tagline: '乘法口诀 → 求商 → 角与直角',
    units: MATH2_UNITS,
    questions: MATH2_QUESTIONS,
  },
  {
    id: 'english2',
    name: '英语',
    grade: '二年级上册',
    gradeNum: 2,
    term: 'a',
    publisher: '沪教版 2024 新教材 · 上海教育出版社 · 二年级上册',
    publisherKey: 'she',
    badge: '沪教版',
    emoji: '🐣',
    theme: 'sky',
    qidPrefix: 'h',
    tagline: '我的早晨 → 天空大海 → 四季水果 → 五感认识世界',
    units: EN2_UNITS,
    questions: EN2_QUESTIONS,
  },
  {
    id: 'chinese3',
    name: '语文',
    grade: '三年级上册',
    gradeNum: 3,
    term: 'a',
    publisher: '2026 新版统编教材 · 人民教育出版社 · 三年级上册',
    publisherKey: 'rj',
    emoji: '🌱',
    theme: 'amber',
    qidPrefix: 't',
    tagline: '学校生活 → 金秋时节 → 祖国河山 → 美好品质',
    units: CN3_UNITS,
    questions: CN3_QUESTIONS,
  },
  {
    id: 'math3',
    name: '数学',
    grade: '三年级上册',
    gradeNum: 3,
    term: 'a',
    publisher: '2026 新版沪教版 · 上海教育出版社 · 三年级上册',
    publisherKey: 'she',
    badge: '沪教版',
    emoji: '🪁',
    theme: 'lime',
    qidPrefix: 'p',
    tagline: '一位数乘除 → 年月日 → 周长 → 七巧板',
    units: MATH3_UNITS,
    questions: MATH3_QUESTIONS,
  },
  {
    id: 'english3',
    name: '英语',
    grade: '三年级上册',
    gradeNum: 3,
    term: 'a',
    publisher: '2026 新版沪教版（五四学制）· 上海教育出版社 · 三年级上册',
    publisherKey: 'she',
    badge: '沪教版',
    emoji: '🌈',
    theme: 'cyan',
    qidPrefix: 'f',
    tagline: '字母 ABC → 小花园 → 中国节日 → 世界美食',
    units: EN3_UNITS,
    questions: EN3_QUESTIONS,
  },
  {
    id: 'chinese4',
    name: '语文',
    grade: '四年级上册',
    gradeNum: 4,
    term: 'a',
    publisher: '2026 新版统编教材 · 人民教育出版社 · 四年级上册',
    publisherKey: 'rj',
    emoji: '🐉',
    theme: 'rose',
    qidPrefix: 'c',
    tagline: '自然之美 → 文化遗产 → 家国情怀',
    units: CN4_UNITS,
    questions: CN4_QUESTIONS,
  },
  {
    id: 'math4',
    name: '数学',
    grade: '四年级上册',
    gradeNum: 4,
    term: 'a',
    publisher: '2026 新版沪教版 · 上海教育出版社 · 四年级上册',
    publisherKey: 'she',
    badge: '沪教版',
    emoji: '🚀',
    theme: 'violet',
    qidPrefix: 'n',
    tagline: '运算律 → 大数 → 分数 → 线与角 → 抽屉原理',
    units: MATH4_UNITS,
    questions: MATH4_QUESTIONS,
  },
  {
    id: 'english4',
    name: '英语',
    grade: '四年级上册',
    gradeNum: 4,
    term: 'a',
    publisher: '2026 新版沪教版（五四学制）· 上海教育出版社 · 四年级上册',
    publisherKey: 'she',
    badge: '沪教版',
    emoji: '⛵',
    theme: 'teal',
    qidPrefix: 'g',
    tagline: '我的学校 → 动物家园 → 健康早餐 → 天气预报',
    units: EN4_UNITS,
    questions: EN4_QUESTIONS,
  },
  {
    id: 'chinese',
    name: '语文',
    grade: '五年级上册',
    gradeNum: 5,
    term: 'a',
    publisher: '2026 新版统编教材 · 人民教育出版社 · 五年级上册',
    publisherKey: 'rj',
    emoji: '🏮',
    theme: 'orange',
    qidPrefix: 'q',
    tagline: '万物有灵 → 读书明理，八大单元主题闯关',
    units: CN_UNITS,
    questions: CN_QUESTIONS,
  },
  {
    id: 'math',
    name: '数学',
    grade: '五年级上册',
    gradeNum: 5,
    term: 'a',
    publisher: '沪教版 · 上海教育出版社 · 五年级上册',
    publisherKey: 'she',
    badge: '沪教版',
    emoji: '🧮',
    theme: 'emerald',
    qidPrefix: 'm',
    tagline: '小数乘除 → 平均数 → 图形面积 → 方程',
    units: MATH_UNITS,
    questions: MATH_QUESTIONS,
  },
  {
    id: 'english',
    name: '英语',
    grade: '五年级上册',
    gradeNum: 5,
    term: 'a',
    publisher: '2026 新版沪教版（五四学制）· 上海教育出版社 · 五年级上册',
    publisherKey: 'she',
    badge: '沪教版',
    emoji: '🔤',
    theme: 'sky',
    qidPrefix: 'e',
    tagline: 'Starter 热身 → 社团 → 传统游戏 → 植物动物 → 科学家与发明',
    units: EN_UNITS,
    questions: EN_QUESTIONS,
  },
  {
    id: 'chinese6',
    name: '语文',
    grade: '六年级上册',
    gradeNum: 6,
    term: 'a',
    publisher: '2026 新版统编教材（六三制）· 人民教育出版社 · 六年级上册',
    publisherKey: 'rj',
    badge: '六三制',
    emoji: '🦌',
    theme: 'blue',
    qidPrefix: 'x',
    tagline: '草原丁香 → 长征壮歌 → 走近鲁迅',
    units: CN6_UNITS,
    questions: CN6_QUESTIONS,
  },
  {
    id: 'chinese54',
    name: '语文',
    grade: '六年级上册',
    gradeNum: 6,
    term: 'a',
    publisher: '统编教材（五·四学制 2024 秋版）· 人民教育出版社 · 六年级上册',
    publisherKey: 'rj54',
    badge: '五四学制',
    emoji: '🌿',
    theme: 'green',
    qidPrefix: 'y',
    tagline: '草原丁香 → 红色足迹 → 科学之光',
    units: CN54_UNITS,
    questions: CN54_QUESTIONS,
  },
  {
    id: 'chinese1b',
    name: '语文',
    grade: '一年级下册',
    gradeNum: 1,
    term: 'b',
    publisher: '统编教材（2025 春版）· 人民教育出版社 · 一年级下册',
    publisherKey: 'rj',
    emoji: '🌷',
    theme: 'pink',
    qidPrefix: 'zg',
    tagline: '春夏秋冬 → 荷叶圆圆 → 小壁虎借尾巴',
    units: CN1B_UNITS,
    questions: CN1B_QUESTIONS,
  },
  {
    id: 'chinese2b',
    name: '语文',
    grade: '二年级下册',
    gradeNum: 2,
    term: 'b',
    publisher: '统编教材 · 人民教育出版社 · 二年级下册',
    publisherKey: 'rj',
    emoji: '🪁',
    theme: 'sky',
    qidPrefix: 'zh',
    tagline: '村居咏柳 → 神州谣 → 羿射九日',
    units: CN2B_UNITS,
    questions: CN2B_QUESTIONS,
  },
  {
    id: 'chinese3b',
    name: '语文',
    grade: '三年级下册',
    gradeNum: 3,
    term: 'b',
    publisher: '统编教材 · 人民教育出版社 · 三年级下册',
    publisherKey: 'rj',
    emoji: '🦋',
    theme: 'amber',
    qidPrefix: 'zi',
    tagline: '燕子荷花 → 守株待兔 → 海底世界',
    units: CN3B_UNITS,
    questions: CN3B_QUESTIONS,
  },
  {
    id: 'chinese4b',
    name: '语文',
    grade: '四年级下册',
    gradeNum: 4,
    term: 'b',
    publisher: '统编教材 · 人民教育出版社 · 四年级下册',
    publisherKey: 'rj',
    emoji: '🐝',
    theme: 'teal',
    qidPrefix: 'zj',
    tagline: '田园生活 → 科普探秘 → 中外童话',
    units: CN4B_UNITS,
    questions: CN4B_QUESTIONS,
  },
  {
    id: 'chinese5b',
    name: '语文',
    grade: '五年级下册',
    gradeNum: 5,
    term: 'b',
    publisher: '统编教材 · 人民教育出版社 · 五年级下册',
    publisherKey: 'rj',
    emoji: '🍃',
    theme: 'lime',
    qidPrefix: 'zk',
    tagline: '童年往事 → 古典名著 → 风趣幽默',
    units: CN5B_UNITS,
    questions: CN5B_QUESTIONS,
  },
  {
    id: 'chinese6b',
    name: '语文',
    grade: '六年级下册',
    gradeNum: 6,
    term: 'b',
    publisher: '统编教材（六三制）· 人民教育出版社 · 六年级下册',
    publisherKey: 'rj',
    badge: '六三制',
    emoji: '🕊️',
    theme: 'blue',
    qidPrefix: 'zl',
    tagline: '民风民俗 → 理想信念 → 难忘小学生活',
    units: CN6B_UNITS,
    questions: CN6B_QUESTIONS,
  },
  {
    id: 'chinese54b',
    name: '语文',
    grade: '六年级下册',
    gradeNum: 6,
    term: 'b',
    publisher: '统编教材（五·四学制）· 人民教育出版社 · 六年级下册',
    publisherKey: 'rj54',
    badge: '五四学制',
    emoji: '🎋',
    theme: 'green',
    qidPrefix: 'zm',
    tagline: '民风民俗 → 科学精神 → 古诗词诵读',
    units: CN54B_UNITS,
    questions: CN54B_QUESTIONS,
  },
  {
    id: 'math1rj',
    name: '数学',
    grade: '一年级上册',
    gradeNum: 1,
    term: 'a',
    publisher: '2024 新版人教版 · 人民教育出版社 · 一年级上册',
    publisherKey: 'rj',
    badge: '人教版',
    emoji: '🐻',
    theme: 'orange',
    qidPrefix: 'w',
    tagline: '数学游戏 → 凑十法 → 进位加法',
    units: MATH1RJ_UNITS,
    questions: MATH1RJ_QUESTIONS,
  },
  {
    id: 'math1bs',
    name: '数学',
    grade: '一年级上册',
    gradeNum: 1,
    term: 'a',
    publisher: '北师大版（2024 秋新教材）· 北京师范大学出版社 · 一年级上册',
    publisherKey: 'bs',
    badge: '北师大版',
    emoji: '🐿️',
    theme: 'teal',
    qidPrefix: 'ka',
    tagline: '生活中的数 → 5以内加减 → 立体图形',
    units: MATH1BS_UNITS,
    questions: MATH1BS_QUESTIONS,
  },
  {
    id: 'math1sj',
    name: '数学',
    grade: '一年级上册',
    gradeNum: 1,
    term: 'a',
    publisher: '苏教版 · 江苏凤凰教育出版社 · 一年级上册',
    publisherKey: 'sj',
    badge: '苏教版',
    emoji: '🦊',
    theme: 'lime',
    qidPrefix: 'sa',
    tagline: '数一数 → 10以内加减 → 20以内进位加法',
    units: MATH1SJ_UNITS,
    questions: MATH1SJ_QUESTIONS,
  },
  {
    id: 'math2rj',
    name: '数学',
    grade: '二年级上册',
    gradeNum: 2,
    term: 'a',
    publisher: '2025 新版人教版 · 人民教育出版社 · 二年级上册',
    publisherKey: 'rj',
    badge: '人教版',
    emoji: '🐿️',
    theme: 'emerald',
    qidPrefix: 'j',
    tagline: '分类整理 → 表内乘除 → 厘米和米',
    units: MATH2RJ_UNITS,
    questions: MATH2RJ_QUESTIONS,
  },
  {
    id: 'math2bs',
    name: '数学',
    grade: '二年级上册',
    gradeNum: 2,
    term: 'a',
    publisher: '北师大版（2025 秋新教材）· 北京师范大学出版社 · 二年级上册',
    publisherKey: 'bs',
    badge: '北师大版',
    emoji: '🪁',
    theme: 'amber',
    qidPrefix: 'kb',
    tagline: '100以内加减 → 乘法口诀 → 平均分除法',
    units: MATH2BS_UNITS,
    questions: MATH2BS_QUESTIONS,
  },
  {
    id: 'math2sj',
    name: '数学',
    grade: '二年级上册',
    gradeNum: 2,
    term: 'a',
    publisher: '苏教版 · 江苏凤凰教育出版社 · 二年级上册',
    publisherKey: 'sj',
    badge: '苏教版',
    emoji: '🐼',
    theme: 'lime',
    qidPrefix: 'sb',
    tagline: '表内乘法口诀 → 表内除法 → 厘米和米',
    units: MATH2SJ_UNITS,
    questions: MATH2SJ_QUESTIONS,
  },
  {
    id: 'math3rj',
    name: '数学',
    grade: '三年级上册',
    gradeNum: 3,
    term: 'a',
    publisher: '2025 新版人教版 · 人民教育出版社 · 三年级上册',
    publisherKey: 'rj',
    badge: '人教版',
    emoji: '🦊',
    theme: 'red',
    qidPrefix: 'l',
    tagline: '混合运算 → 曹冲称象 → 分数初识',
    units: MATH3RJ_UNITS,
    questions: MATH3RJ_QUESTIONS,
  },
  {
    id: 'math3bs',
    name: '数学',
    grade: '三年级上册',
    gradeNum: 3,
    term: 'a',
    publisher: '北师大版（2025 秋新教材）· 北京师范大学出版社 · 三年级上册',
    publisherKey: 'bs',
    badge: '北师大版',
    emoji: '🚂',
    theme: 'cyan',
    qidPrefix: 'kc',
    tagline: '混合运算 → 大数加减 → 认识小数',
    units: MATH3BS_UNITS,
    questions: MATH3BS_QUESTIONS,
  },
  {
    id: 'math3sj',
    name: '数学',
    grade: '三年级上册',
    gradeNum: 3,
    term: 'a',
    publisher: '苏教版 · 江苏凤凰教育出版社 · 三年级上册',
    publisherKey: 'sj',
    badge: '苏教版',
    emoji: '🐯',
    theme: 'lime',
    qidPrefix: 'sc',
    tagline: '两三位数乘除一位数 → 周长 → 分数初步',
    units: MATH3SJ_UNITS,
    questions: MATH3SJ_QUESTIONS,
  },
  {
    id: 'math4rj',
    name: '数学',
    grade: '四年级上册',
    gradeNum: 4,
    term: 'a',
    publisher: '2026 新版人教版 · 人民教育出版社 · 四年级上册',
    publisherKey: 'rj',
    badge: '人教版',
    emoji: '🐼',
    theme: 'amber',
    qidPrefix: 'o',
    tagline: '万以上大数 → 乘法模型 → 条形统计',
    units: MATH4RJ_UNITS,
    questions: MATH4RJ_QUESTIONS,
  },
  {
    id: 'math4bs',
    name: '数学',
    grade: '四年级上册',
    gradeNum: 4,
    term: 'a',
    publisher: '北师大版（现行版）· 北京师范大学出版社 · 四年级上册',
    publisherKey: 'bs',
    badge: '北师大版',
    emoji: '🧭',
    theme: 'blue',
    qidPrefix: 'kd',
    tagline: '亿以内大数 → 运算律 → 生活中的负数',
    units: MATH4BS_UNITS,
    questions: MATH4BS_QUESTIONS,
  },
  {
    id: 'math4sj',
    name: '数学',
    grade: '四年级上册',
    gradeNum: 4,
    term: 'a',
    publisher: '苏教版 · 江苏凤凰教育出版社 · 四年级上册',
    publisherKey: 'sj',
    badge: '苏教版',
    emoji: '🐬',
    theme: 'lime',
    qidPrefix: 'sd',
    tagline: '除以两位数 → 混合运算 → 垂线与平行线',
    units: MATH4SJ_UNITS,
    questions: MATH4SJ_QUESTIONS,
  },
  {
    id: 'math5rj',
    name: '数学',
    grade: '五年级上册',
    gradeNum: 5,
    term: 'a',
    publisher: '2026 新版人教版 · 人民教育出版社 · 五年级上册',
    publisherKey: 'rj',
    badge: '人教版',
    emoji: '🦉',
    theme: 'blue',
    qidPrefix: 's',
    tagline: '小数乘除 → 字母表示数 → 多边形面积',
    units: MATH5RJ_UNITS,
    questions: MATH5RJ_QUESTIONS,
  },
  {
    id: 'math5bs',
    name: '数学',
    grade: '五年级上册',
    gradeNum: 5,
    term: 'a',
    publisher: '北师大版（现行版）· 北京师范大学出版社 · 五年级上册',
    publisherKey: 'bs',
    badge: '北师大版',
    emoji: '🔭',
    theme: 'pink',
    qidPrefix: 'ke',
    tagline: '小数除法 → 倍数与因数 → 分数的意义',
    units: MATH5BS_UNITS,
    questions: MATH5BS_QUESTIONS,
  },
  {
    id: 'math5sj',
    name: '数学',
    grade: '五年级上册',
    gradeNum: 5,
    term: 'a',
    publisher: '苏教版 · 江苏凤凰教育出版社 · 五年级上册',
    publisherKey: 'sj',
    badge: '苏教版',
    emoji: '🦉',
    theme: 'lime',
    qidPrefix: 'se',
    tagline: '多边形面积 → 小数四则运算 → 用字母表示数',
    units: MATH5SJ_UNITS,
    questions: MATH5SJ_QUESTIONS,
  },
  {
    id: 'math6',
    name: '数学',
    grade: '六年级上册',
    gradeNum: 6,
    term: 'a',
    publisher: '2026 新版人教版（六三制）· 人民教育出版社 · 六年级上册',
    publisherKey: 'rj',
    badge: '六三制',
    emoji: '📏',
    theme: 'red',
    qidPrefix: 'u',
    tagline: '数对定位 → 分数乘除 → 圆与百分数',
    units: MATH6_UNITS,
    questions: MATH6_QUESTIONS,
  },
  {
    id: 'math6bs',
    name: '数学',
    grade: '六年级上册',
    gradeNum: 6,
    term: 'a',
    publisher: '北师大版（现行版）· 北京师范大学出版社 · 六年级上册',
    publisherKey: 'bs',
    badge: '北师大版',
    emoji: '🎓',
    theme: 'green',
    qidPrefix: 'kf',
    tagline: '圆 → 百分数 → 比的认识',
    units: MATH6BS_UNITS,
    questions: MATH6BS_QUESTIONS,
  },
  {
    id: 'math6sj',
    name: '数学',
    grade: '六年级上册',
    gradeNum: 6,
    term: 'a',
    publisher: '苏教版 · 江苏凤凰教育出版社 · 六年级上册',
    publisherKey: 'sj',
    badge: '苏教版',
    emoji: '⛵',
    theme: 'lime',
    qidPrefix: 'sf',
    tagline: '长方体正方体 → 分数乘除与比 → 百分数',
    units: MATH6SJ_UNITS,
    questions: MATH6SJ_QUESTIONS,
  },
  {
    id: 'math54',
    name: '数学',
    grade: '六年级上册',
    gradeNum: 6,
    term: 'a',
    publisher: '沪教版（五·四学制）· 上海教育出版社 · 六年级上册（预备年级）',
    publisherKey: 'she',
    badge: '五四学制',
    emoji: '🎲',
    theme: 'indigo',
    qidPrefix: 'v',
    tagline: '数的整除 → 分数 → 比和比例 → 圆和扇形',
    units: MATH54_UNITS,
    questions: MATH54_QUESTIONS,
  },
  {
    id: 'math1rjb',
    name: '数学',
    grade: '一年级下册',
    gradeNum: 1,
    term: 'b',
    publisher: '新人教版（2026 春版）· 人民教育出版社 · 一年级下册',
    publisherKey: 'rj',
    badge: '人教版',
    emoji: '🐰',
    theme: 'orange',
    qidPrefix: 'zn',
    tagline: '平面图形 → 退位减法 → 购物街',
    units: MATH1RJB_UNITS,
    questions: MATH1RJB_QUESTIONS,
  },
  {
    id: 'math2rjb',
    name: '数学',
    grade: '二年级下册',
    gradeNum: 2,
    term: 'b',
    publisher: '人教版 · 人民教育出版社 · 二年级下册',
    publisherKey: 'rj',
    badge: '人教版',
    emoji: '🐝',
    theme: 'emerald',
    qidPrefix: 'zo',
    tagline: '表内除法 → 万以内数 → 推理',
    units: MATH2RJB_UNITS,
    questions: MATH2RJB_QUESTIONS,
  },
  {
    id: 'math3rjb',
    name: '数学',
    grade: '三年级下册',
    gradeNum: 3,
    term: 'b',
    publisher: '人教版 · 人民教育出版社 · 三年级下册',
    publisherKey: 'rj',
    badge: '人教版',
    emoji: '🐬',
    theme: 'red',
    qidPrefix: 'zp',
    tagline: '位置方向 → 面积 → 年月日',
    units: MATH3RJB_UNITS,
    questions: MATH3RJB_QUESTIONS,
  },
  {
    id: 'math4rjb',
    name: '数学',
    grade: '四年级下册',
    gradeNum: 4,
    term: 'b',
    publisher: '人教版 · 人民教育出版社 · 四年级下册',
    publisherKey: 'rj',
    badge: '人教版',
    emoji: '🦋',
    theme: 'amber',
    qidPrefix: 'zq',
    tagline: '运算定律 → 小数 → 三角形',
    units: MATH4RJB_UNITS,
    questions: MATH4RJB_QUESTIONS,
  },
  {
    id: 'math5rjb',
    name: '数学',
    grade: '五年级下册',
    gradeNum: 5,
    term: 'b',
    publisher: '人教版 · 人民教育出版社 · 五年级下册',
    publisherKey: 'rj',
    badge: '人教版',
    emoji: '🐧',
    theme: 'blue',
    qidPrefix: 'zr',
    tagline: '因数倍数 → 分数 → 长方体',
    units: MATH5RJB_UNITS,
    questions: MATH5RJB_QUESTIONS,
  },
  {
    id: 'math6rjb',
    name: '数学',
    grade: '六年级下册',
    gradeNum: 6,
    term: 'b',
    publisher: '人教版（六三制）· 人民教育出版社 · 六年级下册',
    publisherKey: 'rj',
    badge: '六三制',
    emoji: '📐',
    theme: 'red',
    qidPrefix: 'zs',
    tagline: '负数 → 圆柱圆锥 → 比例 → 毕业总复习',
    units: MATH6RJB_UNITS,
    questions: MATH6RJB_QUESTIONS,
  },
  {
    id: 'math1bsb',
    name: '数学',
    grade: '一年级下册',
    gradeNum: 1,
    term: 'b',
    publisher: '北师大版（2025 春新教材）· 北京师范大学出版社 · 一年级下册',
    publisherKey: 'bs',
    badge: '北师大版',
    emoji: '🌱',
    theme: 'teal',
    qidPrefix: 'kg',
    tagline: '20以内加减 → 100以内的数 → 平面图形',
    units: MATH1BSB_UNITS,
    questions: MATH1BSB_QUESTIONS,
  },
  {
    id: 'math2bsb',
    name: '数学',
    grade: '二年级下册',
    gradeNum: 2,
    term: 'b',
    publisher: '北师大版（2026 春新教材）· 北京师范大学出版社 · 二年级下册',
    publisherKey: 'bs',
    badge: '北师大版',
    emoji: '⛵',
    theme: 'amber',
    qidPrefix: 'kh',
    tagline: '100以内加减(三) → 除法应用 → 生活中的大数',
    units: MATH2BSB_UNITS,
    questions: MATH2BSB_QUESTIONS,
  },
  {
    id: 'math3bsb',
    name: '数学',
    grade: '三年级下册',
    gradeNum: 3,
    term: 'b',
    publisher: '北师大版（2026 春新教材）· 北京师范大学出版社 · 三年级下册',
    publisherKey: 'bs',
    badge: '北师大版',
    emoji: '🚁',
    theme: 'cyan',
    qidPrefix: 'ki',
    tagline: '整数乘除法 → 周长 → 关系与规律',
    units: MATH3BSB_UNITS,
    questions: MATH3BSB_QUESTIONS,
  },
  {
    id: 'math4bsb',
    name: '数学',
    grade: '四年级下册',
    gradeNum: 4,
    term: 'b',
    publisher: '北师大版（现行版）· 北京师范大学出版社 · 四年级下册',
    publisherKey: 'bs',
    badge: '北师大版',
    emoji: '🗺️',
    theme: 'blue',
    qidPrefix: 'kj',
    tagline: '小数意义与加减 → 三角形四边形 → 认识方程',
    units: MATH4BSB_UNITS,
    questions: MATH4BSB_QUESTIONS,
  },
  {
    id: 'math5bsb',
    name: '数学',
    grade: '五年级下册',
    gradeNum: 5,
    term: 'b',
    publisher: '北师大版（现行版）· 北京师范大学出版社 · 五年级下册',
    publisherKey: 'bs',
    badge: '北师大版',
    emoji: '🧪',
    theme: 'pink',
    qidPrefix: 'kk',
    tagline: '分数加减乘除 → 长方体 → 方程解决问题',
    units: MATH5BSB_UNITS,
    questions: MATH5BSB_QUESTIONS,
  },
  {
    id: 'math6bsb',
    name: '数学',
    grade: '六年级下册',
    gradeNum: 6,
    term: 'b',
    publisher: '北师大版（现行版）· 北京师范大学出版社 · 六年级下册',
    publisherKey: 'bs',
    badge: '北师大版',
    emoji: '🚀',
    theme: 'green',
    qidPrefix: 'kl',
    tagline: '圆柱圆锥 → 比例 → 正反比例 → 毕业总复习',
    units: MATH6BSB_UNITS,
    questions: MATH6BSB_QUESTIONS,
  },
  {
    id: 'math1sjb',
    name: '数学',
    grade: '一年级下册',
    gradeNum: 1,
    term: 'b',
    publisher: '苏教版 · 江苏凤凰教育出版社 · 一年级下册',
    publisherKey: 'sj',
    badge: '苏教版',
    emoji: '🐰',
    theme: 'lime',
    qidPrefix: 'sg',
    tagline: '20以内退位减 → 认识100 → 元角分',
    units: MATH1SJB_UNITS,
    questions: MATH1SJB_QUESTIONS,
  },
  {
    id: 'math2sjb',
    name: '数学',
    grade: '二年级下册',
    gradeNum: 2,
    term: 'b',
    publisher: '苏教版 · 江苏凤凰教育出版社 · 二年级下册',
    publisherKey: 'sj',
    badge: '苏教版',
    emoji: '🐨',
    theme: 'lime',
    qidPrefix: 'sh',
    tagline: '有余数除法 → 万以内数 → 角的初步认识',
    units: MATH2SJB_UNITS,
    questions: MATH2SJB_QUESTIONS,
  },
  {
    id: 'math3sjb',
    name: '数学',
    grade: '三年级下册',
    gradeNum: 3,
    term: 'b',
    publisher: '苏教版 · 江苏凤凰教育出版社 · 三年级下册',
    publisherKey: 'sj',
    badge: '苏教版',
    emoji: '🐳',
    theme: 'lime',
    qidPrefix: 'si',
    tagline: '两位数乘两位数 → 年月日 → 面积',
    units: MATH3SJB_UNITS,
    questions: MATH3SJB_QUESTIONS,
  },
  {
    id: 'math4sjb',
    name: '数学',
    grade: '四年级下册',
    gradeNum: 4,
    term: 'b',
    publisher: '苏教版 · 江苏凤凰教育出版社 · 四年级下册',
    publisherKey: 'sj',
    badge: '苏教版',
    emoji: '🦄',
    theme: 'lime',
    qidPrefix: 'sj',
    tagline: '认识多位数 → 运算律 → 三角形平行四边形梯形',
    units: MATH4SJB_UNITS,
    questions: MATH4SJB_QUESTIONS,
  },
  {
    id: 'math5sjb',
    name: '数学',
    grade: '五年级下册',
    gradeNum: 5,
    term: 'b',
    publisher: '苏教版 · 江苏凤凰教育出版社 · 五年级下册',
    publisherKey: 'sj',
    badge: '苏教版',
    emoji: '🐝',
    theme: 'lime',
    qidPrefix: 'sk',
    tagline: '简易方程 → 分数意义性质 → 圆',
    units: MATH5SJB_UNITS,
    questions: MATH5SJB_QUESTIONS,
  },
  {
    id: 'math6sjb',
    name: '数学',
    grade: '六年级下册',
    gradeNum: 6,
    term: 'b',
    publisher: '苏教版 · 江苏凤凰教育出版社 · 六年级下册',
    publisherKey: 'sj',
    badge: '苏教版',
    emoji: '🌈',
    theme: 'lime',
    qidPrefix: 'sl',
    tagline: '圆柱圆锥 → 比例 → 正反比例 → 毕业总复习',
    units: MATH6SJB_UNITS,
    questions: MATH6SJB_QUESTIONS,
  },
  {
    id: 'math1b',
    name: '数学',
    grade: '一年级下册',
    gradeNum: 1,
    term: 'b',
    publisher: '沪教版（2025 春新版·五四学制）· 上海教育出版社 · 一年级下册',
    publisherKey: 'she',
    badge: '沪教版',
    emoji: '🎈',
    theme: 'indigo',
    qidPrefix: 'zu',
    tagline: '退位减法 → 认识100 → 身体上的尺子',
    units: MATH1B_UNITS,
    questions: MATH1B_QUESTIONS,
  },
  {
    id: 'math2b',
    name: '数学',
    grade: '二年级下册',
    gradeNum: 2,
    term: 'b',
    publisher: '沪教版（五四学制）· 上海教育出版社 · 二年级下册',
    publisherKey: 'she',
    badge: '沪教版',
    emoji: '🧩',
    theme: 'violet',
    qidPrefix: 'zv',
    tagline: '千以内数 → 三位数加减 → 克与千克',
    units: MATH2B_UNITS,
    questions: MATH2B_QUESTIONS,
  },
  {
    id: 'math3b',
    name: '数学',
    grade: '三年级下册',
    gradeNum: 3,
    term: 'b',
    publisher: '沪教版（五四学制）· 上海教育出版社 · 三年级下册',
    publisherKey: 'she',
    badge: '沪教版',
    emoji: '🥧',
    theme: 'lime',
    qidPrefix: 'zw',
    tagline: '两位数乘除 → 分数初识 → 周长',
    units: MATH3B_UNITS,
    questions: MATH3B_QUESTIONS,
  },
  {
    id: 'math4b',
    name: '数学',
    grade: '四年级下册',
    gradeNum: 4,
    term: 'b',
    publisher: '沪教版（五四学制）· 上海教育出版社 · 四年级下册',
    publisherKey: 'she',
    badge: '沪教版',
    emoji: '📊',
    theme: 'violet',
    qidPrefix: 'zx',
    tagline: '小数加减 → 折线统计 → 垂直与平行',
    units: MATH4B_UNITS,
    questions: MATH4B_QUESTIONS,
  },
  {
    id: 'math5b',
    name: '数学',
    grade: '五年级下册',
    gradeNum: 5,
    term: 'b',
    publisher: '沪教版（五四学制）· 上海教育出版社 · 五年级下册',
    publisherKey: 'she',
    badge: '沪教版',
    emoji: '🧊',
    theme: 'emerald',
    qidPrefix: 'zy',
    tagline: '正负数 → 方程应用 → 体积与容积',
    units: MATH5B_UNITS,
    questions: MATH5B_QUESTIONS,
  },
  {
    id: 'math54b',
    name: '数学',
    grade: '六年级下册',
    gradeNum: 6,
    term: 'b',
    publisher: '沪教版（五·四学制）· 上海教育出版社 · 六年级下册（预备年级）',
    publisherKey: 'she',
    badge: '五四学制',
    emoji: '🧭',
    theme: 'indigo',
    qidPrefix: 'zz',
    tagline: '有理数 → 一次方程 → 线段与角',
    units: MATH54B_UNITS,
    questions: MATH54B_QUESTIONS,
  },
  {
    id: 'english6',
    name: '英语',
    grade: '六年级上册',
    gradeNum: 6,
    term: 'a',
    publisher: '沪教版 2024 新教材（五·四学制）· 上海教育出版社 · 六年级上册（预备年级）',
    publisherKey: 'she',
    badge: '五四学制',
    emoji: '🐬',
    theme: 'sky',
    qidPrefix: 'k',
    tagline: 'Starter 衔接 → 校园家庭 → 美食运动 → 动物旅行',
    units: EN6_UNITS,
    questions: EN6_QUESTIONS,
  },
  {
    id: 'english1rj',
    name: '英语',
    grade: '一年级上册',
    gradeNum: 1,
    term: 'a',
    publisher: 'PEP 新版（一年级起点·预备级 2024 版）· 人民教育出版社 · 一年级上册',
    publisherKey: 'rj',
    badge: '人教版',
    emoji: '🐥',
    theme: 'amber',
    qidPrefix: 'za',
    tagline: 'Hello! → 第一堂课 → 上学准备 → 身边的人',
    units: EN1RJ_UNITS,
    questions: EN1RJ_QUESTIONS,
  },
  {
    id: 'english2rj',
    name: '英语',
    grade: '二年级上册',
    gradeNum: 2,
    term: 'a',
    publisher: 'PEP 新版（一年级起点·预备级 2025 秋版）· 人民教育出版社 · 二年级上册',
    publisherKey: 'rj',
    badge: '人教版',
    emoji: '🦆',
    theme: 'rose',
    qidPrefix: 'zb',
    tagline: '数字字母 → 我的一幅画 → 帮忙做家务 → 快乐情绪',
    units: EN2RJ_UNITS,
    questions: EN2RJ_QUESTIONS,
  },
  {
    id: 'english3rj',
    name: '英语',
    grade: '三年级上册',
    gradeNum: 3,
    term: 'a',
    publisher: '2024 秋新版 PEP（三年级起点·六三制）· 人民教育出版社 · 三年级上册',
    publisherKey: 'rj',
    badge: '人教版',
    emoji: '🐞',
    theme: 'orange',
    qidPrefix: 'zc',
    tagline: '交朋友 → 不同的家庭 → 神奇动物 → 多彩世界',
    units: EN3RJ_UNITS,
    questions: EN3RJ_QUESTIONS,
  },
  {
    id: 'english4rj',
    name: '英语',
    grade: '四年级上册',
    gradeNum: 4,
    term: 'a',
    publisher: '2025 秋新版 PEP（三年级起点·六三制）· 人民教育出版社 · 四年级上册',
    publisherKey: 'rj',
    badge: '人教版',
    emoji: '🐳',
    theme: 'indigo',
    qidPrefix: 'zd',
    tagline: '在家帮忙 → 我的朋友 → 社区生活 → 天气四季',
    units: EN4RJ_UNITS,
    questions: EN4RJ_QUESTIONS,
  },
  {
    id: 'english5rj',
    name: '英语',
    grade: '五年级上册',
    gradeNum: 5,
    term: 'a',
    publisher: '2026 秋新版 PEP（三年级起点·六三制）· 人民教育出版社 · 五年级上册',
    publisherKey: 'rj',
    badge: '人教版',
    emoji: '🦜',
    theme: 'emerald',
    qidPrefix: 'ze',
    tagline: '不同的朋友 → 情绪感受 → 健康习惯 → 食物自然',
    units: EN5RJ_UNITS,
    questions: EN5RJ_QUESTIONS,
  },
  {
    id: 'english6rj',
    name: '英语',
    grade: '六年级上册',
    gradeNum: 6,
    term: 'a',
    publisher: '2026 秋新版 PEP（三年级起点·六三制）· 人民教育出版社 · 六年级上册',
    publisherKey: 'rj',
    badge: '六三制',
    emoji: '🕊️',
    theme: 'violet',
    qidPrefix: 'zf',
    tagline: '神奇地方 → 团圆佳节 → 探索太空 → 管好零花钱',
    units: EN6RJ_UNITS,
    questions: EN6RJ_QUESTIONS,
  },
  {
    id: 'english1rjb',
    name: '英语',
    grade: '一年级下册',
    gradeNum: 1,
    term: 'b',
    publisher: 'PEP 新版（一年级起点·预备级 2025 春版）· 人民教育出版社 · 一年级下册',
    publisherKey: 'rj',
    badge: '人教版',
    emoji: '🐣',
    theme: 'teal',
    qidPrefix: 'zta',
    tagline: '有礼貌 → 讲卫生 → 吃得好 → 我的宠物',
    units: EN1RJB_UNITS,
    questions: EN1RJB_QUESTIONS,
  },
  {
    id: 'english2rjb',
    name: '英语',
    grade: '二年级下册',
    gradeNum: 2,
    term: 'b',
    publisher: 'PEP 新版（一年级起点·预备级 2026 春版）· 人民教育出版社 · 二年级下册',
    publisherKey: 'rj',
    badge: '人教版',
    emoji: '🦢',
    theme: 'sky',
    qidPrefix: 'ztb',
    tagline: '穿上外套 → 安全玩耍 → 我能行 → 设计公园',
    units: EN2RJB_UNITS,
    questions: EN2RJB_QUESTIONS,
  },
  {
    id: 'english3rjb',
    name: '英语',
    grade: '三年级下册',
    gradeNum: 3,
    term: 'b',
    publisher: '2025 春新版 PEP（三年级起点·六三制）· 人民教育出版社 · 三年级下册',
    publisherKey: 'rj',
    badge: '人教版',
    emoji: '🦋',
    theme: 'pink',
    qidPrefix: 'ztc',
    tagline: '认识新朋友 → 表达自己 → 更好学习 → 健康食物',
    units: EN3RJB_UNITS,
    questions: EN3RJB_QUESTIONS,
  },
  {
    id: 'english4rjb',
    name: '英语',
    grade: '四年级下册',
    gradeNum: 4,
    term: 'b',
    publisher: '2026 春新版 PEP（三年级起点·六三制）· 人民教育出版社 · 四年级下册',
    publisherKey: 'rj',
    badge: '人教版',
    emoji: '🐬',
    theme: 'cyan',
    qidPrefix: 'ztd',
    tagline: '班级规则 → 家规 → 校园时间 → 开心购物',
    units: EN4RJB_UNITS,
    questions: EN4RJB_QUESTIONS,
  },
  {
    id: 'english5rjb',
    name: '英语',
    grade: '五年级下册',
    gradeNum: 5,
    term: 'b',
    publisher: 'PEP 现行版（三年级起点·六三制）· 人民教育出版社 · 五年级下册',
    publisherKey: 'rj',
    badge: '人教版',
    emoji: '🐝',
    theme: 'lime',
    qidPrefix: 'zte',
    tagline: '我的一天 → 最爱季节 → 校园日历 → 文明标识',
    units: EN5RJB_UNITS,
    questions: EN5RJB_QUESTIONS,
  },
  {
    id: 'english6rjb',
    name: '英语',
    grade: '六年级下册',
    gradeNum: 6,
    term: 'b',
    publisher: 'PEP 现行版（三年级起点·六三制）· 人民教育出版社 · 六年级下册',
    publisherKey: 'rj',
    badge: '六三制',
    emoji: '🎓',
    theme: 'blue',
    qidPrefix: 'ztf',
    tagline: '比较高矮 → 上周末 → 去哪儿了 → 今昔对比',
    units: EN6RJB_UNITS,
    questions: EN6RJB_QUESTIONS,
  },
  {
    id: 'english1b',
    name: '英语',
    grade: '一年级下册',
    gradeNum: 1,
    term: 'b',
    publisher: '沪教版（牛津上海版·五四学制）· 上海教育出版社 · 一年级下册',
    publisherKey: 'she',
    badge: '沪教版',
    emoji: '🌷',
    theme: 'pink',
    qidPrefix: 'ztg',
    tagline: '五感探秘 → 玩具美食 → 季节天气 → 新年故事',
    units: EN1B_UNITS,
    questions: EN1B_QUESTIONS,
  },
  {
    id: 'english2b',
    name: '英语',
    grade: '二年级下册',
    gradeNum: 2,
    term: 'b',
    publisher: '沪教版（牛津上海版·五四学制）· 上海教育出版社 · 二年级下册',
    publisherKey: 'she',
    badge: '沪教版',
    emoji: '🪁',
    theme: 'lime',
    qidPrefix: 'zth',
    tagline: '看见听见 → 摸摸感受 → 四季规则 → 母亲节',
    units: EN2B_UNITS,
    questions: EN2B_QUESTIONS,
  },
  {
    id: 'english3b',
    name: '英语',
    grade: '三年级下册',
    gradeNum: 3,
    term: 'b',
    publisher: '沪教版（牛津上海版·五四学制）· 上海教育出版社 · 三年级下册',
    publisherKey: 'she',
    badge: '沪教版',
    emoji: '🎨',
    theme: 'violet',
    qidPrefix: 'zti',
    tagline: '五官感知 → 动物玩具 → 形状颜色 → 六一儿童节',
    units: EN3B_UNITS,
    questions: EN3B_QUESTIONS,
  },
  {
    id: 'english4b',
    name: '英语',
    grade: '四年级下册',
    gradeNum: 4,
    term: 'b',
    publisher: '沪教版（牛津上海版·五四学制）· 上海教育出版社 · 四年级下册',
    publisherKey: 'she',
    badge: '沪教版',
    emoji: '🎵',
    theme: 'amber',
    qidPrefix: 'ztj',
    tagline: '闻闻尝尝 → 影子运动 → 时间星期 → 中国节日',
    units: EN4B_UNITS,
    questions: EN4B_QUESTIONS,
  },
  {
    id: 'english5b',
    name: '英语',
    grade: '五年级下册',
    gradeNum: 5,
    term: 'b',
    publisher: '沪教版（牛津上海版·五四学制）· 上海教育出版社 · 五年级下册',
    publisherKey: 'she',
    badge: '沪教版',
    emoji: '🎬',
    theme: 'rose',
    qidPrefix: 'ztk',
    tagline: '整理房间 → 成长电影 → 标志天气 → 博物馆',
    units: EN5B_UNITS,
    questions: EN5B_QUESTIONS,
  },
  {
    id: 'english6b',
    name: '英语',
    grade: '六年级下册',
    gradeNum: 6,
    term: 'b',
    publisher: '沪教版新教材（五·四学制·2025 春版）· 上海教育出版社 · 六年级下册（预备年级）',
    publisherKey: 'she',
    badge: '五四学制',
    emoji: '🌏',
    theme: 'teal',
    qidPrefix: 'ztl',
    tagline: '不一样的我们 → 身边规则 → 中外节日 → 历史名人',
    units: EN6B_UNITS,
    questions: EN6B_QUESTIONS,
  },
  {
    id: 'english1wy',
    name: '英语',
    grade: '一年级上册',
    gradeNum: 1,
    term: 'a',
    publisher: '外研版新标准英语（一年级起点）· 外语教学与研究出版社 · 一年级上册',
    publisherKey: 'wy',
    badge: '外研版',
    emoji: '🐼',
    theme: 'teal',
    qidPrefix: 'wa',
    tagline: 'Hello! → 课堂口令 → 颜色数字 → 家人朋友',
    units: EN1WY_UNITS,
    questions: EN1WY_QUESTIONS,
  },
  {
    id: 'english2wy',
    name: '英语',
    grade: '二年级上册',
    gradeNum: 2,
    term: 'a',
    publisher: '外研版新标准英语（一年级起点）· 外语教学与研究出版社 · 二年级上册',
    publisherKey: 'wy',
    badge: '外研版',
    emoji: '🐨',
    theme: 'orange',
    qidPrefix: 'wb',
    tagline: 'like 喜好 → 作息时间 → 交通方式 → 节日祝福',
    units: EN2WY_UNITS,
    questions: EN2WY_QUESTIONS,
  },
  {
    id: 'english3wy',
    name: '英语',
    grade: '三年级上册',
    gradeNum: 3,
    term: 'a',
    publisher: '外研版新标准英语（一年级起点）· 外语教学与研究出版社 · 三年级上册',
    publisherKey: 'wy',
    badge: '外研版',
    emoji: '🦁',
    theme: 'red',
    qidPrefix: 'wc',
    tagline: '现在进行时 → can 能力请求 → have got → be going to',
    units: EN3WY_UNITS,
    questions: EN3WY_QUESTIONS,
  },
  {
    id: 'english4wy',
    name: '英语',
    grade: '四年级上册',
    gradeNum: 4,
    term: 'a',
    publisher: '外研版新标准英语（一年级起点）· 外语教学与研究出版社 · 四年级上册',
    publisherKey: 'wy',
    badge: '外研版',
    emoji: '🦒',
    theme: 'emerald',
    qidPrefix: 'wd',
    tagline: '一般过去时 → 伟大发明 → Did 疑问 → 健康建议',
    units: EN4WY_UNITS,
    questions: EN4WY_QUESTIONS,
  },
  {
    id: 'english5wy',
    name: '英语',
    grade: '五年级上册',
    gradeNum: 5,
    term: 'a',
    publisher: '外研版新标准英语（一年级起点）· 外语教学与研究出版社 · 五年级上册',
    publisherKey: 'wy',
    badge: '外研版',
    emoji: '🦘',
    theme: 'violet',
    qidPrefix: 'we',
    tagline: 'there be 变化 → 中外节日 → 物主代词 → should 建议',
    units: EN5WY_UNITS,
    questions: EN5WY_QUESTIONS,
  },
  {
    id: 'english6wy',
    name: '英语',
    grade: '六年级上册',
    gradeNum: 6,
    term: 'a',
    publisher: '外研版新标准英语（一年级起点）· 外语教学与研究出版社 · 六年级上册',
    publisherKey: 'wy',
    badge: '外研版',
    emoji: '🌍',
    theme: 'sky',
    qidPrefix: 'wf',
    tagline: '长度量度 → 集邮爱好 → 动物习性 → 联合国之行',
    units: EN6WY_UNITS,
    questions: EN6WY_QUESTIONS,
  },
  {
    id: 'english1wyb',
    name: '英语',
    grade: '一年级下册',
    gradeNum: 1,
    term: 'b',
    publisher: '外研版新标准英语（一年级起点）· 外语教学与研究出版社 · 一年级下册',
    publisherKey: 'wy',
    badge: '外研版',
    emoji: '🐥',
    theme: 'emerald',
    qidPrefix: 'wg',
    tagline: '职业称谓 → 方位问答 → 动物描述 → there be → 运动喜好',
    units: EN1WYB_UNITS,
    questions: EN1WYB_QUESTIONS,
  },
  {
    id: 'english2wyb',
    name: '英语',
    grade: '二年级下册',
    gradeNum: 2,
    term: 'b',
    publisher: '外研版新标准英语（一年级起点）· 外语教学与研究出版社 · 二年级下册',
    publisherKey: 'wy',
    badge: '外研版',
    emoji: '🦊',
    theme: 'amber',
    qidPrefix: 'wh',
    tagline: '天气表达 → 现在进行时 → usually 习惯 → 方位指路',
    units: EN2WYB_UNITS,
    questions: EN2WYB_QUESTIONS,
  },
  {
    id: 'english3wyb',
    name: '英语',
    grade: '三年级下册',
    gradeNum: 3,
    term: 'b',
    publisher: '外研版新标准英语（一年级起点）· 外语教学与研究出版社 · 三年级下册',
    publisherKey: 'wy',
    badge: '外研版',
    emoji: '🐳',
    theme: 'cyan',
    qidPrefix: 'wi',
    tagline: 'will 将来计划 → 数字星期 → there be 问答 → was/were 过去',
    units: EN3WYB_UNITS,
    questions: EN3WYB_QUESTIONS,
  },
  {
    id: 'english4wyb',
    name: '英语',
    grade: '四年级下册',
    gradeNum: 4,
    term: 'b',
    publisher: '外研版新标准英语（一年级起点）· 外语教学与研究出版社 · 四年级下册',
    publisherKey: 'wy',
    badge: '外研版',
    emoji: '🦜',
    theme: 'fuchsia',
    qidPrefix: 'wj',
    tagline: "Don't 祈使句 → 价格表达 → 一般过去时 → 东西南北方位",
    units: EN4WYB_UNITS,
    questions: EN4WYB_QUESTIONS,
  },
  {
    id: 'english5wyb',
    name: '英语',
    grade: '五年级下册',
    gradeNum: 5,
    term: 'b',
    publisher: '外研版新标准英语（一年级起点）· 外语教学与研究出版社 · 五年级下册',
    publisherKey: 'wy',
    badge: '外研版',
    emoji: '🦉',
    theme: 'indigo',
    qidPrefix: 'wk',
    tagline: 'was 过去职业 → have got → 物主代词 → 一般过去时',
    units: EN5WYB_UNITS,
    questions: EN5WYB_QUESTIONS,
  },
  {
    id: 'english6wyb',
    name: '英语',
    grade: '六年级下册',
    gradeNum: 6,
    term: 'b',
    publisher: '外研版新标准英语（一年级起点）· 外语教学与研究出版社 · 六年级下册',
    publisherKey: 'wy',
    badge: '外研版',
    emoji: '🚀',
    theme: 'orange',
    qidPrefix: 'wl',
    tagline: '点餐表达 → 将来计划 → 太空故事 → 毕业告别祝福',
    units: EN6WYB_UNITS,
    questions: EN6WYB_QUESTIONS,
  },
]

export function getSubject(id: SubjectId): Subject {
  const s = SUBJECTS.find((x) => x.id === id)
  if (!s) throw new Error(`unknown subject: ${id}`)
  return s
}

// 教材选择条件：年级 + 学期 + 出版社（'all' 不限出版社）
export interface TextbookFilter {
  gradeNum: number
  term: 'a' | 'b'
  publisher: 'all' | PublisherKey
}

export function subjectsFor(filter: TextbookFilter): Subject[] {
  return SUBJECTS.filter(
    (s) => s.gradeNum === filter.gradeNum && s.term === filter.term && (filter.publisher === 'all' || s.publisherKey === filter.publisher)
  )
}

export const PUBLISHER_LABELS: Record<PublisherKey, string> = {
  rj: '人民教育出版社 · 统编语文/人教数学/PEP英语（六三制）',
  rj54: '人民教育出版社 · 统编语文（五·四学制）',
  she: '上海教育出版社 · 沪教数学/英语',
  bs: '北京师范大学出版社 · 北师大版数学',
  sj: '江苏凤凰教育出版社 · 苏教版数学',
  wy: '外语教学与研究出版社 · 外研版英语（一年级起点）',
}

// 全科题库合集（错题本用；题目 id 前缀区分科目：语文一上 a、语文二上 d、语文三上 t、语文四上 c、语文五上 q、语文六上·六三制 x、语文六上·五四 y、语文一下 zg、语文二下 zh、语文三下 zi、语文四下 zj、语文五下 zk、语文六下·六三制 zl、语文六下·五四 zm、数学一上沪 b、数学二上沪 r、数学三上沪 p、数学四上沪 n、数学五上沪 m、数学六上·六三制 u、数学六上·五四 v、数学一上人教 w、数学二上人教 j、数学三上人教 l、数学四上人教 o、数学五上人教 s、数学一下人教 zn、数学二下人教 zo、数学三下人教 zp、数学四下人教 zq、数学五下人教 zr、数学六下·六三制 zs、数学一下沪 zu、数学二下沪 zv、数学三下沪 zw、数学四下沪 zx、数学五下沪 zy、数学六下·五四 zz、英语一上 i、英语二上 h、英语三上 f、英语四上 g、英语五上 e、英语六上·五四 k、英语一上人教 za、英语二上人教 zb、英语三上人教 zc、英语四上人教 zd、英语五上人教 ze、英语六上人教 zf、英语一下人教 zta、英语二下人教 ztb、英语三下人教 ztc、英语四下人教 ztd、英语五下人教 zte、英语六下人教 ztf、英语一下沪教 ztg、英语二下沪教 zth、英语三下沪教 zti、英语四下沪教 ztj、英语五下沪教 ztk、英语六下·五四预备 ztl、数学北师大一上 ka、数学北师大二上 kb、数学北师大三上 kc、数学北师大四上 kd、数学北师大五上 ke、数学北师大六上 kf、数学北师大一下 kg、数学北师大二下 kh、数学北师大三下 ki、数学北师大四下 kj、数学北师大五下 kk、数学北师大六下 kl、数学苏教版一上 sa、二上 sb、三上 sc、四上 sd、五上 se、六上 sf、数学苏教版一下 sg、二下 sh、三下 si、四下 sj、五下 sk、六下 sl、英语外研版一上 wa、二上 wb、三上 wc、四上 wd、五上 we、六上 wf，不会冲突）
export const ALL_QUESTIONS: Question[] = SUBJECTS.flatMap((s) => Object.values(s.questions).flat())

export function subjectOfQuestion(qid: string): Subject {
  // 最长前缀匹配：避免「双字母前缀科目被单字母前缀科目抢匹配」
  // （如 se/sf=数学苏教版五/六上 vs s=数学人教五上、kf/kl=数学北师大六上下 vs k=英语六上·五四）
  let best: Subject | undefined
  for (const x of SUBJECTS) {
    if (qid.startsWith(x.qidPrefix) && (!best || x.qidPrefix.length > best.qidPrefix.length)) best = x
  }
  if (!best) throw new Error(`unknown subject for question: ${qid}`)
  return best
}

// qid → 题目 + 归属科目/单元（懒构建一次索引；网页端题库常驻内存）。
// 学情统计（kpStats/dayAccuracy）、举一反三快照合成与云端 wrongSnaps 合成共用此索引。
let qidIndex: Map<string, { q: Question; subjectId: SubjectId; unitId: string }> | null = null
export function findQuestionById(qid: string): { q: Question; subjectId: SubjectId; unitId: string } | null {
  if (!qidIndex) {
    qidIndex = new Map()
    for (const s of SUBJECTS) {
      for (const [unitId, qs] of Object.entries(s.questions)) {
        for (const q of qs) qidIndex.set(q.id, { q, subjectId: s.id, unitId })
      }
    }
  }
  return qidIndex.get(qid) || null
}

export const QUESTIONS_PER_LEVEL = 10
export const TIME_PER_QUESTION = 40 // 每题倒计时（秒）
export const LIVES = 3 // 生命值

// 洗牌（Fisher-Yates）
export function shuffle<T>(arr: T[]): T[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

function prepare(q: Question): { question: Question; options: string[]; answer: number } {
  if (q.type === 'judge') return { question: q, options: q.options, answer: q.answer }
  const idx = shuffle(q.options.map((_, i) => i))
  return {
    question: q,
    options: idx.map((i) => q.options[i]),
    answer: idx.indexOf(q.answer),
  }
}

// 生成一次闯关的题目序列（选项也打乱，judge 保持顺序）。
// 题池超过 10 题（扩题后每单元 20 题）时按题型分层抽样：judge 额按池内占比四舍五入
// （扩题口径每单元 14 choice + 6 judge → 每卷恒 7 choice + 3 judge）；纯随机抽会让
// 判断题在 0~6 道间波动（约 31% 的卷子判断题不足 3 道），偏离扩题设计节奏。
// 抽样后整体再洗一次，choice/judge 交错出现；题池 ≤ 10 题（旧版小单元）保持原序全出。
// 与小程序端 utils/quiz.js buildLevelQuestions 同构
export function buildLevelQuestions(subjectId: SubjectId, unitId: string): { question: Question; options: string[]; answer: number }[] {
  const pool = getSubject(subjectId).questions[unitId] || []
  let picked: Question[]
  if (pool.length <= QUESTIONS_PER_LEVEL) {
    picked = pool
  } else {
    const judges = pool.filter((q) => q.type === 'judge')
    const choices = pool.filter((q) => q.type !== 'judge')
    const nJudge = Math.min(judges.length, Math.max(0, Math.round((QUESTIONS_PER_LEVEL * judges.length) / pool.length)))
    picked = [...shuffle(choices).slice(0, QUESTIONS_PER_LEVEL - nJudge), ...shuffle(judges).slice(0, nJudge)]
    picked = shuffle(picked)
  }
  return picked.map(prepare)
}

// 每日挑战：从本科目已解锁单元中随机抽题
export function buildDailyQuestions(subjectId: SubjectId, unlockedUnitIds: string[]): { question: Question; options: string[]; answer: number }[] {
  const subject = getSubject(subjectId)
  const pool = subject.units
    .filter((u) => unlockedUnitIds.includes(u.id))
    .flatMap((u) => subject.questions[u.id] || [])
  const source = pool.length >= QUESTIONS_PER_LEVEL ? pool : subject.units.flatMap((u) => subject.questions[u.id] || [])
  return shuffle(source).slice(0, QUESTIONS_PER_LEVEL).map(prepare)
}

export function levelKey(subjectId: SubjectId, unitId: string): string {
  return `${subjectId}:${unitId}`
}
