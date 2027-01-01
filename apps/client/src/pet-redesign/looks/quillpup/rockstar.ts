import type { BodyPaint, BodyView } from "../../../pets/pet-bodies";
import { deep, f, fill, form, lit, stroke } from "../../kit";
import { wholeCoat } from "../../quillpup-coat";
import { fan, quillRows, type Row } from "../../quills";
import { put } from "../around";
import type { LookDraw, SkinLook } from "../look";
import { collar } from "./collar";
import { isBehind } from "./mane";

const STEEL = "#dfe4f2";
/** The mohawk's red, and the black of the coat it stands in. */
const dyed = (p: BodyPaint): BodyPaint => ({
  ...p,
  c: { ...p.c, belly: "#ffb3a8" },
});
const black = (p: BodyPaint): BodyPaint => ({
  ...p,
  c: { ...p.c, accent: "#34364f", belly: "#a9afc8" },
});
/** The mohawk: one crest of quills along the middle of its crown, two deep. */
const CREST: Record<
  BodyView,
  readonly [
    x: number,
    y: number,
    from: number,
    to: number,
    n: number,
    sweep: number,
  ]
> = {
  front: [50, 57, -110, -70, 3, 0],
  front3q: [50, 57, -112, -34, 5, 6],
  side: [54, 58, -124, 6, 8, 8],
  back3q: [52, 55, -112, -62, 3, -4],
  back: [50, 55, -110, -70, 3, 0],
};
/** From behind it runs on down the middle of its back. */
const FALL: Row[] = [
  { x: 50, y: 60, half: 5.4, n: 1, rise: 0 },
  { x: 50, y: 51, half: 7, n: 1, rise: 0 },
  { x: 50, y: 42, half: 8.4, n: 2, rise: 0 },
];
function mohawk(p: BodyPaint, view: BodyView) {
  const [x, y, from, to, n, sweep] = CREST[view];
  const red = dyed(p);
  const wide = (to - from) / n;
  // It starts at its hairline, not at the middle of its head.
  const R = 17;
  const at = (deg: number) =>
    `${f(x + R * Math.cos((deg * Math.PI) / 180))} ${f(y + R * Math.sin((deg * Math.PI) / 180))}`;
  const clip = p.id(`crest-${view}`);
  return (
    (isBehind(view)
      ? put(quillRows(red, FALL, 13), view === "back" ? 0 : 4, 0)
      : "") +
    `<clipPath id="${clip}"><path clip-rule="evenodd" d="M-20 -30H130V120H-20ZM${x - R} ${y}A${R} ${R} 0 1 0 ${x + R} ${y}A${R} ${R} 0 1 0 ${x - R} ${y}Z"/></clipPath><g clip-path="url(#${clip})">` +
    fan(red, {
      ...{ x, y, from, to: to + wide * 0.3, n: n + 1, sweep },
      ...{ root: 26, tip: 47, tone: 0.55, taper: 0.2 },
    }) +
    fan(red, {
      ...{ x, y, from: from + wide * 0.1, to: to - wide * 0.1, n, sweep },
      ...{ root: 14, tip: 43, taper: 0.24 },
    }) +
    `</g>` +
    stroke(`M${at(from)}A${R} ${R} 0 0 1 ${at(to + wide * 0.3)}`, p.line, 1.8)
  );
}
/** Its guitar standing up, (0, 0) the middle of its body: cut like a bolt. */
function guitar(p: BodyPaint) {
  const c = p.c.trim;
  const body =
    "M-5 -13C-10 -19 -17 -17 -16 -10C-15 -5 -13 -3 -15 3C-19 13 -11 21 0 20C11 21 19 13 15 3C13 -3 13 -7 16 -14C18 -20 11 -20 5 -13Z";
  const guard = "M-5 -8C-10 -4 -8 2 -10 8C-9 14 -3 15 2 13C8 10 5 0 5 -8Z";
  return (
    `<rect x="-2.7" y="-51" width="5.4" height="42" rx="1.6" fill="#7a4a2c" stroke="${p.line}" stroke-width="1.8"/>` +
    [-44, -38, -32, -26, -20]
      .map((y) => stroke(`M-1.8 ${y}H1.8`, STEEL, 1))
      .join("") +
    form(
      p,
      "g-head",
      "M-4 -50L-5.4 -62L3 -66L5 -50Z",
      p.c.accent,
      fill("M1 -67H7V-49H2Z", deep(p.c.accent), 0.5),
      { w: 1.7 },
    ) +
    [-60, -55]
      .map(
        (y) =>
          `<circle cx="-7" cy="${y}" r="1.6" fill="${STEEL}" stroke="${p.line}" stroke-width="1"/>`,
      )
      .join("") +
    form(
      p,
      "g-body",
      body,
      c,
      fill("M7 -22H22V24H3Q12 6 7 -22Z", deep(c), 0.4) +
        stroke(
          "M-12 -12Q-9 -13.4 -7.4 -11M-13.6 8Q-14 13 -10 15.6",
          lit(c, 0.95),
          2,
          0.95,
        ),
      { w: 2 },
    ) +
    fill(guard, "#fff7ea") +
    stroke(guard, p.line, 1.3) +
    `<rect x="-5.4" y="-3.4" width="10" height="3.4" rx="1.4" fill="#2b2d42"/><rect x="-5.6" y="3" width="10" height="3.4" rx="1.4" fill="#2b2d42"/>` +
    `<rect x="-6" y="11" width="11" height="3.2" rx="1.2" fill="${STEEL}" stroke="${p.line}" stroke-width="1"/>` +
    stroke("M-1.3 -48V12M1.3 -48V12", STEEL, 0.7) +
    `<circle cx="9.6" cy="8" r="2" fill="${STEEL}" stroke="${p.line}" stroke-width="1"/><circle cx="9" cy="14" r="1.8" fill="${STEEL}" stroke="${p.line}" stroke-width="1"/>`
  );
}
/** Slung over its back, its neck past one shoulder. */
const SLUNG: Record<
  BodyView,
  { x: number; y: number; turn: number; sx: number }
