import { mix } from "../fx-timing";
import { arc, limb, roundOff, TAU, type Pen, type Pt } from "./shapes";

/**
 * A suit of the Spire's armor with nobody in it (honor-guard.ts): cream steel,
 * gold trim, a violet tabard with a tower on it, a plume. Light falls from the
 * upper left whichever way it faces.
 */
export interface Tone {
  ink: number;
  base: number;
  lit: number;
  shade: number;
}
const STEEL: Tone = {
  ink: 0x2b2140,
  base: 0xcfc8e2,
  lit: 0xffffff,
  shade: 0x8f84b4,
};
/** The far ones stand a little in the dusk. */
const FAR_STEEL: Tone = {
  ink: 0x2b2140,
  base: 0xada3cb,
  lit: 0xdcd5ee,
  shade: 0x776b9f,
};
const GOLD: Tone = {
  ink: 0x5a320c,
  base: 0xf0b13c,
  lit: 0xffe79c,
  shade: 0xb06f1c,
};
const CLOTH: Tone = {
  ink: 0x2c1650,
  base: 0x7d4fd0,
  lit: 0xa98bf0,
  shade: 0x532d9c,
};
const BLADE: Tone = {
  ink: 0x2b2140,
  base: 0xdfe6fb,
  lit: 0xffffff,
  shade: 0x9aa6d2,
};
/** Nobody home: what you see down the collar and through the visor. */
const HOLLOW = 0x1a1030;
const EYES = 0xffe08a;

/** A place on the suit: `x` toward the winner, `up` over the floor. */
export type Place = (x: number, up: number) => Pt;
export interface Pose {
  /** 0 the sword rests point down, 1 it is raised. */
  salute: number;
  /** Light running up the blade, 0 to 1 (none outside that). */
  glint: number;
  /** Without its helmet: how wide its eyes are open in the collar, and where
   *  they look (-1 down, 1 up). Undefined: the helmet is on. */
  eyes?: { open: number; look: number };
  /** The helmet's rock on its collar, in radians. */
  rock: number;
  /** How far the free hand has gone up to feel for the helmet. */
  feel: number;
}
export interface Suit {
  pen: Pen;
  at: Place;
  /** One unit of the suit on the screen. */
  u: number;
  /** Further back: dusk on the steel. */
  far: boolean;
  plain: boolean;
}

/** The part of a closed shape left (`way` 1) or right (-1) of the upright line
 *  at `x` on the screen. Each piece asks twice a frame, so in one pass. */
function beside(pts: Pt[], x: number, way: 1 | -1): Pt[] {
  const cut: Pt[] = [];
  let p = pts[pts.length - 1],
    pIn = (x - p.x) * way >= 0;
  for (const q of pts) {
    const qIn = (x - q.x) * way >= 0;
    if (pIn !== qIn)
      cut.push({ x, y: p.y + ((q.y - p.y) * (x - p.x)) / (q.x - p.x) });
    if (qIn) cut.push(q);
    p = q;
    pIn = qIn;
  }
  return cut;
}

/** A solid piece, lit along its left and shaded along its right. */
function piece({ pen, u }: Suit, pts: Pt[], tone: Tone, light = 0.26) {
  let x0 = Infinity,
    x1 = -Infinity;
  for (const { x } of pts) {
    x0 = Math.min(x0, x);
    x1 = Math.max(x1, x);
  }
  pen.solid(pts, tone.base, tone.ink, 1.5 * u);
  pen.fill(beside(pts, mix(x0, x1, light), 1), tone.lit);
  pen.fill(beside(pts, mix(x1, x0, 0.3), -1), tone.shade);
}
/** A small mark (a joint, a grip): on Low, too small there for light and shade. */
const stud = (suit: Suit, pts: Pt[], tone: Tone, light: number) =>
  suit.plain
    ? suit.pen.solid(pts, tone.base, tone.ink, 1.5 * suit.u)
    : piece(suit, pts, tone, light);
/** As many corners as its size needs: a suit has a dozen of these. */
const oval = (at: Place, x: number, up: number, w: number, h: number) =>
  arc({ x: 0, y: 0 }, w, h, 0, TAU, Math.round(6 + 0.55 * (w + h) * 0.5))
    .slice(0, -1)
    .map((p) => at(x + p.x, up + p.y));

/** The bend of an arm from `a` to `b`, each half `half` long. */
function elbow(a: Pt, b: Pt, half: number, way: number): Pt {
  const dx = b.x - a.x,
    dy = b.y - a.y,
    d = Math.hypot(dx, dy) || 1,
    out = Math.sqrt(Math.max(0, half * half - (d * d) / 4)) * way;
  return {
    x: (a.x + b.x) / 2 - (dy / d) * out,
    y: (a.y + b.y) / 2 + (dx / d) * out,
  };
}
const ARM = 13.4;
/** An arm of steel, shoulder to gauntlet. */
function arm(suit: Suit, shoulder: Pt, hand: Pt, way: number, steel: Tone) {
  const bend = elbow(shoulder, hand, ARM, way),
    { at, plain } = suit,
    line = [shoulder, bend, hand];
  piece(
    suit,
    limb(line, (k) => 4.4 - 0.7 * k, plain ? 4 : 5).map((p) => at(p.x, p.y)),
    steel,
    0.3,
  );
  stud(suit, oval(at, bend.x, bend.y, 4.6, 4.6), GOLD, 0.4);
}
const gauntlet = (suit: Suit, hand: Pt, steel: Tone) =>
  piece(suit, oval(suit.at, hand.x, hand.y, 5.4, 5.2), steel, 0.34);

