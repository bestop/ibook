# 单元核心知识点数据块生产规范（SPEC）

> 用途：为「同步学习」地图页已解锁单元展示核心知识点（UNIT_KNOWLEDGE 数据源）。
> 铁律：数据必须与题库同源——先读题库再写知识点，「学什么显什么」，不杜撰教材外内容。

## 一、分组标签族（按学科固定，不得自造标签）

- **语文**（chinese*）：`重点字词` / `语句·理解` / `作家·作品` / `方法·拓展`
- **数学**（math*）：`计算方法` / `公式·概念` / `概念·要点` / `方法·要点` / `易错提醒` / `常用结果·应用`
- **英语**（english*）：`重点词汇` / `语法·句型` / `语音` / `故事·文化` / `习惯·养成`

每单元选 **3~4 个适用组**（该单元没有内容的组整个省略）；低年级英语若无语音板块内容可省「语音」组。

## 二、条目写作规范

1. 每组 **2~5 条**；每条讲一个知识点，15~60 字为宜，带例句/算例可放宽到 90 字左右。
2. 语文·重点字词：写音（拼音）、形（偏旁部件）、义（释义）与多音字辨析。参考：
   `供 gōng（供耕织，提供）· gòng（供品）——多音字按意思定音`
3. 语文·语句·理解：引用课文原句+括号白话释义。参考：
   `「童孙未解供耕织，也傍桑阴学种瓜。」（小孩子不懂耕织，也在桑阴下学种瓜——农家乐园）`
4. 数学条目含算例的**必须人工验算两遍**（正算一遍、倒推一遍）。参考：
   `加法结合律先凑整：64 + 137 + 36 = (64 + 36) + 137 = 100 + 137 = 237`
   `减法是加法的逆运算：和 - 一个加数 = 另一个加数（37 - 25 = 12，因为 12 + 25 = 37）`
5. 英语条目：英文词带中文释义、句型带例句+翻译。撇号转义写作 `\'`。参考：
   `machine 机器 / touch 触摸：Don\'t touch it. 别碰它`
   `Don\'t + 动词原形表禁止：Don\'t touch the machines, please! 请不要触摸机器！`
6. 复习/总复习/学期大闯关/Revision/Recycle/Story time 单元：写**全册要点回顾式**条目（各组条目覆盖本册前面各单元的要点，数学按单元列要点、语文英语按主题归类）。
7. **宁缺毋滥**：无把握的内容（记不清的作者名/生卒年/语音规则细节）整组省略，绝不编造。
8. 发现题库题目疑似错误（答案与验算不符等）：**不要改动题库文件**，在最终汇报里单独报告（附题号与验算过程）。

## 三、输出文件格式（严格遵守）

路径：`scripts/knowledge_out/<subjectId>.ts`，模板：

```ts
// <年级册别>·<版本><学科>（<subjectId>）单元核心知识点数据块
// 生产：逐单元归纳自 src/lib/bank-<subjectId>.ts 的 UNITS/QUESTIONS（与题库同源、学什么显什么）
export const BLOCK: Record<string, Array<{ label: string; items: string[] }>> = {
  '<subjectId>:<unitId>': [
    { label: '<分组标签>', items: [
      '<条目一>',
      '<条目二>',
    ] },
    { label: '<分组标签>', items: [
      '<条目>',
    ] },
  ],
  // …其余单元依次排列
}
```

- 字符串一律单引号；字符串内的单引号写作 `\'`，反斜杠写作 `\\`。
- 条目内中文引号「」、括号（）等全角字符直接使用，不转义。
- 键必须覆盖题库该科目 UNITS 的**全部单元 id**，一个不漏。
- 文件本身可被 bun 直接 import（纯数据、零依赖）。

## 四、自检（产出后必须运行并通过）

```bash
cd /home/z/my-project/ibook-web && bun -e "
import { BLOCK } from './scripts/knowledge_out/<subjectId>.ts'
const keys = Object.keys(BLOCK)
console.log('keys:', keys.length)
for (const [k, groups] of Object.entries(BLOCK)) {
  if (!groups.length) throw new Error(k + ' 空分组')
  const labels = groups.map(g => g.label)
  if (new Set(labels).size !== labels.length) throw new Error(k + ' 标签重复')
  for (const g of groups) { if (!g.items.length) throw new Error(k + '/' + g.label + ' 空条目') }
}
console.log('OK')
"
```

（多科目则对每个输出文件各跑一次。）

## 五、汇报要求（最终报告必须包含）

1. 科目 / 单元键数 / 分组数 / 条目数统计；
2. 省略了哪些组及原因（宁缺毋滥项）；
3. 发现的题库疑似错误（如有，附题号+验算过程）；
4. 自检命令输出（OK）。
