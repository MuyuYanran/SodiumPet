const fs = require('fs')
const base = 'C:/Users/ASUS/Documents/deepseek-harness/default-workspace/desktop-pet/src/shared/'

// ---------------- 物品：普通风格简介 + 接口字段
const itemDescsNormal = {
  bread: '松软的吐司，配热牛奶刚好',
  riceball: '捏得圆圆的白米饭团，里面有一点梅干',
  bento: '营养均衡的便当，热一热再吃',
  noodle: '三分钟就能吃，汤要喝完',
  cake: '甜的，咬一口就开心',
  chicken: '热量炸弹，但真的太香了',
  soda: '苏打饼干，有点咸，掉渣',
  chalcanthite: 'Q 弹的蓝莓味果冻',
  salt: '海盐饼干，咸香脆',
  oil: '每天必备的营养饮料，喝了才有精神',
  oil_plus: '效果更好的那一款，价格也贵',
  saline: '运动后补充水分和电解质',
  coffee: '苦，但提神',
  milktea: '三分糖，珍珠加倍',
  sodapop: '咕嘟咕嘟，喝着很爽',
  fakeacid: '冰镇的柠檬水，酸得过瘾',
  alcohol: '据说喝了能精神一整天',
  sandpaper: '擦干净用的湿巾',
  vitc: '每日一片，补充维生素',
  ultrasonic: '泡个泡泡浴放松一下',
  filter: '抽一张擦擦嘴',
  cuso4: '摆着好看的小水晶球',
  litmus: '记东西用的彩色便签',
  tube: '装着彩色液体的小试管',
  beaker: '每天喝水用的杯子',
  flask: '玻璃做的，插花刚好',
  cylinder: '量东西用的量杯',
  lamp: '暖光小台灯，晚上看书用',
  stand: '放小玩意儿的架子',
  condenser: '喝饮料用的吸管',
  crucible: '装小零食的小碗',
  funnel: '倒水不会洒的漏斗玩具',
  book1: '图画很多，适合闲翻',
  book2: '一个个短故事，读到停不下来',
  book3: '什么都能查到',
  book4: '跟着主角去冒险',
  book5: '很厚很重，但真的有用',
  book6: '公式和例题都在里面',
  book7: '越做越上头的谜题书',
  notebook: '记录每天的小事',
  bookmark: '叶子做的书签，压在书里',
  cucrystal: '蓝色的小水晶摆件',
  chlorine: '通透的玻璃小瓶',
  cobaltglass: '阳光下会闪的蓝色玻璃球',
  benzene: '六边形的发夹，很衬她',
  copperwire: '手编的铜丝小环',
  pencil: '2B 铅笔，写字画画都行',
  note: '「这次做得很好」',
  flamepin: '橙色的小挂件，挂在包上'
}

const petStatePath = base + 'petState.ts'
let c = fs.readFileSync(petStatePath, 'utf8')
const lines = c.split('\n')
let itemCount = 0
for (let i = 0; i < lines.length; i++) {
  const line = lines[i]
  const m = line.match(/\{ id: '([a-z0-9_]+)', icon: /)
  if (!m) continue
  const id = m[1]
  const nd = itemDescsNormal[id]
  if (!nd) continue
  if (line.includes('descNormal')) continue
  lines[i] = line.replace(/\s*\},?\s*$/, (tail) => `, descNormal: '${nd}'${tail.includes(',') ? ',' : ' '} `).replace(/\s+$/, '')
  itemCount++
}
c = lines.join('\n')
// 接口加 descNormal
c = c.replace('  /** 小钠喜欢的：效果 +20% */', '  /** 普通桌宠风格的简介（导入角色用） */\n  descNormal?: string\n  /** 小钠喜欢的：效果 +20% */')
console.log('items with normal desc:', itemCount)

