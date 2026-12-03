/**
 * 把主进程 index.ts 中的裸 ipcMain.handle / ipcMain.on
 * 统一替换为带来源校验的 guardedHandle / guardedOn。
 * 幂等：重复运行不会二次替换。
 */
const fs = require('node:fs')
const path = require('node:path')

const file = process.argv[2]
if (!file) {
  console.error('usage: node apply-ipc-guard.js <index.ts>')
  process.exit(1)
}

let src = fs.readFileSync(file, 'utf8')
const before = {
  handle: (src.match(/ipcMain\.handle\(/g) || []).length,
  on: (src.match(/ipcMain\.on\(/g) || []).length
}

// 1) ipcMain.handle('ch', ...) -> guardedHandle(ipcMain, 'ch', ...)
src = src.replace(/ipcMain\.handle\(/g, 'guardedHandle(ipcMain, ')
// 2) ipcMain.on('ch', ...) -> guardedOn(ipcMain, 'ch', ...)
src = src.replace(/ipcMain\.on\(/g, 'guardedOn(ipcMain, ')

// 3) 注入 import（若尚未存在）
if (!src.includes("from './ipcGuard'")) {
  const anchor = "import { chatEffect, suggestions } from '../shared/dialogue'"
  if (!src.includes(anchor)) {
    console.error('anchor not found, abort')
    process.exit(1)
  }
  src = src.replace(
    anchor,
    anchor + "\nimport { guardedHandle, guardedOn, trustContents } from './ipcGuard'"
  )
}

// 4) 在 BrowserWindow 创建后登记受信 webContents
//    所有窗口的 preload 都走 ../preload/index.js，统一在 did-finish-load 登记更稳妥，
//    但 IPC 可能在页面加载早期就调用，因此在构造处同步登记。
if (!src.includes('trustContents(')) {
  // 在每个 new BrowserWindow({...}) 赋值语句之后插入登记
  const re = /(\b(?:mainWindow|panelWindow|bubbleWindow|editorWindow|detailWindow|menuWindow|chatBar|lyricWindow|musicWindow)\s*=\s*new BrowserWindow\(\{[\s\S]*?\n\s*\}\)\n)/g
  let hits = 0
  src = src.replace(re, (m) => {
    hits++
    const name = m.match(/^\s*(\w+)\s*=/)[1]
    return m + `  trustContents(${name}.webContents)\n`
  })
  console.log('trustContents 插入点: ' + hits)
}

fs.writeFileSync(file, src, 'utf8')

const after = {
  handle: (src.match(/guardedHandle\(ipcMain,/g) || []).length,
  on: (src.match(/guardedOn\(ipcMain,/g) || []).length,
  rawHandle: (src.match(/ipcMain\.handle\(/g) || []).length,
  rawOn: (src.match(/ipcMain\.on\(/g) || []).length
}
console.log('before  : handle=' + before.handle + ' on=' + before.on)
console.log('after   : guardedHandle=' + after.handle + ' guardedOn=' + after.on)
console.log('remaining raw: handle=' + after.rawHandle + ' on=' + after.rawOn)
