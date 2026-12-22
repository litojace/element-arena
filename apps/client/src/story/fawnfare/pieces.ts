// Fawnfare's rig pieces: every layer of every view, one picture each, at
// the game's line weight. They are the approved drawing's own layers
// (drawing.ts), cut apart: put back at rest they make the whole picture.
// The expression parts (eyes, brows, mouth, cheeks, ears) have one piece per
// expression, so a face changes by swapping pieces, never by drawing; the
// head's tilt is left out of the pieces and turned by the rig. Two pieces
// pieces exist only for poses: the forelegs with a round shoulder, which
// the hum raises in front of the body, where a leg's top shows; and the
// hind legs folded under the haunch, for sitting seen from the side.
//
// Nothing here paints: atlas.ts paints these once when the scene loads.
import {
  CHAMPION_LINE_MAX,
  CHAMPION_OUTLINE,
  outlined,
} from "../../art-outline";
import {
  drawLeg,
  fawnLayers,
  foldedLeg,
  forkRoot,
  legSpecs,
  type Stage,
  type View,
} from "./anatomy";
import { drawingPrefix, groundShadow } from "./drawing";
import { chime, soundingFork } from "./dress";
import { EXPRESSIONS, type Expression } from "./face";

export const VIEWS: readonly View[] = ["down", "left", "up"];
export const STAGES_DRAWN: readonly Stage[] = ["newborn", "tuned"];

/** The parts that change with the expression, in each view. */
export const FACE_PARTS: Record<View, readonly string[]> = {
  down: ["ears", "cheeks", "mouth", "eyes", "brows"],
  left: ["earFar", "cheeks", "mouth", "ear", "eyes", "brows"],
  up: ["ears"],
};

/** The forelegs a pose raises, drawn with a round shoulder. */
export const RAISED_LEGS: Record<View, readonly string[]> = {
  down: ["legForeL", "legForeR"],
  left: ["legFarFore", "legNearFore"],
  up: [],
};
/** A raised leg's piece name. */
export const raised = (part: string) => `${part}Raised`;

/**
 * The hind legs a sitting pose folds (side view), and how far forward of
 * its top each hoof rests (art units).
 */
export const FOLDED_LEGS: Record<View, Readonly<Record<string, number>>> = {
  down: {},
  left: { legNearHind: 20, legFarHind: 16 },
  up: {},
};
/** A folded leg's piece name. */
export const folded = (part: string) => `${part}Folded`;

/** The fork's piece while it sounds (dress.ts), laid over the fork's own. */
export const sounding = (fork: string) => `${fork}Sounding`;

/**
 * One piece: its frame name and its drawing in art units (the 200-unit box),
 * wrapped in the champions' outline and already at the line weight.
 */
export interface Piece {
  frame: string;
  svg: string;
}

/** A stage's pieces and how to find each part's piece. */
export interface StageArt {
  stage: Stage;
  /** The gradients every piece of every view refers to. */
  defs: string;
  /** Each distinct drawing once (identical pieces share a frame). */
  pieces: Piece[];
  /** The parts of a view, back to front, as the approved drawing orders them. */
  order: Record<View, readonly string[]>;
  /**
   * The frame a part shows in a view and an expression; undefined when it
   * draws nothing there (the tail from the front, brows on a calm face).
   */
  frameOf(view: View, part: string, expression: Expression): string | undefined;
}

/** A layer as its own picture's inner drawing, at the line weight. */
const wrap = (svg: string) =>
  `<g stroke="${chime.palette.dark}" stroke-width="${CHAMPION_OUTLINE}" stroke-linejoin="round" stroke-linecap="round">${outlined(svg, CHAMPION_LINE_MAX)}</g>`;

const built = new Map<Stage, StageArt>();

/** Every piece of a stage (built once, then kept). */
export function stageArt(stage: Stage): StageArt {
  const known = built.get(stage);
  if (known) return known;
  const pieces: Piece[] = [];
  const bySvg = new Map<string, string>();
  const frames = new Map<string, string>();
  const add = (key: string, layer: string) => {
    if (!layer) return;
    const svg = wrap(layer);
    let frame = bySvg.get(svg);
    if (!frame) {
      frame = `${stage}/${key}`;
      bySvg.set(svg, frame);
      pieces.push({ frame, svg });
    }
    frames.set(key, frame);
  };
  let defs = "";
  const order = {} as Record<View, readonly string[]>;
  for (const view of VIEWS) {
    const prefix = drawingPrefix(stage, view);
    const face = new Set(FACE_PARTS[view]);
    for (const expression of EXPRESSIONS) {
      const {
        layers,
        defs: d,
        ctx,
      } = fawnLayers(chime, stage, view, prefix, expression, { tilt: false });
      if (expression === "calm") {
        defs += d;
        // A part drawn in no expression (the tail from the front) is left out.
        order[view] = [
          "shadow",
          ...layers
            .filter(([part, svg]) => svg || face.has(part))
            .map(([part]) => part),
        ];
        add(`${view}/shadow`, groundShadow(ctx, view));
        for (const [part, svg] of layers)
          if (!face.has(part)) add(`${view}/${part}`, svg);
      }
      for (const [part, svg] of layers)
        if (face.has(part)) add(`${view}/${part}/${expression}`, svg);
    }
    const rest = fawnLayers(chime, stage, view, prefix).ctx;
    if (view === "down")
      add(sounding("down/antlers"), soundingFork(rest, forkRoot(rest)));
    const legs = legSpecs(rest);
    for (const [part, forward] of Object.entries(FOLDED_LEGS[view]))
      add(
        `${view}/${folded(part)}`,
        drawLeg(rest, foldedLeg(legs[part], forward)),
      );
    const round = fawnLayers(chime, stage, view, prefix, "calm", {
      roundShoulders: true,
    }).layers;
    for (const part of RAISED_LEGS[view])
      add(
        `${view}/${raised(part)}`,
        round.find(([name]) => name === part)?.[1] ?? "",
      );
  }
  const art: StageArt = {
    stage,
    defs,
    pieces,
    order,
    frameOf: (view, part, expression) =>
      frames.get(
        FACE_PARTS[view].includes(part)
          ? `${view}/${part}/${expression}`
          : `${view}/${part}`,
      ),
  };
  built.set(stage, art);
  return art;
}
