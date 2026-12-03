const fs = require('node:fs')

const file = process.argv[2]
let src = fs.readFileSync(file, 'utf8')
let changed = []

// 1) 注入 hardenWindow 定义
if (!src.includes('function hardenWindow')) {
  const hook = `/** 统一安全策略：禁新窗口、禁外部导航、禁 webview 挂载、拒绝所有权限申请 */
function hardenWindow(win: BrowserWindow): void {
  const wc = win.webContents
  wc.setWindowOpenHandler(() => ({ action: 'deny' }))
  wc.on('will-navigate', (e, url) => {
    if (!url.startsWith('file://')) e.preventDefault()
  })
  wc.on('will-attach-webview', (e) => e.preventDefault())
  wc.session.setPermissionRequestHandler((_w, _p, cb) => cb(false))
  wc.session.setPermissionCheckHandler(() => false)
}

`
  const anchorIdx = src.indexOf('function sanitizeId')
  if (anchorIdx < 0) {
    console.error('anchor sanitizeId not found')
    process.exit(1)
  }
  src = src.slice(0, anchorIdx) + hook + src.slice(anchorIdx)
  changed.push('hardenWindow defined')
}

// 2) 每处 trustContents(x.webContents) 后补 hardenWindow(x)
if (!src.includes('hardenWindow(mainWindow)')) {
  src = src.replace(
    /trustContents\((\w+)\.webContents\)(?!\n\s*hardenWindow)/g,
    (m, name) => `${m}\n  hardenWindow(${name})`
  )
  changed.push('hardenWindow wired')
}

fs.writeFileSync(file, src, 'utf8')
console.log(changed.join(', ') || 'no change')
console.log('hardenWindow defs=' + (src.match(/function hardenWindow/g) || []).length)
console.log('hardenWindow calls=' + (src.match(/hardenWindow\(\w+\)\n/g) || []).length)
