# SodiumPet v0.1.4

> 小钠 · 化学元素拟人 Live2D 桌宠
> GitHub：<https://github.com/Tian-XiaRi/SodiumPet> · Gitee 镜像：<https://gitee.com/TianXiaRi/sodium-pet>

## 这个版本改了什么

**修复：新版本 Windows 上启动即崩**
- 有用户反馈 v0.1.2 在 Windows 11 26H2（build 26300.9974）上一启动就退出，退出码 `0x80000003`；加 `--no-sandbox` 后报 `crashpad_client_win.cc(868) not connected`，连 `data` 目录都不会生成
- 同一份 `app.asar` 换到 Electron 45 运行时完全正常，定位为 **Electron 33（Chromium 130）与新版本 Windows 的兼容问题**
- 已把 `electron` 从 33.4.11 升级到 **45.6.0**（Chromium 也一并升级）

**其他**
- CI 的 Node 版本从 20 提到 22（Electron 45 要求 Node ≥ 22.12）
- 本机 Win11 24H2 实测：Live2D 渲染、透明置顶窗口、托盘、设置、编辑器均正常

## 下载

- **Windows**：`SodiumPet-0.1.4-win64.zip` —— 解压后双击 `SodiumPet.exe`
- **Gitee**（单附件限 100MB，分两个卷）：`SodiumPet-0.1.4-win64.7z.001` + `.002`，放同一目录用 7-Zip 解压 `.001`
- Linux / macOS：见 Release 里的 AppImage / deb / dmg（由 CI 构建）

> 首次启动若提示 SmartScreen，点「更多信息 → 仍要运行」（未做代码签名，正常现象）。
> 绿色版：数据默认生成在 exe 同目录，解压到哪个盘就在哪个盘。

## 已知问题

- 未做代码签名，杀软 / SmartScreen 可能提示
- 全屏独占游戏会遮挡桌宠

## 许可

MIT。角色立绘与表情包版权归原作者，二次分发请保留署名。
