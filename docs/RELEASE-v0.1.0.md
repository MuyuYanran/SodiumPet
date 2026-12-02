# SodiumPet v0.1.0 初版

> 小钠 · 化学元素拟人 Live2D 桌宠 —— Windows 版首发。
> 本页是 **Gitee 镜像**的发行说明；主仓库在 [GitHub Tian-XiaRi/SodiumPet](https://github.com/Tian-XiaRi/SodiumPet)。
> Linux 用户请看社区移植版：[git.hinomori-minori.com/deepseek/SodiumPet](https://git.hinomori-minori.com/deepseek/SodiumPet)。

---

## 一、这次能用什么

- **Live2D 桌宠**：透明置顶、拖动、摸头、视线跟随、右键底栏
- **状态系统**：饱食度 / 石蜡油 / 电子数 / 心情 / 氧化度 / 亲和度（普通文本风格自动切换为饱食 / 口渴 / 精力 / 清洁度 / 好感）
- **等级 = 元素周期表**：1~118 级对应元素与电子排布，超 118 级循环显示；普通风格上限 300 级
- **经济与任务**：试剂店、每日特价、每日礼包、物品喜好加成、实验事故表、工作/学习/玩耍三类任务与单任务倍率调整
- **成就**：39 个，每个存档独立
- **详细面板**：统计表（零填充）、统计总结、生日祝福、活动日志、等级预览（周期表 + 元素特征）
- **AI 对话**：任意 OpenAI 兼容接口（流式）、识图 / 看屏幕、联网搜索、本地知识库注入
- **资料库 / 音乐**：照片、文件袋、知识库、工作区；本地音乐播放 + `.lrc` 歌词 + 桌面歌词浮窗
- **编辑器与 MOD**：改名、换图标、改价格与等级、周期表配色、底栏图标；JSON MOD 扩展物品与活动
- **多存档**：每份存档独立状态、皮肤、图鉴、生日

---

## 二、下载

> ⚠️ **不要用仓库首页 "Code → Download ZIP"**，那是源码，没有 exe。

### Gitee（本页附件，分卷）

因为 Gitee 单个附件限制 100MB，完整包拆成两个分卷，**两个都要下载**：

| 文件 | 大小 | 说明 |
|---|---|---|
| `SodiumPet-0.1.0-win64.7z.001` | 95.0 MB | 第 1 卷 |
| `SodiumPet-0.1.0-win64.7z.002` | 21.87 MB | 第 2 卷 |

- **第 1 卷**：https://gitee.com/TianXiaRi/sodium-pet/releases/download/v0.1.0/SodiumPet-0.1.0-win64.7z.001
- **第 2 卷**：https://gitee.com/TianXiaRi/sodium-pet/releases/download/v0.1.0/SodiumPet-0.1.0-win64.7z.002

**SHA256 校验**（可选，PowerShell 里 `Get-FileHash 文件名` 对比）：

```
99cf47c9fd1711c7b844528450f7d2ce09a0f960708a7e46ee460f62e6deb274  SodiumPet-0.1.0-win64.7z.001
7b898f84a36242e62af3aebea65fc1493de54fae7f83eeeeec9255bb970d2c9c  SodiumPet-0.1.0-win64.7z.002
```

### GitHub（单文件，推荐）

[SodiumPet-0.1.0-win64.zip](https://github.com/Tian-XiaRi/SodiumPet/releases/download/v0.1.0/SodiumPet-0.1.0-win64.zip)（163 MB，一个文件即可）

---

## 三、安装与运行

**Gitee 分卷：**

1. 把 `.001` 和 `.002` 下载到**同一个文件夹**（文件名不要改）
2. 安装 [7-Zip](https://www.7-zip.org/)（WinRAR、Bandizip 也可以）
3. 右键 `SodiumPet-0.1.0-win64.7z.001` → **7-Zip → 解压到当前文件夹**
   （只需操作第 1 卷，第 2 卷会被自动读取）
4. 进入解压出的文件夹，双击 **`SodiumPet.exe`**

**GitHub 单文件：** 下载 zip → 右键解压 → 双击 `SodiumPet.exe`。

**首次启动注意：**

- 会弹出 SmartScreen「Windows 已保护你的电脑」——点「**更多信息 → 仍要运行**」（本版未做代码签名，正常现象）
- 数据目录会自动创建在 exe 同级：`data/`（存档、皮肤、图库、知识库）、`skins/`、`logs/`
- 想换角色：把 Live2D 模型文件夹放进 `skins/`，软件 3 秒内自动识别；也可以在「设置 → 角色」里导入

**系统要求**：Windows 10/11 x64。

---

## 四、已知问题

- **未签名**：SmartScreen / 部分杀软可能拦截，属误报，可加信任
- **全屏独占游戏**会遮挡桌宠（透明置顶窗口的固有限制）
- **托盘图标**在少数精简系统上可能不显示，不影响右键菜单与面板
- **Live2D 模型**：自带小钠；藿藿模型为单独附件（`藿藿Live2D模型.zip`），请勿与程序包混淆
- **Wayland / Linux**：本仓库只提供 Windows 版，Linux 请用[社区移植分支](https://git.hinomori-minori.com/deepseek/SodiumPet)

---

## 五、配置 AI 对话

右键小钠 → 设置 → **AI**：

| 字段 | 示例 |
|---|---|
| 接口地址 | `https://api.deepseek.com/v1` |
| 模型 | `deepseek-chat` |
| API 密钥 | `sk-...` |

不填也能用，只是回复会走本地台词库。识图 / 看屏幕需要支持视觉的模型。

---

## 六、许可与致谢

- 代码：**MIT**（见仓库 `LICENSE` / `NOTICE`）
- 内置角色「小钠」立绘、14 张表情包：本项目自制，随项目以 MIT 发布
- Live2D Cubism Core 版权归 Live2D Inc.，遵循其许可
- 玩法设计参考「虚拟桌宠模拟器（VPet）」，代码为独立实现

**反馈**：GitHub [Issues](https://github.com/Tian-XiaRi/SodiumPet/issues) 或 Gitee Issues 均可。
