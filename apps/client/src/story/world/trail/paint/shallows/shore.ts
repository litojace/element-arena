/**
 * What the tide leaves on the Flats and the ruins it runs through, at the
 * trail's own size: Coral's giant clam with its pearl, reef rock, the
 * sunken colonnade's columns.
 */
import {
  clamp01,
  css,
  fbm,
  ink,
  mix,
  pen,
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

/** Thin foam round the near side of what stands in water, broken by it. */
export function foamLine(
  c: Ctx,
  x: number,
  y: number,
  half: number,
  deep: number,
  seed: number,
) {
  const N = 48;
  c.lineCap = "round";
  c.strokeStyle = css(SHALLOWS.foam, 0.88);
  for (let i = 0; i < N; i++) {
    // Nothing for a stretch, then a fleck or a run of it.
    const much = clamp01((fbm(i / 4.5, 2, seed + 6, 2) - 0.4) * 5);
    if (much < 0.12) continue;
    c.beginPath();
    c.ellipse(x, y, half, deep, 0, (i / N) * Math.PI, ((i + 1) / N) * Math.PI);
    c.lineWidth = pen(1 + much * 2.6);
    c.stroke();
  }
}

/** Ripples going out from what stands in water, fainter the farther. */
export function ripples(c: Ctx, x: number, y: number, half: number) {
  for (const [out, alpha] of [
    [1.28, 0.5],
    [1.62, 0.28],
  ] as const) {
    c.beginPath();
    c.ellipse(x, y, half * out, half * out * 0.2, 0, 0.12, Math.PI - 0.12);
    c.lineWidth = pen(2.4);
    c.strokeStyle = css(SHALLOWS.foam, alpha);
    c.stroke();
  }
}

/** A column of the drowned colonnade, `drums` still standing in the tide. */
export function ruin(c: Ctx, s: Stand, drums: number) {
  const size = 34 * s.k,
    y = s.y - 2 * s.k;
  brokenColumn(c, s.x, y, size, drums, s.seed);
  // Still dark and wet as high as the last wave reached.
  const wet = c.createLinearGradient(0, y - size * 0.42, 0, y);
  wet.addColorStop(0, css(SHALLOWS.ruinDeep, 0));
  wet.addColorStop(0.25, css(SHALLOWS.ruinDeep, 0.42));
  wet.addColorStop(1, css(SHALLOWS.ruinDeep, 0.62));
  c.fillStyle = wet;
  c.fillRect(s.x - size * 0.49, y - size * 0.42, size * 0.98, size * 0.45);
  foamLine(c, s.x, y + 1.4 * s.k, size * 0.51, size * 0.09, s.seed);
  ripples(c, s.x, y + 1.4 * s.k, size * 0.5);
}
