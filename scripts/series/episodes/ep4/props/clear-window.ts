/** The white ice turns clear from Pyranda's flame to under the box: a round
 *  window with a melting rim, and the crack that runs out of it. */
import { fbm, rng } from "../../../../../apps/client/src/lobby-dens/paint-kit";
import { newCanvas, type Picture } from "../../../engine/paint";
import type { Spot } from "../../ep2/kitchen-map";
import { lying, painted } from "../../ep2/kitchen/surfaces";
import { nearOf } from "../../ep3/roof/pieces";
import type { Clearing } from "../lake/ground";
import type { Thing } from "../../ep3/roof/placed-art";

const DENSE = 4;
/** Flat on the ice, under everybody, `wide` by `deep` units about a spot. */
const onTheIce = (
  art: Picture["canvas"],
  { x, y }: Spot,
  [wide, deep]: readonly [number, number],
  layer: number,
): Thing => {
  return (lens) => [
    {
      art,
      corners: lying(
        [x - wide / 2, x + wide / 2],
        [y - deep / 2, y + deep / 2],
        0.003 + layer * 0.0004,
      ),
      near: nearOf(lens, x, y - deep / 2) - 0.6 + layer * 0.01,
    },
  ];
};
const rimOf = (W: number, H: number, share: number, seed: number) => {
  const path = new Path2D();
  for (let i = 0; i <= 140; i++) {
    const a = (i / 140) * Math.PI * 2,
      far =
        share *
        (1 +
          (fbm(Math.cos(a) * 3 + 7, Math.sin(a) * 3 + 7, seed, 3) - 0.5) *
            0.14);
    path.lineTo((Math.cos(a) * far * W) / 2, (Math.sin(a) * far * H) / 2);
  }
  path.closePath();
  return path;
};
/** Its melting lip, and the warm lights on the water that stands on it. (The
 *  ice itself is clear there: lake/ground.ts, `Clearing`.) */
const paintWetRim = (W: number, H: number) =>
  painted(W, H, DENSE, (c) => {
    c.translate(W / 2, H / 2);
    const pane = rimOf(W, H, 0.9, 30);
    for (const [color, wide] of [
      ["rgba(190,226,248,.2)", 7],
      ["rgba(232,247,255,.75)", 1.3],
    ] as const) {
      c.strokeStyle = color;
      c.lineWidth = wide;
      c.stroke(pane);
    }
    c.clip(pane);
    const r = rng(8);
    for (let i = 0; i < 12; i++) {
      const x = (r() - 0.7) * W * 0.7,
        y = (r() - 0.5) * H * 0.8,
        long = 8 + r() * 20,
        light = c.createLinearGradient(x - long, 0, x + long, 0);
      light.addColorStop(0, "rgba(255,196,120,0)");
      light.addColorStop(0.5, "rgba(255,206,136,.5)");
      light.addColorStop(1, "rgba(255,196,120,0)");
      c.fillStyle = light;
      c.fillRect(x - long, y, long * 2, 1.8);
    }
  });
export const wetRim = ({ x, y, rx, ry }: Clearing): Thing =>
  onTheIce(
    paintWetRim(rx * 220, ry * 220),
    ...([{ x, y }, [rx * 2.2, ry * 2.2], 1] as const),
  );
/** Only its left part, so much of it. */
const upTo = (share: number, whole: Picture["canvas"]) => {
  if (share >= 1) return whole;
  const { canvas, c } = newCanvas(whole.width, whole.height);
  c.beginPath();
  c.rect(0, 0, whole.width * share, whole.height);
  c.clip();
  c.drawImage(whole, 0, 0);
  return canvas;
};
/** Cold breath that lies over the ice for a moment, `strong` from 0 to 1. */
export const mistOnIce = (at: Spot, wide: number, strong: number): Thing =>
  onTheIce(
    painted(wide * 100, wide * 60, DENSE, (c) => {
      c.scale(1, 0.6);
      const r = wide * 50,
        cloud = c.createRadialGradient(r, r, 0, r, r, r);
      cloud.addColorStop(0, `rgba(240,250,255,${0.8 * strong})`);
      cloud.addColorStop(0.5, `rgba(232,246,255,${0.4 * strong})`);
      cloud.addColorStop(1, "rgba(226,243,255,0)");
      c.fillStyle = cloud;
      c.fillRect(0, 0, r * 2, r * 2);
    }),
    at,
    ...([[wide, wide * 0.6], 4] as const),
  );
/** From the left to the right, bright, with short side cracks; `healed` from
 *  its far end, 0 to 1: young white ice, like a zipper. */
const paintCrack = (W: number, H: number, healed: number) =>
  painted(W, H, DENSE, (c) => {
    const r = rng(77),
      line: [number, number][] = [];
    for (let i = 0; i <= 34; i++) {
      const k = i / 34;
      line.push([
        6 + k * (W - 12),
        H * (0.5 + (fbm(k * 7, 2, 4, 3) - 0.5) * 0.45) + (r() - 0.5) * 3,
      ]);
    }
    const shut = Math.round((1 - healed) * 34),
      stroke = (
        points: readonly [number, number][],
        color: string,
        w: number,
      ) => {
        c.strokeStyle = color;
        c.lineWidth = w;
        c.beginPath();
        for (const p of points) c.lineTo(...p);
        c.stroke();
      };
    c.lineJoin = c.lineCap = "round";
    const open = line.slice(0, shut + 1),
      closed = line.slice(shut);
    if (open.length > 1) {
      stroke(open, "rgba(10,30,62,.8)", 4.6);
      stroke(
        open.map(([x, y]) => [x, y - 1.8]),
        "#f8fdff",
        3,
      );
      for (let i = 3; i < open.length - 1; i += 3) {
        const [x, y] = open[i],
          way = (r() < 0.5 ? -1 : 1) * (0.5 + r() * 0.7),
          long = 9 + r() * 16;
        stroke(
          [
            [x, y],
            [x + Math.cos(way) * long * 0.6, y + Math.sin(way) * long * 0.5],
            [x + Math.cos(way) * long, y + Math.sin(way) * long],
          ],
          "rgba(232,246,255,.9)",
          1.1,
        );
      }
    }
    if (closed.length > 1) {
      stroke(closed, "rgba(236,247,255,.95)", 4.6);
      for (let i = 1; i < closed.length; i++) {
        const [x, y] = closed[i];
        for (const side of [-1, 1])
          stroke(
            [
              [x, y],
              [x - 3, y + side * 6.5],
            ],
            "rgba(244,251,255,.95)",
            1.5,
          );
      }
    }
  });
/** `runs`: how far it has run so far, 0 to 1. */
export const crackFrom = (
  from: Spot,
  {
    long,
    deep = 0.7,
    healed = 0,
    runs = 1,
  }: { long: number; deep?: number; healed?: number; runs?: number },
): Thing =>
  onTheIce(
    upTo(runs, paintCrack(long * 100, deep * 100, healed)),
    { x: from.x + long / 2, y: from.y },
    ...([[long, deep], 2] as const),
  );
