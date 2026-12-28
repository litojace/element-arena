// Two champions of near colors told apart: front, side and back, in color
// and in gray, at battle size (doubled, as a phone's screen draws it) and
// enlarged; today's drawings above the new ones.
//   npx tsx scripts/champion-redesign/pair-gray.ts <out.png> <champion> <champion> [skin]
import type { CharacterId } from "@arena/shared";
import { designInUse } from "../../apps/client/src/champion-redesign/in-use";
import type { Redesign } from "../../apps/client/src/champion-redesign/registry";
import { picture, saveSheet } from "./sheet";

const [, , out, first, second, skin] = process.argv;
const IDS = [first, second] as CharacterId[],
  DIRS = ["down", "left", "up"] as const;
/** The canvas is 200 units wide, a battle draws a unit at 0.343 px. */
const VIEW = "0 -20 200 212",
  BATTLE = Math.round(200 * 0.343 * 2),
  LARGE = 230;

const row = (design: (id: CharacterId) => Redesign | null, wide: number) =>
  `<div class="row">${DIRS.flatMap((dir) =>
    IDS.map(
      (id) =>
        `<figure style="width:${wide}px">${picture(id, design(id), {
          dir,
          viewBox: VIEW,
          ...(skin && { look: { skin: `${id}-${skin}`, stage: 3 } }),
        })}</figure>`,
    ),
  ).join("")}</div>`;
const newest = (id: CharacterId) => designInUse(id) ?? null;
const block = (label: string, design: (id: CharacterId) => Redesign | null) =>
  `<section><h2>${label}</h2>${[LARGE, BATTLE]
    .map(
      (wide) =>
        `${row(design, wide)}<div class="gray">${row(design, wide)}</div>`,
    )
    .join("")}</section>`;

await saveSheet(
  out,
  block("Today", () => null) + block("New", newest),
  ".row{gap:4px;margin:0 0 4px}.gray{filter:grayscale(1)}h2{margin:8px 0}",
);
