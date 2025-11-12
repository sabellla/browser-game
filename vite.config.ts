// vitest.config.ts
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['src/tests/**/*.test.ts'],
    environment: 'jsdom',
    testTimeout: 20000,
    hookTimeout: 20000,
  },
});
