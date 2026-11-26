import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Vite configuration enabling React JSX transformation and specifying standard port 3000
export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000
  }
});
