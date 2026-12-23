import { mixHex } from "../../champion-markings";
import { alongSpine, flat, line, ribbon, ribbonEdge } from "../kit";
import type {
  ArmSeat,
  CastHand,
  Redesign,
  RedesignView,
  ShoulderSeat,
  Sleeve,
} from "../registry";
import type { Spine } from "./materials";
import { spineSleeve } from "./sleeve";
import type { Fur, Kit } from "./soft";

/**
 * How a champion's arms rest: a spine from the shoulder down to the paw, on
 * the viewer's right from the front, and the near arm facing left in profile.
 * Sleeves, bracelets, what a paw holds and where a cast's light starts are all
 * read off the spine, so a pose is only its points.
 */
export interface RestingArm {
  spine: Spine;
  /** Where a cuff closes round it (0 the shoulder, 1 the paw's end). */
  wrist: number;
  /** Where a sleeve ends, if a bracer has the wrist. */
  cuff?: number;
  /** Digging claws out of its end: how long, and dark horn or pale. */
  claws?: { long: number; tone: keyof typeof CLAW_TONES };
}
export interface ArmRest {
  front: RestingArm;
  /** The one on the viewer's left from the front, if it is not the same. */
  left?: RestingArm;
  /** The near arm in profile; none where it holds something. */
  side?: RestingArm;
  /** The far arm in profile, where it shows past the body. */
  far?: RestingArm;
}

const other = (spine: Spine): Spine =>
  spine.map(([x, y, half]) => [200 - x, y, half] as const);
/** The arm at rest in a view; `left` is the one on the viewer's left. */
export function armIn(
  { front, left: own = front, side }: ArmRest,
  dir: RedesignView,
  left = false,
): RestingArm {
  if (dir === "left") {
    if (!side) throw new Error("this arm holds something: it has no rest");
    return side;
  }
  // From behind, each arm is on the other side.
  const arm = left === (dir === "down") ? own : front;
  return left ? { ...arm, spine: other(arm.spine) } : arm;
}

const f = (n: number) => +n.toFixed(1);
/** How far past its last point a paw runs, and how it narrows: a round end. */
const TIP = { out: 0.42, narrow: 0.62 };
/**
 * The spine with a round tip on it, and a place halfway to the first bend,
 * where its line starts.
 */
function rounded([root, bend, ...rest]: Spine): Spine {
  const spine = [root, bend, ...rest];
  const [{ x, y, half, dx, dy }] = alongSpine(spine, 1, [1, 1]);
  const out = half * TIP.out;
  const halfway = (i: 0 | 1 | 2) => (root[i] + bend[i]) / 2;
  return [
    root,
    [halfway(0), halfway(1), halfway(2)],
    bend,
    ...rest,
    [x + dx * out, y + dy * out, half * TIP.narrow],
  ];
}
/** Short strokes from near the paw's end on: the creases between its toes. */
const toes = (
  spine: Spine,
  across: readonly number[],
  [from, long]: readonly [number, number],
) => {
  const [{ x, y, half, dx, dy }] = alongSpine(spine, 1, [1, 1]);
  return across
    .map((a) => {
      const at = (along: number) =>
        `${f(x - dy * a * half + dx * along)} ${f(y + dx * a * half + dy * along)}`;
      return `M${at(from)}L${at(from + long)}`;
    })
    .join("");
};

const CLAW_TONES = {
  horn: ({ mid, ink }: Fur) => mixHex(mid, ink, 0.5),
  ivory: () => "#fff3d8",
};
/** Short, round claws along the strokes of `d`, under the paw they grow from. */
export const roundClaws = (
  d: string,
  fur: Fur,
  tone: keyof typeof CLAW_TONES,
) => line(d, fur.ink, 6.6) + line(d, CLAW_TONES[tone](fur), 4);

