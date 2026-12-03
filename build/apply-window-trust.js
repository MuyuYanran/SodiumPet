/**
 * 在每处 `xxx = new BrowserWindow({ ... })` 之后插入 trustContents(xxx.webContents)
 * 幂等：已插入的不会重复。
 */
const fs = require('node:fs')

const file = process.argv[2]
let src = fs.readFileSync(file, 'utf8')

if (src.includes('trustContents(')) {
  console.log('already applied')
  process.exit(0)
}

const lines = src.split('\n')
const out = []
let count = 0

for (let i = 0; i < lines.length; i++) {
  const line = lines[i]
  out.push(line)

  const m = line.match(/^(\s*)(\w+)\s*=\s*new BrowserWindow\(\{/)
  if (!m) continue

  const indent = m[1]
  const name = m[2]

  // 从本行开始向后找到配平的 `})`
  let depth = 0
  let closedAt = -1
  let started = false
  for (let j = i; j < lines.length; j++) {
    for (const ch of lines[j]) {
      if (ch === '{' || ch === '(') {
        depth++
        started = true
      } else if (ch === '}' || ch === ')') {
        depth--
      }
    }
    if (started && depth === 0) {
      closedAt = j
      break
    }
  }

  if (closedAt === -1) {
    console.error('未找到闭合: ' + name)
    continue
  }

  // 把 i..closedAt 之间的行原样压入，然后补一行 trustContents
  for (let k = i + 1; k <= closedAt; k++) out.push(lines[k])
  out.push(indent + 'trustContents(' + name + '.webContents)')
  count++
  i = closedAt
}

fs.writeFileSync(file, out.join('\n'), 'utf8')
console.log('inserted trustContents at ' + count + ' windows')
