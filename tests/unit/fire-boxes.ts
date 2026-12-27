import type { PicturePlace } from "../../apps/client/src/battle/fx-pictures";
import candle from "../../apps/client/src/fire/sheet/candle.json";
import coals from "../../apps/client/src/fire/sheet/coals.json";
import ghost from "../../apps/client/src/fire/sheet/ghost.json";
import molten from "../../apps/client/src/fire/sheet/molten.json";

/** Every painted fire's pictures: `[x, y, w, h, foot x, foot y, density]`. */
export const FIRE_SHEETS = { candle, coals, ghost, molten } as Record<
  string,
  Record<string, number[]>
>;
type Place = Pick<
  PicturePlace,
  | "texture"
  | "frame"
  | "x"
  | "y"
  | "originX"
  | "originY"
  | "scaleX"
  | "scaleY"
  | "rotation"
>;
/**
 * A picture of painted fire (fire/fire-sheet.ts): its box on the court, and
 * the colours its fire was given, from its line to its heart. Nothing for any
 * other picture.
 */
export function fireBox(p: Place) {
  const [made, burns, ...colors] = p.texture.split("-"),
    cell = made === "fire" ? FIRE_SHEETS[burns]?.[p.frame] : undefined;
  if (!cell) return;
  const [, , w, h] = cell,
    left = -p.originX * w * p.scaleX,
    top = -p.originY * h * p.scaleY,
    right = left + w * p.scaleX,
    bottom = top + h * p.scaleY,
    cos = Math.cos(p.rotation ?? 0),
    sin = Math.sin(p.rotation ?? 0);
  return {
    corners: [
      [left, top],
      [right, top],
      [right, bottom],
      [left, bottom],
    ].map(([x, y]) => ({
      x: p.x + x * cos - y * sin,
      y: p.y + x * sin + y * cos,
    })),
    /** What it covers (px²). */
    area: Math.abs(w * p.scaleX * h * p.scaleY),
    colors: colors.map((c) => parseInt(c, 16)),
  };
}
