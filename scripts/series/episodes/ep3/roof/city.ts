/**
 * The city round the roof: five rows of houses, each further, paler and
 * lower in detail, and the sky. A row is two paintings, the houses and their
 * windows' light, so that a row can go dark by itself.
 */
import {
  clamp01,
  css,
  fbm,
  hash01,
  hex,
  mix,
  rng,
  texture,
  type RGB,
} from "../../../../../apps/client/src/lobby-dens/paint-kit";
import { FRAME } from "../../../engine/camera";
import { newCanvas } from "../../../engine/paint";
import type { Pen } from "../../ep2/kitchen/materials";
import { CM, painted } from "../../ep2/kitchen/surfaces";
import { CITY_ROWS } from "./night";

export interface RowArt {
  houses: HTMLCanvasElement;
  windows: HTMLCanvasElement;
  /** The haze of the morning over them, a warm edge low on one side. */
  morning: HTMLCanvasElement;
}
/** How a row stands: its distance behind the parapet, and its houses, cm. */
export interface RowPlan {
  /** Units past the roof's edge. */
  away: number;
  wide: number;
  tall: readonly [number, number];
  story: number;
  /** 0 near and dark to 1 in the haze. */
  haze: number;
}
/** Nearest first, as in Night.rows. */
export const ROWS: readonly RowPlan[] = [
  { away: 9, wide: 520, tall: [-260, -40], story: 62, haze: 0.06 },
  { away: 15, wide: 430, tall: [60, 420], story: 50, haze: 0.22 },
  { away: 24, wide: 440, tall: [260, 860], story: 48, haze: 0.42 },
  { away: 36, wide: 470, tall: [460, 1250], story: 50, haze: 0.64 },
  { away: 52, wide: 520, tall: [560, 1500], story: 58, haze: 0.84 },
];
if (ROWS.length !== CITY_ROWS)
  throw new Error(`City: ${ROWS.length} rows drawn, ${CITY_ROWS} switches`);
/** Every row's painting, from its foot to its sky, in units. */
export const ROW_FOOT = -26,
  ROW_TOP = 16;
/** A further row has to be wider to fill the same picture. */
export const rowWide = (plan: RowPlan) => 26 + (plan.away + 16) * 1.5;
/** Pixels across any row: a further one is seen smaller. */
const ACROSS = 5900;
const H = (ROW_TOP - ROW_FOOT) * CM,
  ZERO = ROW_TOP * CM;

const HAZE = hex("#4a3a72"),
  STREET = hex("#8a4a7e");
const WINDOW_COLORS = ["#ffcf8a", "#ffdca6", "#cfe2ff", "#86b4ff", "#ff9ad0"];

interface House {
  x: number;
  w: number;
  top: number;
  seed: number;
}
function housesOf(plan: RowPlan, seed: number): House[] {
  const r = rng(seed),
    list: House[] = [],
    end = rowWide(plan) * CM;
  for (let x = -r() * plan.wide; x < end;) {
    const w = plan.wide * (0.55 + r() * 0.9),
      [low, high] = plan.tall;
    list.push({
      x,
      w,
      top: ZERO - (low + (high - low) * r() ** 1.4),
      seed: Math.floor(r() * 1e6),
    });
    x += w - 2;
  }
  return list;
}

/** A tank on stilts or a mast on a flat roof. */
function onRoof(c: Pen, it: House, r: () => number, tone: string) {
  c.fillStyle = c.strokeStyle = tone;
  const x = it.x + it.w * (0.25 + r() * 0.5);
  if (r() < 0.45) {
    const s = 34 + r() * 22;
    c.fillRect(x - s / 2, it.top - s * 1.75, s, s);
    c.beginPath();
    c.moveTo(x - s * 0.58, it.top - s * 1.75);
    c.lineTo(x, it.top - s * 2.2);
    c.lineTo(x + s * 0.58, it.top - s * 1.75);
    c.fill();
    c.lineWidth = 3;
    c.beginPath();
    for (const d of [-0.42, 0, 0.42]) {
      c.moveTo(x + d * s, it.top - s * 0.78);
      c.lineTo(x + d * s * 1.1, it.top);
    }
    c.stroke();
  } else if (r() < 0.6) {
    c.lineWidth = 3;
    c.beginPath();
    c.moveTo(x, it.top);
    c.lineTo(x, it.top - 130);
    for (const k of [70, 95]) {
      c.moveTo(x - 16, it.top - k);
      c.lineTo(x + 16, it.top - k);
    }
    c.stroke();
  } else c.fillRect(x - 40, it.top - 34, 80, 35);
}

