import type { BodyPaint, BodyView } from "../pets/pet-bodies";
import { mix } from "../pets/pet-colour";
import {
  cheek,
  deep,
  eye,
  eyes,
  f,
  familyDefs,
  foot,
  form,
  inkOf,
  lit,
  oval,
  shade,
  sheen,
  stroke,
  url,
} from "./kit";
import type { LeafRow } from "../pets/first-note";
import { leaf, rootCurl, rootTail, stem } from "./leaf";
import { SPROUTLING_MOTION } from "./moves/sproutling-moves";
import type { PetDesign } from "./registry";
import { ROUND, SIDE } from "./sproutling-place";
import { SPROUTLING_REFITS } from "./worn/sproutling-legend";
import { SPROUTLING_WORN } from "./worn/sproutling";

/** Where its leaves grow, and each one's cut (left as seen, right). */
const LEAVES: Record<BodyView, { x: number; l: Leaf; r: Leaf }> = {
  front: { x: 50, l: [29, 9, 40], r: [29, 9, 40] },
  front3q: { x: 48.6, l: [23, 8, 40], r: [28, 9, 40] },
  side: { x: 52, l: [21, 7.6, 46], r: [28, 9, 36] },
  back3q: { x: 51.8, l: [28, 9, 40], r: [23, 8, 40] },
  back: { x: 50, l: [29, 9, 40], r: [29, 9, 40] },
};
type Leaf = readonly [long: number, half: number, up: number];
function crown(p: BodyPaint, view: BodyView, hat: boolean) {
  const { x, l, r } = LEAVES[view];
  const y = hat ? 28 : 34;
  const cut = ([long, half, up]: Leaf, dir: 1 | -1) =>
    leaf(p, x, y, { long, half, up, dir, arch: 5.6, w: 1.8 });
  const t = p.c.trim;
  return (
    `<g class="pet-sprout">` +
    stem(p, x, 40, y - 1) +
    cut(l, -1) +
    cut(r, 1) +
    // The bud, its petals just showing.
    `<path d="M${x} ${y + 1}C${x - 5} ${y - 1} ${x - 4.8} ${y - 8} ${x} ${y - 12.4}C${x + 4.8} ${y - 8} ${x + 5} ${y - 1} ${x} ${y + 1}Z" fill="${mix(t, "#ffffff", 0.12)}" stroke="${p.line}" stroke-width="1.5" stroke-linejoin="round"/>` +
    stroke(`M${x} ${y - 9.6}V${y - 3}`, mix(t, deep(t), 0.7), 1, 0.8) +
    `<path d="M${x - 4.2} ${y - 3.4}Q${x - 2} ${y - 5} ${x - 1.4} ${y - 2.6}Q${x} ${y - 6} ${x + 1.4} ${y - 2.6}Q${x + 2} ${y - 5} ${x + 4.2} ${y - 3.4}Q${x + 3.4} ${y + 1.6} ${x} ${y + 1.8}Q${x - 3.4} ${y + 1.6} ${x - 4.2} ${y - 3.4}Z" fill="${lit(p.c.accent, 0.25)}" stroke="${p.line}" stroke-width="1.2" stroke-linejoin="round"/>` +
    `</g>`
  );
}
const arm = (p: BodyPaint, x: number, y: number, turn: number, far = false) =>
  `<g transform="translate(${x} ${y}) rotate(${turn})">` +
  `<path d="M0 -6.4C5 -4.6 5.8 2.4 .4 7.6C-5 2.8 -4.8 -4.4 0 -6.4Z" fill="${far ? mix(p.c.accent, deep(p.c.accent), 0.4) : lit(p.c.accent, 0.22)}" stroke="${p.line}" stroke-width="1.6" stroke-linejoin="round"/>` +
  stroke("M0 -4Q-.6 0 .3 5", lit(p.c.accent, 0.6), 0.9, 0.8) +
  `</g>`;

/** Its leaf arms in each view: their middle and turn (degrees). */
type ArmAt = readonly [x: number, y: number, turn: number];
const ARMS: Record<BodyView, { armL: ArmAt; armR: ArmAt }> = {
  front: { armL: [23.4, 68, 28], armR: [76.6, 68, -28] },
  front3q: { armL: [25, 68, 30], armR: [71, 69.6, -18] },
  side: { armL: [53.6, 71, 12], armR: [66, 68, -20] },
  back3q: { armL: [29.6, 69, 16], armR: [74.6, 68, -30] },
  back: { armL: [23.4, 68, 28], armR: [76.6, 68, -28] },
};
/** Where each grows from its body: the joint it turns on. */
const roots = (view: BodyView) => {
  const root = ([x, y, turn]: ArmAt): [number, number] => {
    const a = (turn * Math.PI) / 180;
    return [f(x + 6 * Math.sin(a)), f(y - 6 * Math.cos(a))];
  };
  return { armL: root(ARMS[view].armL), armR: root(ARMS[view].armR) };
};
const face = (p: BodyPaint, d: string) =>
  `<path d="${d}" fill="${url(p, "n-belly")}"/>`;