/** How far toward the first bend an arm is whole. */
const GROWN = 0.42;
/** One arm, its paw closed, with a costume's sleeve on it. */
export function restingArm(
  k: Kit,
  fur: Fur,
  { spine, wrist, cuff = wrist, claws }: RestingArm,
  name: string,
  sleeve?: Sleeve | null,
) {
  // It grows out of the body with no edge: clear at the root, whole before the
  // first bend. Below the shoulder the light lands on it.
  const [[x, y, shoulder], [bendX, bendY]] = spine,
    end = spine[spine.length - 1][1];
  // The head throws its shade on the shoulder, as on the body beside it.
  const shade = mixHex(fur.mid, fur.deep, 0.22);
  const coat = k.linear(
    name,
    [x, y, x + (bendX - x) * GROWN, y + (bendY - y) * GROWN],
    [
      [0, shade, 0],
      [1, shade, 1],
    ],
  );
  const light = flat(
    `M0 ${y}H200V200H0Z`,
    k.linear(
      `${name}Light`,
      [0, y + shoulder, 0, end + 4],
      [
        [0, fur.coat, 0],
        [0.5, fur.coat, 1],
        [1, fur.lit, 1],
      ],
    ),
  );
  const shape = rounded(spine);
  return (
    (claws
      ? roundClaws(
          toes(spine, [-0.68, 0, 0.68], [0, claws.long]),
          fur,
          claws.tone,
        )
      : "") +
    k.form(
      ribbon(shape),
      coat,
      light + line(toes(spine, [-0.42, 0.42], [-1.8, 6]), fur.ink, 1.7, 0.55),
      { outline: ribbonEdge(shape, [1, 1]) },
    ) +
    (sleeve ? spineSleeve(k, sleeve, spine, `${name}Sleeve`, cuff) : "")
  );
}

/** Where a bracelet goes round it, and its turn (degrees) from lying level. */
export function wristOf({ spine, wrist }: RestingArm) {
  const [{ x, y, dx, dy }] = alongSpine(spine, 1, [wrist, wrist]);
  return { x, y, angle: (Math.atan2(dy, dx) * 180) / Math.PI - 90 };
}

/** The game draws a champion's limbs at this size about its feet (FRAME). */
const FRAMED = 0.86;
const framed = (x: number, y: number) =>
  [f(100 + (x - 100) * FRAMED), f(172 + (y - 172) * FRAMED)] as const;
const pawOf = ({ spine }: RestingArm) => {
  const [{ x, y }] = alongSpine(spine, 1, [0.92, 0.92]);
  return [f(x), f(y)] as const;
};
/** The palm of a raised arm, as it is drawn (raised-arm.ts). */
const PALM = { down: [113.8, 156], left: [90, 151] } as const;
/** Where the skins' small held things go, at rest and on a raised palm. */
export function seatsOf(rest: ArmRest) {
  const seat = (arm: RestingArm, raised: ArmSeat["raised"], turn: number) => ({
    rest: framed(...pawOf(arm)),
    raised,
    turn,
  });
  const holding = seat(rest.front, PALM.down, 95);
  return {
    down: holding,
    left: seat(armIn(rest, "left"), PALM.left, -90),
    // From behind an arm is only ever drawn at rest.
    up: { ...holding, raised: holding.rest, turn: 0 },
  };
}
/** The outer top of a raised arm's shoulder, as it is drawn (raised-arm.ts). */
const RAISED_SHOULDER = {
  down: { at: framed(124, 128), turn: 80 },
  left: { at: framed(110, 130), turn: 110 },
} as const;
/**
 * Where shoulder pads sit: on the upper edge of the sleeve, a little way down
 * from the root, which the head hides, along the arm's slope.
 */
export function shouldersOf(rest: ArmRest): NonNullable<Redesign["shoulders"]> {
  const on = (arm: RestingArm, along: number, up: number): ShoulderSeat => {
    const [{ x, y, half, dx, dy }] = alongSpine(arm.spine, 1, [along, along]);
    return {
      at: framed(x + dy * half * up, y - dx * half * up),
      turn: f((Math.atan2(dy, dx) * 180) / Math.PI),
    };
  };
  const front = on(rest.front, 0.2, 0.75);
  return {
    down: { rest: front, raised: RAISED_SHOULDER.down },
    // From behind an arm is only ever drawn at rest.
    up: { rest: front, raised: front },
    ...(rest.side && {
      left: { rest: on(rest.side, 0.14, 0.3), raised: RAISED_SHOULDER.left },
    }),
  };
}
/**
 * Where a cast's light starts: at the paw, or between both as they rise. From
 * behind it stays under the paw: with a limit to be past (`CastHand.out`), a
 * champion that shakes as it strikes made the light hop over and back.
 */
export function castHandsOf(rest: ArmRest): Record<RedesignView, CastHand> {
  const hand = (arm: RestingArm, raised?: ArmSeat["raised"]): CastHand => ({
    part: "armR",
    at: pawOf(arm),
    raised,
  });
  return {
    down: { ...hand(rest.front, PALM.down), both: true },
    left: hand(armIn(rest, "left"), PALM.left),
    up: hand(rest.front),
  };
}
