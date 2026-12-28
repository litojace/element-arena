/**
 * Tidelotl, the axolotl that is Tidewyrm's look: the pieces it is drawn
 * from, the pose for each battle state, and where every piece goes in a
 * frame. Pure (no Phaser): boss-tidelotl-rig.ts paints the pieces once into
 * an atlas and places images from tidelotlPlacements every frame.
 *
 * Eight facings come from five drawn views (front, front-¾, side, back-¾,
 * back) and three mirrors. A spin (the Undertow, the tail sweep) turns
 * through the facings smoothly: the facing it is leaving is drawn whole and
 * the next fades in over it.
 */
import { showsHurt, type HurtCue } from "./boss-life/hurt";
import {
  ATTACH,
  BODY,
  CP,
  SP,
  VEIL,
  EYES,
  EXPRS,
  HEAD,
  MOUTHS,
  MOUTHS as MOUTH_LIST,
  TAIL_POSE,
  VIEW_YAW,
  clamp,
  ease,
  lerp,
  paintBody,
  paintEye,
  paintFoamClump,
  paintFoamLace,
  paintRipple,
  paintVeil,
  paintWake,
  paintGill,
  paintHead,
  paintLeg,
  paintMouth,
  paintPearl,
  paintShadow,
  paintSwirl,
  paintTail,
  type Ctx,
  type Expr,
  type LegPose,
  type Mouth,
  paintingDensity,
  paintingLook,
  paintingPhase,
  paintCrown,
  type LotlLookId,
} from "./boss-tidelotl-paint";
import {
  moved as T,
  mul,
  scaled as S,
  turned as R,
  type Affine as M,
} from "./boss-redesign/kit/affine";
import { risen } from "./boss-redesign/kit/riser";
import type { KingAct } from "./boss-redesign/tidelotl-castle/motion";
import {
  legDepth,
  TODAY,
  type LotlBuild,
  type LotlOwnBody,
  type LotlGill,
  type LotlSide,
} from "./boss-redesign/tidelotl/skeleton";
export type { LotlLookId } from "./boss-tidelotl-paint";

void MOUTH_LIST;
/** Rig px → world px. */
export const LOTL_SCALE = 0.86;
/** Facing 0..7 (45° steps, 0 = towards the camera, 2 = screen right) → drawn view + mirror. */
export const FACING = [
  { v: 0, m: false },
  { v: 1, m: false },
  { v: 2, m: false },
  { v: 3, m: false },
  { v: 4, m: false },
  { v: 3, m: true },
  { v: 2, m: true },
  { v: 1, m: true },
];

// ── the pieces ──
export interface LotlPiece {
  name: string;
  /** Rig-px box the painter draws in, around the piece's origin. */
  box: [number, number, number, number];
  /** Atlas px per rig px: fixed, never following the device's pixel ratio. */
  q: number;
  /** Its colours follow the phase (head, body, legs, tail). */
  skin: boolean;
  outline: boolean;
  line: number;
  lineColor?: string;
  paint: (ctx: Ctx) => void;
}
/**
 * Atlas px per rig px by part. At LOTL_SCALE on a 2× screen one rig px is
 * about 1.5 device px when the camera is close: the face sits above that,
 * the head about at it, gills, body and tail a little below it.
 */
const QUAL = {
  head: 1.45,
  eye: 2.0,
  mouth: 1.8,
  pearl: 2.0,
  gill: 1.25,
  body: 1.2,
  leg: 1.35,
  tail: 1.0,
  fx: 1.0,
};
/** Foam clump and lace drawings (each a few seeds). */
const FOAM_KINDS = 3;
const LEGS_F: LegPose[] = ["stand", "paddle", "splay", "up"];
const LEGS_B: LegPose[] = ["stand", "paddle", "splay"];
/** Every piece, main and skin (Ascendant Tidelotl adds its crown's two halves). */
export function tidelotlPieces(look: LotlLookId = "raid"): LotlPiece[] {
  const out: LotlPiece[] = [];
  const add = (
    p: Omit<LotlPiece, "outline" | "line" | "skin"> & Partial<LotlPiece>,
  ) => out.push({ outline: true, line: 1.6, skin: false, ...p });
  for (let v = 0; v < 5; v++) {
    add({
      name: `body_${v}`,
      box: [-110, -95, 110, 95],
      q: QUAL.body,
      skin: true,
      // from behind the rump melts into the head: no hard outline
      outline: v < 3,
      line: 1.8,
      paint: (c) => paintBody(c, { v }),
    });
    add({
      name: `head_${v}`,
      box: [-110, -100, 110, 100],
      q: QUAL.head,
      skin: true,
      line: 2,
      paint: (c) => paintHead(c, { v }),
    });
    for (const e of EYES[v])
      for (const x of e.peek ? (["idle"] as Expr[]) : EXPRS)
        add({
          name: `eye_${v}_${e.id}_${x}`,
          box: [-105, -60, 105, 60],
          q: QUAL.eye,
          outline: false,
          paint: (c) => paintEye(c, { v, id: e.id, expr: x }),
        });
    if (v < 4)
      for (const m of MOUTHS)
        add({
          name: `mouth_${v}_${m}`,
          box: [-105, -10, 105, 90],
          q: QUAL.mouth,
          outline: false,
          paint: (c) => paintMouth(c, { v, mouth: m }),
        });
    if (v < 3)
      add({
        name: `pearl_${v}`,
        box: [-100, -100, 100, 100],
        q: QUAL.pearl,
        line: 1,
        lineColor: "rgba(120,40,80,0.6)",
        paint: (c) => paintPearl(c, { v }),
      });
    for (const side of ["L", "R"] as const) {
      if ((v === 0 || v === 4) && side === "R") continue;
      for (let i = 0; i < 3; i++)
        for (const lit of [0, 1])
          add({
            name: `gill_${v}_${side}_${i}_${lit}`,
            box: [-120, -120, 120, 120],
            q: QUAL.gill,
            outline: false,
            paint: (c) => paintGill(c, { v, side, i, lit }),
          });
      for (const fb of ["F", "B"] as const)
        for (const pose of fb === "F" ? LEGS_F : LEGS_B)
          add({
            name: `leg_${v}_${side}_${fb}_${pose}`,
            box: [-70, -70, 70, 70],
            q: QUAL.leg,
            skin: true,
            line: 1.4,
            paint: (c) => paintLeg(c, { v, side, fb, pose }),
          });
    }
    if (look === "ascendant")
      for (const front of [false, true])
        add({
          name: `crown${front ? "F" : "B"}_${v}`,
          box: [-110, -130, 110, 30],
          q: QUAL.head,
          outline: false,
          paint: (c) => paintCrown(c, { v, front }),
        });
    for (const pose of Object.keys(TAIL_POSE))
      if (pose !== "restB" || v >= 3)
        add({
          name: `tail_${v}_${pose}`,
          box: [-200, -150, 200, 150],
          q: QUAL.tail,
          skin: true,
          line: 1.4,
          lineColor: "rgba(10,70,84,0.8)",
          paint: (c) => paintTail(c, { v, pose }),
        });
  }
  // the water round the body (boss-tidelotl-paint.ts, "the water round the body")
  add({
    name: "veil",
    box: [-70, -6, 70, 32],
    q: 1.5,
    outline: false,
    paint: (c) => paintVeil(c),
  });
  for (let i = 0; i < FOAM_KINDS; i++) {
    add({
      name: `foam${i}`,
      box: [-12, -7, 12, 8],
      q: 1.6,
      outline: false,
      paint: (c) => paintFoamClump(c, { seed: i }),
    });
    add({
      name: `lace${i}`,
      box: [-16, -5, 16, 5],
      q: 1.5,
      outline: false,
      paint: (c) => paintFoamLace(c, { seed: i }),
    });
  }
  for (const front of [0, 1])
    add({
      name: front ? "rippleFront" : "rippleBack",
      box: front ? [-104, -4, 104, 54] : [-104, -54, 104, 4],
      q: 1,
      outline: false,
      paint: (c) => paintRipple(c, { front }),
    });
  add({
    name: "wake",
    box: [-92, -38, 6, 38],
    q: 1,
    outline: false,
    paint: (c) => paintWake(c),
  });
  add({
    name: "swirl",
    box: [-54, -30, 54, 8],
    q: QUAL.fx,
    outline: false,
    paint: (c) => paintSwirl(c),
  });
  add({
    name: "shadow",
    box: [-62, -26, 62, 26],
    q: 0.8,
    outline: false,
    paint: (c) => paintShadow(c, { deep: 0 }),
  });
  add({
    name: "deep",
    box: [-62, -26, 62, 26],
    q: 0.8,
    outline: false,
    paint: (c) => paintShadow(c, { deep: 1 }),
  });
  return out;
}

