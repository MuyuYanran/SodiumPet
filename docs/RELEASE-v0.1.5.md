# SodiumPet v0.1.5

> 小钠 · 化学元素拟人 Live2D 桌宠
> GitHub：<https://github.com/Tian-XiaRi/SodiumPet> · Gitee 镜像：<https://gitee.com/TianXiaRi/sodium-pet>

## 这个版本改了什么

**exe 属性页不再是 Electron**
- 打包后写入版本信息：文件说明「小钠 · 化学元素拟人桌宠」、产品名 `SodiumPet`、公司 `EL-Cross-Lab`、
  版权、原始文件名 `SodiumPet.exe`；文件版本 / 产品版本跟 `package.json` 同步
- 任务管理器里显示「小钠 · 化学元素拟人桌宠」，不再是「Electron」

**全屏游戏体验**
- Windows 的「独占全屏」下任何桌面窗口都无法覆盖，这是系统限制。这版做了三层缓解：
  1. **自动收起**：检测到显示模式变化（切全屏时多半会触发）就把桌宠收起来，退出游戏后自动放回；
  2. **快捷键**：`Ctrl+Alt+H` 随时收起 / 唤出桌宠；
  3. **开关**：设置 → 图形 →「全屏游戏时自动收起」（默认开）
- 玩游戏建议用「无边框窗口 / 窗口化全屏」，这种模式下桌宠会正常待在最上层

**文档**
- README 增加「请解压到普通用户目录」：受管目录 / 沙箱工作区 / 有 ACL 限制的文件夹会导致一启动就退出（`0x80000003`）

**其他**
- 版本号 0.1.5

## 下载

- **Windows**：`SodiumPet-0.1.5-win64.zip` —— 解压后双击 `SodiumPet.exe`
- **Gitee**（单附件限 100MB，分两个卷）：`SodiumPet-0.1.5-win64.7z.001` + `.002`，放同一目录用 7-Zip 解压 `.001`
- Linux / macOS：见 Release 里的 AppImage / deb / dmg（由 CI 构建）

> 首次启动若提示 SmartScreen，点「更多信息 → 仍要运行」（未做代码签名，正常现象）。
> 绿色版：数据默认生成在 exe 同目录，解压到哪个盘就在哪个盘。

## 已知问题

- 未做代码签名，杀软 / SmartScreen 可能提示
- 独占全屏游戏无法覆盖桌宠（系统限制），请用无边框窗口模式或按 `Ctrl+Alt+H` 收起

## 许可

MIT。角色立绘与表情包版权归原作者，二次分发请保留署名。
