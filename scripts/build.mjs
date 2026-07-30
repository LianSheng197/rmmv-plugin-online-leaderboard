import { existsSync, unlinkSync } from "node:fs";
import { resolve } from "node:path";
import { spawnSync } from "node:child_process";

const bin = (name) => resolve(
  "node_modules",
  ".bin",
  process.platform === "win32" ? `${name}.cmd` : name
);

const requestedTarget = process.argv[2] || "all";
const mode = process.argv[3] === "dev" ? "dev" : "production";
const availableTargets = [
  {
    id: "leaderboard",
    config: "vite.leaderboard.config.js",
    output: resolve("dist/Leaderboard.js"),
    temporary: resolve("dist/.Leaderboard.es5.js")
  }
];
const targets = requestedTarget === "all"
  ? availableTargets
  : availableTargets.filter(({ id }) => id === requestedTarget);

if (targets.length === 0) {
  throw new Error(
    `Unknown build target: ${requestedTarget}. ` +
    "Expected leaderboard or all."
  );
}

const steps = targets.flatMap(({ config, output, temporary }) => {
  const babelArgs = [
    output,
    "--out-file", temporary
  ];

  if (mode === "dev") {
    babelArgs.push("--source-maps", "inline");
  }

  const targetSteps = [
    [bin("vite"), ["build", "--mode", mode, "--config", config]],
    [bin("babel"), babelArgs]
  ];

  if (mode === "production") {
    targetSteps.push([bin("terser"), [
      temporary,
      "--compress",
      "--mangle",
      "--output", output
    ]]);
  } else {
    targetSteps.push([process.execPath, [
      "scripts/promote-dev-build.mjs",
      temporary,
      output
    ]]);
  }

  return targetSteps;
});

const targetIds = targets.map(({ id }) => id);
steps.push([
  process.execPath,
  ["scripts/postbuild.mjs", ...targetIds]
]);
steps.push([
  process.execPath,
  ["scripts/sync-game-plugin.mjs", ...targetIds]
]);

try {
  for (const [command, args] of steps) {
    const result = spawnSync(command, args, { stdio: "inherit" });
    if (result.error) throw result.error;
    if (result.status !== 0) process.exit(result.status ?? 1);
  }
} finally {
  targets.forEach(({ temporary }) => {
    if (existsSync(temporary)) {
      unlinkSync(temporary);
    }
  });
}