// ── the pose for a battle state ──
const VIEW_LEN = [0.95, 1.18, 1.4, 1.18, 0.95];

/** A fish out of water: it hops off its belly, lands and squashes; `amount` 0–1. */
function flop(P: LotlPose, clock: number, amount: number) {
  if (!amount) return;
  const cc = (clock % 0.7) / 0.7,
    hop = Math.sin(Math.min(1, cc / 0.55) * Math.PI) * amount,
    land = cc > 0.55 ? Math.sin(((cc - 0.55) / 0.45) * Math.PI) * amount : 0;
  P.h += hop * 14;
  P.sy *= 1 + hop * 0.08 - land * 0.1;
  P.sx *= 1 - hop * 0.05 + land * 0.08;
  P.brot += Math.sin(clock * 4.5) * 0.08 * amount;
  P.trot += Math.sin(clock * 9) * 0.25 * amount;
  P.hrot += Math.sin(clock * 3.3) * 0.1 * amount;
}

// ── the pose for a battle state ──
export interface LotlCue extends HurtCue {
  clock: number;
  phase: number;
  reduced: boolean;
  /** The attack being wound up (its warning), 0–1 through the windup. */
  windKind?: string;
  windup: number;
  /** The last attack cast, and seconds since. */
  castKind?: string;
  castAge: number;
  stranded: boolean;
  /** Left on the sand with no sea (story chapter 2): floppy, not dizzy, no weak point. */
  beached?: boolean;
  stagger: boolean;
  dead: boolean;
  /** 0–1 out of the water after surfacing. */
  rise: number;
  /** 0–1 under the water while diving (before only its shadow shows). */
  dive?: number;
  /** Seconds since it went to dive, while it is under, and since it came up. */
  underAge?: number;
  upAge?: number;
  /** A redesign's with Reduce motion: it stays still and fades (0–1) as it dives and comes up. */
  seen?: number;
  /** 0–1 sunk after dying. */
  deathSink: number;
  /** Seconds since a new phase began, large when long past. */
  roarAge: number;
  /** Full effects: the moving extras of a redesign's anger (fx-engine.ts). */
  lavish?: boolean;
}
export interface LotlPose {
  /** Body centre above the water or the sand (rig px). */
  h: number;
  sx: number;
  sy: number;
  lean: number;
  brot: number;
  hrot: number;
  hdy: number;
  legF: LegPose;
  legB: LegPose;
  tail: string;
  trot: number;
  expr: Expr | "annoyed" | "furious";
  mouth: Mouth | "pout" | "snarl" | "roar";
  puff: number;
  flare: number;
  droop: number;
  gillAmp: number;
  pearl: number;
  exposed: number;
  stars: number;
  alpha: number;
  /** A redesign's, going under or coming up (0–1): what is under fades with its depth. */
  sunk?: number;
  /** Seconds, for the gills' wave and the bob. */
  clock: number;
  /** A redesign's anger: how far in its chapter's look is, and whether it stirs (0–1). */
  turned?: number;
  stir?: number;
  /** A redesign's gilded one wears gold of its own. */
  gilt?: boolean;
  /** A redesign's, once defeated: it holds a pose of its own. */
  beaten?: boolean;
  /** How fast it is going, 0 to 1 (its rig knows). */
  pace?: number;
  /** The crab king's own act. */
  king?: KingAct;
}
const after = (age: number, dur: number) =>
  age < 0 || age > dur ? 0 : Math.sin((age / dur) * Math.PI);
