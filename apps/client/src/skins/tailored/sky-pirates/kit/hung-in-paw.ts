import { group, path, type Pt } from "../../../../champion-redesign/kit";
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
 * The back of the fist, which a paw over a handle has on top: outlined here,
 * since the toes and knuckles laid over it have no line of their own there.
 */
const fistTop = (
  { fur, size = 1 }: Pick<ClosedPaw, "fur" | "size">,
  [x, y]: Pt,
) =>
  group(
    path(
      "M-7.4 1V-4.4Q-6.6 -9 0 -9Q6.6 -9 7.4 -4.4V1Z",
      fur.mid,
      ` stroke="${fur.ink}" stroke-width="2.1"`,
    ),
    `translate(${x} ${y}) scale(${size})`,
  );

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
        slungProp(name, group(drawn(k, dir), `translate(${at.join(" ")})`)) +
        fistTop(paw, at),
    );
  };
