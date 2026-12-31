// The shade a boss that lies along the floor leaves on it: one oval, turned
// with its foot as it is seen from each side. (A boss on legs has one round
// shade for every side: shade.ts.)
import { radial, type Ctx } from "./brush";
import { falloff } from "./shade";
import { vec, type View } from "./view";

/** The oval on the floor, from above. */
export interface Footprint {
  /** Where along the boss its middle lies. */
  z: number;
  /** Half its width across the boss, and half its length along it, rim to rim. */
  across: number;
  along: number;
  /** How far it falls toward us, out from under the foot. */
  drop: number;
  /** How far to the light's far side. */
  aside: number;
  /** How dark it is, 0 to 1. */
  dark: number;
}
export function paintGround(
  ctx: Ctx,
  view: View,
  color: string,
  { z, across, along, drop, aside, dark }: Footprint,
) {
  const middle = view.at(vec(0, 0, z)),
    side = view.at(vec(across, 0, z)),
    end = view.at(vec(0, 0, z + along));
  ctx.save();
  // From here on the oval is a circle, one unit from its middle to its rim.
  ctx.transform(
    side.x - middle.x,
    side.y - middle.y,
    end.x - middle.x,
    end.y - middle.y,
    middle.x + aside,
    middle.y + drop,
  );
  ctx.fillStyle = radial(ctx, { x: 0, y: 0 }, 1, falloff(color, dark));
  ctx.beginPath();
  ctx.arc(0, 0, 1, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}
