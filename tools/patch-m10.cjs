const fs = require('fs')
const base = 'C:/Users/ASUS/Documents/deepseek-harness/default-workspace/desktop-pet/src/'
function patch(file, pairs) {
  const p = base + file
  let c = fs.readFileSync(p, 'utf8')
  for (const [from, to] of pairs) {
    if (!c.includes(from)) {
      console.log('MISS in', file, '::', from.slice(0, 70).replace(/\n/g, '\\n'))
      continue
    }
    c = c.replace(from, to)
  }
  fs.writeFileSync(p, c, 'utf8')
}

// ---- Job 增加 mood 与 play 类型
patch('shared/petState.ts', [
  [
    "  kind: 'work' | 'study'\n  minutes: number",
    "  kind: 'work' | 'study' | 'play'\n  minutes: number\n  mood: number"
  ],
  [
    "  kind: 'work' | 'study'\n  startAt: number",
    "  kind: 'work' | 'study' | 'play'\n  startAt: number\n  mood: number"
  ],
  [
    "    kind: def.kind,\n    startAt: now,",
    "    kind: def.kind,\n    startAt: now,\n    mood: def.mood,"
  ],
  [
    "    s.electron = clamp(s.electron - job.electron)\n    s.satiety = clamp(s.satiety - job.satiety)",
    "    s.electron = clamp(s.electron - job.electron)\n    s.satiety = clamp(s.satiety - job.satiety)\n    s.mood = clamp(s.mood + (job.mood ?? 0))"
  ]
])

// ---- 工作/学习/玩耍任务统一补 mood
patch('shared/petState.ts', [
  [
    "  { id: 'wash', name: '洗试管', kind: 'work', minutes: 10, coin: 40, exp: 8, electron: 8, satiety: 4, level: 1 },",
    "  { id: 'wash', name: '洗试管', kind: 'work', minutes: 10, coin: 40, exp: 8, electron: 8, satiety: 4, mood: 0, level: 1 },"
  ],
  [
    "  { id: 'notes', name: '抄笔记', kind: 'study', minutes: 15, coin: 0, exp: 12, electron: 8, satiety: 5, level: 1 },",
    "  { id: 'notes', name: '抄笔记', kind: 'study', minutes: 15, coin: 0, exp: 12, electron: 8, satiety: 5, mood: 0, level: 1 },"
  ]
])

// 给其余任务批量补 mood: 0（在 level: N } 前插入）
{
  const p = base + 'shared/petState.ts'
  let c = fs.readFileSync(p, 'utf8')
  c = c.replace(/(kind: 'work', minutes: \d+, coin: \d+, exp: \d+, electron: \d+, satiety: \d+,)( level: \d+ \})/g, '$1 mood: 0,$2')
  c = c.replace(/(kind: 'study', minutes: \d+, coin: 0, exp: \d+, electron: \d+, satiety: \d+,)( level: \d+ \})/g, '$1 mood: 0,$2')
  // 追加玩耍任务
  c = c.replace(
    "  { id: 'contest', name: '刷竞赛题', kind: 'study', minutes: 60, coin: 0, exp: 80, electron: 35, satiety: 14, mood: 0, level: 4 }\n]",
    `  { id: 'contest', name: '刷竞赛题', kind: 'study', minutes: 60, coin: 0, exp: 80, electron: 35, satiety: 14, mood: 0, level: 4 },

  // ---- 玩耍（放松心情）
  { id: 'walk', name: '散步', kind: 'play', minutes: 10, coin: 0, exp: 2, electron: 5, satiety: 3, mood: 12, level: 1 },
  { id: 'anime', name: '看动画', kind: 'play', minutes: 20, coin: 0, exp: 0, electron: 0, satiety: 2, mood: 20, level: 1 },
  { id: 'game', name: '打游戏', kind: 'play', minutes: 15, coin: 0, exp: 0, electron: -8, satiety: 3, mood: 14, level: 1 },
  { id: 'draw', name: '画画', kind: 'play', minutes: 25, coin: 0, exp: 3, electron: 6, satiety: 4, mood: 18, level: 2 }`
  )
  fs.writeFileSync(p, c, 'utf8')
}

console.log('shared patched')
