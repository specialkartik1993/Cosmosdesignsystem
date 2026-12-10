/// <reference types="vitest/config" />
import { defineConfig } from 'vite';
import path from 'path';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    css: true,
    include: [
      'src/**/*.{test,spec}.{ts,tsx}',
      'supabase/**/*.{test,spec}.ts',
    ],
    exclude: [
      'node_modules',
      'dist',
      'packages',
    ],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html'],
      include: ['src/app/components/ui/**/*.{ts,tsx}'],
      exclude: [
        'src/app/components/ui/index.ts',
        'src/app/components/ui/utils.ts',
        '**/*.test.*',
        '**/*.spec.*',
      ],
      thresholds: {
        // A floor, not a goal: set just under the measured coverage so it can only go up.
        statements: 32,
        branches: 10,
        functions: 14,
        lines: 35,
      },
    },
  },
});
