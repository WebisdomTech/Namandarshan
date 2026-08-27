// vite.config.ts
import { defineConfig } from "file:///C:/Users/roya6/OneDrive/Desktop/Namandarshan/namandarshan/node_modules/vite/dist/node/index.js";
import react from "file:///C:/Users/roya6/OneDrive/Desktop/Namandarshan/namandarshan/node_modules/@vitejs/plugin-react-swc/index.js";
import path from "path";
var __vite_injected_original_dirname = "C:\\Users\\roya6\\OneDrive\\Desktop\\Namandarshan\\namandarshan";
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
    rollupOptions: {
      output: {
        // The entry and stylesheet names are intentionally stable (no content
        // hash): middleware.ts hand-writes <script src="/assets/index.js"> and
        // <link href="/assets/index.css"> and the edge runtime cannot look up a
        // build manifest. Because the names never change, these two files must
        // NOT be served `immutable` — see the per-file Cache-Control overrides
        // in vercel.json. Every other chunk is hashed and safe to pin for a year.
        entryFileNames: "assets/index.js",
        assetFileNames: (assetInfo) => {
          if (assetInfo.name && assetInfo.name.endsWith(".css")) {
            return "assets/index.css";
          }
          return "assets/[name]-[hash].[ext]";
        },
        manualChunks: {
          "vendor-react": ["react", "react-dom", "react-router-dom", "react-helmet-async"],
          "vendor-ui": ["framer-motion", "lucide-react", "tailwindcss-animate", "sonner"],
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
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsidml0ZS5jb25maWcudHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbImNvbnN0IF9fdml0ZV9pbmplY3RlZF9vcmlnaW5hbF9kaXJuYW1lID0gXCJDOlxcXFxVc2Vyc1xcXFxyb3lhNlxcXFxPbmVEcml2ZVxcXFxEZXNrdG9wXFxcXE5hbWFuZGFyc2hhblxcXFxuYW1hbmRhcnNoYW5cIjtjb25zdCBfX3ZpdGVfaW5qZWN0ZWRfb3JpZ2luYWxfZmlsZW5hbWUgPSBcIkM6XFxcXFVzZXJzXFxcXHJveWE2XFxcXE9uZURyaXZlXFxcXERlc2t0b3BcXFxcTmFtYW5kYXJzaGFuXFxcXG5hbWFuZGFyc2hhblxcXFx2aXRlLmNvbmZpZy50c1wiO2NvbnN0IF9fdml0ZV9pbmplY3RlZF9vcmlnaW5hbF9pbXBvcnRfbWV0YV91cmwgPSBcImZpbGU6Ly8vQzovVXNlcnMvcm95YTYvT25lRHJpdmUvRGVza3RvcC9OYW1hbmRhcnNoYW4vbmFtYW5kYXJzaGFuL3ZpdGUuY29uZmlnLnRzXCI7aW1wb3J0IHsgZGVmaW5lQ29uZmlnIH0gZnJvbSBcInZpdGVcIjtcbmltcG9ydCByZWFjdCBmcm9tIFwiQHZpdGVqcy9wbHVnaW4tcmVhY3Qtc3djXCI7XG5pbXBvcnQgcGF0aCBmcm9tIFwicGF0aFwiO1xuXG4vLyBodHRwczovL3ZpdGVqcy5kZXYvY29uZmlnL1xuZXhwb3J0IGRlZmF1bHQgZGVmaW5lQ29uZmlnKCh7IG1vZGUgfSkgPT4gKHtcbiAgYmFzZTogXCIvXCIsIC8vIFx1MjcwNSBJTVBPUlRBTlQgRk9SIFZFUkNFTCBTUEFcblxuICBzZXJ2ZXI6IHtcbiAgICBob3N0OiBcIjo6XCIsXG4gICAgcG9ydDogODA4MCxcbiAgICB3YXRjaDoge1xuICAgICAgdXNlUG9sbGluZzogdHJ1ZSxcbiAgICB9LFxuICAgIGhtcjoge1xuICAgICAgb3ZlcmxheTogZmFsc2UsXG4gICAgfSxcbiAgICBwcm94eToge1xuICAgICAgLy8gRGV2IHByb3h5IHBvaW50cyBhdCB0aGUgZGVwbG95ZWQgQVBJLiBTd2FwIHRvIGh0dHA6Ly8xMjcuMC4wLjE6NTAwMVxuICAgICAgLy8gd2hlbiBydW5uaW5nIHRoZSBiYWNrZW5kIGxvY2FsbHkuXG4gICAgICBcIi9hcGlcIjoge1xuICAgICAgICB0YXJnZXQ6IFwiaHR0cHM6Ly9hcGkubmFtYW5kYXJzaGFuLmNvbVwiLFxuICAgICAgICBjaGFuZ2VPcmlnaW46IHRydWUsXG4gICAgICB9LFxuICAgICAgXCIvc2l0ZW1hcC54bWxcIjoge1xuICAgICAgICB0YXJnZXQ6IFwiaHR0cDovLzEyNy4wLjAuMTo1MDAxXCIsXG4gICAgICAgIGNoYW5nZU9yaWdpbjogdHJ1ZSxcbiAgICAgIH0sXG4gICAgICBcIi9zaXRlbWFwLVwiOiB7XG4gICAgICAgIHRhcmdldDogXCJodHRwOi8vMTI3LjAuMC4xOjUwMDFcIixcbiAgICAgICAgY2hhbmdlT3JpZ2luOiB0cnVlLFxuICAgICAgfSxcbiAgICB9LFxuICB9LFxuXG4gIHBsdWdpbnM6IFtyZWFjdCgpXS5maWx0ZXIoQm9vbGVhbiksXG5cbiAgcmVzb2x2ZToge1xuICAgIGFsaWFzOiB7XG4gICAgICBcIkBcIjogcGF0aC5yZXNvbHZlKF9fZGlybmFtZSwgXCIuL3NyY1wiKSxcbiAgICB9LFxuICB9LFxuICBidWlsZDoge1xuICAgIHJvbGx1cE9wdGlvbnM6IHtcbiAgICAgIG91dHB1dDoge1xuICAgICAgICAvLyBUaGUgZW50cnkgYW5kIHN0eWxlc2hlZXQgbmFtZXMgYXJlIGludGVudGlvbmFsbHkgc3RhYmxlIChubyBjb250ZW50XG4gICAgICAgIC8vIGhhc2gpOiBtaWRkbGV3YXJlLnRzIGhhbmQtd3JpdGVzIDxzY3JpcHQgc3JjPVwiL2Fzc2V0cy9pbmRleC5qc1wiPiBhbmRcbiAgICAgICAgLy8gPGxpbmsgaHJlZj1cIi9hc3NldHMvaW5kZXguY3NzXCI+IGFuZCB0aGUgZWRnZSBydW50aW1lIGNhbm5vdCBsb29rIHVwIGFcbiAgICAgICAgLy8gYnVpbGQgbWFuaWZlc3QuIEJlY2F1c2UgdGhlIG5hbWVzIG5ldmVyIGNoYW5nZSwgdGhlc2UgdHdvIGZpbGVzIG11c3RcbiAgICAgICAgLy8gTk9UIGJlIHNlcnZlZCBgaW1tdXRhYmxlYCBcdTIwMTQgc2VlIHRoZSBwZXItZmlsZSBDYWNoZS1Db250cm9sIG92ZXJyaWRlc1xuICAgICAgICAvLyBpbiB2ZXJjZWwuanNvbi4gRXZlcnkgb3RoZXIgY2h1bmsgaXMgaGFzaGVkIGFuZCBzYWZlIHRvIHBpbiBmb3IgYSB5ZWFyLlxuICAgICAgICBlbnRyeUZpbGVOYW1lczogJ2Fzc2V0cy9pbmRleC5qcycsXG4gICAgICAgIGFzc2V0RmlsZU5hbWVzOiAoYXNzZXRJbmZvKSA9PiB7XG4gICAgICAgICAgaWYgKGFzc2V0SW5mby5uYW1lICYmIGFzc2V0SW5mby5uYW1lLmVuZHNXaXRoKCcuY3NzJykpIHtcbiAgICAgICAgICAgIHJldHVybiAnYXNzZXRzL2luZGV4LmNzcyc7XG4gICAgICAgICAgfVxuICAgICAgICAgIHJldHVybiAnYXNzZXRzL1tuYW1lXS1baGFzaF0uW2V4dF0nO1xuICAgICAgICB9LFxuICAgICAgICBtYW51YWxDaHVua3M6IHtcbiAgICAgICAgICAndmVuZG9yLXJlYWN0JzogWydyZWFjdCcsICdyZWFjdC1kb20nLCAncmVhY3Qtcm91dGVyLWRvbScsICdyZWFjdC1oZWxtZXQtYXN5bmMnXSxcbiAgICAgICAgICAndmVuZG9yLXVpJzogWydmcmFtZXItbW90aW9uJywgJ2x1Y2lkZS1yZWFjdCcsICd0YWlsd2luZGNzcy1hbmltYXRlJywgJ3Nvbm5lciddLFxuICAgICAgICAgICd2ZW5kb3ItdXRpbHMnOiBbJ2RhdGUtZm5zJywgJ3pvZCcsICdjbHN4JywgJ3RhaWx3aW5kLW1lcmdlJ10sXG4gICAgICAgICAgJ3ZlbmRvci1zZXJ2aWNlcyc6IFsnQHRhbnN0YWNrL3JlYWN0LXF1ZXJ5JywgJ3NvY2tldC5pby1jbGllbnQnLCAnQHJlYWN0LW9hdXRoL2dvb2dsZSddXG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG4gIH1cbn0pKTsiXSwKICAibWFwcGluZ3MiOiAiO0FBQTJXLFNBQVMsb0JBQW9CO0FBQ3hZLE9BQU8sV0FBVztBQUNsQixPQUFPLFVBQVU7QUFGakIsSUFBTSxtQ0FBbUM7QUFLekMsSUFBTyxzQkFBUSxhQUFhLENBQUMsRUFBRSxLQUFLLE9BQU87QUFBQSxFQUN6QyxNQUFNO0FBQUE7QUFBQSxFQUVOLFFBQVE7QUFBQSxJQUNOLE1BQU07QUFBQSxJQUNOLE1BQU07QUFBQSxJQUNOLE9BQU87QUFBQSxNQUNMLFlBQVk7QUFBQSxJQUNkO0FBQUEsSUFDQSxLQUFLO0FBQUEsTUFDSCxTQUFTO0FBQUEsSUFDWDtBQUFBLElBQ0EsT0FBTztBQUFBO0FBQUE7QUFBQSxNQUdMLFFBQVE7QUFBQSxRQUNOLFFBQVE7QUFBQSxRQUNSLGNBQWM7QUFBQSxNQUNoQjtBQUFBLE1BQ0EsZ0JBQWdCO0FBQUEsUUFDZCxRQUFRO0FBQUEsUUFDUixjQUFjO0FBQUEsTUFDaEI7QUFBQSxNQUNBLGFBQWE7QUFBQSxRQUNYLFFBQVE7QUFBQSxRQUNSLGNBQWM7QUFBQSxNQUNoQjtBQUFBLElBQ0Y7QUFBQSxFQUNGO0FBQUEsRUFFQSxTQUFTLENBQUMsTUFBTSxDQUFDLEVBQUUsT0FBTyxPQUFPO0FBQUEsRUFFakMsU0FBUztBQUFBLElBQ1AsT0FBTztBQUFBLE1BQ0wsS0FBSyxLQUFLLFFBQVEsa0NBQVcsT0FBTztBQUFBLElBQ3RDO0FBQUEsRUFDRjtBQUFBLEVBQ0EsT0FBTztBQUFBLElBQ0wsZUFBZTtBQUFBLE1BQ2IsUUFBUTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBLFFBT04sZ0JBQWdCO0FBQUEsUUFDaEIsZ0JBQWdCLENBQUMsY0FBYztBQUM3QixjQUFJLFVBQVUsUUFBUSxVQUFVLEtBQUssU0FBUyxNQUFNLEdBQUc7QUFDckQsbUJBQU87QUFBQSxVQUNUO0FBQ0EsaUJBQU87QUFBQSxRQUNUO0FBQUEsUUFDQSxjQUFjO0FBQUEsVUFDWixnQkFBZ0IsQ0FBQyxTQUFTLGFBQWEsb0JBQW9CLG9CQUFvQjtBQUFBLFVBQy9FLGFBQWEsQ0FBQyxpQkFBaUIsZ0JBQWdCLHVCQUF1QixRQUFRO0FBQUEsVUFDOUUsZ0JBQWdCLENBQUMsWUFBWSxPQUFPLFFBQVEsZ0JBQWdCO0FBQUEsVUFDNUQsbUJBQW1CLENBQUMseUJBQXlCLG9CQUFvQixxQkFBcUI7QUFBQSxRQUN4RjtBQUFBLE1BQ0Y7QUFBQSxJQUNGO0FBQUEsRUFDRjtBQUNGLEVBQUU7IiwKICAibmFtZXMiOiBbXQp9Cg==
