/**
 * The Plaza by day, as the game paints it: its painted ground (one picture,
 * 1 px a world unit, world (0, 0) at (300, 300): plaza-scene-layout.ts) cut
 * round a spot and scaled to the film, and its painted sprites (the
 * fountain's basin and tiers, with the fountain's own live water:
 * plaza/plaza-fountain-water.ts).
 */
import manifest from "../../../apps/client/src/plaza/painted/manifest.json";
import { PLAZA_FOUNTAIN } from "../../../packages/shared/src/plaza";
import { drawFountainLive } from "../../../apps/client/src/plaza/plaza-fountain-water";
import { canvas, H, picture, W, type G } from "../christmas-reel/kit";

const FILES = import.meta.glob(
  "../../../apps/client/src/plaza/painted/*.webp",
  {
    eager: true,
    query: "?url",
    import: "default",
  },
) as Record<string, string>;
const url = (file: string) => {
  const hit = Object.entries(FILES).find(([k]) => k.endsWith(`/${file}`));
  if (!hit) throw new Error(`no painted Plaza picture ${file}`);
  return hit[1];
};
const MARGIN = 300;
type Sprite = { file: string; w: number; h: number; ax: number; ay: number };
const SPRITES = manifest.sprites as Record<string, Sprite>;

/** A view of the Plaza: world point (x, y) at the film's middle, `scale` film px a world unit. */
export type View = { x: number; y: number; scale: number };
export const toFilm = (v: View, wx: number, wy: number) => ({
  x: W / 2 + (wx - v.x) * v.scale,
  y: H / 2 + (wy - v.y) * v.scale,
});

export async function makePlaza() {
  const ground = await picture(url(manifest.ground.file));
  const sprite = async (key: string) => {
    const s = SPRITES[key];
    if (!s) throw new Error(`no painted Plaza sprite ${key}`);
    return { s, im: await picture(url(s.file)) };
  };
  const basinKey = Object.keys(SPRITES).find((k) =>
    k.startsWith("fountain-basin"),
  )!;
  const basin = await sprite(basinKey);
  const tiers = await sprite("fountain-tiers");
  /** A sprite at world (x, y), on its anchor. */
  const put = (
    g: G,
    v: View,
    sp: { s: Sprite; im: HTMLImageElement },
    wx: number,
    wy: number,
  ) => {
    const p = toFilm(v, wx, wy);
    g.drawImage(
      sp.im,
      p.x - sp.s.ax * v.scale,
      p.y - sp.s.ay * v.scale,
      sp.s.w * v.scale,
      sp.s.h * v.scale,
    );
  };
  const sprites = new Map<
    string,
    Promise<{ s: Sprite; im: HTMLImageElement }>
  >();
  /** Any painted Plaza sprite by its key, at world (x, y) on its anchor. */
  const at = async (key: string) => {
    if (!sprites.has(key)) sprites.set(key, sprite(key));
    return sprites.get(key)!;
  };
  return {
    sprite: at,
    put,
    /** The ground under the view. */
    ground(g: G, v: View) {
      const w = W / v.scale,
        h = H / v.scale;
      g.imageSmoothingQuality = "high";
      g.drawImage(
        ground,
        v.x - w / 2 + MARGIN,
        v.y - h / 2 + MARGIN,
        w,
        h,
        0,
        0,
        W,
        H,
      );
    },
    /** The fountain, its stone painted, its water running (the game's own). */
    fountain(g: G, v: View, t: number) {
      const { x, y } = PLAZA_FOUNTAIN;
      put(g, v, basin, x, y);
      const p = toFilm(v, x, y);
      g.save();
      g.translate(p.x, p.y);
      g.scale(v.scale, v.scale);
      drawFountainLive(
        g as CanvasRenderingContext2D,
        0,
        0,
        PLAZA_FOUNTAIN,
        t,
        { low: false, reduced: false, glints: true },
        () =>
          g.drawImage(tiers.im, -tiers.s.ax, -tiers.s.ay, tiers.s.w, tiers.s.h),
      );
      g.restore();
    },
  };
}
void canvas;
