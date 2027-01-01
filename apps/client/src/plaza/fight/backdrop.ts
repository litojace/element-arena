/**
 * The close-up's modeled scene on the screen: the view fitted to it
 * (scene-frame.ts), land and still water put together once per screen size
 * and hour into one canvas; and what is laid over it: clouds behind the
 * hills, the water's shimmer, the lilies, the jetty and stones at your feet,
 * the cattails.
 */
import { canvas2d } from "../../app/canvas2d";
import { fightPicture, type Time } from "./fight-pictures";
import { PIECES, type PieceId } from "./pieces";
import {
  HORIZON,
  HY,
  LAND_FOOT,
  LIGHT,
  SPARE,
  VIEW,
  nearScale,
  viewFit,
  waterRow,
} from "./scene-frame";
import { glow, type Scene } from "./scene";
import { swell } from "../../water/swell";
import { waterClock } from "../../water/water-marks";

/** A lily: its place in shares of the screen, its size, which one. */
export const LILIES = [
  [0.105, 0.43, 0.42, "lily"],
  [0.165, 0.465, 0.3, "pad"],
  [0.875, 0.4, 0.4, "pad"],
  [0.935, 0.435, 0.3, "lily"],
  [0.225, 0.93, 1.0, "pad"],
  [0.075, 0.68, 0.86, "lily"],
  [0.925, 0.62, 0.8, "lily"],
] as const satisfies readonly (readonly [number, number, number, PieceId])[];

/** The cattails: which side, how far in, size, turned over. */
const REEDS = [
  { side: 0, in: 0.02, k: 0.98, flip: false },
  { side: 0, in: 0.17, k: 0.62, flip: true },
  { side: 1, in: 0.02, k: 1.02, flip: true },
  { side: 1, in: 0.15, k: 0.66, flip: false },
] as const;

/** The steps night comes on in: small enough not to be seen as steps. */
const HOURS = 16;

