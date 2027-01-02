/** What a posed tail must not do (HANDOVER.md, "Tails"). */
import { lowestOf, turned, type Ground, type Station } from "./tail-chain";
import type { DrawnTail } from "./tails";

/** Something solid near it, in the chain's own units. */
export interface Thing {
  name: string;
  x: number;
  y: number;
  w: number;
  h: number;
}
/** How far into something its edge may press, in art units. */
const PRESSES = 1.2;
/** How far to the other side of its root it may show: its own feet are there. */
const OWN_FEET = 12;
/** How far there its body and head hide it while it is rolled up behind them. */
const BACK_HIDES = 60;
/** So much thicker or thinner than the drawing a tail may be, in art units. */
const AS_DRAWN = 0.01;
/** A flame or a bead nearer to its body than this is behind its head or its wing. */
const FIRE_CLEAR = 63.5;
/** Farther in than this it is wholly behind it, and nothing is cut in two. */
const FIRE_HIDDEN = 36;
/** Turned from the drawing's own heading by more, its cut end shows. */
const ROOT_TURNS = 55;
/** So many of its links are inside its body. */
const INSIDE = 6;
const DEGREES = 180 / Math.PI;

export function tailFaults(
  rest: readonly Station[],
  chain: readonly Station[],
  ground?: Ground,
  things: readonly Thing[] = [],
  /** Its light, a flame or a bead, could be hidden: its body is before it. */
  lit = false,
  /** Rolled up behind its back (TailPose.behindBack). */
  behindBack = false,
): string[] {
  // Of a body laid over, what is down is down on its floor; its feet lie along
  // its tail, and its coat is over the root.
  const laidOver = !!ground?.turn,
    level = ground?.turn ? turned(chain, ground.turn) : chain;
  const faults: string[] = [],
    step = Math.hypot(chain[1].x - chain[0].x, chain[1].y - chain[0].y);
  if (
    !laidOver &&
    !behindBack &&
    Math.abs(chain[0].heading - rest[0].heading) > ROOT_TURNS
  )
    faults.push("its cut root shows");
  const off = Math.max(
    ...chain.map(({ half }, i) => Math.abs(half - rest[i].half)),
  );
  if (off > AS_DRAWN)
    faults.push(`not as thick as it is drawn by ${off.toFixed(1)}`);
  const over = (what: string, by: number) => {
    if (by > PRESSES) faults.push(`${what} by ${by.toFixed(1)}`);
  };
  // (Its first links are inside the body, and the body is on the ground.)
  const seen = chain.slice(INSIDE);
  if (ground)
    over(
      "its root out under its body",
      Math.max(...level.slice(0, INSIDE).map(lowestOf)) - ground.under,
    );
  if (ground)
    over(
      "through the ground",
      Math.max(
        ...level
          .slice(INSIDE)
          .filter(({ x }) => ground.ends === undefined || x < ground.ends)
          .map(({ y, half }) => y + half - ground.under),
      ),
    );
  if (!laidOver)
    over(
      behindBack ? "out on the other side of its back" : "over its own feet",
      Math.max(...seen.map(({ x, half }) => half - x)) -
        (behindBack ? BACK_HIDES : OWN_FEET),
    );
  for (const { name, x, y, w, h } of things)
    over(
      `through ${name}`,
      Math.max(
        ...seen.map((it) => {
          const dx = Math.max(x - it.x, 0, it.x - x - w),
            dy = Math.max(y - it.y, 0, it.y - y - h);
          return it.half - Math.hypot(dx, dy);
        }),
      ),
    );
  const [tip] = chain.slice(-1);
  const behind = FIRE_CLEAR - tip.x;
  if (lit && behind > 0 && behind < FIRE_HIDDEN)
    faults.push(`its light ${behind.toFixed(1)} behind its body`);
  // Bent tighter than half its thickness, its inner side folds over. (Where it
  // is as drawn, the drawing has seen to that.)
  const tight = Math.max(
    ...chain.slice(1).map(({ heading, half }, i) => {
      const turn = Math.abs(heading - chain[i].heading) / DEGREES;
      return heading === rest[i + 1].heading ? 0 : (half * turn) / step;
    }),
  );
  if (tight > 1) faults.push(`folded over itself ${tight.toFixed(2)} times`);
  return faults;
}

/** One tail in a frame of a film. A flame must be clear of its own body; a bead
 *  may go behind it. */
export function tailSeen(tail: DrawnTail) {
  const { who, facing, rest, chain, ground, lit, behindBack } = tail;
  const { x, y } = chain[chain.length - 1];
  return {
    ...{ who, facing, tip: { x, y } },
    faults: tailFaults(
      rest,
      chain,
      ground,
      [],
      lit && who !== "voltkit",
      behindBack,
    ),
  };
}
