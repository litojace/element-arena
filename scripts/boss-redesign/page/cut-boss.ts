// In the harness page: one boss, or one of its bodies, cut out part by part in
// a pose, for the pictures painted from it (scripts/boss-art/).
import type Phaser from "phaser";
import type { PieceSpec } from "../../../apps/client/src/boss-redesign/kit/atlas";
import {
  bossRedesignOf,
  useBossRedesign,
  type BossDesigns,
} from "../../../apps/client/src/boss-redesign/registry";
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
import { actorOf } from "./actors";
import { AT_REST } from "./twins-moves";

export interface CutOrder {
  boss: keyof BossDesigns;
  design: string;
  /** What its rig is told; `turn` is in degrees from the camera. */
  cue: { turn: number; twin?: 0 | 1; clock: number } & Record<string, unknown>;
  /** Cut this many times larger than the other pictures of bosses are drawn. */
  finer: number;
  /** The names of the pieces this pose shows, if not all are worth painting finer. */
  shown?: string;
  /** How coarse the rest are painted (UNSEEN): less for a boss that is slow to paint. */
  unseen?: number;
  /** Its design changed for this cut alone: a poster's own pose. */
  reshape?: (
    design: BossDesigns[keyof BossDesigns],
  ) => BossDesigns[keyof BossDesigns];
}
export interface CutPart {
  part: string;
  /** Light it gives off: laid over the rest, never shaded. */
  glows: boolean;
  url: string;
}

/** drawBoss eases a rig into its pose up to 0.95 s; from here on it is there. */
const SETTLED = 0.93;
/** What a rig names its images: one of these, then the part. */
const PART = /^(vector-part|prismell|snoozaku|cragmuff)-/;
const partOf = (image: string) => image.replace(PART, "");
/** Phaser's own number for a picture that isn't a light. */
const NORMAL = 0;
/** The light round a body: painted plainly, but a light all the same. */
const AURA = "aura";

/** A piece the pose doesn't show is painted this coarse: its page has to hold it. */
const UNSEEN = 0.4;
/** Its design with every piece the pose shows painted `finer` times finer. */
function drawnFiner({
  boss,
  finer,
  shown = "",
  unseen = UNSEEN,
  reshape,
}: CutOrder) {
  const own = bossRedesignOf(boss)!,
    design = reshape ? reshape(own) : own,
    pieces = design.pieces as (...asked: unknown[]) => PieceSpec[],
    seen = new RegExp(shown);
  useBossRedesign(boss, {
    ...design,
    pieces: (...asked: unknown[]) =>
      pieces(...asked).map((p) => ({
        ...p,
        q: p.q * (seen.test(p.name) ? finer : unseen),
      })),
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
    (image) => PART.test(image.name) && image.visible && image.alpha > 0,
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

/** The battle's own rig, told to hold the pose asked for. */
function showPosed(
  g: Phaser.GameObjects.Graphics,
  boss: keyof BossDesigns,
  { turn, twin = 0, clock: _held, ...rest }: CutOrder["cue"],
  clock: number,
) {
  const angle = ((90 - turn) * Math.PI) / 180;
  if (boss === "storm-twins")
    return paintVectorTwin(g, {
      ...AT_REST,
      reduced: true,
      ...rest,
      twin,
      angle,
      clock,
    });
  const stance = {
    x: 0,
    y: 0,
    angle,
    time: clock,
    phase: 1,
    gilded: false,
    ascendant: false,
  };
  actorOf(boss).show(g, stance, { reduced: true, ...rest });
}

/** Its parts back to front, each on a board of one size. */
export async function cutBoss(order: CutOrder): Promise<CutPart[]> {
  const { boss, design, cue, finer } = order;
  poseDesign(design);
  drawnFiner(order);
  const { twin = 0, clock } = cue,
    posed = POSED[boss];
  let boards: { image: string; glows: boolean; board: HTMLCanvasElement }[] =
    [];
  POSED[boss] = {
    ...posed,
    seats: boss === "storm-twins" ? [twin] : posed.seats,
    show(g, time) {
      // The rig eases into its pose over its first frames.
      showPosed(g, boss, cue, clock + time);
      if (time < SETTLED) return;
      boards = partsOf(g.scene).map((image) => ({
        image: image.name,
        glows: image.blendMode !== NORMAL || partOf(image.name) === AURA,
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
    return { part: partOf(image), glows, url: cut.toDataURL() };
  });
}
