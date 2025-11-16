import { defineConfig, mergeConfig } from 'vitest/config';

export default defineConfig({
  server: {
    port: 3000,
    open: true
  },

  test: {
    environment: 'jsdom',
    globals: true,
  }
});
