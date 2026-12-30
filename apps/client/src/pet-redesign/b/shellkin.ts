import type { BodyPaint } from "../../pets/pet-bodies";
import { mix } from "../../pets/pet-colour";
import {
  cheek,
  deep,
  eye,
  eyes,
  f,
  familyDefs,
  flip,
  form,
  inkOf,
  lit,
  oval,
  shade,
  sheen,
  stroke,
  url,
} from "../kit";
import type { PetDesign } from "../registry";
import { leg, plates } from "../shell";

/**
 * Shellkin, bolder: a big-headed little tortoise under a round cushion of a
 * shell, every plate puffed up like a pillow, piped along the rim in the
 * cream of its belly. As tall as the others, and no wider than they need.
 */
type Pts = readonly (readonly [number, number])[];
const FLANK: Pts = [
  [40.2, 33.4],
  [35, 45.4],
  [37.4, 51],
  [20.4, 54],
  [21.4, 46],
  [26, 38],
  [33, 32],
];
const LOW_FLANK: Pts = [
  [38.4, 53.8],
  [41, 58.8],
  [37.6, 71],
  [19.8, 69],
  [19.8, 57],
];
const FRONT: readonly Pts[] = [
  [
    [43.4, 33.6],
    [56.6, 33.6],
    [62, 46],
    [56.6, 57],
    [43.4, 57],
    [38, 46],
  ],
  FLANK,
  flip(FLANK),
  LOW_FLANK,
  flip(LOW_FLANK),
  [
    [43.4, 60],
    [56.6, 60],
    [60.4, 74],
    [39.6, 74],
  ],
];
const TURNED = FRONT.map((pts) =>
  pts.map(([x, y]) => [f(x * 0.96 + 7.6), y] as const),
);
const SIDE = FRONT.map((pts) =>
  pts.map(([x, y]) => [f(x * 0.98 + 13.4), y] as const),
);
interface Shell {
  dome: string;
  rim: string;
  plates: readonly Pts[];
  shade: readonly [number, number, number, number];
}
/** The same cushion, its middle at x, `half` wide. */
const cushion = (x: number, half: number, pads: readonly Pts[]): Shell => {
  const at = (n: number) => f(x + n * half);
  return {
    dome: `M${at(-1)} 74C${at(-1.1)} 44 ${at(-0.62)} 28 ${x} 28C${at(0.62)} 28 ${at(1.1)} 44 ${at(1)} 74Z`,
    rim: `M${at(-1.02)} 69.4Q${x} 76.4 ${at(1.02)} 69.4C${at(1.13)} 71.6 ${at(1.12)} 77 ${at(1)} 78.6Q${x} 85.6 ${at(-1)} 78.6C${at(-1.12)} 77 ${at(-1.13)} 71.6 ${at(-1.02)} 69.4Z`,
    plates: pads,
    shade: [at(-0.26), 44, half * 1.06, 31],
  };
};
const SHELL = {
  front: cushion(50, 31.4, FRONT),
  turned: cushion(56, 30, TURNED),
  side: cushion(62.4, 30.4, SIDE),
};
function shell(p: BodyPaint, view: string, s: Shell, under = "") {
  const a = p.c.accent;
  const piping = mix(p.c.belly, p.c.trim, 0.4);
  return (
    form(
      p,
      `shell-${view}`,
      s.dome,
      mix(a, deep(a), 0.8),
      plates(p, s.plates, 5.4) +
        shade(s.shade, deep(a), 0.34) +
        (p.onShell ?? ""),
    ) +
    form(
      p,
      `rim-${view}`,
      s.rim,
      lit(piping, 0.2),
      stroke(s.rim, mix(piping, deep(piping), 0.8), 3.6, 0.35) + under,
      { w: 1.8 },
    )
  );
}

const HEAD =
  "M50 46.6C62 46.6 69.6 53.6 70 63.4C70.6 74.8 62.4 82.4 50 82.4C37.6 82.4 29.4 74.8 30 63.4C30.4 53.6 38 46.6 50 46.6Z";
