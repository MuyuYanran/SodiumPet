const fs = require('fs')
const base = 'C:/Users/ASUS/Documents/deepseek-harness/default-workspace/desktop-pet/src/'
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

// ---- elements.ts：中文名 + 超 118 的循环标签
{
  const p = base + 'shared/elements.ts'
  let c = fs.readFileSync(p, 'utf8')
  c += `

/** 元素中文名（按原子序数） */
export const ELEMENT_NAMES: string[] = [
  '氢','氦','锂','铍','硼','碳','氮','氧','氟','氖',
  '钠','镁','铝','硅','磷','硫','氯','氩','钾','钙',
  '钪','钛','钒','铬','锰','铁','钴','镍','铜','锌',
  '镓','锗','砷','硒','溴','氪','铷','锶','钇','锆',
  '铌','钼','锝','钌','铑','钯','银','镉','铟','锡',
  '锑','碲','碘','氙','铯','钡','镧','铈','镨','钕',
  '钷','钐','铕','钆','铽','镝','钬','铒','铥','镱',
  '镥','铪','钽','钨','铼','锇','铱','铂','金','汞',
  '铊','铅','铋','钋','砹','氡','钫','镭','锕','钍',
  '镤','铀','镎','钚','镅','锔','锫','锎','锿','镄',
  '钔','锘','铹','𬬻','𬭊','𬭳','𬭛','𬭶','鿏','𫟼',
  '𬬭','鿔','鿭','𫓧','镆','𫟷','鿬','鿫'
]

export function elementName(level: number): string {
  return ELEMENT_NAMES[elementOf(level).z - 1] ?? ''
}

export interface WrappedLevelLabel {
  prefix: string
  symbol: string
  name: string
  config: string
  z: number
}

/**
 * 超 118 级后的循环显示：前缀带上上个周期的最大符号（118 Uuo），
 * 再接 1H 1s¹ 这样的循环元素。
 */
export function levelLabelWrapped(level: number): WrappedLevelLabel {
  const cycles = Math.floor((Math.max(1, level) - 1) / MAX_LEVEL)
  const z = ((Math.max(1, level) - 1) % MAX_LEVEL) + 1
  const el = elementOf(z)
  return {
    prefix: cycles > 0 ? '118 Uuo' : '',
    symbol: el.symbol,
    name: ELEMENT_NAMES[z - 1] ?? '',
    config: el.configSuper,
    z
  }
}
`
  fs.writeFileSync(p, c, 'utf8')
}

// ---- petState：经验曲线（等级需求递增）+ 普通上限 300
patch('shared/petState.ts', [
  [
    `export function levelOf(exp: number): number {
  return Math.min(118, 1 + Math.floor(exp / 50))
}`,
    `/** 普通文本模式允许的等级上限（大于化学的 118，便于倍率计算） */
export const LEVEL_CAP_NORMAL = 300
/** 化学文本模式显示上限 */
export const LEVEL_CAP_CHEM = 118

/** 升到 level+1 需要的经验：随等级递增，避免前期飞快升级 */
export function expForNext(level: number): number {
  return 50 + (Math.max(1, level) - 1) * 15
}

/** 累计到 level 级总共需要的经验 */
export function expUntil(level: number): number {
  let sum = 0
  for (let l = 1; l < level; l++) sum += expForNext(l)
  return sum
}

export function levelOf(exp: number): number {
  let lv = 1
  let acc = 0
  while (lv < 500) {
    const need = expForNext(lv)
    if (exp < acc + need) break
    acc += need
    lv += 1
  }
  return lv
}`
  ],
  [
    `export function expProgress(exp: number): { level: number; cur: number; need: number } {
  const level = levelOf(exp)
  const cur = exp % 50
  return { level, cur, need: 50 }
}`,
    `export function expProgress(exp: number): { level: number; cur: number; need: number } {
  const level = levelOf(exp)
  let acc = 0
  for (let l = 1; l < level; l++) acc += expForNext(l)
  return { level, cur: exp - acc, need: expForNext(level) }
}`
  ]
])

console.log('elements + exp curve patched')
