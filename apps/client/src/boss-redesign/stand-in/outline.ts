// The shape of each redesigned boss, traced from its drawing and shipped with
// the game's code (../../../../../scripts/boss-redesign/guides.ts makes them),
// so it is there when the boss's picture isn't.
import { bossRedesignOf, type BossDesigns } from "../registry";

/** One body at rest, turned to its right, in world pixels from its place on the floor. */
export interface Outline {
  /** x, y, x, y … round it. */
  points: number[];
  /** Its weak point: how far the pose lifts it is seen there. */
  core: [x: number, y: number];
}

const outlines = import.meta.glob<Outline[]>("../painted/outline/*.json", {
  eager: true,
  import: "default",
});
/** The boss's bodies (the twins are two) in the design it is drawn in. */
export function redesignOutline(
  boss: keyof BossDesigns,
): Outline[] | undefined {
  const design = bossRedesignOf(boss);
  return design && outlines[`../painted/outline/${boss}-${design.name}.json`];
}
