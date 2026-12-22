// Amber crystals growing out through the wool, and the seams of light where
// two locks part over the heat inside. Both come with the later chapters.
import { tone, type Ramp } from "../kit/color";
import { blob, line, linear, wash, type Ctx } from "../kit/brush";
import { paintCrystal } from "../kit/crystal";
import { paintLock } from "../kit/lock";
import { unit, vec, type Vec, type View } from "../kit/view";
import { lightOf, paintCoat, type Coat } from "./coat";
import type { Materials } from "./palette";

/** A crystal: its root, which way it leans, its size. */
export interface Shard {
  root: Vec;
  grows: Vec;
  length: number;
  width: number;
}
/** What breaks out of the fleece as it powers up, from a chapter on. */
export interface Burst {
  from: 2 | 3;
  /** Where on the coat: a direction from its middle. */
  toward: Vec;
  /** A crystal this long and wide there, or else a seam of light this big. */
  crystal?: [length: number, width: number];
  seam?: number;
}

/** Crystals from the farthest to the nearest, wool closing over their roots. */
export function paintShards(
  ctx: Ctx,
  view: View,
  shards: Shard[],
  m: Materials,
  collar?: (s: Shard) => { wool: Ramp; light: number },
) {
  shards
    .map((s) => ({ s, at: view.at(s.root), way: view.turn(s.grows) }))
    .sort((a, b) => a.at.z - b.at.z)
    .forEach(({ s, at, way }) => {
      paintCrystal(
        ctx,
        {
          root: at,
          angle: Math.atan2(-way.y, way.x),
          length: s.length,
          width: s.width,
        },
        m.amber,
        m.line,
      );
      if (!collar) return;
      const { wool, light } = collar(s);
      for (const side of [-1, 1])
        paintLock(
          ctx,
          {
            at: { x: at.x + side * s.width * 0.1, y: at.y - 9 },
            angle: Math.PI / 2 + side * -0.75,
            length: s.width * 1.25,
            width: s.width * 0.95,
            curl: side * -0.6,
            light: light - side * 0.06,
          },
          wool,
          m.shade,
        );
    });
}

/** A crescent of light where two locks part. (`narrow`: turned from us.) */
export function paintSeam(
  ctx: Ctx,
  x: number,
  y: number,
  narrow: number,
  m: Materials,
  size = 1,
  onWool = false,
) {
  ctx.save();
  // Its light falls on the wool, never on the air past it.
  if (onWool) ctx.globalCompositeOperation = "source-atop";
  ctx.translate(x, y);
  ctx.scale(size, size);
  wash(
    ctx,
    0,
    0,
    24 * narrow,
    27,
    tone(m.amber, 0.72, 0.55),
    tone(m.amber, 0.72, 0),
  );
  const cut = blob([
    { x: -2 * narrow, y: -19 },
    { x: 8 * narrow, y: -7 },
    { x: 6 * narrow, y: 8 },
    { x: -8 * narrow, y: 18 },
    { x: 0.5 * narrow, y: 7 },
    { x: 2 * narrow, y: -6 },
  ]);
  ctx.fillStyle = linear(ctx, { x: 0, y: -17 }, { x: 0, y: 17 }, [
    [0, tone(m.amber, 0.72)],
    [0.5, tone(m.amber, 1)],
    [1, tone(m.amber, 0.62)],
  ]);
  ctx.fill(cut);
  line(ctx, cut, tone(m.amber, 0.14, 0.9), 1.6);
  ctx.restore();
}

/** Everything that has broken out of the coat by a chapter. */
export function paintBursts(
  ctx: Ctx,
  view: View,
  coat: Coat,
  bursts: Burst[],
  chapter: number,
  m: Materials,
) {
  const out = bursts
    .filter((b) => b.from <= chapter)
    .map((b) => {
      const n = unit(b.toward),
        { center, size } = coat;
      return {
        ...b,
        n,
        facing: view.turn(n).z,
        at: vec(
          center.x + n.x * size.x,
          center.y + n.y * size.y,
          center.z + n.z * size.z,
        ),
      };
    });
  const shards = (far: boolean) =>
    out.flatMap(({ crystal, facing, n, at }): Shard[] =>
      crystal && facing < 0 === far
        ? [
            {
              root: at,
              // Out of the coat, and up.
              grows: vec(n.x, n.y + 0.45, n.z),
              length: crystal[0],
              width: crystal[1],
            },
          ]
        : [],
    );
  // Those on the far side show only above the back.
  paintShards(ctx, view, shards(true), m);
  coverWith(ctx, (c) => paintCoat(c, view, coat, m));
  for (const { seam, facing, at } of out) {
    if (!seam || facing < 0.3) continue;
    const p = view.at(at);
    paintSeam(ctx, p.x, p.y, 0.55 + 0.45 * facing, m, seam);
  }
  paintShards(ctx, view, shards(false), m, ({ root, grows }) => ({
    wool: coat.wool?.(root) ?? m.fleece,
    light: lightOf(view, unit(grows)),
  }));
}
/** Take away what a painting would hide, without painting it. */
function coverWith(ctx: Ctx, paint: (ctx: Ctx) => void) {
  const { width, height } = ctx.canvas,
    cover = document.createElement("canvas");
  cover.width = width;
  cover.height = height;
  const c = cover.getContext("2d");
  if (!c) throw Error("boss piece: no canvas for what hides the far crystals");
  c.setTransform(ctx.getTransform());
  paint(c);
  ctx.save();
  ctx.resetTransform();
  ctx.globalCompositeOperation = "destination-out";
  ctx.drawImage(cover, 0, 0);
  ctx.restore();
}
