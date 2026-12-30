import type { BodyPaint, BodyView } from "../../pets/pet-bodies";
import { mix } from "../../pets/pet-colour";
import {
  cheek,
  deep,
  eye,
  eyes,
  f,
  familyDefs,
  fill,
  foot,
  form,
  inkOf,
  lit,
  oval,
  shade,
  sheen,
  stroke,
  url,
} from "../kit";
import { leaf, rootCurl, rootTail, stem } from "../leaf";
import type { PetDesign } from "../registry";

/**
 * Sproutling, polished: the same round seed on two feet with a sprout on its
 * crown. New: a pear's soft weight, a collar of small leaves round the stem,
 * and the root it grew from, curled up behind as its tail.
 */
const ROUND =
  "M50 34.6C61.5 34.6 69.6 41.6 73.4 53C78 68 71.6 85 50 85C28.4 85 22 68 26.6 53C30.4 41.6 38.5 34.6 50 34.6Z";
/** In profile, facing left: a full round tummy, a flatter back. */
const SIDE =
  "M52 34.6C63.6 34.6 71 42 73.4 54C76.4 70 68.6 85 50.4 85C32 85 23.8 73.6 26.8 61.4C28 56.6 30.4 53.4 32 48.6C35 40 42 34.6 52 34.6Z";
/** The stem's x and how much the view narrows the leaves. */
const SPROUT: Record<BodyView, [number, number]> = {
  front: [50, 1],
  front3q: [49, 0.86],
  side: [51.5, 0.94],
  back3q: [51.4, 0.86],
  back: [50, 1],
};

const arm = (p: BodyPaint, x: number, y: number, turn: number, far = false) => {
  const d = "M0 -7.4C5.6 -5 6 3 .4 8C-5.6 3.4 -5.4 -4.6 0 -7.4Z";
  return (
    `<g transform="translate(${x} ${y}) rotate(${turn})">` +
    fill(d, far ? mix(p.c.body, deep(p.c.body), 0.6) : lit(p.c.body, 0.16)) +
    fill(
      "M0 -7.4Q-.8 0 .4 8C-5.6 3.4 -5.4 -4.6 0 -7.4Z",
      lit(p.c.body, 0.4),
      far ? 0.25 : 0.7,
    ) +
    stroke("M0 -5Q-.8 0 .3 5.4", deep(p.c.body), 0.8, 0.6) +
    stroke(d, p.line, 1.6) +
    `</g>`
  );
};
function sprout(p: BodyPaint, view: BodyView, hat: boolean) {
  const [x, k] = SPROUT[view];
  const y0 = hat ? 26.5 : 30;
  const collar = `M${x - 10 * k} 38.8C${x - 7 * k} 34.6 ${x - 3} 33.4 ${x} 33.4C${x + 3} 33.4 ${x + 7 * k} 34.6 ${x + 10 * k} 38.8C${x + 7.6 * k} 40.6 ${x + 6 * k} 39.8 ${x + 4.6 * k} 38.8C${x + 3.6 * k} 42.4 ${x + 1.4} 44 ${x} 44.4C${x - 1.4} 44 ${x - 3.6 * k} 42.4 ${x - 4.6 * k} 38.8C${x - 6 * k} 39.8 ${x - 7.6 * k} 40.6 ${x - 10 * k} 38.8Z`;
  const cut = { long: 21 * k, half: 6.4, up: 33, arch: 2.2 };
  return (
    `<g class="pet-sprout">` +
    (hat
      ? ""
      : fill(collar, mix(p.c.accent, lit(p.c.accent, 0.4), 0.35)) +
        stroke(`M${x} 36V42.4`, deep(p.c.accent), 0.7, 0.5) +
        stroke(collar, p.line, 1.4)) +
    stem(p, x, hat ? 31 : 36, y0 - 1) +
    leaf(p, x, y0, { ...cut, dir: -1 }) +
    leaf(p, x, y0, { ...cut, dir: 1 }) +
    // The next leaf, still folded.
    `<path d="M${x} ${y0 + 0.6}C${x - 2.7} ${y0 - 3} ${x - 1.6} ${y0 - 6.8} ${x} ${y0 - 8}C${x + 1.6} ${y0 - 6.8} ${x + 2.7} ${y0 - 3} ${x} ${y0 + 0.6}Z" fill="${lit(p.c.accent, 0.5)}" stroke="${p.line}" stroke-width="1.3" stroke-linejoin="round"/>` +
    `</g>`
  );
}

function seed(p: BodyPaint, view: BodyView, d: string, on: string) {
  const c = p.c;
  return form(
    p,
    `seed-${view}`,
    d,
    url(p, "n-coat"),
    on +
      shade([43, 54, 32, 34], deep(c.body), 0.34) +
      sheen(p, 40.5, 44, 9.5, 5) +
      // The ground's light on its shaded side.
      stroke("M72.6 58C74 68 70 77.4 62.4 81.4", lit(c.body, 0.5), 1.2, 0.5),
  );
}
const belly = (p: BodyPaint, x: number, rx: number) =>
  oval(x, 71, rx, 13, url(p, "n-belly"));