/** Three-quarters round: the same head, its middle moved left. */
const HEAD_TURNED =
  "M36 47.4C47.6 47.4 54.8 54.4 55.2 64C55.8 75.4 48 83 36 83C24 83 16.2 75.4 16.8 64C17.2 54.4 24.4 47.4 36 47.4Z";
const HEAD_SIDE =
  "M23.4 41.6C34 41.6 40.6 49 40.6 58.6C40.6 69.6 33.4 77 22.6 77C14.4 77 7 75.4 4 70.6C2.2 67.4 2.8 64 5 61.4C4.6 49.6 11.6 41.6 23.4 41.6Z";
const head = (
  p: BodyPaint,
  view: string,
  d: string,
  chin: string,
  [x, y]: readonly [number, number],
) =>
  form(
    p,
    `head-${view}`,
    d,
    url(p, "n-coat"),
    chin +
      shade([x - 3.4, y - 3, 21, 18], deep(p.c.body), 0.28) +
      [
        [-1.6, -13.4, 3.4, 2.1],
        [5.6, -12.4, 2.1, 1.5],
        [-8.4, -11, 1.8, 1.3],
      ]
        .map(([dx, dy, rx, ry]) =>
          oval(x + dx!, y + dy!, rx!, ry!, deep(p.c.body), 0.34),
        )
        .join("") +
      sheen(p, x - 8, y - 9.4, 6.4, 3.4),
  );
const smile = (p: BodyPaint, x: number, y: number, w = 3.6) =>
  stroke(`M${f(x - w)} ${y}Q${x} ${f(y + 3.4)} ${f(x + w)} ${y}`, p.ink, 1.4);
const tail = (p: BodyPaint, d: string) =>
  `<path d="${d}" fill="${url(p, "n-limb")}" stroke="${p.line}" stroke-width="1.7" stroke-linejoin="round"/>`;
const cast = (p: BodyPaint, x: number) =>
  oval(x, 74, 23, 13, deep(p.c.belly), 0.7);

