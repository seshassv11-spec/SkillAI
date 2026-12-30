import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath, URL } from 'node:url';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      input: {
        app: fileURLToPath(new URL('./index.html', import.meta.url)),
        dashboard: fileURLToPath(new URL('./dashboard.html', import.meta.url)),
        aiTutor: fileURLToPath(new URL('./ai-tutor.html', import.meta.url)),
        subtopics: fileURLToPath(new URL('./subtopics.html', import.meta.url)),
        profile: fileURLToPath(new URL('./profile.html', import.meta.url)),
        login: fileURLToPath(new URL('./skillai-login.html', import.meta.url)),
      },
    },
  },
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  optimizeDeps: {
    exclude: ['lucide-react'],
  },
});
