import type { BodyPaint, BodyView } from "../../../pets/pet-bodies";
import { mix } from "../../../pets/pet-colour";
import { deep, f, fill, form, lit, oval, shade, stroke } from "../../kit";
import { put } from "../around";
import { HAT_AT } from "../../quillpup-place";
import type { LookDraw, SkinLook } from "../look";
import { DOME, HELM } from "./helm";
import { helmBack } from "./helm-back";
import { BACK_SIGN, isBehind, mane, type Quill } from "./mane";

const ICE = "#9fdcf7";
const SNOW = "#ffffff";
/** An icicle from its root at (0, 0), growing up `l`, one face lit. */
const icicle = (p: BodyPaint, l: number, h: number, c = ICE, w = 1.5) => {
  const d = `M${-h} 2C${-h} ${f(-l * 0.4)} ${f(-h * 0.4)} ${f(-l * 0.8)} 0 ${-l}C${f(h * 0.4)} ${f(-l * 0.8)} ${h} ${f(-l * 0.4)} ${h} 2Z`;
  return (
    fill(d, c) +
    fill(
      `M0 ${-l}C${f(h * 0.4)} ${f(-l * 0.8)} ${h} ${f(-l * 0.4)} ${h} 2H${f(h * 0.2)}Z`,
      deep(c),
      0.42,
    ) +
    stroke(
      `M${f(-h * 0.4)} ${f(-l * 0.14)}L${f(-h * 0.14)} ${f(-l * 0.62)}`,
      SNOW,
      1.4,
      0.9,
    ) +
    stroke(d, p.line, w)
  );
};
const quill =
  (p: BodyPaint): Quill =>
  (row, i) =>
    icicle(
      p,
      row > 0 ? 15 : 13 + (i % 2) * 2.4,
      row > 0 ? 5 : 4.8,
      i % 2 ? ICE : lit(ICE, 0.3),
    );
/** A stag's horn of icicles, its foot at (0, 0), out to the right. */
const horn = (p: BodyPaint) =>
  put(icicle(p, 10, 2.6, lit(ICE, 0.2)), 10.6, -9.4, { turn: 74 }) +
  put(icicle(p, 9.4, 2.6, lit(ICE, 0.2)), 4.6, -6, { turn: -22 }) +
  put(icicle(p, 12, 2.8, lit(ICE, 0.2)), 12.4, -13, { turn: -8 }) +
  (() => {
    const beam =
      "M-3 2C0 -4 4 -8 9.6 -9.6C14 -11 16.4 -15 17.4 -22C20.4 -14 17 -6.6 10.6 -4.4C7 -3 4.6 -0.4 3.4 3Z";
    return (
      fill(beam, ICE) +
      fill(
        "M3.4 3C4.6 -0.4 7 -3 10.6 -4.4C17 -6.6 20.4 -14 17.4 -22C17.6 -14 15 -9 10 -7.2C5.6 -5.6 2.6 -2 1 2Z",
        deep(ICE),
        0.4,
      ) +
      stroke("M0 -1.4Q3.6 -6.4 9 -7.6", SNOW, 1.4, 0.9) +
      stroke(beam, p.line, 1.7)
    );
  })();
/** Snow lying along an edge, soft lumps of it. */
const drift = (
  p: BodyPaint,
  at: readonly (readonly [number, number, number])[],
) =>
  at.map(([x, y, r]) => oval(x, y, r + 1, r * 0.8 + 1, p.line)).join("") +
  at.map(([x, y, r]) => oval(x, y + 0.5, r, r * 0.8, "#c9e2f5")).join("") +
  at
    .map(([x, y, r]) => oval(x - 0.3, y - 0.4, r * 0.86, r * 0.6, SNOW))
    .join("");
const HORNS: Record<
  BodyView,
  readonly (readonly [x: number, y: number, sx: number])[]
> = {
  front: [
    [35, 31, -1],
    [65, 31, 1],
  ],
  front3q: [
    [35.6, 32, -0.72],
    [60, 30, 1],
  ],
  side: [
    [49, 30, 0.6],
    [55, 31, 0.92],
  ],
  back3q: [
    [64, 27, 0.74],
    [39, 28, -1],
  ],
  back: [
    [35, 28, -1],
    [65, 28, 1],
  ],
};
const horns = (p: BodyPaint, view: BodyView) =>
  HORNS[view].map(([x, y, sx]) => put(horn(p), x, y, { sx, sy: 1 })).join("");
