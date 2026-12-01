const fs = require('fs')
const p = 'C:/Users/ASUS/Documents/deepseek-harness/default-workspace/desktop-pet/src/renderer/src/detail/Detail.tsx'
let c = fs.readFileSync(p, 'utf8')

function rep(from, to) {
  if (!c.includes(from)) {
    console.log('MISS ::', from.slice(0, 70).replace(/\n/g, '\\n'))
    return
  }
  c = c.replace(from, to)
}

// 导入
rep(
  "import { FLAVOR_LABELS, NORMAL_ITEM_NAMES, NORMAL_JOB_NAMES, type Flavor } from '../../../shared/flavor'",
  "import { ELEMENTS, elementName, levelLabelWrapped, MAX_LEVEL } from '../../../shared/elements'\nimport { getCatalogLevels, type CatalogLevels } from '../../../shared/catalog'\nimport { FLAVOR_LABELS, NORMAL_ITEM_NAMES, NORMAL_JOB_NAMES, type Flavor } from '../../../shared/flavor'"
)

// 页签类型
rep(
  "type Tab = 'stat' | 'summary' | 'birthday' | 'log'",
  "type Tab = 'stat' | 'summary' | 'birthday' | 'log' | 'levels'"
)

// 状态
rep(
  "  const [birthday, setBirthday] = useState('')",
  `  const [birthday, setBirthday] = useState('')
  const [levels, setLevels] = useState<CatalogLevels>({})
  const [selZ, setSelZ] = useState(1)
  const [info, setInfo] = useState('')
  const [infoLoading, setInfoLoading] = useState(false)
  const [normalSel, setNormalSel] = useState(1)`
)

// 读取 catalog levels
rep(
  "    void a?.getConfig().then((c) => {",
  `    void a?.getCatalog().then((cat) => {
      try {
        setLevels(((cat as { levels?: CatalogLevels }).levels ?? {}) as CatalogLevels)
      } catch {
        setLevels({})
      }
    })
    void a?.getConfig().then((c) => {`
)

// 页签按钮加一个
rep(
  `          ['birthday', '生日祝福'],
          ['log', '活动日志']`,
  `          ['birthday', '生日祝福'],
          ['log', '活动日志'],
          ['levels', '等级预览']`
)

// 周期表在 / 格子位置
const cs = `
const GROUP_POS: Array<[number, number]> = (() => {
  const pos: Array<[number, number]> = []
  const set = (z: number, row: number, col: number): void => {
    pos[z - 1] = [row, col]
  }
  set(1, 1, 1)
  set(2, 1, 18)
  // 第 2、3 周期
  for (let i = 0; i < 8; i++) {
    set(3 + i, 2, i < 2 ? i + 1 : i + 11)
    set(11 + i, 3, i < 2 ? i + 1 : i + 11)
  }
  // 第 4、5 周期
  for (let i = 0; i < 18; i++) {
    set(19 + i, 4, i + 1)
    set(37 + i, 5, i + 1)
  }
  // 第 6 周期：55、56 在 1、2 列；57~71 镧系单独一行；72~86 从第 4 列开始
  set(55, 6, 1)
  set(56, 6, 2)
  for (let i = 0; i < 15; i++) set(57 + i, 8, 3 + i)
  for (let i = 0; i < 15; i++) set(72 + i, 6, 4 + i)
  // 第 7 周期
  set(87, 7, 1)
  set(88, 7, 2)
  for (let i = 0; i < 15; i++) set(89 + i, 9, 3 + i)
  for (let i = 0; i < 15; i++) set(104 + i, 7, 4 + i)
  return pos
})()
`

// 在组件前插入 GROUP_POS
rep(
  "export default function Detail(): React.ReactElement {",
  cs + "\nexport default function Detail(): React.ReactElement {"
)

fs.writeFileSync(p, c, 'utf8')
console.log('detail level prep patched')
