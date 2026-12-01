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

// ---- llm：支持图片（vision）
patch('main/llm.ts', [
  [
    `  async askStream(
    text: string,
    onChunk: (chunk: string) => void,
    extraContext = ""
  ): Promise<string> {`,
    `  async askStream(
    text: string,
    onChunk: (chunk: string) => void,
    extraContext = "",
    imageDataUrl = ""
  ): Promise<string> {`
  ],
  [
    `      ...this.history.slice(-cfg.maxHistory),
      { role: 'user', content: text }
    ]`,
    `      ...this.history.slice(-cfg.maxHistory),
      {
        role: 'user',
        content: imageDataUrl
          ? [
              { type: 'text', text },
              { type: 'image_url', image_url: { url: imageDataUrl } }
            ]
          : text
      }
    ]`
  ]
])

// ---- main：Bing 兜底 + 识图/屏幕 + 工作区
patch('main/index.ts', [
  [
    "import { ITEMS, itemById } from '../shared/petState'",
    "import { ITEMS, itemById } from '../shared/petState'\nimport { desktopCapturer } from 'electron'"
  ],
  // Bing 兜底
  [
    `async function webSearch(q: string): Promise<string> {
  try {
    const url = \`https://api.duckduckgo.com/?q=\${encodeURIComponent(q)}&format=json&no_html=1&skip_disambig=1\``,
    `async function webSearchBing(q: string): Promise<string> {
  try {
    const res = await fetch(
      'https://cn.bing.com/search?q=' + encodeURIComponent(q) + '&setlang=zh-hans',
      {
        signal: AbortSignal.timeout(8000),
        headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)' }
      }
    )
    if (!res.ok) return ''
    const html = await res.text()
    const items: string[] = []
    const re = /<li class="b_algo"[\\s\\S]*?<h2><a[^>]*href="[^"]*"[^>]*>([\\s\\S]*?)<\\/a><\\/h2>[\\s\\S]*?<p[^>]*>([\\s\\S]*?)<\\/p>/g
    let m
    let n = 0
    while ((m = re.exec(html)) !== null && n < 4) {
      const title = m[1].replace(/<[^>]+>/g, '').replace(/&[a-z]+;/gi, ' ').trim()
      const snip = m[2].replace(/<[^>]+>/g, '').replace(/&[a-z]+;/gi, ' ').trim()
      if (title || snip) items.push((title ? title + '：' : '') + snip)
      n++
    }
    return items.join('\\n').slice(0, 1500)
  } catch (err) {
    console.warn('[web] bing 失败', err)
    return ''
  }
}

async function webSearch(q: string): Promise<string> {
  try {
    const url = \`https://api.duckduckgo.com/?q=\${encodeURIComponent(q)}&format=json&no_html=1&skip_disambig=1\``
  ],
  [
    `    return parts.join('\\n').slice(0, 1500)
  } catch (err) {
    console.warn('[web] 搜索失败', err)
    return ''
  }
}`,
    `    return parts.join('\\n').slice(0, 1500)
  } catch (err) {
    console.warn('[web] 搜索失败', err)
    return ''
  }
}

// 统一搜索：DDG 失败再试 Bing
async function webSearchAll(q: string): Promise<string> {
  const r1 = await webSearch(q)
  if (r1) return r1
  return webSearchBing(q)
}`
  ],
  // 识图：记录最近拖入的图片
  [
    `  ipcMain.on('pet:file:drop', (_e, src: string) => {`,
    `  let lastImagePath = ''
  ipcMain.on('pet:file:drop', (_e, src: string) => {`
  ],
  [
    `      const stored = \`\${Date.now()}-\${base}\`
      fs.copyFileSync(src, path.join(media.fileDir, stored))`,
    `      const stored = \`\${Date.now()}-\${base}\`
      if (/\\.(png|jpe?g|gif|webp|bmp)$/i.test(base)) lastImagePath = src
      fs.copyFileSync(src, path.join(media.fileDir, stored))`
  ],
  // 屏幕截图
  [
    `async function capturePhoto(): Promise<void> {`,
    `async function captureScreenDataUrl(): Promise<string> {
  try {
    const sources = await desktopCapturer.getSources({
      types: ['screen'],
      thumbnailSize: { width: 1280, height: 720 }
    })
    if (!sources.length) return ''
    const img = sources[0].thumbnail
    return 'data:image/png;base64,' + img.toPNG().toString('base64')
  } catch (err) {
    console.warn('[screen] 截屏失败', err)
    return ''
  }
}

function imageToDataUrl(file: string): string {
  try {
    const ext = file.toLowerCase().match(/\\.(png|jpe?g|gif|webp|bmp)$/)?.[1] ?? 'png'
    const mime = ext === 'jpg' ? 'jpeg' : ext
    return 'data:image/' + mime + ';base64,' + fs.readFileSync(file).toString('base64')
  } catch {
    return ''
  }
}

async function capturePhoto(): Promise<void> {`
  ],
  // 聊天处理器：识图 / 看屏幕 / 保存文件
  [
    `      const m = t.match(/^(?:搜索|帮我查|查一下|search)[:：\\s]+(.+)$/i)
      let reply: string
      if (m) {
        const q = m[1].trim()
        const results = await webSearch(q)`,
    `      // 识图 / 看屏幕
      const visionM = t.match(/^(?:识图|看看这张图|这张图|这是什么图|看图)/i)
      const screenM = t.match(/^(?:看看屏幕|看下屏幕|屏幕|桌面)/i)
      if (visionM || screenM) {
        const dataUrl = screenM ? await captureScreenDataUrl() : imageToDataUrl(lastImagePath)
        if (!dataUrl) {
          reply = screenM
            ? '（挠头）截不到屏幕诶…… (・_・;)'
            : '（歪头）还没有图哦，先把图片拖到我身上，再说「识图」~'
          bubbleStreamChunk(reply)
        } else {
          try {
            reply = await chatService.askStream(
              '请用小钠的语气、五句话以内描述你看到的内容，如果图里有文字也读出来',
              (chunk) => bubbleStreamChunk(chunk),
              '',
              dataUrl
            )
          } catch (err) {
            reply = '（小声）这个模型好像不支持看图片……换个支持视觉的模型试试？ (´･ω･)  '
            bubbleStreamChunk(reply)
          }
        }
        bubbleStreamEnd(reply)
        return { ok: true, reply }
      }

      const m = t.match(/^(?:搜索|帮我查|查一下|search)[:：\\s]+(.+)$/i)
      let reply: string
      if (m) {
        const q = m[1].trim()
        const results = await webSearchAll(q)`
  ],
  [
    `      } else {
        const kbCtx = kb.search(t)
        reply = await chatService.askStream(t, (chunk) => bubbleStreamChunk(chunk), kbCtx)
      }`,
    `      } else {
        const kbCtx = kb.search(t)
        reply = await chatService.askStream(t, (chunk) => bubbleStreamChunk(chunk), kbCtx)
      }
      // 保存成工作区文件：保存 xxx.md / 写成 xxx.txt
      const saveM = t.match(
        /(?:保存|写成|写到|创建)[^\\n]{0,20}?([\\w\\u4e00-\\u9fa5][\\w\\u4e00-\\u9fa5.-]*\\.(?:md|txt|py|js|ts|html|css|cpp|c|java|json))/
      )
      if (saveM) {
        try {
          const name = saveM[1].replace(/[\\\\/:*?"<>|]/g, '_')
          const dir = path.join(HOME, 'data', 'workspace')
          fs.mkdirSync(dir, { recursive: true })
          fs.writeFileSync(path.join(dir, name), reply, 'utf8')
          say(\`写好了，放在工作区的「\${name}」里 (￣▽￣)~*\`, 6000)
        } catch (err) {
          console.error('[ws] 保存失败', err)
        }
      }`
  ],
  // 工作区 IPC
  [
    `  ipcMain.handle('pet:daily:buy', () => {
    const sp = dailySpecial()
    return store.buySpecial(sp.itemId, sp.price)
  })`,
    `  ipcMain.handle('pet:daily:buy', () => {
    const sp = dailySpecial()
    return store.buySpecial(sp.itemId, sp.price)
  })
  ipcMain.handle('pet:ws:list', () => {
    const dir = path.join(HOME, 'data', 'workspace')
    fs.mkdirSync(dir, { recursive: true })
    return fs.readdirSync(dir).map((name) => ({
      name,
      size: fs.statSync(path.join(dir, name)).size
    }))
  })
  ipcMain.handle('pet:ws:del', (_e, name: string) => {
    const dir = path.join(HOME, 'data', 'workspace')
    const target = path.join(dir, String(name))
    if (target.startsWith(dir)) fs.rmSync(target, { force: true })
    return fs.readdirSync(dir).map((n) => ({ name: n, size: fs.statSync(path.join(dir, n)).size }))
  })
  ipcMain.handle('pet:ws:open', () => {
    const dir = path.join(HOME, 'data', 'workspace')
    fs.mkdirSync(dir, { recursive: true })
    void shell.openPath(dir)
  })`
  ]
])

console.log('vision/search/ws patched')
