/**
 * The crystal ball of a Keepers' note, with its Keeper's element in it
 * (orb-magic.ts), round its middle at 0, 0: in a note on its stem
 * (note-mark.ts), and on its own in a fight's row of notes
 * (story/floor/note-row.ts). Lit from above and a little from the left.
 */
import type { KeeperNoteId } from "../../../../../packages/shared/src/keeper-notes";
import { crystalTones, MIST, NOTE_PEN, PAPER } from "./note-tones";
import { ORB_MAGIC, type MagicKind } from "./orb-magic";
import { disc, type Part } from "./picture-parts";

const BALL = 11.6;
/** The element's picture was drawn for a ball this large. */
const MAGIC = BALL / 15.4;
const LINES: Readonly<Record<MagicKind, number>> = {
  b: 1.1,
  l: 0,
  s: 0,
  f: 1.1,
  swirl: 2.9,
  stem: 2.3,
};
const isLine = (kind: MagicKind) =>
  kind === "f" || kind === "swirl" || kind === "stem";

/** A point of the ball, in parts of its radius. */
const at = (x: number, y: number) => `${BALL * x} ${BALL * y}`;
export const ball = disc(0, 0, BALL);
/** The light along the ball's upper left, and back from under it. */
const shine = `M${at(-0.76, -0.16)}A${BALL * 0.78} ${BALL * 0.78} 0 0 1 ${at(-0.06, -0.77)}`,
  bounce = `M${at(-0.5, 0.72)}A${BALL * 0.88} ${BALL * 0.88} 0 0 0 ${at(0.5, 0.72)}`;

/** The element in the ball, each kind of part in its own look. */
const element = (
  id: KeeperNoteId,
  look: (kind: MagicKind) => Omit<Part, "d" | "at">,
  alpha?: number,
): Part[] =>
  ORB_MAGIC[id].map(({ kind, d }) => ({
    d,
    at: { x: 0, y: 0, size: MAGIC },
    alpha,
    ...look(kind),
  }));

/** Ringing: clear crystal in its Keeper's color. */
export function litOrb(id: KeeperNoteId): Part[] {
  const c = crystalTones(id);
  return [
    {
      d: ball,
      fill: {
        round: [0, BALL * 0.4, BALL * 1.44],
        stops: [
          [0, c.lit],
          [0.5, c.own],
          [1, c.deep],
        ],
      },
    },
    ...element(id, (kind) => {
      if (kind === "b") return { fill: c.body, ink: c.dark, width: LINES.b };
      if (kind === "l") return { fill: c.shine };
      if (kind === "s") return { fill: c.dark, alpha: 0.5 };
      return { ink: c.shine, width: LINES[kind] };
    }),
    {
      d: ball,
      fill: {
        round: [BALL * -0.16, BALL * -0.28, BALL * 1.36],
        stops: [
          [0.6, c.dark, 0],
          [1, c.dark, 0.75],
        ],
      },
    },
    { d: bounce, ink: c.shine, alpha: 0.85 },
    { d: shine, ink: "#fff", width: 1.7 },
    { d: ball, ink: NOTE_PEN, width: 1.2 },
  ];
}

/** Waiting to be played: clouded, its element just to be made out. */
export function mistyOrb(id: KeeperNoteId): Part[] {
  const drift = `M${at(-0.8, 0.34)}Q${at(-0.3, 0)} ${at(0, 0.36)}T${at(0.8, 0.26)}M${at(-0.54, 0.68)}Q${at(-0.1, 0.44)} ${at(0.54, 0.64)}`;
  return [
    {
      d: ball,
      fill: {
        round: [BALL * -0.08, BALL * 0.32, BALL * 1.36],
        stops: [
          [0, "#ffffff", 0.96],
          [0.5, MIST.lit, 0.92],
          [1, MIST.deep, 0.92],
        ],
      },
    },
    ...element(
      id,
      (kind) => {
        if (isLine(kind)) return { ink: MIST.line, width: LINES[kind] };
        // (MI's moon is all lit side: it is its body here.)
        if (kind === "b" || id === "mi")
          return { fill: MIST.picture, ink: MIST.line, width: 1.3 };
        return { fill: MIST.own };
      },
      0.7,
    ),
    { d: drift, ink: "#fff", width: 1.9, alpha: 0.75 },
    { d: shine, ink: "#fff", width: 1.6 },
    { d: ball, ink: MIST.edge, width: 1.1 },
  ];
}

/** Clouded all through: whose it is doesn't show yet, or only its element. */
const frost = (inside: Part[]): Part[] => [
  {
    d: ball,
    fill: {
      round: [BALL * -0.08, BALL * 0.32, BALL * 1.36],
      stops: [
        [0, "#ffffff"],
        [0.5, MIST.lit],
        [1, MIST.deep],
      ],
    },
  },
  ...inside,
  { d: shine, ink: "#fff", width: 1.6 },
  { d: ball, ink: MIST.edge, width: 1.1 },
];
/** A note nobody has played yet, in a fight's row. */
export const frostedOrb = () =>
  frost([
    {
      d: `M${at(-0.8, 0.1)}Q${at(-0.3, -0.24)} ${at(0, 0.12)}T${at(0.8, 0.02)}M${at(-0.66, 0.52)}Q${at(-0.1, 0.24)} ${at(0.66, 0.48)}`,
      ink: "#fff",
      width: 2.2,
      alpha: 0.85,
    },
  ]);
/** The note being played there: its element wakes in the clouded ball. */
export function wakingOrb(id: KeeperNoteId) {
  const c = crystalTones(id);
  return frost(
    element(id, (kind) => {
      if (isLine(kind)) return { ink: c.deep, width: LINES[kind] };
      if (kind === "b" || id === "mi")
        return { fill: c.own, ink: c.dark, width: 1.3 };
      return { fill: c.lit };
    }),
  );
}
/** The eighth, while nobody knows it: a pearl with a soft question mark. */
export const pearlOrb = (): Part[] => [
  {
    d: ball,
    fill: {
      round: [BALL * -0.3, BALL * -0.34, BALL * 1.5],
      stops: [
        [0, "#ffffff"],
        [0.38, PAPER],
        [0.62, "#f3dff0"],
        [0.82, "#cfe0f6"],
        [1, "#a99bd6"],
      ],
    },
  },
  { d: bounce, ink: "#ffe9c9", width: 1.6, alpha: 0.9 },
  { d: shine, ink: "#fff", width: 1.8 },
  {
    d: "M-3.7 -3.2C-3.7 -8 3.9 -8 3.9 -3.2C3.9 -.2 0 -.2 0 3M0 6.9h.01",
    ink: MIST.edge,
    width: 2.5,
    alpha: 0.82,
  },
  { d: ball, ink: NOTE_PEN, width: 1.2 },
];
