/** One leaf of their oak, very close, wet from the night: its base at 0, 0,
 *  its tip at `LEAF_TIP`, the light on it from the left and above. */
import {
  clamp01,
  css,
  fbm,
  grain,
  ink,
  mix,
  rng,
  tone,
  trace,
  type Ctx,
} from "../../../apps/client/src/story/comic/scenery/paint/brush";
import { VALE } from "../../../apps/client/src/story/comic/scenery/paint/palette";
import { newCanvas, type Picture } from "../engine/paint";
import { drawDrop, type Lens } from "./water-drop";

const LONG = 780;
const BOX = { x: -190, y: -250, w: 1000, h: 540 } as const;
/** Its middle rib: up a little from the twig, then down under its own weight. */
const ribAt = (k: number) => -70 * 2 * k * (1 - k) + 130 * k ** 2.2;
export const LEAF_TIP = { x: LONG, y: ribAt(1) } as const;
/** Half as wide there, with its shallow teeth. */
function halfAt(k: number) {
  const plain = 335 * k ** 0.62 * (1 - k) ** 0.88;
  const tooth = 1 - ((k * 13) % 1);
  return plain * (0.95 + 0.07 * tooth);
}
function outline() {
  const steps = 260;
  const side = (s: number) =>
    Array.from({ length: steps + 1 }, (_, i) => {
      const k = i / steps;
      return [k * LONG, ribAt(k) + s * halfAt(k)] as const;
    });
  return [...side(-1), ...side(1).reverse()];
}
/** A side vein, from the rib toward the edge: `k` along, `s` which side. */
const VEINS = Array.from({ length: 9 }, (_, i) => 0.06 + i * 0.095);
function veinPath(c: Ctx, k: number, s: number) {
  const to = Math.min(0.985, k + 0.15);
  c.beginPath();
  c.moveTo(k * LONG, ribAt(k));
  c.quadraticCurveTo(
    (k + 0.09) * LONG,
    ribAt(k + 0.09) + s * halfAt(k + 0.06) * 0.42,
    to * LONG,
    ribAt(to) + s * halfAt(to) * 0.9,
  );
}

function paintBlade(c: Ctx) {
  const edge = outline();
  trace(c, edge);
  grain(c, BOX, 2, (x, y) => {
    const k = clamp01(x / LONG),
      v = (y - ribAt(k)) / Math.max(1, halfAt(k)),
      off = Math.abs(v);
    // Each half is a soft roof between its veins.
    const nth = (k - 0.06 - off * 0.13) / 0.095,
      swells = Math.sin(Math.PI * (((nth % 1) + 1) % 1));
    const cloth = fbm(x / 16, y / 13, 41, 3) - 0.5;
    const light = clamp01(
      (v < 0 ? 0.66 : 0.34) +
        0.2 * swells * (0.4 + off) -
        0.16 * off * (v < 0 ? 0 : 1) +
        cloth * 0.34,
    );
    const col =
      light < 0.5
        ? mix(tone(VALE.leafDeep, -0.12), VALE.leaf, light * 2)
        : mix(VALE.leaf, VALE.leafLit, (light - 0.5) * 2);
    return [...col, 255] as [number, number, number, number];
  });
  // Nothing drawn on it goes past its edge.
  c.save();
  trace(c, edge);
  c.clip();
  c.lineCap = "round";
  for (const s of [-1, 1])
    for (const k of VEINS) {
      veinPath(c, k, s);
      c.lineWidth = 7;
      c.strokeStyle = css(tone(VALE.leafDeep, -0.2), 0.34);
      c.stroke();
      veinPath(c, k, s);
      c.lineWidth = 3.2;
      c.strokeStyle = css(mix(VALE.leafLit, VALE.cloudLit, 0.3), 0.85);
      c.stroke();
    }
  const rib = () => {
    c.beginPath();
    for (let i = 0; i <= 60; i++) c.lineTo((i / 60) * LONG, ribAt(i / 60));
  };
  for (const [wide, color] of [
    [13, css(tone(VALE.leafDeep, -0.25), 0.7)],
    [7, css(mix(VALE.leafLit, VALE.cloudLit, 0.35))],
  ] as const) {
    rib();
    c.lineWidth = wide;
    c.strokeStyle = color;
    c.stroke();
  }
  // The sun along its upper edge.
  c.beginPath();
  edge.slice(0, 261).forEach(([x, y]) => c.lineTo(x, y + 3));
  c.lineWidth = 11;
  c.strokeStyle = css(VALE.sunGlow, 0.6);
  c.stroke();
  c.restore();
  trace(c, edge);
  ink(c, 3.4);
}
/** What the night left on it: how far along, how far off the rib, how big. */
const BEADS = [
  [0.2, -0.5, 25],
  [0.33, 0.42, 17],
  [0.43, -0.34, 34],
  [0.5, -0.66, 11],
  [0.56, 0.4, 24],
  [0.66, -0.36, 15],
  [0.73, 0.2, 10],
  [0.29, -0.2, 10],
  [0.8, -0.3, 9],
] as const;

export function paintWetLeaf(lens: Lens): Picture {
  const { canvas, c } = newCanvas(BOX.w, BOX.h);
  c.translate(-BOX.x, -BOX.y);
  // Its stalk, from out of the picture.
  c.beginPath();
  c.moveTo(-180, -60);
  c.quadraticCurveTo(-80, 6, 6, 0);
  c.lineCap = "round";
  c.lineWidth = 19;
  c.strokeStyle = css(tone(VALE.bark, -0.2));
  c.stroke();
  c.lineWidth = 14;
  c.strokeStyle = css(mix(VALE.leaf, VALE.barkLit, 0.45));
  c.stroke();
  paintBlade(c);
  const luck = rng(8);
  for (const [k, v, r] of BEADS) {
    const x = k * LONG,
      y = ribAt(k) + v * halfAt(k);
    c.save();
    c.filter = `blur(${r * 0.16}px)`;
    c.fillStyle = "rgba(28,44,18,.6)";
    c.beginPath();
    c.ellipse(x + r * 0.22, y + r * 0.26, r * 1.02, r * 0.95, 0, 0, 7);
    c.fill();
    c.restore();
    drawDrop(c, lens, { x, y, rx: r * (1 + luck() * 0.12), ry: r * 0.93 });
  }
  return { canvas, ...BOX };
}
