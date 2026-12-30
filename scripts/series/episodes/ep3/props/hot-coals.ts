/** Pyranda's Hot Coals on the wet roof: the game's broken lumps
 *  (skill-fx/pyranda/charcoal.ts), fire in their cracks, a wisp of steam. */
import { rng } from "../../../../../apps/client/src/lobby-dens/kit";
import { newCanvas, type Picture } from "../../../engine/paint";
import type { Place } from "../../ep2/kitchen/lens";
import type { Lit } from "../../ep2/kitchen/surfaces";
import { shadowUnder, upright, type Thing } from "../roof/placed-art";

const COAL = { ink: "#170d10", dark: [44, 32, 37], lit: [138, 116, 120] },
  FIRE = { deep: "#e0431a", body: "#ff8a2a", pale: "#ffe08a" };
/** In its cracks, from below up: color, how wide and how far out. */
const FIRE_IN_CRACKS = [
  [FIRE.deep, 0.3, 0.94],
  [FIRE.body, 0.18, 0.88],
  [FIRE.pale, 0.08, 0.72],
] as const;
/** The same cracks once it is out. */
const ASH = [
  [COAL.ink, 0.16, 0.94],
  ["#8d7f86", 0.05, 0.7],
] as const;
const FACES = 7;
/** All of one lump's picture, in cm about its middle, and pixels a cm. */
const SHEET = { wide: 44, high: 60, foot: 14, dense: 8 } as const;

function paintLump(size: number, seed: number, out: boolean): Picture {
  const { wide, high, foot, dense } = SHEET,
    { canvas, c } = newCanvas(wide * dense, high * dense),
    luck = rng(seed);
  c.scale(dense, dense);
  c.translate(wide / 2, high - foot);
  const glow = c.createRadialGradient(0, 0, size * 0.4, 0, 0, size * 2.2);
  glow.addColorStop(0, "rgba(255, 122, 40, .55)");
  glow.addColorStop(1, "rgba(255, 122, 40, 0)");
  c.fillStyle = glow;
  if (!out) c.fillRect(-wide / 2, -high + foot, wide, high);
  const turn = luck() * 7,
    corners = Array.from({ length: FACES }, (_, i) => {
      const a = turn + ((i + 0.5 * luck()) / FACES) * Math.PI * 2,
        out = size * (0.82 + 0.28 * luck());
      return [Math.cos(a) * out, Math.sin(a) * out * 0.78] as const;
    }),
    top = [size * 0.1, -size * 0.24] as const;
  c.lineJoin = c.lineCap = "round";
  c.beginPath();
  for (const it of corners) c.lineTo(...it);
  c.closePath();
  c.lineWidth = 2.4;
  c.strokeStyle = COAL.ink;
  c.stroke();
  corners.forEach((from, i) => {
    const to = corners[(i + 1) % FACES],
      way = Math.atan2(from[1] + to[1], from[0] + to[0]),
      k = 0.5 + 0.5 * Math.cos(way + 2.3);
    c.beginPath();
    for (const it of [top, from, to]) c.lineTo(...it);
    c.closePath();
    c.fillStyle = `rgb(${COAL.dark.map((v, n) => v + (COAL.lit[n] - v) * k).join(" ")})`;
    c.fill();
  });
  for (const [color, wide, far] of out ? ASH : FIRE_IN_CRACKS) {
    c.strokeStyle = color;
    c.lineWidth = size * wide;
    for (let i = 0; i < FACES; i += 2) {
      c.beginPath();
      c.moveTo(...top);
      c.lineTo(
        top[0] + (corners[i][0] - top[0]) * far,
        top[1] + (corners[i][1] - top[1]) * far,
      );
      c.stroke();
    }
  }
  // Rain on it goes up as steam.
  for (let i = 0; i < 18; i++) {
    const k = i / 17,
      x = Math.sin(k * 6 + seed) * 2.4,
      y = -size - k * 26,
      r = 2 + k * 3.4,
      puff = c.createRadialGradient(x, y, 0, x, y, r);
    puff.addColorStop(0, `rgba(255, 240, 232, ${0.2 * Math.sin(Math.PI * k)})`);
    puff.addColorStop(1, "rgba(255, 240, 232, 0)");
    c.fillStyle = puff;
    c.fillRect(x - r, y - r, 2 * r, 2 * r);
  }
  return {
    ...{ canvas, x: -wide / 2, y: -high + foot },
    ...{ w: wide, h: high },
  };
}

/** One lump: where, and half as wide as it is, in cm. */
export interface Coal extends Place {
  size: number;
}
/** (Each one's middle is over the floor by half its height.) */
export const hotCoals =
  (coals: readonly Coal[], { out = false } = {}): Thing =>
  (lens) =>
    coals.flatMap(({ size, ...at }, i) => [
      shadowUnder(lens, at, [size * 2.6, size * 1.6]),
      upright(lens, paintLump(size, i * 13 + 5, out), {
        at: { ...at, up: at.up + (size * 0.7) / 100 },
        own: out ? 0 : 0.75,
      }),
    ]);
export const coalLight = ({ x, y, up }: Place): Lit => ({
  at: { x, y: y + 0.2, up: up + 0.12 },
  ...{ color: [1.1, 0.42, 0.12], reach: 0.8, power: 0.9 },
});
