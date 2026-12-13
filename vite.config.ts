import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Suporta automaticamente deploy no GitHub Pages (subdiretorio do repositorio) ou raiz local/Docker
const repoName = process.env.GITHUB_REPOSITORY
  ? `/${process.env.GITHUB_REPOSITORY.split('/')[1]}/`
  : './';

export default defineConfig({
  plugins: [react()],
  base: repoName,
  server: {
    host: true,
    port: 5173,
  },
  preview: {
    host: true,
    port: 4173,
  },
});
