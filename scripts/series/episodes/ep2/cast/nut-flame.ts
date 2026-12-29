/** The flame of a burning chestnut, alive: tongues that grow, sway and tear
 *  off, bent back by the air it flies through. In cm; it burns up from (0, 0). */
import { mix } from "../../../engine/time";
import type { Pen } from "../kitchen/materials";

/** One tongue: where it stands across the root, how high it burns, and its own
 *  beat, in turns a second. */
const TONGUES = [
  { x: -8.6, high: 17, beat: 2.7, late: 0.1 },
  { x: -4.4, high: 27, beat: 2.1, late: 0.55 },
  { x: 1.4, high: 37, beat: 1.7, late: 0.25 },
  { x: 5.6, high: 25, beat: 2.4, late: 0.8 },
  { x: 9.2, high: 15, beat: 3, late: 0.4 },
] as const;
/** From its outside in: how much of the whole each is, and how much later it
 *  moves. The first has the pen's line round it. */
const LAYERS = [
  { of: 1, late: 0, fill: "#ff7a22", line: "#6b2416" },
  { of: 0.7, late: 0.09, fill: "#ffc22e" },
  { of: 0.42, late: 0.17, fill: "#fff3b4" },
] as const;
/** Half as wide as this at its root, which goes so far below (0, 0). */
const ROOT = { half: 11.5, deep: 7 } as const;
/** A lick that tears off the highest tongue: how often, how long it is seen,
 *  how far it goes. */
const LICK = { every: 0.42, lasts: 0.3, goes: 15 } as const;

export interface Air {
  /** 0 at rest to 1 in full flight: longer, slimmer, its beats quicker. */
  fast: number;
  /** How far its tips are bent aside, in cm at the highest. */
  bends?: number;
}
const wave = (t: number, beat: number, late: number) =>
  Math.sin((t * beat + late) * Math.PI * 2) * 0.65 +
  Math.sin((t * beat * 1.73 + late * 3.1) * Math.PI * 2) * 0.35;

/** Where each tip is at `t`. */
function tipsAt(t: number, { fast, bends = 0 }: Air) {
  const quicker = 1 + 0.6 * fast;
  return TONGUES.map(({ x, high, beat, late }) => {
    const up = high * (1 + 0.24 * wave(t, beat * quicker, late) + 0.3 * fast),
      share = up / TONGUES[2].high,
      sways = 3.4 * share * wave(t, beat * quicker * 0.8, late + 0.3);
    return { x: x * (1 - 0.3 * fast) + sways + bends * share ** 2, y: -up };
  });
}
/** One closed line: up into each tongue's tip and down into the cleft after. */
function outline(c: Pen, tips: readonly { x: number; y: number }[]) {
  const { half, deep } = ROOT;
  c.beginPath();
  c.moveTo(-half * 0.78, deep * 0.45);
  let from = { x: -half * 0.78, y: deep * 0.45 };
  tips.forEach((tip, i) => {
    const next = tips[i + 1],
      foot = next
        ? {
            x:
              mix(TONGUES[i].x, TONGUES[i + 1].x, 0.5) +
              (tip.x + next.x) * 0.14,
            y: Math.max(tip.y, next.y) * 0.62,
          }
        : { x: half * 0.78, y: deep * 0.45 };
    // (Round where it swells, sharp at the tip.)
    const belly = i < 2 ? -3.2 : -1;
    c.bezierCurveTo(
      ...([from.x + belly, mix(from.y, tip.y, 0.4)] as const),
      ...([tip.x - 1.6, mix(from.y, tip.y, 0.75)] as const),
      ...([tip.x, tip.y] as const),
    );
    c.bezierCurveTo(
      ...([tip.x + 0.6, mix(foot.y, tip.y, 0.7)] as const),
      ...([foot.x + (i > 2 ? 3 : 0.6), mix(foot.y, tip.y, 0.35)] as const),
      ...([foot.x, foot.y] as const),
    );
    from = foot;
  });
  c.bezierCurveTo(
    half * 0.5,
    deep * 1.3,
    -half * 0.5,
    deep * 1.3,
    -half * 0.78,
    deep * 0.45,
  );
  c.closePath();
}
/** Torn off, it goes on the way the tongues point, and shrinks to nothing. */
function lick(c: Pen, t: number, air: Air) {
  const nth = Math.floor(t / LICK.every),
    age = t - nth * LICK.every;
  if (t < 0 || age > LICK.lasts) return;
  const k = age / LICK.lasts,
    tip = tipsAt(nth * LICK.every, air)[2],
    size = 3.4 * Math.sin(Math.PI * Math.min(1, 0.25 + 0.75 * k));
  c.save();
  c.translate(tip.x * (1 + 0.25 * k), tip.y - LICK.goes * k);
  c.beginPath();
  c.moveTo(0, -size * 1.9);
  c.bezierCurveTo(
    size * 0.3,
    -size * 0.6,
    size,
    -size * 0.2,
    size * 0.6,
    size * 0.6,
  );
  c.bezierCurveTo(size * 0.2, size * 1.2, -size * 0.8, size, -size * 0.7, 0);
  c.bezierCurveTo(-size * 0.6, -size * 0.7, -size * 0.1, -size, 0, -size * 1.9);
  c.closePath();
  Object.assign(c, { fillStyle: "#ff8a26", strokeStyle: "#6b2416" });
  c.lineWidth = 1;
  c.fill();
  c.stroke();
  c.restore();
}
export function drawNutFlame(c: Pen, t: number, air: Air) {
  c.save();
  c.lineJoin = "round";
  lick(c, t, air);
  for (const layer of LAYERS) {
    c.save();
    c.translate(0, ROOT.deep * (1 - layer.of) * 0.55);
    c.scale(layer.of, layer.of);
    outline(c, tipsAt(t - layer.late, air));
    c.restore();
    c.fillStyle = layer.fill;
    c.fill();
    if (!("line" in layer)) continue;
    c.strokeStyle = layer.line;
    c.lineWidth = 1;
    c.stroke();
  }
  c.restore();
}
/** How bright it is at `t`, about 1: never a hard flicker. */
export const flameShines = (t: number) => 1 + 0.07 * wave(t, 1.3, 0.2);
