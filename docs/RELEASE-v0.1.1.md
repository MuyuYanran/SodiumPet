# SodiumPet v0.1.1

> 小钠 · 化学元素拟人 Live2D 桌宠
> GitHub：<https://github.com/Tian-XiaRi/SodiumPet> · Gitee 镜像：<https://gitee.com/TianXiaRi/sodium-pet>
> Linux 社区移植：<https://git.hinomori-minori.com/deepseek/SodiumPet>

## 这个版本改了什么

**周期表分区订正（重点）**
- 按教科书五大分区重新划分：**s / p / d / ds / f**
- 此前把 ds 区（Cu、Ag、Au、Zn、Cd、Hg、Rg、Cn）误算进 d 区，颜色也不对
- 标准配色照教材：s 红、p 绿、d 黄、ds 青、f 粉；详细面板「等级预览」与编辑器完全一致

**编辑器：分区改色 / 单格改色**
- 「按分区改色」：改一个格子，整个区一起变
- 「单格改色」：只改这一个元素，优先级最高
- 「新建分区」：自定义分区名称与颜色，可把任意元素归入该区
- 切换预设会清空单格与分区覆盖，避免残留

**全屏视线跟随**
- 主进程 33ms 轮询屏幕光标：光标在桌面任何位置、任何显示器上，小钠都会看过去
- 方向永远跟随，距离只影响偏转幅度，屏幕边缘不再锁死

**窗口图标**
- 面板 / 详情 / 编辑器 / 资料库 / 音乐 / 歌词 / 对话条分别使用表情包图标，任务栏不再是一排默认图标

**跨平台**
- 新增 Linux（AppImage / deb）与 macOS（dmg / zip）打包配置与 GitHub Actions 三平台构建
- 数据目录、点击穿透、图标路径按平台自适应

**人设提示词对齐 v1.0（补丁）**
- 聊天用的系统提示词按《小钠人设总档 v1.0》重写：称呼不再写死，认领门槛、红线、四招反应、AI 腔黑名单全部补齐
- 设置 → AI 新增「怎么称呼你」，留空就叫「你」

## 下载

### Windows（本页附件）

- **SodiumPet-0.1.1-win64.zip** —— 解压后双击 `SodiumPet.exe`
- 国内镜像（Gitee 发行版，两个分卷都要下）：<https://gitee.com/TianXiaRi/sodium-pet/releases>

> ⚠️ 不要用仓库首页 "Code → Download ZIP"，那是源码，没有 exe。

### Linux / macOS

本仓库已提供打包配置与 CI，产物由 GitHub Actions 在三平台构建（`Release` 工作流）。
Linux 桌面适配（Wayland 透明窗口、KWin 光标桥接等）建议优先使用社区移植版：
<https://git.hinomori-minori.com/deepseek/SodiumPet>

## 首次运行

- SmartScreen 提示 → 「更多信息 → 仍要运行」（未签名，正常）
- 数据目录：exe 同级的 `data/`（Windows 默认优先用 `E:\SodiumPet`），Linux/macOS 用系统数据目录
- 系统要求：Windows 10/11 x64；Linux 需 X11 或 XWayland；macOS 10.15+

## 已知问题

- 未做代码签名，杀软/SmartScreen 可能提示
- 全屏独占游戏会遮挡桌宠
- Linux 下 Wayland 原生会话对透明置顶窗口支持有限，建议 X11 / XWayland
- 托盘图标在少数精简系统上可能不显示

## 许可

MIT。角色立绘与表情包版权归原作者，二次分发请保留署名。
