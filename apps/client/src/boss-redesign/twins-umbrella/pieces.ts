// Every piece on the umbrellas' page. The glow round them and the dizzy stars
// are version 1's own (boss-vector-twins.ts).
import type { PieceSpec } from "../kit/atlas";
import type { Ctx } from "../kit/brush";
import { shadePiece } from "../kit/shade";
import { DEG, vec, viewAt, type Vec, type View } from "../kit/view";
import { paintChange } from "../cragmuff-crowned/laid-over";
import { paintFine, type Part } from "../sculpt/scene";
import { todays } from "../twins/pieces";
import type { Pre } from "../twins/shape";
import { ARC_BOX, ARCS, paintArc } from "../twins/veins";
import {
  clothParts,
  paintInside,
  paintPatches,
  paintVeins,
  strap,
  VEINS,
} from "./cloth";
import {
  EYES_NAMES,
  FACE_VIEWS,
  MOUTH_NAMES,
  paintEyes,
  paintMouth,
} from "./face";
import { TINTS, type Mood } from "./palette";
import { poleParts, ringParts, rodParts, wireParts, WIRES } from "./pole";
import {
  CANOPIES,
  FRONT,
  MIDDLE,
  RING,
  standing,
  VIEWS,
  type Hold,
} from "./shape";
import { paintDrop, paintPuddle, paintSpark } from "./water";

type Box = PieceSpec["box"];
/** Page pixels per unit: the faces sharpest, the light in the cloth least. */
const QUALITY = {
  cloth: 1.5,
  pole: 1.5,
  small: 1.8,
  face: 1.9,
  veins: 1,
  arc: 1.2,
  water: 1.2,
};
/** The views the light in it is drawn in, and a torn cloth. */
const CLOTH_VIEWS = [0, 1, 2];
/**
 * The drawing of its own way of holding it for a turn. Its panels are alike:
 * an eighth of a turn, and from behind, it looks as it does in front, unless a
 * storm has torn it.
 */
export const clothView = (n: number, mood: Mood = "calm") =>
  n === 1 || (n === 2 && mood === "storm") ? n : 0;
export const POLE_VIEWS: View[] = [0, 45, 90].map((deg, i) =>
  viewAt(deg * DEG, i),
);
const PRES: Pre[] = ["fz", "ck"];
const CLOTH_BOX: Box = [-84, -112, 84, 112],
  POLE_BOX: Box = [-28, -30, 28, 116],
  EYES_BOX: Box = [-44, -34, 44, 26],
  MOUTH_BOX: Box = [-26, -20, 26, 24],
  SMALL: Box = [-24, -30, 24, 24];

interface Scene {
  parts: Part[];
  view: View;
  /** The body's point at the piece's joint. */
  joint: Vec;
}
const paintLit = (ctx: Ctx, { parts, view, joint }: Scene) => {
  standing(ctx, view.at(joint));
  paintFine(ctx, parts, view, { floor: false });
};
/** Its cloth hangs from its crown. */
const crownOf = (pre: Pre, hold: Hold) => vec(0, CANOPIES[pre][hold].crown, 0);
/** Which moods a way of holding it is painted in: the others are the calm one, tinted. */
const MOODS_OF: Record<Hold, Mood[]> = {
  own: ["calm", "storm"],
  open: ["calm", "storm"],
  folded: ["calm"],
  blown: ["calm"],
};
const pieceName = (hold: Hold, view: number, mood: Mood) =>
  `cloth_${hold}_${view}_${mood}`;
/** A cloth as it is laid: its drawing, and what turns that into its temper. */
export function clothPiece(pre: Pre, hold: Hold, n: number, mood: Mood) {
  const painted = MOODS_OF[hold].includes(mood),
    as = painted ? mood : "calm";
  return {
    piece: pieceName(hold, hold === "own" ? clothView(n, as) : 0, as),
    // Blown out it is soaked, whatever its temper.
    tint: TINTS[pre][painted || hold === "blown" ? "calm" : mood],
  };
}

export const umbrellaPieces = (): PieceSpec[] => [
  ...PRES.flatMap((pre) =>
    piecesOf(pre).map((p) => ({ ...p, name: `${pre}_${p.name}` })),
  ),
  ...WIRES.map((wire) => ({
    name: `wire_${wire}`,
    box: SMALL,
    q: QUALITY.small,
    paint: (c: Ctx) =>
      paintLit(c, { parts: wireParts(wire), view: FRONT, joint: vec(0, 0, 0) }),
  })),
  ...(
    [
      ["puddle", paintPuddle, [-46, -14, 46, 14], QUALITY.water],
      ["drop", paintDrop, [-5, -3, 5, 12], QUALITY.small],
      ["spark", paintSpark, [-20, -20, 20, 20], QUALITY.small],
    ] as const
  ).map(([name, paint, box, q]) => ({
    name,
    box: [...box] as Box,
    q,
    paint(c: Ctx) {
      standing(c, { x: 0, y: 0 });
      paint(c);
    },
  })),
  shadePiece("#0e1a30"),
  ...todays(),
];

