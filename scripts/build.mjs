import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import path from "node:path";
import fs from "node:fs";

const projectRoot = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const nextBin = path.join(projectRoot, "node_modules", ".bin", "next");

const baseArg = process.argv.find((arg) => arg.startsWith("--base="));
const basePath = baseArg
  ? baseArg.slice("--base=".length).replace(/\/+$/, "")
  : "";

const result = spawnSync(nextBin, ["build"], {
  stdio: "inherit",
  cwd: projectRoot,
  env: { ...process.env, NEXT_BASE_PATH: basePath },
});

if (result.status === 0) {
  // Next's static export writes to out/, but the host only looks for
  // dist/client, dist, build, or .output/public — mirror into build/.
  const exportDir = path.join(projectRoot, "out");
  const buildDir = path.join(projectRoot, "build");
  fs.rmSync(buildDir, { recursive: true, force: true });
  fs.cpSync(exportDir, buildDir, { recursive: true });
}

process.exit(result.status ?? 1);