const NUM = [
  "h",
  "sx",
  "sy",
  "lean",
  "brot",
  "hrot",
  "hdy",
  "trot",
  "puff",
  "flare",
  "droop",
  "gillAmp",
  "pearl",
  "exposed",
  "stars",
] as const;
/** Ease the numbers of P towards o by t; names switch once t passes `at`. */
function toward(P: LotlPose, o: Partial<LotlPose>, t: number, at = 0.35) {
  if (t <= 0) return;
  for (const k of NUM)
    if (o[k] !== undefined) P[k] = lerp(P[k], o[k] as number, t);
  if (t >= at) {
    if (o.legF) P.legF = o.legF;
    if (o.legB) P.legB = o.legB;
    if (o.tail) P.tail = o.tail;
    if (o.expr) P.expr = o.expr;
    if (o.mouth) P.mouth = o.mouth;
  }
}
export function tidelotlIdle(clock = 0, reduced = false): LotlPose {
  return {
    h: 20,
    sx: 1,
    sy: 1,
    lean: 0,
    brot: 0,
    hrot: 0,
    hdy: 0,
    legF: "paddle",
    legB: "paddle",
    tail: "rest",
    trot: 0,
    expr: "idle",
    mouth: "smile",
    puff: 0,
    flare: 0,
    droop: 0,
    gillAmp: 1,
    pearl: 0.35,
    exposed: 0,
    stars: 0,
    alpha: 1,
    clock: reduced ? 0.3 : clock,
  };
}
export function tidelotlPose(c: LotlCue): LotlPose {
  const m = c.reduced ? 0 : 1,
    clock = c.reduced ? 0.3 : c.clock;
  const P = tidelotlIdle(clock, c.reduced);
  const w = clamp(c.windup),
    k = c.windKind;
  if (k === "wave")
    toward(
      P,
      {
        h: 52,
        sy: 1.12,
        sx: 0.92,
        flare: 1,
        hdy: -8,
        legF: "up",
        tail: "up",
        expr: "smug",
        mouth: w > 0.7 ? "open" : "grin",
      },
      w,
      0.15,
    );
  else if (k === "bubbles")
    toward(
      P,
      { puff: 1.2, hdy: -6, h: 26, sy: 1.06, expr: "smug", mouth: "o" },
      w,
      0.1,
    );
  else if (k === "hightide")
    toward(
      P,
      {
        h: 58,
        sy: 1.14,
        sx: 0.92,
        flare: 1,
        hdy: -12,
        pearl: 1,
        legF: "up",
        tail: "up",
        expr: w < 0.3 ? "closed" : "glare",
        mouth: "open",
      },
      w,
      0.15,
    );
  else if (k === "undertow")
    toward(
      P,
      {
        h: 14,
        flare: 0.5,
        gillAmp: 2,
        tail: "out",
        expr: "glare",
        mouth: "open",
      },
      w,
      0.2,
    );
  else if (k === "prison")
    toward(
      P,
      { puff: 1.3, h: 28, hdy: -4, sy: 1.08, expr: "smug", mouth: "o" },
      w,
      0.1,
    );
  if (k && k !== "slam") P.pearl = Math.max(P.pearl, 0.35 + 0.4 * w);
  // the follow-through of a cast (skipped with reduced motion)
  if (!c.reduced && c.castKind) {
    const a = c.castAge;
    if (c.castKind === "wave" || c.castKind === "hightide") {
      const s = after(a, 0.5);
      toward(
        P,
        {
          h: 22,
          sy: 0.82,
          sx: 1.18,
          trot: 0.3,
          hdy: 6,
          expr: "glare",
          mouth: "grin",
        },
        s,
        0.05,
      );
      if (c.castKind === "hightide" && a > 0.5 && a < 5)
        toward(P, { h: 34, expr: "smug", mouth: "smirk", flare: 0.3 }, 1);
    } else if (c.castKind === "bubbles" && a < 1.4) {
      toward(
        P,
        { puff: 0.5 * Math.max(0, Math.sin(a * 11)), mouth: "o", expr: "smug" },
        1,
      );
    } else if (c.castKind === "prison" && a < 5.5) {
      toward(P, { expr: "smug", mouth: a < 0.4 ? "grin" : "open" }, 1);
    } else if (c.castKind === "undertow" && a < 3) {
      toward(
        P,
        { h: 14, gillAmp: 2, tail: "out", expr: "glare", mouth: "open" },
        1,
      );
    }
  }
  // surfacing: it bursts up claws-first
  if (c.rise < 1 && !c.dead) {
    const r = ease(clamp(c.rise));
    toward(
      P,
      {
        h: lerp(-170, 64, r),
        sy: 1.2,
        sx: 0.86,
        legF: "up",
        tail: "up",
        expr: "glare",
        mouth: "open",
        flare: 1,
      },
      1,
    );
  }
  // diving: it tucks in and sinks, the water rising over it
  if (c.dive && c.dive > 0 && !c.dead) {
    const d = ease(clamp(c.dive));
    toward(P, { expr: "closed", mouth: "o", tail: "out", hdy: 6 }, d, 0.2);
    P.h = lerp(P.h, -150, d);
  }
  // a new phase: it curls up, then bursts up roaring, gills flared
  if (!c.reduced && c.roarAge >= 0 && c.roarAge < 1.6 && !c.dead) {
    const a = c.roarAge;
    if (a < 0.4)
      toward(
        P,
        {
          h: 14,
          sy: 0.84,
          sx: 1.14,
          puff: 1,
          droop: 0.4,
          hdy: 6,
          expr: "closed",
          mouth: "frown",
        },
        ease(a / 0.4),
      );
    else
      toward(
        P,
        {
          h: 60,
          sy: 1.18,
          sx: 0.88,
          flare: 1.2,
          hdy: -12,
          pearl: 1,
          legF: "up",
          tail: "up",
          expr: "glare",
          mouth: "open",
        },
        Math.sin(((a - 0.4) / 1.2) * Math.PI),
        0.05,
      );
  }
  // stranded on an island: belly-flat, legs splayed, flopping, dizzy, the pearl open
  if (c.stranded && !c.dead) {
    Object.assign(P, {
      h: 36,
      sy: 0.74,
      sx: 1.2,
      legF: "splay",
      legB: "splay",
      tail: "flop",
      hdy: 34,
      expr: "dizzy",
      mouth: "wavy",
      stars: 1,
      exposed: 1,
      pearl: 1,
      droop: 1,
      gillAmp: 0.6,
    });
    if (k === "slam") {
      // the tail sweep winds up: it pushes up, glaring, tail stretched out
      toward(
        P,
        {
          h: 50,
          sy: 1,
          sx: 1,
          hdy: 0,
          droop: 0,
          stars: 0,
          legF: "stand",
          legB: "stand",
          tail: "out",
          expr: "glare",
          mouth: "grin",
        },
        ease(w),
        0.4,
      );
    } else flop(P, clock, m);
  }
  if (c.beached && !c.dead) {
    // belly-flat like a stranding, but only sad; spitting bubbles still shows
    const spitting =
      k === "bubbles" || (c.castKind === "bubbles" && c.castAge < 0.5);
    Object.assign(P, {
      h: 40,
      sy: 0.88,
      sx: 1.08,
      legF: "splay",
      legB: "splay",
      tail: "flop",
      hdy: 22,
      expr: spitting ? "hurt" : "sad",
      mouth: spitting ? "open" : "wavy",
      droop: 1,
      gillAmp: 0.5,
      flare: 0,
      pearl: 0.3,
    });
    flop(P, clock, 0.55 * m);
  }
  if (c.castKind === "slam" && c.castAge < 0.7 && !c.dead)
    toward(
      P,
      {
        h: 50,
        sy: 1,
        sx: 1,
        hdy: 0,
        droop: 0,
        stars: 0,
        exposed: 0,
        legF: "stand",
        legB: "stand",
        tail: "out",
        expr: "glare",
        mouth: "grin",
        flare: 0.8,
      },
      1,
    );
  if (c.stranded || c.stagger) P.exposed = 1;
  if (c.stagger && !c.stranded && !c.dead)
    Object.assign(P, {
      expr: "dizzy",
      mouth: "wavy",
      stars: 1,
      droop: 0.8,
      h: 14,
      pearl: 1,
      hdy: 6,
    });
  if (c.hurt > 0 && !c.dead && !c.reduced)
    toward(
      P,
      {
        sy: 0.84,
        sx: 1.14,
        hrot: -0.16,
        hdy: 4,
        droop: 0.6,
        lean: -0.06,
      },
      c.hurt,
    );
  if (showsHurt(c, P.expr) && !c.dead && !c.reduced) {
    P.expr = "hurt";
    P.mouth = "frown";
  }
  if (c.dead) {
    const s = clamp(c.deathSink);
    Object.assign(P, {
      expr: s > 0.55 ? "closed" : "sad",
      mouth: "frown",
      droop: 1,
      hdy: 8,
      hrot: 0.08,
      pearl: 0.15 * (1 - s),
      gillAmp: 0.4,
      exposed: 0,
      stars: 0,
      h: lerp(14, -200, Math.pow(s, 1.3)),
    });
  }
  // the living layer: bob, gills, tail swish, blink
  P.h += Math.sin(clock * 1.9) * 2.4 * m;
  P.hdy += Math.sin(clock * 1.9 - 0.7) * 1.4 * m;
  P.hrot += Math.sin(clock * 0.9) * 0.025 * m;
  P.trot += Math.sin(clock * 1.7) * 0.07 * m;
  if (
    m &&
    (P.expr === "idle" || P.expr === "smug" || P.expr === "glare") &&
    clock % 3.4 > 3.27
  )
    P.expr = "closed";
  if (P.stars > 0.5) {
    P.hrot += Math.sin(clock * 3) * 0.12 * m;
    P.lean += Math.sin(clock * 2.1) * 0.05 * m;
  }
  return P;
}

