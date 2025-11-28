import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  optimizeDeps: {
    exclude: ['lucide-react'],
  },
  resolve: {
    alias: {
      // Some ad-blockers block files named "fingerprint.js"; redirect that import to a local stub
      'lucide-react/dist/esm/icons/fingerprint': '/src/stubs/fingerprint.tsx',
    },
  },
});
