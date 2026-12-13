// The Cat Is Innocent — one funny picture, written to the output directory.
// The artwork ships in this repository as entry.png (1024x1024 PNG);
// this entrypoint copies it to $MAKEFUN_OUTPUT_DIR/entry.png, or
// /output/entry.png when that variable is not set.
import { copyFileSync, existsSync, mkdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const candidates = [join(here, "entry.png"), join(process.cwd(), "entry.png")];
const source = candidates.find((p) => existsSync(p));
if (!source) {
  throw new Error("entry.png not found beside main.ts or in the working directory");
}

// Gate self-check: a whole PNG, at most 1 MiB (the picture is 1024x1024).
const bytes = statSync(source).size;
const magic = readFileSync(source).subarray(0, 8);
const pngMagic = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
if (!magic.equals(pngMagic)) {
  throw new Error("entry.png does not start with the PNG signature");
}
if (bytes > 1024 * 1024) {
  throw new Error(`entry.png is ${bytes} bytes, over the 1 MiB gate`);
}

const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
mkdirSync(outDir, { recursive: true });
const dest = join(outDir, "entry.png");
copyFileSync(source, dest);
console.log(`wrote ${dest} (${bytes} bytes)`);