/** The facing shown (eight ways, with a little hysteresis) for a screen angle (0 = right, π/2 = down). */
export function lotlFacing(angle: number, previous?: number) {
  // facing 0 looks at the camera (down the screen), 2 to the right
  const c =
    (Math.atan2(Math.cos(angle), Math.sin(angle)) / (Math.PI / 4) + 16) % 8;
  if (previous !== undefined) {
    let d = c - previous;
    d -= Math.round(d / 8) * 8;
    if (Math.abs(d) < 0.62) return previous;
  }
  return Math.round(c) % 8;
}

// ── placing the pieces ──
export interface LotlPlacement {
  /** Stable key for the image showing it (a second key set for the fading-in facing). */
  key: string;
  piece: string;
  x: number;
  y: number;
  rot: number;
  sx: number;
  sy: number;
  alpha: number;
  /**
   * In the water: hidden below this y (the rig's frame), the depth where the
   * water over its part (head, body or tail) turns opaque. Unset: not cut.
   */
  cut?: number;
  /** Going under: from `cut` it fades out into the water over this far, not cut off. */
  fade?: number;
  /** Seen through this color besides the rig's own: a far piece in shade. */
  shade?: number;
}
/** The waterline round the whole body (the rig's frame), for the ripples and the wake. */
export interface LotlWater {
  cx: number;
  cy: number;
  rx: number;
  ry: number;
}
export interface LotlLayout {
  placements: LotlPlacement[];
  head: { x: number; y: number };
  top: { x: number; y: number };
  pearl: { x: number; y: number };
  pearlVisible: boolean;
  mouth: { x: number; y: number };
  /** A top gill's tip, for its last chapter's light; the crab king has none. */
  gillTip?: { x: number; y: number };
  /** Where its bubbles leave it, when that isn't its mouth. */
  muzzles?: { x: number; y: number }[];
  /** Set in the water, while the body is near the surface. */
  water?: LotlWater;
}
const place = (
  key: string,
  piece: string,
  m: M,
  alpha: number,
  cut?: number,
): LotlPlacement => {
  const sx = Math.hypot(m[0], m[1]),
    rot = Math.atan2(m[1], m[0]),
    sy = (m[0] * m[3] - m[1] * m[2]) / (sx || 1);
  return { key, piece, x: m[4], y: m[5], rot, sx, sy, alpha, cut };
};
/** `m` as an image of it is drawn: turned and stretched, but never slanted. */
const asDrawn = (m: M): M => {
  const { x, y, rot, sx, sy } = place("", "", m, 1);
  return mul(T(x, y), mul(R(rot), S(sx, sy)));
};

// ── the waterline ──
/** The water's surface in the rig's frame (y, just below the origin). */
const WATER_LINE = -7;
/** Going under, how far down it can still be made out in the water. */
export const MURK = 44;
/** How far below the water a gill held out over it may reach. */
const OVER_WATER = 60;
const RING_N = 18;
interface RingPoint {
  /** The rig's frame. */
  x: number;
  y: number;
  /** Tangent (the rig's frame) and the camera's water plane. */
  tx: number;
  ty: number;
  X: number;
  Z: number;
  near: boolean;
}
/** Where the water's surface cuts one part (an ellipsoid): an ellipse in the camera's water plane. */
interface Section {
  cx: number;
  cz: number;
  ax: number;
  az: number;
  yaw: number;
  pts: RingPoint[];
  /** Its bounds in the rig's frame. */
  bx: number;
  by: number;
  brx: number;
  bry: number;
  /** The image cut: under this the veil is opaque. */
  cut: number;
  /** Where its near side meets the water. */
  line: number;
}
/** A part's waterline; "above" the water; or, all under, the water's height at its centre. */
type Cut = Section | "above" | number;
const isSection = (s: Cut | Section): s is Section => typeof s === "object";
/**
 * The waterline round one part: the surface (a level plane) cuts the
 * ellipsoid in an ellipse, seen through the painting's own camera. `s0` is
 * the water's screen height at depth 0 in the part's painting space.
 */
function section(
  root: M,
  s0: number,
  c: { x: number; y: number; z: number },
  e: { rx: number; ry: number; rz: number },
  yaw: number,
): Cut {
  const yw = -s0 / CP,
    t = (yw - c.y) / e.ry;
  if (t <= -0.99) return "above";
  if (t >= 0.99) {
    // under: what pokes up (gill tips) still shows above the surface
    const Y = s0 + c.z * SP;
    return root[1] * c.x + root[3] * Y + root[5];
  }
  const r = Math.sqrt(1 - t * t),
    ax = e.rx * r,
    az = e.rz * r,
    cy = Math.cos(yaw),
    sy = Math.sin(yaw);
  const pts: RingPoint[] = [];
  let x0 = 1e9,
    x1 = -1e9,
    y0 = 1e9,
    y1 = -1e9,
    bottom = -1e9;
  for (let i = 0; i < RING_N; i++) {
    const th = (i / RING_N) * Math.PI * 2,
      ct = Math.cos(th),
      st = Math.sin(th),
      xh = ax * ct,
      zh = az * st;
    const X = c.x + xh * cy + zh * sy,
      Z = c.z - xh * sy + zh * cy,
      Y = s0 + Z * SP;
    const x = root[0] * X + root[2] * Y + root[4],
      y = root[1] * X + root[3] * Y + root[5];
    const dX = -ax * st * cy + az * ct * sy,
      dY = (ax * st * sy + az * ct * cy) * SP;
    const near = -(ct / ax) * sy + (st / az) * cy > 0;
    pts.push({
      x,
      y,
      X,
      Z,
      near,
      tx: root[0] * dX + root[2] * dY,
      ty: root[1] * dX + root[3] * dY,
    });
    if (x < x0) x0 = x;
    if (x > x1) x1 = x;
    if (y < y0) y0 = y;
    if (y > y1) y1 = y;
    if (near && y > bottom) bottom = y;
  }
  const bry = (y1 - y0) / 2,
    depth = VEIL.depth * (bry / VEIL.ry);
  return {
    cx: c.x,
    cz: c.z,
    ax,
    az,
    yaw,
    pts,
    bx: (x0 + x1) / 2,
    by: (y0 + y1) / 2,
    brx: (x1 - x0) / 2,
    bry,
    cut: Math.max(bottom, (y0 + y1) / 2) + 0.8 * depth,
    line: (y0 + 3 * y1) / 4,
  };
}
/** Is a point of the water plane inside this part (hidden in it)? */
function inside(s: Section, X: number, Z: number, k = 1) {
  const dx = X - s.cx,
    dz = Z - s.cz,
    c = Math.cos(s.yaw),
    sn = Math.sin(s.yaw);
  const u = (dx * c - dz * sn) / s.ax,
    w = (dx * sn + dz * c) / s.az;
  return u * u + w * w < k * k;
}
const cutOf = (s: Cut, sunk: number) =>
  s === "above"
    ? undefined
    : typeof s === "number"
      ? s
      : lerp(s.cut, s.line, sunk);
