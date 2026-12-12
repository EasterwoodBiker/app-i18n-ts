// Build into a temp dir and compare with dist/: fails when dist/ is stale.
import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const tmp = mkdtempSync(join(tmpdir(), "i18n-dist-"));
try {
  execFileSync("npx", ["tsc", "-p", "tsconfig.build.json", "--outDir", tmp], { stdio: "inherit" });
  try {
    execFileSync("diff", ["-r", tmp, "dist"], { stdio: "inherit" });
  } catch {
    console.error("dist/ is out of date: run `npm run build` and commit the result.");
    process.exit(1);
  }
  console.log("dist/ matches src/");
} finally {
  rmSync(tmp, { recursive: true, force: true });
}
