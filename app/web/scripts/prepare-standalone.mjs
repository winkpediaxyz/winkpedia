import { cpSync, existsSync, mkdirSync, rmSync } from "node:fs";
import { join } from "node:path";

const root = process.cwd();
const standalone = join(root, ".next", "standalone");
if (!existsSync(join(standalone, "server.js"))) {
  throw new Error("standalone server.js missing after next build");
}

rmSync(join(standalone, ".next", "static"), { recursive: true, force: true });
mkdirSync(join(standalone, ".next"), { recursive: true });
cpSync(join(root, ".next", "static"), join(standalone, ".next", "static"), { recursive: true });

if (existsSync(join(root, "public"))) {
  rmSync(join(standalone, "public"), { recursive: true, force: true });
  cpSync(join(root, "public"), join(standalone, "public"), { recursive: true });
}
