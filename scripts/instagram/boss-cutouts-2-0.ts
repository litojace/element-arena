// The seven raid bosses in their 2.0 look, front-on at rest, cut out of the
// ground for the launch posts (instagram-clips/bosses/<id>.png).
//   VISUAL_PORT=4291 npx tsx scripts/instagram/boss-cutouts-2-0.ts
// Drawn by the game's own boss painters (scripts/boss-redesign/page/stand.ts)
// once on black and once on white; the two give each pixel's colour and
// alpha exactly (difference matting), shadow included.
import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { RAID_BOSS_ORDER } from "../../packages/shared/src/raid-roster";
import { bossForm } from "../boss-redesign/boss-form";
import { openBlank, withPage } from "../boss-redesign/browser";
import type { Stand } from "../boss-redesign/page/stand";

const OUT = "instagram-clips/bosses";
const ZOOM = 2;
const SPAN = 460;
const cell = SPAN * ZOOM;

async function shot(boss: string, background: string, file: string) {
  let png: Buffer | undefined;
  const stand: Stand = {
    cells: [{ ...bossForm(boss), turn: 0 }],
    columns: 1,
    width: cell,
    height: cell,
    zoom: ZOOM,
    floor: 0.66,
    background,
    look: "a",
  };
  await withPage({ width: cell, height: cell }, async (page) => {
    await openBlank(page);
    await page.evaluate(
      async ({ root, stand }) => {
        const { drawStand } = await import(
          `/@fs${root}/scripts/boss-redesign/page/stand.ts`
        );
        await drawStand(stand);
      },
      { root: process.cwd(), stand },
    );
    png = await page.screenshot();
  });
  writeFileSync(file, png!);
}

mkdirSync(`${OUT}/raw`, { recursive: true });
for (const id of RAID_BOSS_ORDER) {
  await shot(id, "#000000", `${OUT}/raw/${id}-black.png`);
  await shot(id, "#ffffff", `${OUT}/raw/${id}-white.png`);
  // Over black a pixel is a·c, over white a·c + (1 − a): the matte.
  execFileSync("python3", [
    "scripts/instagram/boss-matte.py",
    `${OUT}/raw/${id}-black.png`,
    `${OUT}/raw/${id}-white.png`,
    `${OUT}/${id}.png`,
    ...(id === "storm-twins" ? ["--close"] : []),
  ]);
  console.log(`${id}: ${OUT}/${id}.png`);
}
