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

// 1) GROUP_POS 移到 shared/elements.ts，供详情与编辑器共用
{
  const p = base + 'shared/elements.ts'
  let c = fs.readFileSync(p, 'utf8')
  c += `

/** 周期表格子的 (行, 列) 位置：镧系/锕系单独成行 */
export const ELEMENT_GRID_POS: Array<[number, number]> = (() => {
  const pos: Array<[number, number]> = []
  const set = (z: number, row: number, col: number): void => {
    pos[z - 1] = [row, col]
  }
  set(1, 1, 1)
  set(2, 1, 18)
  for (let i = 0; i < 8; i++) {
    set(3 + i, 2, i < 2 ? i + 1 : i + 11)
    set(11 + i, 3, i < 2 ? i + 1 : i + 11)
  }
  for (let i = 0; i < 18; i++) {
    set(19 + i, 4, i + 1)
    set(37 + i, 5, i + 1)
  }
  set(55, 6, 1)
  set(56, 6, 2)
  for (let i = 0; i < 15; i++) set(57 + i, 8, 3 + i)
  for (let i = 0; i < 15; i++) set(72 + i, 6, 4 + i)
  set(87, 7, 1)
  set(88, 7, 2)
  for (let i = 0; i < 15; i++) set(89 + i, 9, 3 + i)
  for (let i = 0; i < 15; i++) set(104 + i, 7, 4 + i)
  return pos
})()
`
  fs.writeFileSync(p, c, 'utf8')
}

// 2) Detail 改用 shared 的位置表
{
  const p = base + 'renderer/src/detail/Detail.tsx'
  let c = fs.readFileSync(p, 'utf8')
  c = c.replace(/const GROUP_POS: Array<\[number, number\]> = \(\(\) => \{[\s\S]*?\}\)\(\)\n/, '')
  c = c.replace('const GROUP_POS[el.z - 1] ?? [1, 1]', 'const [row, col] = ELEMENT_GRID_POS[el.z - 1] ?? [1, 1]')
    .replace('GROUP_POS[el.z - 1] ?? [1, 1]', 'ELEMENT_GRID_POS[el.z - 1] ?? [1, 1]')
  if (!c.includes('ELEMENT_GRID_POS')) {
    console.log('MISS detail grid pos usage')
  }
  c = c.replace(
    "  CATEGORY_COLORS,",
    "  CATEGORY_COLORS,\n  ELEMENT_GRID_POS,"
  )
  fs.writeFileSync(p, c, 'utf8')
}

console.log('grid positions shared')
