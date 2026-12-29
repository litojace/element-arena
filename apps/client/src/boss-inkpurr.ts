/**
 * Inkpurr, the ink sprite (Gloomshade's look): a round blob of living ink
 * with cat ears, sly amber eyes, a gold gem on its brow, two little ink paws
 * and a crescent-moon tail. It floats over its own glossy ink puddle.
 *
 * Pure: the pose from the battle's state (`inkPose`), and every image's
 * placement this frame (`inkPlacements`). The pieces are painted once into
 * one atlas (boss-inkpurr-paint.ts, `buildInkAtlas`); boss-inkpurr-rig.ts
 * moves Phaser images to the placements, and the briefing diagram draws the
 * same placements onto a canvas (`inkGuideImage`).
 *
 * Five views are drawn (front, ¾ front, side, ¾ back, back); the other three
 * facings are mirrors. The face is never squashed: when the body squashes
 * and stretches, the face only moves with it, as one group.
 */
import { showsHurt, type HurtCue } from "./boss-life/hurt";
import { nextFacing, turnToward } from "./boss-vector-grumble";
import { tailAside } from "./boss-redesign/inkpurr/shadow-side";
import { running, runsNow } from "./boss-redesign/inkpurr/runs";
import { risen } from "./boss-redesign/kit/riser";
import {
  DEEP_BY_PHASE,
  TODAY,
  type InkBuild,
  type InkPaw,
} from "./boss-redesign/inkpurr/skeleton";
import {
  DRIP_FRAMES,
  DRIP_L,
  FACING,
  SH,
  buildInkAtlas,
  buildInkPieces,
  makeView,
  paintedInkAtlas,
} from "./boss-inkpurr-paint";

