/**
 * The paved apron the Vale's road ends on, round the Coliseum
 * (coliseum.ts) and up to its gate.
 */
import {
  clamp01,
  css,
  fbm,
  grain,
  ink,
  mix,
  tone,
  valueNoise,
  type Ctx,
} from "../../../../comic/scenery/paint/brush";
import { VALE } from "../../../../comic/scenery/paint/palette";
import { roadHalf } from "../trail-placement";
import { coliseumParts, PODIUM_RX, PODIUM_RY } from "./coliseum";

/**
 * Flagstones over the current path's box: rows that shrink toward the back
 * as the road does, each stone a touch different, worn paler down the
 * line feet take (`wornX`, `wornHalf`).
 */
function flagstones(
  c: Ctx,
  box: { x: number; y: number; w: number; h: number },
  seed: number,
  wornX: number,
  wornHalf: number,
) {
  grain(c, box, 1.2, (px, py) => {
    const v = (py - box.y) / box.h;
    const rowH = 4 + v * 7;
    const row = Math.floor((py - box.y) / rowH);
    const flagW = rowH * 2.2;
    const off = (row % 2) * flagW * 0.5;
    const bx = (px + off) % flagW;
    const by = (py - box.y) % rowH;
    let col = tone(
      VALE.stone,
      (valueNoise(Math.floor((px + off) / flagW), row, seed) - 0.5) * 0.25,
    );
    col = tone(col, (fbm(px / 9, py / 9, seed + 1, 2) - 0.5) * 0.15);
    if (bx < 1.2 || by < 1) col = tone(col, -0.3);
    col = mix(
      col,
      VALE.roadLit,
      clamp01(0.4 - Math.abs(px - wornX) / wornHalf) * 0.5,
    );
    return [...col, 255] as [number, number, number, number];
  });
}

/**
 * The Keeper's apron (owner, 21 Dec: the road must arrive at the
 * Coliseum, not at a floating plaza): a paved walk round the podium's foot
 * and a forecourt from the road's end, where the Keeper's stop stands, up
 * to the steps at the gate, in one piece. Painted before the building,
 * which stands on it. Its edge is the road's soft line.
 */
export function keeperApron(
  c: Ctx,
  end: readonly [number, number],
  building: { x: number; footY: number; k: number },
) {
  const { x, footY, k } = building;
  const g = coliseumParts(x, footY, k);
  const [sx, sy] = g.stepsFoot;
  const endHalf = roadHalf(end[1]) * 2.6;
  const top = g.cy;
  const shape = () => {
    c.beginPath();
    // The walk round the podium, a stride wider than it.
    c.ellipse(
      x,
      g.cy,
      (PODIUM_RX + 22) * k,
      (PODIUM_RY + 9) * k,
      0,
      0,
      Math.PI * 2,
    );
    // The forecourt: from the steps' foot, widening to the road's end.
    const wide = g.stepsHalf * 1.9;
    c.moveTo(sx - wide, top);
    c.lineTo(sx + wide, top);
    c.bezierCurveTo(
      sx + wide,
      sy + 10 * k,
      end[0] + endHalf,
      end[1] - 30 * k,
      end[0] + endHalf,
      end[1] + 28,
    );
    c.quadraticCurveTo(end[0], end[1] + 44, end[0] - endHalf, end[1] + 28);
    c.bezierCurveTo(
      end[0] - endHalf,
      end[1] - 30 * k,
      sx - wide,
      sy + 10 * k,
      sx - wide,
      top,
    );
    c.closePath();
  };
  // Its shade on the grass below, as the road's.
  c.save();
  c.translate(0, 4);
  shape();
  c.fillStyle = css(VALE.soilDeep, 0.25);
  c.fill("nonzero");
  c.restore();
  shape();
  c.fillStyle = css(VALE.stone);
  c.fill("nonzero");
  const x0 = Math.min(x - (PODIUM_RX + 24) * k, end[0] - endHalf) - 4;
  const x1 = Math.max(x + (PODIUM_RX + 24) * k, end[0] + endHalf) + 4;
  const y0 = g.cy - (PODIUM_RY + 10) * k;
  shape();
  flagstones(
    c,
    { x: x0, y: y0, w: x1 - x0, h: end[1] + 48 - y0 },
    861,
    (sx + end[0]) / 2,
    Math.abs(sx - end[0]) + endHalf,
  );
  // A soft edge where it meets the grass, as the road's.
  shape();
  ink(c, 1.4, 0.28);
}
