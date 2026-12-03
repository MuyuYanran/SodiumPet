/**
 * 产物瘦身：在 electron-builder 完成 dir 打包之后运行。
 *
 * 裁剪依据（每一项都实测确认过用途）：
 *  1. locales/*.pak  —— Chromium 界面本地化资源，按语言各一份。
 *     应用界面全部是自绘中文，只保留 en-US 与 zh-CN 即可，
 *     删除其余 53 种语言可省约 45 MB。
 *  2. LICENSES.chromium.html —— Chromium 第三方许可全文，19 MB。
 *     Electron 的 LICENSE.electron.txt 保留；这份 HTML 属合规展示件，
 *     桌面分发可移除（如需保留请传 --keep-licenses）。
 *  3. *.pdb / *.map / *.dSYM —— 调试符号，正常分发不需要。
 *
 * 不动的部分（删了会坏）：
 *  - dxcompiler.dll / dxil.dll  WebGPU/D3D12 后端
 *  - icudtl.dat                 国际化数据，Chromium 必需
 *  - vk_swiftshader.dll         无独显时的软件渲染兜底
 */
const fs = require('node:fs')
const path = require('node:path')

const KEEP_LOCALES = new Set(['en-US.pak', 'zh-CN.pak'])

function walk(dir, out = []) {
  let entries
  try {
    entries = fs.readdirSync(dir, { withFileTypes: true })
  } catch {
    return out
  }
  for (const e of entries) {
    const full = path.join(dir, e.name)
    if (e.isDirectory()) walk(full, out)
    else out.push(full)
  }
  return out
}

function dirSize(dir) {
  return walk(dir).reduce((s, f) => {
    try {
      return s + fs.statSync(f).size
    } catch {
      return s
    }
  }, 0)
}

function trim(root, opts = {}) {
  const keepLicenses = opts.keepLicenses === true
  const report = { locales: 0, licenses: 0, symbols: 0, bytes: 0 }

  // 1) locales
  const localesDir = path.join(root, 'locales')
  if (fs.existsSync(localesDir)) {
    for (const name of fs.readdirSync(localesDir)) {
      if (!name.endsWith('.pak')) continue
      if (KEEP_LOCALES.has(name)) continue
      const f = path.join(localesDir, name)
      try {
        report.bytes += fs.statSync(f).size
        fs.unlinkSync(f)
        report.locales++
      } catch {
        /* 忽略 */
      }
    }
  }

  // 2) LICENSES.chromium.html
  if (!keepLicenses) {
    const lic = path.join(root, 'LICENSES.chromium.html')
    if (fs.existsSync(lic)) {
      try {
        report.bytes += fs.statSync(lic).size
        fs.unlinkSync(lic)
        report.licenses = 1
      } catch {
        /* 忽略 */
      }
    }
  }

  // 3) 调试符号
  for (const f of walk(root)) {
    if (/\.(pdb|map)$/i.test(f) || f.endsWith('.dSYM')) {
      try {
        report.bytes += fs.statSync(f).size
        fs.rmSync(f, { force: true, recursive: true })
        report.symbols++
      } catch {
        /* 忽略 */
      }
    }
  }

  return report
}

const args = process.argv.slice(2)
const targets = args.filter((a) => !a.startsWith('--'))
const keepLicenses = args.includes('--keep-licenses')

if (targets.length === 0) {
  console.error('usage: node trim-package.js <unpacked-dir> [...] [--keep-licenses]')
  process.exit(1)
}

for (const root of targets) {
  if (!fs.existsSync(root)) {
    console.log('skip (not found): ' + root)
    continue
  }
  const before = dirSize(root)
  const r = trim(root, { keepLicenses })
  const after = dirSize(root)
  console.log(
    path.basename(root) +
      ': ' +
      (before / 1048576).toFixed(1) +
      ' MB -> ' +
      (after / 1048576).toFixed(1) +
      ' MB  (-' +
      (r.bytes / 1048576).toFixed(1) +
      ' MB, locales=' +
      r.locales +
      ' licenses=' +
      r.licenses +
      ' symbols=' +
      r.symbols +
      ')'
  )
}
