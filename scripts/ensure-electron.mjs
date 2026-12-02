// Electron 45 的 npm 包里没有 postinstall 脚本，`npm ci` 之后 node_modules/electron/dist
// 是空的（本机、CI 都一样），electron-builder 打包时会因为找不到 electron 二进制而失败：
//   ENOENT: rename '.../electron.exe' -> '.../SodiumPet.exe'
// 这里在 install 之后兜底跑一次官方的 install.js，把运行时下下来；已经存在就直接跳过。
import { spawnSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const electronDir = path.join(root, 'node_modules', 'electron')
const installScript = path.join(electronDir, 'install.js')

function hasBinary() {
  const dist = path.join(electronDir, 'dist')
  if (!fs.existsSync(dist)) return false
  const names = ['electron.exe', 'electron', 'Electron.app']
  return names.some((n) => fs.existsSync(path.join(dist, n)))
}

if (hasBinary()) {
  process.exit(0)
}
if (!fs.existsSync(installScript)) {
  console.warn('[ensure-electron] 没找到 node_modules/electron/install.js，跳过')
  process.exit(0)
}

console.log('[ensure-electron] Electron 运行时缺失，正在下载…')
const r = spawnSync(process.execPath, [installScript], {
  cwd: electronDir,
  stdio: 'inherit',
  env: process.env
})
if (r.status !== 0) {
  console.warn('[ensure-electron] 下载失败（退出码 ' + r.status + '），打包前请手动执行 node node_modules/electron/install.js')
}
// 不让 postinstall 卡死整个安装流程
process.exit(0)
