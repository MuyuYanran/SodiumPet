import { useEffect, useMemo, useState } from 'react'
import { api } from '../api'
import { CATEGORY_LABEL, LEVEL_CAP_NORMAL, type Item, type JobDef } from '../../../shared/petState'
import {
  CATEGORY_COLORS,
  ELEMENT_CATEGORY_LABEL,
  DEFAULT_PERIODIC_STYLE,
  ELEMENT_GRID_POS,
  ELEMENTS,
  elementName,
  MAX_LEVEL,
  periodicCellColor,
  periodicKeyOf,
  periodicZoneList,
  defaultZoneOf,
  ZONE_LABEL,
  ZONE_COLORS,
  PERIODIC_PRESETS,
  type PeriodicStyle
} from '../../../shared/elements'
import type { CatalogLevels, SavedPeriodicScheme } from '../../../shared/catalog'
import { ELEMENT_FLAVOR } from '../../../shared/elementFlavor'
import { Icon } from '../ui/Icon'
import '../panel/panel.css'
import './editor.css'

type Tab = 'item' | 'job' | 'level' | 'lyric' | 'ui'

const EMOJI_PRESETS = [
  '🍞','🍙','🍱','🍜','🍰','🍗','🥤','🧋','☕','💧',
  '🧪','⚗️','🧫','🔬','🧬','🫧','🔥','❄️','⚡','💎',
  '🟦','🟪','🔷','🧂','🛢️','🧴','💊','🧽','📄','🔖',
  '📏','📗','📘','📙','📕','📚','📖','🧠','📓','🍂',
  '💠','🧵','✏️','📝','🎇','🎁','🧩','🏷️','🧹','🗄️',
  '🪣','⚙️','🛠️','🎮','📺','🎨','🚶','🙋','🏅','✨'
]

