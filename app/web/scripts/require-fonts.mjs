import { existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const fonts = join(dirname(fileURLToPath(import.meta.url)), "..", "src", "fonts");
const needed = ["Satoshi-Regular.woff2", "Satoshi-Medium.woff2", "Satoshi-Bold.woff2"];
const missing = needed.filter((name) => !existsSync(join(fonts, name)));

if (missing.length) {
  console.error("Satoshi files are missing from app/web/src/fonts/:");
  for (const name of missing) console.error(`- ${name}`);
  console.error("Download Satoshi from https://www.fontshare.com/fonts/satoshi and place those files there.");
  process.exit(1);
}
