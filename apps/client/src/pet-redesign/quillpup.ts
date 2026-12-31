import type { BodyPaint, BodyView } from "../pets/pet-bodies";
import { mix } from "../pets/pet-colour";
import {
  cheek,
  deep,
  eyes,
  f,
  familyDefs,
  fill,
  foot,
  form,
  inkOf,
  mitt,
  shoulder,
  type MittAt,
  oval,
  shade,
  stroke,
  url,
} from "./kit";
import { coat, fan, quillTip, type Row } from "./quills";
import { QUILLPUP_MOTION } from "./moves/quillpup-moves";
import { button, ear, snout, tooth } from "./quillpup-face";
import type { MossClump, PetDesign } from "./registry";
import { QUILLPUP_REFITS } from "./worn/quillpup-legend";
import { QUILLPUP_WORN } from "./worn/quillpup";

/**
 * Quillpup, bolder: one round burr. Its quills are a single coat from the brow
 * down its back to its tail, a quiff swept up in front, and a big pale heart
 * of a face looks out of it over two paws and two feet.
 */
const HEAD =
  "M50 36.6C64 36.6 74 45.4 74 57C74 69.4 64 77 50 77C36 77 26 69.4 26 57C26 45.4 36 36.6 50 36.6Z";
/** From behind only the nape, between the coat's lowest quills. */
const nape = (x: number) =>
  `M${f(x - 18.4)} 67.6H${f(x + 18.4)}C${x + 16} 73.4 ${x + 10} 77 ${x} 77C${x - 10} 77 ${x - 16} 73.4 ${f(x - 18.4)} 67.6Z`;
const HEAD_SIDE =
  "M50 36.6C61 36.6 68 45 68 56.4C68 69 60 76.6 48.6 76.6C40.4 76.6 33.4 75.4 28 72.4C24 70 22.6 66.4 23.6 63.4C24.4 61 27 60 28.4 57C30.4 45 38.6 36.6 50 36.6Z";
const FACE =
  "M50 51.6C54.6 44.6 68.4 45.6 69.4 57.4C70.2 69 61 76 50 76C39 76 29.8 69 30.6 57.4C31.6 45.6 45.4 44.6 50 51.6Z";
const FACE_TURNED =
  "M39.4 51.8C43.6 44.8 57.6 45.6 58.8 57.4C59.6 69 50.4 76 40 76C31.6 76 26 69 26.4 57.6C26.8 47.4 35.6 45.4 39.4 51.8Z";
const FACE_SIDE =
  "M20 60C27 57 31 48.6 39 48.4C46.6 48.4 50.6 55 49 63C47.4 71 40.6 75.6 33 76.4L20 72Z";

const head = (
  p: BodyPaint,
  view: string,
  d: string,
  face: string,
  blush = "",
) =>
  form(
    p,
    `head-${view}`,
    d,
    url(p, "n-coat"),
    fill(face, url(p, "n-belly")) +
      blush +
      shade([45, 52, 30, 26], deep(p.c.body), 0.26),
  );
