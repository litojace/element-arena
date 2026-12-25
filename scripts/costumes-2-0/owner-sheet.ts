// The sheet a pick is made from: each champion of the trial in today's
// costume, Direction A and Direction B, front, side and back at the skin's
// last stage, and under each the same costume in a real fight, cut 1:1 from a
// phone's screen (game/court.spec.ts makes those pictures first).
//   npx tsx scripts/costumes-2-0/owner-sheet.ts <out.png> <court pictures> [champion,...]
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { CHARACTERS, type CharacterId } from "@arena/shared";
import { POLISHED } from "../../apps/client/src/champion-redesign/plush/index";
import { previewTailored } from "../../apps/client/src/skins/tailored/preview";
import "../../apps/client/src/skins/tailored/index";
import { picture, saveSheet } from "../champion-redesign/sheet";
import { TRIAL } from "./looks";

const [, , out, court, asked = TRIAL.join(",")] = process.argv;
const LAST_STAGE = 3;
const VERSIONS = [
  { file: "today", label: "Today", direction: "untailored" },
  { file: "a", label: "A", direction: "a" },
  { file: "b", label: "B", direction: "b" },
] as const;
type Version = (typeof VERSIONS)[number];
/** A view's width on the sheet, and the art it shows. */
const VIEW_WIDTH = 300,
  VIEW_BOX = "-14 -24 228 214";
/** Where the three stand on the pale court's picture (pixels). */
const MIDDLE: Partial<Record<CharacterId, number>> = {
  voltkit: 952,
  tidefin: 1058,
  glacelle: 1166,
};
const CUT = { y: 322, width: 104, height: 118 };
const FIGHT_VIEWS = ["front", "side", "back"];

const views = (id: CharacterId, { direction }: Version) => {
  const skin = `${id}-hon-viet`;
  previewTailored(skin, direction);
  const drawn = (["down", "left", "up"] as const).map(
    (dir) =>
      `<figure style="width:${VIEW_WIDTH}px">${picture(id, POLISHED[id]!, {
        dir,
        look: { skin, stage: LAST_STAGE },
        viewBox: VIEW_BOX,
      })}</figure>`,
  );
  previewTailored(skin, null);
  return drawn.join("");
};
const fights = (id: CharacterId, { file }: Version) =>
  FIGHT_VIEWS.map((view) => {
    const shot = join(court, `frostbite-lake-${file}-high-${view}.png`);
    if (!existsSync(shot))
      throw new Error(`owner-sheet.ts: no court picture ${shot}`);
    const middle = MIDDLE[id];
    if (middle === undefined)
      throw new Error(`owner-sheet.ts: ${id} is not on the court pictures`);
    const x = middle - CUT.width / 2;
    return `<i style="width:${CUT.width}px;height:${CUT.height}px;background:url(data:image/png;base64,${readFileSync(shot, "base64")}) -${x}px -${CUT.y}px"></i>`;
  }).join("");

const block = (id: CharacterId, version: Version) =>
  `<section><h2>${CHARACTERS[id].name}: ${version.label}</h2><div class="row">${views(id, version)}</div><p>In a fight, at phone size</p><div class="fight">${fights(id, version)}</div></section>`;
void saveSheet(
  out,
  asked
    .split(",")
    .map(
      (id) =>
        `<div class="champion">${VERSIONS.map((version) => block(id as CharacterId, version)).join("")}</div>`,
    )
    .join(""),
  "main{padding:14px}h2{margin:4px 0}.champion{display:flex;gap:26px;margin-bottom:22px}.row,.fight{display:flex;gap:6px}.fight{justify-content:center}.fight i{display:block}section p{margin:8px 0 4px;text-align:center}",
);
