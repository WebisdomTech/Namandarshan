import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  base: "/", // ✅ IMPORTANT FOR VERCEL SPA

  server: {
    host: "::",
    port: 8080,
    watch: {
      usePolling: true,
    },
    hmr: {
      overlay: false,
    },
    proxy: {
      // Dev proxy points at the deployed API. Swap to http://127.0.0.1:5001
      // when running the backend locally.
      "/v1": {
        target: "https://api.namandarshan.com",
        changeOrigin: true,
      },
      "/api": {
        target: "https://api.namandarshan.com",
        changeOrigin: true,
      },
      "/sitemap.xml": {
        target: "http://127.0.0.1:5001",
        changeOrigin: true,
      },
      "/sitemap-": {
        target: "http://127.0.0.1:5001",
        changeOrigin: true,
      },
    },
  },

  plugins: [react()].filter(Boolean),

  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  build: {
    rollupOptions: {
      output: {
        // The entry and stylesheet names are intentionally stable (no content
        // hash): middleware.ts hand-writes <script src="/assets/index.js"> and
        // <link href="/assets/index.css"> and the edge runtime cannot look up a
        // build manifest. Because the names never change, these two files must
        // NOT be served `immutable` — see the per-file Cache-Control overrides
        // in vercel.json. Every other chunk is hashed and safe to pin for a year.
        entryFileNames: 'assets/index.js',
        assetFileNames: (assetInfo) => {
          if (assetInfo.name && assetInfo.name.endsWith('.css')) {
            return 'assets/index.css';
          }
          return 'assets/[name]-[hash].[ext]';
        },
        manualChunks: {
          'vendor-react': ['react', 'react-dom', 'react-router-dom', 'react-helmet-async'],
          'vendor-ui': ['framer-motion', 'lucide-react', 'tailwindcss-animate', 'sonner'],
          'vendor-utils': ['date-fns', 'zod', 'clsx', 'tailwind-merge'],
          'vendor-services': ['@tanstack/react-query', 'socket.io-client', '@react-oauth/google']
        }
      }
    }
  }
}));