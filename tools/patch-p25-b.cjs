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

// ---- StateStore：renamePet
patch('main/stateStore.ts', [
  [
    `  claimDaily(): ActionResult {`,
    `  renamePet(name: string): void {
    this.save.name = String(name).trim() || this.save.name
    this.emit()
    this.saveNow()
  }

  claimDaily(): ActionResult {`
  ]
])

// ---- main：档案元数据 + 重命名
patch('main/index.ts', [
  // profile.json 读写
  [
    `function listProfiles(): Array<{ id: string; active: boolean; level: string }> {`,
    `function readProfileMeta(id: string): { name: string; skinId: string; flavor: string } {
  try {
    const raw = fs.readFileSync(path.join(HOME, 'data', 'profiles', id, 'profile.json'), 'utf8')
    const m = JSON.parse(raw) as { name?: string; skinId?: string; flavor?: string }
    return { name: m.name || id, skinId: m.skinId || 'xiaona', flavor: m.flavor || 'chemistry' }
  } catch {
    return { name: id, skinId: 'xiaona', flavor: 'chemistry' }
  }
}

function writeProfileMeta(id: string, meta: { name?: string; skinId?: string; flavor?: string }): void {
  const dir = path.join(HOME, 'data', 'profiles', id)
  fs.mkdirSync(dir, { recursive: true })
  const cur = readProfileMeta(id)
  fs.writeFileSync(
    path.join(dir, 'profile.json'),
    JSON.stringify({ ...cur, ...meta }, null, 2),
    'utf8'
  )
}

function skinFlavorOf(skinId: string): string {
  try {
    const m = JSON.parse(fs.readFileSync(path.join(userSkins(), skinId, 'skin.json'), 'utf8'))
    return m.flavor === 'normal' ? 'normal' : 'chemistry'
  } catch {
    return 'chemistry'
  }
}

function listProfiles(): Array<{ id: string; name: string; active: boolean; level: string }> {`
  ],
  [
    `      return { id: d.name, active: d.name === profileId, level }
    })
}`,
    `      const meta = readProfileMeta(d.name)
      return { id: d.name, name: meta.name, active: d.name === profileId, level }
    })
}`
  ],
  // create 带皮肤与风味
  [
    `  ipcMain.handle('pet:profiles:create', (_e, name: string) => {
    const id = sanitizeId(String(name))
    fs.mkdirSync(path.join(HOME, 'data', 'profiles', id), { recursive: true })
    return listProfiles()
  })`,
    `  ipcMain.handle('pet:profiles:create', (_e, name: string, skinId: string) => {
    const id = sanitizeId(String(name))
    const skin = sanitizeId(String(skinId)) || 'xiaona'
    fs.mkdirSync(path.join(HOME, 'data', 'profiles', id), { recursive: true })
    writeProfileMeta(id, { name: String(name).trim() || id, skinId: skin, flavor: skinFlavorOf(skin) })
    return listProfiles()
  })
  ipcMain.handle('pet:profiles:rename', (_e, id: string, name: string) => {
    const pid = sanitizeId(String(id))
    writeProfileMeta(pid, { name: String(name).trim() || pid })
    if (pid === profileId) store.renamePet(String(name))
    return listProfiles()
  })`
  ],
  // 切换时应用皮肤与名字
  [
    `    loadProfile(String(id))
    store.start()`,
    `    loadProfile(String(id))
    store.start()
    const meta = readProfileMeta(sanitizeId(String(id)))
    store.renamePet(meta.name)
    store.setConfig({ currentSkin: meta.skinId })
    applyConfig(store.getConfig())`
  ],
  // 皮肤重命名
  [
    `  ipcMain.handle('pet:skins:switch', (_e, id: string) => {`,
    `  ipcMain.handle('pet:skins:rename', (_e, id: string, name: string) => {
    const p = path.join(userSkins(), sanitizeId(String(id)), 'skin.json')
    try {
      const m = JSON.parse(fs.readFileSync(p, 'utf8'))
      m.name = String(name).trim() || m.id
      fs.writeFileSync(p, JSON.stringify(m, null, 2), 'utf8')
    } catch {
      /* 忽略 */
    }
    return listSkins()
  })

  ipcMain.handle('pet:skins:switch', (_e, id: string) => {`
  ]
])

// ---- preload / api
patch('preload/index.ts', [
  [
    "  createProfile: (name: string) => Promise<Array<{ id: string; active: boolean; level: string }>>",
    "  createProfile: (name: string, skinId: string) => Promise<Array<{ id: string; name: string; active: boolean; level: string }>>\n  renameProfile: (id: string, name: string) => Promise<Array<{ id: string; name: string; active: boolean; level: string }>>\n  renameSkin: (id: string, name: string) => Promise<Array<{ id: string; name: string; active: boolean }>>"
  ],
  [
    "  createProfile: (name: string) => ipcRenderer.invoke('pet:profiles:create', name),",
    "  createProfile: (name: string, skinId: string) => ipcRenderer.invoke('pet:profiles:create', name, skinId),\n  renameProfile: (id: string, name: string) => ipcRenderer.invoke('pet:profiles:rename', id, name),\n  renameSkin: (id: string, name: string) => ipcRenderer.invoke('pet:skins:rename', id, name),"
  ]
])
patch('renderer/src/api.ts', [
  [
    "  getProfiles: () => Promise<Array<{ id: string; active: boolean; level: string }>>",
    "  getProfiles: () => Promise<Array<{ id: string; name: string; active: boolean; level: string }>>\n  createProfile: (name: string, skinId: string) => Promise<Array<{ id: string; name: string; active: boolean; level: string }>>\n  renameProfile: (id: string, name: string) => Promise<Array<{ id: string; name: string; active: boolean; level: string }>>\n  renameSkin: (id: string, name: string) => Promise<Array<{ id: string; name: string; active: boolean }>>"
  ],
  [
    "  delProfile: (id: string) => Promise<Array<{ id: string; active: boolean; level: string }>>",
    "  delProfile: (id: string) => Promise<Array<{ id: string; name: string; active: boolean; level: string }>>"
  ]
])

console.log('profile meta patched')
