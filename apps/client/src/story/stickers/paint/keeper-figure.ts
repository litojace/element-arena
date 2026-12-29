/**
 * A Keeper held still for a sticker: its 2.0 design (boss-redesign/), its
 * pieces placed by the fight's own code (boss-*.ts), with the pose's face,
 * head and body set by the sticker instead of by an attack. Only the painting
 * script runs this (scripts/sticker-paint/): the game ships the pictures.
 */
import { isStoryFace } from "../../../boss-redesign/cragmuff/story-face";
import { canvas2d } from "../../../app/canvas2d";
import {
  cragmuffPlacements,
  cragmuffPose,
  type CragmuffPose,
} from "../../../boss-cragmuff";
import { inkPlacements, inkPose, type InkPose } from "../../../boss-inkpurr";
import {
  lumiwickPlacements,
  lumiwickPose,
  type LumiPose,
} from "../../../boss-lumiwick";
import {
  prismellPlacements,
  prismellPose,
  prismellRestCue,
  type PrismellPose,
} from "../../../boss-prismell";
import { BOSSES_2_0 } from "../../../boss-redesign/in-use";
import type { PieceSpec } from "../../../boss-redesign/kit/atlas";
import { SNOOZAKU_A } from "../../../boss-redesign/snoozaku/design-a";
import {
  snoozakuPlacements,
  snoozakuPose,
  type SnoozakuCue,
  type SnoozakuPose,
} from "../../../boss-snoozaku";
import {
  tidelotlPlacements,
  tidelotlPose,
  type LotlPose,
} from "../../../boss-tidelotl";
import {
  twinPlacements,
  twinPose,
  type TwinIndex,
  type TwinPose,
} from "../../../boss-vector-twins";
import {
  drawPieces,
  paintFiner,
  type PlacedPiece,
} from "../../comic/scenery/paint/boss-still";

/** What each Keeper's sticker may set on top of its resting pose. */
export interface KeeperPoses {
  grumblecrag: CragmuffPose;
  tidewyrm: LotlPose;
  gloomshade: InkPose;
  somnara: SnoozakuPose;
  /** Snoozaku as 2.0 draws it: the moon stands by the fight's cue, not a pose. */
  moon: SnoozakuCue;
  prismatail: PrismellPose;
  emberwing: LumiPose;
  /** The Storm Twins, one at a time. */
  fizz: TwinPose;
  crackle: TwinPose;
}
export type KeeperWithFigure = keyof KeeperPoses;

/** A Keeper in one pose. `facing`: 0 towards us, then eighths of a turn. */
export type KeeperOrder = {
  [K in KeeperWithFigure]: {
    id: K;
    pose: Partial<KeeperPoses[K]>;
    facing: number;
  };
}[KeeperWithFigure];

interface KeeperRig<P> {
  place(pose: Partial<P>, facing: number): PlacedPiece[];
  pieces(): PieceSpec[];
}

/** A fight's cue with nothing going on: calm, whole, in its first chapter. */
const CALM = {
  phase: 1,
  reduced: true,
  windup: 0,
  castAge: 99,
  roarAge: 99,
  exposed: false,
  stagger: false,
  hurt: 0,
  dead: false,
  deadAge: 0,
} as const;

const {
  grumblecrag,
  tidewyrm,
  gloomshade,
  prismatail,
  emberwing,
  somnara: moon,
  "storm-twins": twins,
} = BOSSES_2_0;
/** The sticker players own keeps the Snoozaku it was drawn with. */
const somnara = SNOOZAKU_A;

/** Snoozaku calm, awake and standing still. */
const CALM_SNOOZAKU: SnoozakuCue = {
  ...CALM,
  time: 0,
  nightmareAge: 99,
  stride: 0,
  speed: 0,
};

const twin = (index: TwinIndex): KeeperRig<TwinPose> => ({
  place(pose, facing) {
    const cue = { ...CALM, twin: index, clock: 0, down: false, downAge: 0 };
    const rest = twinPose(cue);
    twins.build.temper?.settle(rest, cue);
    return twinPlacements(
      { ...rest, glow: 0, ...pose },
      (facing * Math.PI) / 4,
      index,
      undefined,
      twins.build,
    ).placements.sort((a, b) => a.z - b.z);
  },
  pieces: twins.pieces,
});

/** From straight in front none of Cragmuff's horns is behind his head: the fight finds no piece there either. */
const NO_HORN = /^hornsB_0(_|$)/;

