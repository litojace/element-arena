/**
 * The close-up's painted scene on the screen: the view fitted to it
 * (scene-frame.ts), the near stones, jetty and lilies stood at its edges,
 * put together once per screen size and hour into one canvas; and what
 * moves of it, drawn over: clouds behind the hills, the water's shimmer,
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
  VIEW,
  nearScale,
  viewFit,
} from "./scene-frame";
import { glow, type Scene } from "./scene";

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

export function createBackdrop() {
  /** Land, water and near things as one picture; its sky see-through. */
  let still: HTMLCanvasElement | null = null,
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
   * pictures laid on a canvas, nothing painted. Called as fishing starts,
   * so a fight finds it done.
   */
  function prepare(s: Pick<Scene, "w" | "h" | "ratio" | "night">) {
    const { w, h, ratio } = s,
      night = Math.round(s.night * 4) / 4,
      want = `${w}x${h}@${ratio}:${night}`;
    if (still && key === want) return;
    const cv = (still ??= document.createElement("canvas"));
    cv.width = Math.ceil(w * ratio);
    cv.height = Math.ceil(h * ratio);
    const g = canvas2d(cv, "the fishing close-up"),
      { k, x, y } = viewFit(w, h),
      nk = nearScale(w, h);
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
    both(
      night,
      (t) => {
        for (const [lx, ly, ls, id] of LILIES)
          piece(
            g,
            id,
            t,
            lx * w,
            ly * h + (PIECES[id].h / 2) * ls * nk,
            ls * nk,
          );
        piece(g, "jetty", t, w * 0.775, h + 26 * nk, nk);
        const st = PIECES.stones.w * nk;
        // Heaped to the right as painted; turned over for the left corner.
        piece(g, "stones", t, st * 0.36, h + 40 * nk, nk, true);
        piece(g, "stones", t, w - st * 0.32, h + 40 * nk, nk);
      },
      g,
    );
    key = want;
  }

  return {
    prepare,
    draw(g: CanvasRenderingContext2D, s: Scene) {
      prepare(s);
      const { w, h, time, night, low, calm } = s,
        hz = h * HORIZON,
        { k, x, y } = viewFit(w, h),
        a = g.globalAlpha;
      // ---- the sky, its sun or moon, its clouds: behind the land ----
      both(
        night,
        (t) => {
          const sky = fightPicture(`sky-${t}`);
          if (sky) g.drawImage(sky, x - 6, y - 6, VIEW.w * k + 12, HY * k + 12);
          else {
            g.fillStyle = t === "day" ? "#93cbef" : "#1c3168";
            g.fillRect(-6, -6, w + 12, hz + 12);
          }
        },
        g,
      );
      const lx = w * LIGHT.x,
        ly = h * LIGHT.y,
        r = Math.min(w, h) * 0.034;
      if (night < 1) {
        g.globalAlpha = a * (1 - night) * 0.95;
        glow(g, "255,248,214", lx, ly, r * 11, r * 9);
        glow(g, "255,253,240", lx, ly, r * 3);
      }
      if (night > 0) {
        g.globalAlpha = a * night * 0.55;
        glow(g, "190,208,255", lx, ly, r * 7);
        g.globalAlpha = a * night;
        moon(g, lx, ly, r);
      }
      const cw = PIECES.clouds.w * k * 1.1,
        ch = PIECES.clouds.h * k * 1.1,
        drift = low || calm ? 0.35 * cw : (time * 3.2 * k) % cw;
      g.globalAlpha = a * (1 - night * 0.72);
      both(
        night,
        (t) => {
          const img = fightPicture(`clouds-${t}`);
          if (img)
            for (let cx = drift - cw; cx < w; cx += cw)
              g.drawImage(img, cx, y + 6 * k, cw, ch);
        },
        g,
      );
      g.globalAlpha = a;
      if (!still) return;
      g.drawImage(still, -4, -4, w + 8, h + 8);
      if (!low) shimmer(g, still, s);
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
      if (still) still.width = still.height = 0;
      still = null;
      key = "";
    },
  };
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

/**
 * The far bank's reflection stirring: rows of the still water drawn again a
 * little to one side, wider apart and further aside the nearer they are.
 */
function shimmer(
  g: CanvasRenderingContext2D,
  still: HTMLCanvasElement,
  { w, h, time, ratio, calm }: Scene,
) {
  const hz = h * HORIZON + 7 * viewFit(w, h).k * 3,
    deep = h * 0.3,
    rows = 22,
    much = calm ? 0.35 : 1;
  for (let i = 0; i < rows; i++) {
    const a = i / rows,
      b = (i + 1) / rows,
      y0 = hz + deep * a * a,
      y1 = hz + deep * b * b,
      // Nothing at either end of the stretch, so no seam shows.
      ease = Math.sin(Math.PI * Math.min(1, a + 0.06)),
      off =
        (Math.sin(time * 1.5 + i * 1.1) + Math.sin(time * 0.83 - i * 0.7)) *
        (0.5 + a * 1.9) *
        ease *
        much;
    g.drawImage(
      still,
      0,
      y0 * ratio,
      still.width,
      (y1 - y0 + 0.6) * ratio,
      off - 4,
      y0 * ((h + 8) / h) - 4,
      w + 8,
      (y1 - y0 + 0.6) * ((h + 8) / h),
    );
  }
}
