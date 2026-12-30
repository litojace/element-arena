import type { BodyLayer, BodyPaint } from "../../pets/pet-bodies";
import { mix } from "../../pets/pet-colour";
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
  lit,
  mitt,
  oval,
  shade,
  sheen,
  stroke,
  url,
} from "../kit";
import { coat, fan, quillRows, type Row } from "../quills";
import type { PetDesign } from "../registry";
import { button, ear, snout, tooth } from "../quillpup-face";

/**
 * Quillpup, polished: the same round head in a fan of quills over a small
 * body. New: fat quills with round tips, a hairline of soft locks, a short
 * blunt snout in profile, and a back of quills in rows.
 */
const HEAD =
  "M50 33C62.8 33 72 41 72 52C72 54.6 71.6 57 70.8 59.2Q72.4 60.6 73 62.4Q70.6 63.4 68.6 63.4Q68 65.4 67.4 66.6Q65.6 66.8 64.2 66.4C60.4 69.6 55.6 71.4 50 71.4C44.4 71.4 39.6 69.6 35.8 66.4Q34.4 66.8 32.6 66.6Q32 65.4 31.4 63.4Q29.4 63.4 27 62.4Q27.6 60.6 29.2 59.2C28.4 57 28 54.6 28 52C28 41 37.2 33 50 33Z";
const HEAD_SIDE =
  "M52.4 33C63.8 33 70.6 41.4 70.6 51.8C70.6 63 62.6 70.6 51.6 70.6C44.6 70.6 38 70 33 67.4C28.6 65.2 26.4 62 27 59C27.6 56 30.4 55 32 52.4C33.6 41 41 33 52.4 33Z";
const HEAD_BACK =
  "M50 33C62.8 33 72 41 72 52C72 64.6 62.6 71.6 50 71.6C37.4 71.6 28 64.6 28 52C28 41 37.2 33 50 33Z";
/** In profile, the hairline: soft locks from the brow down behind the ear. */
const LOCKS_SIDE =
  "M30 20H92V72H72Q67.6 67.6 68.4 62.4Q62.4 63.4 62 57.4Q56.4 58 56.6 52Q50.6 52.6 50.4 46.8Q45 47.4 44.4 42.4Q39.6 43.6 38.6 39.6Q35 41 30 40Z";
/** Its fringe from the front: two rows of the quills that cover its back. */
const fringe = (p: BodyPaint, x: number) =>
  quillRows(
    p,
    [
      { x, y: 36.4, half: 25, n: 5, rise: -0.34 },
      { x, y: 30, half: 24, n: 4, rise: -0.3 },
    ],
    9.4,
  );
/** What the locks catch of the light. */
const strands = (p: BodyPaint, at: readonly (readonly number[])[]) =>
  stroke(
    at.map(([x, y, dx, dy]) => `M${x} ${y}l${dx} ${dy}`).join(""),
    lit(p.c.accent, 0.42),
    1,
    0.75,
  );
function head(
  p: BodyPaint,
  view: string,
  d: string,
  face: string,
  hair: string,
) {
  return form(
    p,
    `head-${view}`,
    d,
    url(p, "n-coat"),
    face + shade([45, 48, 28, 24], deep(p.c.body), 0.3) + hair,
  );
}

const BODY = (x: number, half: number) =>
  `M${x} 62C${f(x + half * 0.66)} 62 ${x + half} 69.6 ${x + half} 77.4C${x + half} 85.4 ${f(x + half * 0.6)} 90.4 ${x} 90.4C${f(x - half * 0.6)} 90.4 ${x - half} 85.4 ${x - half} 77.4C${x - half} 69.6 ${f(x - half * 0.66)} 62 ${x} 62Z`;
const torso = (p: BodyPaint, view: string, x: number, belly: number | null) =>
  form(
    p,
    `body-${view}`,
    BODY(x, 17),
    url(p, "n-coat"),
    (belly === null ? "" : oval(belly, 80, 10.6, 11.4, url(p, "n-belly"))) +
      // The head's shade on it.
      fill("M20 60H80V70Q50 77.6 20 70Z", deep(p.c.body), 0.34) +
      shade([x - 5, 74, 19, 16], deep(p.c.body), 0.26),
  );
const tail = (p: BodyPaint, x: number, y: number, from: number, to: number) =>
  fan(p, { x, y, from, to, n: 3, root: 5, tip: 12.4, tone: 0.2 });
