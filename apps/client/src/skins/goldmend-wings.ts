import type { CreaturePart } from "../creature-design";
import { GLAZE } from "./goldmend-look";
import { headBottom, headOutline, headSpan } from "./head-fit";
import { r1 } from "./goldmend-kit";
import type { Kit } from "./modern-designs";

/**
 * Goldmend's angel wings (owner, 12 Dec: "chưa giống thiên thần, đôi cánh
 * quá xấu"): real feathered wings, glazed porcelain mended with gold.
 *
 * Each wing is built on a skeleton, as a bird's is: the arm runs from the
 * shoulder blade up to the wrist and out to the tip (the leading edge).
 * Long primaries fan from the wrist to the tip and make the wing's point;
 * secondaries hang from the arm between the body and the wrist; two rows of
 * small rounded coverts lie over their roots along the arm. Every feather
 * is white glaze with an ink outline, a quill, a gold edge on its trailing
 * side, and the lower rows a shade darker so the layers read apart; one
 * gold-mended crack of the element's light runs across the feathers.
 *
 * The owner's stages (12 Dec): no wings at Stage I, the wings at Stage II,
 * their primaries lit at Stage III (with the halo turning behind the back,
 * goldmend-fx.ts).
 */
type Pt = [number, number];
/** How far below the head's lowest point a wing's root sits (art units). */
const ROOT_BELOW_HEAD = 2;
/** The longest level run a wing may take to clear a head (art units). */
const MAX_RUN = 60;
/**
 * A wing hangs from its top edge, as a bird's does from its arm: the edge
 * arches from the shoulder blade up and out to the wing's tip (a quadratic
 * through `arch`), and three rows of broad, round-tipped feathers hang from
 * it, all pointing down and out, turning outward toward the tip: the
 * primaries (longest, longer still toward the tip, so they make its point),
 * the secondaries, the coverts over their roots. In wing units: u outward,
 * v up, one unit `span` art units.
 */
export interface Pose {
  span: number;
  arch: Pt;
  tip: Pt;
  /** The feathers' direction at the shoulder and at the tip (degrees, 0 outward, -90 down). */
  inner: number;
  outer: number;
  primaries: number;
  /** Where each row starts along the edge (primaries, secondaries, coverts). */
  starts: [number, number, number];
  /** Feather length and width, in wing units (lengths as a multiple of the rows' own). */
  featherLen: number;
  featherWidth: number;
  /** Soft down, as a young bird's: no quills drawn. */
  downy: boolean;
}

/**
 * Stage II's wings are a fledgling's (owner, 14 Dec: "stage2 ... dạng cánh
 * nhỏ lại kiểu cánh non. Còn stage3 là cánh trưởng thành"): about 60% of the
 * mature wing's size, the tip curled down a little, fewer, shorter, rounder
 * feathers in soft down. Stage III keeps the mature pose.
 */
export function fledgling(p: Pose): Pose {
  return {
    ...p,
    span: p.span * 0.6,
    arch: [p.arch[0], p.arch[1] * 0.85],
    tip: [p.tip[0] * 0.95, p.tip[1] * 0.7],
    primaries: 7,
    featherLen: 0.75,
    featherWidth: 0.36,
    downy: true,
  };
}
// Inside the rig's crop for the back layer, which a Goldmend widens for them
// (GOLDMEND_BOUNDS in animation/assets.ts; tests/unit/goldmend-art.test.ts).
// The spread is tucked in (owner, 14 Dec: "cánh vương ra rộng quá thu lại
// xíu"): about 15% narrower than draft 4 in every view.
const POSE: Pose = {
  span: 62,
  arch: [0.45, 0.72],
  tip: [0.98, 0.9],
  inner: -96,
  outer: -44,
  primaries: 11,
  starts: [0.1, 0.05, 0.03],
  featherLen: 1,
  featherWidth: 0.24,
  downy: false,
};
/**
 * From behind (lead's review, 12 Dec: the roots read as arms hanging from
 * the hips): the wings root at the shoulder blades, just under the head, and
 * spread outward and a little up from the spine, the edge leaving the root
 * low and wide rather than climbing beside the spine; the innermost feathers
 * start further out and point down and out, so the lower back and the tail
 * show below the roots.
 */
