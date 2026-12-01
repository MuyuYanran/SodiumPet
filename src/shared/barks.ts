import type { Job, PetSave } from './petState'

/** 台词表：条件驱动，参考 VPet 的 ClickText 结构 */
export interface Bark {
  id: string
  text: string
  /** 数字越大越优先 */
  priority: number
  /** 同一句的冷却（毫秒） */
  cooldown: number
  when?: {
    maxSatiety?: number
    minOxidation?: number
    maxElectron?: number
    maxMood?: number
    minMood?: number
    hourFrom?: number
    hourTo?: number
    working?: boolean
    idle?: boolean
  }
}

export const BARKS: Bark[] = [
  {
    id: 'hungry',
    text: '（捂着肚子）肚子在叫了……有没有葡萄糖晶体呀 (´･ω･`)',
    priority: 80,
    cooldown: 5 * 60_000,
    when: { maxSatiety: 25 }
  },
  {
    id: 'dry',
    text: '（拧开瓶盖）石蜡油见底了，再不喝我会变暗的……',
    priority: 75,
    cooldown: 6 * 60_000,
    when: { maxElectron: 101 }
  },
  {
    id: 'oxidized',
    text: '（摸了摸手臂）呜，表面又灰了……要抛光了吗 (´･ω･`)',
    priority: 70,
    cooldown: 8 * 60_000,
    when: { minOxidation: 65 }
  },
  {
    id: 'dizzy',
    text: '（晃了晃）有点晕正电荷……我是不是又失电子了 (・_・;)',
    priority: 85,
    cooldown: 6 * 60_000,
    when: { maxElectron: 20 }
  },
  {
    id: 'sad',
    text: '（缩在角落）今天不太想说话……',
    priority: 60,
    cooldown: 10 * 60_000,
    when: { maxMood: 25 }
  },
  {
    id: 'working',
    text: '（认真地）实验中，请勿打扰……大概',
    priority: 50,
    cooldown: 3 * 60_000,
    when: { working: true }
  },
  {
    id: 'late',
    text: '（打哈欠）这么晚了还不睡吗 (。-ω-)zzz',
    priority: 40,
    cooldown: 20 * 60_000,
    when: { hourFrom: 0, hourTo: 5 }
  },
  {
    id: 'morning',
    text: '早呀~ 今天也要做实验吗 (๑•̀ㅂ•́)و✧',
    priority: 35,
    cooldown: 60 * 60_000,
    when: { hourFrom: 6, hourTo: 9 }
  },
  {
    id: 'noon',
    text: '（趴在桌上）中午了……想吃点固体试剂',
    priority: 30,
    cooldown: 60 * 60_000,
    when: { hourFrom: 11, hourTo: 13 }
  },
  {
    id: 'happy',
    text: '（晃着腿）今天状态不错，电子也很听话呢 (￣▽￣)',
    priority: 20,
    cooldown: 15 * 60_000,
    when: { minMood: 75 }
  },
  {
    id: 'idle1',
    text: '（发呆）……啊，我刚才是不是又走神了',
    priority: 10,
    cooldown: 12 * 60_000,
    when: {}
  },
  {
    id: 'idle2',
    text: '（小声）我是被写出来的呀……但被摸头还是会开心 (⁄ ⁄•⁄ω⁄•⁄ ⁄)',
    priority: 10,
    cooldown: 30 * 60_000,
    when: {}
  },
  {
    id: 'idle3',
    text: '（翻记录本）这个反应式……配平好难',
    priority: 9,
    cooldown: 20 * 60_000,
    when: {}
  },
  {
    id: 'idle4',
    text: '（看向窗外）今天的空气湿度有点高，我不太喜欢',
    priority: 8,
    cooldown: 25 * 60_000,
    when: {}
  }
]

export const CLICK_BARKS: Bark[] = [
  { id: 'pet1', text: '（被摸头）诶嘿……', priority: 90, cooldown: 15_000 },
  { id: 'pet2', text: '（眯起眼睛）再摸一下也不是不行 (￣ω￣;)', priority: 90, cooldown: 15_000 },
  { id: 'pet3', text: '（脸红）唔……手法很熟练嘛', priority: 90, cooldown: 15_000 },
  { id: 'pet4', text: '（躲了一下）头发会乱的啦~', priority: 90, cooldown: 15_000 }
]

export interface BarkState {
  lastSaid: Record<string, number>
}

function inHour(hour: number, from?: number, to?: number): boolean {
  if (from === undefined || to === undefined) return true
  if (from <= to) return hour >= from && hour <= to
  return hour >= from || hour <= to
}

function match(bark: Bark, save: PetSave, job: Job | null, hour: number): boolean {
  const w = bark.when ?? {}
  const s = save.stats
  if (w.maxSatiety !== undefined && s.satiety > w.maxSatiety) return false
  if (w.minOxidation !== undefined && s.oxidation < w.minOxidation) return false
  if (w.maxElectron !== undefined && s.electron > w.maxElectron) return false
  if (w.maxMood !== undefined && s.mood > w.maxMood) return false
  if (w.minMood !== undefined && s.mood < w.minMood) return false
  if (w.working !== undefined && !!job !== w.working) return false
  if (!inHour(hour, w.hourFrom, w.hourTo)) return false
  return true
}

/** 挑一条台词；返回 null 表示这次不说话 */
export function pickBark(
  save: PetSave,
  job: Job | null,
  state: BarkState,
  now: number
): Bark | null {
  const hour = new Date(now).getHours()
  const pool = BARKS.filter((b) => match(b, save, job, hour))
  const ready = pool.filter((b) => now >= (state.lastSaid[b.id] ?? 0))
  if (ready.length === 0) return null

  // 优先级高的更容易被选中，但低优先级也有机会
  ready.sort((a, b) => b.priority - a.priority)
  const top = ready[0]
  const candidates = ready.filter((b) => b.priority >= top.priority - 15)
  const picked = candidates[Math.floor(Math.random() * candidates.length)]
  state.lastSaid[picked.id] = now + picked.cooldown
  return picked
}

export function pickClickBark(state: BarkState, now: number): Bark {
  const ready = CLICK_BARKS.filter((b) => now >= (state.lastSaid[b.id] ?? 0))
  const pool = ready.length > 0 ? ready : CLICK_BARKS
  const picked = pool[Math.floor(Math.random() * pool.length)]
  state.lastSaid[picked.id] = now + picked.cooldown
  return picked
}


/** 普通桌宠风格的冒泡文案（按 id 映射） */
export const NORMAL_BARKS: Record<string, string> = {
  hungry: '（摸摸肚子）有点饿啦……有吃的吗 (´･ω･`)',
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
