const fs = require('fs')
const base = 'C:/Users/ASUS/Documents/deepseek-harness/default-workspace/desktop-pet/src/'

// ---- 路由：detail
{
  const p = base + 'renderer/src/main.tsx'
  let c = fs.readFileSync(p, 'utf8')
  c = c.replace(
    "import Storage from './storage/Storage'",
    "import Storage from './storage/Storage'\nimport Detail from './detail/Detail'"
  )
  c = c.replace(
    "  if (view === 'storage') return <Storage />",
    "  if (view === 'storage') return <Storage />\n  if (view === 'detail') return <Detail />"
  )
  fs.writeFileSync(p, c, 'utf8')
}

const p = base + 'renderer/src/panel/Panel.tsx'
let c = fs.readFileSync(p, 'utf8')
function rep(from, to) {
  if (!c.includes(from)) {
    console.log('MISS ::', from.slice(0, 70).replace(/\n/g, '\\n'))
    return
  }
  c = c.replace(from, to)
}

// 1) 详细改为独立窗口；新增排序/收藏/展开状态与 task
rep(
  "  const [detail, setDetail] = useState(initialTab === 'detail')",
  "  const [detail] = useState(initialTab === 'detail')"
)
rep(
  "  const job = state.job",
  `  const job = state.job
  const task =
    JOBS.find((j) => j.id === taskId && j.kind === kind) ?? JOBS.find((j) => j.kind === kind)
  const [favs, setFavs] = useState<string[]>(() => {
    try {
      return JSON.parse(window.localStorage.getItem('pet-favs') || '[]') as string[]
    } catch {
      return []
    }
  })
  const [openInfo, setOpenInfo] = useState<Record<string, boolean>>({})
  const toggleFav = (id: string): void => {
    const next = favs.includes(id) ? favs.filter((x) => x !== id) : [...favs, id]
    setFavs(next)
    window.localStorage.setItem('pet-favs', JSON.stringify(next))
  }`
)

// 2) 面板页：经费与详细按钮挨在一起；状态条两列
rep(
  `            <div
              className="detail-bar"
              style={cfg?.theme === 'day' ? { color: '#3a4a63' } : undefined}
            >
              <span>状态</span>
              <button className="mini" onClick={() => setDetail((d) => !d)}>
                {detail ? '收起详细' : '详细'}
              </button>
            </div>
            <div className="money-row">
              <span>经费</span>
              <span className="money">{state.money}￥</span>
            </div>`,
  `            <div className="top-row">
              <span className="top-label">状态</span>
              <span className="money money-inline">{state.money}￥</span>
              <button className="mini" onClick={() => api()?.openDetail()}>
                详细
              </button>
            </div>`
)
rep(
  `            {ORDER.map((key) => {
              const meta = STAT_META[key]
              const raw = state.stats[key]
              const value = flavor === 'normal' && key === 'oxidation' ? Math.round(100 - raw) : Math.round(raw)
              const rate = tickRates(state.stats)[key] * 60
              return (
                <div className="stat" key={key}>`,
  `            <div className="stat-grid">
            {ORDER.map((key) => {
              const meta = STAT_META[key]
              const raw = state.stats[key]
              const value = flavor === 'normal' && key === 'oxidation' ? Math.round(100 - raw) : Math.round(raw)
              const rate = tickRates(state.stats)[key] * 60
              return (
                <div className="stat" key={key}>`
)
rep(
  `                </div>
              )
            })}

            {detail && (`,
  `                </div>
              )
            })}
            </div>

            {false && (`
)

