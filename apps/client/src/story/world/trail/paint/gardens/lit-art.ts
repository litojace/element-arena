/**
 * The Gardens' things that burn, on the trail: a comic house drawn down to
 * its place with its windows alight (comic-prop.ts paints it on a sheet of
 * its own, so its lamps are carried from there to the trail), and Inkpurr or
 * a copy of it, solid, whose eyes and grin show in any dark.
 */
import { css, hex, type Ctx } from "../../../../comic/scenery/paint/brush";
import { paintCopy } from "../../../../comic/scenery/paint/gardens-copies";
import type { Pt } from "../../../../comic/scenery/paint/gardens-build";
import { GARDEN } from "../../../../comic/scenery/paint/gardens-palette";
import type { Lamp } from "../../../../comic/scenery/paint/night";
import { copyBox } from "../../../../comic/scenery/gardens-copies";
import { drawComic, type ComicArt } from "../comic-prop";
import type { Stand } from "../stand";

/** Nothing left to draw: it already shone on its own sheet. */
const shone = () => {};

/** A lamp of a sheet, at the place and size its art is drawn down to. */
const carried = (
  l: Lamp,
  k: number,
  at: (x: number, y: number) => { x: number; y: number },
): Lamp => ({
  ...at(l.x, l.y),
  reach: l.reach * k,
  power: l.power,
  halo: l.halo * k,
  pool: l.pool && {
    ...at(l.pool.x, l.pool.y),
    rx: l.pool.rx * k,
    ry: l.pool.ry * k,
  },
  shine: shone,
});

/** A comic thing with lamps standing at `s`, its box `width` wide. */
export function drawLit(
  c: Ctx,
  s: Stand,
  box: ComicArt["box"],
  width: number,
  paint: (own: Ctx, burn: (...lamps: Lamp[]) => void) => void,
) {
  const lit: Lamp[] = [];
  drawComic(
    c,
    {
      box,
      paint: (own) =>
        paint(own, (...lamps) => {
          if (!s.burner?.on) return;
          for (const lamp of lamps) lamp.shine(own);
          lit.push(...lamps);
        }),
    },
    s,
    width,
    GARDEN.mist,
  );
  const k = width / box.w;
  const at = (x: number, y: number) => ({
    x: s.x + (x - box.x - box.w / 2) * k,
    y: s.y + (y - box.y - box.h) * k,
  });
  s.burner?.light(...lit.map((l) => carried(l, k, at)));
}

/** The dark of Inkpurr's ink by moonlight. */
const INK = hex("#1b1538");

/** How much finer than the trail a copy is painted, then drawn down. */
const FINE = 4;

/** A copy drawn on a sheet of its own, and its box about what it sits on. */
interface CopyArt {
  sheet: HTMLCanvasElement;
  box: ReturnType<typeof copyBox>;
}
/** The shape of what is drawn on `own`, solid ink inside its soft edge. */
function inkShape(own: HTMLCanvasElement) {
  const shape = own.ownerDocument.createElement("canvas");
  shape.width = own.width;
  shape.height = own.height;
  const s = shape.getContext("2d");
  if (!s) throw new Error("trail: no 2D context for a copy's shape");
  // Laid over itself its thin parts fill up; its edge stays soft.
  for (let i = 0; i < 8; i++) s.drawImage(own, 0, 0);
  s.globalCompositeOperation = "source-in";
  s.fillStyle = css(INK);
  s.fillRect(0, 0, shape.width, shape.height);
  return shape;
}

/**
 * Paint him on a sheet, `FINE` times the trail's size, on dark ink. The raid's
 * ink is thin toward the ears and the tail's tip, and up on the gate the sky
 * showed through it: only an Echo is see-through.
 */
function copyArt(
  c: Ctx,
  size: number,
  facing: 0 | 1 | 7,
  paws: "up" | "rest",
): CopyArt {
  const place = { x: 0, y: 0, size: size * FINE, facing, paws, at: 0 };
  const box = copyBox(place);
  const sheet = c.canvas.ownerDocument.createElement("canvas");
  sheet.width = box.w;
  sheet.height = box.h;
  const g = sheet.getContext("2d");
  if (!g) throw new Error(`trail: no 2D context for a copy of size ${size}`);
  paintCopy(place)(g);
  const shape = inkShape(sheet);
  g.save();
  g.globalCompositeOperation = "destination-over";
  g.drawImage(shape, 0, 0);
  g.restore();
  return { sheet, box };
}

/** Put him on what is at (x, y), as bright by night as by day. */
function placeCopy(s: Stand, x: number, y: number, { sheet, box }: CopyArt) {
  s.burner?.glow({
    x,
    y,
    reach: 0,
    power: 0,
    halo: 0,
    shine: (to) => {
      to.imageSmoothingQuality = "high";
      to.drawImage(
        sheet,
        x + box.x / FINE,
        y + box.y / FINE,
        box.w / FINE,
        box.h / FINE,
      );
    },
  });
}

/**
 * A copy of Inkpurr sitting on what is at (x, y), `size` of the raid's,
 * facing us (0), a little right (1) or left (7). It casts no shadow: that is
 * how the real one is told (`inkpurrHimself`).
 */
export function inkCopy(
  c: Ctx,
  s: Stand,
  [x, y]: readonly [number, number],
  size: number,
  facing: 0 | 1 | 7,
  paws: "up" | "rest",
) {
  if (s.burner) placeCopy(s, x, y, copyArt(c, size, facing, paws));
}

/** How dark his shadow is, how flat it lies on the slope, how far it leans. */
const SHADOW = { dark: 0.62, flat: 0.42, lean: -0.16 };

/**
 * Inkpurr himself, facing us from the ridge at (x, y): the only one here with
 * a shadow, which falls toward us down the `roof` (its outline), ears and all.
 */
export function inkpurrHimself(
  c: Ctx,
  s: Stand,
  [x, y]: readonly [number, number],
  size: number,
  roof: readonly Pt[],
) {
  if (!s.burner) return;
  const art = copyArt(c, size, 0, "up"),
    { box } = art;
  c.save();
  c.beginPath();
  for (const [px, py] of roof) c.lineTo(px, py);
  c.closePath();
  c.clip();
  c.globalAlpha = SHADOW.dark;
  c.imageSmoothingQuality = "high";
  // Turned over about his foot, flat on the slope.
  c.transform(1, 0, SHADOW.lean, -SHADOW.flat, x, y);
  c.drawImage(
    inkShape(art.sheet),
    box.x / FINE,
    box.y / FINE,
    box.w / FINE,
    box.h / FINE,
  );
  c.restore();
  placeCopy(s, x, y, art);
}
