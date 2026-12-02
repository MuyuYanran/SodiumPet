const fs = require('fs')
const p = 'E:/SodiumPet/WorkPlace/v0.1.1/src/main/index.ts'
let c = fs.readFileSync(p, 'utf8')

const from = `        await editorWindow.webContents.executeJavaScript(
          "[...document.querySelectorAll('.detail-tabs .set-tab')].find(b => b.textContent === '等级')?.click()"
        )`
const to = `        const tabLabels = await editorWindow.webContents.executeJavaScript(
          "JSON.stringify([...document.querySelectorAll('.detail-tabs .set-tab')].map(b => b.textContent.trim()))"
        )
        fs.writeFileSync(path.join(HOME, 'data', 'editor-tabs.txt'), String(tabLabels))
        await editorWindow.webContents.executeJavaScript(
          "(() => { const bs = [...document.querySelectorAll('.detail-tabs .set-tab')]; const t = bs.find(b => b.textContent.trim() === '等级') || bs[2]; t && t.click(); return !!t })()"
        )`
if (!c.includes(from)) {
  console.log('MISS editor click')
  process.exit(1)
}
c = c.replace(from, to)
fs.writeFileSync(p, c, 'utf8')
console.log('patched editor tab click')