const KEEPERS: { [K in KeeperWithFigure]: KeeperRig<KeeperPoses[K]> } = {
  grumblecrag: {
    place(pose, facing) {
      const cue = {
        ...CALM,
        time: 0,
        breath: 0,
        charge: 0,
        charging: false,
        slam: 0,
        impact: 0,
        debris: 0,
        transform: 0,
        crash: 0,
        dazed: false,
        deathAge: 0,
        stride: 0,
        speed: 0,
      };
      const rest = cragmuffPose(cue);
      grumblecrag.build.temper?.settle(rest, cue);
      const { images, glows } = cragmuffPlacements(
        { ...rest, ...pose },
        facing,
        1,
        0,
        true,
        "story",
        grumblecrag.build,
      );
      return [...images, ...glows].filter(({ piece }) => !NO_HORN.test(piece));
    },
    // As a comic draws him, not the raid's soft page, with the raid's faces.
    pieces: () =>
      grumblecrag.pieces("story").filter(({ name }) => !isStoryFace(name)),
  },
  tidewyrm: {
    // On the sand, not in the water: no waterline cuts it.
    place(pose, facing) {
      const cue = {
        ...CALM,
        clock: 0.3,
        stranded: false,
        rise: 1,
        deathSink: 0,
      };
      // Its claws go where the pose says, not only its face.
      const posed = { ...tidelotlPose(cue), ...pose };
      tidewyrm.build.temper?.settle(posed, cue);
      return tidelotlPlacements(
        { ...posed, ...pose },
        facing,
        1,
        false,
        false,
        "raid",
        tidewyrm.build,
      ).placements;
    },
    pieces: () => tidewyrm.pieces("raid"),
  },
  gloomshade: {
    place(pose, facing) {
      const cue = { ...CALM, clock: 0, flicker: false };
      const rest = inkPose(cue);
      gloomshade.build.temper?.settle(rest, cue);
      return inkPlacements(
        { ...rest, ...pose },
        { facing, phase: 1, clock: 0, cheap: true },
        gloomshade.build,
      ).placements.sort((a, b) => a.z - b.z);
    },
    pieces: gloomshade.pieces,
  },
  somnara: {
    place(pose, facing) {
      const rest = snoozakuPose(CALM_SNOOZAKU);
      somnara.build.temper?.settle(rest, CALM_SNOOZAKU);
      const { images, glows } = snoozakuPlacements(
        { ...rest, ...pose },
        facing,
        1,
        0,
        true,
        somnara.build,
      );
      return [...images, ...glows];
    },
    pieces: somnara.pieces,
  },
  moon: {
    place(cue, facing) {
      if (!moon.stand)
        throw new Error(
          `keeper-figure: Snoozaku's design "${moon.name}" has no stand of its own`,
        );
      const { images, glows } = moon.stand(
        { ...CALM_SNOOZAKU, ...cue },
        facing,
      );
      return [...images, ...glows];
    },
    pieces: moon.pieces,
  },
  prismatail: {
    place(pose, facing) {
      const cue = prismellRestCue();
      const rest = prismellPose(cue);
      prismatail.build.temper?.settle(rest, cue);
      const { images, glows } = prismellPlacements(
        { ...rest, ...pose },
        facing,
        1,
        prismatail.build,
      );
      return [...images, ...glows];
    },
    pieces: prismatail.pieces,
  },
  emberwing: {
    place(pose, facing) {
      const cue = {
        ...CALM,
        clock: 1.3,
        flight: 1,
        groundAge: 99,
        takeoffAge: 99,
      };
      const rest = lumiwickPose(cue);
      emberwing.build.temper?.settle(rest, cue);
      return lumiwickPlacements(
        { ...rest, ...pose },
        facing,
        undefined,
        emberwing.build,
      ).placements.map(({ add, ...p }) => ({ ...p, glow: add }));
    },
    pieces: emberwing.pieces,
  },
  fizz: twin(0),
  crackle: twin(1),
};

/** Pieces the fight lays on its floor or in its air, not on the Keeper. */
const NOT_THE_KEEPER = /shadow|puddle|melt|ripple|wake|foam|wisp|caustic/i;

/** The Keeper's own pieces, where the fight puts them in this pose. */
export const keeperPieces = ({ id, pose, facing }: KeeperOrder) =>
  (KEEPERS[id] as KeeperRig<object>)
    .place(pose, facing)
    .filter(({ piece }) => !NOT_THE_KEEPER.test(piece));

/** Every piece the Keeper's design paints. */
export const piecesOf = (keeper: KeeperWithFigure) => KEEPERS[keeper].pieces();

/** Its pieces this much finer than the fight's: a sticker is drawn closer. */
const SHARPER = 2;
type Atlas = ReturnType<typeof paintFiner>;
const painted = new Map<string, Atlas>();
/** Page pixels the atlas leaves free round a piece (kit/atlas.ts, PAD). */
const MARGIN = 8;
/**
 * A piece with as much room round it, in its own units, as the fight's page
 * gives it: soft edges may reach past its box, and finer pixels cover less.
 */
function roomy(piece: PieceSpec): PieceSpec {
  const more = (MARGIN - MARGIN / SHARPER) / piece.q,
    [left, top, right, bottom] = piece.box;
  return {
    ...piece,
    box: [left - more, top - more, right + more, bottom + more],
  };
}
/** What a pose shows of a Keeper: a modeled one's every mood takes too long to paint. */
export function piecesShown(keeper: KeeperWithFigure, placed: PlacedPiece[]) {
  const shown = new Set(placed.map(({ piece }) => piece));
  return piecesOf(keeper).filter(({ name }) => shown.has(name));
}
/** Those pieces, painted when first asked for. */
function atlasOf(keeper: KeeperWithFigure, placed: PlacedPiece[]) {
  const pieces = piecesShown(keeper, placed),
    key = [keeper, ...pieces.map(({ name }) => name)].join();
  let atlas = painted.get(key);
  if (!atlas)
    painted.set(key, (atlas = paintFiner(pieces.map(roomy), SHARPER)));
  return atlas;
}

/**
 * Draw a Keeper on `ctx` with its floor point at (x, y), `scale` canvas
 * pixels a rig unit. It is one picture: with `ctx` at half strength, no piece
 * shows through another. `without` names pieces to leave out.
 */
export function drawKeeper(
  ctx: CanvasRenderingContext2D,
  order: KeeperOrder,
  {
    x,
    y,
    scale,
    without,
  }: { x: number; y: number; scale: number; without?: RegExp },
) {
  const figure = document.createElement("canvas");
  figure.width = ctx.canvas.width;
  figure.height = ctx.canvas.height;
  const c = canvas2d(figure, `keeper-figure: ${order.id}`);
  c.setTransform(ctx.getTransform());
  const pieces = keeperPieces(order).filter(
    ({ piece }) => !without?.test(piece),
  );
  drawPieces(c, atlasOf(order.id, pieces), pieces, { x, y, scale });
  ctx.save();
  ctx.resetTransform();
  ctx.drawImage(figure, 0, 0);
  ctx.restore();
}
