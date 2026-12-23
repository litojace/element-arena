/**
 * A Keeper's shape, for the card that says what comes next: the boss as the
 * game draws it anew (boss-redesign/), under a colour that leaves its face
 * only just there, so it is a promise and not a picture.
 */
import type { PieceSpec } from "../../../../boss-redesign/kit/atlas";
import {
  drawStill,
  type StillPlace,
  type StillPlacement,
} from "../../../../boss-redesign/kit/still";
import {
  bossRedesignOf,
  type BossDesigns,
} from "../../../../boss-redesign/registry";
import { css, type Ctx, type RGB } from "./brush";
import type { ScenerySet } from "./scene-picture";

interface KeeperShape<Id extends keyof BossDesigns> {
  /** Its picture's name. */
  id: string;
  boss: Id;
  size: { w: number; h: number };
  stands: StillPlace;
  /** The colour over it, from top to foot, and how much of it that hides. */
  tint: { top: RGB; foot: RGB; hides: number };
  /** What it holds or is tied by, drawn behind it, under the same colour. */
  behind?(c: Ctx): void;
  /** Its design's pieces, and its images at rest, shade and glows among them. */
  atRest(design: BossDesigns[Id]): {
    pieces: PieceSpec[];
    images: readonly (StillPlacement & { glow?: boolean })[];
  };
}

/** Its shade on the floor, by each rig's name for it: no part of its shape. */
const SHADES = new Set(["shadow", "shade", "deep", "ground"]);

export function keeperShapeSet<Id extends keyof BossDesigns>({
  id,
  boss,
  size,
  stands,
  tint,
  behind,
  atRest,
}: KeeperShape<Id>): ScenerySet {
  return {
    id,
    pictures: {
      [id]: {
        ...size,
        paint(c) {
          const design = bossRedesignOf(boss);
          if (!design)
            throw Error(
              `${id}: ${boss} has no new design here; paint with VISUAL_CAST=polished`,
            );
          const { pieces, images } = atRest(design);
          const shape = images.filter((p) => !p.glow && !SHADES.has(p.piece));
          behind?.(c);
          drawStill(c, pieces, shape, stands);
          // Its big pieces are cut in cells that meet edge to edge: once more
          // underneath, or a hairline of the card shows where they do.
          c.globalCompositeOperation = "destination-over";
          drawStill(c, pieces, shape, stands);
          c.globalCompositeOperation = "source-atop";
          c.globalAlpha = tint.hides;
          const over = c.createLinearGradient(0, 0, 0, size.h);
          over.addColorStop(0, css(tint.top));
          over.addColorStop(1, css(tint.foot));
          c.fillStyle = over;
          c.fillRect(0, 0, size.w, size.h);
        },
      },
    },
  };
}
