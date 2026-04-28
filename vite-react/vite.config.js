import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');

  // CORRECT: fall back to process.env so keyden's injection is preserved.
  // loadEnv reads from .env files on disk; if .env is deleted (after keyden import),
  // env.API_KEY will be undefined — the || ensures we keep the vault-injected value.
  process.env.API_KEY = env.API_KEY || process.env.API_KEY;

  return {
    plugins: [react()],
  };
});
