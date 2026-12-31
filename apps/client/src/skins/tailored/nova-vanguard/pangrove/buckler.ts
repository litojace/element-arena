import { dot, flat, group, line } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { slungProp } from "../../../modern-designs";
import { closedOn } from "../../closed-paw";
import type { Kit, TailoredLayers, TailorView } from "../../types";
import { corpsStar, lightSeam } from "../kit/light";
import { BARK, CHANNEL, INK, LEAF, PAW, SAP } from "./cloth";

const TURNS = [0, 60, 120, 180, 240, 300];
/** A round shield of one great leaf, bound in bark: its face, about (0, 0). */
const face = (k: Kit, r: number) =>
  dot(0, 0, r + 4.4, r + 4.4, INK) +
  dot(0, 0, r + 2.4, r + 2.4, BARK.base) +
  `<circle r="${r + 2.4}" fill="none" stroke="${BARK.light}" stroke-width="1.3" stroke-dasharray="3 4" opacity=".9"/>` +
  k.form(
    `M${-r} 0A${r} ${r} 0 1 1 ${r} 0A${r} ${r} 0 1 1 ${-r} 0Z`,
    k.radial(
      "leaf",
      [-r * 0.3, -r * 0.4, r * 1.5],
      [
        [0, LEAF.lit],
        [0.5, LEAF.mid],
        [1, LEAF.deep],
      ],
    ),
    TURNS.map((turn) =>
      group(
        line(
          `M0 0V${-r}M0 ${-r * 0.5}L${-r * 0.26} ${-r * 0.8}M0 ${-r * 0.5}L${r * 0.26} ${-r * 0.8}`,
          LEAF.deep,
          1.5,
          0.8,
        ),
        `rotate(${turn})`,
      ),
    ).join("") +
      flat(
        `M${-r * 0.8} ${-r * 0.2}Q${-r * 0.6} ${-r * 0.8} 0 ${-r * 0.84}Q${-r * 0.5} ${-r * 0.5} ${-r * 0.8} ${-r * 0.2}Z`,
        "#ffffff",
        0.6,
      ),
    { kind: "seam" },
  ) +
  lightSeam(
    `M${-r * 0.52} 0A${r * 0.52} ${r * 0.52} 0 1 1 ${r * 0.52} 0A${r * 0.52} ${r * 0.52} 0 1 1 ${-r * 0.52} 0`,
    SAP,
    CHANNEL,
    1.5,
  ) +
  dot(0, 0, 7, 7, INK) +
  dot(0, 0, 5.6, 5.6, BARK.light) +
  corpsStar(4.6, SAP, CHANNEL);
/** What its keeper sees: bark slats, and the bar the paw is closed on. */
const inside = (r: number) =>
  dot(0, 0, r + 4.4, r + 4.4, INK) +
  dot(0, 0, r + 2.4, r + 2.4, BARK.base) +
  dot(0, 0, r, r, BARK.deep) +
  line(
    `M${-r * 0.5} ${-r * 0.8}V${r * 0.8}M${r * 0.5} ${-r * 0.8}V${r * 0.8}`,
    BARK.base,
    2,
    0.8,
  );
const bar = (r: number) =>
  line(`M0 ${-r * 0.8}V${r * 0.8}`, INK, 7) +
  line(`M0 ${-r * 0.8}V${r * 0.8}`, BARK.light, 4.4);
const PLACE: Record<
  RedesignView,
  { at: [number, number]; wrist: [number, number]; wide: number }
> = {
  down: { at: [55.5, 143.4], wrist: [68, 134.4], wide: 0.94 },
  left: { at: [60, 144.4], wrist: [70.8, 134.6], wide: 0.72 },
  up: { at: [144.5, 143.4], wrist: [132, 134.4], wide: 0.94 },
};
/** On a paw that hangs before the rig lifts it. */
const RAISED: typeof PLACE = {
  down: { at: [64, 152], wrist: [68, 138], wide: 0.94 },
  left: PLACE.left,
  up: { at: [136, 152], wrist: [132, 138], wide: 0.94 },
};
const R = 14.4;
/**
 * Its paw is closed on the bar inside, so from the front and in profile the
 * shield covers it; from behind the paw lies over the bar.
 */
export const buckler = ({ dir, armsDir, arms }: TailorView): TailoredLayers => {
  const { at, wrist, wide } = (arms === "raised" ? RAISED : PLACE)[dir],
    place = `translate(${at.join(" ")}) scale(${wide} 1)`,
    shield = (art: string) => slungProp("buckler", group(art, place));
  if (armsDir !== "up")
    return { armL: { keep: "", over: (k) => shield(face(k, R)) } };
  // Its bar lies across a hanging paw, and stands up once the rig lifts it.
  const turned = arms === "raised" ? 90 : 0;
  return {
    armR: closedOn(
      { dir, arm: "armR" },
      { ...PAW, at, wrist, lean: turned },
      () => shield(group(inside(R) + bar(R), `rotate(${turned})`)),
    ),
  };
};
