/**
 * 同遊江湖 QA harness（第 105–107 項）：瀏覽器入面行真伺服器邏輯（SharedWorldService＋記憶體資料庫），
 * 用 alias 將 src/cloud/live 換成 mockLive.ts。唔連 Supabase、唔寫任何存檔。
 * 用法：npm run qa:live，然後開 http://localhost:4430/（?season＝預設段位同仇敵；?legacy＝模擬舊伺服器）
 */
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

const root = path.resolve(__dirname, '../../..');
export default defineConfig({
  root: __dirname,
  cacheDir: process.env.LIVE_QA_CACHE,
  plugins: [react()],
  publicDir: path.resolve(root, 'public'),
  server: { port: 4430, fs: { allow: [root] } },
  resolve: {
    alias: [
      { find: /^.*\/cloud\/live$/, replacement: path.resolve(__dirname, 'mockLive.ts') },
      { find: /^.*\/cloud\/organizations$/, replacement: path.resolve(__dirname, 'mockOrganizations.ts') },
      { find: '@core', replacement: path.resolve(root, 'core') },
      { find: '@interfaces', replacement: path.resolve(root, 'interfaces') },
      { find: '@data', replacement: path.resolve(root, 'data') },
      { find: '@content', replacement: path.resolve(root, 'content') },
    ],
  },
});
