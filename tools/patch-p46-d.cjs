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

// Panel：状态 + 加载 + 设置页 MOD 区块
patch('renderer/src/panel/Panel.tsx', [
  [
    "  const [setQuery, setSetQuery] = useState('')",
    "  const [setQuery, setSetQuery] = useState('')\n  const [mods, setMods] = useState<string[]>([])"
  ],
  [
    "    const offCatalog = a?.onCatalogChanged(() => window.location.reload())",
    "    const offCatalog = a?.onCatalogChanged(() => window.location.reload())\n    void a?.getMods().then(setMods)"
  ],
  [
    `                    <div className="section-title">知识库</div>`,
    `                    <div className="section-title">MOD</div>
                    <div className="new-profile">
                      <button
                        className="mini"
                        onClick={() => {
                          void api()?.addMod().then((r) => {
                            if (r) {
                              setMods(r.mods)
                              setToast(r.message)
                              window.setTimeout(() => setToast(''), 2200)
                            }
                          })
                        }}
                      >
                        添加 MOD
                      </button>
                    </div>
                    <div className="list">
                      {mods.length === 0 && <div className="empty">还没有装 MOD</div>}
                      {mods.map((m) => (
                        <div className="row" key={m}>
                          <div className="row-main">
                            <div className="row-title">🧩 {m}</div>
                          </div>
                          <button
                            className="mini"
                            onClick={() => void api()?.removeMod(m).then(setMods)}
                          >
                            删除
                          </button>
                        </div>
                      ))}
                    </div>
                    <p className="tips">
                      MOD 是 JSON 文件：可以新增/覆盖物品与活动（items / jobs），或用 removeItems / removeJobs
                      删除条目。放进去后重启生效。
                    </p>

                    <div className="section-title">知识库</div>`
  ]
])

// main：窗口与托盘图标使用表情包
patch('main/index.ts', [
  [
    `function createWindow(): void {`,
    `function appIcon(): NativeImage | undefined {
  try {
    const p = path.join(APP_DIR, 'assets', 'stickers', '1.0.png')
    if (fs.existsSync(p)) return nativeImage.createFromPath(p).resize({ width: 256, height: 256 })
  } catch {
    /* 忽略 */
  }
  return undefined
}

function createWindow(): void {`
  ]
])

console.log('mod ui + icon helper patched')
