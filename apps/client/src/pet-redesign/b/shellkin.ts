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
interface Shell {
  dome: string;
  rim: string;
  plates: readonly Pts[];
  shade: readonly [number, number, number, number];
}
/** How the shell is built in a view: its middle, half its width, its top. */
interface Size {
  x: number;
  half: number;
  top: number;
}
/** What the plates above are drawn on: a shell this wide and high. */
const DRAWN: Size = { x: 50, half: 31.4, top: 28 };
/** Where the dome meets the rim. */
const BASE = 74;
const cushion = ({ x, half, top }: Size): Shell => {
  const at = (n: number) => f(x + n * half);
  const tall = (BASE - top) / (BASE - DRAWN.top);
  /** A height on the drawn dome, on this one. */
  const up = (y: number) => f(BASE - (BASE - y) * tall);
  return {
    dome: `M${at(-1)} ${BASE}C${at(-1.1)} ${up(44)} ${at(-0.62)} ${top} ${x} ${top}C${at(0.62)} ${top} ${at(1.1)} ${up(44)} ${at(1)} ${BASE}Z`,
    rim: `M${at(-1.02)} 69.4Q${x} 76.4 ${at(1.02)} 69.4C${at(1.13)} 71.6 ${at(1.12)} 77 ${at(1)} 78.6Q${x} 85.6 ${at(-1)} 78.6C${at(-1.12)} 77 ${at(-1.13)} 71.6 ${at(-1.02)} 69.4Z`,
    plates: FRONT.map((pts) =>
      pts.map(([px, py]) => [at((px - DRAWN.x) / DRAWN.half), up(py)] as const),
    ),
    shade: [at(-0.26), up(44), half * 1.06, 31 * tall],
  };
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
  "M21 38.3C30.3 38.3 36.1 44.9 36.1 53.3C36.1 63 29.8 69.5 20.2 69.5C13 69.5 6.5 68.1 3.9 63.9C2.3 61.1 2.8 58.1 4.8 55.8C4.4 45.4 10.6 38.3 21 38.3Z";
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
    shade([x - 3.4, y - 3, 21, 18], deep(p.c.body), 0.28) +
      chin +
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

/** The body's proportions: its shell in each view, and how far its head sinks. */
export interface Build {
  front: Size;
  turned: Size;
  side: Size;
  /** Lower than drawn, art units: under a flatter dome the head sits lower. */
  sink: { front: number; turned: number; side: number };
  /** The head's size, of the drawn one's. */
  head: number;
}
/** The shell its legs and shadow were drawn under, in each view. */
type Seen = "front" | "turned" | "side";
const STOOD = {
  front: { x: 50, half: 31.4 },
  turned: { x: 56, half: 30 },
  side: { x: 63.6, half: 29.4 },
};
/** What the drawn head is sized about: its chin, or in profile its nose. */
const PINNED = { front: [50, 82.4], turned: [36, 83], side: [2.8, 69.5] };

const shellkinOf = (build: Build): PetDesign => {
  const { front, turned, side } = build;
  /** How much wider the shell is than the one its legs were drawn under. */
  const wide = (view: Seen) => build[view].half / STOOD[view].half;
  /** Where a leg drawn at `x` stands: spread as the shell is. */
  const out = (x: number, view: Seen) =>
    f(build[view].x + (x - STOOD[view].x) * wide(view));
  /** Where a point of the drawn head is on this one. */
  const seat = (view: Seen, x: number, y: number) => {
    const [px, py] = PINNED[view] as [number, number];
    return {
      x: f(px + (x - px) * build.head),
      y: f(py + (y - py) * build.head + build.sink[view]),
    };
  };
  const joint = (view: Seen, x: number, y: number): [number, number] => {
    const at = seat(view, x, y);
    return [at.x, at.y];
  };
  /** The drawn head, or what is on it, in its place. */
  const seated = (view: Seen, svg: string) => {
    const o = seat(view, 0, 0);
    return `<g transform="translate(${o.x} ${o.y}) scale(${build.head})">${svg}</g>`;
  };
  return {
    line: (c) => inkOf(mix(c.body, c.accent, 0.6)),
    defs: (c, id) => familyDefs(c, id, lit(c.accent, 0.16)),
    shape: {
      front: {
        crown: { x: front.x, y: front.top, w: 0 },
        head: { ...seat("front", 50, 44), w: 36 * build.head },
        neck: { x: 50, y: 82, w: 24 },
        eyes: { ...seat("front", 50, 63), w: 22 * build.head },
      },
      front3q: {
        crown: { x: turned.x, y: turned.top, w: 0 },
        head: { ...seat("turned", 36, 44.8), w: 34 * build.head },
        eyes: { ...seat("turned", 32, 63.6), w: 18 * build.head },
      },
      side: {
        crown: { x: side.x, y: side.top, w: 0 },
        head: { ...seat("side", 21.0, 36.1), w: 27.4 * build.head },
        eyes: { ...seat("side", 14.4, 53.7), w: 10.6 * build.head },
      },
      back3q: {
        crown: { x: turned.x, y: turned.top, w: 0 },
        head: { ...seat("turned", 36, 44.8), w: 32 * build.head },
      },
      back: {
        crown: { x: front.x, y: front.top, w: 0 },
        head: { ...seat("front", 50, 44), w: 36 * build.head },
      },
    },
    pivots: {
      front: {
        eyes: joint("front", 50, 63),
        legBL: [out(24, "front"), 70],
        legBR: [out(76, "front"), 70],
        footL: [out(36, "front"), 70],
        footR: [out(64, "front"), 70],
      },
      front3q: {
        head: joint("turned", 36, 81),
        eyes: joint("turned", 31.6, 63.6),
      },
      side: {
        head: joint("side", 26, 63),
        eyes: joint("side", 14.4, 53.7),
        footL: [out(44, "side"), 73],
        legBL: [out(79, "side"), 73],
      },
    },
    shadow: {
      front: { cx: 0, rx: f(38 * wide("front")) },
      front3q: { cx: 4, rx: f(37.5 * wide("turned")) },
      side: { cx: 9, rx: f(40 * wide("side")) },
      back3q: { cx: 5, rx: f(37 * wide("turned")) },
      back: { cx: 0, rx: f(38 * wide("front")) },
    },
    draw(p, view) {
      const c = p.c;
      const pale = mix(c.body, c.belly, 0.76);
      if (view === "side")
        return [
          [
            "tail",
            tail(
              p,
              "M89 74.6C94.4 74.4 97.8 77.4 98 81.4C95.6 83.6 91.6 83.4 88.4 81Z",
            ),
          ],
          [
            "footR",
            leg(p, out(52, "side"), 72, 90, 11, { far: true, lean: -2 }),
          ],
          ["legBR", leg(p, out(84, "side"), 72, 90, 10.6, { far: true })],
          [
            "neck",
            `<path d="M44 62C36 60 29 57 22 54V66C27 71 34 79 44 81Z" fill="${url(p, "n-far")}" stroke="${p.line}" stroke-width="1.7" stroke-linejoin="round"/>`,
          ],
          ["footL", leg(p, out(43, "side"), 70, 91.8, 13.4, { lean: -2 })],
          ["legBL", leg(p, out(77, "side"), 70, 91.8, 13.4)],
          ["body", shell(p, view, cushion(side))],
          [
            "head",
            seated(
              "side",
              head(
                p,
                view,
                HEAD_SIDE,
                oval(8.3, 66.0, 13.2, 8, pale) + cheek(p, 22.4, 61.6, 0.95),
                [20.6, 53.3],
              ) + stroke("M4.4 62.8Q7.8 65.8 12.2 64.0", p.ink, 1.4),
            ),
          ],
          ["eyes", seated("side", eyes(eye(p, 14.8, 54.0, 4.3, 5.5)))],
        ];
      if (view === "front3q")
        return [
          ["legBL", leg(p, out(68, "turned"), 68, 89, 10, { far: true })],
          ["footL", leg(p, out(30, "turned"), 68, 89, 10.6, { far: true })],
          ["legBR", leg(p, out(78, "turned"), 68, 91.4, 12.6)],
          ["footR", leg(p, out(53, "turned"), 68, 91.8, 13.6)],
          ["body", shell(p, view, cushion(turned), cast(p, 38))],
          [
            "head",
            seated(
              "turned",
              head(
                p,
                view,
                HEAD_TURNED,
                oval(31, 78, 13.4, 8.4, pale) +
                  cheek(p, 44.4, 72, 1.05) +
                  cheek(p, 20.4, 71.8, 0.6),
                [36, 64],
              ) + smile(p, 29.8, 73, 3.1),
            ),
          ],
          [
            "eyes",
            seated(
              "turned",
              eyes(eye(p, 38.6, 63.8, 4.9, 6), eye(p, 23.2, 63.8, 3.4, 5.8)),
            ),
          ],
        ];
      if (view === "back3q")
        return [
          ["footR", leg(p, out(34, "turned"), 68, 89, 10.6, { far: true })],
          ["footL", leg(p, out(64, "turned"), 68, 89, 10, { far: true })],
          ["legBR", leg(p, out(47, "turned"), 68, 91.8, 13.4)],
          ["legBL", leg(p, out(77.6, "turned"), 68, 91.4, 12.6)],
          [
            "tail",
            tail(
              p,
              "M62 81.4C62.6 86.4 65.4 89.6 68 89.8C70.2 88 71 84.6 70 80.8Z",
            ),
          ],
          ["body", shell(p, view, cushion(turned))],
        ];
      if (view === "back")
        return [
          ["footL", leg(p, out(25, "front"), 68, 89, 10, { far: true })],
          ["footR", leg(p, out(75, "front"), 68, 89, 10, { far: true })],
          ["legBL", leg(p, out(36.4, "front"), 68, 91.8, 13.6)],
          ["legBR", leg(p, out(63.6, "front"), 68, 91.8, 13.6)],
          [
            "tail",
            tail(
              p,
              "M46 81.4C46.2 86.4 48.2 89.6 50 90.2C51.8 89.6 53.8 86.4 54 81.4Z",
            ),
          ],
          ["body", shell(p, view, cushion(front))],
        ];
      return [
        ["legBL", leg(p, out(25, "front"), 68, 89, 10, { far: true })],
        ["legBR", leg(p, out(75, "front"), 68, 89, 10, { far: true })],
        ["footL", leg(p, out(36, "front"), 68, 91.8, 13.8)],
        ["footR", leg(p, out(64, "front"), 68, 91.8, 13.8)],
        ["body", shell(p, view, cushion(front), cast(p, 51))],
        [
          "head",
          seated(
            "front",
            head(
              p,
              view,
              HEAD,
              oval(50, 77.6, 15, 8.6, pale) +
                cheek(p, 36.6, 71.6, 1.05) +
                cheek(p, 63.4, 71.6, 1.05),
              [50, 63],
            ) + smile(p, 50, 72.4),
          ),
        ],
        [
          "eyes",
          seated(
            "front",
            eyes(eye(p, 41, 63.2, 5.1, 6.2), eye(p, 59, 63.2, 5.1, 6.2)),
          ),
        ],
      ];
    },
  };
};

/** The first B: a high cushion, narrower than today's shell. */
export const shellkinB = shellkinOf({
  front: { ...STOOD.front, top: 28 },
  turned: { ...STOOD.turned, top: 28 },
  side: { ...STOOD.side, top: 28 },
  sink: { front: 0, turned: 0, side: 0 },
  head: 1,
});
/** Today's width, a little taller than today. */
export const shellkinB1 = shellkinOf({
  front: { x: 50, half: 34.4, top: 33.6 },
  turned: { x: 54.6, half: 31.6, top: 37.5 },
  side: { x: 62.4, half: 30.8, top: 38.8 },
  sink: { front: 1.6, turned: 1.6, side: 3.4 },
  head: 1,
});
/** Today's width and height, the head a little smaller to leave the shell. */
export const shellkinB2 = shellkinOf({
  front: { x: 50, half: 34.4, top: 36.2 },
  turned: { x: 54.6, half: 31.6, top: 40.2 },
  side: { x: 62.4, half: 30.8, top: 41.4 },
  sink: { front: 1.6, turned: 1.6, side: 2 },
  head: 0.92,
});
