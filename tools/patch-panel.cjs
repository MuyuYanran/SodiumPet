const fs = require('fs')
const p = 'C:/Users/ASUS/Documents/deepseek-harness/default-workspace/desktop-pet/src/renderer/src/panel/Panel.tsx'
let c = fs.readFileSync(p, 'utf8')

function rep(from, to) {
  if (!c.includes(from)) {
    console.log('MISS:', from.slice(0, 60).replace(/\n/g, '\\n'))
    return
  }
  c = c.replace(from, to)
}

// 1. imports
rep(
  "  statusText,\n  tickRates,",
  "  statusText,\n  tickRates,\n  rewardMultiplier,"
)

// 2. initial tab / detail from query
rep(
  "  const [tab, setTab] = useState<TabId>(() => ((new URLSearchParams(location.search).get('tab') as TabId) || 'panel'))",
  "  const initial = new URLSearchParams(location.search)\n  const initialTab = initial.get('tab') || 'panel'\n  const initialArg = initial.get('arg') || ''\n  const [tab, setTab] = useState<TabId>(() =>\n    initialTab === 'detail' ? 'panel' : ((initialTab as TabId) || 'panel')\n  )\n  const [detail, setDetail] = useState(initialTab === 'detail')"
)

// 3. interact: sleep button
rep(
  `              <button className="action" onClick={() => void call('rest')}>
                <span className="action-label">休息</span>
                <span className="action-meta">电子 +25</span>
              </button>`,
  `              <button className="action" onClick={() => void call('sleep')}>
                <span className="action-label">{state.sleeping ? '叫醒' : '睡觉'}</span>
                <span className="action-meta">{state.sleeping ? '把她叫起来' : '电子回充中'}</span>
              </button>`
)

// 4. job rows show multiplier
rep(
  `                        {j.minutes} 分钟 · ◆{j.coin} · 经验 {j.exp}
                      </div>`,
  `                        {j.minutes} 分钟 · ◆{Math.round(j.coin * mult)} · 经验 {Math.round(j.exp * mult)}
                      </div>`
)
rep(
  `                        {j.minutes} 分钟 · 经验 {j.exp} · 电子 −{j.electron}`,
  `                        {j.minutes} 分钟 · 经验 {Math.round(j.exp * mult)} · 电子 −{j.electron}`
)

// 5. multiplier variable after level
rep(
  "  const exp = expProgress(state.exp)",
  "  const exp = expProgress(state.exp)\n  const mult = rewardMultiplier(exp.level)"
)

// 6. scale slider max
rep(
  `                min={0.7}
                max={1.5}
                step={0.05}`,
  `                min={0.7}
                max={3}
                step={0.05}`
)

// 7. detail block inside panel tab
rep(
  `            <div className="stat" key={key}>`,
  `            <div className="stat" key={key}>`
)

// 8. settings: theme toggle + accent after scale field
rep(
  `            <label className="field">
              <span>裁掉顶部 <b>{cfg.cropTop}px</b></span>`,
  `            <div className="toggle-row">
              <span>夜间模式</span>
              <input
                type="checkbox"
                checked={cfg.theme === 'night'}
                onChange={(e) => void patchConfig({ theme: e.target.checked ? 'night' : 'day' })}
              />
            </div>
            <label className="field">
              <span>主色 <b>{cfg.accent}</b></span>
              <div className="swatches">
                {['#ffd54a', '#6fc8ff', '#ff8fb1', '#8ef0b0', '#cf9bff'].map((color) => (
                  <button
                    key={color}
                    className={\`swatch \${cfg.accent === color ? 'on' : ''}\`}
                    style={{ background: color }}
                    onClick={() => void patchConfig({ accent: color })}
                  />
                ))}
              </div>
            </label>
            <label className="field">
              <span>裁掉顶部 <b>{cfg.cropTop}px</b></span>`
)

// 9. persona extra textarea in AI section, before 保存 AI 设置 button
rep(
  `                <button
                  className="mini"
                  onClick={() => {
                    if (!llm) return`,
  `                <label className="field">
                  <span>人设补充（会追加到系统提示词）</span>
                  <textarea
                    className="text-area"
                    rows={4}
                    value={llm.personaExtra}
                    placeholder="例如：今天刚考完试，有点累；最喜欢石蜡油的味道"
                    onChange={(e) => setLlm({ ...llm, personaExtra: e.target.value })}
                  />
                </label>
                <button
                  className="mini"
                  onClick={() => {
                    if (!llm) return`
)
rep(
  `                      temperature: llm.temperature,
                      enabled: llm.enabled`,
  `                      temperature: llm.temperature,
                      enabled: llm.enabled,
                      personaExtra: llm.personaExtra`
)

// 10. detail toggle button in panel tab header area
rep(
  `          <>
            <div className="money-row">`,
  `          <>
            <div className="detail-bar">
              <span>状态</span>
              <button className="mini" onClick={() => setDetail((d) => !d)}>
                {detail ? '收起详细' : '详细'}
              </button>
            </div>
            <div className="money-row">`
)

// 11. detail table after stats
rep(
  `            {job && (
              <div className="job">`,
  `            {detail && (
              <div className="detail-table">
                {ORDER.map((key) => (
                  <div className="detail-line" key={key}>
                    <span>{STAT_META[key].label}</span>
                    <span className="muted">
                      {state.stats[key].toFixed(2)} / 100
                    </span>
                    <span className="muted">
                      {(tickRates(state.stats)[key] * 60).toFixed(2)}/min
                    </span>
                  </div>
                ))}
                <div className="detail-line">
                  <span>累计任务</span>
                  <span className="muted">{state.jobsDone} 次</span>
                  <span className="muted">倍率 ×{mult.toFixed(2)}</span>
                </div>
              </div>
            )}

            {job && (
              <div className="job">`
)

fs.writeFileSync(p, c, 'utf8')
console.log('patched Panel.tsx')
