/** Shadopus' open palm close to our eye, held up and waiting: the arm's
 *  broad end, cupped, with two short creases and its suckers by twos. In frame pixels. */
import { mixHex } from "../../../../../apps/client/src/champion-markings";
import { INK_COLORS } from "../../../props/ink-colors";

const { light, mid, dark, accent, glow } = INK_COLORS;
const SKIN = mixHex(dark, mid, 0.62),
  LIT = mixHex(mid, light, 0.35),
  HOLLOW = mixHex(light, glow, 0.12),
  HOLLOW_DEEP = mixHex(mid, light, 0.4);
export interface Palm {
  x: number;
  y: number;
  /** Half its width. */
  half: number;
}
/** As shares of half its width: across, down, and how large. */
const SUCKERS = [
  [-0.36, 0.2, 0.12],
  [0.36, 0.2, 0.12],
  [-0.26, -0.13, 0.092],
  [0.26, -0.13, 0.092],
  [-0.14, -0.38, 0.064],
  [0.14, -0.38, 0.064],
] as const;

/** From its wrist, `narrow` of its width, out to a broad round end. */
function mitt(half: number, high: number, narrow: number) {
  const path = new Path2D(),
    wrist = half * narrow;
  path.moveTo(-wrist, -high);
  path.bezierCurveTo(
    ...([-wrist * 1.1, -high * 0.55, -half, -high * 0.5] as const),
    ...([-half, high * 0.2] as const),
  );
  path.bezierCurveTo(
    ...([-half, high * 0.78, -half * 0.5, high] as const),
    ...([0, high] as const),
  );
  path.bezierCurveTo(
    ...([half * 0.5, high, half, high * 0.78] as const),
    ...([half, high * 0.2] as const),
  );
  path.bezierCurveTo(
    ...([half, -high * 0.5, wrist * 1.1, -high * 0.55] as const),
    ...([wrist, -high] as const),
  );
  return path;
}
export function drawPalm(c: CanvasRenderingContext2D, { x, y, half }: Palm) {
  const high = half * 0.74,
    line = half * 0.05,
    whole = mitt(half, high, 0.3),
    hollow = mitt(half * 0.78, high * 0.8, 0.16);
  c.save();
  c.translate(x, y);
  // Its shadow, close under it on the wet floor.
  c.save();
  c.filter = `blur(${half * 0.07}px)`;
  c.fillStyle = "rgba(14, 8, 34, 0.55)";
  c.beginPath();
  c.ellipse(half * 0.05, high * 0.92, half * 0.98, high * 0.36, 0, 0, 7);
  c.fill();
  c.restore();
  const skin = c.createLinearGradient(0, -high, 0, high);
  skin.addColorStop(0, LIT);
  skin.addColorStop(0.5, SKIN);
  skin.addColorStop(1, mixHex(SKIN, accent, 0.45));
  c.fillStyle = skin;
  c.fill(whole);
  c.save();
  c.clip(whole);
  const deep = c.createRadialGradient(
    ...([0, high * 0.25, half * 0.06] as const),
    ...([0, -high * 0.1, half * 0.74] as const),
  );
  deep.addColorStop(0, HOLLOW);
  deep.addColorStop(0.7, mixHex(HOLLOW, HOLLOW_DEEP, 0.35));
  deep.addColorStop(1, HOLLOW_DEEP);
  c.fillStyle = deep;
  c.fill(hollow);
  for (const [across, down, size] of SUCKERS) {
    const r = half * size;
    c.fillStyle = mixHex(HOLLOW_DEEP, accent, 0.2);
    c.beginPath();
    c.ellipse(across * half, down * half, r, r * 0.66, 0, 0, 7);
    c.fill();
    c.fillStyle = light;
    c.beginPath();
    c.ellipse(
      across * half,
      (down + 0.022) * half,
      r * 0.74,
      r * 0.42,
      0,
      0,
      7,
    );
    c.fill();
  }
  c.lineCap = "round";
  c.lineWidth = line * 0.9;
  c.strokeStyle = accent;
  for (const side of [-1, 1]) {
    c.beginPath();
    c.moveTo(side * half * 0.27, high * 1.02);
    c.quadraticCurveTo(
      side * half * 0.28,
      high * 0.84,
      side * half * 0.25,
      high * 0.66,
    );
    c.stroke();
  }
  c.restore();
  c.lineJoin = "round";
  c.lineWidth = line;
  c.strokeStyle = accent;
  c.stroke(whole);
  c.restore();
}
