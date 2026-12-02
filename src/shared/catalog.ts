import { ITEMS, JOBS, type Item, type JobDef } from './petState'
import { DEFAULT_PERIODIC_STYLE, type PeriodicStyle } from './elements'

export interface LevelMeta {
  desc?: string
  icon?: string
}

export interface CatalogLevels {
  chemistry?: Record<string, LevelMeta>
  normal?: Record<string, LevelMeta>
}

/** 用户自己存下来的整套周期表配色（含自定义选区 / 单格覆盖 / 底色） */
export interface SavedPeriodicScheme {
  id: string
  name: string
  style: PeriodicStyle
  savedAt?: number
}

export interface CatalogData {
  items?: Item[]
  jobs?: JobDef[]
  levels?: CatalogLevels
  periodic?: PeriodicStyle
  periodicSchemes?: SavedPeriodicScheme[]
}

let CURRENT_LEVELS: CatalogLevels = {}
let CURRENT_PERIODIC: PeriodicStyle = { ...DEFAULT_PERIODIC_STYLE }
let CURRENT_SCHEMES: SavedPeriodicScheme[] = []

export function getPeriodicStyle(): PeriodicStyle {
  return CURRENT_PERIODIC
}

export function getPeriodicSchemes(): SavedPeriodicScheme[] {
  return CURRENT_SCHEMES
}

export function getCatalogLevels(): CatalogLevels {
  return CURRENT_LEVELS
}

/** 用编辑过的数据整体替换内置目录（主进程与渲染进程各自调用一次） */
export function applyCatalog(data: CatalogData | null | undefined): boolean {
  if (!data) return false
  let changed = false
  if (data.levels) CURRENT_LEVELS = data.levels
  if (data.periodic) CURRENT_PERIODIC = data.periodic
  if (Array.isArray(data.periodicSchemes)) CURRENT_SCHEMES = data.periodicSchemes
  if (Array.isArray(data.items) && data.items.length > 0) {
    ITEMS.length = 0
    for (const it of data.items) ITEMS.push(it)
    changed = true
  }
  if (Array.isArray(data.jobs) && data.jobs.length > 0) {
    JOBS.length = 0
    for (const j of data.jobs) JOBS.push(j)
    changed = true
  }
  return changed
}

export function snapshotCatalog(): CatalogData {
  return {
    items: JSON.parse(JSON.stringify(ITEMS)),
    jobs: JSON.parse(JSON.stringify(JOBS)),
    levels: JSON.parse(JSON.stringify(CURRENT_LEVELS)),
    periodic: JSON.parse(JSON.stringify(CURRENT_PERIODIC)),
    periodicSchemes: JSON.parse(JSON.stringify(CURRENT_SCHEMES))
  }
}
