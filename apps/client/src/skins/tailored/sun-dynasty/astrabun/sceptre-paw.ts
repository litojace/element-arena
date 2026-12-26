import type { Pt } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { slungProp } from "../../../modern-designs";
import { closedOn } from "../../closed-paw";
import type { Kit, TailoredLayer, TailorView } from "../../types";
import { lotusSceptre } from "../props/lotus-sceptre";
import { INK, LOTUS, MITT } from "./cloth";

interface Held {
  foot: Pt;
  head: Pt;
  /** The middle of the grip, on the sceptre, and the wrist under the cuff. */
  grip: Pt;
  wrist: Pt;
}
/** The sceptre stands where the champion's own mallet would. */
const FRONT: Held = {
  foot: [130, 169],
  head: [163, 105],
  grip: [139.3, 151],
  wrist: [135.6, 141],
};
const HELD: Record<RedesignView, Held> = {
  down: FRONT,
  left: {
    foot: [111, 157.4],
    head: [38, 129],
    grip: [98.6, 152.6],
    wrist: [105, 140],
  },
  // Its arm is mirrored from behind.
  up: FRONT,
};
const leanOf = ({ foot, head }: Held) =>
  +((Math.atan2(head[0] - foot[0], foot[1] - head[1]) * 180) / Math.PI).toFixed(
    1,
  );
/** The paw closed on it at rest, under the cuff; a raised arm swings it. */
export const sceptreInPaw = (
  { dir, arms }: TailorView,
  sleeve: TailoredLayer | undefined,
): TailoredLayer => {
  const held = HELD[dir],
    sceptre = (k: Kit) =>
      slungProp(
        "lotus-sceptre",
        lotusSceptre(k, { ...held, size: 1.06 }, LOTUS, INK),
      );
  if (arms === "raised") return { ...sleeve, under: sceptre };
  const paw = closedOn(
    { dir, arm: "armR" },
    {
      fur: MITT,
      at: held.grip,
      lean: leanOf(held),
      wrist: held.wrist,
      size: 1.1,
    },
    sceptre,
  );
  return {
    ...paw,
    under: (k) => (paw.under?.(k) ?? "") + (paw.over?.(k) ?? ""),
    over: sleeve?.over,
  };
};
