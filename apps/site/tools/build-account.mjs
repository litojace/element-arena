// Bundles the account area's script (src/account.ts with supabase-js and the
// shared session cookie) to account/account.js, and the stats page's
// (src/stats.ts) to stats/stats.js. Run after changing any of them, or after
// a supabase-js update, and commit the output:
//
//   node apps/site/tools/build-account.mjs
//
// tests/unit/site.test.ts rebuilds them in memory and fails if a committed
// file is stale. The live site has no build step beyond tools/write-config.mjs.
import { build } from "esbuild";
import { writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const site = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

async function bundle(entry) {
  const out = await build({
    entryPoints: [path.join(site, entry)],
    bundle: true,
    format: "iife",
    target: "es2020",
    minify: true,
    legalComments: "none",
    write: false,
    logLevel: "silent",
  });
  return out.outputFiles[0].text;
}
export const bundleAccount = () => bundle("src/account.ts");
export const bundleStats = () => bundle("src/stats.ts");

if (import.meta.url === `file://${process.argv[1]}`) {
  for (const [file, make] of [
    ["account/account.js", bundleAccount],
    ["stats/stats.js", bundleStats],
  ]) {
    const code = await make();
    writeFileSync(path.join(site, file), code);
    console.log(`${file}: ${(code.length / 1024).toFixed(0)} KB`);
  }
}
