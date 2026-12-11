import { spawnSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const isWindows = process.platform === "win32";
const result = spawnSync(
  isWindows ? "npx.cmd" : "npx",
  ["supabase", "gen", "types", "typescript"],
  { encoding: "utf8", shell: isWindows },
);

if (result.error) {
  console.error(result.error.message);
  process.exit(1);
}

if (result.status !== 0) {
  if (result.stdout) process.stdout.write(result.stdout);
  if (result.stderr) process.stderr.write(result.stderr);
  process.exit(result.status ?? 1);
}

const outputPath = fileURLToPath(new URL("../src/database.types.ts", import.meta.url));
writeFileSync(outputPath, result.stdout, "utf8");
console.log(`Generated ${outputPath}`);