const hash = (n: number) => {
  const x = Math.sin(n * 12.9898) * 43758.5453;
  return x - Math.floor(x);
};
const qb = (a: number, b: number, c: number, t: number) =>
  (1 - t) * (1 - t) * a + 2 * (1 - t) * t * b + t * t * c;

/** One whole axolotl at one facing (keys prefixed with `pre`). */
function oneBoss(
  P: LotlPose,
  facing: number,
  phase: number,
  pre: string,
  alpha: number,
  legs: boolean,
  out: LotlPlacement[],
  wet: boolean,
  sea: { low: boolean; sections: Section[] },
  look: LotlLookId,
  build: LotlBuild,
) {
  const crown = look === "ascendant";
  const F = FACING[facing],
    v = F.v,
    A = build.at[v],
    came = P.turned ?? 1,
    lit = phase === 2 ? came : phase > 2 ? 1 : 0;
  let root: M = mul(R(P.lean), S(LOTL_SCALE * P.sx, LOTL_SCALE * P.sy));
  root = mul(root, T(0, -P.h));
  if (F.m) root = mul(root, S(-1, 1));
  if (P.brot) root = mul(root, R(P.brot));
  const items: { z: number; f: () => void }[] = [];
  const a0 = alpha * P.alpha,
    sunk = (build.temper && P.sunk) || 0;
  const put = (
    key: string,
    piece: string,
    m: M,
    cut?: number,
    seen = 1,
    shade?: number,
  ) => {
    const p = place(pre + key, piece, m, a0 * seen, cut);
    if (shade !== undefined) p.shade = shade;
    if (sunk > 0 && cut !== undefined) p.fade = MURK * sunk;
    out.push(p);
  };
  const tail = P.tail === "rest" && v >= 3 ? "restB" : P.tail;
  const trot = P.trot * (v === 0 || v === 4 ? 0.6 : 1);
  // where the water cuts the body, the head and the tail
  const yb = VIEW_YAW[v],
    cb = Math.cos(yb),
    sb = Math.sin(yb);
  // the water's height (painting space, depth 0) that lands on WATER_LINE
  const s0 = (WATER_LINE - root[5]) / (root[3] || 1);
  let body: Cut = "above",
    head: Cut = "above",
    tailCut: number | undefined,
    contacts: { x: number; y: number; k: number }[] = [];
  if (wet) {
    body = section(root, s0, { x: 0, y: 0, z: 0 }, BODY, yb);
    const H = ATTACH.head,
      puffX = 1 + P.puff * 0.075;
    head = section(
      root,
      s0,
      {
        x: H.x * cb + H.z * sb,
        y: H.y - P.hdy / CP,
        z: -H.x * sb + H.z * cb,
      },
      {
        rx: HEAD.rx * puffX,
        ry: HEAD.ry * (1 + P.puff * 0.03),
        rz: HEAD.rz * puffX,
      },
      build.headYaw[v],
    );
    // the tail: where its fin's lower edge meets the water
    const [p0, p1, p2] = build.tailCurve(v, tail),
      TR = ATTACH.tail,
      yw = -s0 / CP,
      finK = build.fin(v),
      ct = Math.cos(trot),
      st = Math.sin(trot);
    let under = 0,
      n = 0,
      sum = 0;
    for (let i = 1; i <= 9; i++) {
      const t = i / 9,
        x = TR.x + qb(p0.x, p1.x, p2.x, t),
        y = TR.y + qb(p0.y, p1.y, p2.y, t),
        z = TR.z + qb(p0.z, p1.z, p2.z, t);
      const core = lerp(19, 3.5, Math.pow(t, 0.85)),
        fin =
          core +
          12 * finK * Math.pow(Math.sin(Math.PI * clamp(t * 1.1 - 0.05)), 0.8);
      n++;
      if (y + core < yw) under++;
      // within a hair of the surface counts: the water climbs the fin
      if (y - fin > yw + 4 || y + core < yw) continue;
      const X = x * cb + z * sb,
        Z = -x * sb + z * cb;
      if (isSection(body) && inside(body, X, Z, 1.05)) continue;
      // into the tail's own frame (it turns about its root), then the rig's
      const dx = X - A.tail.x,
        dy = s0 + Z * SP - A.tail.y,
        qx = A.tail.x + dx * ct - dy * st,
        qy = A.tail.y + dx * st + dy * ct;
      const px = root[0] * qx + root[2] * qy + root[4],
        py = root[1] * qx + root[3] * qy + root[5];
      sum += py;
      contacts.push({ x: px, y: py, k: t });
    }
    tailCut =
      under === n
        ? root[3] * (s0 + (-TR.x * sb + TR.z * cb) * SP) +
          root[1] * A.tail.x +
          root[5]
        : contacts.length
          ? sum / contacts.length + 1
          : undefined;
    // keep the tip-most contact and one nearer the root
    if (contacts.length > 2)
      contacts = [
        contacts[contacts.length - 1],
        contacts[contacts.length >> 1],
      ];
    if (P.h < -60) contacts = [];
  }
  const bodyCut = cutOf(body, sunk),
    headCut = cutOf(head, sunk);
  // A gill held out over the water shows whole until a dive takes it under.
  const overCut =
    headCut === undefined
      ? undefined
      : headCut + OVER_WATER * Math.min(1, Math.max(0, P.h / 12));
  if (pre === "") {
    for (const s of [body, head]) if (isSection(s)) sea.sections.push(s);
  }
  // foam round one part's waterline: the far side (behind it) or the near side
  const foam = (s: Section, tag: string, near: boolean) => {
    const others = [body, head].filter(
      (o): o is Section => o !== s && isSection(o),
    );
    s.pts.forEach((p, i) => {
      if (p.near !== near || (sea.low && i % 2)) return;
      // the far side shows only beside the part
      if (!near && Math.abs(p.x - s.bx) < 0.62 * s.brx) return;
      if (others.some((o) => inside(o, p.X, p.Z, 1.04))) return;
      // the tangent, pointing right (foam has no front or back)
      const tl = (Math.hypot(p.tx, p.ty) || 1) * (p.tx < 0 ? -1 : 1),
        ux = p.tx / tl,
        uy = p.ty / tl,
        slide = Math.sin(P.clock * 0.6 + i * 1.3) * 1.6,
        breathe = 0.5 + 0.5 * Math.sin(P.clock * 0.9 + i * 2.39),
        ox = p.x - s.bx,
        oy = (p.y - s.by) * 2,
        ol = Math.hypot(ox, oy) || 1,
        x = p.x + ux * slide + (ox / ol) * 1.5,
        y = p.y + uy * slide + (oy / ol) * 1.2;
      const h1 = hash(i * 7.1 + tag.charCodeAt(0)),
        h2 = hash(i * 3.3 + tag.charCodeAt(0) * 2.7),
        kind = Math.floor(h1 * FOAM_KINDS),
        // A redesign's foam lies along the water, never on end at its sides.
        ang = Math.atan2(uy, ux) * (build.temper ? 0.5 : 1),
        a = a0 * (near ? 0.55 + 0.45 * breathe : 0.6);
      // a frothy band along the line, broken here and there
      if (h2 > 0.16) {
        const sc = (0.95 + 0.35 * h1) * (near ? 1 : 0.8);
        out.push(
          place(
            `${pre}fl${tag}${i}`,
            `lace${kind}`,
            mul(T(x, y), mul(R(ang), S(sc, sc * 0.85))),
            a,
          ),
        );
      }
      // and clumps of suds piled on it, of all sizes
      if (near && h1 > 0.35) {
        const sc = (0.7 + 0.8 * h2) * (0.9 + 0.15 * breathe);
        out.push(
          place(
            `${pre}fc${tag}${i}`,
            `foam${(kind + 1) % FOAM_KINDS}`,
            mul(T(x + ux * 3, y + 1), mul(R(ang * 0.5), S(sc))),
            a0 * (0.75 + 0.25 * breathe),
          ),
        );
      }
    });
  };
  // the water over the part below the line, then the near foam
  const veil = (s: Cut, tag: string) => {
    if (!isSection(s) || pre !== "") return;
    out.push(
      place(
        `veil${tag}`,
        "veil",
        mul(T(s.bx, s.by), S(s.brx / VEIL.rx, Math.max(0.5, s.bry) / VEIL.ry)),
        a0,
      ),
    );
    foam(s, tag, true);
  };
  const backFoam = (s: Cut, tag: string) => {
    if (isSection(s) && pre === "") foam(s, tag, false);
  };
  items.push({
    z: A.tail.z - 30,
    f: () => {
      for (const { key, piece, m } of build.tail(v, tail, trot))
        put(key, piece, mul(root, m), tailCut);
      if (pre !== "") return;
      // where the fin skims the water: a little meniscus of foam and rings
      contacts.forEach((c, i) => {
        const ph = (P.clock * 1.1 + i * 0.5) % 1,
          rr = 7 + ph * 16;
        out.push(
          place(
            `tcB${i}`,
            "rippleBack",
            mul(T(c.x, c.y), S(rr / 100, (rr * 0.42) / 50)),
            a0 * 0.8 * (1 - ph),
          ),
          place(
            `tcF${i}`,
            "rippleFront",
            mul(T(c.x, c.y), S(rr / 100, (rr * 0.42) / 50)),
            a0 * 0.9 * (1 - ph),
          ),
          place(
            `tcf${i}`,
            `foam${(i + 1) % FOAM_KINDS}`,
            mul(T(c.x, c.y + 1), S(0.75 - c.k * 0.2)),
            a0 * (0.75 + 0.25 * Math.sin(P.clock * 2 + i)),
          ),
        );
      });
    },
  });
  if (legs)
    for (const fb of ["F", "B"] as const)
      for (const side of ["L", "R"] as const) {
        const hp = A["leg" + fb + side];
        const pose = fb === "F" ? P.legF : P.legB === "up" ? "stand" : P.legB;
        items.push({
          z: legDepth(hp.z),
          f: () => {
            const { key, piece, m } = build.leg(v, side, fb, pose);
            // A redesign's feet hang clear of the water, fading in as they
            // leave it, not cut along it.
            const leaps = build.temper && wet && P.h > 36,
              cut = leaps ? undefined : bodyCut;
            put(
              key,
              piece,
              mul(root, m),
              cut,
              leaps ? clamp((P.h - 36) / 8) : 1,
            );
          },
        });
      }
  items.push({
    z: 0,
    f: () => {
      backFoam(body, "b");
      put("body", `body_${v}`, root, bodyCut);
      veil(body, "b");
    },
  });
  const headPt = { x: 0, y: 0 },
    top = { x: 0, y: 0 },
    pearl = { x: 0, y: 0 },
    mouth = { x: 0, y: 0 },
    gillTip = { x: 0, y: 0 };
  const HF = F,
    hv = HF.v;
  const hm = mul(root, mul(T(A.head.x, A.head.y + P.hdy), R(P.hrot)));
  const puff = S(1 + P.puff * 0.075, 1 + P.puff * 0.03),
    puffed = mul(hm, puff),
    // What sits on a redesign's head goes with the head's image as drawn.
    face = build.temper ? asDrawn(puffed) : puffed;
  const gill = (side: LotlSide, i: LotlGill) => {
    const g = build.gill(hv, side, i)!,
      piece = P.gilt ? `${g.piece}_gilt` : g.piece;
    const wave =
      Math.sin(
        P.clock * (1.9 + P.gillAmp * 0.6) + i * 1.1 + (side === "L" ? 0 : 2.2),
      ) *
      0.07 *
      P.gillAmp;
    const rot =
      wave +
      P.droop * 0.45 * g.down -
      P.flare * 0.12 * g.down * (i === 0 ? 1 : i === 2 ? -1 : 0);
    const m = mul(
      hm,
      mul(
        // One that grows out of the skin facing us goes with it as it puffs.
        g.over ? T(g.x * puff[0], g.y * puff[3]) : T(g.x, g.y),
        mul(R(rot), mul(g.base, S(1 + P.flare * 0.14))),
      ),
    );
    // calm, lit, or (as a chapter turns) lit fading in over calm
    const cut = g.over ? overCut : headCut,
      // …and it melts away as its root goes down.
      seen =
        g.over && cut !== undefined
          ? Math.max(sunk, Math.min(1, Math.max(0, (cut - m[5]) / 24)))
          : 1;
    if (lit < 1) put(`gill${side}${i}`, piece, m, cut, seen, g.shade);
    if (lit > 0)
      put(
        lit < 1 ? `gillhot${side}${i}` : `gill${side}${i}`,
        build.hot(piece),
        m,
        cut,
        lit * seen,
        g.shade,
      );
  };
  const order: {
    side: LotlSide;
    i: LotlGill;
    z: number;
    front: boolean;
    over?: boolean;
  }[] = [];
  for (const side of ["L", "R"] as const)
    for (const i of [0, 1, 2] as const) {
      const g = build.gill(hv, side, i);
      if (g) order.push({ side, i, z: g.z, front: g.front, over: g.over });
    }
  order.sort((a, b) => a.z - b.z);
  items.push({
    z: A.head.z,
    f: () => {
      backFoam(head, "h");
      for (const o of order) if (!o.front) gill(o.side, o.i);
      // Ascendant: the crown's far half under the head, its near half over it
      if (crown) put("crownB", `crownB_${hv}`, puffed, headCut);
      // furious, its lit head comes up through the calm one, then stands alone
      const litUp = phase > 2 && build.temper ? came : 0;
      if (litUp < 1) put("head", `head_${hv}`, puffed, headCut);
      if (litUp > 0)
        put(
          litUp < 1 ? "headLit" : "head",
          build.temper!.litHead(hv),
          puffed,
          headCut,
          litUp,
        );
      for (const { key, piece, m } of build.face(hv, P))
        put(key, piece, mul(face, m), headCut);
      if (crown) put("crownF", `crownF_${hv}`, puffed, headCut);
      for (const o of order) if (o.front && !o.over) gill(o.side, o.i);
      veil(head, "h");
      const on = (m: M, p: { x: number; y: number }) => ({
        x: m[0] * p.x + m[2] * p.y + m[4],
        y: m[1] * p.x + m[3] * p.y + m[5],
      });
      const at = (x: number, y: number, o: { x: number; y: number }) =>
        Object.assign(o, on(hm, { x, y }));
      at(0, 0, headPt);
      at(0, -HEAD.ry, top);
      Object.assign(pearl, on(face, build.pearl[hv]));
      Object.assign(mouth, on(build.temper ? face : hm, build.mouth[hv]));
      at(build.gillTip[hv].x, build.gillTip[hv].y, gillTip);
    },
  });
  // What hangs out from the head toward us is nearer than the legs too.
  items.push({
    z: A.head.z > 0 ? Infinity : A.head.z,
    f: () => {
      for (const o of order) if (o.front && o.over) gill(o.side, o.i);
    },
  });
  items.sort((a, b) => a.z - b.z);
  for (const it of items) it.f();
  return {
    head: headPt,
    top,
    pearl,
    pearlVisible: build.pearl[hv].seen,
    mouth,
    gillTip,
  };
}
/**
 * Every image for a frame, in the rig's frame (origin = the boss on the
 * floor or the water's surface). `facing` may be fractional while it spins:
 * then the next facing fades in over the one it is leaving. In the water each
 * part is cut where the water over it turns opaque, with a veil of water, a
 * meniscus and foam along its real waterline (`low`: half the foam).
 */