export function createBackdrop() {
  /** Land, water and near things as one picture; its sky see-through. */
  let still: HTMLCanvasElement | null = null,
    /** The sky with its sun's light or its moon, as wide. */
    sky: HTMLCanvasElement | null = null,
    key = "";

  /** Draw `name` by day and, over it, by night as far as it is night. */
  function both(
    night: number,
    draw: (time: Time) => void,
    g: CanvasRenderingContext2D,
  ) {
    const a = g.globalAlpha;
    if (night < 1) draw("day");
    if (night > 0) {
      g.globalAlpha = a * night;
      draw("night");
      g.globalAlpha = a;
    }
  }
  /** One near piece, its foot (or middle) at x, `k` of its size. */
  function piece(
    g: CanvasRenderingContext2D,
    id: PieceId,
    time: Time,
    x: number,
    y: number,
    k: number,
    flip = false,
  ) {
    const img = fightPicture(`${id}-${time}`);
    if (!img) return;
    const { w, h } = PIECES[id];
    g.save();
    g.translate(x, y);
    g.scale(flip ? -k : k, k);
    g.drawImage(img, -w / 2, -h, w, h);
    g.restore();
  }

  /**
   * Put the still scene together for this screen and hour, if it isn't yet:
   * pictures laid on a canvas, nothing drawn. Called as fishing starts,
   * so a fight finds it done. Both canvases hold the very pixels a frame
   * shows, `SPARE` past each edge, so a frame copies and never rescales.
   */
  function prepare(s: Pick<Scene, "w" | "h" | "ratio" | "night">) {
    const { ratio } = s,
      w = s.w + SPARE * 2,
      h = s.h + SPARE * 2,
      night = Math.round(s.night * HOURS) / HOURS,
      want = `${w}x${h}@${ratio}:${night}`;
    if (still && key === want) return;
    paintSky((sky ??= document.createElement("canvas")), w, h, ratio, night);
    const cv = (still ??= document.createElement("canvas"));
    cv.width = Math.ceil(w * ratio);
    cv.height = Math.ceil(h * ratio);
    const g = canvas2d(cv, "the fishing close-up"),
      { k, x, y } = viewFit(w, h);
    g.scale(ratio, ratio);
    g.imageSmoothingQuality = "high";
    // Under the pictures, in case one didn't load: water, never a hole.
    g.fillStyle = night > 0.5 ? "#17386e" : "#2b86b0";
    g.fillRect(0, h * HORIZON, w, h);
    both(
      night,
      (t) => {
        const water = fightPicture(`water-${t}`),
          land = fightPicture(`land-${t}`);
        if (water)
          g.drawImage(water, x, y + HY * k, VIEW.w * k, (VIEW.h - HY) * k + 1);
        if (land) g.drawImage(land, x, y, VIEW.w * k, (HY + LAND_FOOT) * k);
      },
      g,
    );
    vignette(g, w, h);
    key = want;
  }

  /** The sky for this hour, the sun's light or the moon in it. */
  function paintSky(
    cv: HTMLCanvasElement,
    w: number,
    h: number,
    ratio: number,
    night: number,
  ) {
    const { k, x, y } = viewFit(w, h),
      tall = h * HORIZON + 2;
    cv.width = Math.ceil(w * ratio);
    cv.height = Math.ceil(tall * ratio);
    const g = canvas2d(cv, "the fishing close-up's sky");
    g.scale(ratio, ratio);
    g.imageSmoothingQuality = "high";
    both(
      night,
      (t) => {
        const img = fightPicture(`sky-${t}`);
        if (img) g.drawImage(img, x, y, VIEW.w * k, HY * k + 2);
        else {
          g.fillStyle = t === "day" ? "#93cbef" : "#1c3168";
          g.fillRect(0, 0, w, tall);
        }
      },
      g,
    );
    const lx = w * LIGHT.x,
      ly = h * LIGHT.y,
      r = Math.min(w, h) * 0.034;
    if (night < 1) {
      g.globalAlpha = (1 - night) * 0.95;
      glow(g, "255,248,214", lx, ly, r * 11, r * 9);
      glow(g, "255,253,240", lx, ly, r * 3);
    }
    if (night > 0) {
      g.globalAlpha = night * 0.55;
      glow(g, "190,208,255", lx, ly, r * 7);
      g.globalAlpha = night;
      moon(g, lx, ly, r);
    }
    g.globalAlpha = 1;
    vignette(g, w, h);
  }

  return {
    prepare,
    draw(g: CanvasRenderingContext2D, s: Scene) {
      prepare(s);
      const { w, h, time, night, low, calm, ratio } = s,
        { k, y } = viewFit(w, h),
        a = g.globalAlpha;
      // The sky, its clouds, then the land and water over them.
      const size = (cv: HTMLCanvasElement) =>
        [cv.width / ratio, cv.height / ratio] as const;
      if (sky) g.drawImage(sky, -SPARE, -SPARE, ...size(sky));
      const cw = PIECES.clouds.w * k * 1.1,
        ch = PIECES.clouds.h * k * 1.1,
        drift = low || calm ? 0.35 * cw : (time * 3.2 * k) % cw;
      // One hour's clouds go as the other's come: laid over each other, the
      // day's white would rim the night's dark ones.
      for (const [t, strong] of [
        ["day", 1 - night],
        ["night", night],
      ] as const) {
        const img = strong > 0 && fightPicture(`clouds-${t}`);
        if (!img) continue;
        g.globalAlpha = a * strong;
        for (let cx = drift - cw; cx < w; cx += cw)
          g.drawImage(img, cx, y + 6 * k, cw, ch);
      }
      g.globalAlpha = a;
      if (!still) return;
      // Down to where the moving water lies (fight-water.ts).
      const wide = still.width,
        tall = waterRow(s);
      g.imageSmoothingEnabled = false; // whole pixels: a plain copy
      g.drawImage(
        still,
        0,
        0,
        wide,
        tall,
        -SPARE,
        -SPARE,
        wide / ratio,
        tall / ratio,
      );
      g.imageSmoothingEnabled = true;
    },
    /** The still picture's water, from its pixel row `top` down, stirring
     * (still on Low). Laid pixel on pixel: `q` is scaled to
     * the screen's. */
    water(q: CanvasRenderingContext2D, s: Scene, top: number) {
      if (!still) return;
      q.save();
      q.scale(1 / s.ratio, 1 / s.ratio);
      q.translate(0, -top);
      q.imageSmoothingEnabled = false;
      if (s.low) q.drawImage(still, 0, 0);
      else refract(q, still, s);
      q.restore();
    },
    /** The lily pads, riding the swell (still on Low). */
    lilies(g: CanvasRenderingContext2D, s: Scene) {
      const { w, h, time, night, low, calm } = s,
        nk = nearScale(w, h);
      for (const [lx, ly, ls, id] of LILIES) {
        const x = lx * w,
          y = ly * h,
          t = waterClock(time, calm),
          up = low ? 0 : swell(x, y * 3, t),
          tip = low ? 0 : swell(x + 40, y * 3, t) - up;
        g.save();
        g.translate(x, y - up * 2.6 * ls * (calm ? 0.4 : 1));
        g.rotate(tip * 0.012);
        both(
          night,
          (hour) =>
            piece(g, id, hour, 0, (PIECES[id].h / 2) * ls * nk, ls * nk),
          g,
        );
        g.restore();
      }
    },
    /** The jetty and the bank's stones, over the water and its lilies. Each
     * goes from day to night by itself: all the night ones over all the
     * day ones, and the jetty's shows through the stone in front of it. */
    near(g: CanvasRenderingContext2D, s: Scene) {
      const { w, h, night } = s,
        nk = nearScale(w, h),
        side = PIECES.stones.w * 0.32 * nk;
      for (const [id, x, sunk] of [
        ["jetty", w * 0.775, 26],
        ["stones-left", side, 40],
        ["stones", w - side, 40],
      ] as const)
        both(night, (t) => piece(g, id, t, x, h + sunk * nk, nk), g);
    },
    /** The cattails at your feet, bending in the breeze (still on Low). */
    reeds(g: CanvasRenderingContext2D, s: Scene) {
      const { w, h, time, night, low, calm } = s,
        nk = nearScale(w, h);
      REEDS.forEach((r, i) => {
        const rx = r.side ? w - r.in * 900 * nk : r.in * 900 * nk,
          sway =
            low || calm
              ? 0
              : Math.sin(time * 0.9 + i * 1.7) * 0.014 +
                Math.sin(time * 0.37 + i) * 0.012;
        g.save();
        g.translate(rx, h + 12);
        g.rotate(sway);
        both(night, (t) => piece(g, "reeds", t, 0, 0, r.k * nk, r.flip), g);
        g.restore();
      });
    },
    /** Let the scene's canvas go (fishing is over). */
    release() {
      for (const cv of [still, sky]) if (cv) cv.width = cv.height = 0;
      still = sky = null;
      key = "";
    },
  };
}

