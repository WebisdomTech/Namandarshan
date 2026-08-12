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
      "/api": {
        // live
        // target: "http://52.66.103.126:5001",
        // local
        target: "http://127.0.0.1:5001",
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
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsidml0ZS5jb25maWcudHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbImNvbnN0IF9fdml0ZV9pbmplY3RlZF9vcmlnaW5hbF9kaXJuYW1lID0gXCJDOlxcXFxVc2Vyc1xcXFxyb3lhNlxcXFxPbmVEcml2ZVxcXFxEZXNrdG9wXFxcXE5hbWFuZGFyc2hhblxcXFxuYW1hbmRhcnNoYW5cIjtjb25zdCBfX3ZpdGVfaW5qZWN0ZWRfb3JpZ2luYWxfZmlsZW5hbWUgPSBcIkM6XFxcXFVzZXJzXFxcXHJveWE2XFxcXE9uZURyaXZlXFxcXERlc2t0b3BcXFxcTmFtYW5kYXJzaGFuXFxcXG5hbWFuZGFyc2hhblxcXFx2aXRlLmNvbmZpZy50c1wiO2NvbnN0IF9fdml0ZV9pbmplY3RlZF9vcmlnaW5hbF9pbXBvcnRfbWV0YV91cmwgPSBcImZpbGU6Ly8vQzovVXNlcnMvcm95YTYvT25lRHJpdmUvRGVza3RvcC9OYW1hbmRhcnNoYW4vbmFtYW5kYXJzaGFuL3ZpdGUuY29uZmlnLnRzXCI7aW1wb3J0IHsgZGVmaW5lQ29uZmlnIH0gZnJvbSBcInZpdGVcIjtcbmltcG9ydCByZWFjdCBmcm9tIFwiQHZpdGVqcy9wbHVnaW4tcmVhY3Qtc3djXCI7XG5pbXBvcnQgcGF0aCBmcm9tIFwicGF0aFwiO1xuXG4vLyBodHRwczovL3ZpdGVqcy5kZXYvY29uZmlnL1xuZXhwb3J0IGRlZmF1bHQgZGVmaW5lQ29uZmlnKCh7IG1vZGUgfSkgPT4gKHtcbiAgYmFzZTogXCIvXCIsIC8vIFx1MjcwNSBJTVBPUlRBTlQgRk9SIFZFUkNFTCBTUEFcblxuICBzZXJ2ZXI6IHtcbiAgICBob3N0OiBcIjo6XCIsXG4gICAgcG9ydDogODA4MCxcbiAgICB3YXRjaDoge1xuICAgICAgdXNlUG9sbGluZzogdHJ1ZSxcbiAgICB9LFxuICAgIGhtcjoge1xuICAgICAgb3ZlcmxheTogZmFsc2UsXG4gICAgfSxcbiAgICBwcm94eToge1xuICAgICAgXCIvYXBpXCI6IHtcbiAgICAgICAgLy8gbGl2ZVxuICAgICAgICAvLyB0YXJnZXQ6IFwiaHR0cDovLzUyLjY2LjEwMy4xMjY6NTAwMVwiLFxuICAgICAgICAvLyBsb2NhbFxuICAgICAgICB0YXJnZXQ6IFwiaHR0cDovLzEyNy4wLjAuMTo1MDAxXCIsXG4gICAgICAgIGNoYW5nZU9yaWdpbjogdHJ1ZSxcbiAgICAgIH0sXG4gICAgICBcIi9zaXRlbWFwLnhtbFwiOiB7XG4gICAgICAgIHRhcmdldDogXCJodHRwczovL2FwaS5uYW1hbmRhcnNoYW4uY29tXCIsXG4gICAgICAgIGNoYW5nZU9yaWdpbjogdHJ1ZSxcbiAgICAgIH0sXG4gICAgICBcIi9zaXRlbWFwLVwiOiB7XG4gICAgICAgIHRhcmdldDogXCJodHRwczovL2FwaS5uYW1hbmRhcnNoYW4uY29tXCIsXG4gICAgICAgIGNoYW5nZU9yaWdpbjogdHJ1ZSxcbiAgICAgIH0sXG4gICAgfSxcbiAgfSxcblxuICBwbHVnaW5zOiBbcmVhY3QoKV0uZmlsdGVyKEJvb2xlYW4pLFxuXG4gIHJlc29sdmU6IHtcbiAgICBhbGlhczoge1xuICAgICAgXCJAXCI6IHBhdGgucmVzb2x2ZShfX2Rpcm5hbWUsIFwiLi9zcmNcIiksXG4gICAgfSxcbiAgfSxcbiAgYnVpbGQ6IHtcbiAgICByb2xsdXBPcHRpb25zOiB7XG4gICAgICBvdXRwdXQ6IHtcbiAgICAgICAgbWFudWFsQ2h1bmtzOiB7XG4gICAgICAgICAgJ3ZlbmRvci1yZWFjdCc6IFsncmVhY3QnLCAncmVhY3QtZG9tJywgJ3JlYWN0LXJvdXRlci1kb20nLCAncmVhY3QtaGVsbWV0LWFzeW5jJ10sXG4gICAgICAgICAgJ3ZlbmRvci11aSc6IFsnZnJhbWVyLW1vdGlvbicsICdsdWNpZGUtcmVhY3QnLCAndGFpbHdpbmRjc3MtYW5pbWF0ZScsICdzb25uZXInXSxcbiAgICAgICAgICAndmVuZG9yLXV0aWxzJzogWydkYXRlLWZucycsICd6b2QnLCAnY2xzeCcsICd0YWlsd2luZC1tZXJnZSddLFxuICAgICAgICAgICd2ZW5kb3Itc2VydmljZXMnOiBbJ0B0YW5zdGFjay9yZWFjdC1xdWVyeScsICdzb2NrZXQuaW8tY2xpZW50JywgJ0ByZWFjdC1vYXV0aC9nb29nbGUnXVxuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuICB9XG59KSk7Il0sCiAgIm1hcHBpbmdzIjogIjtBQUEyVyxTQUFTLG9CQUFvQjtBQUN4WSxPQUFPLFdBQVc7QUFDbEIsT0FBTyxVQUFVO0FBRmpCLElBQU0sbUNBQW1DO0FBS3pDLElBQU8sc0JBQVEsYUFBYSxDQUFDLEVBQUUsS0FBSyxPQUFPO0FBQUEsRUFDekMsTUFBTTtBQUFBO0FBQUEsRUFFTixRQUFRO0FBQUEsSUFDTixNQUFNO0FBQUEsSUFDTixNQUFNO0FBQUEsSUFDTixPQUFPO0FBQUEsTUFDTCxZQUFZO0FBQUEsSUFDZDtBQUFBLElBQ0EsS0FBSztBQUFBLE1BQ0gsU0FBUztBQUFBLElBQ1g7QUFBQSxJQUNBLE9BQU87QUFBQSxNQUNMLFFBQVE7QUFBQTtBQUFBO0FBQUE7QUFBQSxRQUlOLFFBQVE7QUFBQSxRQUNSLGNBQWM7QUFBQSxNQUNoQjtBQUFBLE1BQ0EsZ0JBQWdCO0FBQUEsUUFDZCxRQUFRO0FBQUEsUUFDUixjQUFjO0FBQUEsTUFDaEI7QUFBQSxNQUNBLGFBQWE7QUFBQSxRQUNYLFFBQVE7QUFBQSxRQUNSLGNBQWM7QUFBQSxNQUNoQjtBQUFBLElBQ0Y7QUFBQSxFQUNGO0FBQUEsRUFFQSxTQUFTLENBQUMsTUFBTSxDQUFDLEVBQUUsT0FBTyxPQUFPO0FBQUEsRUFFakMsU0FBUztBQUFBLElBQ1AsT0FBTztBQUFBLE1BQ0wsS0FBSyxLQUFLLFFBQVEsa0NBQVcsT0FBTztBQUFBLElBQ3RDO0FBQUEsRUFDRjtBQUFBLEVBQ0EsT0FBTztBQUFBLElBQ0wsZUFBZTtBQUFBLE1BQ2IsUUFBUTtBQUFBLFFBQ04sY0FBYztBQUFBLFVBQ1osZ0JBQWdCLENBQUMsU0FBUyxhQUFhLG9CQUFvQixvQkFBb0I7QUFBQSxVQUMvRSxhQUFhLENBQUMsaUJBQWlCLGdCQUFnQix1QkFBdUIsUUFBUTtBQUFBLFVBQzlFLGdCQUFnQixDQUFDLFlBQVksT0FBTyxRQUFRLGdCQUFnQjtBQUFBLFVBQzVELG1CQUFtQixDQUFDLHlCQUF5QixvQkFBb0IscUJBQXFCO0FBQUEsUUFDeEY7QUFBQSxNQUNGO0FBQUEsSUFDRjtBQUFBLEVBQ0Y7QUFDRixFQUFFOyIsCiAgIm5hbWVzIjogW10KfQo=
