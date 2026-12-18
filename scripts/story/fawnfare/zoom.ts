// Big renders for checking every view up close (CLAUDE.md: "Zoom in on
// every view while you design"; rule 11): each option, each stage, each view
// at `SCALE` pixels per art unit (default 4), one picture per view.
//
//   npx tsx scripts/story/fawnfare/zoom.ts <outDir> [options] [stages]
import { mkdirSync } from "node:fs";
import { chromium } from "playwright";
import { fawnSvg } from "./fawnfare";
import { OPTIONS, type OptionId } from "./options";
import type { Stage, View } from "./anatomy";
import type { Expression } from "./face";

const [, , outDir = "out", only = "", stagesArg = "newborn"] = process.argv;
mkdirSync(outDir, { recursive: true });
const SCALE = Number(process.env.SCALE ?? 4);
const EXPRESSION = (process.env.EXPRESSION ?? "calm") as Expression;
const ids = (Object.keys(OPTIONS) as OptionId[]).filter(
  (id) => !only || only.split(",").includes(id),
);
const browser = await chromium.launch({
  executablePath:
    process.env.PW_CHROMIUM ??
    "/opt/pw-browsers/chromium-1243/chrome-linux64/chrome",
});
const page = await browser.newPage({ deviceScaleFactor: 1 });
for (const id of ids)
  for (const stage of stagesArg.split(",") as Stage[])
    for (const view of ["down", "left", "up"] as View[]) {
      const vb = (stage === "grown" ? "-20 -80 240 272" : "0 -12 200 202")
        .split(" ")
        .map(Number);
      await page.setViewportSize({
        width: vb[2] * SCALE,
        height: vb[3] * SCALE,
      });
      await page.setContent(
        `<!doctype html><style>body{margin:0;background:#c9d4df}svg{display:block;width:${vb[2] * SCALE}px;height:${vb[3] * SCALE}px}</style>${fawnSvg(id, stage, view, { expression: EXPRESSION })}`,
      );
      await page.screenshot({ path: `${outDir}/${id}-${stage}-${view}.png` });
    }
await browser.close();
