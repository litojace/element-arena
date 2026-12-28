// Its lamp, a gold star on a cord: the light it was meant to keep, and where it
// can be hurt. Modeled from the hook it hangs from.
import { vec, type View } from "../kit/view";
import { limb } from "../sculpt/field";
import type { Part } from "../sculpt/scene";
import { hoop, posed, star } from "../sculpt/shapes";
import { CORD } from "./measures";
import { finishes, type Stuff } from "./palette";

export const STAR = 21;
/** Free on its cord, the star turns half the way back to us as the moon turns. */
const BACK = 0.5;
export function lamp(view: View, m: Stuff): Part[] {
  const { gold } = finishes(m),
    /** Its front and its back are the same. */
    from = Math.atan(Math.tan(view.yaw)),
    middle = vec(0, -CORD, 0),
    hung = posed(middle, { yaw: from * BACK, roll: 0.1 });
  return [
    {
      name: "cord",
      field: limb(vec(0, 0, 0), vec(0, -CORD + STAR * 0.8, 0), 1.7, 1.7),
      paint: (h) => gold(h, -0.04),
      ink: m.goldPen,
      shadeless: true,
    },
    {
      name: "eyelet",
      field: posed(vec(0, -CORD + STAR + 3, 0), {}).field(
        hoop({ x: 4, y: 4 }, 1.7),
      ),
      paint: (h) => gold(h),
      ink: m.goldPen,
    },
    {
      name: "star",
      field: hung.field(star(STAR, 8.5)),
      paint: (h) => gold(h, 0.1),
      ink: m.goldPen,
      feel: 0.9,
    },
  ];
}
