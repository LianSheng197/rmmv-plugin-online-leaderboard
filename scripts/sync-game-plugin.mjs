import { copyFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";

const gamePluginDir = process.env.LEADERBOARD_GAME_PLUGIN_DIR;
const plugins = [
  { id: "leaderboard", filename: "Leaderboard.js" }
];
const requestedTargets = new Set(process.argv.slice(2));
const selectedPlugins = requestedTargets.size > 0
  ? plugins.filter(({ id }) => requestedTargets.has(id))
  : plugins;

if (!gamePluginDir) {
  console.log(
    "LEADERBOARD_GAME_PLUGIN_DIR is not set; skip game plugin sync."
  );
  process.exit(0);
}

if (!existsSync(gamePluginDir)) {
  console.warn(
    `Game plugin directory not found, skip sync: ${gamePluginDir}`
  );
  process.exit(0);
}

selectedPlugins.forEach(({ filename }) => {
  const sourcePath = resolve("dist", filename);
  const targetPath = resolve(gamePluginDir, filename);

  if (!existsSync(sourcePath)) {
    throw new Error(`Build output not found: ${sourcePath}`);
  }

  copyFileSync(sourcePath, targetPath);
  console.log(`Synced game plugin: ${targetPath}`);
});
