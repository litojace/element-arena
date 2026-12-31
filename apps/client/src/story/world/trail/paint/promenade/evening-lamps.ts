/**
 * What burns on the Promenade of an evening (night.ts lights by it): the
 * gilt lamps, the glasshouses with their curtains open, the Atrium's doors.
 * Each is drawn shining where it stands (draw.ts, hall.ts); here is only the
 * light it throws.
 */
import {
  blob,
  type Ctx,
  type RGB,
} from "../../../../comic/scenery/paint/brush";
import type { Lamp } from "../../../../comic/scenery/paint/night";
import { ATRIUM } from "../../../../comic/scenery/paint/promenade-ends";
import { LAMP_GLOBE } from "../../../../comic/scenery/paint/promenade-props";
import type { Placement } from "../trail-placement";
import type { Setting } from "./boulevard";
import { HALL_BOX } from "./hall";
import { ART_BOXES, PROMENADE_SHAPES } from "./shapes";

/** Drawn alight already. */
const shone = () => {};

const globeY = (p: Placement) =>
  p.y - (LAMP_GLOBE / ART_BOXES.giltLamp.h) * PROMENADE_SHAPES.giltLamp.h * p.k;

/** Each gilt lamp: a halo round its globe, a wide pool at its foot. */
export const streetLamps = ({ placements }: Setting): Lamp[] =>
  placements
    .filter((p) => p.kind === "giltLamp")
    .map((p) => ({
      x: p.x,
      y: globeY(p),
      reach: 210 * p.k,
      pool: { x: p.x, y: p.y + 6, rx: 230 * p.k, ry: 54 * p.k },
      power: 0.74,
      halo: 92 * p.k,
      shine: shone,
    }));

/** Light from a glasshouse's open curtains, on the paving before it; and
 *  from between the Atrium's doors, down its steps. */
export function windowLamps({ placements, hall, last }: Setting): Lamp[] {
  const houses = placements
    .filter((p) => p.kind.endsWith("Glasshouse"))
    .map((p): Lamp => ({
      x: p.x,
      y: p.y - 40 * p.k,
      reach: 130 * p.k,
      pool: { x: p.x, y: p.y + 10, rx: 170 * p.k, ry: 36 * p.k },
      power: 0.6,
      halo: 120 * p.k,
      shine: shone,
    }));
  if (!hall) return houses;
  const k = (PROMENADE_SHAPES.sunAtrium.w * hall.k) / HALL_BOX.w;
  const sill = hall.y - 66 * k;
  return [
    ...houses,
    {
      x: hall.x,
      y: sill - ATRIUM.door.h * 0.5 * k,
      reach: 150,
      // Brightest on the steps under it, where it leaves the door.
      pool: { x: hall.x, y: sill + 14, rx: 130, ry: 60 },
      power: 0.66,
      halo: 96,
      shine: shone,
    },
    {
      x: hall.x,
      y: sill,
      reach: 0,
      pool: { x: hall.x, y: (sill + last[1]) / 2 + 20, rx: 230, ry: 120 },
      power: 0.4,
      halo: 0,
      shine: shone,
    },
  ];
}

/** The last rose of the sky in each lamp's pool: its amber (night.ts) alone
 *  leaves the marble orange. */
const ROSE: RGB = [255, 132, 176];
const ROSY = { reach: 0.72, much: 0.5 } as const;

export function rosyPools(c: Ctx, lamps: readonly Lamp[]) {
  c.save();
  c.globalCompositeOperation = "screen";
  for (const { pool, power } of lamps)
    if (pool)
      blob(
        c,
        pool.x,
        pool.y,
        pool.rx * ROSY.reach,
        pool.ry * ROSY.reach,
        ROSE,
        ROSY.much * power,
      );
  c.restore();
}