export const shellkinB: PetDesign = {
  line: (c) => inkOf(mix(c.body, c.accent, 0.6)),
  defs: (c, id) => familyDefs(c, id, lit(c.accent, 0.16)),
  shape: {
    front: {
      crown: { x: 50, y: 28, w: 0 },
      head: { x: 50, y: 44, w: 36 },
      neck: { x: 50, y: 82, w: 24 },
      eyes: { x: 50, y: 63, w: 22 },
    },
    front3q: {
      crown: { x: 56, y: 28, w: 0 },
      head: { x: 36, y: 44.8, w: 34 },
      eyes: { x: 32, y: 63.6, w: 18 },
    },
    side: {
      crown: { x: 62.4, y: 28, w: 0 },
      head: { x: 23.4, y: 39, w: 31 },
      eyes: { x: 16, y: 59, w: 12 },
    },
    back3q: {
      crown: { x: 56, y: 28, w: 0 },
      head: { x: 36, y: 44.8, w: 32 },
    },
    back: { crown: { x: 50, y: 28, w: 0 }, head: { x: 50, y: 44, w: 36 } },
  },
  pivots: {
    front: {
      eyes: [50, 63],
      legBL: [24, 70],
      legBR: [76, 70],
      footL: [36, 70],
      footR: [64, 70],
    },
    front3q: { head: [36, 81], eyes: [31.6, 63.6] },
    side: { head: [27, 68], eyes: [16, 59], footL: [44, 73], legBL: [79, 73] },
  },
  shadow: {
    front: { cx: 0, rx: 38 },
    front3q: { cx: 4, rx: 37.5 },
    side: { cx: 9, rx: 40 },
    back3q: { cx: 5, rx: 37 },
    back: { cx: 0, rx: 38 },
  },
  draw(p, view) {
    const c = p.c;
    const lids = { lid: 0.16, coat: mix(c.body, deep(c.body), 0.25) };
    const pale = mix(c.body, c.belly, 0.66);
    if (view === "side")
      return [
        [
          "tail",
          tail(
            p,
            "M89 74.6C94.4 74.4 97.8 77.4 98 81.4C95.6 83.6 91.6 83.4 88.4 81Z",
          ),
        ],
        ["footR", leg(p, 52, 72, 90, 11, { far: true, lean: -2 })],
        ["legBR", leg(p, 84, 72, 90, 10.6, { far: true })],
        [
          "neck",
          `<path d="M42 64C36 62 30 60 24 59V74C30 77 36 80 42 80.6Z" fill="${url(p, "n-far")}" stroke="${p.line}" stroke-width="1.7" stroke-linejoin="round"/>`,
        ],
        ["footL", leg(p, 43, 70, 91.8, 13.4, { lean: -2 })],
        ["legBL", leg(p, 77, 70, 91.8, 13.4)],
        ["body", shell(p, view, SHELL.side)],
        [
          "head",
          head(p, view, HEAD_SIDE, oval(9, 73, 15, 9, pale), [23, 58.6]) +
            stroke("M4.6 69.4Q8.4 72.8 13.4 70.8", p.ink, 1.4) +
            cheek(p, 25, 68, 1.05),
        ],
        ["eyes", eyes(eye(p, 16.4, 59.4, 4.7, 6, lids))],
      ];
    if (view === "front3q")
      return [
        ["legBL", leg(p, 68, 68, 89, 10, { far: true })],
        ["footL", leg(p, 30, 68, 89, 10.6, { far: true })],
        ["legBR", leg(p, 78, 68, 91.4, 12.6)],
        ["footR", leg(p, 53, 68, 91.8, 13.6)],
        ["body", shell(p, view, SHELL.turned, cast(p, 38))],
        [
          "head",
          head(p, view, HEAD_TURNED, oval(31, 78, 13.4, 8.4, pale), [36, 64]) +
            smile(p, 29.8, 73, 3.1) +
            cheek(p, 44.4, 72, 1.05) +
            cheek(p, 20.4, 71.8, 0.6),
        ],
        [
          "eyes",
          eyes(
            eye(p, 38.6, 63.8, 4.9, 6, lids),
            eye(p, 23.2, 63.8, 3.4, 5.8, lids),
          ),
        ],
      ];
    if (view === "back3q")
      return [
        ["footR", leg(p, 34, 68, 89, 10.6, { far: true })],
        ["footL", leg(p, 64, 68, 89, 10, { far: true })],
        ["legBR", leg(p, 47, 68, 91.8, 13.4)],
        ["legBL", leg(p, 77.6, 68, 91.4, 12.6)],
        [
          "tail",
          tail(
            p,
            "M62 81.4C62.6 86.4 65.4 89.6 68 89.8C70.2 88 71 84.6 70 80.8Z",
          ),
        ],
        ["body", shell(p, view, SHELL.turned)],
      ];
    if (view === "back")
      return [
        ["footL", leg(p, 25, 68, 89, 10, { far: true })],
        ["footR", leg(p, 75, 68, 89, 10, { far: true })],
        ["legBL", leg(p, 36.4, 68, 91.8, 13.6)],
        ["legBR", leg(p, 63.6, 68, 91.8, 13.6)],
        [
          "tail",
          tail(
            p,
            "M46 81.4C46.2 86.4 48.2 89.6 50 90.2C51.8 89.6 53.8 86.4 54 81.4Z",
          ),
        ],
        ["body", shell(p, view, SHELL.front)],
      ];
    return [
      ["legBL", leg(p, 25, 68, 89, 10, { far: true })],
      ["legBR", leg(p, 75, 68, 89, 10, { far: true })],
      ["footL", leg(p, 36, 68, 91.8, 13.8)],
      ["footR", leg(p, 64, 68, 91.8, 13.8)],
      ["body", shell(p, view, SHELL.front, cast(p, 51))],
      [
        "head",
        head(p, view, HEAD, oval(50, 77.6, 15, 8.6, pale), [50, 63]) +
          smile(p, 50, 72.4) +
          cheek(p, 36.6, 71.6, 1.05) +
          cheek(p, 63.4, 71.6, 1.05),
      ],
      [
        "eyes",
        eyes(
          eye(p, 41, 63.2, 5.1, 6.2, lids),
          eye(p, 59, 63.2, 5.1, 6.2, lids),
        ),
      ],
    ];
  },
};
