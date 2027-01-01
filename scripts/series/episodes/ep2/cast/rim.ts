/** Light from something near and bright on the edge of a figure: on its fur,
 *  never on its drawn lines. */
import { newCanvas } from "../../../engine/paint";
import { isPaint } from "./floured";

export interface Rim {
  /** Where it comes from: degrees, 0 to the right, 90 from above. */
  from: number;
  /** How wide on it, in the sheet's pixels. */
  wide: number;
  color: string;
  /** 0 to 1. */
  power: number;
}
/** Soft on its inner side: laid on in so many steps. */
const STEPS = 6;

export function rimLit(
  { canvas, c }: { canvas: HTMLCanvasElement; c: CanvasRenderingContext2D },
  { from, wide, color, power }: Rim,
) {
  if (power <= 0) return;
  const { width, height } = canvas,
    way = (from * Math.PI) / 180,
    edge = newCanvas(width, height),
    shine = newCanvas(width, height);
  for (let i = 1; i <= STEPS; i++) {
    const off = (wide * i) / STEPS;
    edge.c.globalCompositeOperation = "copy";
    edge.c.drawImage(canvas, 0, 0);
    edge.c.globalCompositeOperation = "destination-out";
    edge.c.drawImage(canvas, -Math.cos(way) * off, Math.sin(way) * off);
    edge.c.globalCompositeOperation = "source-in";
    edge.c.fillStyle = color;
    edge.c.fillRect(0, 0, width, height);
    shine.c.globalAlpha = Math.min(1, (power * 1.4) / STEPS);
    shine.c.drawImage(edge.canvas, 0, 0);
  }
  sparesLines(shine.c, c);
  c.save();
  c.globalCompositeOperation = "source-atop";
  c.drawImage(shine.canvas, 0, 0);
  c.restore();
}
/** Takes the light off wherever the figure has a line. */
function sparesLines(
  shine: CanvasRenderingContext2D,
  figure: CanvasRenderingContext2D,
) {
  const { width, height } = figure.canvas,
    image = shine.getImageData(0, 0, width, height),
    { data } = figure.getImageData(0, 0, width, height);
  for (let i = 0; i < data.length; i += 4)
    if (image.data[i + 3])
      image.data[i + 3] *= isPaint(data[i], data[i + 1], data[i + 2]);
  shine.putImageData(image, 0, 0);
}
