/** How Voltkit lies on a lid: its ear on the wood; and one arm up from there
 *  for "hush". A scene takes one of these, or is on its way between two. */
import { between } from "../engine/skeleton";
import { ease, mix } from "../engine/time";
import type { LidBody } from "./lid-body";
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
/** On the way from one lean to another. */
export const leaning = (a: LidBody, b: LidBody, k: number): LidBody => ({
  x: mix(a.x, b.x, k),
  y: mix(a.y, b.y, k),
  turn: mix(a.turn, b.turn, k),
  deep: mix(a.deep, b.deep, k),
});
/** Up straight behind the box; and bent over it. */
export const UPRIGHT: LidBody = { x: 0, y: 0, turn: 0, deep: 1 };
const LEANS = {
  A: {
    listens: { x: 7, y: 2, turn: -0.28, deep: 1.08 },
    hushes: { x: 9, y: 0, turn: -0.32, deep: 1.1 },
  },
  B: {
    listens: { x: 11, y: -3, turn: -0.12, deep: 1.1 },
    hushes: { x: 14, y: -3, turn: -0.12, deep: 1.1 },
  },
} as const;
const BODY = LEANS.A;
/** Its ear on the wood and its chin beside it, over both its mitts. */
export const LISTENS = {
  neck: { x: 618, y: 474.5, turn: -0.26, before: true },
  ...{ bent: 1, askew: 0.09, pricked: 0 },
  paws: [mitt(588), mitt(642)],
  tail: { sway: 0.1 },
  body: BODY.listens,
} as const satisfies OverTheLid;
/** The same, one arm up beside its cheek, clear of it. */
export const HUSHES = {
  ...LISTENS,
  neck: { ...LISTENS.neck, x: 614 },
  paws: [LISTENS.paws[0]],
  tail: { sway: 0.45 },
  body: BODY.hushes,
  farArm: { upper: 95, fore: 150 },
} as const satisfies OverTheLid;

/** Down behind the box, from where that arm comes up. */
const HANGS = { upper: 6, fore: -8 } as const;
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
    tail: { sway: mix(LISTENS.tail.sway, HUSHES.tail.sway, k) },
    body: leaning(LISTENS.body, HUSHES.body, k),
    farArm: k > 0 ? between(HANGS, HUSHES.farArm, k) : undefined,
  };
}
