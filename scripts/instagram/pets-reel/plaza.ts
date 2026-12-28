/**
 * The Plaza by day, painted large for this film by the game's own painters
 * (large.mjs, vite.config.ts): its ground round each gag, cut and scaled to
 * the film, and its sprites, on their own anchors (the fountain with its own
 * live water: plaza/plaza-fountain-water.ts).
 */
import manifest from "../../../apps/client/src/plaza/painted/manifest.json";
import { PLAZA_FOUNTAIN } from "../../../packages/shared/src/plaza";
import { drawFountainLive } from "../../../apps/client/src/plaza/plaza-fountain-water";
import { H, picture, W, type G } from "../christmas-reel/kit";
import { groundFile, grounds as views, spriteFile } from "./large-views";

type Sprite = { file: string; w: number; h: number; ax: number; ay: number };
const SPRITES = manifest.sprites as Record<string, Sprite>;

/** A view of the Plaza: world point (x, y) at the film's middle, `scale` film px a world unit. */
export type View = { x: number; y: number; scale: number };
export const toFilm = (v: View, wx: number, wy: number) => ({
  x: W / 2 + (wx - v.x) * v.scale,
  y: H / 2 + (wy - v.y) * v.scale,
});

export async function makePlaza() {
  const grounds = await Promise.all(
    views().map(async (v) => ({
      ...v,
      im: await picture(`/plaza-large/${groundFile(v)}`),
    })),
  );
  const sprite = async (key: string) => {
    const s = SPRITES[key];
    if (!s) throw new Error(`no painted Plaza sprite ${key}`);
    return { s, im: await picture(`/plaza-large/${spriteFile(key)}`) };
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
      const l = v.x - w / 2,
        t = v.y - h / 2,
        on = grounds.find(
          (q) =>
            q.x0 <= l + 0.01 &&
            q.y0 <= t + 0.01 &&
            q.x1 >= l + w - 0.01 &&
            q.y1 >= t + h - 0.01,
        );
      if (!on) throw new Error(`no ground painted for ${[l, t, l + w, t + h]}`);
      const k = on.scale;
      g.drawImage(
        on.im,
        (l - on.x0) * k,
        (t - on.y0) * k,
        w * k,
        h * k,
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