/** Every window of a house: its box, and what is lit in it, if anything. */
function* windowsOf(it: House, plan: RowPlan) {
  const step = plan.story,
    across = Math.max(2, Math.floor((it.w - 24) / (step * 0.82))),
    gap = (it.w - 24) / across;
  for (let row = 0; it.top + 26 + row * step < ZERO + 2100; row++)
    for (let i = 0; i < across; i++) {
      const lit = hash01(it.seed + i * 7, row * 13 + (i >> 1));
      yield {
        x: it.x + 12 + i * gap + gap * 0.2,
        y: it.top + 26 + row * step,
        w: gap * 0.6,
        h: step * 0.56,
        color:
          lit < 0.36
            ? WINDOW_COLORS[
                Math.floor(hash01(it.seed, row * 31 + i) * WINDOW_COLORS.length)
              ]
            : null,
        strength: 0.55 + 0.45 * hash01(row, it.seed + i),
      };
    }
}

const MORNING = { haze: "#b3a7c4", low: "#d9b9bf", sun: "#ffc9a0" } as const;
/** The furthest are nearly the sky's own gray; the nearest keep their windows. */
function paintMorning(
  built: HTMLCanvasElement,
  houses: readonly House[],
  plan: RowPlan,
  W: number,
  dense: number,
) {
  const thick = 0.46 + plan.haze * 0.44;
  return painted(W, H, dense / 2, (c) => {
    const air = c.createLinearGradient(0, ZERO - 1200, 0, ZERO + 500);
    air.addColorStop(0, css(hex(MORNING.haze), thick));
    air.addColorStop(1, css(hex(MORNING.low), Math.min(1, thick + 0.12)));
    c.fillStyle = air;
    c.fillRect(0, 0, W, H);
    // Only where something is built, their tanks and masts too.
    c.globalCompositeOperation = "destination-in";
    c.drawImage(built, 0, 0, W, H);
    c.globalCompositeOperation = "source-over";
    for (const it of houses) {
      // The sun is low on the right: a thin warm edge, and the cornice.
      const edge = Math.max(7, it.w * 0.028);
      c.fillStyle = css(hex(MORNING.sun), 0.85 - plan.haze * 0.4);
      c.fillRect(it.x + it.w - edge - 2, it.top, edge, H);
      c.fillRect(it.x + it.w * 0.6, it.top - 7, it.w * 0.4, 4);
    }
  });
}

