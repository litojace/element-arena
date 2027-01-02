import { mixHex } from "../../champion-markings";
import type { PartViews } from "../../animation/part-point";
import { framed, unframed } from "../frame";
import { alongSpine, flat, line, type Pt } from "../kit";
import type {
  ArmSeat,
  CastHand,
  Redesign,
  RedesignView,
  ShoulderSeat,
  Sleeve,
  WristSeat,
} from "../registry";
import { armShape, type LineStarts } from "./arm-shape";
import { UNDER_SHOULDER } from "./joints";
import type { Spine } from "./materials";
import { SEAM, spineSleeve, stitched } from "./sleeve";
import { bodyCoat, underHead, type Fur, type Kit } from "./soft";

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
  /** One coat down to its end: no paler paw, and no creases between toes. */
  smooth?: true;
  /** In profile: how far along it its lines start (armShape). */
  starts?: LineStarts;
}
export interface ArmRest {
  front: RestingArm;
  /** The one on the viewer's left from the front, if it is not the same. */
  left?: RestingArm;
  /** The near arm in profile; none where it holds something. */
  side?: RestingArm;
  /** From the front, the arm that holds something, on the viewer's right. */
  hold?: RestingArm;
  /** The same arm in profile. */
  holdSide?: RestingArm;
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

/** Its claws, each out of the round end of the paw where that one lies. */
const clawsOf = (spine: Spine, long: number) => {
  const { half } = alongSpine(spine, 1, [1, 1])[0];
  return [-0.68, 0, 0.68]
    .map((a) =>
      toes(spine, [a], [0.82 * half * Math.sqrt(1 - a * a) - 1.4, long]),
    )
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

/**
 * The light on an arm, from below its shoulder to its paw. Above it the arm has
 * the body's own coat and shade (bodyCoat, underHead), so nothing shows where
 * it grows out of the body.
 */
export const armLight = (
  k: Kit,
  name: string,
  fur: Fur,
  [from, to]: readonly [Pt, Pt],
  paw = fur.lit,
  full = 0.5,
) =>
  flat(
    "M0 0H200V200H0Z",
    k.linear(
      `${name}Light`,
      [...from, ...to],
      [
        [0, fur.coat, 0],
        [full, fur.coat, 1],
        [1, paw, 1],
      ],
    ),
  );
/** Where an arm's light runs: straight down, or along one that rises. */
const lightOn = (spine: Spine, opens?: number): [Pt, Pt] => {
  const [rootX, rootY, half] = spine[0],
    [tipX, tipY] = spine[spine.length - 1];
  return opens !== undefined || tipY > rootY + half * 1.5
    ? [
        [0, opens ?? rootY + half],
        [0, tipY + 4],
      ]
    : [
        [rootX, rootY],
        [tipX, tipY],
      ];
};

/** How far up from a cuff the arm under a sleeve is drawn. */
const UNDER_CUFF = 0.16;
/** The paw out of a sleeve: of the arm in it there is only the end. */
const pawOut = (spine: Spine, cuff: number): Spine =>
  alongSpine(spine, 5, [Math.max(0, cuff - UNDER_CUFF), 1]).map(
    ({ x, y, half }) => [x, y, half] as const,
  );

/** What a costume puts on an arm: a sleeve, or none out of a garment. */
export interface ArmDress {
  sleeve?: Sleeve | null;
  /** The garment's cloth (RedesignContext.sleeveless). */
  sleeveless?: string | null;
}
/** One arm, its paw closed, with a costume's sleeve on it. */
export function restingArm(
  k: Kit,
  dir: RedesignView,
  fur: Fur,
  { spine, wrist, cuff = wrist, claws, smooth, starts }: RestingArm,
  name: string,
  { sleeve, sleeveless }: ArmDress = {},
) {
  const lies = dir === "left" && name === "armR" ? "across" : "behind";
  // A sleeve is one with the garment's front, so no fur is between the two.
  const { fill, edge, crease, opens, armhole } = sleeve
    ? armShape(pawOut(spine, cuff), "behind")
    : armShape(spine, lies, starts, "paw", !!sleeveless);
  // Across the bare body the arm has no color at its open shoulder: the body's
  // shows. Over a garment it has its own, up to the armhole.
  const isOpen = opens !== undefined && !sleeveless;
  return (
    (claws ? roundClaws(clawsOf(spine, claws.long), fur, claws.tone) : "") +
    k.form(
      fill,
      isOpen ? "none" : bodyCoat(k, fur, dir),
      (isOpen ? "" : underHead(k, fur.deep)) +
        armLight(
          k,
          name,
          fur,
          lightOn(spine, opens),
          smooth ? fur.mid : fur.lit,
          isOpen ? 0.3 : 0.5,
        ) +
        (smooth
          ? ""
          : line(toes(spine, [-0.42, 0.42], [-0.6, 8]), fur.ink, 1.7, 0.55)) +
        // Clipped to the arm: half of it shows.
        (sleeveless && armhole ? stitched(sleeveless, armhole, SEAM * 2) : ""),
      { outline: edge },
    ) +
    (crease ? flat(crease, fur.ink) : "") +
    (sleeve
      ? spineSleeve(k, sleeve, spine, `${name}Sleeve`, { lies, cuff, starts })
      : "")
  );
}

/** Where a bracelet goes round it, and its turn (degrees) from lying level. */
export function wristOf({ spine, wrist }: RestingArm) {
  const [{ x, y, dx, dy }] = alongSpine(spine, 1, [wrist, wrist]);
  return { x, y, angle: (Math.atan2(dy, dx) * 180) / Math.PI - 90 };
}

const pawOf = ({ spine }: RestingArm) => {
  const [{ x, y }] = alongSpine(spine, 1, [0.92, 0.92]);
  return [f(x), f(y)] as const;
};
/**
 * The palm of a raised arm, from the front and from behind, as it is drawn
 * (raised-arm.ts): `longer` than the shared build's, if it is.
 */
export const palmOf = (longer = 0) =>
  framed(UNDER_SHOULDER[0], UNDER_SHOULDER[1] + 27.4 + longer);
const PALM = { down: palmOf(), left: [90, 151] } as const;
/** The same in the body's own art units, where a light or a spark starts. */
export const ownPalmOf = (longer = 0) => unframed(palmOf(longer));
const OWN_PALM = { down: ownPalmOf(), left: unframed(PALM.left) };
/** A paw in the art of each view and of a raised arm (animation/part-point.ts). */
export type PawSpot = readonly [
  part: "armL" | "armR",
  x: number,
  y: number,
  views: PartViews,
];
const across = ([x, y]: readonly [number, number]) => [f(200 - x), y] as const;
/**
 * Where the paws of a champion with these arms are, for what leaves them (its
 * moves: fx-bits/landmarks.ts). One that holds something has no raised drawing,
 * and its arms are drawn mirrored from behind (REAR_ARMS_MIRRORED).
 */
export function pawSpots(rest: ArmRest): { left: PawSpot; right: PawSpot } {
  const right = pawOf(rest.hold ?? rest.front),
    left = across(pawOf(rest.left ?? rest.front)),
    near = rest.holdSide ?? rest.side,
    behind = rest.hold ? across : (at: typeof right) => at;
  return {
    left: [
      "armL",
      ...left,
      {
        side: rest.far && pawOf(rest.far),
        back: behind(left),
        raised: across(OWN_PALM.down),
        backRaised: behind(across(OWN_PALM.down)),
      },
    ],
    right: [
      "armR",
      ...right,
      {
        side: near && pawOf(near),
        back: behind(right),
        ...(!rest.hold && {
          raised: OWN_PALM.down,
          sideRaised: OWN_PALM.left,
          backRaised: OWN_PALM.down,
        }),
      },
    ],
  };
}
/** Where the skins' small held things go, at rest and on a raised palm. */
export function seatsOf(rest: ArmRest, longer = 0) {
  const seat = (arm: RestingArm, raised: ArmSeat["raised"], turn: number) => ({
    rest: framed(...pawOf(arm)),
    raised,
    turn,
  });
  const holding = seat(rest.front, palmOf(longer), 95);
  return {
    down: holding,
    left: seat(armIn(rest, "left"), PALM.left, -90),
    up: holding,
  };
}
/** Where a costume's thing goes in the other paw, the far one in profile. */
export const freePawOf = (rest: ArmRest): NonNullable<Redesign["freePaw"]> => ({
  down: framed(...pawOf(armIn(rest, "down", true))),
  left: rest.far && framed(...pawOf(rest.far)),
});
/** Where a skin's plate goes: on the wrist of the right arm, along it. */
export function wristsOf(rest: ArmRest): Record<RedesignView, WristSeat> {
  const on = (arm: RestingArm): WristSeat => {
    const { x, y, angle } = wristOf(arm);
    return { at: framed(x, y), turn: f(angle) };
  };
  const front = on(rest.hold ?? rest.front);
  return {
    down: front,
    left: on(rest.holdSide ?? armIn(rest, "left")),
    up: front,
  };
}
/** The outer top of a raised arm's shoulder, as it is drawn (raised-arm.ts). */
const RAISED_SHOULDER = {
  down: {
    at: framed(UNDER_SHOULDER[0] + 8, UNDER_SHOULDER[1] + 2),
    turn: 80,
  },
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
    up: { rest: front, raised: RAISED_SHOULDER.down },
    ...(rest.side && {
      left: { rest: on(rest.side, 0.14, 0.3), raised: RAISED_SHOULDER.left },
    }),
  };
}
/**
 * Where a cast's light starts: at the paw, or between both as they rise. From
 * behind it stays under the body: with a limit to be past (`CastHand.out`), a
 * champion that shakes as it strikes made the light hop over and back.
 */
export function castHandsOf(rest: ArmRest): Record<RedesignView, CastHand> {
  const hand = (arm: RestingArm, raised?: ArmSeat["raised"]): CastHand => ({
    part: "armR",
    at: pawOf(arm),
    raised,
  });
  return {
    down: { ...hand(rest.front, OWN_PALM.down), both: true },
    left: hand(armIn(rest, "left"), OWN_PALM.left),
    up: hand(rest.front, OWN_PALM.down),
  };
}
/**
 * The same for one that strikes with a weapon: only the paw that holds it is
 * lit, on the viewer's left from behind (creature-profile, REAR_ARMS_MIRRORED).
 */
export function castHandsWithWeapon(
  rest: ArmRest,
): Record<RedesignView, CastHand> {
  const { down, left, up } = castHandsOf(rest);
  return {
    down: { ...down, both: undefined },
    left,
    up: { ...up, at: across(up.at), raised: up.raised && across(up.raised) },
  };
}
