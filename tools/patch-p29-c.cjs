const fs = require('fs')
const p = 'C:/Users/ASUS/Documents/deepseek-harness/default-workspace/desktop-pet/src/renderer/src/panel/Panel.tsx'
let c = fs.readFileSync(p, 'utf8')

function rep(from, to) {
  if (!c.includes(from)) {
    console.log('MISS ::', from.slice(0, 70).replace(/\n/g, '\\n'))
    return
  }
  c = c.replace(from, to)
}

// 排序状态
rep(
  "  const [renamePid, setRenamePid] = useState('')",
  "  const [renamePid, setRenamePid] = useState('')\n  const [sortBy, setSortBy] = useState<'default' | 'name' | 'price-asc' | 'price-desc'>('default')"
)

// 投喂页：左侧分类栏 + 右侧卡片
rep(
  `        {tab === 'feed' && (
          <>
            <ChipsRow>
              {(['all', 'meal', 'drink', 'drug', 'gear', 'book', 'gift'] as const).map((c) => (
                <button
                  key={c}
                  className={\`chip \${cat === c ? 'on' : ''}\`}
                  onClick={() => setCat(c)}
                >
                  {c === 'all' ? '全部' : catLabel(c)}
                </button>
              ))}
            </ChipsRow>
            {ITEMS.filter(
              (i) => (cat === 'all' || i.category === cat) && (state.inventory[i.id] ?? 0) > 0
            ).length === 0 && (
              <div className="empty">
                这里还没有东西，去
                <span className="link" onClick={() => setTab('shop')}>
                  试剂店
                </span>
                领用一点吧
              </div>
            )}
            <div className="shop-grid">
              {ITEMS.filter(
                (i) => (cat === 'all' || i.category === cat) && (state.inventory[i.id] ?? 0) > 0
              ).map((item) => (
                <div className="card" key={item.id}>
                  <div className="card-name">
                    {itemName(item)} <span className="count">×{state.inventory[item.id]}</span>
                  </div>
                  <div className="card-effect">{effectText(item, flavor)}</div>
                  <div className="card-foot">
                    <span className="price">{catLabel(item.category)}</span>
                    <button className="mini" onClick={() => void call('use', item.id)}>
                      使用
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}`,
  `        {tab === 'feed' && (
          <div className="store-layout">
            <aside className="side">
              <div className="side-title">物品分类</div>
              {(['all', 'meal', 'drink', 'drug', 'gear', 'book', 'gift'] as const).map((c) => (
                <button
                  key={c}
                  className={'side-item' + (cat === c ? ' on' : '')}
                  onClick={() => setCat(c)}
                >
                  {c === 'all' ? '全部' : catLabel(c)}
                </button>
              ))}
            </aside>
            <div className="store-main">
              {ITEMS.filter(
                (i) => (cat === 'all' || i.category === cat) && (state.inventory[i.id] ?? 0) > 0
              ).length === 0 && (
                <div className="empty">
                  这里还没有东西，去
                  <span className="link" onClick={() => setTab('shop')}>
                    商店
                  </span>
                  领用一点吧
                </div>
              )}
              <div className="shop-grid wide">
                {ITEMS.filter(
                  (i) => (cat === 'all' || i.category === cat) && (state.inventory[i.id] ?? 0) > 0
                ).map((item) => (
                  <div className="card" key={item.id}>
                    <div className="card-name">
                      {itemName(item)} <span className="count">×{state.inventory[item.id]}</span>
                    </div>
                    <div className="card-effect">{effectText(item, flavor)}</div>
                    <div className="card-foot">
                      <span className="price">{catLabel(item.category)}</span>
                      <button className="mini" onClick={() => void call('use', item.id)}>
                        使用
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}`
)

// 商店页：左侧分类 + 排序，右侧卡片
rep(
  `            <ChipsRow>
              {(['all', 'meal', 'drink', 'drug', 'gear', 'book', 'gift'] as const).map((c) => (
                <button
                  key={c}
                  className={\`chip \${cat === c ? 'on' : ''}\`}
                  onClick={() => setCat(c)}
                >
                  {c === 'all' ? '全部' : catLabel(c)}
                </button>
              ))}
            </ChipsRow>
            <div className="shop-grid">
              {ITEMS.filter((i) => cat === 'all' || i.category === cat).map((item) => {
                const poor = state.money < item.price
                return (
                  <div className="card" key={item.id}>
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
                  </div>
                )
              })}
            </div>`,
  `            <div className="store-layout">
              <aside className="side">
                <div className="side-title">商品分类</div>
                {(['all', 'meal', 'drink', 'drug', 'gear', 'book', 'gift'] as const).map((c) => (
                  <button
                    key={c}
                    className={'side-item' + (cat === c ? ' on' : '')}
                    onClick={() => setCat(c)}
                  >
                    {c === 'all' ? '全部' : catLabel(c)}
                  </button>
                ))}
                <div className="side-title">排序方式</div>
                {([
                  ['default', '按默认'],
                  ['name', '按名字'],
                  ['price-asc', '价格升序'],
                  ['price-desc', '价格降序']
                ] as const).map(([k, label]) => (
                  <button
                    key={k}
                    className={'side-item' + (sortBy === k ? ' on' : '')}
                    onClick={() => setSortBy(k)}
                  >
                    {label}
                  </button>
                ))}
              </aside>
              <div className="store-main">
                <div className="shop-grid wide">
                  {ITEMS.filter((i) => cat === 'all' || i.category === cat)
                    .slice()
                    .sort((a, b) => {
                      if (sortBy === 'name') return itemName(a).localeCompare(itemName(b), 'zh')
                      if (sortBy === 'price-asc') return a.price - b.price
                      if (sortBy === 'price-desc') return b.price - a.price
                      return 0
                    })
                    .map((item) => {
                      const poor = state.money < item.price
                      return (
                        <div className="card" key={item.id}>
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
                        </div>
                      )
                    })}
                </div>
              </div>
            </div>`
)

fs.writeFileSync(p, c, 'utf8')
console.log('store layout patched')
