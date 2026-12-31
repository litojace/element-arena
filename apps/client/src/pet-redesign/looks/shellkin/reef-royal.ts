import type { BodyPaint, BodyView } from "../../../pets/pet-bodies";
import { mix } from "../../../pets/pet-colour";
import { deep, f, fill, form, lit, oval, stroke } from "../../kit";
import { put } from "../around";
import { all, circlet } from "../circlet";
import type { LookDraw, SkinLook } from "../look";
import { roundDome, type Placed } from "./around-dome";
import {
  CROWN,
  domeOf,
  HAT_AT,
  HEADBAND,
  isBehind,
  onDome,
  overDome,
  pastShell,
} from "./dome";

const SUN = "#ffc35a";
const GRAPE = "#a978e8";
const PEARL = "#fffdf5";
/** Branching coral, its foot at (0, 0). */
const branch = (p: BodyPaint, c: string) => {
  const d =
    "M0 3V-9M0 -3C-6 -6 -8 -10 -8 -16M0 -7C5 -9 8 -13 8 -19M0 -9C-1 -14 -1 -18 -1 -23M-8 -11Q-12 -12 -13 -16M8 -14Q12 -14 13 -18";
  return (
    stroke(d, p.line, 7.4) +
    stroke(d, c, 4.4) +
    stroke("M-1 1V-8M-1.8 -10V-21M-8.8 -11V-15M7 -13V-17", lit(c, 0.8), 1.3)
  );
};
/** Three tube sponges, open at the top. */
const tubes = (p: BodyPaint, c: string) =>
  (
    [
      [-6, 12, 3.6],
      [6, 9.6, 3.4],
      [0, 18, 4.4],
    ] as const
  )
    .map(([x, h, r]) => {
      const d = `M${x - r * 0.8} 3L${x - r} ${-h}H${x + r}L${x + r * 0.8} 3Z`;
      return (
        fill(d, c) +
        fill(
          `M${x + r * 0.2} 3V${-h}H${x + r}L${x + r * 0.8} 3Z`,
          deep(c),
          0.4,
        ) +
        stroke(d, p.line, 1.6) +
        `<ellipse cx="${x}" cy="${-h}" rx="${r + 0.5}" ry="${f(r * 0.5)}" fill="${deep(deep(c))}" stroke="${p.line}" stroke-width="3"/>` +
        `<ellipse cx="${x}" cy="${-h}" rx="${r + 0.5}" ry="${f(r * 0.5)}" fill="none" stroke="${lit(c, 0.6)}" stroke-width="1.3"/>`
      );
    })
    .join("");
