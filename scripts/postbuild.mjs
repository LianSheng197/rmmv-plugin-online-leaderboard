import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import {
  readLeaderboardHeader
} from "./leaderboard-plugin-meta.mjs";

const targets = [
  {
    id: "leaderboard",
    outputPath: resolve("dist/Leaderboard.js"),
    header: readLeaderboardHeader()
  }
];
const requestedTargets = new Set(process.argv.slice(2));
const selectedTargets = requestedTargets.size > 0
  ? targets.filter(({ id }) => requestedTargets.has(id))
  : targets;

selectedTargets.forEach(({ outputPath, header }) => {
  const output = readFileSync(outputPath, "utf8")
    .replace(/^\/\*:[\s\S]*?\*\/\s*/, "");

  writeFileSync(outputPath, `${header.trimEnd()}\n${output}`);
});
