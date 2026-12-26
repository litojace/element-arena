import { dot, group, line } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { slungProp } from "../../../modern-designs";
import { closedOn } from "../../closed-paw";
import { clothFill } from "../../fabric";
import { softLight } from "../../neon-campus/props/soft-light";
import type { Kit, TailoredLayers, TailorView } from "../../types";
import { BRONZE } from "../props/metal";
import { INK, PAW, WINDOW } from "./cloth";

const R = 18;
const around = (count: number, r: number, from = 0) =>
  Array.from({ length: count }, (_, i) => {
    const a = ((from + (360 * i) / count) * Math.PI) / 180;
    return [Math.cos(a) * r, Math.sin(a) * r] as const;
  });
const disc = (r: number, fill: string) => dot(0, 0, r, r, fill);
/** A submarine's hatch from outside: bolts round the rim, one lit window. */
const face = (k: Kit) =>
  disc(R + 1.8, INK) +
  disc(R, clothFill(k, "hatch", BRONZE, [-R, -R, R, R])) +
  `<circle r="${R - 5}" fill="none" stroke="${BRONZE.deep}" stroke-width="1.6"/>` +
  line(
    `M${-R + 3.4} -5Q${-R + 6} ${-R + 5} -4 ${-R + 2.4}`,
    "#ffffff",
    1.6,
    0.8,
  ) +
  around(8, R - 2.8, 22.5)
    .map(
      ([x, y]) => dot(x, y, 2.1, 2.1, INK) + dot(x, y, 1.2, 1.2, BRONZE.light),
    )
    .join("") +
  softLight(k, [0, 0, 14], WINDOW) +
  disc(8.4, INK) +
  disc(6.9, BRONZE.light) +
  disc(5.8, INK) +
  dot(
    0,
    0,
    4.8,
    4.8,
    k.radial(
      "window",
      [-1, -1, 5.4],
      [
        [0, "#fffbe0"],
        [1, WINDOW],
      ],
    ),
  );
/** What its keeper sees: the plate's back, and the bar the paw is closed on. */
const inside = (k: Kit) =>
  disc(R + 1.8, INK) +
  disc(R, clothFill(k, "back", BRONZE, [-R, -R, R, R])) +
  disc(R - 3.6, BRONZE.deep) +
  line(`M0 ${-R + 3}V${R - 3}`, INK, 8) +
  line(`M0 ${-R + 3}V${R - 3}`, BRONZE.light, 5);
interface Held {
  at: [number, number];
  wrist: [number, number];
  /** In profile it is seen turned away. */
  wide: number;
}
const PLACE: Record<RedesignView, Held> = {
  down: { at: [49, 144], wrist: [62, 135], wide: 0.96 },
  left: { at: [56, 145], wrist: [68, 136], wide: 0.76 },
  up: { at: [151, 144], wrist: [138, 135], wide: 0.96 },
};
/**
 * Its paw is closed on the bar inside, so from the front and in profile the
 * hatch covers it; from behind the paw lies over the bar. Gone while the arms
 * are up, as every held thing is.
 */
export const hatchShield = ({
  dir,
  armsDir,
  arms,
}: TailorView): TailoredLayers => {
  if (arms === "raised") return {};
  const { at, wrist, wide } = PLACE[armsDir];
  const shield = (art: string) =>
    slungProp(
      "hatch",
      group(art, `translate(${at.join(" ")}) scale(${wide} 1)`),
    );
  return armsDir === "up"
    ? {
        armR: closedOn(
          { dir, arm: "armR" },
          { ...PAW, at, wrist, lean: 0, size: 1.05 },
          (k) => shield(inside(k)),
        ),
      }
    : { armL: { keep: "", over: (k) => shield(face(k)) } };
};
