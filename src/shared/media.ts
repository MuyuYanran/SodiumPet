/** 图库与文件袋的元数据（主进程与渲染层共用） */

export interface PhotoMeta {
  id: string
  file: string
  at: number
  favorite: boolean
  category: string
}

export interface FileMeta {
  name: string
  at: number
  original: string
}
