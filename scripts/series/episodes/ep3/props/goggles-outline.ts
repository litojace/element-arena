/**
 * Where the game's drawing of Voltkit's goggles (plush/voltkit-goggles.ts) is
 * on its rig, for who lays the glasses without the strap: read from the cups
 * themselves, so that a new drawing of them needs no new numbers here.
 */
import {
  VOLTKIT_CUPS,
  type Cup,
} from "../../../../../apps/client/src/champion-redesign/plush/voltkit-goggles";

/** The two views that show them, the side one looking left. */
export type GogglesView = "front" | "side";
/** A place of the drawing from the neck, in rig units, measured on the rig's
 *  own pictures: how long a unit of the drawing is, and where the neck is. */
const ON_RIG = {
  front: { x: 0.585, y: 0.584, neck: { x: 100, y: 100 } },
  side: { x: 0.632, y: 0.583, neck: { x: 100, y: 113.1 } },
} as const;
/** Half of the drawing's outline, in its own units. */
const LINE = 0.9;
/** The brass loops and the bridge in front, in the drawing's units. */
const LOOP = { x: 72.4, y: 72.2, wide: 6.8, tall: 13.4, lean: -17 } as const,
  BRIDGE = { x: 92, y: 63, wide: 16, tall: 10 } as const;
/** A cup's outline is the rounds from its base to its rim, so many. */
const ROUNDS = 10;
const MIDDLE = 100;

const mirrored = (cup: Cup): Cup => ({
  ...cup,
  at: [2 * MIDDLE - cup.at[0], cup.at[1]],
  out: [-cup.out[0], cup.out[1]],
  lean: -cup.lean,
});
const CUPS: Record<GogglesView, readonly Cup[]> = {
  front: [VOLTKIT_CUPS.front, mirrored(VOLTKIT_CUPS.front)],
  side: [VOLTKIT_CUPS.far, VOLTKIT_CUPS.near],
};

/** A place of the drawing on the rig. */
export function onRig(view: GogglesView, x: number, y: number) {
  const at = ON_RIG[view];
  return { x: (x - at.neck.x) * at.x, y: (y - at.neck.y) * at.y };
}
/** The middle of each glass, the picture's left one first. */
export const glassesAt = (view: GogglesView) =>
  CUPS[view].map(({ at, out }) => onRig(view, at[0] + out[0], at[1] + out[1]));
/** Where the strap leaves the loop of the left goggle in front; the other is
 *  its mirror. */
export const STRAP_FROM = onRig("front", LOOP.x, LOOP.y);

const turnOf = (degrees: number) => (degrees * Math.PI) / 180;
function addCup(to: Path2D, { at, size, out, lean }: Cup) {
  for (let i = 0; i <= ROUNDS; i++) {
    const far = i / ROUNDS,
      round = new Path2D();
    round.ellipse(
      at[0] + out[0] * far,
      at[1] + out[1] * far,
      ...([size[0] + LINE, size[1] + LINE, turnOf(lean)] as const),
      ...([0, 2 * Math.PI] as const),
    );
    to.addPath(round);
  }
}
function addLoop(to: Path2D, side: 1 | -1) {
  const loop = new Path2D();
  loop.rect(-LOOP.wide / 2, -LOOP.tall / 2, LOOP.wide, LOOP.tall);
  to.addPath(
    loop,
    new DOMMatrix()
      .translate(MIDDLE + side * (MIDDLE - LOOP.x), LOOP.y)
      .rotate(-side * LOOP.lean),
  );
}

/** The goggles without their strap: both cups, and in front the bridge and the
 *  loops too. From the neck, a rig unit `size` long; `ahead` is the way it
 *  looks from the side. */
export function gogglesOutline(
  view: GogglesView,
  size: number,
  ahead: 1 | -1 = -1,
) {
  const drawn = new Path2D(),
    at = ON_RIG[view];
  for (const cup of CUPS[view]) addCup(drawn, cup);
  if (view === "front") {
    drawn.rect(BRIDGE.x, BRIDGE.y, BRIDGE.wide, BRIDGE.tall);
    for (const side of [-1, 1] as const) addLoop(drawn, side);
  }
  const laid = new Path2D();
  laid.addPath(
    drawn,
    new DOMMatrix()
      .scale(-ahead * size * at.x, size * at.y)
      .translate(-at.neck.x, -at.neck.y),
  );
  return laid;
}
