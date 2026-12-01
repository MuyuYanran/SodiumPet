import * as fs from 'node:fs'
import * as path from 'node:path'

/** 本地知识库：data/knowledge 下的 .md/.txt，聊天时按关键词检索注入 */
export class KnowledgeBase {
  private docs: Array<{ name: string; content: string }> = []
  readonly dir: string

  constructor(dataDir: string) {
    this.dir = path.join(dataDir, 'knowledge')
    fs.mkdirSync(this.dir, { recursive: true })
    this.reload()
  }

  reload(): void {
    this.docs = []
    for (const f of fs.readdirSync(this.dir)) {
      if (!/\.(md|txt)$/i.test(f)) continue
      try {
        const content = fs.readFileSync(path.join(this.dir, f), 'utf8').slice(0, 20000)
        this.docs.push({ name: f, content })
      } catch {
        /* 跳过读不了的文件 */
      }
    }
  }

  list(): Array<{ name: string; chars: number }> {
    return this.docs.map((d) => ({ name: d.name, chars: d.content.length }))
  }

  addFromFile(src: string): void {
    const name = path.basename(src)
    fs.copyFileSync(src, path.join(this.dir, name))
    this.reload()
  }

  remove(name: string): void {
    fs.rmSync(path.join(this.dir, name), { force: true })
    this.reload()
  }

  /** 关键词打分，返回最相关的 1~2 段上下文（最多约 700 字） */
  search(query: string): string {
    if (this.docs.length === 0) return ''
    const rawTerms = query
      .split(/[\s，。？！、,.!?；;：:]+/)
      .map((t) => t.trim())
      .filter((t) => t.length >= 2)
    if (rawTerms.length === 0) return ''

    // 长词拆成二元组，中文短语也能命中
    const terms = new Set<string>()
    for (const t of rawTerms) {
      terms.add(t)
      if (t.length > 4) {
        for (let i = 0; i + 2 <= t.length; i++) terms.add(t.slice(i, i + 2))
      }
    }

    const scored = this.docs
      .map((d) => {
        const lower = d.content.toLowerCase()
        let score = 0
        for (const t of terms) {
          const idx = lower.indexOf(t.toLowerCase())
          if (idx >= 0) score += 1 + (idx < 200 ? 2 : 0)
        }
        return { d, score }
      })
      .filter((x) => x.score > 0)
      .sort((a, b) => b.score - a.score)

    if (scored.length === 0) return ''

    const parts = scored.slice(0, 2).map((x) => {
      let snippet = x.d.content
      for (const t of terms) {
        const idx = x.d.content.toLowerCase().indexOf(t.toLowerCase())
        if (idx >= 0) {
          snippet = x.d.content.slice(Math.max(0, idx - 150), idx + 350)
          break
        }
      }
      return `【${x.d.name}】${snippet}`
    })
    return parts.join('\n\n')
  }
}
