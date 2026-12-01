const fs = require('fs')
const base = 'C:/Users/ASUS/Documents/deepseek-harness/default-workspace/desktop-pet/src/renderer/src/'
function patch(file, pairs) {
  const p = base + file
  let c = fs.readFileSync(p, 'utf8')
  for (const [from, to] of pairs) {
    if (!c.includes(from)) {
      console.log('MISS in', file, '::', from.slice(0, 70).replace(/\n/g, '\\n'))
      continue
    }
    c = c.replace(from, to)
  }
  fs.writeFileSync(p, c, 'utf8')
}

// CSS：等级预览
{
  const p = base + 'detail/detail.css'
  let c = fs.readFileSync(p, 'utf8')
  c += `

.periodic {
  display: grid;
  grid-template-columns: repeat(18, 1fr);
  grid-auto-rows: 26px;
  gap: 2px;
  padding: 6px;
  background: #0e1420;
  border: 1px solid #1d2637;
  border-radius: 10px;
}

.pt-cell {
  border: none;
  border-radius: 3px;
  cursor: pointer;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 0;
  color: #0d1017;
  line-height: 1;
  overflow: hidden;
}

.pt-z {
  font-size: 7px;
  opacity: 0.75;
}

.pt-sym {
  font-size: 10.5px;
  font-weight: 700;
}

.pt-cell.on {
  outline: 2px solid #ffffff;
  z-index: 2;
}

.pt-cell.cur {
  box-shadow: 0 0 0 2px #ff5c8a inset;
}

.element-panel {
  border: 1px solid #1d2637;
  border-radius: 10px;
  padding: 10px 12px;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.element-head {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
  font-size: 13px;
}

.element-desc {
  font-size: 12.5px;
  line-height: 1.5;
  color: #b8c4d8;
}

.element-unlocks,
.level-row-unlocks {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.unlock-chip {
  font-size: 11.5px;
  background: #172033;
  border: 1px solid #26334a;
  border-radius: 8px;
  padding: 2px 8px;
  color: #a9b8cf;
}

.level-list,
.level-rows {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.level-row {
  border: 1px solid #1d2637;
  border-radius: 10px;
  padding: 8px 10px;
  display: flex;
  flex-direction: column;
  gap: 6px;
  cursor: pointer;
}

.level-row.on {
  border-color: #3a4b6b;
  background: #121a29;
}

.level-row-head {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 13px;
  flex-wrap: wrap;
}

.level-row-desc {
  font-size: 12px;
  color: #8b98ad;
}

.level-now {
  color: #5ad1ff;
}

[data-theme='day'] .periodic {
  background: #f2f6fc;
  border-color: #cfd8e6;
}

[data-theme='day'] .element-panel,
[data-theme='day'] .level-row {
  border-color: #dfe6f1;
  background: #fff;
}

[data-theme='day'] .element-desc,
[data-theme='day'] .level-row-desc {
  color: #55627a;
}

[data-theme='day'] .unlock-chip {
  background: #eef3fb;
  border-color: #cfd8e6;
  color: #33415a;
}
`
  fs.writeFileSync(p, c, 'utf8')
}

// Panel：化学等级超过 118 的循环徽章
patch('panel/Panel.tsx', [
  [
    "import { elementOf } from '../../../shared/elements'",
    "import { elementOf, MAX_LEVEL } from '../../../shared/elements'"
  ],
  [
    `            {flavor === 'normal' ? (
              <span className="panel-lv-normal">Lv.{level}</span>
            ) : (
              <ElementBadge level={level} />
            )}`,
    `            {flavor === 'normal' ? (
              <span className="panel-lv-normal">Lv.{level}</span>
            ) : (
              <span className="panel-lv-wrap">
                {level > MAX_LEVEL && <span className="panel-lv-prefix">118 Uuo</span>}
                <ElementBadge level={((level - 1) % MAX_LEVEL) + 1} />
              </span>
            )}`
  ]
])