export function tidelotlPlacements(
  P: LotlPose,
  facing: number,
  phase: number,
  wet: boolean,
  low = false,
  look: LotlLookId = "raid",
  build: LotlBuild | LotlOwnBody = TODAY,
): LotlLayout {
  if ("layOut" in build) return build.layOut(P, facing, phase, wet);
  const out: LotlPlacement[] = [];
  const f0 = ((Math.floor(facing) % 8) + 8) % 8,
    k = Number.isInteger(facing)
      ? 0
      : clamp((facing - Math.floor(facing) - 0.35) / 0.65),
    v = FACING[f0].v,
    L = VIEW_LEN[v];
  const above = P.h > -60;
  // the shadow first: its place is known once the waterline is, so it is filled in after
  const shadowAt = out.length;
  out.push(place("deep", wet ? "deep" : "shadow", S(1), 0));
  const legs = !wet || P.h > 36;
  const sea = { low, sections: [] as Section[] };
  const pts = oneBoss(P, f0, phase, "", 1, legs, out, wet, sea, look, build);
  if (k > 0.03) {
    oneBoss(
      P,
      (f0 + 1) % 8,
      phase,
      "b:",
      ease(k),
      false,
      out,
      wet,
      sea,
      look,
      build,
    );
    for (let i = 0; i < 2; i++) {
      const a = facing * (Math.PI / 4) * 1.6 + i * Math.PI,
        h = (40 + i * 30) * LOTL_SCALE;
      out.push(
        place(
          `smear${i}`,
          "swirl",
          mul(
            T(Math.cos(a) * 70, -h + Math.sin(a) * 22),
            mul(R(a + Math.PI / 2), S(1.1, 0.7)),
          ),
          0.75,
        ),
      );
    }
  }
  // the waterline round the whole body (or, lifted clear, the patch of water under it)
  let water: LotlWater | undefined;
  if (wet && above && P.h < 110) {
    let x0 = 1e9,
      x1 = -1e9,
      y0 = 1e9,
      y1 = -1e9;
    for (const s of sea.sections) {
      x0 = Math.min(x0, s.bx - s.brx);
      x1 = Math.max(x1, s.bx + s.brx);
      y0 = Math.min(y0, s.by - s.bry);
      y1 = Math.max(y1, s.by + s.bry);
    }
    water =
      x1 > x0
        ? {
            cx: (x0 + x1) / 2,
            cy: (y0 + y1) / 2,
            rx: (x1 - x0) / 2,
            ry: (y1 - y0) / 2,
          }
        : { cx: 0, cy: WATER_LINE, rx: 46 * L * P.sx, ry: 12 };
  }
  if (wet) {
    // depth: the water darkens under and round the body
    if (water) {
      const lift = clamp((P.h - 20) / 90);
      out[shadowAt] = place(
        "deep",
        "deep",
        mul(
          T(water.cx, water.cy + 8),
          S((water.rx * 1.6 + 16) / 60, (water.ry * 2.6 + 16) / 24),
        ),
        (0.9 - 0.4 * lift) * P.alpha,
      );
    } else out.splice(shadowAt, 1);
  } else {
    const sh = clamp(1.15 - P.h / 260, 0.45, 1);
    out[shadowAt] = place(
      "shadow",
      "shadow",
      mul(T(0, 6), S(1.25 * L * sh, 1.25 * sh)),
      0.85 * P.alpha,
    );
  }
  const came = P.turned ?? 1;
  // phases 2 and 3: water swirls round it (a redesign throws up drops, below)
  if (!build.temper && phase >= 2 && P.h > -30 && P.h < 90 && P.alpha > 0.5) {
    const n = phase >= 3 ? 3 : 2,
      Rr = phase >= 3 ? 92 : 80;
    for (let i = 0; i < n; i++) {
      const a = P.clock * 2.2 + (i * Math.PI * 2) / n;
      out.push(
        place(
          `swirl${i}`,
          "swirl",
          mul(
            T(Math.cos(a) * Rr, Math.sin(a) * Rr * 0.38 - 6),
            mul(R(a + Math.PI / 2), S(0.9, 0.6)),
          ),
          Math.sin(a) > 0 ? 0.8 : 0.35,
        ),
      );
    }
  }
  // its anger throws up drops from where it sits in the water, or on the sand
  if (build.temper && P.stir && above)
    for (const r of build.temper.risers(phase)) {
      const now = risen(r, P.clock);
      if (now)
        out.push(
          place(
            r.key,
            r.piece,
            mul(
              T(r.from.x + now.x, r.from.y + now.y + (water?.cy ?? WATER_LINE)),
              S(now.size),
            ),
            now.alpha * P.alpha * came,
          ),
        );
    }
  return { placements: out, ...pts, water };
}