// ---------------- 活动：图标 + 简介
const jobMeta = {
  wash: ['🧪', '把试管刷到能挂住水珠，是基本功。', '把碗洗到能照出人影'],
  label: ['🏷️', '试剂瓶标签贴歪了就重贴。', '给东西贴上标签，方便找'],
  tidy: ['🗄️', '按酸性、碱性、氧化剂分开摆。', '把柜子收拾整齐'],
  duty: ['🧹', '擦台面、倒废液桶、检查水龙头。', '打扫房间'],
  solution: ['⚗️', '按单子配浓度，误差要小于 0.1。', '照着单子调饮料'],
  distill: ['💧', '一桶一桶灌，手都酸了。', '烧一壶开水'],
  waste: ['🪣', '分类收集，别把强酸强碱混一起。', '把垃圾都倒掉'],
  soda: ['🥤', 'NaHCO₃ 加柠檬酸，气泡很足。', '摆个小摊卖汽水'],
  salt: ['🧂', '溶解、过滤、蒸发，一步都不能少。', '做一道家常菜'],
  oxygen: ['🫧', 'KMnO₄ 加热，收集满一瓶就换。', '整理阳台上的花草'],
  electro: ['⚡', '阴阳两极冒气泡，氢氧二比一。', '修一下漏水的水管'],
  drawing: ['✏️', '比例、标注、箭头，一个都不能错。', '在纸上画点小涂鸦'],
  flame: ['🎇', '钠黄、钾紫（要隔着钴玻璃看）。', '在街头表演个小节目'],
  crystal: ['💎', '过饱和溶液慢慢长，得等三天。', '养一盆多肉'],
  notes: ['📓', '工整一点，自己也能看懂。', '把课堂笔记整理一遍'],
  table: ['📋', '前二十号，横着背竖着背。', '背一会儿单词'],
  valency: ['🔢', '口诀念顺了就不容易忘。', '背几条常用公式'],
  readbook: ['📖', '把每一章的实验都读一遍。', '看会儿书'],
  askteacher: ['🙋', '别怕问，问完要记住。', '去请教一个问题'],
  ionic: ['✍️', '写、配平、标状态，一步不落。', '写一篇小作文'],
  drill: ['🧮', '摩尔、浓度、产率，全都算一遍。', '刷一页练习题'],
  fix: ['📚', '错一次没关系，错两次就罚抄。', '把错题重新做一遍'],
  lab: ['🔬', '按步骤走，注意安全。', '做个小手工'],
  xingda: ['📕', '厚厚的有机化学，一天十页。', '读几页课外书'],
  contest: ['🏅', '一整套卷子，做完手抖。', '刷一套难一点的题'],
  walk: ['🚶', '绕实验室走两圈，放松一下。', '出门走两圈'],
  anime: ['📺', '泡一杯热饮，靠着椅子。', '看一集动画'],
  game: ['🎮', '打两把就收手……大概。', '玩一会儿小游戏'],
  draw: ['🎨', '随手画点小东西。', '随手画点东西']
}
const jobLines = c.split('\n')
let jobCount = 0
for (let i = 0; i < jobLines.length; i++) {
  const line = jobLines[i]
  const m = line.match(/\{ id: '([a-z0-9_]+)', name: /)
  if (!m) continue
  const meta = jobMeta[m[1]]
  if (!meta) continue
  const [icon, desc, descNormal] = meta
  jobLines[i] = line
    .replace(/\{ id: '([a-z0-9_]+)', name: /, `{ id: '$1', icon: '${icon}', name: `)
    .replace(/\s*\},?\s*$/, (tail) => `, desc: '${desc}', descNormal: '${descNormal}'${tail.includes(',') ? ',' : ' '} `)
  jobCount++
}
c = jobLines.join('\n')
// JobDef 接口加字段
c = c.replace(
  `export interface JobDef {
  id: string
  name: string`,
  `export interface JobDef {
  id: string
  icon?: string
  name: string`
)
c = c.replace(
  `  satiety: number
  level: number
}`,
  `  satiety: number
  level: number
  desc?: string
  descNormal?: string
}`
)
console.log('jobs with icon+desc:', jobCount)

fs.writeFileSync(petStatePath, c, 'utf8')
console.log('done')
