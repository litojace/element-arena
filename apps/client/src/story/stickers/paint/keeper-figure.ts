/**
 * A Keeper held still for a sticker: the fight's own pieces, placed by the
 * fight's own code (boss-*.ts), with the pose's face, head and body set by
 * the sticker instead of by an attack. Only the painting script runs this
 * (scripts/sticker-paint/): the game ships the pictures.
 *
 * Each Keeper's module keeps its atlas in its own shape. `KEEPERS` turns
 * them into one: a list of placed pieces and where each piece's pixels are.
 */
import { buildAtlas as cragmuffAtlas } from "../../../boss-cragmuff-art";
import {
  cragmuffPlacements,
  cragmuffPose,
  type CragmuffPose,
} from "../../../boss-cragmuff";
import {
  inkPlacements,
  inkPose,
  paintInkAtlas,
  type InkPose,
} from "../../../boss-inkpurr";
import { buildAtlas as snoozakuAtlas } from "../../../boss-snoozaku-art";
import {
  snoozakuPlacements,
  snoozakuPose,
  type SnoozakuPose,
} from "../../../boss-snoozaku";
import {
  paintPieceFull,
  tidelotlIdle,
  tidelotlPieces,
  tidelotlPlacements,
  type LotlPose,
} from "../../../boss-tidelotl";

/** What each Keeper's sticker may set on top of its resting pose. */
export interface KeeperPoses {
  grumblecrag: CragmuffPose;
  tidewyrm: LotlPose;
  gloomshade: InkPose;
  somnara: SnoozakuPose;
}
export type KeeperWithFigure = keyof KeeperPoses;

/** One piece of the figure, where the fight would put it (rig units). */
interface Placed {
  piece: string;
  x: number;
  y: number;
  rot: number;
  sx: number;
  sy: number;
  alpha: number;
  glow?: boolean;
}
/** A piece's pixels: its canvas, its box there, its density and its origin. */
interface PieceArt {
  canvas: HTMLCanvasElement;
  x: number;
  y: number;
  w: number;
  h: number;
  q: number;
  /** The origin inside the box, in the canvas's pixels. */
  ox: number;
  oy: number;
}
interface KeeperRig<P> {
  place(pose: Partial<P>, facing: number): Placed[];
  art(): (piece: string) => PieceArt | undefined;
}

const once = <T>(make: () => T) => {
  let made: T | undefined;
  return () => (made ??= make());
};

/** Cragmuff's and Snoozaku's atlas: one page, a box and origin a piece. */
interface PagedAtlas {
  pages: HTMLCanvasElement[];
  pieces: Record<
    string,
    | {
        sx: number;
        sy: number;
        w: number;
        h: number;
        q: number;
        ox: number;
        oy: number;
      }
    | null
  >;
}
const fromPages = (atlas: PagedAtlas) => (piece: string) => {
  const p = atlas.pieces[piece];
  return p
    ? {
        canvas: atlas.pages[0],
        x: p.sx,
        y: p.sy,
        w: p.w,
        h: p.h,
        q: p.q,
        ox: p.ox * p.q,
        oy: p.oy * p.q,
      }
    : undefined;
};

