// Bundles the page into dist/: node build.mjs
import { cpSync, existsSync, mkdirSync } from "node:fs";
import { build } from "esbuild";

const at = (p) => new URL(p, import.meta.url).pathname;
mkdirSync(at("dist"), { recursive: true });
const entries = ["studio", "main"].filter((e) => existsSync(at(`page/src/${e}.ts`)));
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
for (const f of ["voltkit.glb", "voltkit.webp", "marsh.glb", "marsh.webp", "ground.webp", "land.bin"]) if (existsSync(at(`out/${f}`))) cpSync(at(`out/${f}`), at(`dist/${f}`));
cpSync(at("page/src/hud/hud.css"), at("dist/hud.css"));
for (const f of ["studio.html", "index.html"]) if (existsSync(at(`page/${f}`))) cpSync(at(`page/${f}`), at(`dist/${f}`));