const seedling = (p: BodyPaint, view: string, d: string, on: string) =>
  form(
    p,
    `seed-${view}`,
    d,
    url(p, "n-coat"),
    shade([42, 56, 34, 34], deep(p.c.body), 0.34) + on + sheen(p, 40, 46, 9, 4),
  );
const dots = (p: BodyPaint, at: readonly (readonly number[])[]) =>
  at
    .map(([x, y, r]) => oval(x!, y!, r!, r! * 0.8, deep(p.c.body), 0.5))
    .join("");
const smile = (p: BodyPaint, x: number, y: number, w = 2.6) =>
  `<path d="M${f(x - w)} ${y}Q${x} ${f(y + 1)} ${f(x + w)} ${y}Q${f(x + w * 0.8)} ${f(y + 4.4)} ${x} ${f(y + 4.4)}Q${f(x - w * 0.8)} ${f(y + 4.4)} ${f(x - w)} ${y}Z" fill="${p.ink}" stroke="${p.ink}" stroke-width="1" stroke-linejoin="round"/>` +
  oval(x, y + 3.3, w * 0.55, 1, p.c.cheek);
/** From behind: a big heart of a leaf mark, the seed's two halves. */
const backMark = (p: BodyPaint, x: number, k: number) => {
  const at = (n: number) => f(x + n * k);
  const heart = `M${x} 55C${at(4)} 48.6 ${at(16)} 50 ${at(15.4)} 60C${at(14.6)} 69 ${at(5)} 73.6 ${x} 78C${at(-5)} 73.6 ${at(-14.6)} 69 ${at(-15.4)} 60C${at(-16)} 50 ${at(-4)} 48.6 ${x} 55Z`;
  return (
    `<path d="${heart}" fill="${lit(p.c.body, 0.5)}" opacity=".75"/>` +
    stroke(`M${x} 56.4V74`, deep(p.c.body), 1.1, 0.5) +
    dots(p, [
      [x - 19 * k, 58, 1.1],
      [x + 19.4 * k, 62, 1],
      [x + 18 * k, 67, 0.8],
    ])
  );
};

/** First Note's coat of leaves, under its smile and all down its back. */
const COAT_BEHIND: readonly LeafRow[] = [
  { from: [25, 73], pull: [50, 89], to: [75, 73], leaves: 9 },
  { from: [22.6, 65], pull: [50, 80], to: [77.4, 65], leaves: 10 },
  { from: [25, 56], pull: [50, 70], to: [75, 56], leaves: 8 },
  { from: [30, 47.6], pull: [50, 59], to: [70, 47.6], leaves: 6 },
];
const LEAF_COAT: Record<BodyView, readonly LeafRow[]> = {
  front: [
    { from: [26, 75], pull: [50, 89], to: [74, 75], leaves: 9 },
    { from: [23.4, 69], pull: [50, 86], to: [76.6, 69], leaves: 9 },
  ],
  front3q: [
    { from: [26, 77], pull: [46, 89], to: [73.6, 71], leaves: 8 },
    { from: [23, 71], pull: [40, 87.6], to: [77, 62], leaves: 9 },
    { from: [64, 58], pull: [70, 55], to: [74.6, 52], leaves: 3 },
  ],
  side: [
    { from: [28, 80], pull: [48, 89], to: [73, 71], leaves: 8 },
    { from: [24.6, 75.4], pull: [42, 85.6], to: [75.6, 62], leaves: 9 },
    { from: [56, 61], pull: [66, 60], to: [73.6, 53], leaves: 4 },
    { from: [59, 51], pull: [66, 49], to: [70.4, 46], leaves: 3 },
  ],
  back3q: COAT_BEHIND,
  back: COAT_BEHIND,
};

const HAT_ROOM = { x: 50, y: 40, w: 42 };
/**
 * Sproutling, bolder: a gumdrop of a seedling whose two first leaves have
 * grown big and soft like ears, a flower bud between them, a pale face with
 * wide-set eyes, and its root curled behind.
 */
