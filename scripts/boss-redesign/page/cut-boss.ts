// In the harness page: one boss, or one of its bodies, cut out part by part in
// a pose, for the pictures painted from it (scripts/boss-art/).
import type Phaser from "phaser";
import type { PieceSpec } from "../../../apps/client/src/boss-redesign/kit/atlas";
import {
  bossRedesignOf,
  useBossRedesign,
  type BossDesigns,
} from "../../../apps/client/src/boss-redesign/registry";
import { paintLumiwick } from "../../../apps/client/src/boss-lumiwick-rig";
import { paintVectorTwin } from "../../../apps/client/src/boss-vector-twins-rig";
import {
  BOARD,
  POSED,
  blank,
  context,
  drawBoss,
  poseDesign,
  seenOn,
} from "./posed-boss";
import { AT_REST as LUMIWICK_AT_REST } from "./lumiwick-moves";
import { AT_REST as TWIN_AT_REST } from "./twins-moves";

export interface CutOrder {
  boss: keyof BossDesigns;
  design: string;
  /** What its rig is told; `turn` is in degrees from the camera. */
  cue: { turn: number; twin?: 0 | 1; clock: number } & Record<string, unknown>;
  /** Cut this many times larger than the other pictures of bosses are drawn. */
  finer: number;
}
export interface CutPart {
  part: string;
  /** Light it gives off: laid over the rest, never shaded. */
  glows: boolean;
  url: string;
}

/** drawBoss eases a rig into its pose up to 0.95 s; from here on it is there. */
const SETTLED = 0.93;
/** What a rig names its images: this, then the part. */
const PART = "vector-part-";
/** Phaser's own number for a picture that isn't a light. */
const NORMAL = 0;
/** The light round a body: painted plainly, but a light all the same. */
const AURA = "aura";

/** What every rig is told in the same words. */
interface Held {
  angle: number;
  clock: number;
  reduced: boolean;
}
/** How each boss that can be cut out is drawn, by the battle's own rig. */
const DRAWN_BY: Partial<
  Record<
    keyof BossDesigns,
    (g: Phaser.GameObjects.Graphics, held: Held, twin: 0 | 1) => void
  >
> = {
  emberwing: (g, held) => paintLumiwick(g, { ...LUMIWICK_AT_REST, ...held }),
  "storm-twins": (g, held, twin) =>
    paintVectorTwin(g, { ...TWIN_AT_REST, ...held, twin }),
};

/** Its design with every piece painted `finer` times finer. */
function drawnFiner(boss: keyof BossDesigns, finer: number) {
  const design = bossRedesignOf(boss)!,
    pieces = design.pieces as (...asked: unknown[]) => PieceSpec[];
  useBossRedesign(boss, {
    ...design,
    pieces: (...asked: unknown[]) =>
      pieces(...asked).map((p) => ({ ...p, q: p.q * finer })),
  } as BossDesigns[typeof boss]);
}
/** Every part of the rigs on the scene that is seen, back to front. */
function partsOf(scene: Phaser.Scene) {
  const found: Phaser.GameObjects.Image[] = [],
    walk = (list: Phaser.GameObjects.GameObject[]) => {
      for (const thing of list)
        if (thing.type === "Container") {
          const box = thing as Phaser.GameObjects.Container;
          if (box.visible) walk(box.list);
        } else if (thing.type === "Image")
          found.push(thing as Phaser.GameObjects.Image);
    };
  walk(scene.children.list);
  return found.filter(
    (image) => image.name.startsWith(PART) && image.visible && image.alpha > 0,
  );
}
/** A part as the battle places it, drawn from its own painted pixels. */
function drawPart(image: Phaser.GameObjects.Image, larger: number) {
  const board = blank(BOARD.width * larger, BOARD.height * larger),
    c = context(board),
    { frame } = image,
    { a, b, c: skew, d, tx, ty } = image.getWorldTransformMatrix();
  c.imageSmoothingQuality = "high";
  c.setTransform(
    a * larger,
    b * larger,
    skew * larger,
    d * larger,
    tx * larger,
    ty * larger,
  );
  c.globalAlpha = image.alpha;
  c.drawImage(
    frame.source.image as HTMLCanvasElement,
    frame.cutX,
    frame.cutY,
    frame.cutWidth,
    frame.cutHeight,
    -image.displayOriginX,
    -image.displayOriginY,
    frame.cutWidth,
    frame.cutHeight,
  );
  return board;
}

/** Its parts back to front, each on a board of one size. */
export async function cutBoss({
  boss,
  design,
  cue,
  finer,
}: CutOrder): Promise<CutPart[]> {
  const draw = DRAWN_BY[boss];
  if (!draw)
    throw Error(
      `cutBoss: no way to pose ${boss} yet (only ${Object.keys(DRAWN_BY).join(", ")})`,
    );
  poseDesign(design);
  drawnFiner(boss, finer);
  const { turn, twin = 0, clock, ...rest } = cue,
    posed = POSED[boss];
  let boards: { image: string; glows: boolean; board: HTMLCanvasElement }[] =
    [];
  POSED[boss] = {
    ...posed,
    seats: boss === "storm-twins" ? [twin] : posed.seats,
    show(g, time) {
      const held: Held = {
        reduced: true,
        ...rest,
        angle: ((90 - turn) * Math.PI) / 180,
        // The rig eases into its pose over its first frames.
        clock: clock + time,
      };
      draw(g, held, twin);
      if (time < SETTLED) return;
      boards = partsOf(g.scene).map((image) => ({
        image: image.name,
        glows: image.blendMode !== NORMAL || image.name === PART + AURA,
        board: drawPart(image, finer),
      }));
    },
  };
  try {
    await drawBoss(boss);
  } finally {
    POSED[boss] = posed;
  }
  if (!boards.length) throw Error(`cutBoss: ${boss} drew no parts`);
  const whole = blank(boards[0].board.width, boards[0].board.height);
  for (const { board, glows } of boards)
    if (!glows) context(whole).drawImage(board, 0, 0);
  const { x, y, width, height } = seenOn(whole);
  return boards.map(({ image, glows, board }) => {
    const cut = blank(width, height);
    context(cut).drawImage(board, -x, -y);
    return { part: image.slice(PART.length), glows, url: cut.toDataURL() };
  });
}
