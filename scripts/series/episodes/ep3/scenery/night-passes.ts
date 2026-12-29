/**
 * Between shots 47 and 48: the night passes. We look up past the dark neon
 * cat; the rain ends, the clouds slide off the moon, and one drop gathers on
 * the cat's chin, shines and falls.
 */
import { FRAME } from "../../../engine/camera";
import { newCanvas } from "../../../engine/paint";
import { bump, clamp, ease } from "../../../engine/time";
import { paintTruss, paintUnlitSign } from "../roof/neon";
import { drawThreads } from "../roof/rain";
import { paintClouds, type CloudArt } from "./clouds";
import type { Scenery } from "./scenery";
import { DROP_FALLS_AT } from "../plan/moments";

const SECONDS = 1.6;
const MOON = { x: 838, y: 300, r: 92 } as const;
/** Its round panel, middle and half its width; seen from below, less tall. */
const CAT = { x: 452, y: 880, r: 385, flat: 0.95 } as const;
/** Its chin: this far under the panel's middle, a share of its half. */
const CHIN = 0.257 + 0.012;
/** How far the banks slide, pixels a second: the nearer the faster. */
const SLIDES = { far: -70, near: -430 } as const;
/** When the drop starts to gather, lets go, and how fast it falls. */
const DROP = { from: 0.2, falls: DROP_FALLS_AT, pull: 7600, r: 17 } as const;

const moonOut = (t: number) => ease(t, 0.35, 1.05);

function drawSky(c: CanvasRenderingContext2D, out: number) {
  const { width, height } = FRAME,
    sky = c.createLinearGradient(0, 0, 0, height);
  sky.addColorStop(0, "#0a0c22");
  sky.addColorStop(1, "#232a55");
  c.fillStyle = sky;
  c.fillRect(0, 0, width, height);
  const { x, y, r } = MOON,
    halo = c.createRadialGradient(x, y, r * 0.8, x, y, r * 7);
  halo.addColorStop(0, `rgba(190,205,255,${0.2 + 0.38 * out})`);
  halo.addColorStop(0.3, `rgba(130,150,225,${0.1 + 0.16 * out})`);
  halo.addColorStop(1, "rgba(100,120,210,0)");
  c.fillStyle = halo;
  c.fillRect(0, 0, width, height);
}
function drawMoon(c: CanvasRenderingContext2D) {
  const { x, y, r } = MOON;
  c.save();
  c.beginPath();
  c.arc(x, y, r, 0, 7);
  c.clip();
  const face = c.createRadialGradient(
    ...[x + r * 0.3, y - r * 0.35, r * 0.1],
    ...([x, y, r * 1.1] as [number, number, number]),
  );
  face.addColorStop(0, "#fffdf2");
  face.addColorStop(1, "#dfe0ee");
  c.fillStyle = face;
  c.fillRect(x - r, y - r, r * 2, r * 2);
  c.filter = "blur(3px)";
  c.fillStyle = "rgba(150,155,190,.4)";
  for (const [dx, dy, wide, high] of [
    [-0.35, -0.2, 0.3, 0.24],
    [0.1, 0.3, 0.36, 0.2],
    [0.42, -0.1, 0.16, 0.2],
    [-0.3, 0.45, 0.14, 0.1],
  ]) {
    c.beginPath();
    c.ellipse(x + dx * r, y + dy * r, wide * r, high * r, 0.3, 0, 7);
    c.fill();
  }
  c.restore();
}
/** A bank `slid` this far: dark, and lit round the moon. */
function drawClouds(
  c: CanvasRenderingContext2D,
  { dark, moonlit, wide, high }: CloudArt,
  slid: number,
  out: number,
) {
  c.drawImage(dark, slid, 0, wide, high);
  const { canvas, c: lit } = newCanvas(FRAME.width, FRAME.height);
  lit.drawImage(moonlit, slid, 0, wide, high);
  const near = lit.createRadialGradient(
    ...[MOON.x, MOON.y, 0],
    ...([MOON.x, MOON.y, 900] as [number, number, number]),
  );
  near.addColorStop(0, `rgba(0,0,0,${0.62 + 0.3 * out})`);
  near.addColorStop(0.3, `rgba(0,0,0,${0.24 + 0.24 * out})`);
  near.addColorStop(1, `rgba(0,0,0,${0.12 * out})`);
  lit.globalCompositeOperation = "destination-in";
  lit.fillStyle = near;
  lit.fillRect(0, 0, FRAME.width, FRAME.height);
  c.drawImage(canvas, 0, 0);
}

/** How much of its own color the sign shows, before the moon and under it. */
const UNLIT = 0.24,
  MOONLIT = 0.52;
