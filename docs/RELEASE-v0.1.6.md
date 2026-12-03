# SodiumPet v0.1.6

> 小钠 · 化学元素拟人 Live2D 桌宠
> GitHub：<https://github.com/Tian-XiaRi/SodiumPet> · Gitee 镜像：<https://gitee.com/TianXiaRi/sodium-pet>

## 这个版本改了什么

**修复：启动报「读取皮肤清单失败：HTTP 500」**
- 根因：旧逻辑只在 `skins/` 目录**不存在**时才从安装包播种。只要这个目录被建出来（复制被打断、杀软隔离了模型文件、解压不完整、手动建过），之后每次启动都不会再补文件，永久 500
- 现在改为**逐个皮肤校验**（`skin.json` + 入口文件 + `.moc3`），缺什么补什么；启动时自检，协议层遇到缺失会先尝试自愈
- 文件不存在时返回 **404**（原来一律 500），日志里带具体 URL
- 启动加载失败会自动修复并重试一次；仍失败会给出可操作提示，不再是干巴巴的 HTTP 500
- 设置 → 角色 新增「检查并修复皮肤文件」

**数据目录可以自己选**
- 设置 → 存档 →「更改…」：选一个空文件夹，程序把 `data` / `skins` **复制**过去（旧目录保留不删），写入标记后自动重启
- 目标文件夹已有别的存档会拒绝；不可写会明确报错
- 标记文件是 exe 旁的 `datadir.txt`，删掉它就回到默认（exe 同目录）逻辑

**文档订正**
- README「版本目录约定」不再写死作者本机的 `E:\SodiumPet` 路径
- README 增加 `ELECTRON_RUN_AS_NODE` 导致「双击没反应/秒退」的排查说明
- README 补充数据目录可改的说明

## 下载

- **Windows**：`SodiumPet-0.1.6-win64.zip` —— 解压后双击 `SodiumPet.exe`
- **Gitee**：`SodiumPet-0.1.6-win64.7z.001` + `.002`
- Linux / macOS：见 Release 里的 AppImage / deb / dmg

> 请解压到普通用户目录（桌面 / D 盘），不要放在受管或沙箱目录。
>
> Windows 版本的代码签名由 [SignPath Foundation](https://signpath.org) 免费提供。

## 已知问题

- 未做代码签名，SmartScreen / 杀软可能提示
- 独占全屏游戏无法覆盖桌宠（系统限制），可用 `Ctrl+Alt+H` 收起或用无边框窗口模式
