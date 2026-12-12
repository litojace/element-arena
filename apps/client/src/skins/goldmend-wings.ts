import { GLAZE } from "./goldmend-look";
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
 * Every stage is angelic, and the wings grow as the skin awakens:
 *  - Stage I: folded wings, the tips hanging down behind the shoulders;
 *  - Stage II: half spread;
 *  - Stage III: fully spread and raised, more primaries, their tips lit.
 *
 * On the art's `wings` layer: behind the body from the front and in
 * profile (as every back piece is), over the back from behind.
 */
type Pt = [number, number];
/**
 * A wing hangs from its top edge, as a bird's does from its arm: the edge
 * arches from the shoulder blade up and out to the wing's tip (a quadratic
 * through `arch`), and three rows of broad, round-tipped feathers hang from
 * it, all pointing down and out, turning outward toward the tip: the
 * primaries (longest, longer still toward the tip, so they make its point),
 * the secondaries, the coverts over their roots. In wing units: u outward,
 * v up, one unit `span` art units.
 */
interface Pose {
  span: number;
  arch: Pt;
  tip: Pt;
  /** The feathers' direction at the shoulder and at the tip (degrees, 0 outward, -90 down). */
  inner: number;
  outer: number;
  primaries: number;
}
// Inside the rig's crop for the back layer, which a Goldmend widens for them
// (GOLDMEND_BOUNDS in animation/assets.ts; tests/unit/goldmend-art.test.ts).
const POSES: Record<1 | 2 | 3, Pose> = {
  // Folded: the tip hangs down behind the shoulder.
  1: {
    span: 52,
    arch: [0.4, 0.62],
    tip: [0.62, -0.3],
    inner: -100,
    outer: -80,
    primaries: 6,
  },
  2: {
    span: 70,
    arch: [0.26, 0.95],
    tip: [0.96, 0.62],
    inner: -100,
    outer: -52,
    primaries: 9,
  },
  3: {
    span: 82,
    arch: [0.24, 1.1],
    tip: [0.98, 0.84],
    inner: -102,
    outer: -44,
    primaries: 11,
  },
};
const SHADE_1 = "#eef0f5",
  SHADE_2 = "#dfe4ee";

/**
 * One wing from root (x0, y0), pointing `s` (+1 right, -1 left on screen),
 * `scale` of its stage's size; `dim` for the far wing in profile.
 */
function wing(
  k: Kit,
  x0: number,
  y0: number,
  s: number,
  stage: 1 | 2 | 3,
  light: string,
  hot: string,
  scale = 1,
  dim = false,
) {
  const p = POSES[stage];
  const L = p.span * scale;
  const toArt = ([u, v]: Pt): Pt => [x0 + s * u * L, y0 - v * L];
  /** The top edge at t (0 the shoulder, 1 the tip). */
  const edge = (t: number): Pt => {
    const m = 1 - t;
    return [
      2 * m * t * p.arch[0] + t * t * p.tip[0],
      2 * m * t * p.arch[1] + t * t * p.tip[1],
    ];
  };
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
      `<path d="${quill}" fill="none" stroke="${GLAZE.shade}" stroke-width="0.9" stroke-linecap="round"/>` +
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
        L * len(t),
        L * w,
        fill,
        base + i,
        lit,
      );
    }
    return out;
  };
  // The top edge, a glazed ridge with a gold line, drawn over the roots.
  const pts = Array.from({ length: 11 }, (_, i) =>
    toArt(edge((i / 10) * 0.86)),
  );
  const ridge = `M${pts.map((q) => q.map(r1).join(" ")).join("L")}`;
  return (
    row(
      p.primaries,
      0.1,
      1,
      (t) => 0.4 + 0.36 * t,
      0.24,
      dim ? SHADE_2 : SHADE_1,
      0,
      stage >= 3,
    ) +
    row(
      p.primaries - 2,
      0.05,
      0.84,
      (t) => 0.27 + 0.22 * t,
      0.24,
      dim ? SHADE_1 : "#f6f7fa",
      20,
      false,
    ) +
    row(
      p.primaries - 3,
      0.03,
      0.74,
      (t) => 0.16 + 0.12 * t,
      0.24,
      GLAZE.white,
      40,
      false,
    ) +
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

/** Both wings for this view and stage. */
export function angelWings(k: Kit, light: string, hot: string, stage: number) {
  const st = Math.min(3, Math.max(1, stage)) as 1 | 2 | 3;
  if (k.side) {
    // In profile both wings sweep back: the far one higher, smaller and in
    // shade behind the near one.
    const back = -k.side;
    return (
      wing(
        k,
        k.C - k.side * k.W * 0.1,
        k.T - 6,
        back,
        st,
        light,
        hot,
        0.85,
        true,
      ) + wing(k, k.C - k.side * k.W * 0.45, k.T - 1, back, st, light, hot)
    );
  }
  // From the front the roots sit behind the shoulders (the body hides them);
  // from behind, on the shoulder blades either side of the spine.
  const root = k.back ? 8 : k.W * 0.5,
    y = k.T - (k.back ? 1 : 4);
  return (
    wing(k, k.C - root, y, -1, st, light, hot) +
    wing(k, k.C + root, y, 1, st, light, hot)
  );
}