> = {
  front: { x: 23, y: 71, turn: 43, sx: 1.04 },
  front3q: { x: 75, y: 70, turn: 28, sx: 0.86 },
  side: { x: 84, y: 66, turn: 12, sx: 0.5 },
  back3q: { x: 63, y: 66, turn: -38, sx: 0.92 },
  back: { x: 58, y: 66, turn: -42, sx: 1 },
};
const stud = (p: BodyPaint, x: number, y: number) =>
  `<circle cx="${x}" cy="${y}" r="1.9" fill="${STEEL}" stroke="${p.line}" stroke-width="1"/>`;
/** The jacket: leather, open on its belly, studs along its edge, the strap. */
const JACKET: Partial<
  Record<
    BodyView,
    {
      l: string;
      r?: string;
      strap: string;
      studs: readonly (readonly [number, number])[];
    }
  >
> = {
  front: {
    l: "M31 70H44Q42 80 45 91H36Q30 86 31 70Z",
    r: "M69 70H56Q58 80 55 91H64Q70 86 69 70Z",
    strap: "M38 73Q48 80 64 88",
    studs: [
      [41.4, 83],
      [42.4, 88],
      [58.6, 83],
      [57.6, 88],
    ],
  },
  front3q: {
    l: "M31 70H37Q34.6 80 37 91H33Q30 86 31 70Z",
    r: "M69 70H50Q52.4 80 50 91H64Q70 86 69 70Z",
    strap: "M34 74Q44 80 60 89",
    studs: [
      [53, 87.4],
      [35, 86],
    ],
  },
  side: {
    l: "M71 70H45Q43 80 45.6 91H64Q71 86 71 70Z",
    strap: "M38 76Q48 80 62 90",
    studs: [[48, 87.6]],
  },
};
function jacket(p: BodyPaint, view: BodyView) {
  const at = JACKET[view];
  if (!at) return "";
  const leather = "#26263a";
  const id = p.id("jacket");
  const x = view === "side" ? 52 : 50;
  return (
    `<clipPath id="${id}"><path d="M${x} 70.6C${x + 12} 70.6 ${x + 16.6} 75 ${x + 16.6} 79C${x + 16.6} 86 ${x + 10} 89.8 ${x} 89.8C${x - 10} 89.8 ${x - 16.6} 86 ${x - 16.6} 79C${x - 16.6} 75 ${x - 12} 70.6 ${x} 70.6Z"/></clipPath><g clip-path="url(#${id})">` +
    [at.l, at.r ?? ""]
      .map((d) => d && fill(d, leather) + stroke(d, lit(leather, 0.4), 1.4))
      .join("") +
    stroke(at.strap, p.line, 4.6) +
    stroke(at.strap, p.c.accent, 2.6) +
    `</g>` +
    at.studs.map(([a, b]) => stud(p, a, b)).join("")
  );
}
/** A bolt painted over one eye. */
const BOLT: Partial<Record<BodyView, readonly [number, number, number]>> = {
  front: [61, 57, 1],
  front3q: [48.6, 57, 0.95],
  side: [38, 57, 0.8],
};
const bolt = (p: BodyPaint, x: number, y: number, k: number) =>
  put(
    fill("M3 -15L-8 2L-1 2L-4 17L8 -2L1.4 -2L6 -14Z", p.c.accent) +
      stroke("M3 -15L-8 2L-1 2L-4 17L8 -2L1.4 -2L6 -14Z", deep(p.c.accent), 1),
    x,
    y,
    { sx: k },
  );

