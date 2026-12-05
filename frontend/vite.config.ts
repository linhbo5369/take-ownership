import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// The API backend the dev proxy points at. Overridable so the e2e test
// can proxy to its own isolated backend instead of the developer's one.
const apiTarget = process.env.API_TARGET ?? "http://localhost:8000";

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      "/api": apiTarget,
      "/images": apiTarget,
    },
  },
});
