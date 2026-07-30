import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig(({ mode }) => ({
  base: mode === "production" ? "/team-formation/" : "/",
  plugins: [react()],
  server: {
    host: true,
    port: 5174,
    strictPort: true,
    proxy: {
      "/team-formation-api": {
        target: "http://127.0.0.1:3002",
        changeOrigin: true,
        rewrite: (p) => p.replace(/^\/team-formation-api/, ""),
      },
    },
  },
}));
