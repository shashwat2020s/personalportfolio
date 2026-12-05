import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// In development every /api call is forwarded to the Spring Boot server.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': process.env.API_TARGET || 'http://localhost:8081',
    },
  },
});
