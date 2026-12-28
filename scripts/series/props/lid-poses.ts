/** How Voltkit lies on a lid: its ear on the wood; and one arm up from there
 *  for "hush". A scene takes one of these, or is on its way between two. */
import { between } from "../engine/skeleton";
import { ease, mix } from "../engine/time";
import type { OverTheLid, PawAt } from "./over-the-lid";

const mitt = (x: number): PawAt => ({
  ...{ x, up: -5, before: true, underChin: true },
});
/** A paw that comes up from behind the box at `at` and lands on its lid: only
 *  just over the far edge, or it would cross its own face. */
export function pawLands(t: number, x: number, at: number): PawAt {
  const rises = ease(t, at, at + 0.22),
    lands = ease(t, at + 0.22, at + 0.36);
  return { x, up: -6 + 22 * rises - 16 * lands, before: t >= at + 0.22 };
}
/** Its ear on the wood and its chin beside it, over both its mitts. */
export const LISTENS = {
  neck: { x: 618, y: 474.5, turn: -0.26, before: true },
  ...{ bent: 1, askew: 0.12, pricked: 0 },
  paws: [mitt(588), mitt(642)],
  tail: { sway: 0, low: 0 },
  farArm: { upper: 40, fore: -60, aside: 8 },
} as const satisfies OverTheLid;
/** The same, one arm up beside its cheek, clear of it. */
export const HUSHES = {
  ...LISTENS,
  neck: { ...LISTENS.neck, x: 614 },
  paws: [LISTENS.paws[0]],
  tail: { sway: 0.4, low: 0 },
  farArm: { upper: 100, fore: 168, aside: 20 },
} as const satisfies OverTheLid;

/** So early on its way, and so high, its mitt is gone behind its chin. */
const LETS_GO = { by: 0.35, up: 14 } as const;
/** From its ear on the lid (0) to that arm up (1). The mitt goes up behind its
 *  chin, and the arm comes out from behind the box. */
export function hushing(k: number): OverTheLid {
  const [left, right] = LISTENS.paws,
    gone = k / LETS_GO.by;
  return {
    ...LISTENS,
    neck: { ...LISTENS.neck, x: mix(LISTENS.neck.x, HUSHES.neck.x, k) },
    paws:
      gone < 1
        ? [left, { ...right, up: mix(right.up, LETS_GO.up, gone) }]
        : [left],
    tail: { sway: HUSHES.tail.sway * k, low: 0 },
    farArm: {
      ...between(LISTENS.farArm, HUSHES.farArm, k),
      aside: mix(LISTENS.farArm.aside, HUSHES.farArm.aside, k),
    },
  };
}