// ── painting pieces (the rig's atlases and the briefing picture) ──
const PAD = 6,
  PAGE_W = 2048;
export interface LotlSlot {
  sx: number;
  sy: number;
  w: number;
  h: number;
  q: number;
  /** The piece's origin inside its frame (0–1). */
  ox: number;
  oy: number;
}
export interface Painted {
  canvas: HTMLCanvasElement;
  q: number;
  /** The origin in the trimmed canvas, in its px. */
  ox: number;
  oy: number;
}
/**
 * Paint one piece into its own (CPU) canvas with a soft darker outline: the
 * whole box plus a pad, untrimmed, so no pixel is read back.
 */
export function paintPieceFull(
  p: LotlPiece,
  phase: number,
  look: LotlLookId = "raid",
): Painted | null {
  const w = Math.ceil((p.box[2] - p.box[0]) * p.q) + PAD * 2,
    h = Math.ceil((p.box[3] - p.box[1]) * p.q) + PAD * 2;
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const g = c.getContext("2d", { willReadFrequently: true });
  if (!g) return null;
  paintingDensity(p.q);
  paintingLook(look);
  paintingPhase(phase);
  g.translate(PAD - p.box[0] * p.q, PAD - p.box[1] * p.q);
  g.scale(p.q, p.q);
  g.lineJoin = "round";
  p.paint(g);
  let src = c;
  if (p.outline) {
    const d = document.createElement("canvas");
    d.width = w;
    d.height = h;
    const dg = d.getContext("2d", { willReadFrequently: true })!;
    dg.shadowColor = p.lineColor ?? "rgba(8,58,70,0.95)";
    dg.shadowBlur = p.line * p.q;
    dg.drawImage(c, 0, 0);
    dg.shadowBlur = p.line * p.q * 0.45;
    dg.drawImage(c, 0, 0);
    dg.shadowColor = "transparent";
    dg.drawImage(c, 0, 0);
    c.width = c.height = 0;
    src = d;
  }
  return {
    canvas: src,
    q: p.q,
    ox: PAD - p.box[0] * p.q,
    oy: PAD - p.box[1] * p.q,
  };
}
/** Paint one piece: its own canvas, a soft darker outline, trimmed to its pixels. */
export function paintPiece(
  p: LotlPiece,
  phase: number,
  look: LotlLookId = "raid",
): Painted | null {
  const full = paintPieceFull(p, phase, look);
  if (!full) return null;
  const src = full.canvas,
    w = src.width,
    h = src.height;
  const data = src.getContext("2d")!.getImageData(0, 0, w, h).data;
  let x0 = w,
    y0 = h,
    x1 = -1,
    y1 = -1;
  for (let y = 0; y < h; y++) {
    const row = y * w * 4;
    for (let x = 0; x < w; x++)
      if (data[row + x * 4 + 3] > 3) {
        if (x < x0) x0 = x;
        if (x > x1) x1 = x;
        if (y < y0) y0 = y;
        if (y > y1) y1 = y;
      }
  }
  if (x1 < 0) return null;
  x0 = Math.max(0, x0 - 1);
  y0 = Math.max(0, y0 - 1);
  x1 = Math.min(w - 1, x1 + 1);
  y1 = Math.min(h - 1, y1 + 1);
  const out = document.createElement("canvas");
  out.width = x1 - x0 + 1;
  out.height = y1 - y0 + 1;
  out
    .getContext("2d")!
    .drawImage(src, x0, y0, out.width, out.height, 0, 0, out.width, out.height);
  src.width = src.height = 0;
  return {
    canvas: out,
    q: p.q,
    ox: PAD - p.box[0] * p.q - x0,
    oy: PAD - p.box[1] * p.q - y0,
  };
}
/** Shelf-pack painted pieces (tallest first) into one page at its exact height. */
export function pack(list: { name: string; p: Painted }[]) {
  list.sort((a, b) => b.p.canvas.height - a.p.canvas.height);
  const slots = new Map<string, LotlSlot>();
  let x = 0,
    y = 0,
    shelf = 0,
    used = 0;
  for (const { name, p } of list) {
    const w = p.canvas.width,
      h = p.canvas.height;
    if (x + w > PAGE_W) {
      x = 0;
      y += shelf + 1;
      shelf = 0;
    }
    slots.set(name, { sx: x, sy: y, w, h, q: p.q, ox: p.ox / w, oy: p.oy / h });
    used = Math.max(used, y + h);
    x += w + 1;
    shelf = Math.max(shelf, h);
  }
  const page = document.createElement("canvas");
  page.width = PAGE_W;
  page.height = Math.max(1, used + 1);
  const g = page.getContext("2d")!;
  for (const { name, p } of list) {
    const s = slots.get(name)!;
    g.drawImage(p.canvas, s.sx, s.sy);
    p.canvas.width = p.canvas.height = 0;
  }
  return { page, slots };
}

