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
 * Shellkin, polished: the same low tortoise on four legs. New: a bigger head
 * that is awake and kind, plates with soft corners in place of ruled lines, a
 * smooth rim, and stubby legs with round toes.
 */
type Pts = readonly (readonly [number, number])[];
const FLANK: Pts = [
  [39.4, 40.4],
  [33.8, 51],
  [35.8, 55.4],
  [18.4, 58.4],
  [20, 52],
  [26, 45],
  [33.6, 39.8],
];
const LOW_FLANK: Pts = [
  [37, 58],
  [39.6, 62.6],
  [36.6, 71],
  [16.6, 69],
  [17.6, 61.2],
];
const FRONT: readonly Pts[] = [
  [
    [43, 40],
    [57, 40],
    [63, 51.4],
    [57.4, 61.4],
    [42.6, 61.4],
    [37, 51.4],
  ],
  FLANK,
  flip(FLANK),
  LOW_FLANK,
  flip(LOW_FLANK),
  [
    [42.6, 64],
    [57.4, 64],
    [61, 74],
    [39, 74],
  ],
];
const TURNED = FRONT.map((pts) =>
  pts.map(([x, y]) => [f(x * 0.92 + 8), f(y * 0.96 + 4.6)] as const),
);
const SIDE_FLANK: Pts = [
  [46, 46.4],
  [40.6, 57],
  [42.4, 60.8],
  [30.8, 62.8],
  [32.6, 56],
  [38.4, 49],
];
const LOW_SIDE_FLANK: Pts = [
  [43.6, 63.2],
  [46.4, 69],
  [44, 75],
  [28.6, 73],
  [30, 65.6],
];
const SIDE: readonly Pts[] = [
  [
    [49, 46],
    [68, 46],
    [73.6, 57],
    [67.4, 70],
    [49.6, 70],
    [43.4, 57],
  ],
  SIDE_FLANK,
  flip(SIDE_FLANK, 58.5),
  LOW_SIDE_FLANK,
  flip(LOW_SIDE_FLANK, 58.5),
];
interface Shell {
  dome: string;
  rim: string;
  ticks: string;
  plates: readonly Pts[];
  shade: [number, number, number, number];
}
const SHELL: Record<"front" | "turned" | "side", Shell> = {
  front: {
    dome: "M13.6 76C12 50 29 35.5 50 35.5C71 35.5 88 50 86.4 76Z",
    rim: "M13.2 70.4Q50 77.4 86.8 70.4Q89.8 74.4 87 78.8Q50 85.4 13 78.8Q10.2 74.4 13.2 70.4Z",
    ticks: "M22.6 73.6v5.4M36 75.2v5.8M50 75.6v6M64 75.2v5.8M77.4 73.6v5.4",
    plates: FRONT,
    shade: [41, 48, 41, 30],
  },
  turned: {
    dome: "M20.6 76.4C19 52 35 39.5 54 39.5C73 39.5 89 52 87.4 76.4Z",
    rim: "M20.2 71Q54 77.8 87.8 71Q90.6 75 88 79.2Q54 85.6 20 79.2Q17.4 75 20.2 71Z",
    ticks: "M32 74.4v5.4M43 75.8v5.8M54 76.2v6M65 75.8v5.8M76.6 74.4v5.4",
    plates: TURNED,
    shade: [46, 51, 38, 28],
  },
  side: {
    dome: "M26.4 77.6C24.6 55 40 41.5 58.5 41.5C77 41.5 92.4 55 90.6 77.6Z",
    rim: "M26 73Q58.5 79.4 91 73Q93.6 77 91.2 81.2Q58.5 87.4 25.8 81.2Q23.4 77 26 73Z",
    ticks: "M36.4 75.6v5.6M50.6 77.2v5.8M65.6 77.2v5.8M80 75.6v5.6",
    plates: SIDE,
    shade: [51, 53, 37, 28],
  },
};
function shell(p: BodyPaint, view: string, s: Shell, under = "") {
  const a = p.c.accent;
  return (
    form(
      p,
      `shell-${view}`,
      s.dome,
      mix(a, deep(a), 0.7),
      plates(p, s.plates, 2.6) +
        shade(s.shade, deep(a), 0.36) +
        (p.onShell ?? ""),
    ) +
    form(
      p,
      `rim-${view}`,
      s.rim,
      mix(a, p.c.body, 0.42),
      stroke(s.rim, lit(a, 0.5), 3.4, 0.35) +
        stroke(s.ticks, deep(a), 1.2, 0.55) +
        under,
      { w: 1.8 },
    )
  );
}

