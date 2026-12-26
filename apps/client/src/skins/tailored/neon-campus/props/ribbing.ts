import { line } from "../../../../champion-redesign/kit";
import type { Drape } from "../../drape";
import type { Fabric } from "../../fabric";

/** The knitted band round a jacket's or a sweater's hem, its ribs upright. */
export const ribbing = (on: Drape, cloth: Fabric, v = 157, wide = 7) => {
  const d = on.level(v);
  return (
    line(on.level(v - 0.8), cloth.deep, wide + 2.4) +
    line(d, cloth.base, wide) +
    `<path d="${d}" fill="none" stroke="${cloth.deep}" stroke-width="${wide}" stroke-dasharray=".9 2.6" opacity=".6"/>`
  );
};
