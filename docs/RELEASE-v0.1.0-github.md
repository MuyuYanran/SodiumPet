# SodiumPet v0.1.0 初版

> 小钠 · 化学元素拟人 Live2D 桌宠 —— **Windows 版首发**。
> 主仓库：<https://github.com/Tian-XiaRi/SodiumPet> · 国内镜像：<https://gitee.com/TianXiaRi/sodium-pet>
> Linux（X11 / Wayland）请用社区移植版：<https://git.hinomori-minori.com/deepseek/SodiumPet>

---

## 一、这个版本有什么

- **Live2D 桌宠**：透明置顶、拖动、摸头、视线跟随、右键底栏
- **状态系统**：饱食度 / 石蜡油 / 电子数 / 心情 / 氧化度 / 亲和度（切普通文本风格后自动变为饱食 / 口渴 / 精力 / 清洁度 / 好感）
- **等级 = 元素周期表**：1~118 级对应元素与电子排布，超 118 级循环显示；普通风格上限 300 级
- **经济与任务**：试剂店、每日特价、每日礼包、物品喜好加成、实验事故表、翻车免罚、工作/学习/玩耍三类任务与单任务倍率调整
- **成就**：39 个，每个存档独立
- **详细面板**：统计表（零填充）、统计总结、生日祝福、活动日志、等级预览（周期表 + 元素特征）
- **AI 对话**：任意 OpenAI 兼容接口（流式）、识图 / 看屏幕、联网搜索、本地知识库注入、工作区写文件
- **资料库 / 音乐**：照片分类与收藏、文件袋、知识库、工作区；本地音乐 + `.lrc` 歌词 + 桌面歌词浮窗
- **编辑器与 MOD**：改名 / 换图标 / 改价格与等级 / 周期表配色 / 底栏表情包图标；JSON MOD 扩展物品与活动
- **多存档**：每份存档独立状态、皮肤、图鉴、生日

---

## 二、下载

> ⚠️ **不要用仓库首页的 "Code → Download ZIP"**，那是源代码，里面没有 exe。

### 主程序（必需）

**[SodiumPet-0.1.0-win64.zip](https://github.com/Tian-XiaRi/SodiumPet/releases/download/v0.1.0/SodiumPet-0.1.0-win64.zip) — 163 MB**

SHA256：

```
13848cb9ab900d7ca8b4a3b4d9e0348eb4c164a5981fc63c42f806980dd8d0c0
```

### 附加素材（可选）

- **藿藿Live2D模型.zip** —— 另一个角色的 Live2D 模型，**不是程序包**。
  想换角色：解压后把模型文件夹放进程序目录的 `skins/`，软件 3 秒内自动识别；也可以在「设置 → 角色 · Live2D」里导入。

> 国内下载慢可以用 Gitee 镜像的发行版（同一个版本，拆成两个分卷）：
> <https://gitee.com/TianXiaRi/sodium-pet/releases>

---

## 三、安装与运行

1. 下载 `SodiumPet-0.1.0-win64.zip`
2. 右键 → 解压到任意目录（不要直接在压缩包里双击）
3. 双击 **`SodiumPet.exe`**

**首次启动：**

- 弹出 SmartScreen「Windows 已保护你的电脑」→ 点「**更多信息 → 仍要运行**」（本版未做代码签名，属正常现象）
- 数据目录自动创建在 exe 同级：`data/`（存档、皮肤、图库、知识库）、`skins/`、`logs/`
- 不想要了？删掉整个文件夹即可，没有注册表残留

**系统要求**：Windows 10 / 11 x64

---

## 四、配置 AI 对话（可选）

右键小钠 → 设置 → **AI**：

| 字段 | 示例 |
|---|---|
| 接口地址 | `https://api.deepseek.com/v1` |
| 模型 | `deepseek-chat` |
| API 密钥 | `sk-...` |

不填也能用，只是回复会走本地台词库。**识图 / 看屏幕**需要支持视觉的模型。

---

## 五、已知问题

- **未签名**：SmartScreen / 部分杀毒软件可能拦截，误报可加信任
- **全屏独占游戏**会遮挡桌宠（透明置顶窗口的固有限制）
- **托盘图标**在少数精简系统上不显示，不影响右键菜单与面板
- **Linux**：本仓库仅提供 Windows 版，Linux 请用[社区移植分支](https://git.hinomori-minori.com/deepseek/SodiumPet)
- **单文件 portable exe** 需要系统允许创建符号链接（开发者模式或管理员），普通用户用上面的 zip 即可

---

## 六、许可与致谢

- 代码：**MIT**（见 `LICENSE` / `NOTICE`）
- 内置角色「小钠」立绘、14 张表情包：本项目自制，随项目以 MIT 发布
- Live2D Cubism Core 版权归 Live2D Inc.，遵循其许可
- 玩法设计参考「虚拟桌宠模拟器（VPet）」，代码为独立实现

**反馈**：<https://github.com/Tian-XiaRi/SodiumPet/issues>