/** The cat on its two legs, black against the sky. */
function paintCat() {
  const sign = paintUnlitSign("cat", 4),
    legs = paintTruss(720);
  const dim = (light: number) => {
    const { canvas, c } = newCanvas(FRAME.width, FRAME.height);
    c.filter = `brightness(${UNLIT})`;
    for (const side of [-1, 1]) {
      c.save();
      // They come toward us, and so apart.
      c.translate(CAT.x + side * CAT.r * 0.6, CAT.y + CAT.r * 0.6);
      c.rotate(-side * 0.055);
      c.drawImage(legs, -34, 0, 68, 1300);
      c.restore();
    }
    c.filter = `brightness(${light})`;
    const high = CAT.r * CAT.flat;
    c.drawImage(sign, CAT.x - CAT.r, CAT.y - high, CAT.r * 2, high * 2);
    return canvas;
  };
  return { dark: dim(UNLIT), moonlit: dim(MOONLIT) };
}
/** The moon runs along the panel's rim, on its side. */
function drawRim(c: CanvasRenderingContext2D, out: number) {
  const { x, y, r, flat } = CAT,
    light = c.createLinearGradient(x + r, y - r, x - r * 0.1, y + r * 0.3);
  light.addColorStop(0, `rgba(225,234,255,${0.25 + 0.7 * out})`);
  light.addColorStop(0.75, "rgba(170,185,245,0)");
  c.save();
  c.strokeStyle = light;
  c.lineWidth = 6;
  c.beginPath();
  c.ellipse(x, y, r - 5, (r - 5) * flat, 0, 0, 7);
  c.stroke();
  c.restore();
}

/** The drop: hangs from `from`, `long` its neck, `r` its round part. */
function drawDrop(
  c: CanvasRenderingContext2D,
  { x, top, long, r }: { x: number; top: number; long: number; r: number },
  shines: number,
) {
  const y = top + long;
  c.save();
  if (shines > 0) {
    const glow = c.createRadialGradient(x, y, 0, x, y, r * 6);
    glow.addColorStop(0, `rgba(205,222,255,${0.42 * shines})`);
    glow.addColorStop(0.35, `rgba(190,210,255,${0.13 * shines})`);
    glow.addColorStop(0.7, `rgba(180,205,255,${0.025 * shines})`);
    glow.addColorStop(1, "rgba(180,205,255,0)");
    c.fillStyle = glow;
    c.fillRect(x - r * 6, y - r * 6, r * 12, r * 12);
  }
  c.beginPath();
  c.moveTo(x, top);
  c.bezierCurveTo(x + r * 0.25, y - r * 1.1, x + r, y - r * 0.7, x + r, y);
  c.arc(x, y, r, 0, Math.PI);
  c.bezierCurveTo(x - r, y - r * 0.7, x - r * 0.25, y - r * 1.1, x, top);
  c.closePath();
  const water = c.createLinearGradient(x + r, y - r, x - r, y + r);
  water.addColorStop(0, "#f2f7ff");
  water.addColorStop(0.45, "#8fa6e6");
  water.addColorStop(1, "#3b4a8c");
  c.fillStyle = water;
  c.fill();
  c.strokeStyle = "#0c0f28";
  c.lineWidth = Math.min(2.4, r * 0.16);
  c.stroke();
  c.fillStyle = "rgba(255,255,255,.95)";
  c.beginPath();
  c.ellipse(x + r * 0.34, y - r * 0.3, r * 0.2, r * 0.36, 0.5, 0, 7);
  c.fill();
  if (shines > 0) drawGlint(c, x + r * 0.34, y - r * 0.3, r * 1.9, shines);
  c.restore();
}
/** A small star of light, four thin points. */
function drawGlint(
  c: CanvasRenderingContext2D,
  ...[x, y, reach, k]: [number, number, number, number]
) {
  const long = reach * k,
    thin = reach * 0.07;
  c.fillStyle = `rgba(255,255,255,${0.9 * k})`;
  c.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4,
      far = i % 2 ? thin : long;
    c.lineTo(x + Math.cos(a) * far, y + Math.sin(a) * far);
  }
  c.closePath();
  c.fill();
}
function drawFallingDrop(c: CanvasRenderingContext2D, t: number) {
  const chin = CAT.y + CAT.r * CAT.flat * CHIN,
    grown = ease(t, DROP.from, DROP.falls - 0.06);
  if (grown <= 0) return;
  const r = DROP.r * (0.25 + 0.75 * grown),
    fell = (DROP.pull / 2) * clamp(t - DROP.falls, 0, SECONDS) ** 2,
    // Heavy at last, it draws its neck out, then it is round again.
    neck = r * (1.1 + 0.9 * bump(t, DROP.falls - 0.16, DROP.falls + 0.1));
  drawDrop(
    c,
    { x: CAT.x, top: chin + fell, long: neck, r },
    ease(t, 0.7, 1) * (1 - ease(t, 1.2, 1.4)),
  );
}

export const THE_NIGHT_PASSES: Scenery = {
  key: "the-night-passes",
  seconds: SECONDS,
  async opens() {
    const { width, height } = FRAME,
      far = paintClouds({
        ...{ wide: width + 200, high: height, seed: 31 },
        ...{ puff: 330, thick: 0.28 },
      }),
      near = paintClouds({
        ...{ wide: width + 900, high: height, seed: 77 },
        ...{ puff: 430, thick: 1.12, ends: 1190 },
      }),
      cat = paintCat();
    return (c, t) => {
      const out = moonOut(t);
      drawSky(c, out);
      drawMoon(c);
      drawClouds(c, far, SLIDES.far * t, out);
      drawClouds(c, near, SLIDES.near * t, out);
      c.drawImage(cat.dark, 0, 0);
      c.save();
      c.globalAlpha = out;
      c.drawImage(cat.moonlit, 0, 0);
      c.restore();
      drawRim(c, out);
      drawFallingDrop(c, t);
      drawThreads(c, t, 0.5 * (1 - ease(t, 0, 0.75)));
    };
  },
};
