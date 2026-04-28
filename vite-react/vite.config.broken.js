// DO NOT USE — this file exists only to illustrate the bug.
// See vite.config.js for the correct version.
//
// The bug: unconditionally overwriting process.env with loadEnv output
// destroys keyden's injected values when .env is absent.
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');

  // BUG: if .env is deleted (after keyden import), env.API_KEY is undefined.
  // This line sets process.env.API_KEY = undefined, erasing the vault-injected value.
  process.env.API_KEY = env.API_KEY;

  return {
    plugins: [react()],
  };
});
