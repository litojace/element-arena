import type { BodyPaint } from "../pets/pet-bodies";
import { f, stroke } from "./kit";
import type { KeptJoints, KeptPart } from "./moves/kept";
import { wholeCoat } from "./quillpup-coat";
import { fan, quillRows } from "./quills";
import type { PetDesign } from "./registry";

/**
 * Quillpup curled up, seen from its face: the coat of its back come round
 * over its face and its belly from both sides, down to a gap its nose looks
 * out of. Two halves, each growing from its own edge of the coat.
 */
const MIDDLE = { x: 50, y: 58 };
/** The whole ball: its own coat (as its look has it from behind), closed below. */
const ball = (p: BodyPaint, coat: string) =>
  fan(p, {
    ...MIDDLE,
    from: 20,
    to: 160,
    n: 9,
    root: 25,
    tip: 33,
    tone: 0.45,
    taper: 0,
  }) +
  `<clipPath id="${p.id("ball-low")}"><path d="M23 60A27 29.6 0 0 0 77 60V50H23Z"/></clipPath>` +
  `<g clip-path="url(#${p.id("ball-low")})">` +
  quillRows(
    p,
    [
      { x: 50, y: 86, half: 13, n: 2 },
      { x: 50, y: 78, half: 21, n: 4 },
    ],
    11.4,
  ) +
  `</g>` +
  coat;

/** The seam the halves meet in, quill over quill, `x` its middle; the nose's gap at (`x`, `nose`). */
const seam = (x: number, nose: number) => {
  let d = `M${x} 27`;
  for (let y = 30, side = 1; y < nose - 5; y += 7, side = -side)
    d += `L${f(x + side * 2.6)} ${y}`;
  d += `L${f(x - 1)} ${f(nose - 5)}C${f(x + 7)} ${f(nose - 4.6)} ${f(x + 7)} ${f(nose + 4.6)} ${f(x - 1)} ${f(nose + 5)}`;
  for (let y = nose + 9, side = 1; y < 88; y += 7, side = -side)
    d += `L${f(x + side * 2.6)} ${f(y)}`;
  return `${d}L${x} 89`;
};
const half = (p: BodyPaint, name: string, region: string, svg: string) =>
  `<clipPath id="${p.id(name)}"><path clip-rule="evenodd" d="${region}"/></clipPath><g clip-path="url(#${p.id(name)})">${svg}</g>`;
const FOLDS = {
  // [where the halves meet, where the nose is]
  front: { x: 50, nose: 65.4 },
  front3q: { x: 38.6, nose: 65.4 },
} as const;

export const quillpupKept: NonNullable<PetDesign["kept"]> = (
  p,
  view,
  _,
  behind,
): KeptPart[] => {
  if (view === "back" || view === "back3q") return [];
  const whole = ball(p, behind.ball ?? behind.quills ?? wholeCoat(p, "back"));
  if (view === "side") {
    // Its whole coat round from its back, but for its nose.
    const gap = "M20.6 64.6a5.2 4.8 0 1 0 10.4 0a5.2 4.8 0 1 0 -10.4 0Z";
    return [
      {
        layer: "closeR",
        svg:
          half(p, "ball-side", `M0 0H110V110H0Z${gap}`, whole) +
          stroke(gap, p.line, 1.6),
        over: "eyesJoy",
      },
    ];
  }
  const { x, nose } = FOLDS[view];
  const line = seam(x, nose);
  // Its nose's gap, on the left half too.
  const gap = `M${f(x + 4)} ${f(nose - 5)}H${f(x - 1)}C${f(x - 8)} ${f(nose - 4.6)} ${f(x - 8)} ${f(nose + 4.6)} ${f(x - 1)} ${f(nose + 5)}H${f(x + 4)}`;
  return [
    {
      layer: "closeL",
      svg:
        half(
          p,
          "ball-left",
          `M-10 0H${f(x + 4)}V${f(nose - 5)}${gap.slice(gap.indexOf("H"))}V110H-10Z`,
          whole,
        ) + stroke(gap.slice(0), p.line, 1.6),
      over: "eyesJoy",
    },
    {
      layer: "closeR",
      svg:
        half(p, "ball-right", `${line}V110H110V0H${x}Z`, whole) +
        stroke(line, p.line, 1.6),
      over: "closeL",
    },
  ];
};
/** Each half grows from the ball's own edge. */
export const QUILLPUP_KEPT: KeptJoints = {
  front: {
    closeL: { pivot: [27, 60], parent: "head" },
    closeR: { pivot: [73, 60], parent: "head" },
  },
  front3q: {
    closeL: { pivot: [27, 60], parent: "head" },
    closeR: { pivot: [73, 60], parent: "head" },
  },
  side: { closeR: { pivot: [73, 60], parent: "head" } },
};
