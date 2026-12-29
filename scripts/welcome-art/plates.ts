/**
 * Draws every plate of a picture alone, on nothing, at twice its size, for
 * paint.py to light and lay together:
 *
 *     npx tsx scripts/welcome-art/plates.ts <title|voltkit|terradon|friends> <work folder>
 */
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { chromium } from "playwright";
import type { Scene } from "./plate";
import { friends } from "./scenes/friends";
import { terradon } from "./scenes/terradon";
import { title } from "./scenes/title";
import { voltkit } from "./scenes/voltkit";

const SCENES: Record<string, () => Scene> = {
  title,
  voltkit,
  terradon,
  friends,
};
const SCALE = 2;

const [, , name = "", work] = process.argv;
if (!SCENES[name] || !work)
  throw new Error(
    `Usage: plates.ts <${Object.keys(SCENES).join("|")}> <work folder>; got "${name}" "${work ?? ""}"`,
  );
const scene = SCENES[name]();
const folder = join(work, name);
rmSync(folder, { recursive: true, force: true });
mkdirSync(folder, { recursive: true });

const browser = await chromium.launch({
  executablePath: process.env.PW_CHROMIUM ?? "/opt/pw-browsers/chromium",
});
const page = await browser.newPage({
  viewport: { width: scene.width, height: scene.height },
  deviceScaleFactor: SCALE,
});
for (const plate of scene.plates.filter(({ art }) => art)) {
  await page.setContent(
    `<body style="margin:0"><svg xmlns="http://www.w3.org/2000/svg" width="${scene.width}" height="${scene.height}" viewBox="0 0 ${scene.width} ${scene.height}">${plate.art}</svg>`,
  );
  await page.screenshot({
    path: join(folder, `${plate.name}.png`),
    omitBackground: true,
  });
}
await browser.close();
writeFileSync(
  join(folder, "scene.json"),
  JSON.stringify({
    ...scene,
    scale: SCALE,
    plates: scene.plates.map(({ art: _art, ...plate }) => plate),
  }),
);
console.log(`${scene.plates.length} plates in ${folder}`);
