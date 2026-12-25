import { smoothstep } from "../../animation/fade-curves";
import { easeOut, hash, lerpColor, mix, span } from "../fx-timing";
import { faded } from "../signature/pens";
import type { G, Pt, Stage } from "../signature/shapes";
import { STONE } from "./void-stone";
import type { VoidTone } from "./void-tone";

/** A chain from the gate's shoulder to its stake in the floor. It strains
 *  from 0.42 s and bursts at `burst`, from the middle out. */
const LINKS = 15;
export function chain(
  g: G,
  s: Stage,
  from: Pt,
  to: Pt,
  t: number,
  burst: number,
  tone: VoidTone,
  plain: boolean,
) {
  const pull = span(t, 0.42, burst),
    after = t - burst,
    n = plain ? 11 : LINKS,
    sag =
      mix(20, 2, easeOut(pull)) +
      1.4 * Math.sin(t * 70) * pull * (after < 0 ? 1 : 0);
  if (after > 0.55) return;
  for (let i = 0; i < n; i++) {
    const k = (i + 0.5) / n,
      way = Math.sign(to.x),
      fly = after > 0 ? after : 0,
      late = Math.max(0, fly - Math.abs(k - 0.5) * 0.14),
      at = {
        x: mix(from.x, to.x, k) + way * late * (60 * (hash(i) - 0.35)),
        y: Math.min(
          to.y + 4,
          mix(from.y, to.y, k) +
            sag * Math.sin(Math.PI * k) -
            late * (90 * hash(i + 5)) +
            420 * late * late,
        ),
      },
      lean =
        Math.atan2(to.y - from.y, to.x - from.x) +
        late * 14 * (hash(i + 2) - 0.5),
      flat = i % 2 ? 1.3 : 3.4,
      pts = Array.from({ length: 12 }, (_, j) => {
        const a = (j / 12) * Math.PI * 2,
          u = Math.cos(a) * 5.6,
          v = Math.sin(a) * flat;
        return s.at({
          x: at.x + u * Math.cos(lean) - v * Math.sin(lean),
          y: at.y + u * Math.sin(lean) + v * Math.cos(lean),
        });
      }),
      pen = faded(g, 1 - smoothstep(0.3, 0.55, fly));
    pen.lineStyle(4.4 * s.u, STONE.ink).strokePoints(pts, true, true);
    pen
      .lineStyle(
        2.2 * s.u,
        lerpColor(STONE.lit, tone.hot, pull * (after < 0.1 ? 0.8 : 0.2)),
      )
      .strokePoints(pts, true, true);
  }
}
