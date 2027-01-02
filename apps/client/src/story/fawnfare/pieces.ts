// Fawnfare's rig pieces: every part of every view, one picture each, at the
// game's line weight. The expression parts (eyes, brows, mouth, cheeks) have
// one piece per expression, so a face changes by swapping pieces, never by
// drawing; the head's tilt and the ears are turned by the rig. A leg is two
// bones and a hoof (limb-art.ts), and every view uses the same bones.
//
// Nothing here paints: atlas.ts paints these once when the scene loads.
import {
  CHAMPION_LINE_MAX,
  CHAMPION_OUTLINE,
  outlined,
} from "../../art-outline";
import { fawnLayers, type Stage, type View } from "./anatomy";
import { BODY_PLANS } from "./body-plan";
import { drawingPrefix, groundShadow } from "./drawing";
import { chime } from "./dress";
import { EXPRESSIONS, type Expression } from "./face";
import { gradients } from "./kit";
import {
  boneColor,
  boneEdge,
  boneLength,
  BONES,
  foldedKnee,
  frontHoof,
  sideHoof,
  type Bone,
} from "./limb-art";

export const VIEWS: readonly View[] = ["down", "left", "up"];
export const STAGES_DRAWN: readonly Stage[] = ["newborn", "tuned"];

/** The parts that change with the expression, in each view. */
export const FACE_PARTS: Record<View, readonly string[]> = {
  down: ["cheeks", "mouth", "eyes", "brows"],
  left: ["cheeks", "mouth", "eyes", "brows"],
  up: [],
};

/** A bone's piece: its dark edge, or its color, near or far. */
export const boneFrame = (stage: Stage, bone: Bone, far?: boolean) =>
  `${stage}/leg/${bone}/${far === undefined ? "edge" : far ? "far" : "near"}`;
/** A hoof's piece, seen from the side or from in front and behind. */
export const hoofFrame = (stage: Stage, view: View) =>
  `${stage}/leg/hoof/${view === "left" ? "side" : "front"}`;

/** A foreleg folded under, seen from in front. */
export const kneeFrame = (stage: Stage) => `${stage}/leg/knee`;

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
  /** The parts of a view, back to front. */
  order: Record<View, readonly string[]>;
  /**
   * The frame a part shows in a view and an expression; undefined when it
   * draws nothing there (brows on a calm face).
   */
  frameOf(view: View, part: string, expression: Expression): string | undefined;
}

/** A layer as its own picture's inner drawing, at the line weight. */
const wrap = (svg: string) =>
  `<g stroke="${chime.palette.dark}" stroke-width="${CHAMPION_OUTLINE}" stroke-linejoin="round" stroke-linecap="round">${outlined(svg, CHAMPION_LINE_MAX)}</g>`;

/** The bones and hooves of a stage. */
function legPieces(stage: Stage) {
  const p = chime.palette;
  const fills = gradients(`fawn-chime-${stage}-leg`, p);
  const plan = BODY_PLANS[stage];
  const pieces: Piece[] = BONES.flatMap((bone) => {
    const long = boneLength(plan, bone);
    return [
      { frame: boneFrame(stage, bone), svg: boneEdge(bone, long, p) },
      ...[false, true].map((far) => ({
        frame: boneFrame(stage, bone, far),
        svg: boneColor(bone, long, fills, far),
      })),
    ];
  });
  pieces.push(
    { frame: hoofFrame(stage, "left"), svg: sideHoof(p) },
    { frame: hoofFrame(stage, "down"), svg: frontHoof(p) },
    { frame: kneeFrame(stage), svg: foldedKnee(fills) },
  );
  return {
    defs: fills.defs,
    pieces: pieces.map(({ frame, svg }) => ({ frame, svg: wrap(svg) })),
  };
}

const built = new Map<Stage, StageArt>();

/** Every piece of a stage (built once, then kept). */
export function stageArt(stage: Stage): StageArt {
  const known = built.get(stage);
  if (known) return known;
  const legs = legPieces(stage);
  const pieces: Piece[] = [...legs.pieces];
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
  let { defs } = legs;
  const order = {} as Record<View, readonly string[]>;
  for (const view of VIEWS) {
    const prefix = drawingPrefix(stage, view);
    const face = new Set(FACE_PARTS[view]);
    for (const expression of EXPRESSIONS) {
      const {
        layers,
        defs: d,
        ctx,
      } = fawnLayers(chime, stage, view, prefix, expression);
      if (expression === "calm") {
        defs += d;
        order[view] = ["shadow", ...layers.map(([part]) => part)];
        add(`${view}/shadow`, groundShadow(ctx, view));
        for (const [part, svg] of layers)
          if (!face.has(part)) add(`${view}/${part}`, svg);
      }
      for (const [part, svg] of layers)
        if (face.has(part)) add(`${view}/${part}/${expression}`, svg);
    }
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