function legs(suit: Suit, steel: Tone) {
  const { at, pen } = suit;
  for (const x of [-8, 7.4]) {
    piece(
      suit,
      [at(x - 5, 5), at(x - 5.6, 24), at(x + 5.6, 24), at(x + 5, 5)],
      steel,
      0.3,
    );
    // Its boot points the way it looks.
    piece(
      suit,
      roundOff(
        [
          at(x - 6.4, 0),
          at(x - 6, 7),
          at(x + 3, 8),
          at(x + 9.4, 3.4),
          at(x + 9.4, 0),
        ],
        3,
      ),
      steel,
      0.3,
    );
    stud(suit, oval(at, x + 0.6, 17, 4.6, 4.8), GOLD, 0.4);
  }
  if (!suit.plain)
    pen.fill([at(-15, 22), at(-15, 26), at(15, 26), at(15, 22)], steel.ink);
}

/** The tabard's skirt and front, a gold tower on it. */
function torso(suit: Suit, steel: Tone) {
  const { at, pen, plain } = suit;
  piece(
    suit,
    roundOff(
      [
        at(-13, 30),
        at(-17, 44),
        at(-15, 55),
        at(-6, 59),
        at(6, 59),
        at(15, 55),
        at(17, 44),
        at(13, 30),
      ],
      3,
    ),
    steel,
    0.2,
  );
  const skirt = [
    at(-9, 57),
    at(-10.5, 34),
    at(-13.5, 15),
    at(-6.6, 18),
    at(0, 13.5),
    at(6.6, 18),
    at(13.5, 15),
    at(10.5, 34),
    at(9, 57),
  ];
  piece(suit, skirt, CLOTH, 0.22);
  // A gold hem along its points.
  pen.fill(
    [
      at(-13.5, 15),
      at(-6.6, 18),
      at(0, 13.5),
      at(6.6, 18),
      at(13.5, 15),
      at(13.1, 18.2),
      at(6.6, 21),
      at(0, 16.6),
      at(-6.6, 21),
      at(-13.1, 18.2),
    ],
    GOLD.base,
  );
  piece(
    suit,
    [at(-14, 30), at(-14.4, 35), at(14.4, 35), at(14, 30)],
    GOLD,
    0.3,
  );
  if (plain) return;
  // The tower: a foot, a shaft, its battlements.
  pen.fill([at(-4.6, 38), at(-4, 41), at(4, 41), at(4.6, 38)], GOLD.lit);
  pen.fill([at(-3, 41), at(-2.6, 49), at(2.6, 49), at(3, 41)], GOLD.lit);
  for (const x of [-4.2, -1.2, 1.8])
    pen.fill(
      [at(x, 49), at(x, 53), at(x + 2.4, 53), at(x + 2.4, 49)],
      GOLD.lit,
    );
}

/** The sword from the hand's grip, pointing along `a` (0 is straight up). */
function sword(suit: Suit, hand: Pt, a: number, glint: number) {
  const { pen, at, plain } = suit,
    p = (side: number, along: number) =>
      at(
        hand.x + Math.sin(a) * along + Math.cos(a) * side,
        hand.y + Math.cos(a) * along - Math.sin(a) * side,
      ),
    LONG = 60;
  stud(suit, [p(-1.8, -8), p(-1.8, 5), p(1.8, 5), p(1.8, -8)], CLOTH, 0.3);
  stud(
    suit,
    oval((x, y) => p(x, y), 0, -9.4, 3.4, 3.4),
    GOLD,
    0.4,
  );
  const blade = [
    p(-3.4, 8),
    p(-3.2, LONG - 8),
    p(0, LONG),
    p(3.2, LONG - 8),
    p(3.4, 8),
  ];
  pen.solid(blade, BLADE.base, BLADE.ink, 1.5 * suit.u);
  const [one, two] = [
      [p(-3.4, 8), p(-3.2, LONG - 8), p(0, LONG), p(0, 8)],
      [p(3.4, 8), p(3.2, LONG - 8), p(0, LONG), p(0, 8)],
    ],
    leftFirst = one[0].x < two[0].x;
  pen.fill(leftFirst ? one : two, BLADE.lit);
  pen.fill(leftFirst ? two : one, BLADE.shade);
  if (glint > 0 && glint < 1 && !plain) {
    const g = mix(6, LONG - 6, glint);
    pen.fill(
      [p(-3.4, g - 7), p(-3.4, g + 1), p(3.4, g + 7), p(3.4, g - 1)],
      0xfff3c0,
      Math.sin(Math.PI * glint),
    );
  }
  piece(
    suit,
    roundOff([p(-9, 4.4), p(-9.4, 8), p(9.4, 8), p(9, 4.4)], 2),
    GOLD,
    0.35,
  );
}

