// vite.config.ts
import { defineConfig } from "file:///D:/Webisdom/Namandarshan/namandarshan/node_modules/vite/dist/node/index.js";
import react from "file:///D:/Webisdom/Namandarshan/namandarshan/node_modules/@vitejs/plugin-react-swc/index.js";
import path from "path";
var __vite_injected_original_dirname = "D:\\Webisdom\\Namandarshan\\namandarshan";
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
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsidml0ZS5jb25maWcudHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbImNvbnN0IF9fdml0ZV9pbmplY3RlZF9vcmlnaW5hbF9kaXJuYW1lID0gXCJEOlxcXFxXZWJpc2RvbVxcXFxOYW1hbmRhcnNoYW5cXFxcbmFtYW5kYXJzaGFuXCI7Y29uc3QgX192aXRlX2luamVjdGVkX29yaWdpbmFsX2ZpbGVuYW1lID0gXCJEOlxcXFxXZWJpc2RvbVxcXFxOYW1hbmRhcnNoYW5cXFxcbmFtYW5kYXJzaGFuXFxcXHZpdGUuY29uZmlnLnRzXCI7Y29uc3QgX192aXRlX2luamVjdGVkX29yaWdpbmFsX2ltcG9ydF9tZXRhX3VybCA9IFwiZmlsZTovLy9EOi9XZWJpc2RvbS9OYW1hbmRhcnNoYW4vbmFtYW5kYXJzaGFuL3ZpdGUuY29uZmlnLnRzXCI7aW1wb3J0IHsgZGVmaW5lQ29uZmlnIH0gZnJvbSBcInZpdGVcIjtcclxuaW1wb3J0IHJlYWN0IGZyb20gXCJAdml0ZWpzL3BsdWdpbi1yZWFjdC1zd2NcIjtcclxuaW1wb3J0IHBhdGggZnJvbSBcInBhdGhcIjtcclxuXHJcbi8vIGh0dHBzOi8vdml0ZWpzLmRldi9jb25maWcvXHJcbmV4cG9ydCBkZWZhdWx0IGRlZmluZUNvbmZpZygoeyBtb2RlIH0pID0+ICh7XHJcbiAgYmFzZTogXCIvXCIsIC8vIFx1MjcwNSBJTVBPUlRBTlQgRk9SIFZFUkNFTCBTUEFcclxuXHJcbiAgc2VydmVyOiB7XHJcbiAgICBob3N0OiBcIjo6XCIsXHJcbiAgICBwb3J0OiA4MDgwLFxyXG4gICAgd2F0Y2g6IHtcclxuICAgICAgdXNlUG9sbGluZzogdHJ1ZSxcclxuICAgIH0sXHJcbiAgICBobXI6IHtcclxuICAgICAgb3ZlcmxheTogZmFsc2UsXHJcbiAgICB9LFxyXG4gICAgcHJveHk6IHtcclxuICAgICAgLy8gRGV2IHByb3h5IHBvaW50cyBhdCB0aGUgZGVwbG95ZWQgQVBJLiBTd2FwIHRvIGh0dHA6Ly8xMjcuMC4wLjE6NTAwMVxyXG4gICAgICAvLyB3aGVuIHJ1bm5pbmcgdGhlIGJhY2tlbmQgbG9jYWxseS5cclxuICAgICAgXCIvYXBpXCI6IHtcclxuICAgICAgICB0YXJnZXQ6IFwiaHR0cHM6Ly9hcGkubmFtYW5kYXJzaGFuLmNvbVwiLFxyXG4gICAgICAgIGNoYW5nZU9yaWdpbjogdHJ1ZSxcclxuICAgICAgfSxcclxuICAgICAgXCIvc2l0ZW1hcC54bWxcIjoge1xyXG4gICAgICAgIHRhcmdldDogXCJodHRwOi8vMTI3LjAuMC4xOjUwMDFcIixcclxuICAgICAgICBjaGFuZ2VPcmlnaW46IHRydWUsXHJcbiAgICAgIH0sXHJcbiAgICAgIFwiL3NpdGVtYXAtXCI6IHtcclxuICAgICAgICB0YXJnZXQ6IFwiaHR0cDovLzEyNy4wLjAuMTo1MDAxXCIsXHJcbiAgICAgICAgY2hhbmdlT3JpZ2luOiB0cnVlLFxyXG4gICAgICB9LFxyXG4gICAgfSxcclxuICB9LFxyXG5cclxuICBwbHVnaW5zOiBbcmVhY3QoKV0uZmlsdGVyKEJvb2xlYW4pLFxyXG5cclxuICByZXNvbHZlOiB7XHJcbiAgICBhbGlhczoge1xyXG4gICAgICBcIkBcIjogcGF0aC5yZXNvbHZlKF9fZGlybmFtZSwgXCIuL3NyY1wiKSxcclxuICAgIH0sXHJcbiAgfSxcclxuICBidWlsZDoge1xyXG4gICAgcm9sbHVwT3B0aW9uczoge1xyXG4gICAgICBvdXRwdXQ6IHtcclxuICAgICAgICAvLyBUaGUgZW50cnkgYW5kIHN0eWxlc2hlZXQgbmFtZXMgYXJlIGludGVudGlvbmFsbHkgc3RhYmxlIChubyBjb250ZW50XHJcbiAgICAgICAgLy8gaGFzaCk6IG1pZGRsZXdhcmUudHMgaGFuZC13cml0ZXMgPHNjcmlwdCBzcmM9XCIvYXNzZXRzL2luZGV4LmpzXCI+IGFuZFxyXG4gICAgICAgIC8vIDxsaW5rIGhyZWY9XCIvYXNzZXRzL2luZGV4LmNzc1wiPiBhbmQgdGhlIGVkZ2UgcnVudGltZSBjYW5ub3QgbG9vayB1cCBhXHJcbiAgICAgICAgLy8gYnVpbGQgbWFuaWZlc3QuIEJlY2F1c2UgdGhlIG5hbWVzIG5ldmVyIGNoYW5nZSwgdGhlc2UgdHdvIGZpbGVzIG11c3RcclxuICAgICAgICAvLyBOT1QgYmUgc2VydmVkIGBpbW11dGFibGVgIFx1MjAxNCBzZWUgdGhlIHBlci1maWxlIENhY2hlLUNvbnRyb2wgb3ZlcnJpZGVzXHJcbiAgICAgICAgLy8gaW4gdmVyY2VsLmpzb24uIEV2ZXJ5IG90aGVyIGNodW5rIGlzIGhhc2hlZCBhbmQgc2FmZSB0byBwaW4gZm9yIGEgeWVhci5cclxuICAgICAgICBlbnRyeUZpbGVOYW1lczogJ2Fzc2V0cy9pbmRleC5qcycsXHJcbiAgICAgICAgYXNzZXRGaWxlTmFtZXM6IChhc3NldEluZm8pID0+IHtcclxuICAgICAgICAgIGlmIChhc3NldEluZm8ubmFtZSAmJiBhc3NldEluZm8ubmFtZS5lbmRzV2l0aCgnLmNzcycpKSB7XHJcbiAgICAgICAgICAgIHJldHVybiAnYXNzZXRzL2luZGV4LmNzcyc7XHJcbiAgICAgICAgICB9XHJcbiAgICAgICAgICByZXR1cm4gJ2Fzc2V0cy9bbmFtZV0tW2hhc2hdLltleHRdJztcclxuICAgICAgICB9LFxyXG4gICAgICAgIG1hbnVhbENodW5rczoge1xyXG4gICAgICAgICAgJ3ZlbmRvci1yZWFjdCc6IFsncmVhY3QnLCAncmVhY3QtZG9tJywgJ3JlYWN0LXJvdXRlci1kb20nLCAncmVhY3QtaGVsbWV0LWFzeW5jJ10sXHJcbiAgICAgICAgICAndmVuZG9yLXVpJzogWydsdWNpZGUtcmVhY3QnLCAndGFpbHdpbmRjc3MtYW5pbWF0ZScsICdzb25uZXInXSxcclxuICAgICAgICAgICd2ZW5kb3ItbW90aW9uJzogWydmcmFtZXItbW90aW9uJ10sXHJcbiAgICAgICAgICAndmVuZG9yLXV0aWxzJzogWydkYXRlLWZucycsICd6b2QnLCAnY2xzeCcsICd0YWlsd2luZC1tZXJnZSddLFxyXG4gICAgICAgICAgJ3ZlbmRvci1zZXJ2aWNlcyc6IFsnQHRhbnN0YWNrL3JlYWN0LXF1ZXJ5JywgJ3NvY2tldC5pby1jbGllbnQnLCAnQHJlYWN0LW9hdXRoL2dvb2dsZSddXHJcbiAgICAgICAgfVxyXG4gICAgICB9XHJcbiAgICB9XHJcbiAgfVxyXG59KSk7Il0sCiAgIm1hcHBpbmdzIjogIjtBQUF5UyxTQUFTLG9CQUFvQjtBQUN0VSxPQUFPLFdBQVc7QUFDbEIsT0FBTyxVQUFVO0FBRmpCLElBQU0sbUNBQW1DO0FBS3pDLElBQU8sc0JBQVEsYUFBYSxDQUFDLEVBQUUsS0FBSyxPQUFPO0FBQUEsRUFDekMsTUFBTTtBQUFBO0FBQUEsRUFFTixRQUFRO0FBQUEsSUFDTixNQUFNO0FBQUEsSUFDTixNQUFNO0FBQUEsSUFDTixPQUFPO0FBQUEsTUFDTCxZQUFZO0FBQUEsSUFDZDtBQUFBLElBQ0EsS0FBSztBQUFBLE1BQ0gsU0FBUztBQUFBLElBQ1g7QUFBQSxJQUNBLE9BQU87QUFBQTtBQUFBO0FBQUEsTUFHTCxRQUFRO0FBQUEsUUFDTixRQUFRO0FBQUEsUUFDUixjQUFjO0FBQUEsTUFDaEI7QUFBQSxNQUNBLGdCQUFnQjtBQUFBLFFBQ2QsUUFBUTtBQUFBLFFBQ1IsY0FBYztBQUFBLE1BQ2hCO0FBQUEsTUFDQSxhQUFhO0FBQUEsUUFDWCxRQUFRO0FBQUEsUUFDUixjQUFjO0FBQUEsTUFDaEI7QUFBQSxJQUNGO0FBQUEsRUFDRjtBQUFBLEVBRUEsU0FBUyxDQUFDLE1BQU0sQ0FBQyxFQUFFLE9BQU8sT0FBTztBQUFBLEVBRWpDLFNBQVM7QUFBQSxJQUNQLE9BQU87QUFBQSxNQUNMLEtBQUssS0FBSyxRQUFRLGtDQUFXLE9BQU87QUFBQSxJQUN0QztBQUFBLEVBQ0Y7QUFBQSxFQUNBLE9BQU87QUFBQSxJQUNMLGVBQWU7QUFBQSxNQUNiLFFBQVE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQSxRQU9OLGdCQUFnQjtBQUFBLFFBQ2hCLGdCQUFnQixDQUFDLGNBQWM7QUFDN0IsY0FBSSxVQUFVLFFBQVEsVUFBVSxLQUFLLFNBQVMsTUFBTSxHQUFHO0FBQ3JELG1CQUFPO0FBQUEsVUFDVDtBQUNBLGlCQUFPO0FBQUEsUUFDVDtBQUFBLFFBQ0EsY0FBYztBQUFBLFVBQ1osZ0JBQWdCLENBQUMsU0FBUyxhQUFhLG9CQUFvQixvQkFBb0I7QUFBQSxVQUMvRSxhQUFhLENBQUMsZ0JBQWdCLHVCQUF1QixRQUFRO0FBQUEsVUFDN0QsaUJBQWlCLENBQUMsZUFBZTtBQUFBLFVBQ2pDLGdCQUFnQixDQUFDLFlBQVksT0FBTyxRQUFRLGdCQUFnQjtBQUFBLFVBQzVELG1CQUFtQixDQUFDLHlCQUF5QixvQkFBb0IscUJBQXFCO0FBQUEsUUFDeEY7QUFBQSxNQUNGO0FBQUEsSUFDRjtBQUFBLEVBQ0Y7QUFDRixFQUFFOyIsCiAgIm5hbWVzIjogW10KfQo=
