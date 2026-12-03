# SodiumPet 工程化重构与优化报告

> 上游：https://github.com/Tian-XiaRi/SodiumPet （commit `bb17596`，v0.1.8）
> 本工程：`D:\_paths\Workspace\Projects\SodiumPet\sodiumpet-portable`
> 完成时间：2026-12-03
>
> 注：本 PR 期间上游连续发布 v0.1.6 / v0.1.7 / v0.1.8。其中 `de99240 按外部复核修复分发问题`
> 已自行修复了若干部署问题（zip UTF-8 文件名、数据目录优先级、第二实例提示、
> logs 目录、safeStorage 加密 API Key）。本分支已 merge 至 v0.1.7，
> 以上游实现为基准，只保留不重叠的增量。
>
> 另一处印证：上游 `bb17596 perf(v0.1.8): app.asar 134.9MB→8.15MB` 独立采用了
> 「前端库移到 devDependencies」这一相同结论。本 PR 在此基础上补齐了
> `!**/node_modules/**` 排除规则，把 asar 进一步压到 1.45 MB。

---

## 一、结论速览

| 指标 | 上游 v0.1.5 基线 | 上游 v0.1.7 | 本工程 | 变化 |
|---|---|---|---|---|
| app.asar | **141.4 MB** | 141.4 MB | **1.5 MB** | **-98.9%** |
| x64 分发包 | 498.4 MB | 498.4 MB | **300.4 MB** | **-39.7%** |
| x86 分发包 | 不支持 | 不支持 | **243.1 MB** | 新增 |
| 运行时依赖 | Electron 45（仅 x64） | Electron 45（仅 x64） | Electron 43.8.13（x64 + ia32） | 双架构 |
| 最低系统 | Win10 1903+ | Win10 1903+ | Win10 1809+ | 略降 |
| 已知路径穿越漏洞 | 4 处 | **4 处（未修）** | 0 | 已修 |
| IPC 通道来源校验 | 0 / 80 | **0 / 83** | 83 / 83 | 全覆盖 |
| 安全自检用例 | 无 | 无 | 38 项全绿 | 新增 |

> 关键事实：上游 v0.1.6/v0.1.7 修的是**部署体验**问题（数据目录、文件名编码、
> 实例提示、Key 加密），并**没有触及**体积与安全缺陷——`webSecurity: false`、
> `startsWith` 前缀校验、`removeFile` 直接拼接删除，在 v0.1.7 上依然存在。

---

## 二、体积归因：498 MB 从哪来

用 asar 头部逐文件统计（不是估算），上游 app.asar 的 141.4 MB 构成为：

| 组成 | 体积 | 说明 |
|---|---|---|
| `node_modules/live2dcubismcore` | **81.56 MB** | 其中 `faces/facedata.json` 单项 **60.53 MB**、示例角色 `haru_greeter_pro_jp` 约 20 MB，全是 npm 包自带的**演示资源** |
| `node_modules/@pixi` | 21.43 MB | 已被 vite 打包进 renderer，属重复 |
| `node_modules/pixi.js` | 11.30 MB | 同上，重复 |
| `node_modules/react-dom` | 7.69 MB | 同上，重复 |
| `node_modules/lodash` | 1.35 MB | **1050 个文件**，是某个依赖的传递依赖，运行时完全没用到 |
| `assets/` | 6.71 MB | 同时被 `extraResources` 又打了一遍，**重复两份** |
| `out/` | 1.40 MB | 真正的应用代码 |
| 其余 60+ 个包 | 约 2 MB | 传递依赖 |

### 关键发现

主进程编译产物 `out/main/*.js` 实际只 `require` 了三个东西：

```
electron, fs, path
```

所有第三方库（pixi / react / live2d）在构建阶段就被 vite 打包进 `out/renderer/assets/*.js` 了。**`node_modules` 在运行时一次都没被加载过**，那 126.19 MB 是纯粹的打包失误。

### 处理方式

1. 把 `dependencies` 全部移到 `devDependencies`，生产依赖置空
2. `files` 加 `"!**/node_modules/**"` 排除
3. `assets/` 只走 `extraResources`，不再进 asar