/** A soft darkening toward the screen's corners, on what is painted. */
function vignette(g: CanvasRenderingContext2D, w: number, h: number) {
  const r = Math.hypot(w, h) / 2,
    vg = g.createRadialGradient(w / 2, h / 2, r * 0.62, w / 2, h / 2, r * 1.02);
  vg.addColorStop(0, "rgba(6,16,34,0)");
  vg.addColorStop(1, "rgba(6,16,34,.3)");
  g.save();
  g.globalCompositeOperation = "source-atop";
  g.fillStyle = vg;
  g.fillRect(0, 0, w, h);
  g.restore();
}

/** The moon: a pale disc, its seas, its shaded limb. */
function moon(g: CanvasRenderingContext2D, x: number, y: number, r: number) {
  g.fillStyle = "#f3efdc";
  g.beginPath();
  g.arc(x, y, r, 0, 7);
  g.fill();
  g.save();
  g.clip();
  g.fillStyle = "rgba(150,156,178,.42)";
  for (const [mx, my, mr] of [
    [-0.3, -0.25, 0.3],
    [0.22, -0.05, 0.22],
    [-0.1, 0.38, 0.26],
    [0.45, 0.42, 0.13],
    [0.3, -0.55, 0.12],
  ]) {
    g.beginPath();
    g.ellipse(x + mx * r, y + my * r, mr * r, mr * r * 0.85, 0.4, 0, 7);
    g.fill();
  }
  g.strokeStyle = "rgba(96,108,150,.3)";
  g.lineWidth = r * 0.34;
  g.beginPath();
  g.arc(x + r * 0.12, y - r * 0.1, r * 1.08, 0.1, 4.0);
  g.stroke();
  g.restore();
}

/** The still picture's row where the water starts to stir. */
const waterTop = ({ w, h, ratio }: Pick<Scene, "w" | "h" | "ratio">) =>
  Math.round((h * HORIZON + 21 * viewFit(w, h).k + SPARE) * ratio);

/**
 * The still picture, what its water mirrors bent by the swell: rows are laid
 * a little to one side, by the slope of the wave that lies there, the rest
 * as it is. Rows and waves pack closer toward the far bank.
 */
function refract(
  q: CanvasRenderingContext2D,
  still: HTMLCanvasElement,
  s: Scene,
) {
  const { h, time, ratio, calm } = s,
    first = waterTop(s),
    deep = h * 0.34 * ratio,
    rows = 24,
    t = waterClock(time, calm),
    much = calm ? 0.4 : 1,
    row = (a: number) => first + Math.round(deep * a ** 1.7),
    copy = (top: number, end: number, off: number) => {
      const w = still.width,
        tall = end - top;
      if (tall > 0) q.drawImage(still, 0, top, w, tall, off, top, w, tall);
    };
  copy(0, first, 0);
  for (let i = 0; i < rows; i++) {
    const a = i / rows,
      // Nothing at either end of the stretch, so no seam shows.
      ease = Math.sin(Math.PI * Math.min(1, a * 0.92 + 0.08)),
      far = 170 / (0.16 + a * 0.7),
      off =
        (swell(0, far, t) + swell(90, far * 1.7, t)) *
        (0.8 + a * 2.4) *
        ease *
        much;
    copy(row(a), row((i + 1) / rows), Math.round(off * ratio));
  }
  copy(row(1), still.height, 0);
}
