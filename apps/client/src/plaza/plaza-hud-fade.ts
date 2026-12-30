/**
 * Words drawn on the Plaza's canvas that fade out under the HUD and back
 * in once clear, as the name tags do (plaza-hud-cover.ts). The Trailhead's
 * name over the south gate's arch is one: standing at the gate, the arch's
 * top reaches the top of a phone, under the Orb Shower line (the lead,
 * 21 Dec 2026). It fades the same way while somebody's head is under it:
 * no words on a face (`overHeads`). The scene only calls this; the fade
 * lives here.
 */
import { PLAZA_SPRITE_PX } from "./plaza-cosmetics";
import { stepTagAlpha, underCover, type CoverRect } from "./plaza-hud-cover";

/** The camera now (its centre in the world, its zoom, the canvas's CSS
 *  size) and the HUD's boxes over the canvas. */
export interface PlazaView {
  cam: { x: number; y: number };
  Z: number;
  NW: number;
  NH: number;
  covers: readonly CoverRect[];
}

/** A world box as the canvas shows it now (CSS px, the covers' space). */
export function screenBox(
  v: Omit<PlazaView, "covers">,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
): CoverRect {
  return {
    x0: (x0 - v.cam.x) * v.Z + v.NW / 2,
    x1: (x1 - v.cam.x) * v.Z + v.NW / 2,
    y0: (y0 - v.cam.y) * v.Z + v.NH / 2,
    y1: (y1 - v.cam.y) * v.Z + v.NH / 2,
  };
}

/** Somebody in the Plaza: where their feet are, and how high off the ground. */
export interface Standing {
  x: number;
  y: number;
  z?: number;
}
/** How much of a figure's height its head takes (ears to chin), and half
 *  the head's width in world px: the champions are mostly head. */
const HEAD = { tall: 0.6, half: 26 } as const;

/**
 * The view for words over a thing standing at `foot` (a world y): they are
 * covered by the HUD, and by the head of anyone behind that thing, whom
 * the words would be drawn over.
 */
export function overHeads(
  view: PlazaView,
  figures: readonly Standing[],
  foot: number,
): PlazaView {
  const heads = figures
    .filter((f) => f.y < foot)
    .map(({ x, y, z = 0 }) => {
      const top = y - z - PLAZA_SPRITE_PX;
      return screenBox(
        view,
        x - HEAD.half,
        top,
        x + HEAD.half,
        top + PLAZA_SPRITE_PX * HEAD.tall,
      );
    });
  return { ...view, covers: [...view.covers, ...heads] };
}

/** A baked picture with its anchor (hub-art/gfx.ts's sprites). */
export interface Anchored {
  c: CanvasImageSource;
  w: number;
  h: number;
  ax: number;
  ay: number;
}

/**
 * A picture standing at world (x, y) that fades out while the HUD covers
 * it. `draw` puts it on the world-space canvas at the alpha this frame;
 * `state` is for tests (its box on the screen, covered, alpha).
 */
export function createHudFade(
  x: number,
  y: number,
  view: () => PlazaView,
  now: () => number = () => performance.now() / 1000,
) {
  const s = {
    alpha: 1,
    covered: false,
    at: undefined as number | undefined,
    box: null as CoverRect | null,
  };
  return {
    draw(g: CanvasRenderingContext2D, sprite: Anchored) {
      const v = view(),
        x0 = x - sprite.ax,
        y0 = y - sprite.ay,
        box = screenBox(v, x0, y0, x0 + sprite.w, y0 + sprite.h),
        covered = underCover(box, v.covers),
        time = now(),
        dt = s.at === undefined ? 1 : time - s.at;
      s.at = time;
      s.box = box;
      s.covered = covered;
      s.alpha = stepTagAlpha(s.alpha, covered, dt);
      if (s.alpha <= 0) return;
      g.save();
      g.globalAlpha *= s.alpha;
      g.drawImage(sprite.c, x0, y0, sprite.w, sprite.h);
      g.restore();
    },
    state: () => ({ ...s }),
  };
}
