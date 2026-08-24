import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath, URL } from 'node:url';

const fallbackRepositoryName = 'strata-time-capsule';
const repositoryName =
  process.env.GITHUB_REPOSITORY?.split('/').pop() || fallbackRepositoryName;
const base =
  process.env.GITHUB_ACTIONS === 'true' ? `/${repositoryName}/` : '/';

export default defineConfig({
  // GitHub Pages는 https://<user>.github.io/<repo>/ 경로로 서비스한다.
  // 로컬 개발과 일반 로컬 빌드는 루트 경로를 사용한다.
  base,
  plugins: [react()],
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
});
