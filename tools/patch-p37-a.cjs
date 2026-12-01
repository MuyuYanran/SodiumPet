const fs = require('fs')
const base = 'C:/Users/ASUS/Documents/deepseek-harness/default-workspace/desktop-pet/src/renderer/src/'
function patch(file, pairs) {
  const p = base + file
  let c = fs.readFileSync(p, 'utf8')
  for (const [from, to] of pairs) {
    if (!c.includes(from)) {
      console.log('MISS in', file, '::', from.slice(0, 60).replace(/\n/g, '\\n'))
      continue
    }
    c = c.replace(from, to)
  }
  fs.writeFileSync(p, c, 'utf8')
}

patch('detail/Detail.tsx', [
  [
    "import { LEVEL_CAP_NORMAL } from '../../../shared/petState'",
    "import { LEVEL_CAP_NORMAL } from '../../../shared/petState'\nimport { ELEMENT_FLAVOR } from '../../../shared/elementFlavor'"
  ],
  [
    `                <div className="element-desc">
                  {levels.chemistry?.[String(selZ)]?.desc ??
                    (info || '（点右侧按钮联网查询该元素的化学 / 物理特征）')}
                </div>`,
    `                <div className="element-desc">
                  {levels.chemistry?.[String(selZ)]?.desc ?? ELEMENT_FLAVOR[selZ] ?? info ?? ''}
                </div>`
  ],
  [
    `                        <span className="level-row-desc">
                          {levels.chemistry?.[String(n)]?.desc ?? ''}
                        </span>`,
    `                        <span className="level-row-desc">
                          {levels.chemistry?.[String(n)]?.desc ??
                            ELEMENT_FLAVOR[((n - 1) % MAX_LEVEL) + 1] ??
                            ''}
                        </span>`
  ]
])

patch('editor/Editor.tsx', [
  [
    "import type { CatalogLevels } from '../../../shared/catalog'",
    "import type { CatalogLevels } from '../../../shared/catalog'\nimport { ELEMENT_FLAVOR } from '../../../shared/elementFlavor'"
  ],
  [
    `    const m = levelsMeta[lvKind]?.[String(lvKey)]
    setLvDraft({ desc: m?.desc ?? '', icon: m?.icon ?? '' })`,
    `    const m = levelsMeta[lvKind]?.[String(lvKey)]
    const base = lvKind === 'chemistry' ? (ELEMENT_FLAVOR[lvKey] ?? '') : ''
    setLvDraft({ desc: m?.desc ?? base, icon: m?.icon ?? '' })`
  ]
])

console.log('flavor wired')
