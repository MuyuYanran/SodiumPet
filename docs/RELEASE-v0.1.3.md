# SodiumPet v0.1.3

> 小钠 · 化学元素拟人 Live2D 桌宠
> GitHub：<https://github.com/Tian-XiaRi/SodiumPet> · Gitee 镜像：<https://gitee.com/TianXiaRi/sodium-pet>

## 这个版本改了什么

**数据目录改成「绿色版」（重点）**
- 打包版第一次运行时，`data` / `cache` / `skins` 直接生成在 **exe 同目录**——解压到 D 盘就在 D 盘，不再默认跑到 C 盘
- 老用户不受影响：`E:\SodiumPet` 或 `%APPDATA%\SodiumPet` 里已经存在存档时，继续使用原目录，不会升级丢档
- 设置 → 存档 新增「数据目录」：能看到当前路径、一键打开；想自定义位置可以设环境变量 `SODIUM_PET_HOME`

**引导提示**
- 图形 → 鼠标穿透：补了一句「开了之后左键、右键都点不到她——想关掉就右键任务栏托盘里的小钠图标 → 打开面板」，避免开了穿透后找不到面板
- 角色 → Live2D 导入：补充「文件夹套娃」排查提示——要选**直接包含 model3.json 的那一层**，不要选它的上一层

**其他**
- 版本号 0.1.3

## 下载

- **Windows**：`SodiumPet-0.1.3-win64.zip` —— 解压后双击 `SodiumPet.exe`
- **Gitee**（单附件限 100MB，分两个卷）：`SodiumPet-0.1.3-win64.7z.001` + `.002`，放同一目录用 7-Zip 解压 `.001`

> 首次启动若提示 SmartScreen，点「更多信息 → 仍要运行」（未做代码签名，正常现象）。

## 已知问题

- 未做代码签名，杀软 / SmartScreen 可能提示
- 全屏独占游戏会遮挡桌宠
- Linux / macOS 包由 CI 构建，见 Release 里的 AppImage / deb / dmg

## 许可

MIT。角色立绘与表情包版权归原作者，二次分发请保留署名。