const TAU = Math.PI * 2;
const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth = (a: number, b: number, x: number) => {
  const t = clamp((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
/** 0 → 1 → 0 over `dur` seconds after an event. */
const after = (age: number, dur: number) =>
  age < 0 || age > dur ? 0 : Math.sin((age / dur) * Math.PI);

/** World pixels per rig unit: Inkpurr's size in battle. */
export const INK_SCALE = 0.64;

// ════════════════════════ the pose ════════════════════════
/** What the battle tells the rig each frame (all cosmetic). */
export interface InkCue extends HurtCue {
  clock: number;
  phase: number;
  reduced: boolean;
  windKind?: string;
  windup: number;
  castKind?: string;
  castAge: number;
  stagger: boolean;
  exposed: boolean;
  dead: boolean;
  deadAge: number;
  roarAge: number;
  /** Only the real one's moon flickers. */
  flicker: boolean;
  /** The quality level draws the extras (High and Medium). */
  lavish?: boolean;
  /** How fast it is on the move: 0 still, 1 its usual pace. */
  pace?: number;
}
export type { InkPaw };
/** "annoyed" and "feral", "sneer" and "hiss": only a design's temper asks for them. */
export type InkLook =
  "idle" | "glare" | "wide" | "hurt" | "dizzy" | "closed" | "annoyed" | "feral";
export type InkMouth =
  "smirk" | "grin" | "o" | "wavy" | "flat" | "sneer" | "hiss";
export type InkPose = ReturnType<typeof inkPose> & {
  /** Set by a design's temper: how far the new chapter's look has come in, whether anything moves off him, and how far his ears are laid back. */
  turned?: number;
  stir?: number;
  ears?: number;
  /** A cat in a pot: how far it has poured itself down into it (1: the lid is on), how far the pot is off the floor, how it tips, and the smoke from under the lid (0 to 1). */
  tuck?: number;
  hop?: number;
  tilt?: number;
  smoke?: number;
  /** Where the lid on its head has got to, from where it is worn; `over` its eyes, or only its crown. */
  lid?: { x: number; y: number; turn: number; over?: boolean };
};
/** A cat in a pot stretches out of it by this much for each unit another would rise. */
const STRETCH = 0.0045;
/**
 * All the way down in its pot: so much narrower and shorter, so far down
 * behind the pot's front (body units), whose depth hides even its face.
 */
const POURED = { narrower: 0.34, shorter: 0.45, down: 76, front: 1.5 };
/**
 * The order it goes in, as shares of the way: it crouches, its paws come in
 * over the rim, and only then does it slide down behind the pot's front.
 */
const GOES_IN = {
  paws: [0.16, 0.32],
  // Porcelain is never see-through: its front is there or it isn't.
  down: 0.34,
  narrows: [0.32, 0.56],
  pulls: [0.4, 0.68],
} as const;
/** How much of a lean its pot rocks with; the rest is the cat's own, over the rim. */
const ROCK = 0.35;

/** Straight away from us, on the floor. */
const AWAY = -Math.PI / 2;
/** A shadow falls at least this far to a side of that, and swings across it within so little of a turn. */
const ASIDE = { by: 0.75, within: 0.08 };
/**
 * A cat in a pot stands on the floor, and hides a shadow that falls straight
 * behind it; and that shadow is how players know the real one. So it falls to
 * a side of him there: ever the nearer one, and never with a jump.
 */
export function besideHim(falls: number) {
  // From a little left of straight away: standing right over a lantern, it falls right.
  const off = falls - AWAY + ASIDE.within;
  if (Math.abs(off) >= ASIDE.by) return falls;
  const swung = clamp(Math.abs(off) / ASIDE.within) * ASIDE.by;
  return AWAY - ASIDE.within + Math.sign(off) * Math.max(Math.abs(off), swung);
}

/**
 * Which way along the floor his shadow falls in the light (rad, 0 screen
 * right), and how far to the side that takes the mirrored one his tail is.
 */
export function shadowThrown(
  { dx, dy }: { dx: number; dy: number },
  facing: number,
  { vessel }: InkBuild,
) {
  // The floor is seen at 0.62.
  const straight = Math.atan2(dy / 0.62, dx);
  // Only the cat in the pot has a tail that is always out to one side.
  if (!vessel) return { falls: straight, aside: 0 };
  const { v, m } = FACING[facing],
    way = vessel.tailWay[v],
    falls = besideHim(straight);
  return { falls, aside: tailAside(falls, m ? Math.PI - way : way) };
}

/** The hover (rig units from the floor to the blob's axis) when idle. */
const HOVER = 94;
const MOON_BY_PHASE = [0, 0.55, 0.78, 1];

export function inkPose(c: InkCue) {
  const t = c.reduced ? 0.3 : c.clock;
  const m = c.reduced ? 0 : 1;
  const P = {
    t,
    h: HOVER,
    pitch: 0,
    lean: 0,
    brot: 0,
    bdy: Math.sin(t * 1.8) * 3.2 * m,
    sx: 1,
    sy: 1,
    al: "rest" as InkPaw,
    ar: "rest" as InkPaw,
    lift: 0,
    liftL: 0,
    liftR: 0,
    look: "idle" as InkLook,
    mouth: "smirk" as InkMouth,
    tail: 0,
    moon: 0,
    gem: 0,
    core: 0,
    melt: 0,
    alpha: 1,
    stars: 0,
    shake: 0,
    wob: 1,
    floatL: Math.sin(t * 2.2) * 0.06 * m,
    floatR: Math.sin(t * 2.2 + 1.9) * 0.06 * m,
    flutL: m && Math.sin(t * 2.4) > 0 ? 1 : 0,
    flutR: m && Math.sin(t * 2.4 + 2.2) > 0 ? 1 : 0,
    moonFlick:
      c.flicker && !c.reduced
        ? 0.3 + 0.7 * Math.abs(Math.sin(t * 7.3) * Math.sin(t * 3.1 + 1))
        : 1,
    blink: !!m && t % 3.6 > 3.47,
  };
  P.brot += Math.sin(t * 1.1) * 0.03 * m;
  const w = clamp(c.windup || 0),
    kind = c.windKind,
    cast = c.castKind,
    age = c.castAge;
  // the wind-up of the attack being warned
  if (kind === "lunge") {
    // it sinks low into its puddle and hugs itself, glaring
    P.h -= 14 * w;
    P.sy -= 0.2 * w;
    P.sx += 0.14 * w;
    P.pitch += 0.24 * w;
    P.tail = 0.3 * w;
    if (w > 0.1) ((P.al = "wrap"), (P.ar = "wrap"), (P.look = "glare"));
  } else if (kind === "hands") {
    // it rears up tall, both paws high
    P.h += 26 * w;
    P.sy += 0.14 * w;
    P.sx -= 0.09 * w;
    P.lift = 0.4 * w;
    if (w > 0.1) ((P.al = "up"), (P.ar = "up"), (P.look = "glare"));
    if (w > 0.55) P.mouth = "grin";
  } else if (kind === "snuff") {
    // it looks up at the lantern and reaches a tendril toward it
    P.pitch -= 0.12 * w;
    P.sy += 0.09 * w;
    P.sx -= 0.05 * w;
    P.liftL = 0.2 * w;
    if (w > 0.1) P.al = "sweep";
    if (w > 0.5) P.look = "wide";
    if (w > 0.35) P.mouth = "o";
  } else if (kind === "curse") {
    P.gem = w;
    P.tail = 0.6 * w;
    P.pitch += 0.16 * w;
    if (w > 0.1) ((P.al = "point"), (P.look = "glare"));
  } else if (kind === "split") {
    // it shivers and wobbles before the ink divides
    P.shake = w * m;
    P.wob = 1 + 3 * w;
    P.sy += 0.1 * w;
    P.sx += 0.1 * w;
    P.look = "wide";
    P.mouth = "o";
    if (w > 0.1) ((P.al = "up"), (P.ar = "up"));
    P.alpha = 1 - 0.3 * w * m * (0.5 + 0.5 * Math.sin(c.clock * 31));
  } else if (kind === "pulse") {
    // eyes closed, the moon lifted high: gathering
    P.tail = w;
    P.moon = w;
    P.h -= 8 * w;
    P.sy -= 0.12 * w;
    P.sx += 0.08 * w;
    P.look = "closed";
    P.mouth = "flat";
    if (w > 0.1) ((P.al = "wrap"), (P.ar = "wrap"));
  }
  // the follow-through (none with reduced motion)
  if (!c.reduced) {
    if (cast === "lunge") {
      const k = after(age, 0.55);
      if (k > 0.05) {
        P.h += 6 * k;
        P.sy += 0.12 * k;
        P.sx -= 0.08 * k;
        P.pitch += 0.34 * k;
        P.al = "sweep";
        P.ar = "up";
        P.look = "glare";
        P.mouth = "grin";
      }
    } else if (cast === "hands") {
      const k = after(age, 0.45);
      if (k > 0.05) {
        P.h -= 10 * k;
        P.sy -= 0.2 * k;
        P.sx += 0.16 * k;
        P.al = P.ar = "slump";
        P.look = "glare";
        P.mouth = "grin";
      }
    } else if (cast === "snuff") {
      const k = after(age, 0.6);
      if (k > 0.05) {
        // it blows the lantern out
        P.pitch += 0.12 * k;
        P.sy -= 0.06 * k;
        P.look = "closed";
        P.mouth = "o";
      }
    } else if (cast === "curse") {
      const k = after(age, 0.7);
      P.gem = Math.max(P.gem, k);
      P.tail = Math.max(P.tail, 0.6 * k);
      if (k > 0.05) ((P.look = "glare"), (P.mouth = "grin"));
    } else if (cast === "split") {
      const k = after(age, 0.5);
      P.sy -= 0.18 * k;
      P.sx += 0.18 * k;
      if (k > 0.05) ((P.look = "glare"), (P.mouth = "grin"));
    } else if (cast === "pulse") {
      const k = after(age, 0.6);
      P.moon = Math.max(P.moon, 1.2 * k);
      P.tail = Math.max(P.tail, k);
      P.h += 18 * k;
      P.sy += 0.14 * k;
      if (k > 0.05) {
        P.look = "wide";
        P.mouth = "grin";
        P.al = P.ar = "up";
        P.lift = 0.3 * k;
      }
    }
    const roar = after(c.roarAge, 1.1);
    if (roar > 0.05) {
      // the night deepens: it surges up tall, the moon flares
      P.h += 26 * roar;
      P.sy += 0.2 * roar;
      P.sx -= 0.12 * roar;
      P.lift = 0.4 * roar;
      P.moon = Math.max(P.moon, 1.2 * roar);
      P.gem = Math.max(P.gem, roar);
      P.tail = Math.max(P.tail, 0.8 * roar);
      P.al = P.ar = "up";
      P.look = "glare";
      P.mouth = "grin";
    }
  }
  if (c.exposed && !c.stagger) {
    P.look = "wide";
    P.mouth = "o";
    P.core = 1;
    P.al = P.ar = "up";
    P.lift = 0.2;
    P.h -= 2;
  }
  if (c.stagger) {
    P.look = "dizzy";
    P.mouth = "wavy";
    P.core = 1;
    P.stars = 1;
    P.al = P.ar = "slump";
    P.h = 80;
    P.sy = 0.88;
    P.sx = 1.08;
    P.brot += c.reduced ? 0.06 : Math.sin(c.clock * 3.2) * 0.1;
    P.lean += c.reduced ? 0 : Math.sin(c.clock * 2.1) * 0.05;
  }
  if (showsHurt(c, P.look) && !c.dead && !c.reduced) {
    P.look = "hurt";
    P.mouth = "o";
  }
  if (c.hurt > 0.3 && !c.dead && !c.reduced) {
    P.brot -= 0.12 * c.hurt;
    P.sy -= 0.16 * c.hurt;
    P.sx += 0.14 * c.hurt;
    P.shake = Math.max(P.shake, 0.6 * c.hurt);
  }
  if (c.dead) {
    // dawn: it sighs, melts into a puddle and the puddle fades
    const a = c.reduced ? 3 : c.deadAge;
    P.melt = smooth(0.2, 2.2, a);
    P.alpha = 1 - smooth(2.6, 3.4, a);
    P.look = "closed";
    P.mouth = "wavy";
    P.al = P.ar = "slump";
    P.h = lerp(HOVER, 78, smooth(0, 1, a));
    P.core = 0;
    P.stars = 0;
    P.moonFlick = 1;
    P.blink = false;
  }
  // the jelly: squash and stretch out of phase, livelier each phase
  const wob = (0.022 + 0.008 * (c.phase - 1)) * P.wob * m * (1 - P.melt);
  P.sx += Math.sin(t * 3.3) * wob;
  P.sy -= Math.sin(t * 3.3) * wob;
  if (P.shake) P.brot += Math.sin(t * 41) * 0.05 * P.shake;
  if (P.blink && (P.look === "idle" || P.look === "glare")) P.look = "closed";
  return P;
}

/** Seconds a set of tongues takes to climb, stand and sink again. */
const BOIL = 2.8;
/** A set waiting its turn has drawn in to this size, behind the body. */
const SUNK = 0.5;
/**
 * The boiling ink that shows now: two sets by turns, each climbing out from
 * behind him and sinking back; one set, still, when nothing is to move. A new
 * chapter's rise as the last one's go down.
 */
function boiling(P: InkPose, clock: number, phase: number) {
  const turned = P.turned ?? 1;
  const chapters = [
    { of: phase, part: turned },
    ...(phase > 2 && turned < 0.99
      ? [{ of: phase - 1, part: 1 - turned }]
      : []),
  ];
  const up = (i: number) => {
    const u = (clock / BOIL + i / 2) % 1;
    return smooth(0, 0.3, u) * (1 - smooth(0.6, 0.95, u));
  };
  return chapters.flatMap(({ of, part }) =>
    (P.stir ? (["a", "b"] as const) : (["a"] as const)).map((set, i) => ({
      set,
      of,
      size: lerp(SUNK, 1, part * (P.stir ? up(i) : 1)),
    })),
  );
}

/** The facing shown (eight ways, with hysteresis) and the turn towards it. */
export function inkTurn(
  angle: number,
  previous: number | undefined,
  yaw: number,
  dt: number,
  snap: boolean,
) {
  const facing = nextFacing(angle, previous);
  const target = (facing * Math.PI) / 4;
  return { facing, yaw: snap ? target : turnToward(yaw, target, dt) };
}

// ════════════════════════ placing the images ════════════════════════
export interface Placement {
  key: string;
  piece: string;
  x: number;
  y: number;
  rot: number;
  /** Scale in rig units per atlas pixel already divided out: world px per piece rig unit. */
  sx: number;
  sy: number;
  alpha: number;
  z: number;
  glow?: boolean;
}
type Mat = [number, number, number, number, number, number];
const mul = (m: Mat, n: Mat): Mat => [
  m[0] * n[0] + m[2] * n[1],
  m[1] * n[0] + m[3] * n[1],
  m[0] * n[2] + m[2] * n[3],
  m[1] * n[2] + m[3] * n[3],
  m[0] * n[4] + m[2] * n[5] + m[4],
  m[1] * n[4] + m[3] * n[5] + m[5],
];
const T = (x: number, y: number): Mat => [1, 0, 0, 1, x, y];
const R = (a: number): Mat => [
  Math.cos(a),
  Math.sin(a),
  -Math.sin(a),
  Math.cos(a),
  0,
  0,
];
const S = (x: number, y = x): Mat => [x, 0, 0, y, 0, 0];
const pt = (m: Mat, x: number, y: number) => ({
  x: m[0] * x + m[2] * y + m[4],
  y: m[1] * x + m[3] * y + m[5],
});

const turnedAbout = (
  p: { x: number; y: number },
  turn: number,
  about: { x: number; y: number },
) => ({
  x: about.x + p.x * Math.cos(turn) - p.y * Math.sin(turn),
  y: about.y + p.x * Math.sin(turn) + p.y * Math.cos(turn),
});
/** From pixels off the floor spot to the rig's units. */
const floorUnits = (p: { x: number; y: number }) => ({
  x: p.x / INK_SCALE,
  y: p.y / INK_SCALE,
});

export interface InkLookOpts {
  facing: number;
  phase: number;
  clock: number;
  /** A copy: no idle drips (it must still look exactly alike otherwise). */
  cheap?: boolean;
  /** His copies are out: ink that runs does so alike on every body. */
  crowd?: boolean;
  /** Low graphics: with his copies out every body, he too, leaves off what only adorns it. */
  light?: boolean;
  /** Nothing moves (Reduce motion). */
  still?: boolean;
  /** The real one in light: the floor direction away from the light, and how strong. */
  shadow?: {
    dx: number;
    dy: number;
    alpha: number;
    /** How much of it is the mirrored one, 0 to 1 (shadow-side.ts); by the side his tail is on, if left out. */
    mirrored?: number;
  };
}
/**
 * Pose → every image's placement (world px, from the floor under the body),
 * and where its head, gem, eyes, mouth, moon and core are.
 */
export function inkPlacements(
  P: InkPose,
  o: InkLookOpts,
  build: InkBuild = TODAY,
) {
  const list: Placement[] = [];
  const F = FACING[o.facing] as { v: number; m: boolean },
    v = F.v,
    A = build.anchors[v];
  const phase = clamp(Math.round(o.phase), 1, 3);
  let order = 0;
  /** Place piece `name` with the matrix m, then translate/rotate/scale it. */
  const put = (
    key: string,
    name: string,
    m: Mat,
    x: number,
    y: number,
    z: number,
    opt: {
      rot?: number;
      sx?: number;
      sy?: number;
      alpha?: number;
      glow?: boolean;
      flip?: boolean;
    } = {},
  ) => {
    const alpha = (opt.alpha ?? 1) * P.alpha;
    if (alpha <= 0.01) return;
    // m · T(x, y) · R(rot) · S, worked out in place: every image of every
    // frame comes through here.
    const cos = Math.cos(opt.rot ?? 0),
      sin = Math.sin(opt.rot ?? 0),
      wide = (opt.flip ? -1 : 1) * (opt.sx ?? 1),
      tall = opt.sy ?? 1;
    const a = (m[0] * cos + m[2] * sin) * wide,
      b = (m[1] * cos + m[3] * sin) * wide,
      c = (m[2] * cos - m[0] * sin) * tall,
      d = (m[3] * cos - m[1] * sin) * tall;
    const sx = Math.hypot(a, b);
    list.push({
      key,
      piece: name,
      x: m[0] * x + m[2] * y + m[4],
      y: m[1] * x + m[3] * y + m[5],
      rot: Math.atan2(b, a),
      sx,
      sy: (a * d - b * c) / (sx || 1),
      alpha: clamp(alpha),
      z: z + order++ * 1e-4,
      glow: opt.glow,
    });
  };
  const W = S(INK_SCALE);
  // ── the floor: the puddle (every body), the melt, and the real one's shadow in lantern light ──
  const vessel = build.vessel;
  const ps =
    // A pot's pool keeps to its foot, however cross he is.
    (vessel ? 0.95 : 0.82 + 0.1 * phase) *
    (1 + (build.spread ?? 0.9) * P.melt) *
    (P.sx * 0.5 + 0.5);
  put("puddle", "puddle", W, 0, 0, -100, {
    sx: ps / 0.85,
    sy: ps / 0.85,
    // What is left of a cat in a pot spreads over its pool, then the pool goes.
    alpha:
      0.9 *
      (vessel ? 1 - smooth(0.93, 1, P.melt) : 1 - 0.6 * smooth(0.3, 1, P.melt)),
  });
  // 0 all the way out of its pot, 1 poured in and the lid on.
  const tuck = vessel ? clamp(P.tuck ?? 0) : 0;
  const mm = P.melt,
    tri = (a: number, b: number, c: number) =>
      mm <= a || mm >= c ? 0 : mm < b ? smooth(a, b, mm) : 1 - smooth(b, c, mm);
  // A cat in a pot pours itself into it: it never lies melting on the floor.
  if (!vessel) {
    put("melt1", "melt_1", W, 0, 5, -99, {
      sx: 1,
      sy: 1,
      alpha: tri(0.3, 0.42, 0.72),
    });
    put("melt2", "melt_2", W, 0, 5, -98.9, {
      sx: 1,
      sy: 1,
      alpha: tri(0.5, 0.72, 0.95),
    });
  }
  put("melt", "melt", W, 0, 3, -98.8, {
    sx: 1.06,
    sy: 1.06,
    alpha: smooth(0.82, 1, mm),
  });
  if (o.shadow && o.shadow.alpha > 0.01) {
    const { falls: a, aside } = shadowThrown(o.shadow, o.facing, build);
    const k = Math.hypot(Math.cos(a), 0.62 * Math.sin(a));
    // Falling away from us it needs more length to come out past him.
    const long = vessel ? 1 + 0.4 * Math.max(0, -Math.sin(a)) ** 2 : 1;
    const cast = (key: string, side: 1 | -1, share: number) =>
      put(key, "castShadow", W, 0, 6, -99.5, {
        rot: Math.atan2(0.62 * Math.sin(a), Math.cos(a)),
        sx: (vessel ? 1.35 : 1.25) * k * long,
        sy: side * (0.62 / k) * 1.1,
        alpha: o.shadow!.alpha * (1 - P.melt) * share,
      });
    const mirrored = o.shadow.mirrored ?? +(aside > 0);
    cast("shadow", 1, 1 - mirrored);
    cast("shadow-mirrored", -1, mirrored);
  }
  // ── the body's frame: up to its hover, leaning, mirrored for the far facings ──
  const tip = P.pitch * build.pitch[v] + P.brot;
  let m = mul(
    T(0, -(vessel ? HOVER : P.h) * INK_SCALE),
    R(vessel ? 0 : P.lean),
  );
  m = mul(m, S(INK_SCALE));
  if (F.m) m = mul(m, S(-1, 1));
  /** The pot's own frame: it hops and rocks, and never squashes. */
  let potted = m;
  if (vessel) {
    const about = (frame: Mat, y: number, turn: number) =>
      mul(mul(mul(frame, T(0, y)), R(turn)), T(0, -y));
    potted = about(
      mul(m, T(0, -(P.hop ?? 0))),
      build.baseY,
      (tip + P.lean) * ROCK + (P.tilt ?? 0),
    );
    m = about(potted, vessel.rimY, (tip + P.lean) * (1 - ROCK));
  } else m = mul(mul(m, T(0, P.bdy)), R(tip));
  const fwd = P.pitch * (1 - build.pitch[v]);
  const melt = P.melt,
    sm = vessel ? 0 : Math.min(melt, 0.45);
  // What it squashes down to: its lowest point, or its pot's rim.
  const baseY = vessel?.rimY ?? build.baseY;
  /** As narrow as the pot's mouth, on his way in: his face with him. */
  const slim = 1 - POURED.narrower * smooth(...GOES_IN.narrows, tuck);
  const sx = P.sx * (1 + 0.5 * sm) * slim,
    sy =
      P.sy *
      (1 - POURED.shorter * tuck) *
      (1 - Math.abs(fwd) * 0.14) *
      (1 - 0.6 * sm) *
      (vessel ? 1 + (P.h - HOVER) * STRETCH : 1);
  /** How far it has slid down inside its pot. */
  const sunk =
      (POURED.down * Math.max(0, tuck - GOES_IN.down)) / (1 - GOES_IN.down),
    pawsIn = smooth(...GOES_IN.paws, tuck),
    pawSize = 1 - 0.8 * pawsIn;
  const squashed = (q: { x: number; y: number }) => ({
    x: q.x * sx,
    y: baseY + (q.y - baseY) * sy,
  });
  const sq = (q: { x: number; y: number }) => {
    const { x, y } = squashed(q);
    return { x, y: y + sunk };
  };
  const solid = vessel
      ? 1 - smooth(0.82, 1, tuck)
      : clamp(1 - smooth(0.3, 0.42, melt)),
    // His tail, ears and whiskers are pulled in: they shrink, never see-through.
    pulled = 1 - smooth(...GOES_IN.pulls, tuck),
    outside = pulled ? solid : 0;
  const out: {
    head: { x: number; y: number };
    body: { x: number; y: number };
    base: { x: number; y: number };
    core: { x: number; y: number };
    moon: { x: number; y: number };
    gem?: { x: number; y: number };
    mouth?: { x: number; y: number };
    /** From behind: where what leaves its gem and mouth comes out past it. */
    past?: { gem: { x: number; y: number }; mouth: { x: number; y: number } };
    eyes: { x: number; y: number }[];
    moonGlow: number;
    paw: { x: number; y: number };
    paws: { x: number; y: number }[];
  } = {
    head: pt(m, 0, build.headY),
    body: pt(m, 0, 0),
    base: pt(m, A.base.x, A.base.y),
    core: pt(m, 0, 0),
    moon: pt(m, 0, 0),
    eyes: [],
    moonGlow: 0,
    paw: pt(m, 0, 0),
    paws: [],
  };
  // the tail with its crescent, and the crescent's own light (it flickers on the real one only)
  const tr =
    (P.tail * 0.42 +
      Math.sin(P.t * 1.6) * 0.07 * (P.melt ? 0 : 1) -
      0.95 * (vessel ? 0 : melt)) *
    build.tailSign[v];
  const drawnIn = (1 - 0.85 * tuck) * pulled,
    // Out over the rim, wherever the rest of it is.
    tp = squashed(A.tail),
    te = {
      x: (A.tailEnd.x - A.tail.x) * drawnIn,
      y: (A.tailEnd.y - A.tail.y) * drawnIn,
    };
  const ca = Math.cos(tr),
    sa = Math.sin(tr);
  const moonAt = {
    x: tp.x + te.x * ca - te.y * sa,
    y: tp.y + te.x * sa + te.y * ca,
  };
  // from the side and from ¾ behind, the tail reads best leaving from behind the body: only its swing and crescent show past the outline
  const tz = build.tailBehind[v] ? -999 : Math.min(A.tailZ, A.moonZ);
  put("tail", `tail_${v}`, m, tp.x, tp.y, tz, {
    rot: tr,
    sx: drawnIn,
    sy: drawnIn,
    alpha: outside,
  });
  const hot =
    (MOON_BY_PHASE[phase] + 0.4 * P.moon) * P.moonFlick * outside * pulled;
  put("moon", "moonHot", m, moonAt.x, moonAt.y, tz + 0.01, {
    rot: tr,
    sx: build.moonScale,
    sy: build.moonScale,
    alpha: Math.min(1, hot),
    glow: true,
  });
  const cj = {
    x: -build.moonJoin.x * build.moonScale,
    y: -build.moonJoin.y * build.moonScale,
  };
  out.moon = pt(
    m,
    moonAt.x + cj.x * ca - cj.y * sa,
    moonAt.y + cj.x * sa + cj.y * ca,
  );
  out.moonGlow = hot;
  const pawRuns: { key: string; at: { x: number; y: number }; z: number }[] =
    [];
  // the paws
  for (const side of ["L", "R"] as const) {
    const pose = side === "L" ? P.al : P.ar,
      sh = sq(side === "L" ? A.shL : A.shR);
    const mirror = (v === 0 || v === 4) && side === "R";
    // from the side, a raised paw lifting further would swing across the face
    const rot =
      ((P.lift + (side === "L" ? P.liftL : P.liftR)) * (v === 2 ? 0.1 : 0.6) +
        (side === "L" ? P.floatL : P.floatR)) *
      build.armSign[v][side];
    const st =
      build.armStates(pose) > 1 && (side === "L" ? P.flutL : P.flutR) ? 1 : 0;
    put(
      "paw" + side,
      `arm_${v}_${mirror ? "L" : side}_${pose}_${st}`,
      m,
      sh.x,
      sh.y,
      // in profile the near paw at rest tucks against the body (a stub otherwise)
      build.tuckedPaw && v === 2 && side === "R" && pose === "rest"
        ? -500
        : pawsIn === 1
          ? // In over the rim: behind the pot's front from here on.
            Math.min(build.armDepth[v][side + pose], POURED.front - 0.1)
          : build.armDepth[v][side + pose],
      { rot, flip: mirror, alpha: outside, sx: pawSize, sy: pawSize },
    );
    const reach = build.reach(v, side, pose),
      tip = turnedAbout(
        { x: reach.x * pawSize, y: reach.y * pawSize },
        rot,
        sh,
      );
    // where its left paw's tip is (the snuff's tendril grows out of it)
    const paw = pt(m, tip.x, tip.y);
    out.paws.push(paw);
    if (side === "L") out.paw = paw;
    if (pose === "rest")
      pawRuns.push({
        key: `paw${side}`,
        at: tip,
        z: build.armDepth[v][side + pose] + 0.02,
      });
  }
  // the body (ears, gloss and rim baked in), the phase's dark, the hanging drips as one strip
  const bm = mul(mul(mul(m, T(0, baseY + sunk)), S(sx, sy)), T(0, -baseY));
  const turned = P.turned ?? 1,
    // Not until the chapter's dark has come all the way in.
    deepened = turned < 1 ? null : build.deepened?.(v, phase);
  put("body", deepened ?? `body_${v}`, bm, 0, 0, 0, { alpha: solid });
  if (vessel) {
    // A new chapter's cracks come in over the last one's glaze.
    const later = turned < 1 && phase > 1;
    if (later) put("potWas", vessel.piece(v, phase - 1), potted, 0, 0, -0.3);
    put("pot", vessel.piece(v, phase), potted, 0, 0, -0.299, {
      alpha: later ? turned : 1,
    });
    // On its way in the pot's own front hides it, and its ink off the rim.
    put("potFront", vessel.front(v, phase), potted, 0, 0, POURED.front, {
      alpha: tuck > GOES_IN.down ? 1 : 0,
    });
    const { lid } = vessel,
      on = smooth(0.6, 1, tuck),
      off = P.lid ?? { x: 0, y: 0, turn: 0 },
      worn = sq(lid.worn[v]);
    worn.x += off.x;
    worn.y += off.y;
    put(
      "lid",
      lid.piece(v),
      m,
      lerp(worn.x, lid.shut[v].x, on),
      lerp(worn.y, lid.shut[v].y, on) - 9 * (P.smoke ?? 0),
      on || off.over ? POURED.front + 0.1 : lid.overEars[v] ? 0.0045 : 0.0025,
      {
        rot: lerp(off.turn, lid.level[v], on),
        sx: lerp(1, lid.shutSize, on),
        sy: lerp(1, lid.shutSize, on),
      },
    );
    // What it has swallowed smokes out from under its lid.
    const smoke = P.smoke ?? 0;
    for (const side of [-1, 1])
      put(
        side < 0 ? "smokeL" : "smokeR",
        "smoke",
        m,
        worn.x + side * (42 + 16 * smoke),
        worn.y - 4 - 12 * smoke,
        0.004,
        {
          flip: side < 0,
          sx: 0.6 + 0.5 * smoke,
          sy: 0.6 + 0.5 * smoke,
          alpha: smoke,
        },
      );
  }
  // the loose pieces (ears): each turns on its own joint, a moment behind the body
  for (const [i, j] of build.joints.entries()) {
    const piece = j.piece(v);
    if (!piece) continue;
    const at = pt(S(sx, sy), j.at[v].x, j.at[v].y - baseY),
      twitch = Math.max(0, Math.sin(P.t * 1.3 + i * 2.6) - 0.93) * 14;
    put(
      j.key,
      piece,
      m,
      at.x,
      at.y + baseY + sunk,
      j.behind[v] ? -0.5 : 0.003,
      {
        rot:
          j.sway * twitch -
          j.give * (P.brot + P.pitch * build.pitch[v]) +
          (j.laid?.[v].turn ?? 0) * (P.ears ?? 0),
        sx: pulled,
        sy: (1 - (j.laid?.[v].short ?? 0) * (P.ears ?? 0)) * pulled,
        alpha: outside,
      },
    );
  }
  const deep =
    deepened || build.evenInk
      ? 0
      : lerp(DEEP_BY_PHASE[phase - 1], DEEP_BY_PHASE[phase], turned);
  if (deep > 0.01)
    put("deep", `deep_${v}`, bm, 0, 0, 0.001, { alpha: deep * solid });
  if (!o.cheap && !build.runs)
    put("hangs", `hangs_${v}_${phase}`, bm, 0, 0, 0.002, { alpha: solid });
  if (build.temper && phase >= 2 && !(o.light && o.crowd)) {
    const well = build.temper.well[v];
    boiling(P, o.clock, phase).forEach(({ set, of, size }) => {
      if (size > SUNK + 0.01)
        put(
          `boil${of}${set}`,
          `boil_${v}_${of}${set}`,
          bm,
          well.x * (1 - size),
          well.y * (1 - size),
          -0.6,
          { sx: size, sy: size, alpha: solid },
        );
    });
  }
  // Not off every copy: with them all out the raid is at its heaviest.
  if (build.temper && P.stir && !o.crowd)
    for (const r of build.temper.risers(v, phase)) {
      const now = risen(r, o.clock);
      if (!now) continue;
      put(
        r.key,
        r.piece,
        bm,
        r.from.x + now.x,
        r.from.y + now.y,
        r.glow ? 2 : -0.55,
        {
          sx: now.size,
          sy: now.size,
          alpha: now.alpha * turned * solid,
          glow: r.glow,
        },
      );
    }
  out.base = pt(vessel ? potted : bm, A.base.x, A.base.y);
  out.body = pt(bm, 0, 0);
  out.head = pt(bm, 0, build.headY);
  // the face: one rigid group (eyes with blush and gem, and the mouth), moved with the squash, never squashed
  if (v <= 2 && outside > 0.05) {
    const dy = sq({ x: 0, y: build.eyeLine }).y - build.eyeLine;
    put("eyes", `eyes_${v}_${P.look}`, m, 0, dy, 1, {
      alpha: outside,
      sx: slim,
    });
    put("mouth", `mouth_${v}_${P.mouth}`, m, 0, dy, 1.01, {
      alpha: outside,
      sx: slim,
    });
    out.eyes = build.eyes[v].map((e) => pt(m, e.x, e.y + dy));
    out.gem = pt(m, build.gem[v].x, build.gem[v].y + dy);
    out.mouth = pt(m, build.mouth[v].x, build.mouth[v].y + 4 + dy);
  }
  // Seen from every side, so its glow is too.
  if (build.castsFrom === "moon") out.gem = out.moon;
  const past = build.past?.[v];
  if (past)
    out.past = {
      gem: pt(bm, past.gem.x, past.gem.y),
      mouth: pt(bm, past.mouth.x, past.mouth.y),
    };
  // the core, found or staggered: a gleam low on the belly
  // The core of a cat in a pot shows through the pot's front.
  const inside = vessel ? potted : m,
    cc = vessel ? A.core : sq(A.core);
  out.core = pt(inside, cc.x, cc.y);
  if (P.core > 0.02) {
    const f = P.core < 0.4 ? 0 : P.core < 0.8 ? 1 : 2;
    const pulse = 0.6 * (1 + Math.sin(P.t * 5) * 0.04);
    put("core", `core_${f}`, inside, cc.x, cc.y, 1.2, {
      alpha: Math.min(1, P.core * 1.6) * solid,
      sx: pulse,
      sy: pulse,
    });
  }
  // It stops running as he melts.
  const runs = 1 - smooth(0, 0.12, Math.max(P.melt, tuck));
  if (build.runs && runs)
    for (const run of runsNow(build.runs, {
      view: v,
      phase,
      crowd: o.crowd,
      hem: (p) => floorUnits(pt(bm, p.x, p.y)),
      rest: (p) => floorUnits(pt(m, p.x, p.y)),
      tail: {
        key: "tail",
        at: turnedAbout(build.runs.tail[v], tr, tp),
        z: tz + 0.02,
      },
      paws: pawRuns,
    }))
      for (const s of running(run, o.clock, phase, o.still))
        put(s.key, s.piece, W, s.x, s.y, s.z, {
          sx: s.size,
          sy: s.size,
          alpha: s.alpha * runs,
        });
  // falling drips: one looping frame stretched to the gap (the real one only)
  if (!build.runs && !o.cheap && !P.melt && P.alpha > 0.3) {
    const n = [2, 2, 3, 5][phase];
    const f = Math.floor(o.clock * 0.75 * DRIP_FRAMES) % DRIP_FRAMES;
    const top = out.base.y + 4 * INK_SCALE,
      gap = Math.max(4, -2 - top);
    put(
      "drips",
      `drips_${n}_${f}`,
      W,
      out.base.x / INK_SCALE,
      top / INK_SCALE,
      0.5,
      {
        sy: gap / (DRIP_L * INK_SCALE),
      },
    );
  }
  // glows (additive): the moon, the gem while casting, the open core
  put(
    "moonGlow",
    "glow_gold",
    W,
    out.moon.x / INK_SCALE,
    out.moon.y / INK_SCALE,
    2,
    {
      sx: (18 + 14 * hot) / 32 / 0.85,
      sy: (18 + 14 * hot) / 32 / 0.85,
      alpha: 0.5 * Math.min(1, hot),
      glow: true,
    },
  );
  if (P.gem > 0.05 && out.gem)
    put(
      "gemGlow",
      "glow_amber",
      W,
      out.gem.x / INK_SCALE,
      out.gem.y / INK_SCALE,
      2,
      {
        sx: 17 / 32 / 0.85,
        sy: 17 / 32 / 0.85,
        alpha: P.gem * 0.9,
        glow: true,
      },
    );
  if (P.core > 0.05)
    put(
      "coreGlow",
      "glow_gold",
      W,
      out.core.x / INK_SCALE,
      out.core.y / INK_SCALE,
      2,
      {
        sx: 22 / 32 / 0.85,
        sy: 22 / 32 / 0.85,
        alpha: P.core * 0.6,
        glow: true,
      },
    );
  if (P.stars > 0.5)
    for (let i = 0; i < 3; i++) {
      const a = P.t * 3 + (i * TAU) / 3;
      put(
        "star" + i,
        "star",
        W,
        out.head.x / INK_SCALE + Math.cos(a) * 54,
        out.head.y / INK_SCALE - 68 + Math.sin(a) * 12,
        3,
        { rot: a },
      );
    }
  return { placements: list, ...out, view: v, mirrored: F.m };
}

// ════════════════════════ the atlas ════════════════════════
export interface InkFrame {
  x: number;
  y: number;
  w: number;
  h: number;
  q: number;
  ox: number;
  oy: number;
}
export interface InkAtlas {
  canvas: HTMLCanvasElement;
  frames: Record<string, InkFrame>;
  bytes: number;
}
/** Paint every piece into one canvas (fixed density: it never follows the screen's pixel ratio). */
export function paintInkAtlas(): InkAtlas {
  return buildInkAtlas(1) as InkAtlas;
}

/** Draw placements onto a canvas (the briefing diagram, the splash art). */
export function drawPlacements(
  ctx: CanvasRenderingContext2D,
  atlas: InkAtlas,
  placements: Placement[],
  x: number,
  y: number,
  k = 1,
) {
  for (const p of [...placements].sort((a, b) => a.z - b.z)) {
    const f = atlas.frames[p.piece];
    if (!f) continue;
    ctx.save();
    ctx.globalAlpha = clamp(p.alpha);
    if (p.glow) ctx.globalCompositeOperation = "lighter";
    ctx.translate(x + p.x * k, y + p.y * k);
    ctx.rotate(p.rot);
    ctx.scale((p.sx * k) / f.q, (p.sy * k) / f.q);
    ctx.drawImage(
      atlas.canvas,
      f.x,
      f.y,
      f.w,
      f.h,
      -f.ox * f.q,
      -f.oy * f.q,
      f.w,
      f.h,
    );
    ctx.restore();
  }
}

let guideUrls: Partial<Record<"calm" | "exposed", string>> = {};
/** Pieces painted for the guide (tests count them: never the whole atlas). */
export const inkGuideStats = { pieces: 0 };
const guideCue = (exposed: boolean): InkCue => ({
  clock: 0,
  phase: 1,
  reduced: true,
  windup: 0,
  castAge: 99,
  stagger: false,
  exposed,
  hurt: 0,
  dead: false,
  deadAge: 0,
  roarAge: 99,
  flicker: false,
});
/**
 * Inkpurr as an image URL for the briefing diagrams (drawn once per look),
 * at three-quarter; `exposed` opens its core. Empty outside a browser. With
 * `paint` false it only answers what is known: the briefing paints later,
 * off its render (raid-guide-sprites.ts).
 */
export function inkGuideImage(exposed = false, paint = true) {
  const width = 300,
    height = 260,
    k = 1.35,
    cx = 150,
    cy = 236;
  const key = exposed ? "exposed" : "calm";
  const placed = inkPlacements(inkPose(guideCue(exposed)), {
    facing: 1,
    phase: 1,
    clock: 0,
  });
  if (
    paint &&
    !guideUrls[key] &&
    typeof document !== "undefined" &&
    typeof document.createElement === "function"
  ) {
    try {
      // the battle atlas if it is still in memory, else only this pose's pieces
      const battle = paintedInkAtlas() as InkAtlas | undefined;
      const names = new Set(placed.placements.map((p) => p.piece));
      if (!battle) inkGuideStats.pieces += names.size;
      const sheet = battle ?? (buildInkPieces(names) as InkAtlas);
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext(
        "2d",
        battle ? undefined : { willReadFrequently: true },
      );
      if (ctx) {
        drawPlacements(ctx, sheet, placed.placements, cx, cy, k);
        guideUrls[key] = canvas.toDataURL("image/png");
      }
    } catch {
      /* No drawing surface: the diagram shows no picture. */
    }
  }
  // the crop around it, and where the core sits
  const top = cy + (placed.moon.y - 30) * k,
    bottom = cy + 14 * k;
  const left = cx - 112 * k * INK_SCALE * 1.3,
    right = cx + 112 * k * INK_SCALE * 1.3;
  const cl = (val: number, hi: number) => Math.max(0, Math.min(hi, val));
  return {
    url: guideUrls[key] ?? "",
    width,
    height,
    crop: [
      cl(left, width),
      cl(top, height),
      cl(right, width) - cl(left, width),
      cl(bottom, height) - cl(top, height),
    ] as const,
    core: [cx + placed.core.x * k, cy + placed.core.y * k] as const,
  };
}
/** Which drawn view and mirror a facing uses (tests). */
export const inkView = (facing: number) =>
  FACING[facing] as { v: number; m: boolean };
export { makeView, SH };
