/**
 * Measures the spread of every entrance and victory, worn or a skin's own,
 * and writes the table the Lobby reads
 * (apps/client/src/skins/effect-spreads.ts):
 *
 *   npx tsx scripts/effect-spread/write.ts && npx prettier --write apps/client/src/skins/effect-spreads.ts
 *
 * Run it after drawing or redrawing one; tests/unit/effect-spread.test.ts
 * says when the table is behind.
 */
import { writeFileSync } from "node:fs";
import {
  measureOwnSpread,
  measureSpread,
  ownScenes,
  wornEffects,
} from "./measure";

const FILE = "apps/client/src/skins/effect-spreads.ts";
const rows = (["entrance", "victory"] as const)
  .flatMap((slot) => [
    ...wornEffects(slot).map((id) => [id, measureSpread(slot, id)] as const),
    ...[...ownScenes(slot).keys()].map(
      (id) => [id, measureOwnSpread(slot, id)] as const,
    ),
  ])
  .map(([id, spread]) => `  ${JSON.stringify(id)}: ${JSON.stringify(spread)},`);
writeFileSync(
  FILE,
  `import type { Spread } from "./effect-spread";

/**
 * How far to each side of the fighter each entrance and victory, worn or a
 * skin's own (own-scene.ts), is seen on the Lobby's stage, in rig units: for each row of heights (SPREAD_ROWS),
 * each tenth of a second (effect-spread.ts). Measured from the drawings by
 * scripts/effect-spread/write.ts: never written by hand.
 */
export const EFFECT_SPREADS: Record<string, Spread> = {
${rows.join("\n")}
};
`,
);
console.log(`${rows.length} effects measured: ${FILE}`);
