# SodiumPet v0.1.8

> 小钠 · 化学元素拟人 Live2D 桌宠
> GitHub：<https://github.com/Tian-XiaRi/SodiumPet> · Gitee 镜像：<https://gitee.com/TianXiaRi/sodium-pet>

## 这个版本改了什么

**安装包瘦身 38 MB**
- 之前打包时把 `live2dcubismcore`（81 MB）、`pixi.js` 等前端库整包塞进了 `app.asar`，而渲染层早就由 Vite 打包好了，运行时主进程只用 `electron` 和 Node 内置模块
- 把这些库移到 `devDependencies` 后：**app.asar 134.9 MB → 8.15 MB**
- 结果：`win64.zip` **196.9 → 158.8 MB**，解压后约 **498 → 372 MB**

**仓库清理**
- 删除仓库根目录 45 个误提交的垃圾文件（shell 重定向生成的数字文件）

**致谢**
- 感谢 **暮雨烟然** 提出的分析（asar 体积、垃圾文件清理）

## 下载

- **Windows**：`SodiumPet-0.1.8-win64.zip`
- **Gitee**：`SodiumPet-0.1.8-win64.7z.001` + `.002`

> 请解压到普通用户目录（桌面 / D 盘），不要放在受管或沙箱目录。
