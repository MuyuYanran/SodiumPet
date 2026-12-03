/**
 * 安全回归自检
 *
 * 用「实际执行」而不是「读代码」来验证修复：
 *  1. 路径穿越：把 ../ 各种变形喂给 pathGuard，必须全部被拒
 *  2. 前缀绕过：验证 files-evil 这类同级目录不会被误放行
 *  3. 真实删除测试：在临时目录构造陷阱，确认不会误删外部文件
 *  4. 产物检查：app.asar 内不得含 node_modules、不得含 .node 原生模块
 *  5. 窗口配置检查：编译产物中不得出现 webSecurity: false
 */
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'

const require = createRequire(import.meta.url)
const __dirname = path.dirname(fileURLToPath(import.meta.url))

const ROOT = path.resolve(__dirname, '..')
let pass = 0
let fail = 0
const failures = []

function ok(name, cond, detail) {
  if (cond) {
    pass++
    console.log('  PASS  ' + name)
  } else {
    fail++
    failures.push(name + (detail ? ' :: ' + detail : ''))
    console.log('  FAIL  ' + name + (detail ? '  (' + detail + ')' : ''))
  }
}

// ---------------------------------------------------------------- 1. pathGuard
console.log('\n[1] pathGuard 路径穿越防护')
const guardPath = path.join(ROOT, 'out', 'main', 'pathGuard.js')
if (!fs.existsSync(guardPath)) {
  console.log('  SKIP  未找到编译产物 out/main/pathGuard.js，请先 npm run build:main')
  fail++
  failures.push('pathGuard.js missing')
} else {
  const guard = require(guardPath)
  const base = 'C:\\app\\data\\files'

  const attacks = [
    '..\\..\\Windows\\System32\\evil.dll',
    '../../etc/passwd',
    '..\\..\\..\\..\\boot.ini',
    'sub\\..\\..\\escape.txt',
    'C:\\Windows\\System32\\cmd.exe',
    '\\\\server\\share\\x.txt',
    '/etc/shadow',
    'a\u0000b.txt',
    ''
  ]
  for (const a of attacks) {
    ok('拒绝 ' + JSON.stringify(a).slice(0, 46), guard.resolveUnder(base, a) === null)
  }

  // 正常用例必须放行
  const legal = ['photo.png', 'sub/photo.png', 'a-b_c.txt']
  for (const l of legal) {
    const r = guard.resolveUnder(base, l)
    ok('放行 ' + l, typeof r === 'string' && r.startsWith(base))
  }

  // 前缀绕过：files-evil 不在 files 内
  ok('拒绝同级前缀绕过 files-evil', guard.resolveUnder(base, '..\\files-evil\\x.txt') === null)
  ok('isInsideStrict 拒绝 files-evil', guard.isInsideStrict(base, 'C:\\app\\data\\files-evil\\x.txt') === false)
  ok('isInsideStrict 接受子路径', guard.isInsideStrict(base, 'C:\\app\\data\\files\\a.png') === true)

  // safeFileName
  ok('safeFileName 去掉路径', guard.safeFileName('..\\..\\x.png') === 'x.png')
  ok('safeFileName 保留中文', guard.safeFileName('小钠.png') === '小钠.png')
  ok('safeFileName 处理 CON', guard.safeFileName('CON') === '_CON')
  ok('safeFileName 清洗非法字符', !/[<>:"|?*]/.test(guard.safeFileName('a<b>c:d"e|f?g*h.png')))

  // canDeleteUnder
  ok('canDeleteUnder 拒绝目录自身', guard.canDeleteUnder(base, base) === false)
  ok('canDeleteUnder 拒绝外部', guard.canDeleteUnder(base, 'C:\\app\\data\\other\\x') === false)
  ok('canDeleteUnder 接受内部', guard.canDeleteUnder(base, 'C:\\app\\data\\files\\x') === true)
}

// ---------------------------------------------------------------- 2. 真实删除
console.log('\n[2] 真实文件系统删除隔离')
{
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'spguard-'))
  const filesDir = path.join(tmp, 'files')
  fs.mkdirSync(filesDir, { recursive: true })
  const victim = path.join(tmp, 'IMPORTANT.txt')
  fs.writeFileSync(victim, 'must survive')

  if (fs.existsSync(guardPath)) {
    const guard = require(guardPath)
    // 模拟恶意请求：试图删除上级目录的 IMPORTANT.txt
    const target = guard.resolveUnder(filesDir, '..\\IMPORTANT.txt')
    ok('恶意路径被解析为 null', target === null)
    if (target) {
      if (guard.canDeleteUnder(filesDir, target)) fs.rmSync(target, { force: true })
    }
    ok('受害文件未被删除', fs.existsSync(victim))

    // 正常删除仍然可用
    const legit = path.join(filesDir, 'a.txt')
    fs.writeFileSync(legit, 'x')
    const lt = guard.resolveUnder(filesDir, 'a.txt')
    ok('合法文件可解析', lt === path.resolve(legit))
    if (lt && guard.canDeleteUnder(filesDir, lt)) fs.rmSync(lt, { force: true })
    ok('合法删除生效', !fs.existsSync(legit))
  }
  fs.rmSync(tmp, { recursive: true, force: true })
}

