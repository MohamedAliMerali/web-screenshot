import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  optimizeDeps: {
    exclude: ["lucide-react"],
  },
  server: {
    proxy: {
      "/v1": {
        target: "http://192.168.30.135:9000",
        changeOrigin: true,
        secure: false,
      },
    },
  },
});
