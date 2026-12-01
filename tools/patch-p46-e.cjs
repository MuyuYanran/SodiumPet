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

// Panel：MOD 区块接到存档分区末尾（编辑器入口之后）
patch('renderer/src/panel/Panel.tsx', [
  [
    `                    <p className="tips">
                      可以修改物品 / 活动的名字、图标、简介、价格、解锁等级与奖励，并增删条目。
                    </p>`,
    `                    <p className="tips">
                      可以修改物品 / 活动的名字、图标、简介、价格、解锁等级与奖励，并增删条目。
                    </p>

                    <div className="section-title">MOD</div>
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
                      MOD 是 JSON：可新增/覆盖物品与活动（items / jobs），或 removeItems / removeJobs
                      删除条目；添加后重启生效。
                    </p>`
  ]
])

// tray 图标优先用表情包
patch('main/index.ts', [
  [
    `function buildTrayIcon(): NativeImage {`,
    `function buildTrayIcon(): NativeImage {
  try {
    const p = path.join(APP_DIR, 'assets', 'stickers', '1.0.png')
    if (fs.existsSync(p)) return nativeImage.createFromPath(p).resize({ width: 32, height: 32 })
  } catch {
    /* 回落 */
  }`
  ]
])

console.log('mod ui + tray patched')
