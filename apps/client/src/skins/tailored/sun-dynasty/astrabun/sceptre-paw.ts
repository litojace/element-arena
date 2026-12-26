import type { Pt } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { slungProp } from "../../../modern-designs";
import { closedOn, gripOn } from "../../closed-paw";
import { holding } from "../../holding";
import type { Kit, TailoredLayers, TailorView } from "../../types";
import { lotusSceptre } from "../props/lotus-sceptre";
import { INK, LOTUS, MITT } from "./cloth";

interface Held {
  foot: Pt;
  head: Pt;
  /** How far up from the foot the paw is closed, 0 to 1; its wrist. */
  grip: number;
  wrist: Pt;
}
/** The sceptre stands where the champion's own mallet would. */
const FRONT: Held = {
  foot: [130, 169],
  head: [163, 105],
  grip: 0.28,
  wrist: [135.6, 141],
};
const HELD: Record<RedesignView, Held> = {
  down: FRONT,
  left: { foot: [111, 157.4], head: [38, 129], grip: 0.17, wrist: [105, 140] },
  // Its arm is mirrored from behind.
  up: FRONT,
};
/** At rest it is held a little higher from the front than the mallet hung. */
const LIFTED: Held = {
  foot: [129.4, 165.4],
  head: [162.4, 101.4],
  grip: 0.28,
  wrist: [135.1, 137.5],
};
const REST: typeof HELD = { ...HELD, down: LIFTED, up: LIFTED };
/** The paw closed on it at rest, under the cuff; a raised arm swings it. */
export const sceptreInPaw = (
  { dir, arms }: TailorView,
  sleeves: TailoredLayers,
): TailoredLayers => {
  const raised = arms === "raised",
    { foot, head, grip, wrist } = (raised ? HELD : REST)[dir],
    sceptre = (k: Kit) =>
      slungProp(
        "lotus-sceptre",
        lotusSceptre(k, { foot, head, size: 1.06 }, LOTUS, INK),
      );
  if (raised) return { ...sleeves, armR: { ...sleeves.armR, under: sceptre } };
  return holding(sleeves, {
    armR: closedOn(
      { dir, arm: "armR" },
      {
        fur: MITT,
        ...gripOn(foot, head, grip),
        wrist,
        behindCuff: true,
      },
      sceptre,
    ),
  });
};
