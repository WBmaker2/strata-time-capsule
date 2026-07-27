import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath, URL } from 'node:url';

// GitHub Pages는 https://<user>.github.io/<repo>/ 경로로 서비스하므로
// base를 레포 이름으로 설정한다. 로컬 개발(dev)에는 영향 없음.
export default defineConfig({
  base: '/strata-time-capsule/',
  plugins: [react()],
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
});