const KEEPERS: { [K in KeeperWithFigure]: KeeperRig<KeeperPoses[K]> } = {
  grumblecrag: {
    place(pose, facing) {
      const rest = cragmuffPose({
        time: 0,
        breath: 0,
        phase: 1,
        reduced: true,
        charge: 0,
        charging: false,
        slam: 0,
        impact: 0,
        debris: 0,
        transform: 0,
        crash: 0,
        windup: 0,
        castAge: 99,
        stagger: false,
        exposed: false,
        dazed: false,
        hurt: 0,
        dead: false,
        deathAge: 0,
        stride: 0,
        speed: 0,
      });
      const { images, glows } = cragmuffPlacements(
        { ...rest, ...pose },
        facing,
        1,
        0,
        true,
      );
      return [...images, ...glows];
    },
    art: once(() => fromPages(cragmuffAtlas(1) as PagedAtlas)),
  },
  tidewyrm: {
    // On the sand, not in the water: no waterline cuts it.
    place: (pose, facing) =>
      tidelotlPlacements(
        { ...tidelotlIdle(0.3, true), ...pose },
        facing,
        1,
        false,
      ).placements.filter((p) => p.piece !== "shadow"),
    art: once(() => {
      const pieces = new Map(tidelotlPieces().map((p) => [p.name, p]));
      const painted = new Map<string, PieceArt | undefined>();
      return (name) => {
        if (!painted.has(name)) {
          const piece = pieces.get(name);
          const p = piece && paintPieceFull(piece, 1);
          painted.set(
            name,
            p
              ? { ...p, x: 0, y: 0, w: p.canvas.width, h: p.canvas.height }
              : undefined,
          );
        }
        return painted.get(name);
      };
    }),
  },
  gloomshade: {
    place(pose, facing) {
      const rest = inkPose({
        clock: 0,
        phase: 1,
        reduced: true,
        windup: 0,
        castAge: 99,
        stagger: false,
        exposed: false,
        hurt: 0,
        dead: false,
        deadAge: 0,
        roarAge: 99,
        flicker: false,
      });
      return [
        ...inkPlacements(
          { ...rest, ...pose },
          { facing, phase: 1, clock: 0, cheap: true },
        ).placements,
      ].sort((a, b) => a.z - b.z);
    },
    art: once(() => {
      const atlas = paintInkAtlas();
      return (piece) => {
        const f = atlas.frames[piece];
        return f
          ? { canvas: atlas.canvas, ...f, ox: f.ox * f.q, oy: f.oy * f.q }
          : undefined;
      };
    }),
  },
  somnara: {
    place(pose, facing) {
      const rest = snoozakuPose({
        time: 0,
        phase: 1,
        reduced: true,
        windup: 0,
        castAge: 99,
        roarAge: 99,
        nightmareAge: 99,
        exposed: false,
        stagger: false,
        hurt: 0,
        dead: false,
        deadAge: 0,
        stride: 0,
        speed: 0,
      });
      const { images, glows } = snoozakuPlacements(
        { ...rest, ...pose },
        facing,
        1,
        0,
        true,
      );
      return [...images, ...glows];
    },
    art: once(() => fromPages(snoozakuAtlas(1) as PagedAtlas)),
  },
};

/** Pieces the fight lays on its floor or in its air, not on the Keeper. */
const NOT_THE_KEEPER = /shadow|puddle|melt|ripple|wake|foam|wisp|caustic/i;

/**
 * Draw a Keeper on `ctx` with its floor point at (x, y), `scale` canvas
 * pixels a rig unit. `facing`: 0 towards us, then eighths of a turn.
 */
export function drawKeeper<K extends KeeperWithFigure>(
  ctx: CanvasRenderingContext2D,
  keeper: K,
  pose: Partial<KeeperPoses[K]>,
  facing: number,
  x: number,
  y: number,
  scale: number,
  /** The whole figure's strength: a copy, a ghost. */
  alpha = 1,
) {
  const rig = KEEPERS[keeper] as KeeperRig<KeeperPoses[K]>;
  const art = rig.art();
  let drawn = 0;
  for (const p of rig.place(pose, facing)) {
    if (NOT_THE_KEEPER.test(p.piece)) continue;
    const a = art(p.piece);
    if (!a) continue;
    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1, p.alpha * alpha));
    if (p.glow) ctx.globalCompositeOperation = "lighter";
    ctx.translate(x + p.x * scale, y + p.y * scale);
    ctx.rotate(p.rot);
    ctx.scale((p.sx * scale) / a.q, (p.sy * scale) / a.q);
    ctx.drawImage(a.canvas, a.x, a.y, a.w, a.h, -a.ox, -a.oy, a.w, a.h);
    ctx.restore();
    drawn++;
  }
  if (!drawn)
    throw new Error(`keeper-figure: ${keeper} drew no piece (facing ${facing})`);
}