export default function Editor(): React.ReactElement {
  const [items, setItems] = useState<Item[]>([])
  const [jobs, setJobs] = useState<JobDef[]>([])
  const [tab, setTab] = useState<Tab>('item')
  const [query, setQuery] = useState('')
  const [selId, setSelId] = useState('')
  const [draft, setDraft] = useState<Record<string, unknown> | null>(null)
  const [toast, setToast] = useState('')
  const [theme, setTheme] = useState('night')
  const [levelsMeta, setLevelsMeta] = useState<CatalogLevels>({})
  const [lvKind, setLvKind] = useState<'chemistry' | 'normal'>('chemistry')
  const [lvKey, setLvKey] = useState(1)
  const [lvDraft, setLvDraft] = useState<{ desc: string; icon: string }>({ desc: '', icon: '' })
  const [periodic, setPeriodic] = useState<PeriodicStyle>(DEFAULT_PERIODIC_STYLE)
  const [lyric, setLyric] = useState({
    lyricBg: 'rgba(16,20,30,0.55)',
    lyricColor: '#ffffff',
    lyricOutline: '#000000',
    lyricSize: 20
  })
  const [schemes, setSchemes] = useState<SavedPeriodicScheme[]>([])
  const [schemeName, setSchemeName] = useState('')
  const [renamingScheme, setRenamingScheme] = useState('')
  const [renameSchemeText, setRenameSchemeText] = useState('')
  const [customDirty, setCustomDirty] = useState(false)
  const [pedMode, setPedMode] = useState<'zone' | 'cell'>('zone')
  const [pedMulti, setPedMulti] = useState(false)
  const [pedSel, setPedSel] = useState<number[]>([])
  const [newZoneName, setNewZoneName] = useState('')
  const [newZoneColor, setNewZoneColor] = useState('#7dd3fc')
  const [pedKey, setPedKey] = useState('s')
  const [tabIcons, setTabIcons] = useState<Record<string, string>>({})
  const [uiTab, setUiTab] = useState('feed')

  useEffect(() => {
    api()?.setPanelTitle('编辑模式')
    void api()?.getCatalog().then((c) => {
      setItems(c.items as Item[])
      setJobs(c.jobs as JobDef[])
      setLevelsMeta(((c as { levels?: CatalogLevels }).levels ?? {}) as CatalogLevels)
      setPeriodic(
        ((c as { periodic?: PeriodicStyle }).periodic ?? DEFAULT_PERIODIC_STYLE) as PeriodicStyle
      )
      setSchemes(
        ((c as { periodicSchemes?: SavedPeriodicScheme[] }).periodicSchemes ??
          []) as SavedPeriodicScheme[]
      )
    })
    void api()?.getConfig().then((c) => {
      setTheme(c.theme)
      setLyric({
        lyricBg: c.lyricBg,
        lyricColor: c.lyricColor,
        lyricOutline: c.lyricOutline,
        lyricSize: c.lyricSize
      })
      setTabIcons(c.tabIcons ?? {})
    })
    const offCfg = api()?.onConfig((c) => setTheme(c.theme))
    return () => offCfg?.()
  }, [])

  useEffect(() => {
    document.documentElement.dataset.theme = theme
  }, [theme])

  useEffect(() => {
    const m = levelsMeta[lvKind]?.[String(lvKey)]
    const base = lvKind === 'chemistry' ? (ELEMENT_FLAVOR[lvKey] ?? '') : ''
    setLvDraft({ desc: m?.desc ?? base, icon: m?.icon ?? '' })
  }, [lvKind, lvKey, levelsMeta])

  const list = tab === 'item' ? items : jobs
  const filtered = useMemo(
    () =>
      list.filter((x) => {
        if (!query) return true
        const n = (x as { name: string }).name
        return n.includes(query) || x.id.includes(query)
      }),
    [list, query]
  )

  const selected = list.find((x) => x.id === selId)

  function loadLevelMeta(): void {
    const key = String(lvKey)
    const m = levelsMeta[lvKind]?.[key]
    setLvDraft({ desc: m?.desc ?? '', icon: m?.icon ?? '' })
  }

  function pick(id: string): void {
    setSelId(id)
    const cur = list.find((x) => x.id === id)
    setDraft(cur ? ({ ...cur } as Record<string, unknown>) : null)
  }

  function setField(key: string, value: unknown): void {
    setDraft((d) => (d ? { ...d, [key]: value } : d))
  }

  function save(): void {
    if (!draft) return
    const id = String(draft.id)
    if (tab === 'item') {
      setItems((arr) => arr.map((x) => (x.id === id ? (draft as unknown as Item) : x)))
    } else {
      setJobs((arr) => arr.map((x) => (x.id === id ? (draft as unknown as JobDef) : x)))
    }
    void persist([...items], [...jobs], tab, [draft])
  }

  async function persist(
    nextItems: Item[],
    nextJobs: JobDef[],
    which: Tab,
    updated: Array<Record<string, unknown>>
  ): Promise<void> {
    // 用 updated 覆盖对应数组中的条目，再保存
    const mergedItems = which === 'item'
      ? nextItems.map((it) => {
          const u = updated.find((d) => d.id === it.id)
          return u ? (u as unknown as Item) : it
        })
      : nextItems
    const mergedJobs = which === 'job'
      ? nextJobs.map((j) => {
          const u = updated.find((d) => d.id === j.id)
          return u ? (u as unknown as JobDef) : j
        })
      : nextJobs
    setItems(mergedItems)
    setJobs(mergedJobs)
    const r = await api()?.saveCatalog({
      items: mergedItems,
      jobs: mergedJobs,
      levels: levelsMeta,
      periodic,
      periodicSchemes: schemes
    })
    if (r) {
      setToast(r.message)
      window.setTimeout(() => setToast(''), 2000)
    }
  }

  function addNew(): void {
    const id = 'custom-' + Date.now().toString(36)
    if (tab === 'item') {
      const it: Item = {
        id,
        icon: '🧩',
        name: '新物品',
        nameNormal: '新物品',
        category: 'meal',
        price: 10,
        desc: '简介',
        descNormal: '简介',
        effects: { satiety: 10 }
      }
      const next = [...items, it]
      setItems(next)
      void persist(next, jobs, 'item', [it as unknown as Record<string, unknown>])
      setSelId(id)
      setDraft(it as unknown as Record<string, unknown>)
    } else {
      const j: JobDef = {
        id,
        icon: '🧩',
        name: '新活动',
        nameNormal: '新活动',
        kind: 'work',
        minutes: 10,
        coin: 20,
        exp: 5,
        electron: 4,
        satiety: 2,
        mood: 0,
        level: 1,
        desc: '简介',
        descNormal: '简介'
      }
      const next = [...jobs, j]
      setJobs(next)
      void persist(items, next, 'job', [j as unknown as Record<string, unknown>])
      setSelId(id)
      setDraft(j as unknown as Record<string, unknown>)
    }
  }

  function remove(): void {
    if (!draft) return
    const id = String(draft.id)
    if (tab === 'item') {
      const next = items.filter((x) => x.id !== id)
      setItems(next)
      void persist(next, jobs, 'item', [])
    } else {
      const next = jobs.filter((x) => x.id !== id)
      setJobs(next)
      void persist(items, next, 'job', [])
    }
    setSelId('')
    setDraft(null)
  }

  function newZone(): void {
    const used = new Set(Object.keys(periodic.colors ?? {}))
    for (const k of Object.keys(periodic.zoneNames ?? {})) used.add(k)
    let n = 1
    while (used.has('z' + n)) n++
    const id = 'z' + n
    const next: PeriodicStyle = {
      ...periodic,
      colors: { ...(periodic.colors ?? {}), [id]: '#9aa7bd' },
      zoneNames: { ...(periodic.zoneNames ?? {}), [id]: '自定义 ' + n }
    }
    setPeriodic(next)
    setPedMode('zone')
    setPedKey(id)
    setCustomDirty(true)
  }

  function saveCatalogAll(patch: Record<string, unknown> = {}): void {
    void api()
      ?.saveCatalog({ items, jobs, levels: levelsMeta, periodic, periodicSchemes: schemes, ...patch })
      .then((r) => {
        if (r) {
          setToast(r.message)
          window.setTimeout(() => setToast(''), 1800)
        }
      })
  }

  /** 批量选区：把当前选中的元素统一归到某个分区 */
  function assignSelected(zoneId: string): void {
    if (!pedSel.length) return
    const over = { ...(periodic.zoneOverrides ?? {}) }
    for (const z of pedSel) over[z] = zoneId
    setPeriodic({ ...periodic, zoneOverrides: over })
    setCustomDirty(true)
    setPedSel([])
  }

  /** 批量选区：用选中的元素新建一个分区 */
  function createZoneFromSelection(): void {
    if (!pedSel.length) return
    const name = newZoneName.trim() || '新选区'
    const id = 'zone-' + Date.now().toString(36)
    const over = { ...(periodic.zoneOverrides ?? {}) }
    for (const z of pedSel) over[z] = id
    setPeriodic({
      ...periodic,
      zoneOverrides: over,
      colors: { ...(periodic.colors ?? {}), [id]: newZoneColor },
      zoneNames: { ...(periodic.zoneNames ?? {}), [id]: name }
    })
    setNewZoneName('')
    setPedSel([])
    setCustomDirty(true)
    setToast(`已新建「${name}」（${pedSel.length} 个元素）`)
    window.setTimeout(() => setToast(''), 2000)
  }

  function saveScheme(): void {
    const name = schemeName.trim() || `方案 ${schemes.length + 1}`
    const item: SavedPeriodicScheme = {
      id: 'ps' + Date.now().toString(36),
      name,
      style: JSON.parse(JSON.stringify(periodic)) as PeriodicStyle,
      savedAt: Date.now()
    }
    const next = [...schemes, item]
    setSchemes(next)
    setSchemeName('')
    saveCatalogAll({ periodicSchemes: next })
  }

  function applyScheme(s: SavedPeriodicScheme): void {
    const style = JSON.parse(JSON.stringify(s.style)) as PeriodicStyle
    setPeriodic(style)
    setCustomDirty(false)
    saveCatalogAll({ periodic: style })
  }

  function deleteScheme(id: string): void {
    const next = schemes.filter((s) => s.id !== id)
    setSchemes(next)
    saveCatalogAll({ periodicSchemes: next })
  }

  function confirmRenameScheme(): void {
    const nm = renameSchemeText.trim()
    if (!nm || !renamingScheme) return
    const next = schemes.map((s) => (s.id === renamingScheme ? { ...s, name: nm } : s))
    setSchemes(next)
    setRenamingScheme('')
    saveCatalogAll({ periodicSchemes: next })
  }

  const pedZoneRows = periodicZoneList(periodic)
  const pedSelZ = pedMode === 'cell' ? Number(pedKey) : 0
  const pedZoneNow =
    periodic.zoneNames?.[pedKey] ??
    (periodic.scheme === 'category'
      ? ELEMENT_CATEGORY_LABEL[pedKey as keyof typeof ELEMENT_CATEGORY_LABEL] ?? pedKey
      : ZONE_LABEL[pedKey as keyof typeof ZONE_LABEL] ?? pedKey)

  return (
    <div className="editor">
      <header className="editor-head">
        <div className="editor-title">编辑模式</div>
        <div className="editor-actions">
          <button className="mini" onClick={addNew}>
            ＋ 添加
          </button>
          <button className="mini" onClick={remove} disabled={!draft}>
            删除
          </button>
          <button className="mini" onClick={save} disabled={!draft}>
            保存
          </button>
          <button className="icon-btn" onClick={() => window.close()} title="关闭">
            ✕
          </button>
        </div>
      </header>

      <nav className="detail-tabs">
        {([
          ['item', '物品'],
          ['job', '活动'],
          ['level', '等级'],
          ['lyric', '歌词浮窗'],
          ['ui', '界面']
        ] as const).map(([id, label]) => (
          <button
            key={id}
            className={'set-tab' + (tab === id ? ' on' : '')}
            onClick={() => {
              setTab(id)
              setSelId('')
              setDraft(null)
            }}
          >
            {label}
          </button>
        ))}
      </nav>

      <div className="editor-body">
        <aside className="editor-list" style={tab === 'level' || tab === 'ui' || tab === 'lyric' ? { opacity: 0.35, pointerEvents: 'none' } : undefined}>
          <input
            className="text-input"
            placeholder="搜索"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <div className="list">
            {filtered.map((x) => (
              <button
                key={x.id}
                className={'row editor-row' + (selId === x.id ? ' on' : '')}
                onClick={() => pick(x.id)}
              >
                <span className="editor-row-icon">{(x as { icon?: string }).icon ?? '·'}</span>
                <span className="editor-row-name">{(x as { name: string }).name}</span>
                <span className="editor-row-id">{x.id}</span>
              </button>
            ))}
          </div>
        </aside>

        <section className="editor-form">
          {tab === 'ui' && (
            <>
              <div className="field">
                <span>底栏按钮</span>
                <select
                  className="text-input"
                  value={uiTab}
                  onChange={(e) => setUiTab(e.target.value)}
                >
                  <option value="feed">投喂</option>
                  <option value="panel">面板</option>
                  <option value="interact">互动</option>
                  <option value="shop">商店 / 试剂店</option>
                  <option value="photos">图库</option>
                  <option value="settings">设置</option>
                </select>
              </div>
              <div className="field">
                <span>当前图标</span>
                <div className="icon-picked">
                  <Icon value={tabIcons[uiTab]?.startsWith('sticker:') ? '🖼️' : tabIcons[uiTab]} className="icon-preview" />
                  <button className="mini" onClick={() => {
                    const next = { ...tabIcons }
                    delete next[uiTab]
                    setTabIcons(next)
                  }}>
                    清除
                  </button>
                  <button
                    className="mini"
                    onClick={() => {
                      void api()
                        ?.importIcon()
                        .then((v) => {
                          if (v) setTabIcons({ ...tabIcons, [uiTab]: v })
                        })
                    }}
                  >
                    导入图片
                  </button>
                </div>
              </div>
              <div className="tips">选一个表情包作为这个按钮的图标：</div>
              <div className="sticker-grid">
                {[
                  '1.0.png','2.0.png','3.0.png','4.0.png','5.0.png','6.0.png','7.0.png',
                  '8.0.png','9.0.png','10.02.png','11.2.png','16.0.png','20.0.png','23.1.png'
                ].map((name) => (
                  <button
                    key={name}
                    className={'sticker-cell' + (tabIcons[uiTab] === 'sticker:' + name ? ' on' : '')}
                    onClick={() => setTabIcons({ ...tabIcons, [uiTab]: 'sticker:' + name })}
                  >
                    <img src={'pet://stickers/' + encodeURIComponent(name)} alt={name} />
                  </button>
                ))}
              </div>
              <button
                className="mini wide"
                onClick={() => {
                  void api()?.setConfig({ tabIcons }).then(() => {
                    setToast('底栏图标已保存')
                    window.setTimeout(() => setToast(''), 1600)
                  })
                }}
              >
                保存底栏图标
              </button>
            </>
          )}
          {tab === 'lyric' && (
            <>
              <div className="field">
                <span>浮窗底色</span>
                <input
                  className="text-input"
                  value={lyric.lyricBg}
                  onChange={(e) => setLyric({ ...lyric, lyricBg: e.target.value })}
                />
              </div>
              <div className="field">
                <span>文字颜色</span>
                <input
                  type="color"
                  value={lyric.lyricColor}
                  onChange={(e) => setLyric({ ...lyric, lyricColor: e.target.value })}
                />
              </div>
              <div className="field">
                <span>描边颜色</span>
                <input
                  type="color"
                  value={lyric.lyricOutline}
                  onChange={(e) => setLyric({ ...lyric, lyricOutline: e.target.value })}
                />
              </div>
              <div className="field">
                <span>字号</span>
                <input
                  type="range"
                  min={14}
                  max={44}
                  step={1}
                  value={lyric.lyricSize}
                  onChange={(e) => setLyric({ ...lyric, lyricSize: Number(e.target.value) })}
                />
                <b className="set-value">{lyric.lyricSize}px</b>
              </div>
              <button
                className="mini wide"
                onClick={() => {
                  void api()?.setConfig(lyric).then(() => {
                    setToast('歌词样式已保存')
                    window.setTimeout(() => setToast(''), 1600)
                  })
                }}
              >
                保存歌词样式
              </button>
              <p className="tips">底色支持 rgba（半透明）；描边是文字外的深色光晕。</p>
            </>
          )}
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
                  void api()
                    ?.saveCatalog({ items, jobs, levels: next, periodic, periodicSchemes: schemes })
                    .then((r) => {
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

              <div className="section-title">周期表配色</div>
              <div className="field">
                <span>配色</span>
                <select
                  className="text-input"
                  value={
                    customDirty
                      ? '__custom'
                      : PERIODIC_PRESETS.find(
                          (ps) =>
                            ps.scheme === periodic.scheme &&
                            JSON.stringify(ps.colors) === JSON.stringify(periodic.colors ?? {})
                        )?.id ?? '__custom'
                  }
                  onChange={(ev) => {
                    const v = ev.target.value
                    if (v === '__custom') return
                    const preset = PERIODIC_PRESETS.find((x) => x.id === v)
                    if (preset) {
                      setPeriodic({
                        scheme: preset.scheme,
                        colors: { ...preset.colors },
                        cellColors: {},
                        zoneOverrides: {},
                        zoneNames: {},
                        bg: periodic.bg
                      })
                      setCustomDirty(false)
                    }
                  }}
                >
                  <option value="__custom">自定义{ customDirty ? '（未保存）' : ''}</option>
                  {PERIODIC_PRESETS.map((ps) => (
                    <option key={ps.id} value={ps.id}>
                      {ps.name}
                    </option>
                  ))}
                </select>
              </div>
              <p className="tips">按分区改色会同时改掉整个区；单格改色只影响一个元素。改完会变成「自定义」，另存命名后才会保留。</p>

              <div className="ped-mode">
                <button
                  className={'chip' + (!pedMulti && pedMode === 'zone' ? ' on' : '')}
                  onClick={() => {
                    setPedMulti(false)
                    setPedMode('zone')
                  }}
                >
                  按分区改色
                </button>
                <button
                  className={'chip' + (!pedMulti && pedMode === 'cell' ? ' on' : '')}
                  onClick={() => {
                    // 切到单格模式时 pedKey 可能还是分区 id（'s'/'p'…），
                    // 直接 Number('s') 会得到 NaN，渲染 elementName(NaN) 会把整页打崩
                    const z = Number(pedKey)
                    if (!Number.isInteger(z) || z < 1 || z > 118) {
                      const lv = Number(lvKey)
                      setPedKey(String(Number.isInteger(lv) && lv >= 1 && lv <= 118 ? lv : 11))
                    }
                    setPedMulti(false)
                    setPedMode('cell')
                  }}
                >
                  单格改色
                </button>
                <button
                  className={'chip' + (pedMulti ? ' on' : '')}
                  onClick={() => {
                    setPedMulti(!pedMulti)
                    setPedSel([])
                  }}
                >
                  批量选区
                </button>
                <span className="tips">按分区：整区同色；单格：只改一个格子；批量选区：多选元素后统一归入新区。</span>
              </div>

              {pedMulti && (
                <div className="ped-batch">
                  <span className="ped-batch-count">已选 {pedSel.length} 个元素</span>
                  <select
                    className="text-input ped-small"
                    value=""
                    onChange={(ev) => {
                      if (ev.target.value) assignSelected(ev.target.value)
                    }}
                  >
                    <option value="">归入已有分区…</option>
                    {pedZoneRows.map((row) => (
                      <option key={row.id} value={row.id}>
                        {row.label}
                      </option>
                    ))}
                  </select>
                  <input
                    className="text-input ped-name"
                    placeholder="新选区名字"
                    value={newZoneName}
                    onChange={(ev) => setNewZoneName(ev.target.value)}
                  />
                  <input
                    type="color"
                    value={newZoneColor}
                    onChange={(ev) => setNewZoneColor(ev.target.value)}
                  />
                  <button className="mini" disabled={!pedSel.length} onClick={createZoneFromSelection}>
                    新建选区并归入
                  </button>
                  <button className="mini" onClick={() => setPedSel([])}>
                    清空选择
                  </button>
                </div>
              )}

              <div className="periodic-editor" style={{ background: periodic.bg ?? '#0e1420' }}>
                {ELEMENTS.map((el) => {
                  const [row, col] = ELEMENT_GRID_POS[el.z - 1] ?? [1, 1]
                  const key = periodicKeyOf(el, periodic)
                  const colorFor = periodicCellColor(el, periodic)
                  const active = pedMode === 'zone' ? key === pedKey : String(el.z) === pedKey
                  return (
                    <label
                      key={el.z}
                      className={
                        'ped-cell' +
                        (active ? ' on' : '') +
                        (pedMulti && pedSel.includes(el.z) ? ' sel' : '')
                      }
                      style={{ gridRow: row, gridColumn: col, background: colorFor }}
                      title={el.z + ' ' + elementName(el.z) + ' · ' + key}
                      onClick={() => {
                        if (pedMulti) {
                          setPedSel((prev) =>
                            prev.includes(el.z) ? prev.filter((z) => z !== el.z) : [...prev, el.z]
                          )
                          return
                        }
                        setPedKey(pedMode === 'zone' ? key : String(el.z))
                        setLvKind('chemistry')
                        setLvKey(el.z)
                      }}
                    >
                      <input
                        type="color"
                        className="ped-color"
                        value={colorFor}
                        onClick={(ev) => ev.stopPropagation()}
                        onChange={(ev) => {
                          setCustomDirty(true)
                          if (pedMode === 'zone') {
                            setPeriodic({
                              ...periodic,
                              colors: { ...(periodic.colors ?? {}), [key]: ev.target.value }
                            })
                          } else {
                            setPeriodic({
                              ...periodic,
                              cellColors: { ...(periodic.cellColors ?? {}), [el.z]: ev.target.value }
                            })
                          }
                        }}
                      />
                      <span className="ped-z">{el.z}</span>
                      <span className="ped-sym">{el.symbol}</span>
                    </label>
                  )
                })}
              </div>

              <div className="ped-current">
                <span>
                  当前{pedMode === 'zone' ? '分区' : '格子'}：
                  <b>{pedMode === 'zone' ? pedZoneNow : pedKey + ' ' + elementName(Number(pedKey))}</b>
                </span>
                {pedMode === 'cell' && (
                  <>
                    <span className="muted">所属分区</span>
                    <select
                      className="text-input ped-small"
                      value={periodic.zoneOverrides?.[pedSelZ] ?? ''}
                      onChange={(ev) => {
                        const v = ev.target.value
                        const nextOverrides = { ...(periodic.zoneOverrides ?? {}) }
                        if (!v) delete nextOverrides[pedSelZ]
                        else nextOverrides[pedSelZ] = v
                        setPeriodic({ ...periodic, zoneOverrides: nextOverrides })
                        setCustomDirty(true)
                      }}
                    >
                      <option value="">
                        默认（{ZONE_LABEL[defaultZoneOf(pedSelZ)] ?? defaultZoneOf(pedSelZ)}）
                      </option>
                      {pedZoneRows.map((z) => (
                        <option key={z.id} value={z.id}>
                          {z.label}
                        </option>
                      ))}
                    </select>
                    <button
                      className="mini"
                      onClick={() => {
                        const nextCells = { ...(periodic.cellColors ?? {}) }
                        delete nextCells[pedSelZ]
                        setPeriodic({ ...periodic, cellColors: nextCells })
                        setCustomDirty(true)
                      }}
                    >
                      清除本格颜色
                    </button>
                  </>
                )}
                <button className="mini" onClick={newZone}>
                  新建分区
                </button>
                <button
                  className="mini"
                  onClick={() => {
                    setPeriodic({ ...periodic, cellColors: {} })
                    setCustomDirty(true)
                  }}
                >
                  清除全部单格
                </button>
              </div>

              <div className="periodic-colors">
                {pedZoneRows.map((row) => (
                  <label key={row.id} className="color-row">
                    <input
                      type="color"
                      value={row.color}
                      onChange={(e) => {
                        setPeriodic({
                          ...periodic,
                          colors: { ...(periodic.colors ?? {}), [row.id]: e.target.value }
                        })
                        setCustomDirty(true)
                      }}
                    />
                    <span>
                      {row.label}（{row.count}）
                    </span>
                    {!['s', 'p', 'd', 'ds', 'f'].includes(row.id) &&
                      !Object.keys(ELEMENT_CATEGORY_LABEL).includes(row.id) && (
                        <input
                          className="text-input ped-name"
                          value={periodic.zoneNames?.[row.id] ?? ''}
                          placeholder="分区名"
                          onChange={(e) => {
                            setPeriodic({
                              ...periodic,
                              zoneNames: { ...(periodic.zoneNames ?? {}), [row.id]: e.target.value }
                            })
                            setCustomDirty(true)
                          }}
                        />
                      )}
                  </label>
                ))}
              </div>

              <div className="field">
                <span>底图背景</span>
                <input
                  type="color"
                  value={periodic.bg ?? '#0e1420'}
                  onChange={(e) => {
                    setPeriodic({ ...periodic, bg: e.target.value })
                    setCustomDirty(true)
                  }}
                />
              </div>

              <div className="section-title">我的配色方案</div>
              <div className="field">
                <span>方案名</span>
                <input
                  className="text-input"
                  placeholder="例如：我的五大分区 / 实验色"
                  value={schemeName}
                  onChange={(e) => setSchemeName(e.target.value)}
                />
                <button className="mini" onClick={saveScheme}>
                  存为新方案
                </button>
              </div>
              {schemes.length === 0 && (
                <p className="tips">还没有保存过方案。调好颜色后起个名字，点「存为新方案」即可保存整套配色。</p>
              )}
              <div className="periodic-colors">
                {schemes.map((s) => (
                  <div key={s.id} className="color-row">
                    <button className="mini" onClick={() => applyScheme(s)}>
                      应用
                    </button>
                    <span>{s.name}</span>
                    <button
                      className="mini"
                      onClick={() => {
                        setRenamingScheme(s.id)
                        setRenameSchemeText(s.name)
                      }}
                    >
                      重命名
                    </button>
                    <button className="mini" onClick={() => deleteScheme(s.id)}>
                      删除
                    </button>
                  </div>
                ))}
              </div>
              {renamingScheme && (
                <div className="field">
                  <span>新名字</span>
                  <input
                    className="text-input"
                    value={renameSchemeText}
                    onChange={(e) => setRenameSchemeText(e.target.value)}
                  />
                  <button className="mini" onClick={confirmRenameScheme}>
                    确定
                  </button>
                  <button className="mini" onClick={() => setRenamingScheme('')}>
                    取消
                  </button>
                </div>
              )}

              <button
                className="mini wide"
                onClick={() => saveCatalogAll()}
              >
                保存当前配色
              </button>
            </>
          )}
          {tab !== 'level' && !draft && <div className="empty">从左边选一个条目开始编辑</div>}
          {draft && (
            <>
              <div className="field">
                <span>图标</span>
                <div className="icon-picked">
                  <Icon value={String(draft.icon ?? '')} className="icon-preview" />
                  <button
                    className="mini"
                    onClick={() => {
                      void api()
                        ?.importIcon()
                        .then((v) => {
                          if (v) setField('icon', v)
                        })
                    }}
                  >
                    导入图片
                  </button>
                </div>
              </div>
              <div className="icon-grid">
                {EMOJI_PRESETS.map((e) => (
                  <button key={e} className="emoji-cell" onClick={() => setField('icon', e)}>
                    {e}
                  </button>
                ))}
              </div>
              <div className="field">
                <span>化学风格名</span>
                <input
                  className="text-input"
                  value={String(draft.name ?? '')}
                  onChange={(e) => setField('name', e.target.value)}
                />
              </div>
              <div className="field">
                <span>普通风格名</span>
                <input
                  className="text-input"
                  value={String(draft.nameNormal ?? '')}
                  onChange={(e) => setField('nameNormal', e.target.value)}
                />
              </div>
              <div className="field">
                <span>化学简介</span>
                <input
                  className="text-input"
                  value={String(draft.desc ?? '')}
                  onChange={(e) => setField('desc', e.target.value)}
                />
              </div>
              <div className="field">
                <span>普通简介</span>
                <input
                  className="text-input"
                  value={String(draft.descNormal ?? '')}
                  onChange={(e) => setField('descNormal', e.target.value)}
                />
              </div>

              {tab === 'item' && (
                <>
                  <div className="field">
                    <span>价格</span>
                    <input
                      className="text-input"
                      type="number"
                      value={Number(draft.price ?? 0)}
                      onChange={(e) => setField('price', Number(e.target.value))}
                    />
                  </div>
                  <div className="field">
                    <span>分类</span>
                    <select
                      className="text-input"
                      value={String(draft.category ?? 'meal')}
                      onChange={(e) => setField('category', e.target.value)}
                    >
                      {Object.entries(CATEGORY_LABEL).map(([k, v]) => (
                        <option key={k} value={k}>
                          {v}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="field">
                    <span>经验</span>
                    <input
                      className="text-input"
                      type="number"
                      value={Number(draft.exp ?? 0)}
                      onChange={(e) => setField('exp', Number(e.target.value) || undefined)}
                    />
                  </div>
                </>
              )}

              {tab === 'job' && (
                <>
                  <div className="field">
                    <span>类别</span>
                    <select
                      className="text-input"
                      value={String(draft.kind ?? 'work')}
                      onChange={(e) => setField('kind', e.target.value)}
                    >
                      <option value="work">工作</option>
                      <option value="study">学习</option>
                      <option value="play">玩耍</option>
                    </select>
                  </div>
                  <div className="field">
                    <span>解锁等级</span>
                    <input
                      className="text-input"
                      type="number"
                      value={Number(draft.level ?? 1)}
                      onChange={(e) => setField('level', Number(e.target.value))}
                    />
                  </div>
                  <div className="field">
                    <span>时长（分钟）</span>
                    <input
                      className="text-input"
                      type="number"
                      value={Number(draft.minutes ?? 10)}
                      onChange={(e) => setField('minutes', Number(e.target.value))}
                    />
                  </div>
                  <div className="field">
                    <span>金币</span>
                    <input
                      className="text-input"
                      type="number"
                      value={Number(draft.coin ?? 0)}
                      onChange={(e) => setField('coin', Number(e.target.value))}
                    />
                  </div>
                  <div className="field">
                    <span>经验</span>
                    <input
                      className="text-input"
                      type="number"
                      value={Number(draft.exp ?? 0)}
                      onChange={(e) => setField('exp', Number(e.target.value))}
                    />
                  </div>
                  <div className="field">
                    <span>饱食消耗</span>
                    <input
                      className="text-input"
                      type="number"
                      value={Number(draft.satiety ?? 0)}
                      onChange={(e) => setField('satiety', Number(e.target.value))}
                    />
                  </div>
                  <div className="field">
                    <span>电子消耗</span>
                    <input
                      className="text-input"
                      type="number"
                      value={Number(draft.electron ?? 0)}
                      onChange={(e) => setField('electron', Number(e.target.value))}
                    />
                  </div>
                  <div className="field">
                    <span>心情</span>
                    <input
                      className="text-input"
                      type="number"
                      value={Number(draft.mood ?? 0)}
                      onChange={(e) => setField('mood', Number(e.target.value))}
                    />
                  </div>
                </>
              )}

              <p className="tips">保存后主进程立即生效；重新打开面板即可看到新名字。</p>
            </>
          )}
        </section>
      </div>

      {toast && <div className="toast">{toast}</div>}
    </div>
  )
}
