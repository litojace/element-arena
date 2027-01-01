import { TAU, hash } from "../fx-kits";
import type { Pt } from "../ultimate-fx/solids";
import { glint, type Lamp } from "./lamp";
import type { Glints } from "./move-light";

/** Where a glint is caught: `share` 0 to 1 out from the middle, `way` round. */
export type Place = (share: number, way: number) => Pt;

/** How many of them: Low keeps half, at least one. */
const howMany = ({ fx }: Lamp, count: number) =>
  fx.lavish ? count : Math.max(1, Math.floor(count / 2));

/** Seconds a glint on something that lies there takes to come and go. */
const GLINTS = 0.62;
/** Here and there, one after the other, for as long as it lasts: `t` seconds
 * by now, `left` of it still there. Never twice in a place. */
export function caught(
  lamp: Lamp,
  { count, size, from = 0, to = 1 }: Glints,
  t: number,
  seed: number,
  left: number,
  place: Place,
) {
  if (left <= 0) return;
  const { reduced } = lamp.fx,
    n = howMany(lamp, count);
  for (let i = 0; i < n; i++) {
    const run = t / GLINTS - i / n,
      turn = Math.floor(run),
      own = seed * 3.1 + i * 7.7 + (reduced ? 0 : turn * 13.3);
    if (run < 0) continue;
    glint(
      lamp,
      place(from + (to - from) * hash(own), hash(own + 1) * TAU),
      size * (0.7 + 0.5 * hash(own + 2)),
      // Reduce motion: they come once, hold still, and go with the thing.
      reduced ? Math.min(0.45, run) : run - turn,
      left,
    );
  }
}

/** The share of a flash's time that each of its glints takes. */
const EACH = 0.6;
/** Thrown off once, at `k` of a flash's time; `lies` as in `glint`. */
export function thrownOff(
  lamp: Lamp,
  { count, size, from = 0, to = 1 }: Glints,
  k: number,
  seed: number,
  place: Place,
  lies = false,
) {
  const n = howMany(lamp, count);
  for (let i = 0; i < n; i++) {
    const own = seed + i * 7.7,
      starts = lamp.fx.reduced || n < 2 ? 0 : (i / (n - 1)) * (1 - EACH);
    glint(
      lamp,
      // Spread round, so no two ever lie on each other.
      place(
        from + (to - from) * hash(own),
        ((i + 0.7 * hash(own + 1)) / n) * TAU,
      ),
      size * (0.7 + 0.5 * hash(own + 2)),
      (k - starts) / EACH,
      1,
      lies,
    );
  }
}