const BACK_POSE: Pose = {
  span: 60,
  arch: [0.45, 0.72],
  tip: [1, 0.86],
  inner: -78,
  outer: -40,
  primaries: 11,
  starts: [0.24, 0.16, 0.08],
  featherLen: 1,
  featherWidth: 0.24,
  downy: false,
};
/**
 * In profile (owner, 14 Dec: "góc ngang của skin phần cánh ép vô vai tướng
 * nhiều quá"): the wing grows from the shoulder blade on the back, behind
 * the shoulder, and reaches back and a little up, clear of the arm and the
 * shoulder's outline; its innermost feathers start further out and point
 * down and back instead of hanging over the arm.
 */
const PROFILE_POSE: Pose = {
  span: 64,
  arch: [0.32, 0.95],
  tip: [1, 0.8],
  inner: -62,
  outer: -36,
  primaries: 11,
  starts: [0.24, 0.16, 0.08],
  featherLen: 1,
  featherWidth: 0.24,
  downy: false,
};
const SHADE_1 = "#eef0f5",
  SHADE_2 = "#dfe4ee";

/** A pose's top edge at t (0 the root, 1 the tip), in wing units. */
function edgeUV(p: Pose, t: number): Pt {
  const m = 1 - t;
  return [
    2 * m * t * p.arch[0] + t * t * p.tip[0],
    2 * m * t * p.arch[1] + t * t * p.tip[1],
  ];
}
/** Wing units to art units, for one placed wing. */
const placeOf =
  (pl: WingPlacement) =>
  ([u, v]: Pt): Pt => {
    const L = pl.pose.span * pl.scale;
    return [pl.x + pl.s * (pl.run + u * L), pl.y - v * L];
  };

/**
 * Where one wing goes in a view: its root (art units), the way it points
 * on screen (`s`, +1 right), its size, its pose and the layer it is on.
 * `which` is near, far or both (a pair, front and back).
 */
export interface WingPlacement {
  which: "near" | "far" | "both";
  layer: CreaturePart;
  x: number;
  y: number;
  s: number;
  /**
   * How far the wing's arm runs level from the root, along the shoulders
   * and under the head, before it arches up (art units): enough for the
   * arch to clear the head's sides (`clearOfHead`).
   */
  run: number;
  scale: number;
  dim: boolean;
  pose: Pose;
}

/** True when no point of the wing's top edge is inside the head's outline. */
export function clearOfHead(k: Kit, pl: WingPlacement): boolean {
  const o = headOutline(k),
    bottom = headBottom(k);
  return wingEdge(pl, 40).every(([x, y]) => {
    if (y < o.top || y > bottom) return true;
    const [l, r] = headSpan(k, y);
    return x < l || x > r;
  });
}

/**
 * The shortest level run (2-unit steps) that takes the arch clear of the
 * head, and the wing a little smaller the longer it runs, so a wide head
 * doesn't make the spread wider (owner, 14 Dec: tucked in).
 */
function fitToHead(k: Kit, pl: WingPlacement): WingPlacement {
  for (let run = 0; run <= MAX_RUN; run += 2) {
    const scale = Math.max(0.7, 1 - run / (2 * pl.pose.span));
    const fitted = { ...pl, run, scale: pl.scale * scale };
    if (clearOfHead(k, fitted)) return fitted;
  }
  throw new Error(
    `Goldmend wings: no run up to ${MAX_RUN} clears ${k.id}'s head (${k.back ? "up" : k.side ? "side" : "down"})`,
  );
}

/**
 * The wings' placements in the kit's view. They grow from the back, never
 * the head (owner, 14 Dec: "phải chắc chắn rằng đc mọc ra từ sau lưng chứ ko
 * phải từ phần đầu"): every root a viewer can see sits on the upper back
 * just below the head's lowest point in that view, measured from the
 * champion's own head outline (head-fit.ts `headBottom`), so a big head
 * never has wings coming out of it. Layers by where each wing really is
 * (CLAUDE.md, "Layer each piece by where it really is in each view").
 */
