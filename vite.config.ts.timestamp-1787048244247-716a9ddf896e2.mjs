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
        target: "https://api.namandarshan.com",
        changeOrigin: true
      },
      "/sitemap-": {
        target: "https://api.namandarshan.com",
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
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsidml0ZS5jb25maWcudHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbImNvbnN0IF9fdml0ZV9pbmplY3RlZF9vcmlnaW5hbF9kaXJuYW1lID0gXCJDOlxcXFxVc2Vyc1xcXFxyb3lhNlxcXFxPbmVEcml2ZVxcXFxEZXNrdG9wXFxcXE5hbWFuZGFyc2hhblxcXFxuYW1hbmRhcnNoYW5cIjtjb25zdCBfX3ZpdGVfaW5qZWN0ZWRfb3JpZ2luYWxfZmlsZW5hbWUgPSBcIkM6XFxcXFVzZXJzXFxcXHJveWE2XFxcXE9uZURyaXZlXFxcXERlc2t0b3BcXFxcTmFtYW5kYXJzaGFuXFxcXG5hbWFuZGFyc2hhblxcXFx2aXRlLmNvbmZpZy50c1wiO2NvbnN0IF9fdml0ZV9pbmplY3RlZF9vcmlnaW5hbF9pbXBvcnRfbWV0YV91cmwgPSBcImZpbGU6Ly8vQzovVXNlcnMvcm95YTYvT25lRHJpdmUvRGVza3RvcC9OYW1hbmRhcnNoYW4vbmFtYW5kYXJzaGFuL3ZpdGUuY29uZmlnLnRzXCI7aW1wb3J0IHsgZGVmaW5lQ29uZmlnIH0gZnJvbSBcInZpdGVcIjtcbmltcG9ydCByZWFjdCBmcm9tIFwiQHZpdGVqcy9wbHVnaW4tcmVhY3Qtc3djXCI7XG5pbXBvcnQgcGF0aCBmcm9tIFwicGF0aFwiO1xuXG4vLyBodHRwczovL3ZpdGVqcy5kZXYvY29uZmlnL1xuZXhwb3J0IGRlZmF1bHQgZGVmaW5lQ29uZmlnKCh7IG1vZGUgfSkgPT4gKHtcbiAgYmFzZTogXCIvXCIsIC8vIFx1MjcwNSBJTVBPUlRBTlQgRk9SIFZFUkNFTCBTUEFcblxuICBzZXJ2ZXI6IHtcbiAgICBob3N0OiBcIjo6XCIsXG4gICAgcG9ydDogODA4MCxcbiAgICB3YXRjaDoge1xuICAgICAgdXNlUG9sbGluZzogdHJ1ZSxcbiAgICB9LFxuICAgIGhtcjoge1xuICAgICAgb3ZlcmxheTogZmFsc2UsXG4gICAgfSxcbiAgICBwcm94eToge1xuICAgICAgLy8gRGV2IHByb3h5IHBvaW50cyBhdCB0aGUgZGVwbG95ZWQgQVBJLiBTd2FwIHRvIGh0dHA6Ly8xMjcuMC4wLjE6NTAwMVxuICAgICAgLy8gd2hlbiBydW5uaW5nIHRoZSBiYWNrZW5kIGxvY2FsbHkuXG4gICAgICBcIi9hcGlcIjoge1xuICAgICAgICB0YXJnZXQ6IFwiaHR0cHM6Ly9hcGkubmFtYW5kYXJzaGFuLmNvbVwiLFxuICAgICAgICBjaGFuZ2VPcmlnaW46IHRydWUsXG4gICAgICB9LFxuICAgICAgXCIvc2l0ZW1hcC54bWxcIjoge1xuICAgICAgICB0YXJnZXQ6IFwiaHR0cHM6Ly9hcGkubmFtYW5kYXJzaGFuLmNvbVwiLFxuICAgICAgICBjaGFuZ2VPcmlnaW46IHRydWUsXG4gICAgICB9LFxuICAgICAgXCIvc2l0ZW1hcC1cIjoge1xuICAgICAgICB0YXJnZXQ6IFwiaHR0cHM6Ly9hcGkubmFtYW5kYXJzaGFuLmNvbVwiLFxuICAgICAgICBjaGFuZ2VPcmlnaW46IHRydWUsXG4gICAgICB9LFxuICAgIH0sXG4gIH0sXG5cbiAgcGx1Z2luczogW3JlYWN0KCldLmZpbHRlcihCb29sZWFuKSxcblxuICByZXNvbHZlOiB7XG4gICAgYWxpYXM6IHtcbiAgICAgIFwiQFwiOiBwYXRoLnJlc29sdmUoX19kaXJuYW1lLCBcIi4vc3JjXCIpLFxuICAgIH0sXG4gIH0sXG4gIGJ1aWxkOiB7XG4gICAgcm9sbHVwT3B0aW9uczoge1xuICAgICAgb3V0cHV0OiB7XG4gICAgICAgIC8vIFRoZSBlbnRyeSBhbmQgc3R5bGVzaGVldCBuYW1lcyBhcmUgaW50ZW50aW9uYWxseSBzdGFibGUgKG5vIGNvbnRlbnRcbiAgICAgICAgLy8gaGFzaCk6IG1pZGRsZXdhcmUudHMgaGFuZC13cml0ZXMgPHNjcmlwdCBzcmM9XCIvYXNzZXRzL2luZGV4LmpzXCI+IGFuZFxuICAgICAgICAvLyA8bGluayBocmVmPVwiL2Fzc2V0cy9pbmRleC5jc3NcIj4gYW5kIHRoZSBlZGdlIHJ1bnRpbWUgY2Fubm90IGxvb2sgdXAgYVxuICAgICAgICAvLyBidWlsZCBtYW5pZmVzdC4gQmVjYXVzZSB0aGUgbmFtZXMgbmV2ZXIgY2hhbmdlLCB0aGVzZSB0d28gZmlsZXMgbXVzdFxuICAgICAgICAvLyBOT1QgYmUgc2VydmVkIGBpbW11dGFibGVgIFx1MjAxNCBzZWUgdGhlIHBlci1maWxlIENhY2hlLUNvbnRyb2wgb3ZlcnJpZGVzXG4gICAgICAgIC8vIGluIHZlcmNlbC5qc29uLiBFdmVyeSBvdGhlciBjaHVuayBpcyBoYXNoZWQgYW5kIHNhZmUgdG8gcGluIGZvciBhIHllYXIuXG4gICAgICAgIGVudHJ5RmlsZU5hbWVzOiAnYXNzZXRzL2luZGV4LmpzJyxcbiAgICAgICAgYXNzZXRGaWxlTmFtZXM6IChhc3NldEluZm8pID0+IHtcbiAgICAgICAgICBpZiAoYXNzZXRJbmZvLm5hbWUgJiYgYXNzZXRJbmZvLm5hbWUuZW5kc1dpdGgoJy5jc3MnKSkge1xuICAgICAgICAgICAgcmV0dXJuICdhc3NldHMvaW5kZXguY3NzJztcbiAgICAgICAgICB9XG4gICAgICAgICAgcmV0dXJuICdhc3NldHMvW25hbWVdLVtoYXNoXS5bZXh0XSc7XG4gICAgICAgIH0sXG4gICAgICAgIG1hbnVhbENodW5rczoge1xuICAgICAgICAgICd2ZW5kb3ItcmVhY3QnOiBbJ3JlYWN0JywgJ3JlYWN0LWRvbScsICdyZWFjdC1yb3V0ZXItZG9tJywgJ3JlYWN0LWhlbG1ldC1hc3luYyddLFxuICAgICAgICAgICd2ZW5kb3ItdWknOiBbJ2ZyYW1lci1tb3Rpb24nLCAnbHVjaWRlLXJlYWN0JywgJ3RhaWx3aW5kY3NzLWFuaW1hdGUnLCAnc29ubmVyJ10sXG4gICAgICAgICAgJ3ZlbmRvci11dGlscyc6IFsnZGF0ZS1mbnMnLCAnem9kJywgJ2Nsc3gnLCAndGFpbHdpbmQtbWVyZ2UnXSxcbiAgICAgICAgICAndmVuZG9yLXNlcnZpY2VzJzogWydAdGFuc3RhY2svcmVhY3QtcXVlcnknLCAnc29ja2V0LmlvLWNsaWVudCcsICdAcmVhY3Qtb2F1dGgvZ29vZ2xlJ11cbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cbiAgfVxufSkpOyJdLAogICJtYXBwaW5ncyI6ICI7QUFBMlcsU0FBUyxvQkFBb0I7QUFDeFksT0FBTyxXQUFXO0FBQ2xCLE9BQU8sVUFBVTtBQUZqQixJQUFNLG1DQUFtQztBQUt6QyxJQUFPLHNCQUFRLGFBQWEsQ0FBQyxFQUFFLEtBQUssT0FBTztBQUFBLEVBQ3pDLE1BQU07QUFBQTtBQUFBLEVBRU4sUUFBUTtBQUFBLElBQ04sTUFBTTtBQUFBLElBQ04sTUFBTTtBQUFBLElBQ04sT0FBTztBQUFBLE1BQ0wsWUFBWTtBQUFBLElBQ2Q7QUFBQSxJQUNBLEtBQUs7QUFBQSxNQUNILFNBQVM7QUFBQSxJQUNYO0FBQUEsSUFDQSxPQUFPO0FBQUE7QUFBQTtBQUFBLE1BR0wsUUFBUTtBQUFBLFFBQ04sUUFBUTtBQUFBLFFBQ1IsY0FBYztBQUFBLE1BQ2hCO0FBQUEsTUFDQSxnQkFBZ0I7QUFBQSxRQUNkLFFBQVE7QUFBQSxRQUNSLGNBQWM7QUFBQSxNQUNoQjtBQUFBLE1BQ0EsYUFBYTtBQUFBLFFBQ1gsUUFBUTtBQUFBLFFBQ1IsY0FBYztBQUFBLE1BQ2hCO0FBQUEsSUFDRjtBQUFBLEVBQ0Y7QUFBQSxFQUVBLFNBQVMsQ0FBQyxNQUFNLENBQUMsRUFBRSxPQUFPLE9BQU87QUFBQSxFQUVqQyxTQUFTO0FBQUEsSUFDUCxPQUFPO0FBQUEsTUFDTCxLQUFLLEtBQUssUUFBUSxrQ0FBVyxPQUFPO0FBQUEsSUFDdEM7QUFBQSxFQUNGO0FBQUEsRUFDQSxPQUFPO0FBQUEsSUFDTCxlQUFlO0FBQUEsTUFDYixRQUFRO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUEsUUFPTixnQkFBZ0I7QUFBQSxRQUNoQixnQkFBZ0IsQ0FBQyxjQUFjO0FBQzdCLGNBQUksVUFBVSxRQUFRLFVBQVUsS0FBSyxTQUFTLE1BQU0sR0FBRztBQUNyRCxtQkFBTztBQUFBLFVBQ1Q7QUFDQSxpQkFBTztBQUFBLFFBQ1Q7QUFBQSxRQUNBLGNBQWM7QUFBQSxVQUNaLGdCQUFnQixDQUFDLFNBQVMsYUFBYSxvQkFBb0Isb0JBQW9CO0FBQUEsVUFDL0UsYUFBYSxDQUFDLGlCQUFpQixnQkFBZ0IsdUJBQXVCLFFBQVE7QUFBQSxVQUM5RSxnQkFBZ0IsQ0FBQyxZQUFZLE9BQU8sUUFBUSxnQkFBZ0I7QUFBQSxVQUM1RCxtQkFBbUIsQ0FBQyx5QkFBeUIsb0JBQW9CLHFCQUFxQjtBQUFBLFFBQ3hGO0FBQUEsTUFDRjtBQUFBLElBQ0Y7QUFBQSxFQUNGO0FBQ0YsRUFBRTsiLAogICJuYW1lcyI6IFtdCn0K
