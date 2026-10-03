import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";

// https://vitejs.dev/config/
// Dev proxy follows VITE_API_URL (e.g. http://localhost:5001 from .env.local); falls back to the live API when unset.
const API_TARGET = loadEnv(process.env.NODE_ENV || "development", process.cwd(), "").VITE_API_URL || "https://api.namandarshan.com";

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
        target: API_TARGET,
        changeOrigin: true,
      },
      "/api": {
        target: API_TARGET,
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
    manifest: true,
    rollupOptions: {
      output: {
        // Entry and asset names are content-hashed so that all files under /assets/
        // can be cached permanently with 'public, max-age=31536000, immutable'.
        // scripts/sync-bundle-assets.mjs automatically syncs the generated entry
        // hashes to ssr/bundleAssets.ts for the edge SSR shell and fallback.html.
        entryFileNames: 'assets/[name]-[hash].js',
        assetFileNames: 'assets/[name]-[hash].[ext]',
        manualChunks: {
          'vendor-react': ['react', 'react-dom', 'react-router-dom', 'react-helmet-async'],
          'vendor-ui': ['lucide-react', 'tailwindcss-animate', 'sonner'],
          'vendor-motion': ['framer-motion'],
          'vendor-utils': ['date-fns', 'zod', 'clsx', 'tailwind-merge'],
          'vendor-services': ['@tanstack/react-query', 'socket.io-client', '@react-oauth/google']
        }
      }
    }
  }
}));