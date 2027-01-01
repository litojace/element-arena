/** Crumbs of flour on somebody's shoulders: little lumps, lit from above, that
 *  go with the arm they lie on. */
import type { Placed } from "../../../engine/stage";
import type { Studio } from "../../../engine/studio";

/** From the shoulder, away from the body and up, and how big: in heights. */
const CRUMBS = [
  { out: 0.004, up: 0.012, big: 0.0085 },
  { out: 0.026, up: 0.006, big: 0.0062 },
  { out: -0.016, up: 0.016, big: 0.0055 },
  { out: 0.04, up: -0.01, big: 0.0048 },
] as const;
const LOOK = { fill: "#fffdf8", shade: "#cbbfdb", line: "#8d7fa3" } as const;

export function drawCrumbs({ c, armsDrawn }: Studio, p: Placed) {
  for (const { who, from: shoulder } of armsDrawn) {
    if (who !== p.id) continue;
    const away = Math.sign(shoulder.x - p.x) || 1;
    for (const { out, up, big } of CRUMBS) {
      const r = big * p.tall;
      c.save();
      c.translate(shoulder.x + away * out * p.tall, shoulder.y - up * p.tall);
      c.beginPath();
      c.ellipse(0, 0, r, r * 0.78, 0.3 * away, 0, 7);
      c.fillStyle = LOOK.shade;
      c.fill();
      c.lineWidth = r * 0.22;
      c.strokeStyle = LOOK.line;
      c.stroke();
      c.beginPath();
      c.ellipse(-r * 0.12, -r * 0.18, r * 0.68, r * 0.46, 0, 0, 7);
      c.fillStyle = LOOK.fill;
      c.fill();
      c.restore();
    }
  }
}
