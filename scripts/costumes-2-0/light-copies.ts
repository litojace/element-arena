// Whether every light layer paints the same with only what it needs of its
// part's drawing (apps/client/src/animation/light-copies.ts) as with all of
// it: each skin's lights, at every stage and as a fight wears them, both ways,
// pixel by pixel. Names the ones that differ, by how much and over how many
// pixels, and writes them down.
//   [STAGES=3] npx tsx scripts/costumes-2-0/light-copies.ts <list.json> [part of a skin's id]
import { writeFileSync } from "node:fs";
import { CHAMPION_SKINS } from "../../packages/shared/src/shop";
import { POLISHED } from "../../apps/client/src/champion-redesign/plush";
import { useRedesign } from "../../apps/client/src/champion-redesign/registry";
import "../../apps/client/src/skins/tailored";
import { withPage } from "../champion-redesign/browser";
import { DRAWN, lightPairs, SEEN, shiftsIn, type Shift } from "./light-shift";

const [, , list, wanted = ""] = process.argv;
if (!list) throw new Error("light-copies: name the file for the list");
const STAGES = (process.env.STAGES ?? "1,2,3").split(",").map(Number);
for (const id of Object.keys(POLISHED) as (keyof typeof POLISHED)[])
  useRedesign(id, POLISHED[id]!);

await withPage({ width: 200, height: 200 }, async (page) => {
  let compared = 0,
    before = 0,
    after = 0;
  const shifts: (Shift & { skin: string; stage: number })[] = [];
  for (const { id: skin, champion } of CHAMPION_SKINS)
    for (const stage of skin.includes(wanted) ? STAGES : []) {
      const pairs = lightPairs(champion, { skin, stage });
      compared += pairs.length;
      for (const { whole, lean } of pairs) {
        before += whole.length;
        after += lean.length;
      }
      const apart = await page.evaluate(shiftsIn, [
        pairs,
        SEEN,
        DRAWN,
      ] as const);
      shifts.push(...apart.map((found) => ({ skin, stage, ...found })));
    }
  shifts.sort((a, b) => b.shifted - a.shifted || b.most - a.most);
  writeFileSync(list, JSON.stringify(shifts, null, 1));
  for (const { key, stage, most, shifted } of shifts.slice(0, 40))
    console.log(
      `${key}, stage ${stage}: up to ${most.toFixed(1)} of 255, ${shifted} pixels over ${SEEN}`,
    );
  console.log(
    `${shifts.length} lights differ at all, ${shifts.filter(({ shifted }) => shifted).length} by more than ${SEEN}`,
  );
  console.log(
    `${compared} lights compared; ${(before / 1e6).toFixed(1)} MB to read whole, ${(after / 1e6).toFixed(1)} MB lean`,
  );
});