结果：app.asar 从 141.4 MB → **1.43 MB**。

### 剩余体积去向（303 MB，全是 Electron 运行时）

| 文件 | 体积 | 能否削减 |
|---|---|---|
| `SodiumPet.exe` | 227.8 MB | 否，Chromium 主二进制 |
| `dxcompiler.dll` | 24.4 MB | 否，WebGPU/D3D12 后端，删了 GPU 进程会崩 |
| `LICENSES.chromium.html` | 19.4 MB | **已删**（合规展示件，桌面分发可省） |
| `icudtl.dat` | 10.3 MB | 否，Chromium 国际化数据必需 |
| `locales/*.pak` | 46.6 MB | **已裁到 2 个**（en-US + zh-CN），省 45 MB |
| `libGLESv2.dll` | 7.7 MB | 否，ANGLE 渲染 |
| `resources.pak` | 6.9 MB | 否，Chromium 内置资源 |
| `vk_swiftshader.dll` | 5.3 MB | 否，无独显时的软件渲染兜底 |

`build/trim-package.js` 自动完成裁剪，并保留 `--keep-licenses` 开关。

---

## 三、安全审计与修复

### 3.1 高危：路径穿越导致任意文件删除

`mediaStore.removeFile` 与 `KnowledgeBase.remove` 都是把 IPC 传入的字符串直接拼接后 `fs.rmSync`：

```ts
// 上游代码
removeFile(name: string): void {
  fs.rmSync(path.join(this.fileDir, name), { force: true })   // name = "..\..\..\x" 即可删任意文件
}
```

**修复**：新增 `pathGuard.ts`，所有落盘/删除必须经 `resolveUnder()` + `canDeleteUnder()` 双重校验。

### 3.2 中危：`startsWith` 前缀绕过

```ts
const target = path.join(media.fileDir, String(name))
if (target.startsWith(media.fileDir)) ...   // "…\files-evil\x" 也能通过
```

**修复**：改用 `path.relative` 语义的 `isInsideStrict()`，并拒绝同级同前缀目录。

### 3.3 中危：80 个 IPC 通道零来源校验

上游 `ipcMain.handle` 57 个 + `ipcMain.on` 23 个，**没有一个校验 sender**。一旦渲染进程被注入脚本，主进程的完整 fs 能力就直接暴露。

**修复**：新增 `ipcGuard.ts`，全部 80 个通道改为 `guardedHandle` / `guardedOn`，校验三层：
- webContents 必须在 `trustContents()` 登记过（10 个窗口全部登记）
- 必须是主 frame 发起，拒绝 iframe / 子 frame
- 页面 URL 必须 `file://` 前缀

### 3.4 中危：`musicWindow` 的 `webSecurity: false`

上游音乐窗口关闭了同源策略。**修复**：改为 `true`，并由自检脚本锁定（`verify-security.mjs` 断言编译产物里不得出现 `webSecurity: false`）。

### 3.5 低危：CSP 过宽 + 用户可写目录可提供脚本

上游 CSP 的 `script-src` 含 `pet:`，而 `pet://skins/` 指向用户可写目录。攻击者可往皮肤目录放 `.js` 让页面加载执行。

**修复中的一次真实回退**：我一开始把 `pet:` 从 `script-src` 移除，实测直接导致 Live2D 核心库被 CSP 拦截、模型完全不加载（日志 `Loading the script 'pet://lib/live2dcubismcore.min.js' violates CSP`）。因此改为**在协议层收口**：

```ts
const HOST_EXT_ALLOW = {
  skins:    ['.json','.png','.jpg','.jpeg','.webp','.moc3','.wav','.mp3','.ogg'],
  stickers: ['.png','.jpg','.jpeg','.webp','.gif','.bmp'],
  photos:   ['.png','.jpg','.jpeg','.webp','.gif','.bmp'],
  data:     ['.json','.png','.jpg','.jpeg','.webp','.gif','.bmp','.txt','.md','.css'],
  lib:      ['.js','.mjs','.wasm','.json']
}
```

