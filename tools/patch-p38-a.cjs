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

// 普通等级特殊描述补充
rep(
  `const DEFAULT_NORMAL_DESC: Record<number, string> = {
  1: '一切的开始',`,
  `const DEFAULT_NORMAL_DESC: Record<number, string> = {
  1: '一切的开始',
  2: '第一次自己站起来',
  3: '学会了一点点新东西',
  4: '还会更好',
  5: '小有起色',
  6: '手感来了',
  7: '慢慢变得可靠',
  8: '我们都在长大',
  9: '离两位数只差一步',
  10: '两位数了`
)

// 等级预览模式切换状态
rep(
  "  const [normalSel, setNormalSel] = useState(1)",
  "  const [normalSel, setNormalSel] = useState(1)\n  const [lvMode, setLvMode] = useState<'auto' | 'chemistry' | 'normal'>('auto')"
)

// 元素联网结果显示独立区块（不再被内置文案挡住）
rep(
  `                <div className="element-desc">
                  {levels.chemistry?.[String(selZ)]?.desc ?? ELEMENT_FLAVOR[selZ] ?? info ?? ''}
                </div>`,
  `                <div className="element-desc">
                  {levels.chemistry?.[String(selZ)]?.desc ?? ELEMENT_FLAVOR[selZ] ?? ''}
                </div>
                {info && <div className="element-online">🔎 {info}</div>}`
)

// 等级页顶部：化学 / 普通 切换
rep(
  `      {tab === 'levels' && (
        <>
          {flavor === 'normal' ? (`,
  `      {tab === 'levels' && (
        <>
          <div className="level-mode">
            {([
              ['auto', '跟随当前文本风格'],
              ['chemistry', '化学（元素周期表）'],
              ['normal', '普通（纯数字等级）']
            ] as const).map(([k, label]) => (
              <button
                key={k}
                className={'set-tab' + ((lvMode === k ? ' on' : '') ?? '')}
                onClick={() => setLvMode(k)}
              >
                {label}
              </button>
            ))}
          </div>
          {(lvMode === 'auto' ? flavor === 'normal' : lvMode === 'normal') ? (`
)

fs.writeFileSync(p, c, 'utf8')
console.log('detail level mode patched')
