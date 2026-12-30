/** Glacelle's Frost Breath, and the ice flowers it leaves on the box. In cm,
 *  as upright drawings; `grown` and `out` go from 0 to 1. */
import {
  clamp01,
  fbm,
  rng,
} from "../../../../../apps/client/src/lobby-dens/paint-kit";
import { mix } from "../../../engine/time";
import type { Picture } from "../../../engine/paint";
import type { Area } from "../../ep2/kitchen/materials";
import type { Pt } from "../../ep3/props/ink-tube";
import { drawnAt } from "../lake/shore-things";

type Pen = CanvasRenderingContext2D;
/** The box's front, about the middle of its foot (ep3/cast/the-box.ts). */
const FRONT: Area = { x: -30, y: -41.5, w: 60, h: 41.5 };
const LID = { over: 1.6, tall: 8.4 } as const;

/** One feather of ice: a stem that bends a little, barbs on both sides, each
 *  with its own small ones. */
function feather(
  c: Pen,
  [x, y]: Pt,
  way: number,
  long: number,
  seed: number,
  fine = 0,
) {
  const STEPS = Math.max(3, Math.round(long / (fine ? 1.9 : 1.5))),
    bend = (fbm(seed * 1.7, 3, 8, 2) - 0.5) * 0.9;
  let [px, py] = [x, y];
  for (let i = 0; i < STEPS; i++) {
    const k = i / STEPS,
      a = way + bend * k,
      [qx, qy] = [
        px + (Math.cos(a) * long) / STEPS,
        py + (Math.sin(a) * long) / STEPS,
      ];
    c.lineWidth = mix(fine ? 0.55 : 1.05, 0.25, k);
    c.beginPath();
    c.moveTo(px, py);
    c.lineTo(qx, qy);
    c.stroke();
    if (fine < 2 && i > 0 && (i + seed) % (fine ? 1 : 2) === 0)
      for (const side of [-1, 1])
        feather(
          ...([c, [qx, qy], a + side * 0.8] as const),
          long * (fine ? 0.3 : 0.36) * Math.sin(Math.PI * (0.18 + 0.82 * k)) +
            0.5,
          ...([seed + i * 2 + side, fine + 1] as const),
        );
    [px, py] = [qx, qy];
  }
}
/** Where they root, the way they go, how long they get, and when: first the
 *  corner next to the breath, then one plank after the other. */
const FLOWERS = [
  { root: [30, 0], way: -2.36, long: 24, from: 0 },
  { root: [30.5, -2], way: -1.72, long: 21, from: 0.04 },
  { root: [28, 0.5], way: -2.95, long: 25, from: 0.08 },
  { root: [30.5, -13], way: -2.5, long: 19, from: 0.3 },
  { root: [13, 0.4], way: -2.2, long: 17, from: 0.42 },
  { root: [31, -25], way: -2.62, long: 20, from: 0.52 },
  { root: [31, -33], way: -2.98, long: 24, from: 0.66 },
  { root: [2, 0.4], way: -2.1, long: 15, from: 0.72 },
] as const;
/** On the front of a box that stands square to us. */
export function paintFrostOnBox(grown: number): Picture {
  const area: Area = { x: -34, y: -46, w: 68, h: 50 };
  return drawnAt(area, 9, (c) => {
    const box = new Path2D();
    box.rect(FRONT.x, FRONT.y, FRONT.w, FRONT.h);
    box.rect(
      ...([FRONT.x - LID.over, FRONT.y] as const),
      ...([FRONT.w + LID.over * 2, LID.tall] as const),
    );
    c.clip(box);
    // (They are drawn from the right; the breath comes from the left.)
    c.scale(-1, 1);
    // A white breath on the wood under them, thickest at the corner.
    const reach = 14 + 46 * grown,
      veil = c.createRadialGradient(31, -3, 2, 31, -3, reach);
    veil.addColorStop(0, "rgba(236,248,255,.6)");
    veil.addColorStop(0.5, "rgba(206,234,252,.3)");
    veil.addColorStop(1, "rgba(206,234,252,0)");
    c.fillStyle = veil;
    c.fillRect(area.x, area.y, area.w, area.h);
    for (const [color, wider] of [
      ["rgba(74,132,178,.55)", 0.5],
      ["#f6fcff", 0],
    ] as const) {
      c.save();
      c.translate(wider, wider);
      c.strokeStyle = color;
      FLOWERS.forEach(({ root, way, long, from }, i) => {
        const k = clamp01((grown - from) / 0.34);
        if (k > 0) feather(c, root, way, long * k, 11 + i * 7);
      });
      c.restore();
    }
  });
}

/** From (0, 0), its mouth, `to` cm away: a soft cloud that opens as it goes,
 *  small ice stars in it. */
export function paintFrostBreath([dx, dy]: Pt, out = 1): Picture {
  const WIDE = Math.min(17, Math.hypot(dx, dy) * 0.42),
    pad = WIDE * 2,
    area: Area = {
      ...{ x: Math.min(0, dx) - pad, y: Math.min(0, dy) - pad },
      ...{ w: Math.abs(dx) + pad * 2, h: Math.abs(dy) + pad * 2 },
    };
  return drawnAt(area, 5, (c) => {
    const r = rng(41),
      long = Math.hypot(dx, dy),
      across: Pt = [-dy / long, dx / long];
    /** So far on its way, so far beside it. */
    const spot = (k: number, aside: number): Pt => {
      const off = aside * WIDE * (0.12 + 0.88 * k ** 0.8);
      return [dx * k + across[0] * off, dy * k + across[1] * off];
    };
    for (let i = 0; i < 260; i++) {
      const k = r() ** 0.7 * out,
        [x, y] = spot(k, (r() + r() - 1) * 0.9),
        size = 1.6 + 10 * k * (0.6 + 0.6 * r()),
        puff = c.createRadialGradient(x, y, 0, x, y, size),
        thick = 0.15 * Math.min(1, (out - k) * 4 + 0.2);
      puff.addColorStop(0, `rgba(240,250,255,${thick})`);
      puff.addColorStop(1, "rgba(226,243,255,0)");
      c.fillStyle = puff;
      c.fillRect(x - size, y - size, size * 2, size * 2);
    }
    c.strokeStyle = "rgba(255,255,255,.95)";
    for (let i = 0; i < 13; i++) {
      const [x, y] = spot((0.16 + 0.8 * r()) * out, (r() * 2 - 1) * 0.85);
      drawStar(c, x, y, 0.9 + r() * 1.5, r());
    }
  });
}
function drawStar(c: Pen, x: number, y: number, size: number, turn: number) {
  c.lineWidth = Math.max(0.28, size * 0.2);
  for (let i = 0; i < 3; i++) {
    const a = turn + (i * Math.PI) / 3,
      [ax, ay] = [Math.cos(a) * size, Math.sin(a) * size];
    c.beginPath();
    c.moveTo(x - ax, y - ay);
    c.lineTo(x + ax, y + ay);
    c.stroke();
  }
}
