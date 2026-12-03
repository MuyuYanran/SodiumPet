// 打包后给 SodiumPet.exe 写「图标 + 版本信息」。
// 为什么要自己做：electron-builder 的 rcedit 需要从 GitHub 下 winCodeSign，
// 国内经常连不上；winCodeSign 里还有 macOS 的符号链接，非管理员解压会失败。
// 这里直接用随仓库带的 rcedit-x64.exe，离线可用。
import { spawnSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'))
const version = pkg.version
const exe = path.join(root, process.env.PET_OUT_DIR || path.join('release', 'win-unpacked'), 'SodiumPet.exe')
const ico = path.join(root, 'assets', 'app.ico')
const rcedit = path.join(root, 'scripts', process.arch === 'ia32' ? 'rcedit-ia32.exe' : 'rcedit-x64.exe')

if (!fs.existsSync(exe)) {
  console.error('[exe-meta] 找不到 release/win-unpacked/SodiumPet.exe，先跑 electron-builder --win dir')
  process.exit(1)
}
if (!fs.existsSync(ico)) {
  console.error('[exe-meta] 找不到 assets/app.ico')
  process.exit(1)
}
if (!fs.existsSync(rcedit)) {
  console.error('[exe-meta] 找不到 rcedit，检查 scripts/ 目录')
  process.exit(1)
}

const before = fs.statSync(exe).size
const r = spawnSync(
  rcedit,
  [
    exe,
    '--set-icon', ico,
    '--set-version-string', 'FileDescription', '小钠 · 化学元素拟人桌宠',
    '--set-version-string', 'ProductName', 'SodiumPet',
    '--set-version-string', 'CompanyName', 'EL-Cross-Lab',
    '--set-version-string', 'LegalCopyright', 'Copyright © 2026 EL-Cross-Lab',
    '--set-version-string', 'InternalName', 'SodiumPet',
    '--set-version-string', 'OriginalFilename', 'SodiumPet.exe',
    '--set-file-version', version,
    '--set-product-version', version
  ],
  { stdio: 'inherit' }
)
if (r.status !== 0) {
  console.error('[exe-meta] rcedit 失败，退出码 ' + r.status)
  process.exit(1)
}
const after = fs.statSync(exe).size
console.log(`[exe-meta] 已写入图标 + 版本信息 v${version}（${before} → ${after} bytes）`)