/** From behind: its own small tail, low on its back. */
const nub = (p: BodyPaint, x: number) =>
  form(
    p,
    "nub",
    `M${x - 4} 85.4C${x - 4.6} 81.4 ${x - 2} 79.4 ${x} 79.4C${x + 2} 79.4 ${x + 4.6} 81.4 ${x + 4} 85.4C${x + 2.4} 87.8 ${x - 2.4} 87.8 ${x - 4} 85.4Z`,
    url(p, "n-coat"),
    "",
    { w: 1.6 },
  );
/** The coat down its back, over the nape. */
const backCoat = (x: number): Row[] => [
  { x, y: 58, half: 21.6, n: 5 },
  { x, y: 50.4, half: 25.4, n: 6 },
  { x, y: 42.8, half: 25.8, n: 5 },
  { x, y: 35.2, half: 22.6, n: 4 },
  { x, y: 27.6, half: 14.4, n: 3 },
];

export const quillpupA: PetDesign = {
  line: (c) => inkOf(mix(c.body, c.accent, 0.5)),
  defs: (c, id) => familyDefs(c, id, c.accent),
  draw(p, view, { hat }) {
    const c = p.c;
    const pale = mix(c.body, c.belly, 0.62);
    if (view === "side")
      return [
        [
          "quills",
          fan(p, {
            x: 55,
            y: 53,
            from: -118,
            to: 54,
            n: 9,
            root: 23,
            tip: 35,
            sweep: 5,
            tone: 0.45,
          }) +
            fan(p, {
              x: 56,
              y: 53,
              from: -108,
              to: 44,
              n: 8,
              root: 18,
              tip: 28,
              sweep: 5,
            }),
        ],
        ["tail", tail(p, 63, 80, -48, 24)],
        ["armR", mitt(p, 40.4, 77, 30, { far: true })],
        ["footR", foot(p, 58.6, 91.6, 6, 7.4, { far: true, crease: -1.4 })],
        ["body", torso(p, view, 53, 42)],
        ["footL", foot(p, 45, 92.4, 6.8, 7.8, { crease: -1.6 })],
        ["armL", mitt(p, 48.6, 77.6, 22)],
        [
          "head",
          head(
            p,
            view,
            HEAD_SIDE,
            fill(
              "M26 56C31 53.6 34.6 46.4 41 46C47.4 46 50.4 51.4 49 58C47.6 65 42 69.4 36 70L24 66Z",
              pale,
            ) + oval(32.6, 63.4, 9, 5, url(p, "n-belly")),
            hat
              ? ""
              : fill(LOCKS_SIDE, url(p, "n-tint")) +
                  stroke(LOCKS_SIDE, p.line, 1.3) +
                  strands(p, [
                    [44, 37.4, 3, 3.6],
                    [51, 40, 3, 4],
                    [57.4, 45, 2.6, 4],
                    [62.6, 51, 1.8, 4],
                  ]),
          ) +
            snout(p, 28.6, 58, 0.9) +
            stroke("M29.6 62.8Q32.4 65.6 36.4 64.2", p.ink, 1.3) +
            cheek(p, 44, 61.8),
        ],
        ["earL", ear(p, 55.6, 44, 16, 0.94)],
        ["eyes", eyes(button(p, 39, 53, 3.6, 4.5, 1))],
      ];
    if (view === "front3q")
      return [
        [
          "quills",
          fan(p, {
            x: 53,
            y: 54,
            from: -158,
            to: 38,
            n: 11,
            root: 24,
            tip: 35,
            sweep: 3,
            tone: 0.45,
          }) +
            fan(p, {
              x: 54,
              y: 54,
              from: -146,
              to: 28,
              n: 9,
              root: 20,
              tip: 28.6,
              sweep: 3,
            }),
        ],
        ["tail", tail(p, 62.6, 80, -56, 10)],
        ["armL", mitt(p, 34.6, 77, 26, { far: true })],
        ["footL", foot(p, 41.4, 91.8, 5.8, 7.4, { far: true, crease: -1 })],
        ["body", torso(p, view, 50.5, 44)],
        ["footR", foot(p, 56, 92.4, 6.6, 7.8, { crease: -0.8 })],
        ["armR", mitt(p, 55.4, 77.6, -8)],
        ["earL", ear(p, 32.8, 39.4, -30, 0.78, true)],
        ["earR", ear(p, 67.4, 39.6, 28)],
        [
          "head",
          head(
            p,
            view,
            HEAD,
            fill(
              "M41.6 50C45.4 44.4 56 45.4 57 55C57.8 63.4 50.4 69.6 41 69.6C33 69.6 28.4 63 28.8 55.4C29.2 47.6 37.6 45.6 41.6 50Z",
              pale,
            ) + oval(40, 62.6, 9.4, 6.4, url(p, "n-belly")),
            hat ? "" : fringe(p, 46),
          ) +
            snout(p, 39, 59.4) +
            tooth(p, 39, 61.8) +
            cheek(p, 52.6, 60.6) +
            cheek(p, 30.4, 60.4, 0.5),
        ],
        [
          "eyes",
          eyes(
            button(p, 46.6, 53, 3.8, 4.7, 1),
            button(p, 33.2, 53, 2.7, 4.5, -1),
          ),
        ],
      ];
    if (view === "back" || view === "back3q") {
      const turned = view === "back3q";
      const x = turned ? 52 : 50;
      const feet: [BodyLayer, string][] = [
        ["footL", foot(p, turned ? 42.4 : 41.8, 92.4, 6.4, 7.8)],
        [
          "footR",
          foot(
            p,
            turned ? 56 : 58.2,
            turned ? 91.8 : 92.4,
            turned ? 5.8 : 6.4,
            7.8,
            { far: turned },
          ),
        ],
      ];
      return [
        ["armL", mitt(p, 34.6, 76.6, 26)],
        ["armR", mitt(p, turned ? 65 : 65.4, 76.6, -26, { far: turned })],
        ...(turned ? [feet[1]!] : feet),
        ["body", torso(p, view, turned ? 50.5 : 50, null)],
        ...(turned ? [feet[0]!] : []),
        [
          "head",
          head(p, view, HEAD_BACK, sheen(p, 50, 66.4, 11, 3, 0), "") +
            (turned ? cheek(p, 29.8, 60, 0.5) : ""),
        ],
        ["earL", ear(p, turned ? 30.6 : 31.4, 40, -30, 1, false, false)],
        [
          "earR",
          ear(
            p,
            turned ? 64.4 : 68.6,
            turned ? 37 : 40,
            turned ? 20 : 30,
            turned ? 0.8 : 1,
            turned,
            false,
          ),
        ],
        [
          "quills",
          fan(p, {
            x,
            y: 50,
            from: -196,
            to: 16,
            n: 12,
            root: 24,
            tip: 35,
            tone: 0.45,
            taper: 0.1,
          }) + coat(p, view, [x, 50, 26], backCoat(x), 9.6),
        ],
        ["tail", nub(p, turned ? 56.4 : 50)],
      ];
    }
    return [
      [
        "quills",
        fan(p, {
          x: 50,
          y: 54,
          from: -190,
          to: 10,
          n: 11,
          root: 24,
          tip: 35,
          tone: 0.45,
        }) +
          fan(p, {
            x: 50,
            y: 54,
            from: -174,
            to: -6,
            n: 9,
            root: 20,
            tip: 28.6,
          }),
      ],
      ["tail", tail(p, 61, 80, -56, 10)],
      ["body", torso(p, view, 50, 50)],
      ["footL", foot(p, 41.8, 92.4, 6.4, 7.8)],
      ["footR", foot(p, 58.2, 92.4, 6.4, 7.8)],
      ["armL", mitt(p, 38, 77.4, 14)],
      ["armR", mitt(p, 62, 77.4, -14)],
      ["earL", ear(p, 31.6, 39.8, -30)],
      ["earR", ear(p, 68.4, 39.8, 30)],
      [
        "head",
        head(
          p,
          view,
          HEAD,
          fill(
            "M50 50C54 44.4 66 45 67 55C67.8 64 59.4 70 50 70C40.6 70 32.2 64 33 55C34 45 46 44.4 50 50Z",
            pale,
          ) + oval(50, 62.6, 10.4, 6.6, url(p, "n-belly")),
          hat ? "" : fringe(p, 50),
        ) +
          snout(p, 50, 59.4) +
          tooth(p, 50, 61.8) +
          cheek(p, 36, 60.6) +
          cheek(p, 64, 60.6),
      ],
      [
        "eyes",
        eyes(button(p, 41.4, 53, 4, 4.8, -1), button(p, 58.6, 53, 4, 4.8, 1)),
      ],
    ];
  },
};