// Editor：等级页签
patch('editor/Editor.tsx', [
  [
    "import { CATEGORY_LABEL, type Item, type JobDef } from '../../../shared/petState'",
    "import { CATEGORY_LABEL, LEVEL_CAP_NORMAL, type Item, type JobDef } from '../../../shared/petState'\nimport { elementName, MAX_LEVEL } from '../../../shared/elements'\nimport type { CatalogLevels } from '../../../shared/catalog'"
  ],
  [
    "type Tab = 'item' | 'job'",
    "type Tab = 'item' | 'job' | 'level'"
  ],
  [
    "  const [theme, setTheme] = useState('night')",
    "  const [theme, setTheme] = useState('night')\n  const [levelsMeta, setLevelsMeta] = useState<CatalogLevels>({})\n  const [lvKind, setLvKind] = useState<'chemistry' | 'normal'>('chemistry')\n  const [lvKey, setLvKey] = useState(1)\n  const [lvDraft, setLvDraft] = useState<{ desc: string; icon: string }>({ desc: '', icon: '' })"
  ],
  [
    `    void api()?.getCatalog().then((c) => {
      setItems(c.items as Item[])
      setJobs(c.jobs as JobDef[])
    })`,
    `    void api()?.getCatalog().then((c) => {
      setItems(c.items as Item[])
      setJobs(c.jobs as JobDef[])
      setLevelsMeta(((c as { levels?: CatalogLevels }).levels ?? {}) as CatalogLevels)
    })`
  ],
  // 页签按钮
  [
    `        {([
          ['item', '物品'],
          ['job', '活动']
        ] as const).map(([id, label]) => (`,
    `        {([
          ['item', '物品'],
          ['job', '活动'],
          ['level', '等级']
        ] as const).map(([id, label]) => (`
  ],
  // 等级选择与编辑表单：插在 form 区域最前
  [
    `        <section className="editor-form">
          {!draft && <div className="empty">从左边选一个条目开始编辑</div>}`,
    `        <section className="editor-form">
          {tab === 'level' && (
            <>
              <div className="field">
                <span>文本类型</span>
                <select
                  className="text-input"
                  value={lvKind}
                  onChange={(e) => setLvKind(e.target.value as 'chemistry' | 'normal')}
                >
                  <option value="chemistry">化学（1~{MAX_LEVEL}）</option>
                  <option value="normal">普通（1~{LEVEL_CAP_NORMAL}）</option>
                </select>
              </div>
              <div className="field">
                <span>等级</span>
                <input
                  className="text-input"
                  type="number"
                  min={1}
                  max={lvKind === 'chemistry' ? MAX_LEVEL : LEVEL_CAP_NORMAL}
                  value={lvKey}
                  onChange={(e) => setLvKey(Number(e.target.value))}
                />
              </div>
              <div className="field">
                <span>提示</span>
                <span className="muted">
                  {lvKind === 'chemistry' ? elementName(lvKey) : 'Lv.' + lvKey}
                </span>
              </div>
              <div className="field">
                <span>描述</span>
                <input
                  className="text-input"
                  value={lvDraft.desc}
                  placeholder="这一级解锁时显示的一句话"
                  onChange={(e) => setLvDraft({ ...lvDraft, desc: e.target.value })}
                />
              </div>
              <div className="field">
                <span>图标</span>
                <div className="icon-picked">
                  <Icon value={lvDraft.icon} className="icon-preview" />
                  <button
                    className="mini"
                    onClick={() => {
                      void api()
                        ?.importIcon()
                        .then((v) => {
                          if (v) setLvDraft({ ...lvDraft, icon: v })
                        })
                    }}
                  >
                    导入图片
                  </button>
                </div>
              </div>
              <div className="icon-grid">
                {EMOJI_PRESETS.map((e) => (
                  <button
                    key={e}
                    className="emoji-cell"
                    onClick={() => setLvDraft({ ...lvDraft, icon: e })}
                  >
                    {e}
                  </button>
                ))}
              </div>
              <button
                className="mini wide"
                onClick={() => {
                  const key = String(lvKey)
                  const next: CatalogLevels = {
                    ...levelsMeta,
                    [lvKind]: { ...(levelsMeta[lvKind] ?? {}), [key]: { ...lvDraft } }
                  }
                  setLevelsMeta(next)
                  void api()?.saveCatalog({ items, jobs, levels: next }).then((r) => {
                    if (r) {
                      setToast(r.message)
                      window.setTimeout(() => setToast(''), 1800)
                    }
                  })
                }}
              >
                保存这一级的描述
              </button>
              <p className="tips">等级描述会显示在「详细 → 等级预览」里；化学等级还能用元素名做提示。</p>
            </>
          )}
          {tab !== 'level' && !draft && <div className="empty">从左边选一个条目开始编辑</div>}`
  ],
  // 选中的草稿加载到等级页
  [
    `  function pick(id: string): void {`,
    `  function loadLevelMeta(): void {
    const key = String(lvKey)
    const m = levelsMeta[lvKind]?.[key]
    setLvDraft({ desc: m?.desc ?? '', icon: m?.icon ?? '' })
  }

  function pick(id: string): void {`
  ],
  // 切换等级类型/等级时读取
  [
    `          {tab !== 'level' && !draft && <div className="empty">从左边选一个条目开始编辑</div>}`,
    `          {tab !== 'level' && !draft && <div className="empty">从左边选一个条目开始编辑</div>}`
  ],
  // 列表在等级页时隐藏（避免空列表）
  [
    `        <aside className="editor-list">`,
    `        <aside className="editor-list" style={tab === 'level' ? { opacity: 0.35, pointerEvents: 'none' } : undefined}>`
  ]
])

console.log('levels UI patched')
