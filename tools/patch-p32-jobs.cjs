const fs = require('fs')
const p = 'C:/Users/ASUS/Documents/deepseek-harness/default-workspace/desktop-pet/src/shared/petState.ts'
let c = fs.readFileSync(p, 'utf8')

function rep(from, to) {
  if (!c.includes(from)) {
    console.log('MISS ::', from.slice(0, 70).replace(/\n/g, '\\n'))
    return
  }
  c = c.replace(from, to)
}

// 1) 任务表重写：等级跨度拉大、奖励随等级增加
const newJobs = `export const JOBS: JobDef[] = [
  // ---- 工作（赚钱）
  { id: 'wash', name: '洗试管', kind: 'work', minutes: 10, coin: 45, exp: 10, electron: 8, satiety: 4, mood: 0, level: 1 },
  { id: 'label', name: '贴标签', kind: 'work', minutes: 10, coin: 55, exp: 12, electron: 8, satiety: 4, mood: 0, level: 3 },
  { id: 'tidy', name: '整理试剂柜', kind: 'work', minutes: 20, coin: 110, exp: 22, electron: 14, satiety: 7, mood: 0, level: 6 },
  { id: 'duty', name: '实验室值日', kind: 'work', minutes: 25, coin: 160, exp: 30, electron: 18, satiety: 9, mood: -2, level: 10 },
  { id: 'solution', name: '配溶液（接单）', kind: 'work', minutes: 30, coin: 240, exp: 44, electron: 22, satiety: 11, mood: 0, level: 15 },
  { id: 'distill', name: '蒸馏水代灌', kind: 'work', minutes: 35, coin: 330, exp: 60, electron: 26, satiety: 13, mood: -2, level: 21 },
  { id: 'waste', name: '收废液', kind: 'work', minutes: 40, coin: 450, exp: 80, electron: 30, satiety: 15, mood: -4, level: 28 },
  { id: 'soda', name: '自制汽水摆摊', kind: 'work', minutes: 45, coin: 600, exp: 105, electron: 34, satiety: 17, mood: 2, level: 36 },
  { id: 'salt', name: '粗盐提纯（代工）', kind: 'work', minutes: 50, coin: 800, exp: 135, electron: 38, satiety: 19, mood: 0, level: 45 },
  { id: 'oxygen', name: '制氧气卖', kind: 'work', minutes: 55, coin: 1050, exp: 170, electron: 42, satiety: 21, mood: 0, level: 55 },
  { id: 'electro', name: '电解水', kind: 'work', minutes: 60, coin: 1350, exp: 210, electron: 48, satiety: 24, mood: -2, level: 66 },
  { id: 'drawing', name: '代画装置图', kind: 'work', minutes: 65, coin: 1700, exp: 255, electron: 52, satiety: 26, mood: 0, level: 78 },
  { id: 'flame', name: '焰色反应接单', kind: 'work', minutes: 70, coin: 2100, exp: 305, electron: 56, satiety: 28, mood: 0, level: 90 },
  { id: 'crystal', name: '养晶体（三天）', kind: 'work', minutes: 80, coin: 2600, exp: 360, electron: 60, satiety: 32, mood: 4, level: 103 },

  // ---- 学习（涨经验）
  { id: 'notes', name: '抄笔记', kind: 'study', minutes: 15, coin: 0, exp: 30, electron: 6, satiety: 3, mood: 0, level: 1 },
  { id: 'table', name: '背元素周期表', kind: 'study', minutes: 15, coin: 0, exp: 40, electron: 6, satiety: 3, mood: 0, level: 3 },
  { id: 'valency', name: '背化合价', kind: 'study', minutes: 20, coin: 0, exp: 60, electron: 8, satiety: 4, mood: 0, level: 6 },
  { id: 'readbook', name: '看教材', kind: 'study', minutes: 25, coin: 0, exp: 90, electron: 10, satiety: 5, mood: 2, level: 10 },
  { id: 'askteacher', name: '问老师题', kind: 'study', minutes: 20, coin: 20, exp: 110, electron: 10, satiety: 4, mood: 3, level: 15 },
  { id: 'ionic', name: '背离子方程式', kind: 'study', minutes: 30, coin: 0, exp: 150, electron: 12, satiety: 6, mood: 0, level: 21 },
  { id: 'drill', name: '刷计算题', kind: 'study', minutes: 35, coin: 0, exp: 200, electron: 16, satiety: 8, mood: -4, level: 28 },
  { id: 'fix', name: '整理错题本', kind: 'study', minutes: 40, coin: 0, exp: 260, electron: 18, satiety: 9, mood: -2, level: 36 },
  { id: 'lab', name: '模拟实验操作', kind: 'study', minutes: 45, coin: 0, exp: 330, electron: 20, satiety: 10, mood: 0, level: 45 },
  { id: 'xingda', name: '啃邢大本', kind: 'study', minutes: 60, coin: 0, exp: 460, electron: 28, satiety: 14, mood: -6, level: 55 },
  { id: 'contest', name: '冲竞赛集训', kind: 'study', minutes: 75, coin: 0, exp: 640, electron: 36, satiety: 18, mood: -8, level: 66 },

  // ---- 玩耍（放松）
  { id: 'walk', name: '散步', kind: 'play', minutes: 10, coin: 0, exp: 8, electron: 4, satiety: 3, mood: 12, level: 1 },
  { id: 'anime', name: '看动画片', kind: 'play', minutes: 20, coin: 0, exp: 12, electron: 6, satiety: 4, mood: 20, level: 2 },
  { id: 'game', name: '玩小游戏', kind: 'play', minutes: 25, coin: -10, exp: 15, electron: 8, satiety: 5, mood: 26, level: 4 },
  { id: 'draw', name: '随手画画', kind: 'play', minutes: 30, coin: 0, exp: 24, electron: 10, satiety: 6, mood: 34, level: 7 }
]`

