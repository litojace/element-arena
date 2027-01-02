import type { CharacterId } from "../../../../../packages/shared/src";
import type { G, Pt } from "./shapes";
import { PATCHES } from "./statues/patches.data";

/**
 * Every champion cast in gold, from its own front view: flat patches in six
 * tones, each laid on the one it lies in (scripts/statue-art/make.ts makes
 * them). Plain shapes, so a match has nothing to load or paint for one.
 */
interface Patch {
  tone: number;
  /** In art units: across from the statue's middle, up from its foot. */
  points: Pt[];
}
/** From the ink in its grooves to a gleam. */
const TONES = [0x5a2f0c, 0x9a5a12, 0xcf8a1f, 0xf2b632, 0xffd965, 0xfff3b8];
/** Whose statue it is where nobody in particular has won: a Shop tile. */
const ANYONE: CharacterId = "voltkit";

const cast = new Map<CharacterId, Patch[]>();
function patchesOf(who: CharacterId): Patch[] {
  let patches = cast.get(who);
  if (!patches) {
    patches = PATCHES[who].patches.map((line) => {
      const [tone, ...at] = line.split(" ").map(Number);
      return {
        tone,
        points: Array.from({ length: at.length / 2 }, (_, i) => ({
          x: at[2 * i] / 4,
          y: -at[2 * i + 1] / 4,
        })),
      };
    });
    cast.set(who, patches);
  }
  return patches;
}

/** How tall a champion's statue is, in art units. */
export const statueTall = (who: CharacterId = ANYONE) =>
  patchesOf(who).reduce(
    (top, { points }) => points.reduce((t, p) => Math.max(t, p.y), top),
    0,
  );

/** The statue, its foot where `at` puts (0, 0) and `up` counted from there. */
export function goldStatue(
  g: G,
  at: (x: number, up: number) => Pt,
  who: CharacterId = ANYONE,
) {
  for (const { tone, points } of patchesOf(who))
    g.fillStyle(TONES[tone], 1).fillPoints(
      points.map((p) => at(p.x, p.y)),
      true,
    );
}
