// Fawnfare beside the champions, drawn at one scale by each one's own
// renderer: the newborn of each option next to Pangrove, Mossloth and
// Terradon (the Nature champions and the one who remembers it), so its
// size and its finish can be judged against theirs.
//
//   npx tsx scripts/story/fawnfare/lineup.ts <out.png> [view] [scale]
import { chromium } from "playwright";
import { creatureSvg } from "../../../apps/client/src/creature-design";
import { fawnSvg } from "./fawnfare";
import { OPTIONS, type OptionId } from "./options";
import type { Stage, View } from "./anatomy";

const [
  ,
  ,
  out = "lineup.png",
  view = "down",
  scaleArg = "2",
  stage = "newborn",
] = process.argv;
const S = Number(scaleArg);
const VB = "0 -12 200 202";
const cell = (svg: string, label: string) =>
  `<figure><div class="pic">${svg}</div><figcaption>${label}</figcaption></figure>`;
const champs = (["pangrove", "mossloth", "terradon"] as const).map((id) =>
  cell(creatureSvg(id, view as "down" | "left" | "up", undefined, VB), id),
);
const fawns = (Object.keys(OPTIONS) as OptionId[]).map((id) =>
  cell(
    fawnSvg(id, stage as Stage, view as View, { viewBox: VB }),
    `${OPTIONS[id].letter} · ${OPTIONS[id].name}`,
  ),
);
const browser = await chromium.launch({
  executablePath:
    process.env.PW_CHROMIUM ??
    "/opt/pw-browsers/chromium-1243/chrome-linux64/chrome",
});
// A short page, so the full-page shot is the content's height, not the window's.
const page = await browser.newPage({
  deviceScaleFactor: 1,
  viewport: { width: 800, height: 100 },
});
await page.setContent(`<!doctype html><style>
  body{margin:0;background:#c9d4df;font:13px sans-serif;display:flex;gap:4px;padding:6px;width:max-content}
  figure{margin:0}.pic svg{display:block;width:${200 * S}px;height:${202 * S}px}
  figcaption{text-align:center;padding:2px}
</style>${fawns.join("")}${champs.join("")}`);
await page.screenshot({ path: out, fullPage: true });
await browser.close();
