import { smoothstep } from "../../animation/fade-curves";
import { easeIn, easeOut, mix, span } from "../fx-timing";
import {
  cutStar,
  ribbon,
  type G,
  type Pt,
  type Stage,
} from "../signature/shapes";

/**
 * The stripes of Stars & Stripes' victory: five trails of fire, red and white
 * by turns, that fly in side by side behind the winner, a gold star at each
 * head, and wave as one cloth. Each burns out from its root after its head.
 */
const RED = { ink: 0x5e0f22, base: 0xf0384e, lit: 0xff9a92 };
const WHITE = { ink: 0x6b5a86, base: 0xfff3dc, lit: 0xffffff };
const HEAD = { ink: 0x6b3a08, lit: 0xfffbe6, shade: 0xffc64f };
const STRIPES = 5;
/** From end to end, the top stripe's height, the step from one to the next. */
const FROM = -140,
  TO = 136,
  TOP = -64,
  STEP = 11.6,
  WIDE = 9;
const FLIES = [0.95, 1.4] as const,
  BURNS = [1.85, 2.5] as const;
/** The middle one leads, and the others follow in a wedge. */
const lag = (i: number) => 0.045 * Math.abs(i - (STRIPES - 1) / 2);

/** Where a stripe is at `q` (0 to 1) of the way across: the cloth's wave. */
function at(i: number, q: number, t: number): Pt {
  const free = 0.35 + 0.65 * q;
  return {
    x: mix(FROM, TO, q) - 3 * i * q,
    y:
      TOP +
      i * STEP +
      // It climbs a little toward its free end, as a flag in the wind.
      -5 * q +
      // One broad ripple, all five together.
      10 * free * Math.sin(q * 8.6 - t * 7 + i * 0.08),
  };
}

function stripe(g: G, s: Stage, i: number, t: number, plain: boolean) {
  const late = lag(i),
    head = easeOut(span(t, FLIES[0] + late, FLIES[1] + late)),
    root = easeIn(span(t, BURNS[0] + late, BURNS[1] + late)),
    tone = i % 2 ? WHITE : RED;
  if (head - root < 0.01) return;
  const n = plain ? 16 : 28,
    /** The last of it goes thin and faint, never as a stub. */
    left = smoothstep(0, 0.34, head - root),
    pts = Array.from({ length: n + 1 }, (_, j) =>
      s.at(at(i, mix(root, head, j / n), t)),
    ),
    /** It fades in along its first part: a trail has no cut end. */
    half = (w: number) => (k: number) =>
      (w / 2) *
      mix(0.2, 1, left) *
      s.u *
      Math.min(1, 0.05 + 5 * k, 0.45 + (1 - k) * 6);
  g.fillStyle(tone.ink, 0.9 * left).fillPoints(
    ribbon(pts, half(WIDE + 2.6)),
    true,
  );
  g.fillStyle(tone.base, left).fillPoints(ribbon(pts, half(WIDE)), true);
  if (!plain)
    g.fillStyle(tone.lit, 0.85 * left).fillPoints(
      ribbon(
        pts.map((p) => ({ x: p.x, y: p.y - WIDE * 0.2 * s.u })),
        half(WIDE * 0.3),
      ),
      true,
    );
  const tip = pts[n];
  cutStar(
    g,
    tip.x,
    tip.y,
    7.6 * s.u,
    HEAD,
    smoothstep(0, 0.06, head) *
      (1 - smoothstep(BURNS[1] + late - 0.14, BURNS[1] + late, t)),
    0.25 * Math.sin(t * 6 + i),
  );
}

export function fireStripes(g: G, s: Stage, t: number, plain: boolean) {
  if (t < FLIES[0] || t > BURNS[1] + lag(0)) return;
  for (let i = 0; i < STRIPES; i++) stripe(g, s, i, t, plain);
}
