import type { BodyPaint, BodyView } from "../../../pets/pet-bodies";
import { mix } from "../../../pets/pet-colour";
import { deep, f, fill, form, lit, shade, stroke } from "../../kit";
import { CROWN, leaf } from "../../leaf";
import { NEAR_ARM } from "../../sproutling-place";
import { put } from "../around";
import { blossom } from "../flower";
import type { LookDraw, SkinLook } from "../look";
import { wrapped } from "./wrap";

const GOLD = "#ffc53d";
const CREAM = "#fff4e6";
const TIP = -23;
/**
 * Its parasol, opened over its head on the stem its leaves grow from: (0, 0)
 * where the shaft meets the paper, six petals of paper round the ribs.
 */
function parasol(p: BodyPaint, bells: readonly number[]) {
  const rose = p.c.accent;
  const ends = [-39, -27, -10, 10, 27, 39];
  const edgeY = (x: number) => f(4 - (x / 39) ** 2 * 6);
  // Each panel ends in a cherry petal's notch.
  const lip = (a: number, b: number) => {
    const m = (a + b) / 2,
      w = b - a,
      y = edgeY(m) + 5;
    return `C${f(a + w * 0.04)} ${f(y - 0.4)} ${f(m - w * 0.2)} ${f(y + 1.8)} ${f(m)} ${f(y - 1)}C${f(m + w * 0.2)} ${f(y + 1.8)} ${f(b - w * 0.04)} ${f(y - 0.4)} ${b} ${edgeY(b)}`;
  };
  const rib = (x: number) => `Q${f(x * 0.86)} ${f(TIP + 8)} ${x} ${edgeY(x)}`;
  const panels = ends
    .slice(1)
    .map((b, i) => {
      const a = ends[i]!;
      const d = `M0 ${TIP}${rib(a)}${lip(a, b)}Q${f(b * 0.86)} ${f(TIP + 8)} 0 ${TIP}Z`;
      const paper = i % 2 ? CREAM : lit(rose, 0.24);
      return (
        fill(d, paper) +
        (b > 12 ? fill(d, deep(i % 2 ? "#f3c9b8" : rose), 0.3) : "") +
        stroke(d, p.line, 1.4)
      );
    })
    .join("");
  const whole = `M0 ${TIP}${rib(-39)}${ends
    .slice(1)
    .map((b, i) => lip(ends[i]!, b))
    .join("")}Q${f(39 * 0.86)} ${f(TIP + 8)} 0 ${TIP}Z`;
  return (
    stroke("M0 18V-2", p.line, 4) +
    stroke("M0 18V-2", "#a9713f", 2.2) +
    bells
      .map((x) => {
        const y = edgeY(x) + 3;
        return (
          stroke(`M${x} ${y}v5.4`, mix(rose, deep(rose), 0.8), 1.7) +
          `<path d="M${x - 4.2} ${y + 12.4}C${x - 3.4} ${y + 9} ${x - 3.4} ${y + 5} ${x} ${y + 4.8}C${x + 3.4} ${y + 5} ${x + 3.4} ${y + 9} ${x + 4.2} ${y + 12.4}Q${x} ${y + 14.4} ${x - 4.2} ${y + 12.4}Z" fill="${GOLD}" stroke="${p.line}" stroke-width="1.3" stroke-linejoin="round"/>` +
          stroke(`M${x - 1.6} ${y + 7.4}v3`, lit(GOLD, 0.8), 1.1) +
          `<circle cx="${x}" cy="${y + 14.2}" r="1.4" fill="${deep(GOLD)}" stroke="${p.line}" stroke-width=".9"/>`
        );
      })
      .join("") +
    panels +
    blossom(p, -18, -6, 6.4, { color: CREAM, heart: rose, flat: 0.8, w: 1 }) +
    blossom(p, 1, -5.6, 7, {
      color: lit(rose, 0.3),
      heart: deep(rose),
      flat: 0.82,
      w: 1,
    }) +
    blossom(p, 19.4, -7, 5.4, { color: CREAM, heart: rose, flat: 0.8, w: 1 }) +
    stroke(whole, p.line, 1.9) +
    // The finial: a gold bud.
    `<path d="M0 ${TIP - 7}Q4 ${TIP - 3} 2.6 ${TIP + 1.4}H-2.6Q-4 ${TIP - 3} 0 ${TIP - 7}Z" fill="${GOLD}" stroke="${p.line}" stroke-width="1.4" stroke-linejoin="round"/>`
  );
}
/** A great bow, tied behind it: (0, 0) its knot. */
function bow(p: BodyPaint) {
  const c = lit(p.c.accent, 0.08);
  const side = (dir: 1 | -1) => {
    const loop =
      "M1 -2C8 -13 22 -14 24.6 -7C26.6 0 21 8.6 13 7.4C7 6.4 3 3 1 1.4Z";
    return put(
      form(
        p,
        `bow${dir}`,
        loop,
        c,
        fill("M1 0C9 -6 16 -6 21 -1C16 4 8 4 1 0Z", deep(c), 0.55) +
          stroke("M5 -5.6C11 -11.4 18 -11.8 21.4 -8.4", lit(c, 0.7), 1.8, 0.9),
        { w: 1.7 },
      ),
      0,
      0,
      { sx: dir, sy: 1 },
    );
  };
  const tail = (dir: 1 | -1) =>
    put(
      form(
        p,
        `end${dir}`,
        "M1 1C5 5 8 11 8.6 17L13.6 14.4L16.6 18.6C16 11 11 4 4 -1Z",
        mix(c, deep(c), 0.3),
        stroke("M8.4 17L13.6 14.2L16.6 18.6", GOLD, 3),
        { w: 1.5 },
      ),
      0,
      0,
      { sx: dir, sy: 1 },
    );
  return (
    tail(-1) +
    tail(1) +
    side(-1) +
    side(1) +
    `<rect x="-4.4" y="-5" width="8.8" height="10" rx="3.4" fill="${GOLD}" stroke="${p.line}" stroke-width="1.6"/>` +
    stroke("M-1.8 -2.6v4.6", lit(GOLD, 0.8), 1.2)
  );
}
/** Where the coat's collar crosses, in each view that shows it. */
const COLLAR: Partial<Record<BodyView, { l: string; r: string }>> = {
  front: { l: "M27 70Q36 79 55 84", r: "M73 70Q64 79 45 84" },
  front3q: { l: "M22 70Q28 79 43 84", r: "M72 66Q58 80 33 84" },
  side: { l: "M23 74Q28 80 33 84", r: "M64 66Q48 82 27 83" },
};
function robe(p: BodyPaint, view: BodyView) {
  const c = mix(p.c.accent, "#a3155f", 0.55);
  const cut = COLLAR[view];
  const hem = cut
    ? view === "front"
      ? "M18 68Q30 76 50 79.4Q70 76 82 68V90H18Z"
      : view === "front3q"
        ? "M18 68Q26 77 38 79.6Q58 76 82 62V90H18Z"
        : "M18 72Q26 79 31 80Q52 76 66 62L82 58V90H18Z"
    : "M18 61Q50 67 82 61V90H18Z";
  return wrapped(
    p,
    view,
    "robe",
    fill(hem, c) +
      shade([44, 62, 30, 22], deep(c), 0.34) +
      (cut
        ? [cut.l, cut.r]
            .map((d) => stroke(d, p.line, 5.4) + stroke(d, CREAM, 3.2))
            .join("")
        : stroke(hem.split("V")[0]!, p.line, 5) +
          stroke(hem.split("V")[0]!, CREAM, 3)) +
      stroke("M16 81Q50 87.4 84 81", p.line, 6.8) +
      stroke("M16 81Q50 87.4 84 81", GOLD, 4.6) +
      stroke("M16 80Q50 86.2 84 80", lit(GOLD, 0.8), 0.9, 0.9),
  );
}
/** Where its bow is: from the front its loops show past it on both sides. */
const BOW: Record<BodyView, { x: number; y: number; sx: number; k: number }> = {
  front: { x: 50, y: 71.8, sx: 1.42, k: 1 },
  front3q: { x: 70, y: 71.8, sx: 0.82, k: 1 },
  side: { x: 74, y: 71.8, sx: 0.56, k: 1 },
  back3q: { x: 59, y: 69.8, sx: 0.98, k: 1.05 },
  back: { x: 50, y: 69.8, sx: 1.14, k: 1.1 },
};
const BELLS: Record<BodyView, readonly number[]> = {
  front: [-31, 31],
  front3q: [-24, 33],
  side: [-34, 26],
  back3q: [-33, 22],
  back: [-31, 31],
};

