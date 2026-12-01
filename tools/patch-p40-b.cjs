const fs = require('fs')
const base = 'C:/Users/ASUS/Documents/deepseek-harness/default-workspace/desktop-pet/src/'

// ---------- 1) 普通风格冒泡台词
{
  const p = base + 'shared/barks.ts'
  let c = fs.readFileSync(p, 'utf8')
  c += `

/** 普通桌宠风格的冒泡文案（按 id 映射） */
export const NORMAL_BARKS: Record<string, string> = {
  hungry: '（摸摸肚子）有点饿啦……有吃的吗 (´･ω･\`)',
  dry: '（举起空杯子）水喝完了，好渴呀……',
  oxidized: '（皱鼻子）身上有点脏了，想洗个澡',
  dizzy: '（晃了晃）头有点晕，想休息一下……',
  sad: '（抱着膝盖）今天心情不太好……',
  working: '（忙忙碌碌）我在认真做事哦',
  late: '（打了个哈欠）有点晚了，要不要早点休息？',
  morning: '（揉眼睛）早上好呀！',
  noon: '（闻了闻）到饭点了，吃饭吃饭！',
  happy: '（转了个圈）今天心情超好！',
  idle1: '（发呆中）嗯……今天要做什么呢',
  idle2: '（看看你）在忙吗？要不要休息一下',
  idle3: '（戳戳屏幕）陪我一会儿嘛',
  idle4: '（伸懒腰）坐了太久，起来走走吧',
  pet1: '（被摸头）诶嘿……',
  pet2: '（眯起眼睛）再摸一下也不是不行 (￣ω￣;)',
  pet3: '（脸红）唔……摸头的手法很熟练嘛',
  pet4: '（躲了一下）头发会乱的啦~'
}

export function barkText(id: string, fallback: string, flavor: string): string {
  if (flavor === 'normal') return NORMAL_BARKS[id] ?? fallback
  return fallback
}
`
  fs.writeFileSync(p, c, 'utf8')
}