/** The helmet round its own middle: `at` is its place, turned as it falls. */
export function helmet(suit: Suit, steel = suit.far ? FAR_STEEL : STEEL) {
  const { at, pen, plain } = suit;
  // The plume first: it grows from the crown and sweeps back.
  const plume = limb(
    [
      { x: 1, y: 15 },
      { x: -4, y: 25 },
      { x: -14, y: 27 },
      { x: -23, y: 19 },
      { x: -25, y: 9 },
    ],
    (k) => 2.2 + 4.6 * Math.sin(Math.PI * Math.min(1, k * 0.86 + 0.12)),
    plain ? 6 : 9,
  ).map((p) => at(p.x, p.y));
  piece(suit, plume, CLOTH, 0.3);
  piece(
    suit,
    roundOff(
      [
        at(-13.6, -13),
        at(-15.6, 2),
        at(-11, 14),
        at(0, 18),
        at(11, 14),
        at(15.6, 2),
        at(13.6, -13),
        at(2, -15.5),
      ],
      3,
    ),
    steel,
    0.24,
  );
  // Its visor looks at the winner: a dark slit under a gold brow.
  pen.fill([at(-6.5, -1.6), at(-6.5, 3), at(14.6, 3), at(14.4, -1.6)], HOLLOW);
  piece(
    suit,
    [at(-15.4, 3), at(-14.6, 7.4), at(14.6, 7.4), at(15.4, 3)],
    GOLD,
    0.26,
  );
  stud(suit, [at(2.8, 7), at(2.4, 17.6), at(6, 16.8), at(6.6, 7)], GOLD, 0.4);
  if (plain) return;
  pen.fill(
    [at(3.4, -13.6), at(3.2, -1.6), at(5.8, -1.6), at(5.6, -13)],
    HOLLOW,
    0.55,
  );
  for (const [x, up] of [
    [-1.4, -6],
    [-1.4, -10],
    [10, -6],
    [10, -10],
  ])
    pen.spot(at(x, up), 1.1 * suit.u, HOLLOW);
}

/** The empty collar, and whoever lives down there looking out. */
function collar(suit: Suit, eyes: NonNullable<Pose["eyes"]>) {
  const { at, pen, u } = suit;
  piece(suit, oval(at, 0, 58, 12.4, 5.6), GOLD, 0.3);
  pen.fill(oval(at, 0, 58.6, 9.6, 3.9), HOLLOW);
  if (eyes.open <= 0.02) return;
  for (const x of [-2.2, 5]) {
    const up = 60.6 + eyes.look;
    pen.fill(oval(at, x, up, 3.4, 4.6 * eyes.open), HOLLOW);
    pen.fill(oval(at, x, up, 2.5, 3.7 * eyes.open), EYES);
    if (eyes.open > 0.6) pen.spot(at(x - 0.4, up + 1.2), 0.9 * u, 0xffffff);
  }
}

/** Where the helmet's middle sits when it is on. */
export const HELMET_UP = 71;

/** The whole suit, back to front. */
export function armor(suit: Suit, pose: Pose) {
  const { at } = suit,
    steel = suit.far ? FAR_STEEL : STEEL,
    raised = pose.salute,
    // From the front of the belt, out and up to a straight salute.
    hand = {
      x: mix(12, 22, raised) + 6 * Math.sin(Math.PI * raised),
      y: mix(36, 69, raised),
    },
    free = { x: mix(-20, -7, pose.feel), y: mix(35, 68, pose.feel) };
  // The sword turns over outward, from point down to point up.
  const turn = mix(Math.PI * 0.985, 0.16, raised);
  legs(suit, steel);
  if (pose.feel <= 0.02) arm(suit, { x: -15, y: 51 }, free, 1, steel);
  torso(suit, steel);
  if (pose.eyes) collar(suit, pose.eyes);
  else {
    const c = Math.cos(pose.rock),
      n = Math.sin(pose.rock);
    helmet({
      ...suit,
      at: (x, up) =>
        at(x * c + (up + 13) * n, HELMET_UP - 13 + (up + 13) * c - x * n),
    });
  }
  if (pose.feel > 0.02) arm(suit, { x: -15, y: 51 }, free, 1, steel);
  gauntlet(suit, free, steel);
  sword(suit, hand, turn, pose.glint);
  arm(suit, { x: 14, y: 51 }, hand, -1, steel);
  gauntlet(suit, hand, steel);
  for (const [x, w] of [
    [-16, 8],
    [15.4, 7.6],
  ]) {
    piece(suit, oval(at, x, 53, w, 7), steel, 0.34);
    if (!suit.plain) piece(suit, oval(at, x, 48.4, w - 1.4, 2), GOLD, 0.3);
  }
}
