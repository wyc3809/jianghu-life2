import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { readFileSync } from 'node:fs';

/**
 * 人物圖集目錄入面嵌咗約 400 KB 後備圖，只有網絡圖失效先用到。
 * 打包時拆開：catalog.json 只留座標，virtual:spine-fallback 先有圖，用到先載入。
 */
const splitSpineFallback = {
  name: 'split-spine-fallback',
  enforce: 'pre' as const,
  resolveId(id: string) { return id === 'virtual:spine-fallback' ? '\0spine-fallback.json' : null; },
  load(id: string) {
    const imagesOnly = id === '\0spine-fallback.json';
    if (!imagesOnly && !id.endsWith('/src/appearance/spine/catalog.json')) return null;
    const catalog = JSON.parse(readFileSync(path.resolve(__dirname, 'src/appearance/spine/catalog.json'), 'utf8')) as { skins: Record<string, Record<string, unknown>> };
    const images: Record<string, unknown> = {};
    for (const [key, { fallback, fallbackSeated, ...rest }] of Object.entries(catalog.skins)) {
      images[key] = { fallback, fallbackSeated };
      catalog.skins[key] = rest;
    }
    return JSON.stringify(imagesOnly ? images : catalog);
  },
};

export default defineConfig({
  base: process.env.VITE_BASE || '/',
  plugins: [splitSpineFallback, react()],
  server: {
    proxy: { '/api/jianghu': { target: `http://127.0.0.1:${process.env.ONLINE_PORT || '8787'}` } },
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id: string) {
          // 只拆分框架依賴，其餘讓 Rollup 自行處理
          if (id.includes('node_modules')) {
            // 封面只需要 React，其餘依賴跟遊戲本體一齊載入
            if (/node_modules\/(react|react-dom|scheduler)\//.test(id)) return 'react';
            if (id.includes('react') || id.includes('zustand') || id.includes('immer') || id.includes('zod')) {
              return 'vendor';
            }
          }
        },
      },
    },
  },
  resolve: {
    alias: {
      '@core': path.resolve(__dirname, 'core'),
      '@interfaces': path.resolve(__dirname, 'interfaces'),
      '@data': path.resolve(__dirname, 'data'),
      '@content': path.resolve(__dirname, 'content'),
    },
  },
});