export function wingLayout(k: Kit, stage = 3): WingPlacement[] {
  /** The pose at this stage: a fledgling's at Stage II, mature after. */
  const aged = (p: Pose) => (stage >= 3 ? p : fledgling(p));
  // Below the head and on the torso: some heads end above it (Duskveil's
  // hood), most overhang it.
  const neck = Math.max(headBottom(k), k.T) + ROOT_BELOW_HEAD;
  if (k.side) {
    const back = -k.side;
    return [
      // The far wing: from the far shoulder blade, behind the body and the
      // head, higher on screen (it is farther), so its edge shows above.
      {
        which: "far",
        layer: "wings",
        x: k.C - k.side * k.W * 0.62,
        y: neck - 8,
        s: back,
        run: 0,
        scale: 0.85,
        dim: true,
        pose: aged(PROFILE_POSE),
      },
      // The near wing: from the shoulder blade on the back's outline, behind
      // the shoulder (owner, 14 Dec: not pressed into the shoulder).
      fitToHead(k, {
        which: "near",
        layer: "scarf",
        x: k.C - k.side * k.W * 0.88,
        y: neck,
        s: back,
        run: 0,
        scale: 1,
        dim: false,
        pose: aged(PROFILE_POSE),
      }),
    ];
  }
  // From behind the roots sit close together on the upper spine; from the
  // front they are behind the torso, and the wings show past its sides.
  const root = k.back ? 6 : k.W * 0.5,
    pose = aged(k.back ? BACK_POSE : POSE),
    layer: CreaturePart = k.back ? "scarf" : "wings";
  return [-1, 1].map((s) =>
    fitToHead(k, {
      which: "both",
      layer,
      x: k.C + s * root,
      y: neck,
      s,
      run: 0,
      scale: 1,
      dim: false,
      pose,
    }),
  );
}

/** A placed wing's top edge, `steps` + 1 points from root to tip (art units). */
export function wingEdge(pl: WingPlacement, steps = 20): Pt[] {
  const toArt = placeOf(pl);
  return Array.from({ length: steps + 1 }, (_, i) =>
    toArt(edgeUV(pl.pose, i / steps)),
  );
}

/**
 * One wing from root (x0, y0), pointing `s` (+1 right, -1 left on screen),
 * `scale` of its stage's size; `dim` for the far wing in profile.
 */
function wing(
  k: Kit,
  pl: WingPlacement,
  lit: boolean,
  light: string,
  hot: string,
) {
  const { s, dim, pose: p } = pl;
  const L = p.span * pl.scale;
  const toArt = placeOf(pl);
  const edge = (t: number): Pt => edgeUV(p, t);
  /** A feather from art point b along `deg`, `len` long, `w` wide, a round tip. */
  const feather = (
    b: Pt,
    deg: number,
    len: number,
    w: number,
    fill: string,
    i: number,
    lit: boolean,
  ) => {
    const a = (deg * Math.PI) / 180;
    const d: Pt = [s * Math.cos(a), -Math.sin(a)];
    const n: Pt = [-d[1], d[0]];
    const P = (along: number, across: number) =>
      `${r1(b[0] + d[0] * along + n[0] * across)} ${r1(b[1] + d[1] * along + n[1] * across)}`;
    // A feather, not a tube: narrow at the quill, widest past halfway, a
    // soft point; the outer vane a little wider than the inner.
    const outline = `M${P(0, -w * 0.18)}C${P(len * 0.3, -w * 0.62)} ${P(len * 0.78, -w * 0.62)} ${P(len, -w * 0.04)}C${P(len * 0.8, w * 0.42)} ${P(len * 0.32, w * 0.5)} ${P(0, w * 0.18)}Z`;
    const quill = `M${P(w * 0.2, 0)}Q${P(len * 0.55, -w * 0.06)} ${P(len * 0.92, -w * 0.05)}`;
    const rim = `M${P(len * 0.55, -w * 0.5)}C${P(len * 0.78, -w * 0.52)} ${P(len * 0.95, -w * 0.25)} ${P(len, -w * 0.04)}`;
    return (
      k.path(outline, fill, k.ink, 1.05) +
      (p.downy
        ? ""
        : `<path d="${quill}" fill="none" stroke="${GLAZE.shade}" stroke-width="0.9" stroke-linecap="round"/>`) +
      `<path d="${rim}" fill="none" stroke="${GLAZE.gilt}" stroke-width="1.2" stroke-linecap="round"/>` +
      (lit
        ? k.lume(
            "twinkle",
            `<path d="${rim}" fill="none" stroke="${light}" stroke-width="2.8" stroke-opacity=".8" stroke-linecap="round"/><path d="${rim}" fill="none" stroke="${hot}" stroke-width="0.9" stroke-linecap="round"/>`,
            i,
            light,
          )
        : "")
    );
  };
  /** A row of feathers hanging from the edge between t0 and t1. */
  const row = (
    count: number,
    t0: number,
    t1: number,
    len: (t: number) => number,
    w: number,
    fill: string,
    base: number,
    lit: boolean,
  ) => {
    let out = "";
    // From the shoulder out, so each feather lies over the one inside it.
    for (let i = 0; i < count; i++) {
      const t = t0 + ((t1 - t0) * i) / Math.max(1, count - 1);
      const deg = p.inner + (p.outer - p.inner) * t;
      out += feather(
        toArt(edge(t)),
        deg,
        L * len(t) * p.featherLen,
        L * w,
        fill,
        base + i,
        lit,
      );
    }
    return out;
  };
  // The top edge, a glazed ridge with a gold line, drawn over the roots,
  // from the root along the level run and up the arch.
  const pts = [
    ...(pl.run ? [[pl.x, pl.y] as Pt] : []),
    ...Array.from({ length: 11 }, (_, i) => toArt(edge((i / 10) * 0.86))),
  ];
  // Small coverts along the run, so the arm reads as wing, not a rod.
  let run = "";
  const coverts = Math.floor(pl.run / 6);
  for (let i = 0; i < coverts; i++)
    run += feather(
      [pl.x + (s * (pl.run * (i + 0.5))) / coverts, pl.y],
      p.inner,
      L * 0.15,
      L * 0.2,
      GLAZE.white,
      60 + i,
      false,
    );
  const ridge = `M${pts.map((q) => q.map(r1).join(" ")).join("L")}`;
  return (
    row(
      p.primaries,
      p.starts[0],
      1,
      (t) => 0.4 + 0.36 * t,
      p.featherWidth,
      dim ? SHADE_2 : SHADE_1,
      0,
      lit,
    ) +
    row(
      p.primaries - 2,
      p.starts[1],
      0.84,
      (t) => 0.27 + 0.22 * t,
      p.featherWidth,
      dim ? SHADE_1 : "#f6f7fa",
      20,
      false,
    ) +
    row(
      p.primaries - 3,
      p.starts[2],
      0.74,
      (t) => 0.16 + 0.12 * t,
      p.featherWidth,
      GLAZE.white,
      40,
      false,
    ) +
    run +
    `<path d="${ridge}" fill="none" stroke="${k.ink}" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>` +
    `<path d="${ridge}" fill="none" stroke="${GLAZE.white}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>` +
    `<path d="${ridge}" fill="none" stroke="${GLAZE.gilt}" stroke-width="1.1" stroke-linecap="round" stroke-linejoin="round"/>` +
    crack(toArt, edge, p, light, hot)
  );
}