// 3) 互动页：三栏横版
const interactStart = c.indexOf("        {tab === 'interact' && (")
const interactEnd = c.indexOf("        {tab === 'shop' && (")
if (interactStart < 0 || interactEnd < 0) {
  console.log('MISS :: interact block bounds')
} else {
  const block = c.slice(interactStart, interactEnd)
  const replaced = `        {tab === 'interact' && (
          <div className="interact-layout">
            <aside className="side">
              <div className="side-title">互动分类</div>
              {([
                ['work', '工作'],
                ['study', '学习'],
                ['play', '玩耍']
              ] as const).map(([k, label]) => (
                <button
                  key={k}
                  className={'side-item' + (kind === k ? ' on' : '')}
                  onClick={() => {
                    setKind(k)
                    setTaskId(JOBS.find((j) => j.kind === k)?.id ?? '')
                  }}
                >
                  {label}
                </button>
              ))}
              <div className="side-title">日常</div>
              <button className="side-item" onClick={() => void call('sleep')}>
                {state.sleeping ? '叫醒' : '睡觉'}
              </button>
              <button className="side-item" onClick={() => void call('pet')}>
                摸摸头
              </button>
              <button className="side-item" onClick={() => setTab('shop')}>
                {flavor === 'normal' ? '去商店' : '去试剂店'}
              </button>
            </aside>

            <div className="center-col">
              <div className="col-title">互动内容</div>
              <select className="text-input" value={taskId} onChange={(e) => setTaskId(e.target.value)}>
                {JOBS.filter((j) => j.kind === kind).map((j) => (
                  <option key={j.id} value={j.id}>
                    {jobName(j.id)}
                    {level < j.level ? '（需 Lv.' + j.level + '）' : ''}
                  </option>
                ))}
              </select>
              <div className="illus">
                <div className="illus-name">{task ? jobName(task.id) : '—'}</div>
                <div className="illus-lv">Lv.{level}</div>
              </div>
              {job && (
                <div className="job">
                  <div className="job-top">
                    <span>进行中 · {jobName(job.id)}</span>
                    <span>{Math.max(0, Math.ceil((job.endAt - now) / 1000))}s</span>
                  </div>
                  <div className="bar job-bar">
                    <i
                      style={{
                        width: Math.min(
                          100,
                          Math.max(0, ((now - job.startAt) / (job.endAt - job.startAt)) * 100)
                        ) + '%',
                        background: '#ffd54a'
                      }}
                    />
                  </div>
                </div>
              )}
            </div>

            <div className="info-col">
              {task && (
                <>
                  <div className="info-head">
                    <span>经验</span>
                    <span className="info-strong">{Math.round(task.exp * mult)}</span>
                  </div>
                  <div className="info-row">
                    <span>{FLAVOR_LABELS[flavor].satiety}消耗</span>
                    <span className="info-warn">−{task.satiety}</span>
                  </div>
                  <div className="info-row">
                    <span>{FLAVOR_LABELS[flavor].electron}消耗</span>
                    <span className="info-warn">−{task.electron}</span>
                  </div>
                  <div className="info-row">
                    <span>心情</span>
                    <span className={task.mood >= 0 ? 'info-good' : 'info-warn'}>
                      {task.mood > 0 ? '+' : ''}
                      {task.mood}
                    </span>
                  </div>
                  <div className="info-row">
                    <span>等级限制</span>
                    <span>Lv.{task.level}</span>
                  </div>
                  <div className="info-row">
                    <span>花费时间</span>
                    <span>{task.minutes} 分钟</span>
                  </div>
                  <div className="info-row">
                    <span>金币</span>
                    <span className="money">◆ {Math.round(task.coin * mult)}</span>
                  </div>
                  <div className="info-row">
                    <span>奖励倍率</span>
                    <span>×{mult.toFixed(2)}</span>
                  </div>
                  <button
                    className="mini wide"
                    disabled={level < task.level || !!job}
                    onClick={() => void call('work', task.id)}
                  >
                    {level < task.level
                      ? '需要 Lv.' + task.level
                      : job?.id === task.id
                        ? '进行中'
                        : '开始' + (kind === 'study' ? '学习' : kind === 'play' ? '玩耍' : '工作')}
                  </button>
                </>
              )}
            </div>
          </div>
        )}

`
  c = c.slice(0, interactStart) + replaced + c.slice(interactEnd)
}

// 4) 商店卡片：收藏 + 详细图标，加成默认隐藏
rep(
  `                        <div className="card" key={item.id}>
                          <div className="card-name">{itemName(item)}</div>
                          <div className="card-effect">{effectText(item, flavor)}</div>
                          <div className="card-foot">
                            <span className="price">◆ {item.price}</span>
                            <button
                              className="mini"
                              disabled={poor}
                              onClick={() => void call('buy', item.id)}
                            >
                              领用
                            </button>
                          </div>
                        </div>`,
  `                        <div className="card" key={item.id}>
                          <div className="card-icons">
                            <button className="icon-btn small" onClick={() => toggleFav(item.id)}>
                              {favs.includes(item.id) ? '★' : '☆'}
                            </button>
                            <button
                              className="icon-btn small"
                              onClick={() =>
                                setOpenInfo((s) => ({ ...s, [item.id]: !s[item.id] }))
                              }
                            >
                              ☰
                            </button>
                          </div>
                          <div className="card-name">{itemName(item)}</div>
                          {openInfo[item.id] && (
                            <div className="card-effect">{effectText(item, flavor)}</div>
                          )}
                          <div className="card-foot">
                            <span className="price">◆ {item.price}</span>
                            <button
                              className="mini"
                              disabled={poor}
                              onClick={() => void call('buy', item.id)}
                            >
                              购买
                            </button>
                          </div>
                        </div>`
)

fs.writeFileSync(p, c, 'utf8')
console.log('panel p30 patched')