/** Three locks of quills swept up over the brow. */
function quiff(p: BodyPaint, dx: number, k: number) {
  const x = (n: number) => f(50 + dx + n * k);
  const d = `M${x(-21)} 46.6C${x(-23)} 40.2 ${x(-17)} 34.3 ${x(-10)} 33.2C${x(-9)} 30.1 ${x(-4)} 27.1 ${x(3)} 26.8C${x(1.4)} 28.8 ${x(1.8)} 30.1 ${x(3.4)} 31.3C${x(8)} 29.8 ${x(13)} 30.1 ${x(17)} 32.7C${x(14.6)} 33.7 ${x(14)} 35.0 ${x(14.8)} 36.4C${x(19.6)} 38.2 ${x(22.6)} 41.9 ${x(21)} 46.6C${x(18)} 43.2 ${x(14)} 43.1 ${x(11)} 44.9Q${x(8)} 48.6 ${x(5)} 44.8Q${x(1)} 50.6 ${x(-4)} 44.8Q${x(-8)} 48.8 ${x(-11)} 44.8C${x(-15)} 43.1 ${x(-19)} 43.4 ${x(-21)} 46.6Z`;
  return (
    fill(d, url(p, "n-tint")) +
    stroke(
      `M${x(-12)} 41.4Q${x(-10)} 36.9 ${x(-5)} 34.7M${x(-2)} 41.4Q${x(-1)} 37.4 ${x(3)} 35.2M${x(8)} 41.1Q${x(8.6)} 38.2 ${x(11)} 36.9`,
      quillTip(p),
      1.5,
      0.9,
    ) +
    stroke(d, p.line, 1.7)
  );
}
/** Its body, from just under the chin (the coat, from behind) down. */
const torso = (
  p: BodyPaint,
  view: string,
  x: number,
  belly: number | null,
  top = 70.6,
) =>
  form(
    p,
    `body-${view}`,
    `M${x} ${top}C${x + 12} ${top} ${x + 17.4} ${top + 4} ${x + 17.4} 79C${x + 17.4} 86.6 ${x + 10} 90.6 ${x} 90.6C${x - 10} 90.6 ${x - 17.4} 86.6 ${x - 17.4} 79C${x - 17.4} ${top + 4} ${x - 12} ${top} ${x} ${top}Z`,
    url(p, "n-coat"),
    (belly === null ? "" : oval(belly, 84, 10, 8.4, url(p, "n-belly"))) +
      fill("M20 60H80V75Q50 82 20 75Z", deep(p.c.body), 0.32),
  );
const nub = (p: BodyPaint, x: number) =>
  form(
    p,
    "nub",
    `M${x - 4.4} 88C${x - 5} 84 ${x - 2} 81.6 ${x} 81.6C${x + 2} 81.6 ${x + 5} 84 ${x + 4.4} 88C${x + 2.6} 90.4 ${x - 2.6} 90.4 ${x - 4.4} 88Z`,
    url(p, "n-coat"),
    "",
    { w: 1.6 },
  );
const backCoat = (x: number): Row[] => [
  { x, y: 69, half: 21.4, n: 4 },
  { x, y: 60.4, half: 26.4, n: 5 },
  { x, y: 51.4, half: 28, n: 6 },
  { x, y: 42.4, half: 25.8, n: 5 },
  { x, y: 33.4, half: 20, n: 4 },
  { x, y: 25.4, half: 10, n: 2 },
];
const BACK_MOSS: readonly MossClump[] = [
  [43, 33, 4.6],
  [58.4, 39, 3.6],
  [36.6, 53, 3],
  [61, 58, 2.8],
];
/** Its arms in each view; each turns on its own shoulder. */
const ARMS: Record<BodyView, { armL: MittAt; armR: MittAt }> = {
  front: { armL: [37.4, 80.4, 12], armR: [62.6, 80.4, -12] },
  front3q: { armL: [33.6, 80, 28], armR: [54, 80.8, -6] },
  side: { armL: [47, 81, 24], armR: [37, 80.6, 34] },
  back3q: { armL: [32.6, 80, 34], armR: [67.4, 80, -34] },
  back: { armL: [32.6, 80, 34], armR: [67.4, 80, -34] },
};
const shoulders = (view: BodyView) => ({
  armL: shoulder(ARMS[view].armL),
  armR: shoulder(ARMS[view].armR),
});
const EYES = { y: 58.4, rx: 4.5, ry: 5.4 };

