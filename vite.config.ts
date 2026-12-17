import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  // allow access through the cloudflared quick tunnel (*.trycloudflare.com)
  preview: { allowedHosts: [".trycloudflare.com"] },
});
