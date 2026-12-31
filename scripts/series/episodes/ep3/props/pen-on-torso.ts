import { placeOf } from "../../../engine/arms";
import { onTorso } from "../../../engine/on-torso";
import type { Placed } from "../../../engine/stage";
import type { Studio } from "../../../engine/studio";

/** The pen in the body's own art units, as its torso is just now. */
export function penOnTorso(
  c: CanvasRenderingContext2D,
  studio: Studio,
  p: Placed,
): void {
  const at = (x: number, y: number) =>
      placeOf(studio, p, onTorso(studio.figures, p.id, { x, y })),
    LONG = 100,
    o = at(0, 0),
    x = at(LONG, 0),
    y = at(0, LONG);
  c.transform(
    ...([(x.x - o.x) / LONG, (x.y - o.y) / LONG] as const),
    ...([(y.x - o.x) / LONG, (y.y - o.y) / LONG] as const),
    ...([o.x, o.y] as const),
  );
}
