const fs = require('fs')
const p = 'E:/SodiumPet/WorkPlace/v0.1.1/src/main/index.ts'
let c = fs.readFileSync(p, 'utf8')
const from = `      const cfgNow = store.getConfig()
      if (!cfgNow.eyeFollow || !mainWindow || mainWindow.isDestroyed()) return`
const to = `      const cfgNow = store.getConfig()
      const forceLook = !!process.env.PET_FORCE_EYE_FOLLOW
      if (!(cfgNow.eyeFollow || forceLook) || !mainWindow || mainWindow.isDestroyed()) return`
if (!c.includes(from)) {
  console.log('MISS force look')
  process.exit(1)
}
c = c.replace(from, to)
fs.writeFileSync(p, c, 'utf8')
console.log('force look debug added')
