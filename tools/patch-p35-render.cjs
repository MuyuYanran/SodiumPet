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

// 接口加 nameNormal
patch('shared/petState.ts', [
  [
    `  icon?: string
  name: string`,
    `  icon?: string
  name: string
  /** 普通桌宠风格的名字（导入角色 / 普通文本模式用） */
  nameNormal?: string`
  ]
])

// renderer 启动时应用 catalog
patch('renderer/src/main.tsx', [
  [
    "import './style.css'",
    "import { applyCatalog } from '../../shared/catalog'\nimport './style.css'"
  ],
  [
    `createRoot(document.getElementById('root')!).render(<React.StrictMode>{pick()}</React.StrictMode>)`,
    `async function boot(): Promise<void> {
  try {
    const r = await fetch('pet://data/catalog.json')
    if (r.ok) applyCatalog(await r.json())
  } catch {
    /* 没有自定义目录就用内置数据 */
  }
  createRoot(document.getElementById('root')!).render(
    <React.StrictMode>{pick()}</React.StrictMode>
  )
}

void boot()`
  ]
])

// Panel / Detail：名字优先用 nameNormal；图标渲染；简介展示
patch('renderer/src/panel/Panel.tsx', [
  [
    `  const itemName = (i: Item): string => (flavor === 'normal' ? (NORMAL_ITEM_NAMES[i.id] ?? i.name) : i.name)`,
    `  const itemName = (i: Item): string =>
    flavor === 'normal' ? (i.nameNormal ?? NORMAL_ITEM_NAMES[i.id] ?? i.name) : i.name
  const itemDesc = (i: Item): string =>
    flavor === 'normal' ? (i.descNormal ?? i.desc) : i.desc
  const itemIcon = (i: Item): string => i.icon ?? ''`
  ],
  [
    `  const jobName = (id: string): string => {
    const base = JOBS.find((j) => j.id === id)?.name ?? id
    return flavor === 'normal' ? (NORMAL_JOB_NAMES[id] ?? base) : base
  }`,
    `  const jobName = (id: string): string => {
    const j = JOBS.find((x) => x.id === id)
    const fallback = j?.name ?? id
    if (flavor !== 'normal') return fallback
    return j?.nameNormal ?? NORMAL_JOB_NAMES[id] ?? fallback
  }
  const jobIcon = (id: string): string => JOBS.find((x) => x.id === id)?.icon ?? ''
  const jobDesc = (id: string): string => {
    const j = JOBS.find((x) => x.id === id)
    if (!j) return ''
    return flavor === 'normal' ? (j.descNormal ?? j.desc ?? '') : (j.desc ?? '')
  }`
  ],
  // 商店卡片：图标 + 名称 + 简介
  [
    `                          <div className="card-name">{itemName(item)}</div>
                          {openInfo[item.id] && (
                            <div className="card-effect">{effectText(item, flavor)}</div>
                          )}`,
    `                          <div className="card-name">
                            <span className="card-icon">{itemIcon(item)}</span>
                            {itemName(item)}
                          </div>
                          {openInfo[item.id] && (
                            <>
                              <div className="card-effect">{effectText(item, flavor)}</div>
                              <div className="card-desc">{itemDesc(item)}</div>
                            </>
                          )}`
  ],
  // 投喂卡片：图标 + 简介
  [
    `                    <div className="card-name">
                      {itemName(item)} <span className="count">×{state.inventory[item.id]}</span>
                    </div>
                    <div className="card-effect">{effectText(item, flavor)}</div>`,
    `                    <div className="card-name">
                      <span className="card-icon">{itemIcon(item)}</span>
                      {itemName(item)} <span className="count">×{state.inventory[item.id]}</span>
                    </div>
                    <div className="card-effect">{effectText(item, flavor)}</div>
                    <div className="card-desc">{itemDesc(item)}</div>`
  ],
  // 互动下拉：图标
  [
    `                    {jobName(j.id)}
                    {level < j.level ? '（需 Lv.' + j.level + '）' : ''}`,
    `                    {(j.icon ? j.icon + ' ' : '') + jobName(j.id)}
                    {level < j.level ? '（需 Lv.' + j.level + '）' : ''}`
  ],
  // 互动页大标题：图标 + 简介
  [
    `              <div className="illus">
                <div className="illus-name">{task ? jobName(task.id) : '—'}</div>
                <div className="illus-lv">Lv.{level}</div>
              </div>`,
    `              <div className="illus">
                <div className="illus-name">
                  {task ? (task.icon ? task.icon + ' ' : '') + jobName(task.id) : '—'}
                </div>
                {task && <div className="illus-desc">{jobDesc(task.id)}</div>}
                <div className="illus-lv">Lv.{level}</div>
              </div>`
  ],
  // 详情窗口也用 nameNormal
  // （Detail 单独处理）
  // 设置：新增编辑模式入口
  [
    `                <div className="section-title" id="sec-role">角色 · Live2D</div>`,
    `                <div className="section-title" id="sec-role">角色 · Live2D</div>`
  ]
])

console.log('catalog render patched')