export const sproutlingNew: PetDesign = {
  worn: SPROUTLING_WORN,
  refits: SPROUTLING_REFITS,
  motion: SPROUTLING_MOTION,
  leafCoat: LEAF_COAT,
  line: (c) => inkOf(mix(c.body, c.accent, 0.35)),
  defs: (c, id) => familyDefs(c, id, c.accent),
  shape: {
    front: { head: HAT_ROOM, eyes: { x: 50, y: 61, w: 30 } },
    front3q: {
      head: { ...HAT_ROOM, w: 40 },
      eyes: { x: 38, y: 61, w: 22 },
    },
    side: {
      head: { ...HAT_ROOM, x: 52.4, w: 39 },
      eyes: { x: 34, y: 61, w: 12 },
    },
    back3q: { head: { ...HAT_ROOM, w: 40 } },
    back: { head: HAT_ROOM },
  },
  pivots: {
    front: { ...roots("front"), top: [50, 39], eyes: [50, 61.6] },
    front3q: { ...roots("front3q"), top: [48.6, 39], eyes: [38, 61.6] },
    side: { ...roots("side"), top: [52, 39], eyes: [34.4, 61.6] },
    back3q: { ...roots("back3q"), top: [51.8, 39] },
    back: { ...roots("back"), top: [50, 39] },
  },
  draw(p, view, { hat }) {
    const top = crown(p, view, hat);
    if (view === "side")
      return [
        ["armR", arm(p, ...ARMS.side.armR, true)],
        ["footR", foot(p, 57, 89, 6, 7, { far: true, crease: -1.4 })],
        [
          "body",
          rootTail(p, 71.6, 79) +
            seedling(
              p,
              view,
              SIDE,
              face(
                p,
                "M22 60C27 50 38 49.6 43.6 56.4C49 64.4 47 78 36 86H20Z",
              ) +
                dots(p, [
                  [61, 55, 1.1],
                  [64.6, 60.4, 0.9],
                  [58, 61, 0.7],
                ]),
            ) +
            cheek(p, 38.4, 70.4) +
            stroke("M25.4 69.6Q28.4 73 32.4 70.8", p.ink, 1.4),
        ],
        ["footL", foot(p, 43, 89.6, 6.6, 7.4, { crease: -1.6 })],
        ["armL", arm(p, ...ARMS.side.armL)],
        ["eyes", eyes(eye(p, 34, 61.6, 4.9, 6.6))],
        ["top", top],
      ];
    if (view === "front3q")
      return [
        ["armL", arm(p, ...ARMS.front3q.armL, true)],
        ["footL", foot(p, 39, 89, 5.6, 7, { far: true, crease: -1 })],
        [
          "body",
          rootTail(p, 72, 79) +
            seedling(
              p,
              view,
              ROUND,
              face(
                p,
                "M39.4 56.6C44 50 57 51.6 58 63C58.8 76 50 84 39 84C28 84 21 76 22 64C23 52.4 35.4 50 39.4 56.6Z",
              ) +
                cheek(p, 52, 70.4) +
                cheek(p, 25.8, 70.2, 0.62),
            ) +
            smile(p, 38, 68.8, 2.3),
        ],
        ["footR", foot(p, 54, 89.6, 6.4, 7.4, { crease: -0.8 })],
        ["armR", arm(p, ...ARMS.front3q.armR)],
        [
          "eyes",
          eyes(eye(p, 47, 61.6, 5.3, 6.7), eye(p, 29.6, 61.6, 3.7, 6.4)),
        ],
        ["top", top],
      ];
    if (view === "back3q")
      return [
        ["armR", arm(p, ...ARMS.back3q.armR, true)],
        ["footR", foot(p, 55.4, 89, 5.6, 7, { far: true })],
        [
          "body",
          seedling(p, view, ROUND, backMark(p, 57, 0.86)) +
            rootCurl(p, 60, 78.4),
        ],
        ["footL", foot(p, 41, 89.6, 6.2, 7.4)],
        ["armL", arm(p, ...ARMS.back3q.armL)],
        ["top", top],
      ];
    const isBack = view === "back";
    return [
      ["footL", foot(p, 41, 89.4, 6.4, 8.6)],
      ["footR", foot(p, 59, 89.4, 6.4, 8.6)],
      ["armL", arm(p, ...ARMS[view].armL)],
      ["armR", arm(p, ...ARMS[view].armR)],
      [
        "body",
        isBack
          ? seedling(p, view, ROUND, backMark(p, 50, 1)) + rootCurl(p, 50, 79)
          : seedling(
              p,
              view,
              ROUND,
              face(
                p,
                "M50 56.6C54.6 49.8 68.6 51 69.6 63C70.6 76 62 84 50 84C38 84 29.4 76 30.4 63C31.4 51 45.4 49.8 50 56.6Z",
              ),
            ) +
            cheek(p, 34, 70.4) +
            cheek(p, 66, 70.4) +
            smile(p, 50, 68.8),
      ],
      ...(isBack
        ? []
        : ([
            [
              "eyes",
              eyes(eye(p, 39, 61.6, 5.5, 6.8), eye(p, 61, 61.6, 5.5, 6.8)),
            ],
          ] as ["eyes", string][])),
      ["top", top],
    ];
  },
};
