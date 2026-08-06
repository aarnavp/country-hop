import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import path from "node:path";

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

process.exit(result.status ?? 1);
