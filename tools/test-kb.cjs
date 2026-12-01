const fs = require('fs')
const os = require('os')
const path = require('path')
const root = 'C:/Users/ASUS/Documents/deepseek-harness/default-workspace/desktop-pet/'

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'kb-'))
const { KnowledgeBase } = require(root + 'out/main/knowledge.js')
const kb = new KnowledgeBase(dir) // 会自动创建 <dir>/knowledge
fs.writeFileSync(path.join(dir, 'knowledge', '世界观.md'), '# 化学元素拟人\n小钠是钠元素的拟人，16岁，在EL-Cross-Lab上学，怕水，必须泡石蜡油。')
fs.writeFileSync(path.join(dir, 'knowledge', '菜谱.txt'), '红烧肉的做法：五花肉切块焯水，加糖色翻炒。')
kb.reload()

console.log('list:', JSON.stringify(kb.list()))
console.log('search A:', JSON.stringify(kb.search('小钠怕什么')))
console.log('search B:', JSON.stringify(kb.search('红烧肉怎么做')))
console.log('search C:', JSON.stringify(kb.search('量子力学')))

const { rollAccident } = require(root + 'out/shared/accidents.js')
let hit = 0
let miss = 0
for (let i = 0; i < 1000; i++) {
  if (rollAccident()) hit++
  else miss++
}
console.log('accident hit rate:', ((hit / (hit + miss)) * 100).toFixed(1) + '%')
