/**
 * What the tide leaves on the Flats and the ruins it runs through, at the
 * trail's own size: Coral's giant clam with its pearl, reef rock, the
 * sunken colonnade's columns.
 */
import {
  css,
  ink,
  mix,
  tone,
  type Ctx,
} from "../../../../comic/scenery/paint/brush";
import { SHALLOWS } from "../../../../comic/scenery/paint/shallows-palette";
import { brokenColumn } from "../../../../comic/scenery/paint/shallows-steps";
import type { Stand } from "../stand";
import { SHALLOWS_SHAPES } from "./shapes";

const RIBS = 7;

/**
 * One half of a scallop's fan: ribs from the hinge at (x, y) out to a
 * scalloped rim, `up` 1 for the raised lid, -1 for the half it lies in.
 */
function fan(
  c: Ctx,
  x: number,
  y: number,
  rx: number,
  ry: number,
  up: 1 | -1,
  light: number,
) {
  const at = (i: number, out = 1) => {
    const a = Math.PI * (1 - i / RIBS);
    return [
      x + Math.cos(a) * rx * out,
      y - up * Math.sin(a) * ry * out,
    ] as const;
  };
  c.beginPath();
  c.moveTo(...at(0));
  for (let i = 0; i < RIBS; i++)
    c.quadraticCurveTo(...at(i + 0.5, 1.14), ...at(i + 1));
  c.closePath();
  const g = c.createLinearGradient(x - rx, 0, x + rx, 0);
  g.addColorStop(0, css(tone(SHALLOWS.shell, light + 0.12)));
  g.addColorStop(1, css(tone(SHALLOWS.shell, light - 0.2)));
  c.fillStyle = g;
  c.fill();
  ink(c, 1.7, 0.8);
  for (let i = 1; i < RIBS; i++) {
    c.beginPath();
    c.moveTo(x + (at(i)[0] - x) * 0.25, y + (at(i)[1] - y) * 0.25);
    c.lineTo(...at(i, 0.94));
    ink(c, 1, 0.35);
  }
}

/** A giant clam lying open, a pearl on its coral lip. */
export function pearlClam(c: Ctx, s: Stand) {
  const { w, h } = SHALLOWS_SHAPES.pearlClam;
  const rx = (w * s.k) / 2.2,
    top = h * s.k;
  const y = s.y - top * 0.32;
  fan(c, s.x, y, rx, top * 0.6, 1, 0.1);
  fan(c, s.x, y, rx, top * 0.28, -1, -0.02);
  c.beginPath();
  c.ellipse(s.x, y, rx * 0.88, top * 0.11, 0, 0, Math.PI * 2);
  c.fillStyle = css(mix(SHALLOWS.corals[0], SHALLOWS.shell, 0.25));
  c.fill();
  ink(c, 1.3, 0.7);
  const r = top * 0.17,
    py = y - r * 0.7;
  const g = c.createRadialGradient(
    s.x - r * 0.35,
    py - r * 0.4,
    r * 0.1,
    s.x,
    py,
    r,
  );
  g.addColorStop(0, css(SHALLOWS.foam));
  g.addColorStop(0.6, css(SHALLOWS.pearl));
  g.addColorStop(1, css(mix(SHALLOWS.pearl, SHALLOWS.corals[2], 0.45)));
  c.beginPath();
  c.arc(s.x, py, r, 0, Math.PI * 2);
  c.fillStyle = g;
  c.fill();
  ink(c, 1.3, 0.7);
}

/** A column of the drowned colonnade, `drums` still standing. */
export const ruin = (c: Ctx, s: Stand, drums: number) =>
  brokenColumn(c, s.x, s.y - 2 * s.k, 34 * s.k, drums, s.seed);
