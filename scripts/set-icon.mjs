// 给打包出来的 SodiumPet.exe 换图标。
// 为什么要自己干：electron-builder 的 rcedit 需要从 GitHub 下 winCodeSign，
// 国内经常连不上；winCodeSign 里还有 macOS 的符号链接，非管理员解压会失败。
// 这里直接用随仓库带的 rcedit-x64.exe，离线可用。
import { spawnSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const exe = path.join(root, 'release', 'win-unpacked', 'SodiumPet.exe')
const ico = path.join(root, 'assets', 'app.ico')
const rcedit = path.join(root, 'scripts', process.arch === 'ia32' ? 'rcedit-ia32.exe' : 'rcedit-x64.exe')

if (!fs.existsSync(exe)) {
  console.error('[icon] 找不到 release/win-unpacked/SodiumPet.exe，先跑 electron-builder --win dir')
  process.exit(1)
}
if (!fs.existsSync(ico)) {
  console.error('[icon] 找不到 assets/app.ico')
  process.exit(1)
}
if (!fs.existsSync(rcedit)) {
  console.error('[icon] 找不到 rcedit，检查 scripts/ 目录')
  process.exit(1)
}

const before = fs.statSync(exe).size
const r = spawnSync(rcedit, [exe, '--set-icon', ico], { stdio: 'inherit' })
if (r.status !== 0) {
  console.error('[icon] rcedit 失败，退出码 ' + r.status)
  process.exit(1)
}
const after = fs.statSync(exe).size
console.log(`[icon] 已写入 ${path.relative(root, ico)} → ${path.relative(root, exe)}（${before} → ${after} bytes）`)
