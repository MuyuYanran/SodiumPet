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

patch('renderer/src/panel/Panel.tsx', [
  // 每日特价状态与加载
  [
    "  const [kbList, setKbList] = useState<Array<{ name: string; chars: number }>>([])",
    "  const [kbList, setKbList] = useState<Array<{ name: string; chars: number }>>([])\n  const [daily, setDaily] = useState<{ itemId: string; price: number; name: string; origin: number; claimed: boolean } | null>(null)"
  ],
  [
    "    void a?.getKb().then(setKbList)",
    "    void a?.getKb().then(setKbList)\n    void a?.getDailySpecial().then(setDaily)"
  ],
  // 商店页每日横幅（插在 chips 之前）
  [
    `        {tab === 'shop' && (
          <>
            <div className="chips">`,
    `        {tab === 'shop' && (
          <>
            {daily && (
              <div className="daily-banner">
                <div className="daily-main">
                  <div className="daily-title">今日特价 · {daily.name}</div>
                  <div className="daily-sub">
                    <span className="strike">原价 ◆{daily.origin}</span>
                    <span className="price">特价 ◆{daily.price}</span>
                  </div>
                </div>
                <div className="daily-actions">
                  <button
                    className="mini"
                    onClick={() => {
                      void api()?.buyDailySpecial().then((r) => {
                        if (r) setToast(r.message)
                        window.setTimeout(() => setToast(''), 1600)
                      })
                    }}
                  >
                    领用特价
                  </button>
                  <button
                    className="mini"
                    disabled={daily.claimed}
                    onClick={() => {
                      void api()?.claimDailyGift().then((r) => {
                        if (r) {
                          setToast(r.message)
                          setDaily((d) => (d ? { ...d, claimed: true } : d))
                        }
                        window.setTimeout(() => setToast(''), 1600)
                      })
                    }}
                  >
                    {daily.claimed ? '礼包已领' : '每日礼包'}
                  </button>
                </div>
              </div>
            )}
            <div className="chips">`
  ],
  // 设置：视线跟随开关（放在夜间模式后面）
  [
    `            <div className="toggle-row">
              <span>夜间模式</span>`,
    `            <div className="toggle-row">
              <span>视线跟随鼠标</span>
              <input
                type="checkbox"
                checked={cfg.eyeFollow}
                onChange={(e) => void patchConfig({ eyeFollow: e.target.checked })}
              />
            </div>
            <div className="toggle-row">
              <span>夜间模式</span>`
  ],
  // 图库页：大窗口按钮
  [
    `                <button className="mini" onClick={() => void api()?.importPhotos()}>
                  导入照片
                </button>`,
    `                <button className="mini" onClick={() => void api()?.importPhotos()}>
                  导入照片
                </button>
                <button className="mini" onClick={() => api()?.openStorage()}>
                  大窗口
                </button>`
  ]
])

console.log('panel rich patched')
