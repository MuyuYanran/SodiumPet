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

// 1) pet 协议允许媒体流（<audio> 必需）
patch('main/index.ts', [
  [
    `      supportFetchAPI: true,`,
    `      supportFetchAPI: true,
      stream: true,`
  ]
])

// 2) 周期表日间白底
patch('renderer/src/detail/Detail.tsx', [
  [
    `              <div className="periodic" style={{ background: periodic.bg }}>`,
    `              <div
                className="periodic"
                style={{
                  background:
                    theme === 'day' && (!periodic.bg || periodic.bg === '#0e1420')
                      ? '#f2f6fc'
                      : periodic.bg
                }}
              >`
  ]
])

// 3) 面板/资料库的人名索引改为当前角色名
patch('renderer/src/panel/Panel.tsx', [
  [
    `              <div className="empty">
                  这里还没有东西，去
                  <span className="link" onClick={() => setTab('shop')}>
                    商店
                  </span>
                  领用一点吧
                </div>`,
    `              <div className="empty">
                这里还没有东西，去
                <span className="link" onClick={() => setTab('shop')}>
                  商店
                </span>
                领用一点吧
              </div>`
  ],
  // 知识库空文案
  [
    `                      <div className="empty">
                        还没有资料。把 .md/.txt 文件拖给小钠，再到「图库 → 文件袋」点「存知识库」。
                      </div>`,
    `                      <div className="empty">
                        还没有资料。把 .md/.txt 文件拖给{state.name}，再到「图库 → 文件袋」点「存知识库」。
                      </div>`
  ]
])
patch('renderer/src/storage/Storage.tsx', [
  [
    `          <div className="empty">把 .md/.txt 拖给小钠，在文件袋里点「存知识库」</div>`,
    `          <div className="empty">把 .md/.txt 拖给{petName || '角色'}，在文件袋里点「存知识库」</div>`
  ]
])

console.log('stream + day periodic + names patched')