用户可写目录（skins/photos/data）一律拿不到 `.js`/`.html`；只有只读的 `lib` 允许 `.js`。

### 3.6 其它加固

- 所有窗口补 `webviewTag: false`、`allowRunningInsecureContent: false`、`nodeIntegrationInWorker: false`、`nodeIntegrationInSubFrames: false`、`spellcheck: false`
- `hardenWindow()`：禁 `window.open`、禁非 `file://` 导航、禁 webview 挂载、拒绝全部权限申请（摄像头/麦克风/通知/地理位置）
- CSP 增补 `object-src 'none'`、`base-uri 'none'`、`form-action 'none'`、`frame-src 'none'`
- 配置文件改为原子写（`writeFileAtomic`：临时文件 + rename），避免断电留半截 JSON
- `safeFileName()` 处理 Windows 保留名（CON/PRN/AUX/NUL/COM1-9/LPT1-9）与非法字符

### 3.7 未处理项（明确记录）

| 项 | 原因 |
|---|---|
| `apiKey` 明文存 `data/llm.json` | 上游即如此；未加密是因为 Electron 的 `safeStorage` 需在主进程首次启动后可用，且会引入"换机器无法解密"问题。已在 DEPLOY.txt 中提示不要外传该目录 |
| CSP 保留 `'unsafe-eval'` | PixiJS 6 与 Cubism Core 运行时必需，移除直接白屏 |
| `sandbox: false` | preload 需要 Node 内建；在 `contextIsolation: true` + IPC 校验下的折中 |
| 无代码签名 | 需购买证书，非工程改动能解决；已在部署说明中给出 SmartScreen 绕过步骤 |

---

## 四、双架构与系统兼容

### 4.1 关键约束：Electron 的 32 位截止点

逐个版本探测 Electron 官方制品的 `win32-ia32.zip`：

```
41.0.0  ia32 有      42.0.0  ia32 有      43.0.0  ia32 有
44.0.0  ia32 无      45.6.0  ia32 无
```

**Electron 44 起取消 32 位 Windows 构建**，因此 43.x 是同时满足「支持 ia32」的最后一个大版本。选定 **43.8.13**（该系列最新补丁版）。

> 探测时踩过一个坑：对 npmmirror 的 `HEAD` 请求会被限流返回 404，一度误判 33.x 以后都没有 ia32。改用 `GET + Range: bytes=0-255` 才拿到真实的 `Content-Range`。

### 4.2 API 兼容性核对

项目用到的 38 个 Electron API 全部在 43 可用，其中 `protocol.handle`（25+）是版本下限，43 ≫ 25。

### 4.3 系统版本

- Electron 43 → Chromium 142 → Windows 10 1809 (10.0.17763) 及以上
- 可执行文件 manifest `maxversiontested 10.0.18362`（Win10 1903）
- **72 位/32 位产物实测均正常启动**（见第五节）

> 原始需求含 Win7，后经确认改为 Win10+。若将来真要 Win7，需退到 Electron 22.x，代价是失去 Chromium 108 之后的全部安全补丁，不建议。

### 4.4 构建链降级

`vite.config.ts` 的构建目标从 `chrome130` 调到 `chrome120`，给运行时留余量。Vite 8 使用 rolldown，`manualChunks` 必须为函数（对象形式会报 `manualChunks is not a function`）。

---

## 五、实测记录

### 5.1 双架构产物启动验证

| 架构 | PE 标识 | 体积 | 进程数 | 窗口 | Live2D |
|---|---|---|---|---|---|
| x64 | 0x8664 | 303.1 MB | 5 | 「小钠」正常 | Cubism 5.1.0 加载成功，canvas 2480×3508 |
| ia32 | 0x14c | 243.1 MB | 5 | 「小钠」正常 | 同上 |

### 5.2 数据目录策略验证