/** The helm: clear ice, a nose guard, snow on its brow. */
function helm(p: BodyPaint, view: "front" | "front3q" | "side") {
  const { x, k } = HELM[view];
  const lean = { front: 0, front3q: -5, side: -13 }[view];
  const steel = p.c.accent;
  const m = 50 + lean;
  const facet = `M${m} 24L${m - 9} 46H${m + 9}Z`;
  // From the side it ends above the eye.
  const tip = view === "side" ? 47.6 : 54;
  const guard = `M${m - 4.6} 41L${m} ${tip}L${m + 4.6} 41Q${m} 37 ${m - 4.6} 41Z`;
  return put(
    form(
      p,
      `f-helm-${view}`,
      DOME,
      mix(steel, ICE, 0.35),
      shade([42, 38, 30, 20], deep(steel), 0.55) +
        fill(facet, lit(ICE, 0.35), 0.8) +
        stroke(
          `M${m - 9} 46L${m} 24L${m + 9} 46M31 34L36 47M69 34L64 47`,
          lit(ICE, 0.7),
          1.1,
          0.8,
        ) +
        oval(37, 31.6, 5, 2.2, "#fff", 0.8, -28),
    ) +
      fill(guard, lit(ICE, 0.2)) +
      stroke(guard, p.line, 1.5) +
      drift(p, [
        [28.6, 46.4, 4],
        [35, 44.4, 4.6],
        [65, 44.4, 4.6],
        [71.4, 46.4, 4],
        [42 + lean * 0.4, 43, 4.4],
        [58 + lean * 0.2, 43, 4.4],
        // Its nose guard is to one side: nothing between it and the ear.
        ...(view === "side" ? ([[47, 42.8, 4.6]] as const) : []),
      ]) +
      put(
        `<path d="M0 -5L3.4 0L0 5L-3.4 0Z" fill="#e8f8ff" stroke="${p.line}" stroke-width="1.3"/>`,
        m,
        40,
        { sx: view === "side" ? 0.7 : 1, sy: 1 },
      ),
    x - 50 * k,
    0,
    { sx: k, sy: 1 },
  );
}
/** A flake of six arms, (0, 0) its middle. */
const flake = (p: BodyPaint, r: number) => {
  const arm = [0, 60, 120, 180, 240, 300]
    .map((a) => {
      const [c, s] = [
        Math.cos((a * Math.PI) / 180),
        Math.sin((a * Math.PI) / 180),
      ];
      const at = (u: number, v: number) =>
        `${f((u * c - v * s) * r)} ${f((u * s + v * c) * r)}`;
      return `M0 0L${at(1, 0)}M${at(0.9, 0.3)}L${at(0.58, 0)}L${at(0.9, -0.3)}`;
    })
    .join("");
  return stroke(arm, p.line, r * 0.36 + 1.4) + stroke(arm, SNOW, r * 0.2 + 0.3);
};
/** Snow lying on a shoulder, two icicles off its edge; (0, 0) its middle. */
const pauldron = (p: BodyPaint) =>
  put(icicle(p, 6.4, 1.9), -4, 1, { turn: 180 }) +
  put(icicle(p, 7.4, 1.9), 1.6, 1.6, { turn: 180 }) +
  drift(p, [
    [-5, 0, 3.6],
    [4.6, 0, 3.6],
    [0, -1.6, 4.8],
  ]);
const SHOULDERS: Partial<
  Record<
    BodyView,
    {
      armL?: readonly [number, number, number];
      armR?: readonly [number, number, number];
    }
  >
> = {
  front: { armL: [35, 77, 1], armR: [65, 77, -1] },
  front3q: { armL: [32, 77.4, 0.7], armR: [56, 77.4, -1] },
  side: { armL: [50, 77.6, -1] },
};
const BROOCH: Partial<Record<BodyView, readonly [number, number]>> = {
  front: [50, 1],
  front3q: [43, 0.9],
  side: [37, 0.6],
};

/** Frost Knight: a helm of ice with a stag's horns, icicles for quills. */
const draw: LookDraw = (p, view) => {
  if (isBehind(view)) {
    const { x, sx } = BACK_SIGN[view];
    const dx = view === "back" ? 0 : 2;
    return {
      body: { quills: mane(p, view, quill(p), { base: deep(ICE) }) },
      on: {
        quills:
          horns(p, view) +
          put(
            helmBack(
              p,
              mix(p.c.accent, ICE, 0.35),
              lit(ICE, 0.3),
              stroke(
                "M50 21V52M37 24L34 50M63 24L66 50",
                lit(ICE, 0.7),
                1.2,
                0.8,
              ),
            ),
            dx,
            0,
          ) +
          // The same snow on its rim, all the way round.
          drift(p, [
            [25 + dx, 46.6, 4.2],
            [32.6 + dx, 48.8, 4.8],
            [75 + dx, 46.6, 4.2],
            [67.4 + dx, 48.8, 4.8],
            [41 + dx, 50.6, 5],
            [59 + dx, 50.6, 5],
            [50 + dx, 51, 5.2],
          ]) +
          put(flake(p, 7.6), x, 34.6, { sx, sy: 1 }),
      },
    };
  }
  const v = view as "front";
  const pad = SHOULDERS[v]!;
  const over = (at?: readonly [number, number, number]) =>
    at && put(pauldron(p), at[0], at[1], { sx: at[2], sy: 1 });
  const [bx, bk] = BROOCH[v]!;
  return {
    body: { hat: true, quills: mane(p, view, quill(p)) },
    instead: view === "side" ? {} : { earL: "", earR: "" },
    hat: horns(p, v) + helm(p, v),
    on: {
      body: put(
        `<circle r="6.4" fill="${p.c.accent}" stroke="${p.line}" stroke-width="1.6"/>` +
          flake(p, 4.4),
        bx,
        84.6,
        { sx: bk, sy: 1 },
      ),
      ...(pad.armL && { armL: over(pad.armL)! }),
      ...(pad.armR && { armR: over(pad.armR)! }),
    },
  };
};
export const frostKnight: SkinLook = { draw, hatAt: HAT_AT };