let guideUrls: Partial<Record<"calm" | "exposed", string>> = {};
/**
 * The crop around each look: its pixels (alpha over 12), measured once from
 * the painted picture so that no pixel is read back at runtime
 * (tests/visual/raid-guide-pictures.spec.ts checks it still fits).
 */
export const LOTL_GUIDE_CROPS = {
  calm: [92, 88, 188, 176],
  exposed: [80, 155, 218, 110],
} as const;
/** Pieces painted for the guide (tests count them: only the pose's own). */
export const tidelotlGuideStats = { pieces: 0 };
/**
 * Draw Tidelotl standing still at three-quarter view, or (`exposed`)
 * stranded belly-flat with its pearl open: its shadow's middle at `cx`,
 * `cy`, `k` times its battle size, its pieces painted at `quality` pixels a
 * unit. Returns where its pearl is. With no `ctx` it only answers that.
 */
export function drawTidelotlStill(
  ctx: CanvasRenderingContext2D | null,
  { cx, cy, k }: { cx: number; cy: number; k: number },
  exposed = false,
  quality = 1,
): [number, number] {
  const P = tidelotlPose({
    clock: 0.3,
    phase: 1,
    reduced: true,
    windup: 0,
    castAge: 99,
    stranded: exposed,
    stagger: false,
    hurt: 0,
    dead: false,
    rise: 1,
    deathSink: 0,
    roarAge: 99,
  });
  if (!exposed)
    Object.assign(P, {
      h: 54,
      legF: "stand",
      legB: "stand",
      expr: "smug",
      mouth: "smirk",
    });
  const layout = tidelotlPlacements(P, 1, 1, false);
  const pearl: [number, number] = [
    cx + layout.pearl.x * k,
    cy + layout.pearl.y * k,
  ];
  if (ctx) {
    const byName = new Map(tidelotlPieces().map((p) => [p.name, p]));
    const painted = new Map<string, Painted | null>();
    for (const pl of layout.placements) {
      const pc = byName.get(pl.piece);
      if (!pc) continue;
      if (!painted.has(pl.piece)) {
        painted.set(pl.piece, paintPieceFull(pc, quality));
        tidelotlGuideStats.pieces++;
      }
      const im = painted.get(pl.piece);
      if (!im) continue;
      ctx.save();
      ctx.globalAlpha = Math.min(1, pl.alpha);
      ctx.translate(cx + pl.x * k, cy + pl.y * k);
      ctx.rotate(pl.rot);
      ctx.scale((pl.sx * k) / im.q, (pl.sy * k) / im.q);
      ctx.drawImage(im.canvas, -im.ox, -im.oy);
      ctx.restore();
    }
  }
  return pearl;
}

/**
 * Tidelotl as an image URL for the briefing diagrams (drawn once per look):
 * standing at three-quarter view, or (`exposed`) stranded belly-flat with its
 * pearl open. Empty without a canvas (outside a browser). With `paint` false
 * it only answers what is known: the briefing paints later, off its render
 * (raid-guide-sprites.ts).
 */
export function tidelotlGuideImage(exposed = false, paint = true) {
  const width = 360,
    height = 300,
    place = { cx: 180, cy: 236, k: 0.8 };
  const key = exposed ? "exposed" : "calm";
  const core = drawTidelotlStill(null, place, exposed);
  if (
    paint &&
    !guideUrls[key] &&
    typeof document !== "undefined" &&
    typeof document.createElement === "function"
  ) {
    try {
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d", { willReadFrequently: true });
      if (ctx) {
        drawTidelotlStill(ctx, place, exposed);
        guideUrls[key] = canvas.toDataURL("image/png");
      }
    } catch {
      /* No drawing surface: the diagram shows no picture. */
    }
  }
  return {
    url: guideUrls[key] ?? "",
    width,
    height,
    crop: LOTL_GUIDE_CROPS[key] as readonly [number, number, number, number],
    core,
  };
}
