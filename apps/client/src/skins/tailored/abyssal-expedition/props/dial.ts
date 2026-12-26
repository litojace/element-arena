import { dot, line } from "../../../../champion-redesign/kit";
import { clothFill, type Fabric } from "../../fabric";
import { softLight } from "../../neon-campus/props/soft-light";
import type { Kit } from "../../types";

/** A round pressure dial at (0, 0), its lit glass the costume's one light. */
export const dial = (
  k: Kit,
  {
    r,
    metal,
    glass,
    lit,
    ink,
    face,
  }: {
    r: number;
    metal: Fabric;
    glass: string;
    lit: string;
    ink: string;
    /** Drawn on the glass; a plain needle and ticks without. */
    face?: string;
  },
) => {
  const in_ = r * 0.68;
  const ticks = [-120, -60, 0, 60, 120]
    .map((turn) => {
      const a = (turn * Math.PI) / 180,
        at = (far: number) =>
          `${(Math.sin(a) * far).toFixed(1)} ${(-Math.cos(a) * far).toFixed(1)}`;
      return `M${at(in_ * 0.62)}L${at(in_ * 0.86)}`;
    })
    .join("");
  return (
    softLight(k, [0, 0, r * 1.9], glass) +
    dot(0, 0, r + 1.4, r + 1.4, ink) +
    dot(0, 0, r, r, clothFill(k, "dialrim", metal, [-r, -r, r, r])) +
    dot(0, 0, in_ + 0.9, in_ + 0.9, ink) +
    dot(
      0,
      0,
      in_,
      in_,
      k.radial(
        "dialglass",
        [0, 0, in_],
        [
          [0, lit],
          [0.6, glass],
          [1, glass],
        ],
      ),
    ) +
    (face ??
      line(ticks, ink, 1.1) +
        line(`M0 0L${in_ * 0.5} ${-in_ * 0.5}`, ink, 1.7) +
        dot(0, 0, 1.4, 1.4, ink)) +
    line(
      `M${-in_ * 0.7} ${-in_ * 0.2}Q${-in_ * 0.5} ${-in_ * 0.7} 0 ${-in_ * 0.78}`,
      "#ffffff",
      1.3,
      0.9,
    )
  );
};
