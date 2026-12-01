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

// ---- Panel：自动购买/作息开关 + 图库分页
patch('renderer/src/panel/Panel.tsx', [
  [
    "  const [photoCat, setPhotoCat] = useState('全部')\n  const [kbList, setKbList]",
    "  const [photoCat, setPhotoCat] = useState('全部')\n  const [photoPage, setPhotoPage] = useState(0)\n  const [kbList, setKbList]"
  ],
  // 设置：自动购买 + 作息（放在视线跟随开关后）
  [
    `            <div className="toggle-row">
              <span>视线跟随鼠标</span>
              <input
                type="checkbox"
                checked={cfg.eyeFollow}
                onChange={(e) => void patchConfig({ eyeFollow: e.target.checked })}
              />
            </div>`,
    `            <div className="toggle-row">
              <span>视线跟随鼠标</span>
              <input
                type="checkbox"
                checked={cfg.eyeFollow}
                onChange={(e) => void patchConfig({ eyeFollow: e.target.checked })}
              />
            </div>
            <div className="toggle-row">
              <span>饿了自动买饭团</span>
              <input
                type="checkbox"
                checked={cfg.autoBuy}
                onChange={(e) => void patchConfig({ autoBuy: e.target.checked })}
              />
            </div>
            <div className="schedule-row">
              <span>睡觉时间</span>
              <input
                type="time"
                className="text-input time-input"
                value={cfg.sleepAt}
                onChange={(e) => void patchConfig({ sleepAt: e.target.value })}
              />
              <span>起床时间</span>
              <input
                type="time"
                className="text-input time-input"
                value={cfg.wakeAt}
                onChange={(e) => void patchConfig({ wakeAt: e.target.value })}
              />
            </div>`
  ],
  // 图库分页：把过滤后的数组换成分页切片
  [
    `            {photos.filter((p) => photoCat === '全部' || p.category === photoCat).length ===
              0 && <div className="empty">这个分类还没有照片</div>}
            <div className="shop-grid">
              {photos
                .filter((p) => photoCat === '全部' || p.category === photoCat)
                .map((p) => (`,
    `            {(() => {
              const filtered = photos.filter((p) => photoCat === '全部' || p.category === photoCat)
              const PAGE = 8
              const pages = Math.max(1, Math.ceil(filtered.length / PAGE))
              const cur = Math.min(photoPage, pages - 1)
              const pageItems = filtered.slice(cur * PAGE, cur * PAGE + PAGE)
              return (
                <>
                  {filtered.length === 0 && <div className="empty">这个分类还没有照片</div>}
                  {pages > 1 && (
                    <div className="pager">
                      <button className="mini" disabled={cur === 0} onClick={() => setPhotoPage(cur - 1)}>
                        上一页
                      </button>
                      <span className="muted">
                        {cur + 1} / {pages}
                      </span>
                      <button
                        className="mini"
                        disabled={cur >= pages - 1}
                        onClick={() => setPhotoPage(cur + 1)}
                      >
                        下一页
                      </button>
                    </div>
                  )}
                  <div className="shop-grid">
                    {pageItems.map((p) => (`
  ],
  // 收尾：map 的闭合需要与 IIFE 配对
  [
    `                </div>
              ))}
            </div>

            <div className="section-title">文件袋 · 把文件拖到小钠身上</div>`,
    `                </div>
                    ))}
                  </div>
                </>
              )
            })()}

            <div className="section-title">文件袋 · 把文件拖到小钠身上</div>`
  ]
])

// ---- Storage：分页 + 工作区
patch('renderer/src/storage/Storage.tsx', [
  [
    "  const [cat, setCat] = useState('全部')",
    "  const [cat, setCat] = useState('全部')\n  const [page, setPage] = useState(0)\n  const [ws, setWs] = useState<Array<{ name: string; size: number }>>([])"
  ],
  [
    "    void a?.getKb().then(setKbList)",
    "    void a?.getKb().then(setKbList)\n    void a?.getWs().then(setWs)"
  ],
  [
    `  const shown = photos.filter((p) => cat === '全部' || p.category === cat)`,
    `  const filtered = photos.filter((p) => cat === '全部' || p.category === cat)
  const PAGE = 12
  const pages = Math.max(1, Math.ceil(filtered.length / PAGE))
  const cur = Math.min(page, pages - 1)
  const shown = filtered.slice(cur * PAGE, cur * PAGE + PAGE)`
  ],
  [
    `        {shown.length === 0 && <div className="empty">还没有照片，用上面的「拍照」或「导入照片」吧</div>}
        <div className="photo-grid">`,
    `        {filtered.length === 0 && <div className="empty">还没有照片，用上面的「拍照」或「导入照片」吧</div>}
        {pages > 1 && (
          <div className="pager">
            <button className="mini" disabled={cur === 0} onClick={() => setPage(cur - 1)}>
              上一页
            </button>
            <span className="muted">
              {cur + 1} / {pages}
            </span>
            <button className="mini" disabled={cur >= pages - 1} onClick={() => setPage(cur + 1)}>
              下一页
            </button>
          </div>
        )}
        <div className="photo-grid">`
  ],
  // 工作区 section（放在知识库之后，组件末尾）
  [
    `        <div className="list">
          {kbList.map((k) => (
            <div className="row" key={k.name}>
              <div className="row-main">
                <div className="row-title">📚 {k.name}</div>
                <div className="row-sub">{k.chars} 字</div>
              </div>
              <button className="mini" onClick={() => void api()?.delKb(k.name).then(setKbList)}>
                删除
              </button>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}`,
    `        <div className="list">
          {kbList.map((k) => (
            <div className="row" key={k.name}>
              <div className="row-main">
                <div className="row-title">📚 {k.name}</div>
                <div className="row-sub">{k.chars} 字</div>
              </div>
              <button className="mini" onClick={() => void api()?.delKb(k.name).then(setKbList)}>
                删除
              </button>
            </div>
          ))}
        </div>
      </section>

      <section className="storage-section">
        <div className="storage-section-head">
          <span>工作区（{ws.length}）· 对话里说「保存 xxx.md」就会写到这里</span>
          <button className="mini" onClick={() => void api()?.openWs()}>
            打开文件夹
          </button>
        </div>
        {ws.length === 0 && <div className="empty">还没有文件</div>}
        <div className="list">
          {ws.map((f) => (
            <div className="row" key={f.name}>
              <div className="row-main">
                <div className="row-title">📄 {f.name}</div>
                <div className="row-sub">{f.size} 字节</div>
              </div>
              <button className="mini" onClick={() => void api()?.delWs(f.name).then(setWs)}>
                删除
              </button>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}`
  ]
])

console.log('pager/settings/ws-ui patched')
