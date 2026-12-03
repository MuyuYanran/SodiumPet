import * as fs from 'node:fs'
import * as path from 'node:path'
import type { FileMeta, PhotoMeta } from '../shared/media'
import { canDeleteUnder, resolveUnder, safeFileName, writeFileAtomic } from './pathGuard'

/** 图库与文件袋：图片按 pet://photos/<file> 提供 */
export class MediaStore {
  photos: PhotoMeta[] = []
  files: FileMeta[] = []
  readonly photoDir: string
  readonly fileDir: string
  private readonly photoMetaFile: string
  private readonly fileMetaFile: string

  constructor(dataDir: string) {
    this.photoDir = path.join(dataDir, 'photos')
    this.fileDir = path.join(dataDir, 'files')
    fs.mkdirSync(this.photoDir, { recursive: true })
    fs.mkdirSync(this.fileDir, { recursive: true })
    this.photoMetaFile = path.join(dataDir, 'photos.json')
    this.fileMetaFile = path.join(dataDir, 'files.json')
    this.load()
  }

  private load(): void {
    try {
      this.photos = JSON.parse(fs.readFileSync(this.photoMetaFile, 'utf8')) as PhotoMeta[]
    } catch {
      this.photos = []
    }
    try {
      this.files = JSON.parse(fs.readFileSync(this.fileMetaFile, 'utf8')) as FileMeta[]
    } catch {
      this.files = []
    }
  }

  private save(): void {
    try {
      writeFileAtomic(this.photoMetaFile, JSON.stringify(this.photos, null, 2))
      writeFileAtomic(this.fileMetaFile, JSON.stringify(this.files, null, 2))
    } catch (err) {
      console.error('[media] 保存失败', err)
    }
  }

  addPhoto(file: string): PhotoMeta {
    const meta: PhotoMeta = { id: `${Date.now()}`, file, at: Date.now(), favorite: false, category: '默认' }
    this.photos.unshift(meta)
    this.save()
    return meta
  }

  toggleFavorite(id: string): void {
    const p = this.photos.find((x) => x.id === id)
    if (!p) return
    p.favorite = !p.favorite
    this.save()
  }

  setCategory(id: string, category: string): void {
    const p = this.photos.find((x) => x.id === id)
    if (!p) return
    p.category = category
    this.save()
  }

  removePhoto(id: string): void {
    const p = this.photos.find((x) => x.id === id)
    if (!p) return
    // 修复：file 来自可被篡改的 photos.json，必须校验真实位置
    const target = resolveUnder(this.photoDir, p.file)
    if (target && canDeleteUnder(this.photoDir, target)) {
      fs.rmSync(target, { force: true })
    } else {
      console.warn('[media] 拒绝删除越界路径', p.file)
    }
    this.photos = this.photos.filter((x) => x.id !== id)
    this.save()
  }

  addFile(name: string, original: string): FileMeta {
    const meta: FileMeta = { name, at: Date.now(), original }
    this.files.unshift(meta)
    this.save()
    return meta
  }

  /** 修复：原实现直接拼接 name 后 rmSync，可删除任意文件 */
  removeFile(name: string): void {
    const target = resolveUnder(this.fileDir, name)
    if (!target || !canDeleteUnder(this.fileDir, target)) {
      console.warn('[media] 拒绝删除越界路径', name)
      this.files = this.files.filter((x) => x.name !== name)
      this.save()
      return
    }
    fs.rmSync(target, { force: true })
    this.files = this.files.filter((x) => x.name !== name)
    this.save()
  }

  /** 安全落盘一个外部文件到 files 目录，返回存储名 */
  storeFile(srcPath: string): string | null {
    try {
      const base = safeFileName(path.basename(srcPath))
      const stored = `${Date.now()}-${base}`
      const dest = resolveUnder(this.fileDir, stored)
      if (!dest) return null
      fs.copyFileSync(srcPath, dest)
      return stored
    } catch (err) {
      console.error('[media] 收纳失败', err)
      return null
    }
  }
}