const HEAD =
  "M50 51C59.4 51 66 57 66.6 65.4C67.2 75.4 60 81.8 50 81.8C40 81.8 32.8 75.4 33.4 65.4C34 57 40.6 51 50 51Z";
const HEAD_TURNED =
  "M32.6 52.6C41.6 52.6 47.8 58.4 48.2 66.4C48.6 76 42 82.4 32.4 82.4C23 82.4 16.4 76.4 16.8 67C17.2 58.6 23.6 52.6 32.6 52.6Z";
/** In profile: a round crown, a short blunt beak. */
const HEAD_SIDE =
  "M18 43C26.6 43 32.2 49.2 32.2 57.4C32.2 66.6 26.2 72.8 17.6 72.8C11.4 72.8 6 71.4 3.8 67.4C2.4 64.8 3 62 4.8 59.8C4.2 49.8 9.6 43 18 43Z";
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
    shade([x - 3, y - 2, 17, 15], deep(p.c.body), 0.3) +
      chin +
      // Three scales on its crown.
      [
        [0, -11.4, 3, 1.9],
        [-6.4, -9, 2, 1.5],
        [6.4, -9, 2, 1.5],
      ]
        .map(([dx, dy, rx, ry]) =>
          oval(x + dx!, y + dy!, rx!, ry!, deep(p.c.body), 0.34),
        )
        .join("") +
      sheen(p, x - 6.4, y - 8.4, 5.4, 3),
  );
const smile = (p: BodyPaint, x: number, y: number, w = 3.4) =>
  stroke(`M${f(x - w)} ${y}Q${x} ${f(y + 3)} ${f(x + w)} ${y}`, p.ink, 1.4);
const tail = (p: BodyPaint, d: string) =>
  `<path d="${d}" fill="${url(p, "n-limb")}" stroke="${p.line}" stroke-width="1.7" stroke-linejoin="round"/>`;
/** The head's shade on the shell behind it. */
const cast = (p: BodyPaint, x: number) =>
  oval(x, 74, 19.4, 13, deep(deep(p.c.accent)), 0.4);

