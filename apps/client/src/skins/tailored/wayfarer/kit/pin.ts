import { dot, flat, group, type Pt } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { BRASS, ENAMEL, RUST } from "./cloth";

/**
 * The compass pin that closes every costume of the collection: a plain needle
 * on a plain enamel disc. No letters, no rays, nothing round it.
 */
const pin = (ink: string) =>
  dot(0, 0.7, 7.8, 7.6, ink) +
  dot(0, 0, 7, 7, BRASS.deep) +
  dot(-0.3, -0.4, 6.3, 6.3, BRASS.base) +
  dot(0, 0, 4.9, 4.9, ENAMEL) +
  group(
    flat("M0 -4.4L1.9 0H-1.9Z", RUST.base) + flat("M0 4.4L1.9 0H-1.9Z", ink),
    "rotate(32)",
  ) +
  dot(-3.9, -4, 1.2, 0.8, BRASS.lit);
/** It lies on the chest, which turns away in profile. */
export const compassPin = (dir: RedesignView, [x, y]: Pt, ink: string) =>
  dir === "up"
    ? ""
    : group(
        pin(ink),
        `translate(${x} ${y})${dir === "left" ? " scale(.8 1)" : ""}`,
      );