const start = c.indexOf('export const JOBS: JobDef[] = [')
const endMarker = '\n\n/** 等级倍率'
let end = c.indexOf(endMarker)
if (start < 0 || end < 0) {
  // 兼容不同注释：找 JOBS 数组结束
  const idx = c.indexOf(']', start)
  end = c.indexOf('\n\n', idx)
}
if (start < 0) {
  console.log('MISS JOBS start')
  process.exit(1)
}
c = c.slice(0, start) + newJobs + c.slice(c.indexOf('\n\n/** 等级倍率', start))

// 2) startJob 支持倍率
rep(
  `export function startJob(save: PetSave, jobId: string, now = Date.now()): ActionResult {
  if (save.job) return { ok: false, message: '已经在打工了' }
  const def = JOBS.find((j) => j.id === jobId)
  if (!def) return { ok: false, message: '没有这份工作' }
  if (levelOf(save.exp) < def.level) return { ok: false, message: \`需要 Lv.\${def.level}\` }
  save.job = {
    id: def.id,
    name: def.name,
    kind: def.kind,
    startAt: now,
    mood: def.mood,
    endAt: now + def.minutes * 60_000,
    coin: def.coin,
    electron: def.electron,
    satiety: def.satiety,
    exp: def.exp
  }
  return { ok: true, message: \`开始\${def.name}\` }
}`,
  `/** 单个任务允许的奖励倍率上限：等级越高倍率越多，但增长很慢 */
export function jobMaxMult(jobLevel: number, charLevel: number): number {
  return Math.max(1, Math.min(10, Math.floor(charLevel / Math.max(1, jobLevel))))
}

export function startJob(
  save: PetSave,
  jobId: string,
  now = Date.now(),
  mult = 1
): ActionResult {
  if (save.job) return { ok: false, message: '已经在打工了' }
  const def = JOBS.find((j) => j.id === jobId)
  if (!def) return { ok: false, message: '没有这份工作' }
  const lv = levelOf(save.exp)
  if (lv < def.level) return { ok: false, message: \`需要 Lv.\${def.level}\` }
  const m = Math.max(1, Math.min(jobMaxMult(def.level, lv), Math.round(mult)))
  save.job = {
    id: def.id,
    name: def.name,
    kind: def.kind,
    startAt: now,
    mood: def.mood * m,
    endAt: now + def.minutes * 60_000,
    coin: def.coin * m,
    electron: def.electron * m,
    satiety: def.satiety * m,
    exp: def.exp * m,
    mult: m
  }
  return { ok: true, message: \`开始\${def.name}（×\${m}）\` }
}`
)

// 3) PetJob 加 mult 字段
rep(
  `export interface PetJob {
  id: string
  name: string
  kind: JobDef['kind']
  startAt: number
  endAt: number
  mood: number
  coin: number
  electron: number
  satiety: number
  exp: number
}`,
  `export interface PetJob {
  id: string
  name: string
  kind: JobDef['kind']
  startAt: number
  endAt: number
  mood: number
  coin: number
  electron: number
  satiety: number
  exp: number
  mult?: number
}`
)

fs.writeFileSync(p, c, 'utf8')
console.log('jobs + multiplier patched')
