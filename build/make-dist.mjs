/**
 * 生成 Windows 分发包
 *
 * 相对上游的改动：
 *  - 打包后自动调用 trim-package.js 瘦身（locales / LICENSES / 符号）
 *  - 输出到 release/dist/，文件名带架构，便于分发时区分
 *  - 附带一份 DEPLOY.txt，写清数据目录规则与依赖
 */
import fs from 'node:fs'
import path from 'node:path'
import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { createRequire } from 'node:module'

const require = createRequire(import.meta.url)
const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(__dirname, '..')
const RELEASE = path.join(ROOT, 'release')

const targets = process.argv.slice(2).length
  ? process.argv.slice(2)
  : ['x64', 'ia32']

const DIR_MAP = {
  x64: 'win-unpacked',
  ia32: 'win-ia32-unpacked'
}

const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'))

const DEPLOY = `小钠 SodiumPet ${pkg.version} — 部署说明
================================================

一、运行环境
  - Windows 10 1809 及以上（Windows 11 亦可）
  - 无需安装 .NET / VC++ 运行库 / Python，Electron 自带运行时
  - 32 位系统请用 win-ia32 包，64 位系统用 win-x64 包

二、首次运行
  1. 解压到任意目录（避免 Program Files 等需要管理员权限的位置）
  2. 双击 SodiumPet.exe
  3. 若系统提示「Windows 已保护你的电脑」：
     点「更多信息」→「仍要运行」
     （该包未做代码签名，属正常现象）
  4. 若 SmartScreen 持续拦截，可先解除文件锁定：
     PowerShell 执行：
       Get-ChildItem . -Recurse | Unblock-File

三、数据目录
  优先级由高到低：
    1. 环境变量 SODIUM_PET_HOME 指定的目录
    2. 若 exe 旁存在 portable.txt，则强制使用 exe 所在目录（便携模式）
    3. exe 所在目录（默认：解压到哪，data/skins/cache 就生成在哪）
    4. 旧版本存档所在目录（会自动迁移到当前目录，不丢档）
    5. %APPDATA%\\SodiumPet

  想固定数据位置，二选一：
    - 新建一个空文件 portable.txt 放在 exe 旁边
    - 设置用户环境变量 SODIUM_PET_HOME 指向目标目录

四、AI 对话（可选）
  不配置也能运行，只是回复会是内置的几句固定台词。
  配置方式：面板 → 设置 → 模型
    Base URL : https://api.deepseek.com
    模型     : deepseek-chat
    API Key  : 你的密钥（明文保存于 data/llm.json，勿外传该目录）

五、常见问题
  - 点了没反应：可能已有实例在运行（单实例互斥），检查托盘图标
  - 模型不显示：确认 resources/skins 目录完整，未被杀软隔离
  - 想彻底卸载：删除整个解压目录与 data 目录即可，不写注册表
`

let summary = []

for (const arch of targets) {
  const dir = DIR_MAP[arch]
  if (!dir) {
    console.log('skip unknown arch: ' + arch)
    continue
  }
  const src = path.join(RELEASE, dir)
  if (!fs.existsSync(src)) {
    console.log('skip (not packaged): ' + dir)
    continue
  }

  // 1) 瘦身
  execFileSync(process.execPath, [path.join(__dirname, 'trim-package.js'), src], {
    stdio: 'inherit'
  })

  // 2) 写部署说明
  fs.writeFileSync(path.join(src, 'DEPLOY.txt'), DEPLOY, 'utf8')

  // 3) 统计
  const files = []
  const walk = (d) => {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const f = path.join(d, e.name)
      if (e.isDirectory()) walk(f)
      else files.push(f)
    }
  }
  walk(src)
  const bytes = files.reduce((s, f) => s + fs.statSync(f).size, 0)
  summary.push({ arch, dir, files: files.length, mb: +(bytes / 1048576).toFixed(1) })
}

console.log('\n==== 分发包汇总 ====')
for (const s of summary) {
  console.log(`  ${s.arch.padEnd(5)} ${String(s.mb).padStart(7)} MB  ${s.files} 文件  release/${s.dir}`)
}