/** Spring Festival: a paper parasol of petals, a festival coat, a great bow. */
const draw: LookDraw = (p, view) => {
  const { x } = CROWN[view];
  const behind = view === "back" || view === "back3q";
  const at = BOW[view];
  const tied = put(bow(p), at.x, at.y, { sx: at.sx, sy: at.k });
  const sprout = (dir: 1 | -1) =>
    leaf(p, x, 39, {
      long: 13,
      half: 4.6,
      up: 22,
      dir,
      arch: 2,
      veins: false,
      w: 1.4,
    });
  return {
    body: { marks: " ", tail: "" },
    instead: {
      top: `<g class="pet-sprout">${sprout(-1)}${sprout(1)}</g>`,
    },
    top: put(parasol(p, BELLS[view]), x, 22, { turn: 5 }),
    behind: behind ? {} : { body: tied },
    on: { body: robe(p, view) },
    // From behind it is nearer than its feet.
    ...(behind && { front: tied, under: NEAR_ARM[view] ?? "top" }),
  };
};
/** The parasol sways on the foot of its shaft. */
const foot = (view: BodyView) => [CROWN[view].x, 40] as const;
export const festival: SkinLook = {
  draw,
  pivot: {
    front: foot("front"),
    front3q: foot("front3q"),
    side: foot("side"),
    back3q: foot("back3q"),
    back: foot("back"),
  },
};
