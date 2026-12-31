/**
 * The room's light: a small picture of how bright each place is, laid over
 * the finished scene. Lights add up; where none reach, it is dark.
 */
import { endThings } from "./watched-layers";
import { FRAME, lookThrough, type View } from "./camera";
import type { FlameLight, LitFlame } from "./flame-light";
import { newCanvas } from "./paint";

export type Rgb = readonly [number, number, number];
export interface Light {
  x: number;
  y: number;
  /** How far it reaches, and how much flatter than round. */
  reach: number;
  flat?: number;
  color: Rgb;
  /** 0 (out) to 1. */
  power: number;
}
const rgba = (color: Rgb, k: number) =>
  `rgba(${color.map((v) => Math.round(v * 255)).join(",")},${k})`;
/** The light falls off softly: full, half at 45% of its reach, none. */
const FALL = [
  [0, 1],
  [0.2, 0.86],
  [0.45, 0.5],
  [0.7, 0.18],
  [1, 0],
] as const;
/** The light map is a soft thing: a quarter of the picture is plenty. */
const SMALL = 4;

function pool(c: CanvasRenderingContext2D, l: Light, power = l.power) {
  if (power <= 0) return;
  c.save();
  c.translate(l.x, l.y);
  c.scale(1, l.flat ?? 1);
  const g = c.createRadialGradient(0, 0, 0, 0, 0, l.reach);
  for (const [at, k] of FALL) g.addColorStop(at, rgba(l.color, k * power));
  c.fillStyle = g;
  c.fillRect(-l.reach, -l.reach, l.reach * 2, l.reach * 2);
  c.restore();
}

/** A flame's own light on that map: `c` is at the picture's own pixels. */
function poolOfFlame(c: CanvasRenderingContext2D, light: FlameLight) {
  const { piece } = light,
    own = newCanvas(piece.w / SMALL, piece.h / SMALL);
  own.c.scale(1 / SMALL, 1 / SMALL);
  own.c.translate(-piece.x, -piece.y);
  pool(own.c, light);
  light.cutTo(own.c);
  c.drawImage(own.canvas, piece.x, piece.y, piece.w, piece.h);
}

export function createLighting() {
  const { canvas, c } = newCanvas(FRAME.width / SMALL, FRAME.height / SMALL);
  /** The map so far, and the light of the flames on it, over the finished
   *  scene; and over that the flames, which shine by themselves. */
  function multiply(
    over: CanvasRenderingContext2D,
    flames: readonly LitFlame[],
  ) {
    c.globalCompositeOperation = "lighter";
    c.setTransform(1 / SMALL, 0, 0, 1 / SMALL, 0, 0);
    for (const { lights } of flames)
      for (const light of lights) poolOfFlame(c, light);
    const lifted = flames.map((flame) => flame.lift());
    over.save();
    over.setTransform(1, 0, 0, 1, 0, 0);
    over.globalCompositeOperation = "multiply";
    over.imageSmoothingQuality = "high";
    over.drawImage(canvas, 0, 0, FRAME.width, FRAME.height);
    over.restore();
    for (const shine of lifted) shine(over);
  }
  return {
    /** A shade over the whole picture, painted in its own pixels. */
    shade(
      over: CanvasRenderingContext2D,
      shade: CanvasGradient,
      flames: readonly LitFlame[],
    ) {
      c.setTransform(1 / SMALL, 0, 0, 1 / SMALL, 0, 0);
      c.globalCompositeOperation = "source-over";
      c.fillStyle = shade;
      c.fillRect(0, 0, FRAME.width, FRAME.height);
      multiply(over, flames);
    },
    /** Darken `over` to the night's color, but where the lights fall. */
    lay(
      over: CanvasRenderingContext2D,
      view: View,
      night: Rgb,
      lights: readonly Light[],
      flames: readonly LitFlame[],
    ) {
      endThings(over);
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.globalCompositeOperation = "source-over";
      c.fillStyle = rgba(night, 1);
      c.fillRect(0, 0, canvas.width, canvas.height);
      c.globalCompositeOperation = "lighter";
      lookThrough(c, view);
      const m = c.getTransform();
      c.setTransform(
        m.a / SMALL,
        m.b / SMALL,
        m.c / SMALL,
        m.d / SMALL,
        m.e / SMALL,
        m.f / SMALL,
      );
      for (const l of lights) pool(c, l);
      multiply(over, flames);
    },
    /** The glow in the air round a light, over what it lights. */
    glow(over: CanvasRenderingContext2D, l: Light, strength: number) {
      over.save();
      over.globalCompositeOperation = "screen";
      pool(over, l, l.power * strength);
      over.restore();
    },
  };
}
