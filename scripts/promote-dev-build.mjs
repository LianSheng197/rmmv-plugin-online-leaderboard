import { copyFileSync } from "node:fs";

const [, , sourcePath, targetPath] = process.argv;

if (!sourcePath || !targetPath) {
  throw new Error("Expected source and target paths");
}

copyFileSync(sourcePath, targetPath);
