/** The sky over the lake, painted for its hour and hung on the horizon. */
import {
  clamp01,
  css,
  fbm,
  hex,
  mix,
  rng,
  texture,
  type RGB,
} from "../../../../../apps/client/src/lobby-dens/paint-kit";
import { FRAME } from "../../../engine/camera";
import { newCanvas } from "../../../engine/paint";
import type { Hour } from "./hours";

/** So high over the horizon it is painted, in pixels of the picture. */
const HIGH = 1700,
  /** Painted at this share of the picture's size: it is soft. */
  SHARE = 0.5;
/** Where its four colors stand, from the top (0) to the horizon (1). */
const STOPS = [0, 0.52, 0.84, 1] as const;

const skyColor = ({ sky }: Hour, down: number): RGB => {
  const i = down < STOPS[1] ? 0 : down < STOPS[2] ? 1 : 2,
    k = clamp01((down - STOPS[i]) / (STOPS[i + 1] - STOPS[i]));
  return mix(hex(sky[i]), hex(sky[i + 1]), k * k * (3 - 2 * k));
};
function drawStars(c: CanvasRenderingContext2D, hour: Hour) {
  const r = rng(77);
  for (let i = 0; i < 420; i++) {
    const x = r() * FRAME.width,
      y = r() ** 1.25 * HIGH * 0.93,
      big = r() ** 6,
      dim = 1 - (y / HIGH) ** 3,
      size = 0.9 + big * 2.6;
    c.fillStyle = css(
      mix([255, 255, 255], r() < 0.3 ? [255, 222, 190] : [190, 214, 255], 0.6),
      hour.stars * dim * (0.28 + 0.6 * r() + big * 0.3),
    );
    c.beginPath();
    c.arc(x, y, size, 0, 7);
    c.fill();
    if (big < 0.45) continue;
    // The few large ones have a soft ring of their own light.
    const g = c.createRadialGradient(x, y, 0, x, y, size * 6);
    g.addColorStop(0, `rgba(200,220,255,${0.4 * hour.stars * dim})`);
    g.addColorStop(1, "rgba(200,220,255,0)");
    c.fillStyle = g;
    c.fillRect(x - size * 6, y - size * 6, size * 12, size * 12);
  }
}
export function paintSky(hour: Hour) {
  const { canvas, c } = newCanvas(FRAME.width * SHARE, HIGH * SHARE);
  texture(c, 0, 0, canvas.width, canvas.height, 1, (x, y): RGB => {
    const down = y / canvas.height,
      // Long, thin banks of cloud that lie flatter toward the horizon.
      puff = fbm(x / 150, y / (62 - down * 40), 91, 5),
      there = clamp01((puff - 0.47) * 3.4) * (0.2 + 0.8 * down) * 0.6;
    return mix(skyColor(hour, down), hex(hour.cloud), there);
  });
  c.scale(SHARE, SHARE);
  if (hour.stars > 0.01) drawStars(c, hour);
  return canvas;
}
/** The same stars, upside down in the ice under the horizon. */
export function drawSkyInIce(
  c: CanvasRenderingContext2D,
  art: HTMLCanvasElement,
  horizon: number,
  much: number,
) {
  c.save();
  c.globalAlpha = much;
  c.translate(0, horizon);
  c.scale(1, -1);
  c.drawImage(art, 0, -HIGH, FRAME.width, HIGH);
  c.restore();
}
/** Below the horizon goes on what the sky is there. */
export function drawSky(
  c: CanvasRenderingContext2D,
  art: HTMLCanvasElement,
  horizon: number,
  hour: Hour,
) {
  c.fillStyle = hour.sky[3];
  c.fillRect(0, 0, FRAME.width, FRAME.height);
  if (horizon > 0) c.drawImage(art, 0, horizon - HIGH, FRAME.width, HIGH);
}
