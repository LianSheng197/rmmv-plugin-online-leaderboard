import { defineConfig } from "vite";
import {
  leaderboardVersion,
  readLeaderboardHeader
} from "./scripts/leaderboard-plugin-meta.mjs";

const pluginHeader = readLeaderboardHeader();

export default defineConfig(({ mode }) => ({
  define: {
    __LEADERBOARD_DEV__: JSON.stringify(mode === "dev"),
    __LEADERBOARD_VERSION__: JSON.stringify(leaderboardVersion)
  },
  build: {
    outDir: "dist",
    emptyOutDir: true,
    minify: false,
    sourcemap: mode === "dev" ? "inline" : false,
    reportCompressedSize: false,
    rollupOptions: {
      input: "src/index.ts",
      output: {
        entryFileNames: "Leaderboard.js",
        format: "iife",
        name: "LeaderboardPlugin",
        banner: pluginHeader,
        inlineDynamicImports: true
      }
    }
  }
}));
