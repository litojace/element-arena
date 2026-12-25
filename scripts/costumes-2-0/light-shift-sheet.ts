// The lights that shift the most between their whole and their lean drawing
// (light-copies.ts writes the list), each on its part as a fight adds it, at
// its brightest, drawn at the size light-shift.ts compares and enlarged to four
// times the game's, on a dark and on a light court:
// whole | lean | where they differ, twenty times stronger.
//   npx tsx scripts/costumes-2-0/light-shift-sheet.ts <list.json> <out.png>
import { readFileSync } from "node:fs";
import type { CharacterId } from "@arena/shared";
import { rigAssets } from "../../apps/client/src/animation/assets";
import { POLISHED } from "../../apps/client/src/champion-redesign/plush";
import { useRedesign } from "../../apps/client/src/champion-redesign/registry";
import "../../apps/client/src/skins/tailored";
import { withPage } from "../champion-redesign/browser";
import { DRAWN, lightPairs, type Shift } from "./light-shift";

const [, , list, out] = process.argv;
if (!list || !out)
  throw new Error("light-shift-sheet: name the list and the picture to write");
const WORST = 10;
const ZOOM = 4;
const COURTS = { dark: "#23202e", light: "#c3d2e0" };
for (const id of Object.keys(POLISHED) as (keyof typeof POLISHED)[])
  useRedesign(id, POLISHED[id]!);

const shifts = JSON.parse(readFileSync(list, "utf8")) as (Shift & {
  skin: string;
  stage: number;
})[];
const worst = [...new Map(shifts.map((s) => [s.key, s])).values()].slice(
  0,
  WORST,
);
const rows = worst.map(({ key, skin, stage, most }) => {
  const id = skin.split("-")[0] as CharacterId,
    look = { skin, stage },
    pair = lightPairs(id, look).find((p) => p.key === key)!,
    part = rigAssets(id, look, ["down", "left", "right", "up"], true).find(
      (asset) => asset.key === key.split("~lume")[0],
    )!;
  const svg = (text: string) =>
    `data:image/svg+xml;base64,${Buffer.from(text).toString("base64")}`;
  const size = `width:${pair.width * ZOOM}px;height:${pair.height * ZOOM}px`;
  const cell = (light: string, court: string) =>
    `<div class="cell" style="${size};background:${court}"><img src="${part.url}" style="${size}"><img class="light" src="${svg(light)}" style="${size}"></div>`;
  // Each on black first: a see-through picture doesn't cancel itself out.
  const onBlack = (light: string, blend = "") =>
    `<div class="layer ${blend}"><img src="${svg(light)}" style="${size}"></div>`;
  const apart = `<div class="cell apart" style="${size}">${onBlack(pair.whole)}${onBlack(pair.lean, "less")}</div>`;
  return `<section><p>${key.replace("rig-", "")}: up to ${most.toFixed(0)} of 255</p>${Object.values(
    COURTS,
  )
    .map((court) => cell(pair.whole, court) + cell(pair.lean, court))
    .join("")}${apart}</section>`;
});

await withPage({ width: 1500, height: 900, scale: 1 }, async (page) => {
  await page.setContent(
    `<style>body{margin:8px;background:#f4eddc;font:15px sans-serif;display:grid;gap:10px;width:max-content}
section{display:flex;flex-wrap:wrap;gap:6px}p{flex-basis:100%;margin:0}
img{image-rendering:pixelated}.cell{position:relative;isolation:isolate}.cell img{position:absolute;inset:0}
.light{mix-blend-mode:plus-lighter}.apart{filter:brightness(20)}.layer{position:absolute;inset:0;background:#000;isolation:isolate}.less{mix-blend-mode:difference}</style>
<b>Whole | lean on a dark court, whole | lean on a light court, and the difference made 20 times stronger</b>${rows.join("")}`,
  );
  // The pixels that were compared: at another size a clip's edge rounds anew.
  await page.evaluate(
    async ([zoom, drawn]) => {
      for (const image of document.images) {
        await image.decode();
        const canvas = document.createElement("canvas");
        canvas.width = (image.width / zoom) * drawn;
        canvas.height = (image.height / zoom) * drawn;
        canvas
          .getContext("2d", { willReadFrequently: true })!
          .drawImage(image, 0, 0, canvas.width, canvas.height);
        image.src = canvas.toDataURL();
        await image.decode();
      }
    },
    [ZOOM, DRAWN] as const,
  );
  await page.screenshot({ path: out, fullPage: true });
});
