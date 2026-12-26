import { line, type Pt } from "../../../../champion-redesign/kit";
import { lit } from "../../glow";
import type { Kit } from "../../types";
import { GOLD, LAPIS } from "../metal";
import { waterLily, type WaterLily } from "./water-lily";

/** A gilt sceptre bound in lapis, an open lotus at its head. */
export const lotusSceptre = (
  k: Kit,
  { foot, head, size = 1 }: { foot: Pt; head: Pt; size?: number },
  tones: WaterLily["tones"],
  ink: string,
) => {
  const along = (t: number): Pt => [
      +(foot[0] + (head[0] - foot[0]) * t).toFixed(1),
      +(foot[1] + (head[1] - foot[1]) * t).toFixed(1),
    ],
    run = (a: Pt, b: Pt) => `M${a.join(" ")}L${b.join(" ")}`,
    lean = (Math.atan2(head[0] - foot[0], foot[1] - head[1]) * 180) / Math.PI,
    d = run(foot, head);
  return (
    line(d, ink, 7.4) +
    line(d, GOLD.deep, 4.8) +
    `<g transform="translate(-.6 -.5)">${line(d, GOLD.base, 3.2)}${line(d, GOLD.lit, 1, 0.95)}</g>` +
    [0.1, 0.78]
      .map((t) => {
        const band = run(along(t), along(t + 0.07));
        return `<g stroke-linecap="butt">${[
          [ink, 9, band],
          [LAPIS, 6, band],
        ]
          .map(
            ([color, wide, d]) =>
              `<path d="${d}" fill="none" stroke="${color}" stroke-width="${wide}"/>`,
          )
          .join("")}</g>`;
      })
      .join("") +
    lit(
      waterLily(k, "sceptrelily", {
        at: head,
        turn: +lean.toFixed(1),
        size,
        tones,
        ink,
      }),
      tones.base,
      "pulse",
    )
  );
};
