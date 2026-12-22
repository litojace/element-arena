/**
 * The Gardens' things that burn, on the trail: a comic house drawn down to
 * its place with its windows alight (comic-prop.ts paints it on a sheet of
 * its own, so its lamps are carried from there to the trail), and a copy of
 * Inkpurr, whose eyes and grin show in any dark.
 */
import type { Ctx } from "../../../../comic/scenery/paint/brush";
import { paintCopy } from "../../../../comic/scenery/paint/gardens-copies";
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

/** How much finer than the trail a copy is painted, then drawn down. */
const FINE = 4;

/**
 * A copy of Inkpurr sitting on what is at (x, y), `size` of the raid's,
 * facing us (0), a little right (1) or left (7).
 */
export function inkCopy(
  c: Ctx,
  s: Stand,
  [x, y]: readonly [number, number],
  size: number,
  facing: 0 | 1 | 7,
  paws: "up" | "rest",
) {
  if (!s.burner?.on) return;
  const place = { x: 0, y: 0, size: size * FINE, facing, paws, at: 0 };
  const box = copyBox(place);
  const own = c.canvas.ownerDocument.createElement("canvas");
  own.width = box.w;
  own.height = box.h;
  const g = own.getContext("2d");
  if (!g) throw new Error(`trail: no 2D context for a copy of size ${size}`);
  paintCopy(place)(g);
  s.burner.light({
    x,
    y,
    reach: 0,
    power: 0,
    halo: 0,
    shine: (to) => {
      to.imageSmoothingQuality = "high";
      to.drawImage(
        own,
        x + box.x / FINE,
        y + box.y / FINE,
        box.w / FINE,
        box.h / FINE,
      );
    },
  });
}
