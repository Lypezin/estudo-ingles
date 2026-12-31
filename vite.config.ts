import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules')) {
            if (id.includes('@supabase')) return 'vendor-supabase';
            if (id.includes('lucide-react')) return 'vendor-icons';
            if (id.includes('react')) return 'vendor-react';
          }
          if (id.includes('src/data/exercises/assessment')) return 'data-assessments';
          if (id.includes('src/data/exercises')) return 'data-exercises';
          if (id.includes('src/data/lessons')) return 'data-lessons';
          if (id.includes('src/data/readings')) return 'data-readings';
          if (id.includes('src/data/subtitles')) return 'data-subtitles';
          if (id.includes('src/data/vocab')) return 'data-vocab';
          if (id.includes('src/data/listeningLab')) return 'data-listening';
        }
      }
    }
  },
  test: {
    environment: 'node',
    include: ['src/tests/**/*.test.ts']
  }
});
