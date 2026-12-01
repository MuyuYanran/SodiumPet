import type { Item, JobDef } from './petState'

export interface ModFile {
  name?: string
  author?: string
  /** 新增或覆盖物品（按 id 合并） */
  items?: Item[]
  jobs?: JobDef[]
  /** 删除内置物品/活动 */
  removeItems?: string[]
  removeJobs?: string[]
  /** 等级描述合并 */
  levels?: { chemistry?: Record<string, { desc?: string; icon?: string }>; normal?: Record<string, { desc?: string; icon?: string }> }
}

export function mergeCatalog(
  base: { items: Item[]; jobs: JobDef[] },
  mod: ModFile
): { items: Item[]; jobs: JobDef[] } {
  const items = [...base.items]
  const jobs = [...base.jobs]
  for (const id of mod.removeItems ?? []) {
    const i = items.findIndex((x) => x.id === id)
    if (i >= 0) items.splice(i, 1)
  }
  for (const id of mod.removeJobs ?? []) {
    const i = jobs.findIndex((x) => x.id === id)
    if (i >= 0) jobs.splice(i, 1)
  }
  for (const it of mod.items ?? []) {
    const i = items.findIndex((x) => x.id === it.id)
    if (i >= 0) items[i] = { ...items[i], ...it }
    else items.push(it)
  }
  for (const j of mod.jobs ?? []) {
    const i = jobs.findIndex((x) => x.id === j.id)
    if (i >= 0) jobs[i] = { ...jobs[i], ...j }
    else jobs.push(j)
  }
  return { items, jobs }
}