function piecesOf(pre: Pre): PieceSpec[] {
  return [
    ...(["own", "open", "folded", "blown"] as const).flatMap((hold) =>
      clothPieces(pre, hold),
    ),
    {
      name: "strap",
      box: CLOTH_BOX,
      q: QUALITY.cloth,
      paint: (c) =>
        paintLit(c, {
          parts: strap(pre),
          view: FRONT,
          joint: crownOf(pre, "folded"),
        }),
    },
    ...polePieces(pre),
    ...(pre === "fz" ? insidePieces() : []),
    ...facePieces(pre),
    ...VEINS.flatMap((n) =>
      CLOTH_VIEWS.map((v) => ({
        name: `veins_${v}_${n}`,
        box: CLOTH_BOX,
        q: QUALITY.veins,
        paint(c: Ctx) {
          standing(c, VIEWS[v].at(crownOf(pre, "own")));
          paintVeins(c, pre, VIEWS[v], n);
        },
      })),
    ),
    ...ARCS.map((n) => ({
      name: `arc_${n}`,
      box: ARC_BOX,
      q: QUALITY.arc,
      paint: (c: Ctx) => paintArc(c, pre, n),
    })),
  ];
}
/** The views one is painted in. */
const viewsOf = (hold: Hold, mood: Mood) =>
  hold === "own" ? CLOTH_VIEWS.filter((v) => clothView(v, mood) === v) : [0];
function clothPieces(pre: Pre, hold: Hold): PieceSpec[] {
  const joint = crownOf(pre, hold);
  return MOODS_OF[hold].flatMap((mood) =>
    viewsOf(hold, mood).flatMap((v): PieceSpec[] => {
      const name = pieceName(hold, v, mood),
        view = VIEWS[v],
        parts = clothParts(pre, hold, mood);
      return [
        {
          name,
          box: CLOTH_BOX,
          q: QUALITY.cloth,
          paint(c) {
            paintLit(c, { parts, view, joint });
            if (hold === "own" && mood === "storm") paintPatches(c, pre, view);
          },
        },
        // The gold a gilded one wears over it.
        {
          name: `${name}_gilt`,
          box: CLOTH_BOX,
          // Pixel for pixel over the cloth, or its thin seams break up.
          q: QUALITY.cloth,
          paint(c) {
            standing(c, view.at(joint));
            paintChange(
              c,
              { before: parts, now: clothParts(pre, hold, mood, true) },
              view,
            );
          },
        },
      ];
    }),
  );
}
const insidePieces = (): PieceSpec[] =>
  (["own", "open"] as const).flatMap((hold) =>
    viewsOf(hold, "calm").map((v) => ({
      name: `inside_${hold}_${v}`,
      box: CLOTH_BOX,
      q: QUALITY.cloth,
      paint(c: Ctx) {
        standing(c, VIEWS[v].at(crownOf("fz", hold)));
        paintInside(c, "fz", hold, VIEWS[v]);
      },
    })),
  );
function polePieces(pre: Pre): PieceSpec[] {
  const middle = vec(0, MIDDLE, 0);
  return [
    ...POLE_VIEWS.flatMap((view, v) =>
      [false, true].map((gilt) => ({
        name: `pole_${v}${gilt ? "_gilt" : ""}`,
        box: POLE_BOX,
        q: QUALITY.pole,
        paint: (c: Ctx) =>
          paintLit(c, { parts: poleParts(pre, gilt), view, joint: middle }),
      })),
    ),
    {
      name: "ring",
      box: SMALL,
      q: QUALITY.small,
      paint: (c) =>
        paintLit(c, {
          parts: ringParts(pre),
          view: FRONT,
          joint: vec(0, RING, 0),
        }),
    },
    {
      name: "rod",
      box: SMALL,
      q: QUALITY.small,
      paint: (c) =>
        paintLit(c, { parts: rodParts(0), view: FRONT, joint: vec(0, 0, 0) }),
    },
  ];
}
const facePieces = (pre: Pre): PieceSpec[] =>
  FACE_VIEWS.flatMap((v) => [
    ...EYES_NAMES.map((name) => ({
      name: `eyes_${v}_${name}`,
      box: EYES_BOX,
      q: QUALITY.face,
      paint: (c: Ctx) => paintEyes(c, pre, v, name),
    })),
    ...MOUTH_NAMES.map((name) => ({
      name: `mouth_${v}_${name}`,
      box: MOUTH_BOX,
      q: QUALITY.face,
      paint: (c: Ctx) => paintMouth(c, pre, v, name),
    })),
  ]);
