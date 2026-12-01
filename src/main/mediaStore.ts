import * as fs from 'node:fs'
import * as path from 'node:path'
import type { FileMeta, PhotoMeta } from '../shared/media'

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
      fs.writeFileSync(this.photoMetaFile, JSON.stringify(this.photos, null, 2), 'utf8')
      fs.writeFileSync(this.fileMetaFile, JSON.stringify(this.files, null, 2), 'utf8')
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
    fs.rmSync(path.join(this.photoDir, p.file), { force: true })
    this.photos = this.photos.filter((x) => x.id !== id)
    this.save()
  }

  addFile(name: string, original: string): FileMeta {
    const meta: FileMeta = { name, at: Date.now(), original }
    this.files.unshift(meta)
    this.save()
    return meta
  }

  removeFile(name: string): void {
    fs.rmSync(path.join(this.fileDir, name), { force: true })
    this.files = this.files.filter((x) => x.name !== name)
    this.save()
  }
}