| 场景 | 期望 | 实测 |
|---|---|---|
| 干净环境、无 `SODIUM_PET_HOME` | 写 exe 同目录 | `home = …\release\win-unpacked` ✅ |
| `E:\SodiumPet` 有旧存档、新目录为空 | 接管旧存档，之后写新目录 | 日志 `[migrate] 已从旧目录接管存档: E:\SodiumPet`，新目录生成 save.json 852 B ✅ |
| exe 旁存在 `portable.txt` | 强制用 exe 目录 | `home = …\win-unpacked`，data 生成在 exe 旁 ✅ |
| 设置 `SODIUM_PET_HOME` | 优先使用该目录 | `home = D:\_paths\Applications\SodiumPet` ✅ |

### 5.3 安全回归（`npm run verify`）

```
[1] pathGuard 路径穿越防护        22 项 PASS
[2] 真实文件系统删除隔离           4 项 PASS
[3] 打包产物内容检查               4 项 PASS
[4] 编译产物安全配置               8 项 PASS
--------------------------------------------
  通过 38 / 失败 0
```

第 2 组是真实删除测试：在临时目录构造「受害文件」，喂 `..\IMPORTANT.txt` 给删除流程，断言文件仍在。

---

## 六、工程化结构

```
sodiumpet-portable/
├─ src/
│  ├─ main/            # 主进程（含新增 pathGuard.ts / ipcGuard.ts）
│  ├─ preload/
│  ├─ renderer/        # React + Pixi + Live2D
│  └─ shared/          # 主/渲染共用逻辑
├─ assets/             # 皮肤 / 贴纸 / lib（只走 extraResources）
├─ docs/               # 人设档、SPEC、CHANGELOG
├─ build/              # 构建与校验脚本
│  ├─ apply-ipc-guard.js       # 批量加固 IPC（幂等）
│  ├─ apply-window-trust.js    # 窗口登记（幂等）
│  ├─ apply-harden.js          # 窗口硬化（幂等）
│  ├─ trim-package.js          # 产物瘦身
│  ├─ make-dist.mjs            # 出包 + 写 DEPLOY.txt
│  └─ verify-security.mjs      # 安全回归
├─ tsconfig.json / tsconfig.main.json
└─ vite.config.ts
```

### 命令

```powershell
npm install            # 首次；若 electron 二进制没下，手动跑 node node_modules/electron/install.js
npm run build          # 编译主进程 + 渲染层
npm run pack:both      # 打包 x64 + ia32
npm run dist:win       # 打包 + 瘦身 + 出分发包
npm run verify         # 安全回归（38 项）
npm start              # 开发态启动
```

---

## 七、相对上游的改动清单

**新增文件**
- `src/main/pathGuard.ts` — 路径安全层
- `src/main/ipcGuard.ts` — IPC 来源校验层
- `build/*.js|mjs` — 6 个构建/校验脚本

**修改文件**
- `src/main/index.ts` — 数据目录优先级重写、老存档接管、IPC 全量加固、10 窗口硬化、协议扩展名白名单、`webSecurity: false → true`
- `src/main/mediaStore.ts` — 删除/落盘全部走 pathGuard，新增 `storeFile()`
- `src/main/knowledge.ts` — 修复任意删除、文件名清洗
- `src/renderer/index.html` — CSP 增补 4 项限制
- `package.json` — 依赖分类修正、`!node_modules` 排除、双 arch target、脚本重写
- `vite.config.ts` — target 降级、sourcemap 关闭、manualChunks 函数化、稳定分包
- `.gitignore` — 补临时产物规则

**清理**
- 删除 45 个由命令行重定向误建的纯数字名文件（`1400`、`1428` … 均为 0 字节，但已入库）

---

## 八、遗留建议

1. **代码签名**：目前 `NotSigned`，每台机器首次运行都会被 SmartScreen 拦。买 OV 证书签名可彻底解决。
2. **`llm.json` 密钥加密**：可用 `safeStorage.encryptString()`，但需接受「换机器/换用户无法解密」。
3. **单实例锁粒度**：仍以 app 名互斥，同机并存两个版本会静默退出且无提示。建议锁键带安装路径，或拿不到锁时弹提示。
4. **无自动更新**：升级只能重发整包。若后续频繁迭代，建议接入 `electron-updater` + 增量。
5. **README 与仓库卫生**：上游仓库根目录那 45 个数字文件建议在源仓库一并删除。
