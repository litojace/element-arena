/**
 * Where a figure goes in a sticker (sticker-art.ts): a champion by its middle,
 * top and width, a Keeper or Fawnfare by the point it stands on, each with
 * the cuts a sticker may make.
 */
import type { Figure } from "./champion-figure";
import { STICKER_MARGIN, STICKER_SIZE } from "./die-cut";
import {
  drawKeeper,
  type KeeperPoses,
  type KeeperWithFigure,
} from "./keeper-figure";

type Ctx = CanvasRenderingContext2D;

interface Cut {
  /** Turned about its middle. */
  rot?: number;
  alpha?: number;
  /** Head and shoulders: cut to a round foot that ends at this height. */
  bust?: number;
  /** A round portrait: what is wider than the sticker is cut to a circle. */
  round?: boolean;
}
/** A champion's picture: its middle, its top and how wide it is. */
interface ChampionPlace extends Cut {
  x: number;
  top: number;
  w: number;
}
/** A Keeper or Fawnfare: where its floor point stands, and sticker units a rig unit. */
interface KeeperPlace extends Cut {
  x: number;
  y: number;
  scale: number;
}

/** Draw with `cut`, turning about (x, y). */
export function withCut(
  c: Ctx,
  cut: Cut,
  x: number,
  y: number,
  draw: () => void,
) {
  c.save();
  const room = STICKER_MARGIN + 1,
    middle = STICKER_SIZE / 2,
    r = middle - room;
  if (cut.round) {
    c.beginPath();
    c.arc(middle, middle, r, 0, Math.PI * 2);
    c.clip();
  }
  if (cut.bust !== undefined) {
    c.beginPath();
    c.rect(room, 0, STICKER_SIZE - room * 2, cut.bust - r * 0.8);
    c.ellipse(middle, cut.bust - r * 0.8, r, r * 0.8, 0, 0, Math.PI);
    c.clip();
  }
  c.globalAlpha = cut.alpha ?? 1;
  c.translate(x, y);
  c.rotate(cut.rot ?? 0);
  c.translate(-x, -y);
  draw();
  c.restore();
}

/** `face` draws over the figure, in the figure's own units. */
export function champion(
  c: Ctx,
  f: Figure,
  p: ChampionPlace,
  face?: (c: Ctx) => void,
) {
  const k = p.w / f.width;
  withCut(c, p, p.x, p.top + (f.height * k) / 2, () => {
    c.translate(p.x - p.w / 2, p.top);
    c.scale(k, k);
    c.translate(-f.left, -f.top);
    c.drawImage(f.picture, f.left, f.top, f.width, f.height);
    face?.(c);
  });
}

export function keeper<K extends KeeperWithFigure>(
  c: Ctx,
  id: K,
  pose: Partial<KeeperPoses[K]>,
  facing: number,
  p: KeeperPlace,
) {
  withCut(c, p, p.x, p.y, () =>
    drawKeeper(c, id, pose, facing, p.x, p.y, p.scale, p.alpha),
  );
}

export function fawn(c: Ctx, f: Figure, p: KeeperPlace) {
  withCut(c, p, p.x, p.y, () => {
    c.translate(p.x, p.y);
    c.scale(p.scale, p.scale);
    c.imageSmoothingQuality = "high";
    c.drawImage(f.picture, f.left, f.top, f.width, f.height);
  });
}
