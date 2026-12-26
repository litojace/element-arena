import { airLight, flat, group, line } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { stood } from "../../alma-mexicana/held";
import { lit } from "../../glow";
import { MALLET } from "../../stars-stripes/props/mallet-paw";
import type { Kit } from "../../types";
import { COMET, GOLD, INK, SILVER, SPACE, TAIL } from "./cloth";

/** A chubby five-pointed star, the shape in its eyes; its line rounds it off. */
const STAR = `M${Array.from({ length: 10 }, (_, i) => {
  const a = (Math.PI * i) / 5 - Math.PI / 2,
    r = i % 2 ? 7.6 : 14;
  return `${(Math.cos(a) * r).toFixed(1)} ${(Math.sin(a) * r).toFixed(1)}`;
}).join("L")}Z`;
/** A comet caught at the end of a staff, its tail wound down round the shaft. */
export const cometStaff = (dir: RedesignView) => (k: Kit) =>
  stood(MALLET[dir], (long) => {
    const pole = `M0 0V${-long + 6}`,
      wound = [18, 26, 34]
        .map(
          (down, i) =>
            `M${-9 + i * 1.6} ${-long + down - 6}Q0 ${-long + down + 3} ${9 - i * 1.6} ${-long + down - 3}`,
        )
        .join("");
    return (
      line(pole, INK, 8.4) +
      line(pole, SPACE.base, 5.6) +
      line(`M-1.3 -4V${-long + 12}`, SPACE.light, 1.4, 0.9) +
      line("M0 1V-5", INK, 10.4) +
      line("M0 .6V-4.6", SILVER.mid, 7.6) +
      airLight(
        0,
        -long,
        27,
        k.radial(
          "air",
          [0, -long, 27],
          [
            [0.3, COMET, 0.7],
            [1, COMET, 0],
          ],
        ),
      ) +
      line(wound, INK, 6.6) +
      lit(line(wound, TAIL, 4) + line(wound, "#ffffff", 1.3), TAIL) +
      group(
        line(STAR, INK, 9) +
          line(STAR, GOLD.mid, 5) +
          lit(
            flat(
              STAR,
              k.radial(
                "comet",
                [-3, -4, 17],
                [
                  [0, "#ffffff"],
                  [0.45, COMET],
                  [1, GOLD.mid],
                ],
              ),
            ) + line("M-6.6 -3.4Q-4.6 -4.6 -2.8 -8", "#ffffff", 2.6),
            COMET,
          ),
        `translate(0 ${-long})`,
      )
    );
  });
