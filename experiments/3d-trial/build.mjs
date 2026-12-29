// Bundles the page into dist/: node build.mjs
import { cpSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { gzipSync } from "node:zlib";
import { build } from "esbuild";

const at = (p) => new URL(p, import.meta.url).pathname;
mkdirSync(at("dist"), { recursive: true });
const entries = ["studio", "main", "lineup"].filter((e) => existsSync(at(`page/src/${e}.ts`)));
await build({
  entryPoints: entries.map((e) => at(`page/src/${e}.ts`)),
  outdir: at("dist"),
  bundle: true,
  minify: process.argv.includes("--minify"),
  format: "esm",
  target: "es2022",
  logLevel: "warning",
});
cpSync(at("page/assets"), at("dist"), { recursive: true });
// The Voltkits to choose from are only for stills (studio, lineup): the trial itself asks for none of them.
const designs = ["mochi", "anime", "plush", "pilot"].map((n) => `design_${n}`).filter((n) => existsSync(at(`out/${n}.glb`)));
for (const f of [...designs.map((n) => `${n}.webp`), "voltkit.webp", "voltkit_b.webp", "marsh.webp", "ground.webp"]) cpSync(at(`out/${f}`), at(`dist/${f}`));
// Models and land travel as JSON: some hosts serve no .glb or .bin (page/src/assets.ts unpacks them).
for (const f of [...designs.map((n) => `${n}.glb`), "voltkit.glb", "voltkit_b.glb", "marsh.glb", "land.bin"])
  writeFileSync(at(`dist/${f}.json`), JSON.stringify({ gzip: gzipSync(readFileSync(at(`out/${f}`)), { level: 9 }).toString("base64") }));
cpSync(at("page/src/hud/hud.css"), at("dist/hud.css"));
for (const f of ["studio.html", "index.html", "lineup.html"]) if (existsSync(at(`page/${f}`))) cpSync(at(`page/${f}`), at(`dist/${f}`));
