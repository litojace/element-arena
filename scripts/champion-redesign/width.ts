// How wide each redesign stands from the front, against today's drawing, in
// art units: solid ink only (no ground shadow, no soft glow).
//   npx tsx scripts/champion-redesign/width.ts [champion...]
import { CHARACTERS, type CharacterId } from "@arena/shared";
import { withPage } from "./browser";
import { candidates } from "./candidates";
import { inkSpan, MEASURED_VIEW } from "./ink-span";
import { picture } from "./sheet";

await withPage({ width: 300, height: 300, scale: 1 }, async (page) => {
  for (const id of (process.argv.length > 2
    ? process.argv.slice(2)
    : Object.keys(CHARACTERS)) as CharacterId[])
    for (const [name, design] of candidates(id)) {
      const { width, left, right } = await inkSpan(
        page,
        picture(id, design, { shadow: false, viewBox: MEASURED_VIEW }),
      );
      console.log(id, name, width, `(${left} to ${right})`);
    }
});
