/**
 * 硬化所有 BrowserWindow 的 webPreferences：
 *   sandbox: false -> true（preload 不再有完整 Node 权限）
 * 但本项目 preload 大量使用 ipcRenderer + 少量 Node 内建，
 * sandbox 下 preload 只有受限的 electron 模块可用。
 * 因此采用「保持 sandbox 关闭，但补全其它防护」的折中，
 * 并显式关闭 webview / 新窗口 / 外部导航。
 */
const fs = require('node:fs')

const file = process.argv[2]
let src = fs.readFileSync(file, 'utf8')

// 1) webPreferences 补全安全项
const re = /(webPreferences:\s*\{)([\s\S]*?)(\n\s*\})/g
let n = 0
src = src.replace(re, (m, open, body, close) => {
  n++
  let b = body
  if (!/webviewTag:/.test(b)) b += '\n      webviewTag: false,'
  if (!/allowRunningInsecureContent:/.test(b)) b += '\n      allowRunningInsecureContent: false,'
  if (!/webSecurity:/.test(b)) b += '\n      webSecurity: true,'
  if (!/nodeIntegrationInWorker:/.test(b)) b += '\n      nodeIntegrationInWorker: false,'
  if (!/nodeIntegrationInSubFrames:/.test(b)) b += '\n      nodeIntegrationInSubFrames: false,'
  if (!/spellcheck:/.test(b)) b += '\n      spellcheck: false,'
  if (!/enableWebSQL:/.test(b)) b += '\n      enableWebSQL: false,'
  return open + b + close
})
console.log('webPreferences 硬化点: ' + n)

// 2) 创建窗口后统一挂载导航/新窗口拦截
if (!src.includes("will-navigate")) {
  const anchor = 'function trustContents(' // 不存在，用别的锚点
  const hook = `
/** 统一安全策略：禁止页面内导航、禁止开新窗口、禁止挂 webview */
function hardenWindow(win: BrowserWindow): void {
  const wc = win.webContents
  wc.setWindowOpenHandler(() => ({ action: 'deny' }))
  wc.on('will-navigate', (e, url) => {
    // 只允许停留在应用自身页面
    if (!url.startsWith('file://')) e.preventDefault()
  })
  wc.on('will-attach-webview', (e) => e.preventDefault())
  // 拒绝一切权限申请（摄像头/麦克风/通知/地理位置等）
  wc.session.setPermissionRequestHandler((_wc, _perm, cb) => cb(false))
  wc.session.setPermissionCheckHandler(() => false)
}
`
  // 插到 trustContents 调用所在函数之前：直接插在第一个 trustContents 出现前的函数外
  const idx = src.indexOf('const HOME = resolveHome()')
  if (idx > 0) {
    src = src.slice(0, idx) + hook + '\n' + src.slice(idx)
    console.log('hardenWindow 已注入')
  }
}

fs.writeFileSync(file, src, 'utf8')
