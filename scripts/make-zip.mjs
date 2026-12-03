// 把 release/win-unpacked 打成发布用的 win64.zip（根目录直接就是 SodiumPet.exe）。
// 用随依赖带的 7za 生成，离线可用；解压后图标已经是 set-icon.mjs 写好的表情包。
import { spawnSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'))
const src = path.join(root, process.env.PET_OUT_DIR || path.join('release', 'win-unpacked'))
const out = path.join(root, 'release', `SodiumPet-${pkg.version}-win64.zip`)
const seven = path.join(root, 'node_modules', '7zip-bin', 'win', 'x64', '7za.exe')

if (!fs.existsSync(src)) {
  console.error('[zip] 找不到 release/win-unpacked')
  process.exit(1)
}
if (!fs.existsSync(seven)) {
  console.error('[zip] 找不到 7za')
  process.exit(1)
}

if (fs.existsSync(out)) fs.rmSync(out, { force: true })
const r = spawnSync(seven, ['a', '-tzip', '-mx=7', '-mcu=on', out, '*'], { cwd: src, stdio: 'inherit' })
if (r.status !== 0) {
  console.error('[zip] 7za 失败，退出码 ' + r.status)
  process.exit(1)
}
const mb = (fs.statSync(out).size / 1024 / 1024).toFixed(1)
console.log(`[zip] 已生成 ${path.relative(root, out)}（${mb} MB）`)