/** Its back: the seed's two halves, and a few freckles. */
const back = (p: BodyPaint, x: number, bow: number) => {
  const d = `M${x} 42Q${f(x + bow)} 60 ${x} 80`;
  return (
    stroke(d, deep(p.c.body), 1.8, 0.7) +
    stroke(
      d.replace(`M${x}`, `M${f(x + 1.4)}`),
      lit(p.c.body, 0.55),
      0.9,
      0.7,
    ) +
    freckles(p, [
      [x - 13, 52, 1.1],
      [x - 16.4, 57, 0.8],
      [x + 13 + bow * 0.3, 60, 1.1],
      [x + 10.4 + bow * 0.3, 65, 0.8],
      [x - 10.4, 70, 0.9],
    ])
  );
};
const freckles = (p: BodyPaint, at: readonly (readonly number[])[]) =>
  at
    .map(([x, y, r]) => oval(x!, y!, r!, r! * 0.85, deep(p.c.body), 0.5))
    .join("");
const smile = (p: BodyPaint, x: number, y: number, w = 2.7) =>
  `<path d="M${f(x - w)} ${y}Q${x} ${f(y + 1.1)} ${f(x + w)} ${y}Q${f(x + w * 0.8)} ${f(y + 4.2)} ${x} ${f(y + 4.2)}Q${f(x - w * 0.8)} ${f(y + 4.2)} ${f(x - w)} ${y}Z" fill="${p.ink}" stroke="${p.ink}" stroke-width="1" stroke-linejoin="round"/>` +
  oval(x, y + 3.2, w * 0.5, 0.95, p.c.cheek);

export const sproutlingA: PetDesign = {
  line: (c) => inkOf(mix(c.body, c.accent, 0.35)),
  defs: (c, id) => familyDefs(c, id, c.accent),
  draw(p, view, { hat }) {
    const top = sprout(p, view, hat);
    if (view === "side")
      return [
        ["armR", arm(p, 65, 66, -20, true)],
        ["footR", foot(p, 57, 89, 6.2, 8, { far: true, crease: -1.4 })],
        [
          "body",
          rootTail(p, 71, 77.6) +
            seed(
              p,
              view,
              SIDE,
              belly(p, 38.6, 13) +
                freckles(p, [
                  [62, 52, 1],
                  [65.4, 57.4, 0.8],
                ]),
            ) +
            cheek(p, 39.6, 67.4) +
            stroke("M28.2 66.4Q30.8 69.4 34.4 67.6", p.ink, 1.4),
        ],
        ["footL", foot(p, 43, 89.6, 6.8, 8.4, { crease: -1.6 })],
        ["armL", arm(p, 52, 68.6, 12)],
        ["eyes", eyes(eye(p, 35.4, 58.4, 4.7, 6.2))],
        ["top", top],
      ];
    if (view === "front3q")
      return [
        ["armL", arm(p, 26.6, 66, 28, true)],
        ["footL", foot(p, 39.6, 89, 5.6, 8, { far: true, crease: -1 })],
        [
          "body",
          rootTail(p, 71.4, 77.6) +
            seed(
              p,
              view,
              ROUND,
              belly(p, 41, 15) +
                cheek(p, 51.6, 67.2) +
                cheek(p, 28.6, 67, 0.62),
            ) +
            smile(p, 38.6, 66.4, 2.3),
        ],
        ["footR", foot(p, 54, 89.6, 6.6, 8.4, { crease: -0.8 })],
        ["armR", arm(p, 70, 67, -18)],
        [
          "eyes",
          eyes(eye(p, 46.4, 58.4, 5.1, 6.3), eye(p, 31.2, 58.4, 3.5, 6)),
        ],
        ["top", top],
      ];
    if (view === "back3q")
      return [
        ["armR", arm(p, 73.4, 66, -28, true)],
        ["footR", foot(p, 55.4, 89, 5.6, 8, { far: true })],
        ["body", seed(p, view, ROUND, back(p, 56, 13)) + rootCurl(p, 60, 78.4)],
        ["footL", foot(p, 41, 89.6, 6.4, 8.4)],
        ["armL", arm(p, 30.4, 67, 16)],
        ["top", top],
      ];
    const isBack = view === "back";
    return [
      ["footL", foot(p, 41.6, 89.4, 6.6, 9)],
      ["footR", foot(p, 58.4, 89.4, 6.6, 9)],
      ["armL", arm(p, 25.2, 66, 25)],
      ["armR", arm(p, 74.8, 66, -25)],
      [
        "body",
        isBack
          ? seed(p, view, ROUND, back(p, 50, 0)) + rootCurl(p, 50, 79)
          : seed(p, view, ROUND, belly(p, 50, 17.6)) +
            cheek(p, 35.6, 67.2) +
            cheek(p, 64.4, 67.2) +
            smile(p, 50, 66.4),
      ],
      ...(isBack
        ? []
        : ([
            [
              "eyes",
              eyes(eye(p, 40.4, 58.4, 5.3, 6.4), eye(p, 59.6, 58.4, 5.3, 6.4)),
            ],
          ] as ["eyes", string][])),
      ["top", top],
    ];
  },
};
