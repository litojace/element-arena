import type { BodyPaint } from "../pets/pet-bodies";
import { stroke } from "./kit";
import type { KeptJoints, KeptPart } from "./moves/kept";
import { wholeCoat } from "./quillpup-coat";
import { fan, quillRows } from "./quills";
import type { PetDesign } from "./registry";

/**
 * Quillpup curled up, seen from its face: the coat of its back drawn over
 * its crown and down past its eyes, whole quills to the edge, and the quills
 * round its belly, behind its chin. Between them its nose looks out.
 */
/** Round its belly: its top is behind its head. */
const low = (p: BodyPaint) =>
  fan(p, {
    ...{ x: 50, y: 58, from: 14, to: 166, n: 9 },
    ...{ root: 25, tip: 33, tone: 0.45, taper: 0 },
  }) +
  `<clipPath id="${p.id("ball-low")}"><path d="M23.4 64A27 25.6 0 0 0 76.6 64Q50 40 23.4 64Z"/></clipPath>` +
  `<g clip-path="url(#${p.id("ball-low")})">` +
  quillRows(
    p,
    [
      { x: 50, y: 86, half: 13, n: 2 },
      { x: 50, y: 78, half: 21, n: 4 },
      { x: 50, y: 69, half: 26, n: 5 },
    ],
    11.4,
  ) +
  `</g>`;

/**
 * The edge its nose looks out under in each view, tip to tip along the
 * coat's own quills there (wholeCoat's rows at 51, 60 and 69), left to right.
 * Turned, it starts at the ball's outline. Past its ends the coat's lowest
 * quills are whole.
 */
const EDGE = {
  front:
    "M31.1 78.8Q38.4 77 38 71.4Q44.4 69.4 44.6 62.8Q49.4 61.6 50 57.8Q50.6 61.6 55.4 62.8Q55.6 69.4 62 71.4Q61.6 77 68.9 78.8",
  front3q:
    "M20.4 68.9Q24 71 26.3 69.8Q33.6 68.6 34.4 62.2Q39.8 61 40.7 57.8Q41.8 61.8 45 62.8Q45 70 50 71.8Q50.4 78.8 56.3 80.2",
  side: "M17.4 59.5Q20.4 62 24 60.8Q29.8 60.4 31.3 57.2Q32 61 34.6 62.2Q34.6 69.6 38 71.4Q39 78.6 43.7 80.2",
} as const;
const ENDS = {
  front: "V110H112V0H-12V110H31.1Z",
  front3q: "V110H112V0H-12V68.9Z",
  side: "V110H112V0H-12V59.5Z",
} as const;

/** Turned, its cheek runs on under the coat: one row more to cover it. */
const CHEEK = {
  front: [],
  front3q: [{ x: 64, y: 75, half: 10, n: 2 }],
  side: [{ x: 57, y: 77, half: 17, n: 4 }],
} as const;
/** An edge without its first quill: a coat with no quills past its outline. */
const inside = (line: string) => line.replace(/^M\S+ \S+Q\S+ \S+ /, "M");

export const quillpupKept: NonNullable<PetDesign["kept"]> = (
  p,
  view,
  _,
  behind,
): KeptPart[] => {
  if (view === "back" || view === "back3q") return [];
  const line =
    behind.ball && view !== "front" ? inside(EDGE[view]) : EDGE[view];
  const coat = behind.ball ?? behind.quills ?? wholeCoat(p, "back");
  const clip = p.id("ball-top");
  return [
    {
      layer: "coatLow",
      svg: low(p),
      over: view === "front" || view === "front3q" ? "armR" : "armL",
    },
    {
      layer: "coatTop",
      svg:
        `<clipPath id="${clip}"><path d="${line}${ENDS[view]}"/></clipPath>` +
        `<g clip-path="url(#${clip})">${quillRows(p, CHEEK[view], 11.4)}${coat}</g>` +
        stroke(line, p.line, 1.6),
      over: "eyesJoy",
    },
  ];
};
/** The crown's quills come down from the top of the ball, the belly's from behind its cheeks. */
const JOINTS = {
  coatLow: { pivot: [50, 58] as [number, number], parent: "body" as const },
  coatTop: { pivot: [50, 24] as [number, number], parent: "body" as const },
};
export const QUILLPUP_KEPT: KeptJoints = {
  front: JOINTS,
  front3q: JOINTS,
  side: JOINTS,
};