// ---------------------------------------------------------------- 3. 产物检查
console.log('\n[3] 打包产物内容检查')
{
  const asar = path.join(ROOT, 'release', 'win-unpacked', 'resources', 'app.asar')
  if (!fs.existsSync(asar)) {
    console.log('  SKIP  尚未打包（release/win-unpacked 不存在）')
  } else {
    const size = fs.statSync(asar).size
    ok('app.asar < 5 MB（剔除 node_modules）', size < 5 * 1024 * 1024, size + ' B')

    // 解析 asar 头，确认无 node_modules
    const fd = fs.openSync(asar, 'r')
    const head = Buffer.alloc(16)
    fs.readSync(fd, head, 0, 16, 0)
    const jsonLen = head.readUInt32LE(12)
    const jb = Buffer.alloc(jsonLen)
    fs.readSync(fd, jb, 0, jsonLen, 16)
    const header = JSON.parse(jb.toString('utf8'))
    fs.closeSync(fd)
    ok('asar 内无 node_modules', !header.files.node_modules)
    ok('asar 内有 out/', !!header.files.out)
    ok('asar 内无 assets/（已移到 extraResources）', !header.files.assets)
  }
}

// ---------------------------------------------------------------- 4. 编译产物安全
console.log('\n[4] 编译产物安全配置')
{
  const mainJs = path.join(ROOT, 'out', 'main', 'index.js')
  if (!fs.existsSync(mainJs)) {
    console.log('  SKIP  未编译')
  } else {
    const t = fs.readFileSync(mainJs, 'utf8')
    ok('无 webSecurity: false', !t.includes('webSecurity: false'))
    ok('无 nodeIntegration: true', !t.includes('nodeIntegration: true'))
    ok('全部 windowOpen 被拒', t.includes('setWindowOpenHandler'))
    ok('IPC 来源校验已接入', t.includes('guardedHandle') || t.includes('isTrustedEvent'))
    ok('协议扩展名白名单存在', t.includes('HOST_EXT_ALLOW') || t.includes('isAllowedForHost'))
  }

  const html = path.join(ROOT, 'out', 'renderer', 'index.html')
  if (fs.existsSync(html)) {
    const h = fs.readFileSync(html, 'utf8')
    ok('CSP 含 object-src none', /object-src\s+'none'/.test(h))
    ok('CSP 含 base-uri none', /base-uri\s+'none'/.test(h))
    ok('CSP 含 frame-src none', /frame-src\s+'none'/.test(h))
  }
}

// ---------------------------------------------------------------- 汇总
console.log('\n========================================')
console.log('  通过 ' + pass + ' / 失败 ' + fail)
if (fail > 0) {
  console.log('  失败项:')
  for (const f of failures) console.log('    - ' + f)
  process.exit(1)
}
console.log('  全部安全回归通过')
