// Every skin on the polished champions, each layer in all four views, must be
// well-formed SVG: the game decodes it as an image, which one stray tag stops,
// while a review sheet (HTML) would hide it.
//   npx tsx scripts/champion-redesign/check-svg.ts [champion...]
import { CHARACTERS, type CharacterId } from "@arena/shared";
import { CHAMPION_SKINS } from "../../packages/shared/src/shop";
import { partsFor } from "../../apps/client/src/animation/assets";
import type { Facing } from "../../apps/client/src/animation/controller";
import { useRedesign } from "../../apps/client/src/champion-redesign/registry";
import { creatureSvgRenderer } from "../../apps/client/src/creature-design";
import { withPage } from "./browser";
import { candidates } from "./candidates";

const VIEWS: Facing[] = ["down", "left", "right", "up"];
const STAGES = [1, 2, 3] as const;
const named = process.argv.slice(2) as CharacterId[];
const ids = named.length ? named : (Object.keys(CHARACTERS) as CharacterId[]);

const drawings = (id: CharacterId) =>
  [null, ...CHAMPION_SKINS.filter((s) => s.champion === id)].flatMap((skin) =>
    VIEWS.flatMap((dir) =>
      (skin ? STAGES : [1]).flatMap((stage) => {
        const look = skin && { skin: skin.id, stage };
        const render = creatureSvgRenderer(id, dir, "normal", look);
        return partsFor(id).map((part) => ({
          name: `${skin?.id ?? id} ${dir} stage ${stage} ${part}`,
          svg: render(part),
        }));
      }),
    ),
  );

let broken = 0;
await withPage({ width: 100, height: 100 }, async (page) => {
  for (const id of ids) {
    // The latest drawing: direction A.
    useRedesign(id, candidates(id).at(-1)![1]);
    const drawn = drawings(id);
    useRedesign(id, null);
    for (let i = 0; i < drawn.length; i += 200) {
      const faults = await page.evaluate(
        (batch) =>
          batch.flatMap(({ name, svg }) => {
            const doc = new DOMParser().parseFromString(svg, "image/svg+xml");
            const fault = doc.querySelector("parsererror");
            return fault ? [`${name}: ${fault.textContent!.trim()}`] : [];
          }),
        drawn.slice(i, i + 200),
      );
      broken += faults.length;
      for (const fault of faults) console.log(fault);
    }
    console.log(id, drawn.length, "drawings read");
  }
});
if (broken) {
  console.error(`${broken} drawings are not well-formed`);
  process.exitCode = 1;
}
