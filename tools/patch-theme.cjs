const fs = require('fs')
const p = 'C:/Users/ASUS/Documents/deepseek-harness/default-workspace/desktop-pet/src/renderer/src/panel/Panel.tsx'
let c = fs.readFileSync(p, 'utf8')

const pairs = [
  [
    '    <div className="panel">',
    '    <div\n      className="panel"\n      style={cfg?.theme === \'day\' ? { background: \'#eef2f8\', color: \'#1b2434\' } : undefined}\n    >'
  ],
  [
    '          <div className="panel-sub">',
    '          <div\n            className="panel-sub"\n            style={cfg?.theme === \'day\' ? { color: \'#3a4a63\' } : undefined}\n          >'
  ],
  [
    '            <div className="detail-bar">',
    '            <div\n              className="detail-bar"\n              style={cfg?.theme === \'day\' ? { color: \'#3a4a63\' } : undefined}\n            >'
  ]
]

for (const [from, to] of pairs) {
  if (!c.includes(from)) {
    console.log('MISS:', from.slice(0, 50))
    continue
  }
  c = c.replace(from, to)
}
fs.writeFileSync(p, c, 'utf8')
console.log('ok')
