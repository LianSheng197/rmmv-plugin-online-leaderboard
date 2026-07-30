import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const VERSION_TOKEN = "__LEADERBOARD_VERSION__";
const packageJson = JSON.parse(readFileSync(resolve("package.json"), "utf8"));

export const leaderboardVersion = String(
  packageJson.version || ""
).trim();

if (!leaderboardVersion) {
  throw new Error("package.json must define a non-empty version");
}

export const readLeaderboardHeader = () => {
  const headerPath = resolve("src/plugin-header.txt");
  const template = readFileSync(headerPath, "utf8");

  if (!template.includes(VERSION_TOKEN)) {
    throw new Error(
      `src/plugin-header.txt must contain ${VERSION_TOKEN}`
    );
  }

  return template.replaceAll(VERSION_TOKEN, leaderboardVersion);
};
