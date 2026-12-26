import { group, type Pt } from "../../../../champion-redesign/kit";
import { slungProp } from "../../../modern-designs";
import type { ClosedPaw } from "../../closed-paw";
import { inPawOut } from "../../paw-out";
import type { Kit, TailoredLayers, TailorView } from "../../types";

/** Something long in the paw that does not strike: where it stands and is held. */
export interface HeldStick {
  /** Its lower end, and the end it points to. */
  foot: Pt;
  top: Pt;
  /** Where the fist closes on it, and the wrist under the cuff. */
  at: Pt;
  wrist: Pt;
}
export const leanOf = ({ foot, top }: Pick<HeldStick, "foot" | "top">) =>
  (Math.atan2(top[0] - foot[0], foot[1] - top[1]) * 180) / Math.PI;
const across = ([x, y]: Pt): Pt => [200 - x, y];

/**
 * `drawn` stands on (0, 0) and rises `long`. From behind it is seen from its
 * other side, so it is turned over.
 */
export const stickInPaw =
  (
    name: string,
    paw: Pick<ClosedPaw, "fur" | "claws" | "size">,
    sticks: Record<"down" | "left", HeldStick>,
    drawn: (k: Kit, long: number) => string,
  ) =>
  (view: TailorView): TailoredLayers => {
    const behind = view.armsDir === "up",
      { foot, top, at, wrist } =
        sticks[view.armsDir === "left" ? "left" : "down"],
      lean = leanOf({ foot, top }),
      long = Math.hypot(top[0] - foot[0], top[1] - foot[1]),
      side = behind ? across : (p: Pt) => p,
      way = behind ? -1 : 1;
    const [x, y] = side(foot);
    return inPawOut(
      view,
      { ...paw, at: side(at), wrist: side(wrist), lean: lean * way },
      (k) =>
        slungProp(
          name,
          group(
            drawn(k, long),
            `translate(${x} ${y}) rotate(${(lean * way).toFixed(1)}) scale(${way} 1)`,
          ),
        ),
    );
  };
