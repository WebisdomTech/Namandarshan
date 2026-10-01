// vite.config.ts
import { defineConfig } from "file:///C:/webisdom/New%20folder/namandarshan/node_modules/vite/dist/node/index.js";
import react from "file:///C:/webisdom/New%20folder/namandarshan/node_modules/@vitejs/plugin-react-swc/index.js";
import path from "path";
var __vite_injected_original_dirname = "C:\\webisdom\\New folder\\namandarshan";
var vite_config_default = defineConfig(({ mode }) => ({
  base: "/",
  // ✅ IMPORTANT FOR VERCEL SPA
  server: {
    host: "::",
    port: 8080,
    watch: {
      usePolling: true
    },
    hmr: {
      overlay: false
    },
    proxy: {
      // Dev proxy points at the deployed API. Swap to http://127.0.0.1:5001
      // when running the backend locally.
      "/api": {
        target: "https://api.namandarshan.com",
        changeOrigin: true
      },
      "/sitemap.xml": {
        target: "http://127.0.0.1:5001",
        changeOrigin: true
      },
      "/sitemap-": {
        target: "http://127.0.0.1:5001",
        changeOrigin: true
      }
    }
  },
  plugins: [react()].filter(Boolean),
  resolve: {
    alias: {
      "@": path.resolve(__vite_injected_original_dirname, "./src")
    }
  },
  build: {
    manifest: true,
    rollupOptions: {
      output: {
        // Entry and asset names are content-hashed so that all files under /assets/
        // can be cached permanently with 'public, max-age=31536000, immutable'.
        // scripts/sync-bundle-assets.mjs automatically syncs the generated entry
        // hashes to ssr/bundleAssets.ts for the edge SSR shell and fallback.html.
        entryFileNames: "assets/[name]-[hash].js",
        assetFileNames: "assets/[name]-[hash].[ext]",
        manualChunks: {
          "vendor-react": ["react", "react-dom", "react-router-dom", "react-helmet-async"],
          "vendor-ui": ["lucide-react", "tailwindcss-animate", "sonner"],
          "vendor-motion": ["framer-motion"],
          "vendor-utils": ["date-fns", "zod", "clsx", "tailwind-merge"],
          "vendor-services": ["@tanstack/react-query", "socket.io-client", "@react-oauth/google"]
        }
      }
    }
  }
}));
export {
  vite_config_default as default
};
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsidml0ZS5jb25maWcudHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbImNvbnN0IF9fdml0ZV9pbmplY3RlZF9vcmlnaW5hbF9kaXJuYW1lID0gXCJDOlxcXFx3ZWJpc2RvbVxcXFxOZXcgZm9sZGVyXFxcXG5hbWFuZGFyc2hhblwiO2NvbnN0IF9fdml0ZV9pbmplY3RlZF9vcmlnaW5hbF9maWxlbmFtZSA9IFwiQzpcXFxcd2ViaXNkb21cXFxcTmV3IGZvbGRlclxcXFxuYW1hbmRhcnNoYW5cXFxcdml0ZS5jb25maWcudHNcIjtjb25zdCBfX3ZpdGVfaW5qZWN0ZWRfb3JpZ2luYWxfaW1wb3J0X21ldGFfdXJsID0gXCJmaWxlOi8vL0M6L3dlYmlzZG9tL05ldyUyMGZvbGRlci9uYW1hbmRhcnNoYW4vdml0ZS5jb25maWcudHNcIjtpbXBvcnQgeyBkZWZpbmVDb25maWcgfSBmcm9tIFwidml0ZVwiO1xyXG5pbXBvcnQgcmVhY3QgZnJvbSBcIkB2aXRlanMvcGx1Z2luLXJlYWN0LXN3Y1wiO1xyXG5pbXBvcnQgcGF0aCBmcm9tIFwicGF0aFwiO1xyXG5cclxuLy8gaHR0cHM6Ly92aXRlanMuZGV2L2NvbmZpZy9cclxuZXhwb3J0IGRlZmF1bHQgZGVmaW5lQ29uZmlnKCh7IG1vZGUgfSkgPT4gKHtcclxuICBiYXNlOiBcIi9cIiwgLy8gXHUyNzA1IElNUE9SVEFOVCBGT1IgVkVSQ0VMIFNQQVxyXG5cclxuICBzZXJ2ZXI6IHtcclxuICAgIGhvc3Q6IFwiOjpcIixcclxuICAgIHBvcnQ6IDgwODAsXHJcbiAgICB3YXRjaDoge1xyXG4gICAgICB1c2VQb2xsaW5nOiB0cnVlLFxyXG4gICAgfSxcclxuICAgIGhtcjoge1xyXG4gICAgICBvdmVybGF5OiBmYWxzZSxcclxuICAgIH0sXHJcbiAgICBwcm94eToge1xyXG4gICAgICAvLyBEZXYgcHJveHkgcG9pbnRzIGF0IHRoZSBkZXBsb3llZCBBUEkuIFN3YXAgdG8gaHR0cDovLzEyNy4wLjAuMTo1MDAxXHJcbiAgICAgIC8vIHdoZW4gcnVubmluZyB0aGUgYmFja2VuZCBsb2NhbGx5LlxyXG4gICAgICBcIi9hcGlcIjoge1xyXG4gICAgICAgIHRhcmdldDogXCJodHRwczovL2FwaS5uYW1hbmRhcnNoYW4uY29tXCIsXHJcbiAgICAgICAgY2hhbmdlT3JpZ2luOiB0cnVlLFxyXG4gICAgICB9LFxyXG4gICAgICBcIi9zaXRlbWFwLnhtbFwiOiB7XHJcbiAgICAgICAgdGFyZ2V0OiBcImh0dHA6Ly8xMjcuMC4wLjE6NTAwMVwiLFxyXG4gICAgICAgIGNoYW5nZU9yaWdpbjogdHJ1ZSxcclxuICAgICAgfSxcclxuICAgICAgXCIvc2l0ZW1hcC1cIjoge1xyXG4gICAgICAgIHRhcmdldDogXCJodHRwOi8vMTI3LjAuMC4xOjUwMDFcIixcclxuICAgICAgICBjaGFuZ2VPcmlnaW46IHRydWUsXHJcbiAgICAgIH0sXHJcbiAgICB9LFxyXG4gIH0sXHJcblxyXG4gIHBsdWdpbnM6IFtyZWFjdCgpXS5maWx0ZXIoQm9vbGVhbiksXHJcblxyXG4gIHJlc29sdmU6IHtcclxuICAgIGFsaWFzOiB7XHJcbiAgICAgIFwiQFwiOiBwYXRoLnJlc29sdmUoX19kaXJuYW1lLCBcIi4vc3JjXCIpLFxyXG4gICAgfSxcclxuICB9LFxyXG4gIGJ1aWxkOiB7XHJcbiAgICBtYW5pZmVzdDogdHJ1ZSxcclxuICAgIHJvbGx1cE9wdGlvbnM6IHtcclxuICAgICAgb3V0cHV0OiB7XHJcbiAgICAgICAgLy8gRW50cnkgYW5kIGFzc2V0IG5hbWVzIGFyZSBjb250ZW50LWhhc2hlZCBzbyB0aGF0IGFsbCBmaWxlcyB1bmRlciAvYXNzZXRzL1xyXG4gICAgICAgIC8vIGNhbiBiZSBjYWNoZWQgcGVybWFuZW50bHkgd2l0aCAncHVibGljLCBtYXgtYWdlPTMxNTM2MDAwLCBpbW11dGFibGUnLlxyXG4gICAgICAgIC8vIHNjcmlwdHMvc3luYy1idW5kbGUtYXNzZXRzLm1qcyBhdXRvbWF0aWNhbGx5IHN5bmNzIHRoZSBnZW5lcmF0ZWQgZW50cnlcclxuICAgICAgICAvLyBoYXNoZXMgdG8gc3NyL2J1bmRsZUFzc2V0cy50cyBmb3IgdGhlIGVkZ2UgU1NSIHNoZWxsIGFuZCBmYWxsYmFjay5odG1sLlxyXG4gICAgICAgIGVudHJ5RmlsZU5hbWVzOiAnYXNzZXRzL1tuYW1lXS1baGFzaF0uanMnLFxyXG4gICAgICAgIGFzc2V0RmlsZU5hbWVzOiAnYXNzZXRzL1tuYW1lXS1baGFzaF0uW2V4dF0nLFxyXG4gICAgICAgIG1hbnVhbENodW5rczoge1xyXG4gICAgICAgICAgJ3ZlbmRvci1yZWFjdCc6IFsncmVhY3QnLCAncmVhY3QtZG9tJywgJ3JlYWN0LXJvdXRlci1kb20nLCAncmVhY3QtaGVsbWV0LWFzeW5jJ10sXHJcbiAgICAgICAgICAndmVuZG9yLXVpJzogWydsdWNpZGUtcmVhY3QnLCAndGFpbHdpbmRjc3MtYW5pbWF0ZScsICdzb25uZXInXSxcclxuICAgICAgICAgICd2ZW5kb3ItbW90aW9uJzogWydmcmFtZXItbW90aW9uJ10sXHJcbiAgICAgICAgICAndmVuZG9yLXV0aWxzJzogWydkYXRlLWZucycsICd6b2QnLCAnY2xzeCcsICd0YWlsd2luZC1tZXJnZSddLFxyXG4gICAgICAgICAgJ3ZlbmRvci1zZXJ2aWNlcyc6IFsnQHRhbnN0YWNrL3JlYWN0LXF1ZXJ5JywgJ3NvY2tldC5pby1jbGllbnQnLCAnQHJlYWN0LW9hdXRoL2dvb2dsZSddXHJcbiAgICAgICAgfVxyXG4gICAgICB9XHJcbiAgICB9XHJcbiAgfVxyXG59KSk7Il0sCiAgIm1hcHBpbmdzIjogIjtBQUFxUyxTQUFTLG9CQUFvQjtBQUNsVSxPQUFPLFdBQVc7QUFDbEIsT0FBTyxVQUFVO0FBRmpCLElBQU0sbUNBQW1DO0FBS3pDLElBQU8sc0JBQVEsYUFBYSxDQUFDLEVBQUUsS0FBSyxPQUFPO0FBQUEsRUFDekMsTUFBTTtBQUFBO0FBQUEsRUFFTixRQUFRO0FBQUEsSUFDTixNQUFNO0FBQUEsSUFDTixNQUFNO0FBQUEsSUFDTixPQUFPO0FBQUEsTUFDTCxZQUFZO0FBQUEsSUFDZDtBQUFBLElBQ0EsS0FBSztBQUFBLE1BQ0gsU0FBUztBQUFBLElBQ1g7QUFBQSxJQUNBLE9BQU87QUFBQTtBQUFBO0FBQUEsTUFHTCxRQUFRO0FBQUEsUUFDTixRQUFRO0FBQUEsUUFDUixjQUFjO0FBQUEsTUFDaEI7QUFBQSxNQUNBLGdCQUFnQjtBQUFBLFFBQ2QsUUFBUTtBQUFBLFFBQ1IsY0FBYztBQUFBLE1BQ2hCO0FBQUEsTUFDQSxhQUFhO0FBQUEsUUFDWCxRQUFRO0FBQUEsUUFDUixjQUFjO0FBQUEsTUFDaEI7QUFBQSxJQUNGO0FBQUEsRUFDRjtBQUFBLEVBRUEsU0FBUyxDQUFDLE1BQU0sQ0FBQyxFQUFFLE9BQU8sT0FBTztBQUFBLEVBRWpDLFNBQVM7QUFBQSxJQUNQLE9BQU87QUFBQSxNQUNMLEtBQUssS0FBSyxRQUFRLGtDQUFXLE9BQU87QUFBQSxJQUN0QztBQUFBLEVBQ0Y7QUFBQSxFQUNBLE9BQU87QUFBQSxJQUNMLFVBQVU7QUFBQSxJQUNWLGVBQWU7QUFBQSxNQUNiLFFBQVE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBLFFBS04sZ0JBQWdCO0FBQUEsUUFDaEIsZ0JBQWdCO0FBQUEsUUFDaEIsY0FBYztBQUFBLFVBQ1osZ0JBQWdCLENBQUMsU0FBUyxhQUFhLG9CQUFvQixvQkFBb0I7QUFBQSxVQUMvRSxhQUFhLENBQUMsZ0JBQWdCLHVCQUF1QixRQUFRO0FBQUEsVUFDN0QsaUJBQWlCLENBQUMsZUFBZTtBQUFBLFVBQ2pDLGdCQUFnQixDQUFDLFlBQVksT0FBTyxRQUFRLGdCQUFnQjtBQUFBLFVBQzVELG1CQUFtQixDQUFDLHlCQUF5QixvQkFBb0IscUJBQXFCO0FBQUEsUUFDeEY7QUFBQSxNQUNGO0FBQUEsSUFDRjtBQUFBLEVBQ0Y7QUFDRixFQUFFOyIsCiAgIm5hbWVzIjogW10KfQo=