/** A gold-mended crack of light running down across the rows. */
function crack(
  toArt: (q: Pt) => Pt,
  edge: (t: number) => Pt,
  p: Pose,
  light: string,
  hot: string,
) {
  const [u, v] = edge(0.5);
  const q = (du: number, dv: number) =>
    toArt([u + du, v + dv])
      .map(r1)
      .join(" ");
  const d = `M${q(0, -0.04)}L${q(0.06, -0.14)}L${q(0.01, -0.24)}L${q(0.08, -0.34)}`;
  return (
    `<path d="${d}" fill="none" stroke="#000000" stroke-width="4.4" stroke-opacity=".3" stroke-linecap="round" stroke-linejoin="round"/>` +
    `<g class="lume" data-lume="pulse" data-i="2" data-color="${light}"><path d="${d}" fill="none" stroke="${light}" stroke-width="3" stroke-opacity=".9" stroke-linecap="round" stroke-linejoin="round"/></g>` +
    `<path d="${d}" fill="none" stroke="${hot}" stroke-width="0.9" stroke-linecap="round" stroke-linejoin="round"/>`
  );
}

/**
 * The wings for this view, each on the layer where it really is (CLAUDE.md,
 * "Layer each piece by where it really is in each view"; owner, 12 Dec):
 *  - from the front, behind the body (`wings`, drawn first);
 *  - from behind, in front of the back, the shoulders and the garment's back
 *    (`scarf`, drawn after the body and the head there): they grow from the
 *    shoulder blades toward the camera, the head rising above their roots;
 *  - in profile, the near wing in front of the body (`scarf`) and the far
 *    wing behind it (`wings`), higher, smaller and in shade.
 * Each piece is marked `data-wing="near|far|both"` for the layering test.
 * Stage II spreads them; Stage III lights their primaries.
 */
export function angelWings(
  k: Kit,
  light: string,
  hot: string,
  stage: number,
): [CreaturePart, string][] {
  const lit = stage >= 3;
  const out: [CreaturePart, string][] = [];
  // One group a layer and kind (the pair from the front or behind is one).
  for (const pl of wingLayout(k, stage)) {
    const svg = wing(k, pl, lit, light, hot);
    const last = out[out.length - 1];
    const tag = `<g data-wing="${pl.which}">`;
    if (last && last[0] === pl.layer && last[1].startsWith(tag))
      last[1] = last[1].slice(0, -4) + svg + "</g>";
    else out.push([pl.layer, `${tag}${svg}</g>`]);
  }
  return out;
}
