/**
 * A Keeper held still for a sticker: its 2.0 design (boss-redesign/), its
 * pieces placed by the fight's own code (boss-*.ts), with the pose's face,
 * head and body set by the sticker instead of by an attack. Only the painting
 * script runs this (scripts/sticker-paint/): the game ships the pictures.
 */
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
import {
  snoozakuPlacements,
  snoozakuPose,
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
  prismatail: PrismellPose;
  emberwing: LumiPose;
  /** The Storm Twins, one at a time. */
  fizz: TwinPose;
  crackle: TwinPose;
}
export type KeeperWithFigure = keyof KeeperPoses;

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
  somnara,
  prismatail,
  emberwing,
  "storm-twins": twins,
} = BOSSES_2_0;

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
const NO_HORN = /^hornsB_0_/;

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
    // As a comic draws him, not the raid's soft page.
    pieces: () => grumblecrag.pieces("story"),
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
      const rest = tidelotlPose(cue);
      tidewyrm.build.temper?.settle(rest, cue);
      return tidelotlPlacements(
        { ...rest, ...pose },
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
      const cue = { ...CALM, time: 0, nightmareAge: 99, stride: 0, speed: 0 };
      const rest = snoozakuPose(cue);
      somnara.build.temper?.settle(rest, cue);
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
export const keeperPieces = <K extends KeeperWithFigure>(
  keeper: K,
  pose: Partial<KeeperPoses[K]>,
  facing: number,
) =>
  (KEEPERS[keeper] as KeeperRig<KeeperPoses[K]>)
    .place(pose, facing)
    .filter(({ piece }) => !NOT_THE_KEEPER.test(piece));

/** Every piece the Keeper's design paints. */
export const piecesOf = (keeper: KeeperWithFigure) => KEEPERS[keeper].pieces();

/** Its pieces this much finer than the fight's: a sticker is drawn closer. */
const SHARPER = 2;
type Atlas = ReturnType<typeof paintFiner>;
const painted = new Map<KeeperWithFigure, Atlas>();
/** A Keeper's pieces, painted when first asked for. */
function atlasOf(keeper: KeeperWithFigure) {
  let atlas = painted.get(keeper);
  if (!atlas)
    painted.set(keeper, (atlas = paintFiner(piecesOf(keeper), SHARPER)));
  return atlas;
}

/**
 * Draw a Keeper on `ctx` with its floor point at (x, y), `scale` canvas
 * pixels a rig unit. `facing`: 0 towards us, then eighths of a turn. It is
 * one picture: with `ctx` at half strength, no piece shows through another.
 */
export function drawKeeper<K extends KeeperWithFigure>(
  ctx: CanvasRenderingContext2D,
  keeper: K,
  pose: Partial<KeeperPoses[K]>,
  facing: number,
  x: number,
  y: number,
  scale: number,
) {
  const figure = document.createElement("canvas");
  figure.width = ctx.canvas.width;
  figure.height = ctx.canvas.height;
  const c = canvas2d(figure, `keeper-figure: ${keeper}`);
  c.setTransform(ctx.getTransform());
  drawPieces(c, atlasOf(keeper), keeperPieces(keeper, pose, facing), {
    x,
    y,
    scale,
  });
  ctx.save();
  ctx.resetTransform();
  ctx.drawImage(figure, 0, 0);
  ctx.restore();
}

/**
 * One piece of a Keeper by itself (a foreleg round a friend), its joint at
 * (x, y), turned by `rot`.
 */
export function drawKeeperPiece(
  ctx: CanvasRenderingContext2D,
  keeper: KeeperWithFigure,
  piece: string,
  x: number,
  y: number,
  rot: number,
  scale: number,
) {
  drawPieces(
    ctx,
    atlasOf(keeper),
    [{ piece, x: 0, y: 0, rot, sx: 1, sy: 1, alpha: 1 }],
    { x, y, scale },
  );
}