/** An anemone, its arms waving. */
const anemone = (p: BodyPaint, c: string) => {
  const arms =
    "M-5 0C-9 -3 -10 -7 -8 -10M-2.6 -1C-5 -6 -4 -9 -5 -13M0 -1C1 -6 -1 -10 1 -14M2.6 -1C5 -6 4 -9 6 -12M5 0C9 -3 9 -6 10 -9";
  return (
    stroke(arms, p.line, 5) +
    stroke(arms, c, 2.6) +
    `<path d="M-7 3C-7 -3 7 -3 7 3Z" fill="${mix(c, "#ffffff", 0.5)}" stroke="${p.line}" stroke-width="1.5"/>`
  );
};
/** The palace gate: two clam halves for doors, a pearl over them. */
const gate = (p: BodyPaint) => {
  const arch = "M-10 11V-2C-10 -13 10 -13 10 -2V11Z";
  return (
    stroke(arch, p.line, 6.4) +
    stroke(arch, "#ffe3b0", 3.6) +
    fill(arch, "#17626d") +
    fill(
      "M-8 11V0C-8 -6 -3 -9 -0.6 -9V11ZM8 11V0C8 -6 3 -9 0.6 -9V11Z",
      p.c.trim,
    ) +
    stroke("M-4.4 11V-6M4.4 11V-6", deep(p.c.accent), 1.2, 0.7) +
    `<circle cy="-13.6" r="3.6" fill="${PEARL}" stroke="${p.line}" stroke-width="1.5"/>` +
    oval(-1, -14.6, 1.1, 0.8, "#fff")
  );
};
/** A crown of scallops with pearls between, (0, 0) where it sits. */
const crown = (p: BodyPaint, view: BodyView) => {
  const scallop = (i: number, c: string) =>
    form(
      p,
      `scallop-${i}`,
      "M-3 2C-9 -1 -10 -8 -6 -12Q-3 -15.4 0 -15.4Q3 -15.4 6 -12C10 -8 9 -1 3 2Z",
      c,
      stroke(
        "M0 2V-14M-1.4 1L-5.4 -11M1.4 1L5.4 -11M-2 0L-8 -6M2 0L8 -6",
        deep(c),
        1.3,
        0.75,
      ) + oval(-3, -10, 2.4, 1.6, "#fff", 0.55, -30),
      { w: 1.7 },
    );
  const pearl = `<circle r="1.9" fill="${PEARL}" stroke="${p.line}" stroke-width="1"/>`;
  return circlet(
    p,
    view,
    { ...HEADBAND, color: "#ffe08a", y: -0.6, thick: 4.4 },
    [
      { lon: 0, svg: scallop(2, p.c.accent), size: 1.02 },
      { lon: 180, svg: scallop(3, p.c.accent), size: 0.9 },
      { lon: -58, svg: scallop(0, SUN), size: 0.74 },
      { lon: 58, svg: scallop(1, SUN), size: 0.74 },
      { lon: 122, svg: scallop(4, SUN), size: 0.74 },
      { lon: 238, svg: scallop(5, SUN), size: 0.74 },
      ...all([0, 40, 80, 120, 160, 200, 240, 280, 320], pearl, { flat: true }),
    ],
  );
};
/** What grows round its shell, clear of the gate behind and the head in front. */
const garden = (p: BodyPaint): readonly Placed[] => [
  { lon: 62, down: 12, out: 0.76, draw: () => branch(p, p.c.accent) },
  { lon: 104, down: 14, out: 0.74, size: 0.9, draw: () => tubes(p, GRAPE) },
  { lon: 124, down: 13, out: 0.74, size: 0.92, draw: () => branch(p, SUN) },
  { lon: 238, down: 13, out: 0.74, draw: () => branch(p, p.c.accent) },
  { lon: 270, down: 14, out: 0.74, size: 0.9, draw: () => tubes(p, SUN) },
  { lon: 298, down: 12, out: 0.76, size: 0.92, draw: () => branch(p, GRAPE) },
  { lon: 84, down: 29, out: 0.9, size: 0.8, draw: () => anemone(p, "#ff9ac0") },
  {
    lon: 276,
    down: 29,
    out: 0.9,
    size: 0.8,
    draw: () => anemone(p, "#9be8c8"),
  },
];

/** Reef Royal: a coral court on its shell, a gate behind, a scallop crown. */
const draw: LookDraw = (p, view) => {
  const { x, half } = domeOf(view);
  const at = CROWN[view];
  const reef = roundDome(view, garden(p));
  const sea = mix(p.c.body, "#1e7f9c", 0.5);
  return {
    body: {
      shell: {
        dome: sea,
        smooth: true,
        on: overDome(
          view,
          oval(38, 44, 17, 11, lit(p.c.body, 0.4), 0.6, -20) +
            stroke(
              "M20 52Q26 48 32 52T44 52M56 48Q62 44 68 48T80 48M30 64Q36 60 42 64T54 64M62 62Q68 58 74 62",
              lit(p.c.body, 0.8),
              1.8,
              0.6,
            ) +
            fill("M10 70Q22 64 34 68T58 68T90 66V80H10Z", "#ffe3b0"),
        ),
        rim: lit("#f3cf8c", 0.2),
        onRim: [-0.9, -0.66, -0.4, -0.14, 0.14, 0.4, 0.66, 0.9]
          .map((n, i) =>
            oval(
              x + n * half,
              78 - 5 * n * n,
              1.9,
              1.3,
              i % 2 ? p.c.trim : PEARL,
            ),
          )
          .join(""),
      },
    },
    behind: {
      body: (pastShell(view, crown(p, view)).body ?? "") + reef.far,
    },
    hat: at && put(crown(p, view), at.x, at.y, { sx: at.k }),
    on: {
      body: (isBehind(view) ? onDome(view, gate(p), 50, 58) : "") + reef.near,
    },
  };
};
export const reefRoyal: SkinLook = { draw, hatAt: HAT_AT };
