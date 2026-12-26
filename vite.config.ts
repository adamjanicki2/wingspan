import react from "@vitejs/plugin-react";
import path from "path";
import { defineConfig } from "vite";
import eslint from "vite-plugin-eslint";

export default defineConfig(({ command }) => ({
  plugins: [
    react(),
    command === "serve" &&
      eslint({ lintOnStart: true, include: ["src/**/*.{ts,tsx}"] }),
  ],
  base: "/wingspan/",
  resolve: {
    alias: {
      src: path.resolve(__dirname, "src"),
    },
  },
  build: {
    outDir: "build",
  },
  server: {
    port: 3000,
  },
}));
