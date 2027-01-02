/**
 * What is lit in a modeled Spire zone's sky: its lanterns and windows. The
 * dusk is a tint on the whole picture, which would put them out as the floors
 * go up; so each gets back, as light, what the tint takes from it. Still: a
 * lantern does not flicker.
 */
import type { Vec } from "@arena/shared";
import type { SpirePiece } from "../spire-court-art";

/** One of them: its middle and how far its own paper or glass reaches (world px). */
export interface SkyLamp extends Vec {
  r: number;
}

/** Lanterns on a cord that sags between two posts: round this middle, so far
 * apart, the lowest in the middle. */
export const strung = (
  x: number,
  y: number,
  apart: number,
  many: number,
): SkyLamp[] =>
  Array.from({ length: many }, (_, i) => {
    const off = i - (many - 1) / 2;
    return {
      x: x + off * apart,
      y: y - 15 * ((2 * off) / many) ** 2,
      r: 8,
    };
  });

/** Candlelight (0–255). */
const CANDLE = [255, 188, 112] as const;
/** Half the glow's width (world px), and how much of that is the lamp itself. */
const HALF = 16,
  BODY = 0.4;

/** The one glow they all show, white: each is tinted. */
export const LAMP_PIECE: SpirePiece = {
  name: "lamp",
  x: 0,
  y: 0,
  w: HALF * 2,
  h: HALF * 2,
  paint: (c) => {
    const g = c.createRadialGradient(HALF, HALF, 0, HALF, HALF, HALF);
    g.addColorStop(0, "rgba(255,255,255,1)");
    g.addColorStop(BODY * 0.7, "rgba(255,255,255,0.9)");
    g.addColorStop(BODY * 1.15, "rgba(255,255,255,0.26)");
    g.addColorStop(0.7, "rgba(255,255,255,0.08)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    c.fillStyle = g;
    c.fillRect(0, 0, HALF * 2, HALF * 2);
  },
};

/** How large the glow is drawn for this lamp. */
export const lampScale = ({ r }: SkyLamp) => r / (HALF * BODY);

/** The light a tint (0xrrggbb) takes from a candle: none by day. */
export const lampLight = (tint: number) =>
  CANDLE.reduce((rgb, full, i) => {
    const kept = (tint >> (16 - 8 * i)) & 255;
    return (rgb << 8) | Math.round((full * (255 - kept)) / 255);
  }, 0);
