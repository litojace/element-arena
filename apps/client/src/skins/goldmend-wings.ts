import type { CreaturePart } from "../creature-design";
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
 * The owner's stages (12 Dec): no wings at Stage I, the wings at Stage II,
 * their primaries lit at Stage III (with the halo turning behind the back,
 * goldmend-fx.ts).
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
  /** Where each row starts along the edge (primaries, secondaries, coverts). */
  starts: [number, number, number];
}
// Inside the rig's crop for the back layer, which a Goldmend widens for them
// (GOLDMEND_BOUNDS in animation/assets.ts; tests/unit/goldmend-art.test.ts).
// The spread is tucked in (owner, 14 Dec: "cánh vương ra rộng quá thu lại
// xíu"): about 15% narrower than draft 4 in every view.
const POSE: Pose = {
  span: 70,
  arch: [0.24, 1.1],
  tip: [0.98, 0.84],
  inner: -102,
  outer: -44,
  primaries: 11,
  starts: [0.1, 0.05, 0.03],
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
  span: 68,
  arch: [0.4, 0.9],
  tip: [1, 0.86],
  inner: -78,
  outer: -40,
  primaries: 11,
  starts: [0.24, 0.16, 0.08],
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
  lit: boolean,
  light: string,
  hot: string,
  scale = 1,
  dim = false,
  p: Pose = POSE,
) {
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
      p.starts[0],
      1,
      (t) => 0.4 + 0.36 * t,
      0.24,
      dim ? SHADE_2 : SHADE_1,
      0,
      lit,
    ) +
    row(
      p.primaries - 2,
      p.starts[1],
      0.84,
      (t) => 0.27 + 0.22 * t,
      0.24,
      dim ? SHADE_1 : "#f6f7fa",
      20,
      false,
    ) +
    row(
      p.primaries - 3,
      p.starts[2],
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
  const mark = (which: string, svg: string) =>
    `<g data-wing="${which}">${svg}</g>`;
  if (k.side) {
    const back = -k.side;
    return [
      [
        "wings",
        mark(
          "far",
          wing(
            k,
            // The far wing: from the far shoulder blade, higher on screen
            // (it is farther), so its upper edge shows above the near one.
            k.C - k.side * k.W * 0.62,
            k.T - 13,
            back,
            lit,
            light,
            hot,
            0.85,
            true,
            PROFILE_POSE,
          ),
        ),
      ],
      [
        "scarf",
        mark(
          "near",
          // Rooted at the shoulder blade, on the back's outline behind the
          // shoulder.
          wing(
            k,
            k.C - k.side * k.W * 0.88,
            k.T - 2,
            back,
            lit,
            light,
            hot,
            1,
            false,
            PROFILE_POSE,
          ),
        ),
      ],
    ];
  }
  // From behind the roots sit close together on the upper spine at the
  // shoulder blades, just under the head (the cut's top, T, is the nape).
  const root = k.back ? 6 : k.W * 0.5,
    y = k.T - (k.back ? 7 : 4),
    pose = k.back ? BACK_POSE : POSE;
  const pair = mark(
    "both",
    wing(k, k.C - root, y, -1, lit, light, hot, 1, false, pose) +
      wing(k, k.C + root, y, 1, lit, light, hot, 1, false, pose),
  );
  return [[k.back ? "scarf" : "wings", pair]];
}