export const shellkinA: PetDesign = {
  line: (c) => inkOf(mix(c.body, c.accent, 0.6)),
  defs: (c, id) => familyDefs(c, id, c.accent),
  shape: {
    front: {
      head: { x: 50, y: 48.4, w: 31 },
      eyes: { x: 50, y: 65.4, w: 17 },
    },
    front3q: {
      head: { x: 32.6, y: 50, w: 29 },
      eyes: { x: 30, y: 66.4, w: 15 },
    },
    side: {
      head: { x: 18, y: 41, w: 24 },
      eyes: { x: 12, y: 57.4, w: 11 },
    },
    back3q: { head: { x: 32.6, y: 50, w: 27 } },
    back: { head: { x: 50, y: 48.4, w: 31 } },
  },
  shadow: {
    front: { cx: 0, rx: 44 },
    front3q: { cx: 3, rx: 42 },
    side: { cx: 8, rx: 41 },
    back3q: { cx: 4, rx: 42 },
    back: { cx: 0, rx: 44 },
  },
  draw(p, view) {
    const c = p.c;
    const lids = { lid: 0.2, coat: mix(c.body, deep(c.body), 0.25) };
    const pale = mix(c.body, c.belly, 0.76);
    if (view === "side")
      return [
        [
          "tail",
          tail(
            p,
            "M87 76C92.4 75.6 96.6 78.4 97.4 82.6C94.6 85 90 85 86.4 82.6Z",
          ),
        ],
        ["footR", leg(p, 47.6, 72, 90, 11, { far: true, lean: -2 })],
        ["legBR", leg(p, 83, 72, 90, 11, { far: true })],
        [
          "neck",
          `<path d="M40 66.6C33 64.6 26 60 18 58V71.6C24 75.4 31 81.4 40 82.6Z" fill="${url(p, "n-far")}" stroke="${p.line}" stroke-width="1.7" stroke-linejoin="round"/>` +
            stroke(
              "M31.6 65.8Q30 71.4 31.6 77M27 63.2Q25.6 68.8 27 74.2",
              deep(c.body),
              1,
              0.7,
            ),
        ],
        ["footL", leg(p, 38.4, 70, 91.8, 13, { lean: -2 })],
        ["legBL", leg(p, 76.4, 70, 91.8, 13)],
        ["body", shell(p, view, SHELL.side)],
        [
          "head",
          head(
            p,
            view,
            HEAD_SIDE,
            oval(9, 70, 12, 7.4, pale) + cheek(p, 19.6, 65.4, 0.95),
            [18, 57.4],
          ) + stroke("M4.4 66Q7.8 69 12 67.2", p.ink, 1.4),
        ],
        ["eyes", eyes(eye(p, 12.6, 57.8, 3.8, 4.9, lids))],
      ];
    if (view === "front3q")
      return [
        ["legBL", leg(p, 65, 68, 88.8, 10, { far: true })],
        ["footL", leg(p, 26, 68, 88.8, 10.6, { far: true })],
        ["legBR", leg(p, 78.6, 68, 91.4, 12.6)],
        ["footR", leg(p, 52.4, 68, 91.8, 13.4)],
        ["body", shell(p, view, SHELL.turned, cast(p, 34))],
        [
          "head",
          head(
            p,
            view,
            HEAD_TURNED,
            oval(28.4, 77.6, 11, 7, pale) +
              cheek(p, 40, 74, 0.9) +
              cheek(p, 19.4, 73.6, 0.5),
            [32, 66],
          ) + smile(p, 27.4, 74.4, 3),
        ],
        [
          "eyes",
          eyes(
            eye(p, 35, 66.8, 4.1, 5, lids),
            eye(p, 21.8, 66.8, 2.9, 4.8, lids),
          ),
        ],
      ];
    if (view === "back3q")
      return [
        ["footR", leg(p, 28, 68, 88.8, 10.6, { far: true })],
        ["footL", leg(p, 63, 68, 88.8, 10, { far: true })],
        ["legBR", leg(p, 48, 68, 91.8, 13.4)],
        ["legBL", leg(p, 79, 68, 91.4, 12.6)],
        [
          "tail",
          tail(
            p,
            "M64.4 81.6C64.8 86 67.6 89.2 70.4 89.4C72.6 87.4 73.4 84 72.4 80.8Z",
          ),
        ],
        ["body", shell(p, view, SHELL.turned)],
      ];
    if (view === "back")
      return [
        ["footL", leg(p, 21, 68, 88.8, 10.6, { far: true })],
        ["footR", leg(p, 79, 68, 88.8, 10.6, { far: true })],
        ["legBL", leg(p, 34, 68, 91.8, 13.6)],
        ["legBR", leg(p, 66, 68, 91.8, 13.6)],
        [
          "tail",
          tail(p, "M45.8 82C46 86.6 48 89.6 50 90.2C52 89.6 54 86.6 54.2 82Z"),
        ],
        ["body", shell(p, view, SHELL.front)],
      ];
    return [
      ["legBL", leg(p, 21, 68, 88.8, 10.6, { far: true })],
      ["legBR", leg(p, 79, 68, 88.8, 10.6, { far: true })],
      ["footL", leg(p, 32, 68, 91.8, 13.6)],
      ["footR", leg(p, 68, 68, 91.8, 13.6)],
      ["body", shell(p, view, SHELL.front, cast(p, 51))],
      [
        "head",
        head(
          p,
          view,
          HEAD,
          oval(50, 77.4, 12, 7.2, pale) +
            cheek(p, 38.6, 73.4, 0.9) +
            cheek(p, 61.4, 73.4, 0.9),
          [50, 65],
        ) + smile(p, 50, 74),
      ],
      [
        "eyes",
        eyes(
          eye(p, 42.6, 65.8, 4.3, 5.1, lids),
          eye(p, 57.4, 65.8, 4.3, 5.1, lids),
        ),
      ],
    ];
  },
};
