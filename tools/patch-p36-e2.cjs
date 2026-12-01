const fs = require('fs')
const base = 'C:/Users/ASUS/Documents/deepseek-harness/default-workspace/desktop-pet/src/renderer/src/'
const p = base + 'detail/Detail.tsx'
let c = fs.readFileSync(p, 'utf8')

function rep(from, to) {
  if (!c.includes(from)) {
    console.log('MISS ::', from.slice(0, 70).replace(/\n/g, '\\n'))
    return
  }
  c = c.replace(from, to)
}

// Icon 组件 + 普通等级默认描述 + LEVEL_CAP_NORMAL 导入
rep(
  "import { Icon } from '../ui/Icon'",
  "import { Icon } from '../ui/Icon'"
)
if (!c.includes("from '../ui/Icon'")) {
  rep(
    "import '../panel/panel.css'",
    "import { Icon } from '../ui/Icon'\nimport '../panel/panel.css'"
  )
}
rep(
  "import type { PetSave } from '../../../shared/petState'",
  "import type { PetSave } from '../../../shared/petState'\nimport { LEVEL_CAP_NORMAL } from '../../../shared/petState'"
)

// 默认普通等级描述
rep(
  "const GROUP_POS: Array<[number, number]> = (() => {",
  `const DEFAULT_NORMAL_DESC: Record<number, string> = {
  1: '一切的开始',
  2: '第一次站起来',
  3: '学会了一点点',
  5: '小有起色',
  10: '两位数了',
  15: '渐渐熟练',
  20: '半个大人',
  25: '能独当一面了',
  30: '熟悉的味道',
  40: '开始被人依赖',
  50: '值得纪念的一半',
  75: '走得比想象中远',
  100: '三位数！',
  150: '还在一路往上',
  200: '两百级，故事还在继续',
  250: '很久很久以后',
  300: '终点？不，是新的起点'
}

const GROUP_POS: Array<[number, number]> = (() => {`
)

// 插入等级预览 JSX（放在活动日志之后、组件 return 结束前）
const anchor = `      {tab === 'log' && (`
const idx = c.indexOf(anchor)
if (idx < 0) {
  console.log('MISS log tab anchor')
} else {
  const levelsJSX = `      {tab === 'levels' && (
        <>
          {flavor === 'normal' ? (
            <div className="level-list">
              {Array.from({ length: LEVEL_CAP_NORMAL }, (_, i) => i + 1)
                .filter((n) => {
                  const meta = levels.normal?.[String(n)]
                  const hasUnlock = JOBS.some((j) => j.level === n)
                  return n === level || n % 10 === 0 || !!meta?.desc || hasUnlock
                })
                .map((n) => {
                  const meta = levels.normal?.[String(n)]
                  const unlocked = JOBS.filter((j) => j.level === n)
                  return (
                    <div
                      className={'level-row' + (n === level ? ' on' : '')}
                      key={n}
                      onClick={() => setNormalSel(n)}
                    >
                      <div className="level-row-head">
                        <b className={normalSel === n ? 'level-now' : ''}>Lv.{n}</b>
                        <Icon value={meta?.icon} />
                        <span className="level-row-desc">
                          {meta?.desc ?? DEFAULT_NORMAL_DESC[n] ?? ''}
                        </span>
                      </div>
                      {unlocked.length > 0 && (
                        <div className="level-row-unlocks">
                          {unlocked.map((j) => (
                            <span key={j.id} className="unlock-chip">
                              {j.icon} {jobName(j.id)}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  )
                })}
              <p className="tips">普通文本的等级上限是 {LEVEL_CAP_NORMAL}，当前 Lv.{level}。</p>
            </div>
          ) : (
            <>
              <div className="periodic">
                {ELEMENTS.map((el) => {
                  const [row, col] = GROUP_POS[el.z - 1] ?? [1, 1]
                  return (
                    <button
                      key={el.z}
                      className={
                        'pt-cell block-' +
                        el.block +
                        (selZ === el.z ? ' on' : '') +
                        (level % MAX_LEVEL === el.z ? ' cur' : '')
                      }
                      style={{ gridRow: row, gridColumn: col, background: el.color }}
                      onClick={() => {
                        setSelZ(el.z)
                        setInfo('')
                      }}
                      title={elementName(el.z)}
                    >
                      <span className="pt-z">{el.z}</span>
                      <span className="pt-sym">{el.symbol}</span>
                    </button>
                  )
                })}
              </div>

              <div className="element-panel">
                <div className="element-head">
                  <b>
                    {selZ} {elementName(selZ)} {ELEMENTS[selZ - 1].symbol}
                  </b>
                  <span className="muted">{ELEMENTS[selZ - 1].configSuper}</span>
                  <span className="muted">当前 Lv.{level}</span>
                  <button
                    className="mini"
                    onClick={() => {
                      setInfoLoading(true)
                      void api()
                        ?.getElementInfo(selZ, elementName(selZ), ELEMENTS[selZ - 1].symbol)
                        .then((r) => {
                          setInfo(r.text)
                          setInfoLoading(false)
                        })
                    }}
                  >
                    {infoLoading ? '搜索中…' : '联网查元素特征'}
                  </button>
                </div>
                <div className="element-desc">
                  {levels.chemistry?.[String(selZ)]?.desc ??
                    (info || '（点右侧按钮联网查询该元素的化学 / 物理特征）')}
                </div>
                <div className="element-unlocks">
                  {JOBS.filter((j) => j.level === selZ).map((j) => (
                    <span key={j.id} className="unlock-chip">
                      {j.icon} {jobName(j.id)}
                    </span>
                  ))}
                </div>
              </div>

              <div className="level-rows">
                {JOBS.reduce<number[]>((acc, j) => (acc.includes(j.level) ? acc : [...acc, j.level]), [])
                  .sort((a, b) => a - b)
                  .map((n) => (
                    <div
                      className={'level-row' + (n === level ? ' on' : '')}
                      key={n}
                      onClick={() => {
                        setSelZ(((n - 1) % MAX_LEVEL) + 1)
                        setInfo('')
                      }}
                    >
                      <div className="level-row-head">
                        <b>
                          Lv.{n} {levelLabelWrapped(n).symbol}
                        </b>
                        <span className="muted">{levelLabelWrapped(n).config}</span>
                        <span className="level-row-desc">
                          {levels.chemistry?.[String(n)]?.desc ?? ''}
                        </span>
                      </div>
                      <div className="level-row-unlocks">
                        {JOBS.filter((j) => j.level === n).map((j) => (
                          <span key={j.id} className="unlock-chip">
                            {j.icon} {jobName(j.id)}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
              </div>
            </>
          )}
        </>
      )}

`
  c = c.slice(0, idx) + levelsJSX + c.slice(idx)
}

fs.writeFileSync(p, c, 'utf8')
console.log('detail levels tab patched')
