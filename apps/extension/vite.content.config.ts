import { resolve } from 'node:path';
import { defineConfig } from 'vite';

/**
 * MV3 Content Script 전용 IIFE 번들 빌드
 * - 외부 사이트(YouTube/Instagram/TikTok) 주입 시 ESM import 충돌을 방지하고
 *   단일 content-script.js로 출력합니다.
 */
export default defineConfig({
  publicDir: false,
  build: {
    outDir: 'dist',
    emptyOutDir: false,
    lib: {
      entry: resolve(__dirname, 'src/content/index.ts'),
      name: 'DamaContentScript',
      formats: ['iife'],
      fileName: () => 'content-script.js',
    },
    rollupOptions: {
      output: {
        extend: true,
      },
    },
  },
});
