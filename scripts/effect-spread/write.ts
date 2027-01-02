/**
 * Measures every entrance and victory, worn or a skin's own, and writes the
 * two tables the game reads: how far to each side it is seen and when, for
 * the Lobby (apps/client/src/skins/effect-spreads.ts), and the box round all
 * of it, for the Shop's camera (apps/client/src/skins/effect-boxes.ts):
 *
 *   npx tsx scripts/effect-spread/write.ts && npx prettier --write apps/client/src/skins/effect-{spreads,boxes}.ts
 *
 * (`write.ts boxes` or `write.ts spreads` writes one of them: the spreads take
 * minutes.) Run it after drawing or redrawing one; tests/unit/effect-spread.test.ts
 * says when a table is behind.
 */
import { writeFileSync } from "node:fs";
import {
  measureBox,
  measureOwnBox,
  measureOwnSpread,
  measureSpread,
  ownScenes,
  wornEffects,
  type EffectSlot,
} from "./measure";
import { measureMotif, motifSkins } from "./motif";

const SKINS = "apps/client/src/skins";
type Measure = (slot: EffectSlot, id: string) => unknown;
/** Each effect's line in a table: `worn` measures an item, `own` a skin's. */
const rows = (worn: Measure, own: Measure) =>
  (["entrance", "victory"] as const)
    .flatMap((slot) => [
      ...wornEffects(slot).map((id) => [id, worn(slot, id)] as const),
      ...[...ownScenes(slot).keys()].map((id) => [id, own(slot, id)] as const),
    ])
    .map(([id, value]) => `  ${JSON.stringify(id)}: ${JSON.stringify(value)},`);

const TABLES = {
  spreads: () => `import type { Spread } from "./effect-spread";

/**
 * How far to each side of the fighter each entrance and victory, worn or a
 * skin's own (own-scene.ts), is seen on the Lobby's stage, in rig units: for each row of heights (SPREAD_ROWS),
 * each tenth of a second (effect-spread.ts). Measured from the drawings by
 * scripts/effect-spread/write.ts: never written by hand.
 */
export const EFFECT_SPREADS: Record<string, Spread> = {
${rows(measureSpread, measureOwnSpread).join("\n")}
};
`,
  boxes:
    () => `import type { SceneBox, StageBox } from "../shop-stage/held-box";

/**
 * The box round all that each entrance and victory, worn or a skin's own
 * (own-scene.ts), draws over its whole run, in rig units from the fighter's
 * middle: what the Shop's camera fits (scene-box.ts), and what of it is
 * held longer than a moment (shop-stage/held-box.ts). Measured from the
 * drawings by scripts/effect-spread/write.ts: never written by hand.
 */
export const EFFECT_BOXES: Record<string, SceneBox> = {
${rows(measureBox, measureOwnBox).join("\n")}
};

/**
 * The box round the motif a skin summons with every entrance and victory, its
 * champion standing still (animation/fighter-box.ts carries it through the
 * move). Measured with the table above.
 */
export const MOTIF_BOXES: Record<string, StageBox> = {
${motifSkins
  .map(
    ({ id, champion }) =>
      `  ${JSON.stringify(id)}: ${JSON.stringify(measureMotif(id, champion))},`,
  )
  .join("\n")}
};
`,
};
const only = process.argv[2];
for (const [table, write] of Object.entries(TABLES)) {
  if (only && only !== table) continue;
  const file = `${SKINS}/effect-${table}.ts`;
  writeFileSync(file, write());
  console.log(`measured: ${file}`);
}