export function paintRow(plan: RowPlan, seed: number): RowArt {
  const houses = housesOf(plan, seed),
    W = rowWide(plan) * CM,
    dense = ACROSS / W;
  const near = 1 - plan.haze;
  const base = (it: House): RGB =>
    mix(mix(hex("#2c2347"), hex("#3b2b52"), hash01(it.seed)), HAZE, plan.haze);
  const built = painted(W, H, dense, (c) => {
    for (const it of houses) {
      const r = rng(it.seed + 5),
        color = base(it);
      onRoof(c, it, r, css(mix(color, [14, 10, 30], 0.35 * near)));
      c.fillStyle = css(color);
      c.fillRect(it.x, it.top, it.w, H);
      // Bands and a cornice; the side away from the signs is darker.
      c.fillStyle = css(mix(color, [10, 6, 24], 0.42 * near), 0.8);
      c.fillRect(it.x + it.w - it.w * 0.07, it.top, it.w * 0.07, H);
      c.fillStyle = css(mix(color, [210, 190, 255], 0.24 * near));
      c.fillRect(it.x - 5, it.top - 7, it.w + 10, 10);
      c.fillStyle = css([8, 4, 20], 0.35 * near);
      c.fillRect(it.x, it.top + 3, it.w, 6);
      for (const it2 of windowsOf(it, plan)) {
        c.fillStyle = css(mix(color, [18, 14, 44], 0.55 * near + 0.1));
        c.fillRect(it2.x, it2.y, it2.w, it2.h);
        c.fillStyle = css(mix(color, [190, 180, 240], 0.25 * near));
        c.fillRect(it2.x - 2, it2.y + it2.h, it2.w + 4, 3);
      }
    }
    // Their feet sink into the street's haze.
    c.globalCompositeOperation = "source-atop";
    const fog = c.createLinearGradient(0, ZERO - 500, 0, ZERO + 1700);
    fog.addColorStop(0, css(HAZE, 0));
    fog.addColorStop(0.55, css(mix(HAZE, STREET, 0.5), 0.45));
    fog.addColorStop(1, css(mix(HAZE, STREET, 0.7), 0.85));
    c.fillStyle = fog;
    c.fillRect(0, 0, W, H);
  });
  return {
    houses: built,
    morning: paintMorning(built, houses, plan, W, dense),
    windows: painted(W, H, dense, (c) => {
      for (const it of houses)
        for (const { x, y, w, h, color, strength } of windowsOf(it, plan)) {
          if (!color) continue;
          const deep = clamp01((y - ZERO) / 1700),
            k = strength * (1 - plan.haze * 0.45) * (1 - deep * 0.8);
          c.fillStyle = css(hex(color), k * 0.9);
          c.fillRect(x, y, w, h);
          c.fillStyle = css(mix(hex(color), [255, 255, 255], 0.5), k * 0.5);
          c.fillRect(x, y, w, h * 0.35);
          // A sash.
          c.fillStyle = `rgba(30,18,50,${0.5 * near})`;
          c.fillRect(x + w / 2 - 1.2, y, 2.4, h);
        }
    }),
  };
}

export interface SkyArt {
  night: HTMLCanvasElement;
  dawn: HTMLCanvasElement;
}
/** The sky is endless: it doesn't slide, it only stands on the horizon. */
export function paintSky(): SkyArt {
  const paint = (top: string, low: string, cloud: string, thick: number) => {
    const { canvas, c } = newCanvas(FRAME.width / 2, FRAME.height / 2);
    texture(c, 0, 0, canvas.width, canvas.height, 2, (x, y): RGB => {
      const down = y / canvas.height,
        puff = fbm(x / 170, y / 46, 91, 4);
      return mix(
        mix(hex(top), hex(low), down ** 1.35),
        hex(cloud),
        clamp01((puff - 0.44) * 3) * thick * (0.35 + down * 0.65),
      );
    });
    return canvas;
  };
  return {
    night: paint("#0d0a22", "#5a2c6c", "#7a4688", 0.6),
    dawn: paint("#7f9ac8", "#ffd2b8", "#fff0ea", 0.75),
  };
}
/** The night's sky, turned to morning by `dawn`; the city's glow by `lit`. */
export function drawSky(
  c: CanvasRenderingContext2D,
  sky: SkyArt,
  from: { x: number; y: number },
  { dawn, lit }: { dawn: number; lit: number },
) {
  // Every other tile is mirrored, so that no seam shows in a pan.
  const lay = (art: HTMLCanvasElement) => {
    const { width, height } = FRAME,
      top = from.y - height * 0.8,
      left = from.x - width / 2;
    for (let i = Math.floor(-left / width); left + i * width < width; i++) {
      c.save();
      c.translate(left + (i + (i & 1)) * width, top);
      if (i & 1) c.scale(-1, 1);
      c.drawImage(art, 0, 0, width, height);
      c.restore();
    }
  };
  c.save();
  c.fillStyle = "#0d0a22";
  c.fillRect(0, 0, FRAME.width, FRAME.height);
  lay(sky.night);
  c.fillStyle = `rgba(6,7,20,${0.72 * (1 - lit)})`;
  c.fillRect(0, 0, FRAME.width, FRAME.height);
  c.globalAlpha = dawn;
  // Between two walls one sees the haze under the houses.
  c.fillStyle = MORNING.low;
  c.fillRect(0, 0, FRAME.width, FRAME.height);
  lay(sky.dawn);
  c.restore();
}
