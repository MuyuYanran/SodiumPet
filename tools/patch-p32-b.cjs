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

// ---- stateStore：work 支持 {id, mult}
patch('main/stateStore.ts', [
  [
    `      case 'work':
        result = startJob(this.save, String(payload), now)
        break`,
    `      case 'work': {
        const p = payload as { id?: string; mult?: number } | string | undefined
        const id = typeof p === 'string' ? p : String(p?.id ?? '')
        const mult = typeof p === 'string' ? 1 : Number(p?.mult ?? 1)
        result = startJob(this.save, id, now, mult)
        break
      }`
  ]
])

// ---- Panel：物品加成包含经验；互动倍率滑杆
patch('renderer/src/panel/Panel.tsx', [
  [
    `function effectText(item: Item, flavor: Flavor): string {
  return Object.entries(item.effects)
    .map(([k, v]) => {
      const label = FLAVOR_LABELS[flavor][k as StatKey] ?? k
      return \`\${label} \${v > 0 ? '+' : ''}\${v}\`
    })
    .join(' · ')
}`,
    `function effectText(item: Item, flavor: Flavor): string {
  const parts = Object.entries(item.effects).map(([k, v]) => {
    const label = FLAVOR_LABELS[flavor][k as StatKey] ?? k
    return \`\${label} \${v > 0 ? '+' : ''}\${v}\`
  })
  if (item.exp) parts.push('经验 +' + item.exp)
  return parts.length > 0 ? parts.join(' · ') : '无直接加成'
}`
  ],
  // 倍率状态
  [
    "  const [openInfo, setOpenInfo] = useState<Record<string, boolean>>({})",
    "  const [openInfo, setOpenInfo] = useState<Record<string, boolean>>({})\n  const [jobMult, setJobMult] = useState(1)"
  ],
  // 右侧信息卡数值乘倍率，并加滑杆
  [
    `                  <div className="info-row">
                    <span>花费时间</span>
                    <span>{task.minutes} 分钟</span>
                  </div>`,
    `                  <div className="info-row">
                    <span>花费时间</span>
                    <span>{task.minutes} 分钟</span>
                  </div>
                  <div className="info-row">
                    <span>倍率调整</span>
                    <span className="info-good">×{jobMult}</span>
                  </div>
                  <input
                    type="range"
                    min={1}
                    max={Math.max(1, jobMaxMult(task.level, level))}
                    step={1}
                    value={jobMult}
                    onChange={(e) => setJobMult(Number(e.target.value))}
                  />`
  ],
  // 数值按倍率显示
  [
    `                  <div className="info-head">
                    <span>经验</span>
                    <span className="info-strong">{Math.round(task.exp * mult)}</span>
                  </div>
                  <div className="info-row">
                    <span>{FLAVOR_LABELS[flavor].satiety}消耗</span>
                    <span className="info-warn">−{task.satiety}</span>
                  </div>
                  <div className="info-row">
                    <span>{FLAVOR_LABELS[flavor].electron}消耗</span>
                    <span className="info-warn">−{task.electron}</span>
                  </div>`,
    `                  <div className="info-head">
                    <span>经验</span>
                    <span className="info-strong">{Math.round(task.exp * mult * jobMult)}</span>
                  </div>
                  <div className="info-row">
                    <span>{FLAVOR_LABELS[flavor].satiety}消耗</span>
                    <span className="info-warn">−{task.satiety * jobMult}</span>
                  </div>
                  <div className="info-row">
                    <span>{FLAVOR_LABELS[flavor].electron}消耗</span>
                    <span className="info-warn">−{task.electron * jobMult}</span>
                  </div>`
  ],
  [
    `                  <div className="info-row">
                    <span>金币</span>
                    <span className="money">◆ {Math.round(task.coin * mult)}</span>
                  </div>`,
    `                  <div className="info-row">
                    <span>金币</span>
                    <span className="money">◆ {Math.round(task.coin * mult * jobMult)}</span>
                  </div>`
  ],
  // 开始按钮传倍率
  [
    `                    onClick={() => void call('work', task.id)}`,
    `                    onClick={() => void call('work', { id: task.id, mult: jobMult })}`
  ],
  // 任务切换时重置倍率
  [
    `                  onClick={() => {
                    setKind(k)
                    setTaskId(JOBS.find((j) => j.kind === k)?.id ?? '')
                  }}`,
    `                  onClick={() => {
                    setKind(k)
                    setTaskId(JOBS.find((j) => j.kind === k)?.id ?? '')
                    setJobMult(1)
                  }}`
  ],
  [
    `              <select className="text-input" value={taskId} onChange={(e) => setTaskId(e.target.value)}>`,
    `              <select
                className="text-input"
                value={taskId}
                onChange={(e) => {
                  setTaskId(e.target.value)
                  setJobMult(1)
                }}
              >`
  ],
  // jobMaxMult 导入
  [
    "import { ITEMS, JOBS, levelOf, rewardMultiplier, expProgress } from '../../../shared/petState'",
    "import {\n  ITEMS,\n  JOBS,\n  jobMaxMult,\n  levelOf,\n  rewardMultiplier,\n  expProgress\n} from '../../../shared/petState'"
  ]
])

// ---- Storage：文件袋文案用角色名
patch('renderer/src/storage/Storage.tsx', [
  [
    "  const [ws, setWs] = useState<Array<{ name: string; size: number }>>([])",
    "  const [ws, setWs] = useState<Array<{ name: string; size: number }>>([])\n  const [petName, setPetName] = useState('')"
  ],
  [
    "    void a?.getWs().then(setWs)",
    "    void a?.getWs().then(setWs)\n    void a?.getState().then((s) => setPetName(s.name))\n    const offState = a?.onState((s) => setPetName(s.name))"
  ],
  [
    "      offCfg?.()\n    }\n  }, [])",
    "      offCfg?.()\n      offState?.()\n    }\n  }, [])"
  ],
  [
    `          <span>文件袋（{files.length}）· 把文件拖到小钠身上</span>`,
    `          <span>文件袋（{files.length}）· 把文件拖到{petName || '角色'}身上</span>`
  ]
])

console.log('mult + exp text + storage name patched')
