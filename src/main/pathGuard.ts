/**
 * 路径安全层 —— 修复原项目所有路径穿越缺陷
 *
 * 原项目的问题：
 *  1. mediaStore.removeFile(name) 直接 path.join 后 fs.rmSync → 可删任意文件
 *  2. KnowledgeBase.remove(name) 直接 path.join 后 fs.rmSync → 可删任意文件
 *  3. files:open / kb:add 用 target.startsWith(dir) 校验
 *     → "…\files-evil\x" 也能通过前缀比较
 *  4. music.dir 来自可写 config，作为协议 root 直接服务文件
 *
 * 本模块提供唯一可信的路径校验入口。
 */
import * as fs from 'node:fs'
import * as path from 'node:path'

/** 判定 target 是否真在 root 之内（含 root 本身视为合法） */
export function isInsideStrict(root: string, target: string): boolean {
  const r = path.resolve(root)
  const t = path.resolve(target)
  const rel = path.relative(r, t)
  // rel 为空表示同一路径；以 .. 开头或为绝对路径表示逃逸
  if (rel === '') return true
  if (rel.startsWith('..')) return false
  if (path.isAbsolute(rel)) return false
  return true
}

/**
 * 把「用户提交的相对名」安全地解析到 base 目录下的绝对路径。
 * 越界、含 NUL、含绝对路径、含盘符一律返回 null。
 */
export function resolveUnder(base: string, rel: string): string | null {
  if (typeof rel !== 'string') return null
  if (rel.length === 0 || rel.length > 1024) return null
  if (rel.includes('\0')) return null
  // 拒绝绝对路径与盘符（Windows 下 path.isAbsolute 认 C:\ 与 \\server）
  if (path.isAbsolute(rel)) return null
  if (/^[a-zA-Z]:/.test(rel)) return null
  // 拒绝一切向上跳转（允许子目录，不允许 ..）
  if (rel.split(/[\\/]/).some((seg) => seg === '..')) return null
  const abs = path.join(base, rel)
  if (!isInsideStrict(base, abs)) return null
  return abs
}

/**
 * 只取文件名，并清洗掉 Windows 非法字符与保留名。
 * 用于「导入」类操作生成落盘文件名。
 */
export function safeFileName(input: string, fallback = 'file'): string {
  const base = path.basename(String(input ?? ''))
  let s = base
    .replace(/[\\/:*?"<>|\u0000-\u001f]/g, '_')
    .replace(/^\.+/, '')
    .replace(/[. ]+$/, '')
    .trim()
  if (!s) s = fallback
  if (s.length > 180) {
    const ext = path.extname(s).slice(0, 16)
    s = s.slice(0, 180 - ext.length) + ext
  }
  const reserved = /^(con|prn|aux|nul|com[1-9]|lpt[1-9])(\..*)?$/i
  if (reserved.test(s)) s = '_' + s
  return s
}

/** 只允许这些扩展名通过（小写比较） */
export function hasAllowedExt(name: string, allowed: readonly string[]): boolean {
  const ext = path.extname(name).toLowerCase()
  return allowed.includes(ext)
}

/**
 * 删除前必须确认：目标确实在 root 内、且不是 root 本身。
 * 返回 true 表示可以删。
 */
export function canDeleteUnder(root: string, target: string): boolean {
  const r = path.resolve(root)
  const t = path.resolve(target)
  if (r === t) return false
  return isInsideStrict(r, t)
}

/** 原子写：先写临时文件再 rename，避免断电/崩溃留下半截文件 */
export function writeFileAtomic(file: string, data: string | Buffer): void {
  const dir = path.dirname(file)
  fs.mkdirSync(dir, { recursive: true })
  const tmp = path.join(dir, `.${path.basename(file)}.${process.pid}.tmp`)
  try {
    fs.writeFileSync(tmp, data)
    fs.renameSync(tmp, file)
  } catch (err) {
    try {
      fs.rmSync(tmp, { force: true })
    } catch {
      /* 忽略清理失败 */
    }
    throw err
  }
}
