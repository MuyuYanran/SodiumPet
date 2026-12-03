/**
 * 路径安全回归测试
 *
 * 运行：npm run test:path
 *
 * 设计原则：不只读代码，而是把真实攻击串喂给 pathGuard 并断言结果；
 * 其中一组会在临时目录构造"受害文件"，验证恶意删除确实不会越界。
 */
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { createRequire } from 'node:module'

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

const guardPath = path.join(ROOT, 'out', 'main', 'pathGuard.js')
if (!fs.existsSync(guardPath)) {
  console.error('[test] 找不到 out/main/pathGuard.js，请先 npm run build:main')
  process.exit(1)
}
const guard = require(guardPath)

// ---------------------------------------------------------------- 1. 拒绝穿越
console.log('\n[1] 路径穿越必须全部拒绝')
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
  ok('拒绝 ' + JSON.stringify(a), guard.resolveUnder(base, a) === null)
}

// ---------------------------------------------------------------- 2. 正常放行
console.log('\n[2] 合法路径必须放行')
for (const l of ['photo.png', 'sub/photo.png', 'a-b_c.txt']) {
  const r = guard.resolveUnder(base, l)
  ok('放行 ' + l, typeof r === 'string' && r.startsWith(base))
}

// ---------------------------------------------------------------- 3. 前缀绕过
console.log('\n[3] 同级同前缀目录不得被误放行')
ok('files-evil 被拒', guard.resolveUnder(base, '..\\files-evil\\x.txt') === null)
ok('isInsideStrict 拒绝 files-evil', guard.isInsideStrict(base, 'C:\\app\\data\\files-evil\\x.txt') === false)
ok('isInsideStrict 接受子路径', guard.isInsideStrict(base, 'C:\\app\\data\\files\\a.png') === true)

// ---------------------------------------------------------------- 4. 文件名清洗
console.log('\n[4] safeFileName 清洗 Windows 非法名')
ok('去掉路径', guard.safeFileName('..\\..\\x.png') === 'x.png')
ok('保留中文', guard.safeFileName('小钠.png') === '小钠.png')
ok('处理保留名 CON', guard.safeFileName('CON') === '_CON')
ok('清洗非法字符', !/[<>:"|?*]/.test(guard.safeFileName('a<b>c:d"e|f?g*h.png')))

// ---------------------------------------------------------------- 5. 删除边界
console.log('\n[5] canDeleteUnder 边界')
ok('拒绝目录自身', guard.canDeleteUnder(base, base) === false)
ok('拒绝外部路径', guard.canDeleteUnder(base, 'C:\\app\\data\\other\\x') === false)
ok('接受内部文件', guard.canDeleteUnder(base, 'C:\\app\\data\\files\\x') === true)

// ---------------------------------------------------------------- 6. 真实删除隔离
console.log('\n[6] 真实文件系统删除隔离')
{
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'sp-guard-'))
  const filesDir = path.join(tmp, 'files')
  fs.mkdirSync(filesDir, { recursive: true })
  const victim = path.join(tmp, 'IMPORTANT.txt')
  fs.writeFileSync(victim, 'must survive')

  // 模拟恶意请求：试图删除上级目录的 IMPORTANT.txt
  const target = guard.resolveUnder(filesDir, '..\\IMPORTANT.txt')
  ok('恶意路径解析为 null', target === null)
  if (target && guard.canDeleteUnder(filesDir, target)) fs.rmSync(target, { force: true })
  ok('受害文件未被删除', fs.existsSync(victim))

  // 正常删除仍可用
  const legit = path.join(filesDir, 'a.txt')
  fs.writeFileSync(legit, 'x')
  const lt = guard.resolveUnder(filesDir, 'a.txt')
  ok('合法文件可解析', lt === path.resolve(legit))
  if (lt && guard.canDeleteUnder(filesDir, lt)) fs.rmSync(lt, { force: true })
  ok('合法删除生效', !fs.existsSync(legit))

  fs.rmSync(tmp, { recursive: true, force: true })
}

// ---------------------------------------------------------------- 汇总
console.log('\n========================================')
console.log('  通过 ' + pass + ' / 失败 ' + fail)
if (fail > 0) {
  console.log('  失败项:')
  for (const f of failures) console.log('    - ' + f)
  process.exit(1)
}
console.log('  路径安全回归全部通过')
