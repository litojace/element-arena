import { group, type Pt } from "../../../../champion-redesign/kit";
import { slungProp } from "../../../modern-designs";
import { gripOf, type ClosedPaw } from "../../closed-paw";
import { inPawOut } from "../../paw-out";
import type { Kit, TailoredLayers, TailorView } from "../../types";

interface Grip {
  at: Pt;
  wrist: Pt;
}
const across = ([x, y]: Pt): Pt => [200 - x, y];

/**
 * Something that hangs by its handle from the paw held out (paw-out.ts): drawn
 * from (0, 0), where the fist closes across the handle, its knuckles on top.
 */
export const hungInPaw =
  (
    name: string,
    paw: Pick<ClosedPaw, "fur" | "claws" | "size">,
    grips: Record<"down" | "left", Grip>,
    drawn: (k: Kit, dir: TailorView["armsDir"]) => string,
  ) =>
  (view: TailorView): TailoredLayers => {
    const dir = view.armsDir,
      behind = dir === "up",
      side = behind ? across : (p: Pt) => p,
      grip = grips[dir === "left" ? "left" : "down"],
      at = side(grip.at);
    const whose = { dir: view.dir, arm: behind ? "armR" : "armL" } as const;
    return inPawOut(
      view,
      {
        ...paw,
        at,
        wrist: side(grip.wrist),
        lean: -90 * gripOf(whose).knuckles,
      },
      (k) =>
        slungProp(name, group(drawn(k, dir), `translate(${at.join(" ")})`)),
    );
  };