// ---------- 2) 预设对话（化学 / 普通，带反馈效果）
{
  const p = base + 'shared/dialogue.ts'
  let c = fs.readFileSync(p, 'utf8')
  c += `

export interface PresetDialogue {
  id: string
  /** 化学风格文案 */
  text: string
  /** 普通风格文案 */
  textNormal: string
  /** buff / debuff / random：随机类按状态决定好坏 */
  kind: 'buff' | 'debuff' | 'random'
  replyGood: string
  replyBad: string
  /** 好的时候给什么 */
  good: { mood?: number; bond?: number; electron?: number; satiety?: number; toast: string }
  bad: { mood?: number; electron?: number; satiety?: number; toast: string }
}

const CHEM_PRESETS: PresetDialogue[] = [
  {
    id: 'c1',
    text: '给你一瓶新到的石蜡油',
    textNormal: '给你一瓶饮料',
    kind: 'buff',
    replyGood: '（眼睛亮了）哇，是新开的石蜡油！谢谢主人 (๑´ڡ\`๑)',
    replyBad: '（小心接过）谢谢……不过这瓶好像开封有点久了？',
    good: { mood: 5, bond: 2, toast: '心情 +5 · 亲和 +2' },
    bad: { mood: 1, toast: '心情 +1' }
  },
  {
    id: 'c2',
    text: '今晚要不要一起抛光一下',
    textNormal: '今晚要不要一起洗个澡',
    kind: 'buff',
    replyGood: '（开心地转圈）要要要！抛光完我肯定亮闪闪的 (✿◡‿◡)',
    replyBad: '（犹豫）今天有点累了……改天吧',
    good: { mood: 6, bond: 2, toast: '心情 +6 · 亲和 +2' },
    bad: { mood: -2, toast: '心情 −2' }
  },
  {
    id: 'c3',
    text: '帮你剥掉表面的氧化层吧',
    textNormal: '帮你擦擦身上的灰',
    kind: 'random',
    replyGood: '（舒服地眯起眼）嗯——表面又变亮了，谢谢你',
    replyBad: '（躲开）诶诶，这个力道不对啦！',
    good: { mood: 4, bond: 1, toast: '心情 +4 · 亲和 +1' },
    bad: { mood: -3, electron: -2, toast: '心情 −3 · 电子 −2' }
  },
  {
    id: 'c4',
    text: '（神秘）我这有颗奇怪的药丸',
    textNormal: '（神秘）我这儿有颗奇怪的糖果',
    kind: 'random',
    replyGood: '（毫不犹豫吞下）……嗯？感觉电子都变活泼了！再给我一颗呀',
    replyBad: '（吞下后脸皱成一团）呜……这是什么反应啊，有点上头……',
    good: { electron: 8, mood: 4, toast: '电子 +8 · 心情 +4' },
    bad: { electron: -6, mood: -4, toast: '电子 −6 · 心情 −4' }
  },
  {
    id: 'c5',
    text: '今天要不要翘掉实验去玩',
    textNormal: '今天要不要出去玩',
    kind: 'buff',
    replyGood: '（捂住嘴）真的吗？那……那就玩一会儿！',
    replyBad: '（摇头）不行不行，今天的任务还没做完呢',
    good: { mood: 8, bond: 1, toast: '心情 +8 · 亲和 +1' },
    bad: { mood: -1, bond: 1, toast: '心情 −1 · 亲和 +1' }
  },
  {
    id: 'c6',
    text: '有人看见你偷喝冷凝水了',
    textNormal: '有人看见你偷吃零食了',
    kind: 'debuff',
    replyGood: '（支支吾吾）才、才没有！那是实验记录啦！',
    replyBad: '（脸红到耳根）呜……被发现了，好丢脸……',
    good: { mood: -2, bond: 1, toast: '心情 −2 · 亲和 +1' },
    bad: { mood: -5, toast: '心情 −5' }
  },
  {
    id: 'c7',
    text: '给你看点有趣的焰色反应',
    textNormal: '给你看点有趣的烟花',
    kind: 'buff',
    replyGood: '（兴奋地拍手）哇——是钠的黄！好看好看！',
    replyBad: '（被吓了一跳）呜，太亮了……眼睛有点花',
    good: { mood: 7, bond: 1, toast: '心情 +7 · 亲和 +1' },
    bad: { mood: -1, electron: -2, toast: '心情 −1 · 电子 −2' }
  },
  {
    id: 'c8',
    text: '要一起看电子排布图吗',
    textNormal: '要一起看会儿书吗',
    kind: 'buff',
    replyGood: '（凑过来）好呀！我最近在背能级顺序哦',
    replyBad: '（打了个哈欠）唔……一看书就想睡',
    good: { bond: 2, mood: 3, toast: '亲和 +2 · 心情 +3' },
    bad: { mood: -2, toast: '心情 −2' }
  }
]

const NORMAL_PRESETS: PresetDialogue[] = [
  {
    id: 'n1',
    text: '给你带了一份好吃的',
    textNormal: '给你带了一份好吃的',
    kind: 'buff',
    replyGood: '（眼睛发亮）哇！谢谢你！我开动啦 (๑´ڡ\`๑)',
    replyBad: '（接过）谢谢……不过我已经吃过啦',
    good: { satiety: 6, mood: 4, toast: '饱食 +6 · 心情 +4' },
    bad: { mood: 1, toast: '心情 +1' }
  },
  {
    id: 'n2',
    text: '摸了你的头',
    textNormal: '摸了摸你的头',
    kind: 'buff',
    replyGood: '（眯起眼睛）嘿嘿……再摸一下嘛',
    replyBad: '（躲了一下）头发会乱的啦',
    good: { mood: 5, bond: 2, toast: '心情 +5 · 亲和 +2' },
    bad: { mood: -1, toast: '心情 −1' }
  },
  {
    id: 'n3',
    text: '陪你玩一会儿吧',
    textNormal: '陪你玩一会儿吧',
    kind: 'buff',
    replyGood: '（跳起来）好耶！玩什么玩什么？',
    replyBad: '（有点累）今天先不玩啦，想歇一会儿',
    good: { mood: 7, bond: 1, toast: '心情 +7 · 亲和 +1' },
    bad: { mood: -2, electron: -1, toast: '心情 −2 · 精力 −1' }
  },
  {
    id: 'n4',
    text: '发现了一颗奇怪的糖果',
    textNormal: '发现了一颗奇怪的糖果',
    kind: 'random',
    replyGood: '（毫不犹豫吃掉）嗯！甜甜的，好开心！还有吗？',
    replyBad: '（吃完表情扭曲）呜……这是什么味道，好怪啊……',
    good: { mood: 6, electron: 5, toast: '心情 +6 · 精力 +5' },
    bad: { mood: -5, electron: -3, toast: '心情 −5 · 精力 −3' }
  },
  {
    id: 'n5',
    text: '听说你今天很努力',
    textNormal: '听说你今天很努力',
    kind: 'buff',
    replyGood: '（不好意思地笑）被发现了……嘿嘿',
    replyBad: '（低下头）其实今天有点摸鱼……',
    good: { mood: 5, bond: 2, toast: '心情 +5 · 亲和 +2' },
    bad: { mood: -2, toast: '心情 −2' }
  },
  {
    id: 'n6',
    text: '有人看见你偷偷睡觉',
    textNormal: '有人看见你偷偷睡觉',
    kind: 'debuff',
    replyGood: '（辩解）那叫闭目养神！',
    replyBad: '（脸红）呜……被发现了',
    good: { mood: -1, bond: 1, toast: '心情 −1 · 亲和 +1' },
    bad: { mood: -4, toast: '心情 −4' }
  },
  {
    id: 'n7',
    text: '一起去晒太阳吧',
    textNormal: '一起去晒太阳吧',
    kind: 'buff',
    replyGood: '（伸个懒腰）好呀，暖洋洋的最舒服了',
    replyBad: '（缩了缩）今天有点热……下次吧',
    good: { mood: 6, electron: 3, toast: '心情 +6 · 精力 +3' },
    bad: { mood: -2, toast: '心情 −2' }
  },
  {
    id: 'n8',
    text: '给你讲个冷笑话',
    textNormal: '给你讲个冷笑话',
    kind: 'random',
    replyGood: '（笑得直不起腰）哈哈哈，好冷啊——再来一个！',
    replyBad: '（面无表情）……嗯，好冷。',
    good: { mood: 6, bond: 1, toast: '心情 +6 · 亲和 +1' },
    bad: { mood: -2, toast: '心情 −2' }
  }
]

export function presetsFor(flavor: string): PresetDialogue[] {
  return flavor === 'normal' ? NORMAL_PRESETS : CHEM_PRESETS
}

export function findPreset(id: string): PresetDialogue | undefined {
  return [...CHEM_PRESETS, ...NORMAL_PRESETS].find((p) => p.id === id)
}
`
  fs.writeFileSync(p, c, 'utf8')
}

console.log('barks + presets added')
