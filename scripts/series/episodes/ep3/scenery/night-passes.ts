/**
 * After shot 47: the night passes. We look up past the dark neon cat; the clouds
 * go, the moon crosses the sky, that turns gray and then pink, and the far
 * houses' windows come back row by row, and the cat last of all.
 */
import { FRAME } from "../../../engine/camera";
import { newCanvas } from "../../../engine/paint";
import { bump, ease, mix } from "../../../engine/time";
import { CAT_COMES_BACK, ROWS_COME_BACK } from "../plan/moments";
import { paintSign, paintTruss, paintUnlitSign, SPILL } from "../roof/neon";
import { drawThreads } from "../roof/rain";
import { SIGNS } from "../roof-map";
import { paintClouds, type CloudArt } from "./clouds";
import { paintFarHouses } from "./far-houses";
import type { Scenery } from "./scenery";

const SECONDS = 2.4;
interface Moon {
  x: number;
  y: number;
  r: number;
}
/** From beyond one edge of the picture to beyond the other, over the cat. */
const CROSSES = [-0.24, 0.86] as const;
const moonAt = (t: number): Moon => {
  const k = (t - CROSSES[0]) / (CROSSES[1] - CROSSES[0]);
  return {
    ...{ x: mix(-60, FRAME.width + 130, k), r: 92 },
    y: 440 - 190 * Math.sin(Math.PI * Math.min(1, Math.max(0, k))),
  };
};
/** Gray first, and then pink. */
const GRAYS = [0.69, 1.19] as const,
  PINKS = [1.09, 1.74] as const;
/** Its round panel, middle and half its width; seen from below, less tall. */
const CAT = { x: 452, y: 880, r: 385, flat: 0.95 } as const;
/** How far the banks slide, pixels a second: the nearer the faster. */
const SLIDES = { far: -150, near: -1250 } as const;
/** The near bank starts so much further right. */
const NEAR_STARTS = 190;

const moonOut = (t: number) => bump(t, CROSSES[0] - 0.2, CROSSES[1] + 0.1);

/** Over the night's sky and its clouds, so much of it. */
function drawDawn(c: CanvasRenderingContext2D, t: number) {
  const { width, height } = FRAME;
  for (const [k, top, low] of [
    [ease(t, ...GRAYS), "#56608a", "#98a0bd"],
    [ease(t, ...PINKS), "#8f8fc4", "#ffbfb4"],
  ] as const) {
    const light = c.createLinearGradient(0, 0, 0, height);
    light.addColorStop(0, top);
    light.addColorStop(1, low);
    c.save();
    // (The far bank still shows through.)
    c.globalAlpha = 0.84 * k;
    c.fillStyle = light;
    c.fillRect(0, 0, width, height);
    c.restore();
  }
}

function drawSky(c: CanvasRenderingContext2D, { x, y, r }: Moon, out: number) {
  const { width, height } = FRAME,
    sky = c.createLinearGradient(0, 0, 0, height);
  sky.addColorStop(0, "#0a0c22");
  sky.addColorStop(1, "#232a55");
  c.fillStyle = sky;
  c.fillRect(0, 0, width, height);
  const halo = c.createRadialGradient(x, y, r * 0.8, x, y, r * 7);
  halo.addColorStop(0, `rgba(190,205,255,${0.2 + 0.38 * out})`);
  halo.addColorStop(0.3, `rgba(130,150,225,${0.1 + 0.16 * out})`);
  halo.addColorStop(1, "rgba(100,120,210,0)");
  c.fillStyle = halo;
  c.fillRect(0, 0, width, height);
}
function drawMoon(c: CanvasRenderingContext2D, { x, y, r }: Moon) {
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
  { dark, moonlit, from, wide, high }: CloudArt,
  slid: number,
  moon: Moon,
  out: number,
) {
  c.drawImage(dark, from + slid, 0, wide, high);
  const { canvas, c: lit } = newCanvas(FRAME.width, FRAME.height);
  lit.drawImage(moonlit, from + slid, 0, wide, high);
  const near = lit.createRadialGradient(
    ...[moon.x, moon.y, 0],
    ...([moon.x, moon.y, 900] as [number, number, number]),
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
  MOONLIT = 0.52,
  BY_DAY = 0.72;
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
  return {
    ...{ dark: dim(UNLIT), moonlit: dim(MOONLIT), morning: dim(BY_DAY) },
    light: paintSign("cat").light,
  };
}
/** The cat's tubes, `power` of their light, where the sign has them. */
function drawTubes(
  c: CanvasRenderingContext2D,
  light: HTMLCanvasElement,
  power: number,
) {
  // (Its light is painted with the room it spills into.)
  const k = 1 + (2 * SPILL) / SIGNS.cat.wide,
    wide = CAT.r * k,
    high = CAT.r * CAT.flat * k;
  c.save();
  c.globalAlpha = power;
  c.globalCompositeOperation = "lighter";
  c.drawImage(light, CAT.x - wide, CAT.y - high, wide * 2, high * 2);
  c.restore();
}
/** The moon runs along the panel's rim, on its side. */
function drawRim(c: CanvasRenderingContext2D, moon: Moon, out: number) {
  const { x, y, r, flat } = CAT,
    light = c.createRadialGradient(
      ...([moon.x, moon.y, 0, moon.x, moon.y, r * 2.3] as const),
    );
  light.addColorStop(0, `rgba(225,234,255,${0.95 * out})`);
  light.addColorStop(0.75, "rgba(170,185,245,0)");
  c.save();
  c.strokeStyle = light;
  c.lineWidth = 6;
  c.beginPath();
  c.ellipse(x, y, r - 5, (r - 5) * flat, 0, 0, 7);
  c.stroke();
  c.restore();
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
        ...{ puff: 430, thick: 1.12, ends: 1110, from: -NEAR_STARTS },
      }),
      cat = paintCat(),
      houses = paintFarHouses();
    return (c, t) => {
      const moon = moonAt(t),
        out = moonOut(t),
        dawn = ease(t, GRAYS[0], PINKS[1]);
      drawSky(c, moon, out);
      drawMoon(c, moon);
      drawClouds(c, far, SLIDES.far * t, moon, out);
      drawClouds(c, near, NEAR_STARTS + SLIDES.near * t, moon, out);
      drawDawn(c, t);
      houses(c, {
        dawn,
        rows: ROWS_COME_BACK.map((at) => ease(t, at, at + 0.09)),
      });
      c.drawImage(cat.dark, 0, 0);
      for (const [art, much] of [
        [cat.moonlit, out],
        [cat.morning, dawn],
      ] as const) {
        c.save();
        c.globalAlpha = much;
        c.drawImage(art, 0, 0);
        c.restore();
      }
      drawTubes(
        c,
        cat.light,
        0.85 * ease(t, CAT_COMES_BACK, CAT_COMES_BACK + 0.12),
      );
      drawRim(c, moon, out);
      drawThreads(c, t, 0.5 * (1 - ease(t, 0, 0.8)));
    };
  },
};