export const quillpupNew: PetDesign = {
  worn: QUILLPUP_WORN,
  refits: QUILLPUP_REFITS,
  motion: QUILLPUP_MOTION,
  climber: {
    front: { coil: { x: 50, y: 57, rx: 39.6, ry: 32 } },
    back: { coil: { x: 50, y: 57, rx: 39.6, ry: 32 } },
  },
  line: (c) => inkOf(mix(c.body, c.accent, 0.5)),
  defs: (c, id) => familyDefs(c, id, c.accent),
  shape: {
    front: {
      head: { x: 50, y: 33, w: 44 },
      neck: { x: 50, y: 75, w: 28 },
      eyes: { x: 50, y: 57, w: 25 },
    },
    front3q: {
      head: { x: 49, y: 33, w: 41 },
      neck: { x: 45.5, y: 75, w: 25 },
      eyes: { x: 38, y: 57, w: 18 },
    },
    side: {
      head: { x: 49, y: 33.5, w: 39 },
      neck: { x: 45, y: 75, w: 23 },
      eyes: { x: 36, y: 57, w: 12 },
    },
    back3q: { neck: { x: 54, y: 75, w: 25 } },
    back: { neck: { x: 50, y: 75, w: 28 } },
  },
  pivots: {
    front: {
      ...shoulders("front"),
      head: [50, 75],
      eyes: [50, 58],
      earL: [32, 45],
      earR: [68, 45],
    },
    front3q: {
      ...shoulders("front3q"),
      head: [47, 75],
      eyes: [38, 58],
      earL: [33, 45],
      earR: [66, 45],
    },
    side: {
      ...shoulders("side"),
      head: [47, 75],
      eyes: [36.6, 58],
      earL: [56, 48],
    },
    back3q: { ...shoulders("back3q"), head: [50, 75] },
    back: { ...shoulders("back"), head: [50, 75] },
  },
  // On its quiff in front, on its coat from behind.
  moss: {
    front: [
      [43.6, 31.4, 4.4],
      [58, 32.6, 3.5],
      [67.6, 40.4, 2.6],
    ],
    front3q: [
      [41, 31.8, 4.4],
      [54.6, 32.8, 3.4],
      [64, 40.4, 2.6],
    ],
    side: [
      [50, 31.4, 4.4],
      [62.4, 36, 3.2],
      [37.6, 39.4, 2.5],
    ],
    back3q: BACK_MOSS.map(([x, my, r]) => [x + 2, my, r] as const),
    back: BACK_MOSS,
  },
  draw(p, view, { hat }) {
    const { y, rx, ry } = EYES;
    // A helm covers its crown, and the quiff on it.
    const hair = (dx: number, k: number) => (hat ? "" : quiff(p, dx, k));
    if (view === "side")
      return [
        [
          "quills",
          fan(p, {
            x: 54,
            y: 58,
            from: -128,
            to: 74,
            n: 11,
            root: 24.6,
            tip: 32.6,
            sweep: 7,
            tone: 0.45,
            taper: 0.3,
          }) +
            fan(p, {
              x: 54,
              y: 58,
              from: -118,
              to: 66,
              n: 9,
              root: 19,
              tip: 28.6,
              sweep: 7,
              taper: 0.3,
            }),
        ],
        ["armR", mitt(p, ...ARMS.side.armR, { far: true })],
        ["footR", foot(p, 58.4, 91.8, 6, 6.6, { far: true, crease: -1.4 })],
        ["body", torso(p, view, 52, 40)],
        ["footL", foot(p, 44.4, 92.4, 6.8, 7, { crease: -1.6 })],
        ["armL", mitt(p, ...ARMS.side.armL)],
        [
          "head",
          head(p, view, HEAD_SIDE, FACE_SIDE, cheek(p, 42.4, 67)) +
            hair(1, 0.86) +
            snout(p, 24.8, 63.4, 0.95) +
            stroke("M26.4 68.4Q29.4 71.4 33.4 69.8", p.ink, 1.3),
        ],
        ["earL", ear(p, 57.6, 47.4, 18, 0.92)],
        ["eyes", eyes(button(p, 36.4, y, 4, 5.2, 1))],
      ];
    if (view === "front3q")
      return [
        [
          "quills",
          fan(p, {
            x: 53,
            y: 57,
            from: -170,
            to: 58,
            n: 12,
            root: 25,
            tip: 32.6,
            sweep: 4,
            tone: 0.45,
            taper: 0.3,
          }) +
            fan(p, {
              x: 53,
              y: 57,
              from: -160,
              to: 46,
              n: 10,
              root: 22,
              tip: 29,
              sweep: 4,
            }),
        ],
        ["armL", mitt(p, ...ARMS.front3q.armL, { far: true })],
        ["footL", foot(p, 40.6, 91.8, 5.8, 6.6, { far: true, crease: -1 })],
        ["body", torso(p, view, 50, 43)],
        ["footR", foot(p, 56, 92.4, 6.6, 7, { crease: -0.8 })],
        ["armR", mitt(p, ...ARMS.front3q.armR)],
        ["earL", ear(p, 31.4, 43, -34, 0.78, true)],
        ["earR", ear(p, 69.6, 43.6, 32)],
        [
          "head",
          head(
            p,
            view,
            HEAD,
            FACE_TURNED,
            cheek(p, 53, 66.4) + cheek(p, 29, 66.2, 0.6),
          ) +
            hair(-3.4, 0.95) +
            snout(p, 38.6, 65) +
            tooth(p, 38.6, 67.6),
        ],
        [
          "eyes",
          eyes(button(p, 47.4, y, 4.3, 5.3, 1), button(p, 31.6, y, 3, 5.1, -1)),
        ],
      ];
    if (view === "back" || view === "back3q") {
      const turned = view === "back3q";
      const x = turned ? 52 : 50;
      return [
        ["armL", mitt(p, ...ARMS[view].armL)],
        ["armR", mitt(p, ...ARMS[view].armR, { far: turned })],
        ["footL", foot(p, 41, 92.4, 6.4, 7)],
        [
          "footR",
          foot(p, turned ? 56.6 : 59, turned ? 91.8 : 92.4, 6.2, 7, {
            far: turned,
          }),
        ],
        ["body", torso(p, view, 50, null, 73)],
        ["head", head(p, view, nape(x), "M0 0Z")],
        [
          "quills",
          fan(p, {
            x,
            y: 55,
            from: -214,
            to: 34,
            n: 14,
            root: 25.4,
            tip: 32.6,
            tone: 0.45,
            taper: 0.12,
          }) + coat(p, view, [x, 55, 27], backCoat(x), 11.4),
        ],
        ["tail", nub(p, turned ? 55 : 50)],
      ];
    }
    return [
      [
        "quills",
        fan(p, {
          x: 50,
          y: 57,
          from: -212,
          to: 32,
          n: 13,
          root: 25,
          tip: 32.6,
          tone: 0.45,
          taper: 0.3,
        }) +
          fan(p, {
            x: 50,
            y: 57,
            from: -196,
            to: 16,
            n: 11,
            root: 22,
            tip: 29,
          }),
      ],
      ["body", torso(p, view, 50, 50)],
      ["footL", foot(p, 41, 92.4, 6.6, 7)],
      ["footR", foot(p, 59, 92.4, 6.6, 7)],
      ["armL", mitt(p, ...ARMS.front.armL)],
      ["armR", mitt(p, ...ARMS.front.armR)],
      ["earL", ear(p, 29.6, 43, -34)],
      ["earR", ear(p, 70.4, 43, 34)],
      [
        "head",
        head(p, view, HEAD, FACE, cheek(p, 34.8, 66.4) + cheek(p, 65.2, 66.4)) +
          hair(0, 1) +
          snout(p, 50, 65) +
          tooth(p, 50, 67.6),
      ],
      ["eyes", eyes(button(p, 40, y, rx, ry, -1), button(p, 60, y, rx, ry, 1))],
    ];
  },
};
