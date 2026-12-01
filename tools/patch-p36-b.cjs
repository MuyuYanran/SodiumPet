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

// Panel：用 Icon 组件渲染商店/投喂图标
patch('renderer/src/panel/Panel.tsx', [
  [
    "import { api } from '../api'",
    "import { api } from '../api'\nimport { Icon } from '../ui/Icon'"
  ],
  [
    `                          <div className="card-name">
                            <span className="card-icon">{itemIcon(item)}</span>
                            {itemName(item)}
                          </div>`,
    `                          <div className="card-name">
                            <Icon value={item.icon} className="card-icon" />
                            {itemName(item)}
                          </div>`
  ],
  [
    `                    <div className="card-name">
                      <span className="card-icon">{itemIcon(item)}</span>
                      {itemName(item)} <span className="count">×{state.inventory[item.id]}</span>
                    </div>`,
    `                    <div className="card-name">
                      <Icon value={item.icon} className="card-icon" />
                      {itemName(item)} <span className="count">×{state.inventory[item.id]}</span>
                    </div>`
  ],
  // 图标列在互动页
  [
    `                <div className="illus-name">
                  {task ? (task.icon ? task.icon + ' ' : '') + jobName(task.id) : '—'}
                </div>`,
    `                <div className="illus-name">
                  <Icon value={task?.icon} className="card-icon" />
                  {task ? jobName(task.id) : '—'}
                </div>`
  ]
])

// Editor：图标选择器（emoji 预设 + 图片导入）
patch('renderer/src/editor/Editor.tsx', [
  [
    "import '../panel/panel.css'",
    "import { Icon } from '../ui/Icon'\nimport '../panel/panel.css'"
  ],
  [
    `              <div className="field">
                <span>图标</span>
                <input
                  className="text-input"
                  value={String(draft.icon ?? '')}
                  onChange={(e) => setField('icon', e.target.value)}
                />
              </div>`,
    `              <div className="field">
                <span>图标</span>
                <div className="icon-picked">
                  <Icon value={String(draft.icon ?? '')} className="icon-preview" />
                  <button
                    className="mini"
                    onClick={() => {
                      void api()
                        ?.importIcon()
                        .then((v) => {
                          if (v) setField('icon', v)
                        })
                    }}
                  >
                    导入图片
                  </button>
                </div>
              </div>
              <div className="icon-grid">
                {EMOJI_PRESETS.map((e) => (
                  <button key={e} className="emoji-cell" onClick={() => setField('icon', e)}>
                    {e}
                  </button>
                ))}
              </div>`
  ],
  // 预设 emoji 常量
  [
    "type Tab = 'item' | 'job'",
    `type Tab = 'item' | 'job'

const EMOJI_PRESETS = [
  '🍞','🍙','🍱','🍜','🍰','🍗','🥤','🧋','☕','💧',
  '🧪','⚗️','🧫','🔬','🧬','🫧','🔥','❄️','⚡','💎',
  '🟦','🟪','🔷','🧂','🛢️','🧴','💊','🧽','📄','🔖',
  '📏','📗','📘','📙','📕','📚','📖','🧠','📓','🍂',
  '💠','🧵','✏️','📝','🎇','🎁','🧩','🏷️','🧹','🗄️',
  '🪣','⚙️','🛠️','🎮','📺','🎨','🚶','🙋','🏅','✨'
]`
  ]
])

console.log('icon component + picker patched')
