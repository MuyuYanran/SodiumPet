import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

/**
 * 构建目标说明：
 *  - chrome130 覆盖 Chromium 130+（Electron 33 起）。
 *  - 本项目统一使用 Electron 43（Chromium 142），因此可以安全地下调到
 *    chrome120，换取更小的输出与更广的运行时兼容余量。
 *  - 产物统一输出到 out/renderer，供主进程 loadFile 使用。
 */
export default defineConfig({
  root: 'src/renderer',
  base: './',
  plugins: [react()],
  build: {
    outDir: '../../out/renderer',
    emptyOutDir: true,
    target: 'chrome120',
    assetsInlineLimit: 0,
    // 桌面应用不需要 sourcemap，去掉可显著减小 asar
    sourcemap: false,
    reportCompressedSize: false,
    // Vite 8 默认使用 oxc 压缩，无需显式指定 esbuild
    rollupOptions: {
      output: {
        // Vite 8 使用 rolldown，manualChunks 必须是函数形式
        manualChunks(id: string) {
          if (id.includes('pixi-live2d-display')) return 'live2d'
          if (id.includes('node_modules/pixi.js') || id.includes('node_modules/@pixi')) return 'pixi'
          return undefined
        }
      }
    }
  },
  server: {
    port: 5273,
    strictPort: true
  }
})
