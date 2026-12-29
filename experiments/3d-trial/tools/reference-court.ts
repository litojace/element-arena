// The game's own courts, painted by the game's code, as the reference for the
// 3D corner. Writes <outDir>/court-<id>.png.
//   npx tsx experiments/3d-trial/tools/reference-court.ts <outDir> [ids]
import { writeFileSync } from "node:fs";
import { build } from "esbuild";
import { chromium } from "playwright";

const [, , outDir = "experiments/3d-trial/reference", only = ""] = process.argv;
const root = new URL("../../../", import.meta.url).pathname;
const entry = `
import { ARENAS } from "@arena/shared";
import * as A from "./apps/client/src/arena-courts";
const R = A.SURROUND_RECT;
globalThis.ids = Object.keys(ARENAS);
globalThis.paint = (id, k) => {
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(R.w * k); canvas.height = Math.round(R.h * k);
  const c = canvas.getContext("2d"); c.scale(k, k);
  const at = (x, y, f) => { c.save(); c.translate(x - R.x, y - R.y); f(); c.restore(); };
  at(R.x, R.y, () => A.paintCourtSurround(c, id));
  at(0, -(A.STANDS + A.COURT_BEYOND), () => A.paintCourtBeyond(c, id));
  at(0, -A.STANDS, () => A.paintCourtStands(c, id));
  at(0, 900, () => A.paintCourtApron(c, id));
  const layout = ARENAS[id];
  at(0, 0, () => {
    A.paintCourtFloor(c, id, layout);
    A.courtBlocks(layout).map((p, i) => ({ ...p, i }))
      .sort((a, b) => a.o.y + a.o.h - (b.o.y + b.o.h))
      .forEach((p) => { const f = A.courtBlockFrame(p.o); c.save(); c.translate(f.x, f.y);
        A.paintCourtBlock(c, p.o, p.i, id, p.shifting); c.restore(); });
  });
  return canvas.toDataURL("image/png");
};`;
const js = await build({
  stdin: { contents: entry, resolveDir: root, loader: "ts" },
  bundle: true,
  write: false,
  format: "iife",
  loader: { ".webp": "dataurl", ".css": "empty", ".png": "dataurl", ".svg": "dataurl" },
  define: { "import.meta.env": "{}", "import.meta.glob": "globalThis.noGlob" },
  banner: { js: "globalThis.noGlob = () => ({});" },
});
const browser = await chromium.launch({
  executablePath: process.env.PW_CHROMIUM ?? "/opt/pw-browsers/chromium",
});
const page = await browser.newPage();
await page.goto("about:blank");
await page.addScriptTag({ content: js.outputFiles[0]!.text });
const ids = (await page.evaluate("globalThis.ids")) as string[];
for (const id of ids.filter((i) => !only || only.split(",").includes(i))) {
  const url = (await page.evaluate(`globalThis.paint(${JSON.stringify(id)}, 1)`)) as string;
  writeFileSync(`${outDir}/court-${id}.png`, Buffer.from(url.split(",")[1]!, "base64"));
  console.log(id);
}
await browser.close();
