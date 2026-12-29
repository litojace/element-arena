/**
 * What Cindrake wears on each wrist, read off its own arm as the game draws it
 * (plush/cindrake.ts), so an arm the film bends wears the very same one.
 */
import { rigAssets } from "../../../apps/client/src/animation/assets";

interface Bracer {
  shape: Path2D;
  /** From where to where its metal turns from light to shade, and its tones. */
  span: readonly [number, number, number, number];
  tones: readonly (readonly [at: number, color: string])[];
  wide: number;
  stud: { y: number; r: number; color: string };
}
const PART = "rig-cindrake-down-armR";
const WORN =
  /<path d="([^"]+)" fill="url\(#([^)]*-bracer)\)" stroke-width="([\d.]+)"\/><ellipse cx="0" cy="([\d.]+)" rx="([\d.]+)" ry="[\d.]+" fill="(#[0-9a-f]{6})"/;

function read(): Bracer {
  const { url } = rigAssets("cindrake", null).find(({ key }) => key === PART)!,
    drawing = atob(url.split(",")[1]),
    worn = WORN.exec(drawing);
  if (!worn) throw new Error(`${PART}: its bracer is drawn another way now`);
  const [, shape, metal, wide, y, r, color] = worn,
    from = drawing.indexOf(`<linearGradient id="${metal}"`),
    gradient = drawing.slice(from, drawing.indexOf("</linearGradient>", from)),
    span = ["x1", "y1", "x2", "y2"].map((name) =>
      Number(new RegExp(`${name}="([-\\d.]+)"`).exec(gradient)![1]),
    );
  return {
    ...{ shape: new Path2D(shape), wide: Number(wide) },
    span: span as [number, number, number, number],
    tones: [
      ...gradient.matchAll(/offset="([\d.]+)" stop-color="(#[0-9a-f]{6})"/g),
    ].map(([, at, tone]) => [Number(at), tone] as const),
    stud: { y: Number(y), r: Number(r), color },
  };
}
let known: Bracer | undefined;

/** Round an arm that points straight down, its middle at (0, 0), in the body's
 *  own art units. */
export function drawBracer(c: CanvasRenderingContext2D, ink: string) {
  const { shape, span, tones, wide, stud } = (known ??= read()),
    metal = c.createLinearGradient(...span);
  for (const [at, tone] of tones) metal.addColorStop(at, tone);
  c.save();
  c.lineJoin = "round";
  c.lineWidth = wide;
  c.strokeStyle = ink;
  c.fillStyle = metal;
  c.fill(shape);
  c.stroke(shape);
  c.fillStyle = stud.color;
  c.beginPath();
  c.arc(0, stud.y, stud.r, 0, 7);
  c.fill();
  c.restore();
}