/** Rockstar: a red mohawk, a studded collar up, its guitar on its back. */
const draw: LookDraw = (p, view) => {
  const behind = isBehind(view);
  const { x, y, turn, sx } = SLUNG[view];
  const slung = put(put(guitar(p), 0, 0, { sx, sy: 0.96 }), x, y, { turn });
  const paint = BOLT[view];
  const neck = {
    color: "#3a3b57",
    clasp: `<path d="M0 -4.6L1.4 -1.4L4.8 -1.2L2.2 1L3 4.4L0 2.6L-3 4.4L-2.2 1L-4.8 -1.2L-1.4 -1.4Z" fill="${STEEL}" stroke="${p.line}" stroke-width="1.1" stroke-linejoin="round"/>`,
  };
  const studs = (
    {
      front: [
        [28, 75.4],
        [34.4, 78.2],
        [65.6, 78.2],
        [72, 75.4],
      ],
      front3q: [
        [54, 78.6],
        [62, 76],
        [70, 72],
      ],
      side: [
        [47, 78.6],
        [55, 75.6],
        [63, 71],
      ],
    } as Partial<Record<BodyView, [number, number][]>>
  )[view];
  return {
    back: slung,
    backOver: behind ? "tail" : undefined,
    body: {
      quills: wholeCoat(black(p), view),
      quiff: behind ? undefined : mohawk(p, view),
      marks: paint && bolt(p, ...paint),
    },
    on: behind
      ? {
          quills:
            collar(p, view, neck) +
            [-19, -11, 0, 11, 19]
              .map((dx) =>
                stud(
                  p,
                  (view === "back" ? 50 : 53) + dx,
                  57.4 - Math.abs(dx) * 0.06,
                ),
              )
              .join("") +
            mohawk(p, view),
        }
      : {
          body: jacket(p, view),
          head:
            collar(p, view, neck) +
            studs!.map(([a, b]) => stud(p, a, b)).join(""),
          ...(view === "side"
            ? {
                earL: `<circle cx="61" cy="55" r="2.6" fill="none" stroke="${p.line}" stroke-width="3"/><circle cx="61" cy="55" r="2.6" fill="none" stroke="${p.c.trim}" stroke-width="1.4"/>`,
              }
            : {
                earR: `<circle cx="75" cy="50" r="2.6" fill="none" stroke="${p.line}" stroke-width="3"/><circle cx="75" cy="50" r="2.6" fill="none" stroke="${p.c.trim}" stroke-width="1.4"/>`,
              }),
        },
  };
};
export const rockstar: SkinLook = { draw };
