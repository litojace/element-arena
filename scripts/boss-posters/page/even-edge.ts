// In the harness page: a part's outline drawn evenly again. A ridged shell is
// so thin at its edge that the rig's painter gives up on some rays there; as
// large as a poster shows it, the pen then steps in and out like a saw.
import { blank, context } from "../../boss-redesign/page/posed-boss";

/** How far the steps are evened out, in pixels of the cut. */
const EVEN = 7;
/** Up to this bright a pixel of a shell is its pen, from there on its paint. */
const PEN = [100, 150] as const;
const ramp = (from: number, to: number, v: number) => {
  const t = Math.min(1, Math.max(0, (v - from) / (to - from)));
  return t * t * (3 - 2 * t);
};
const pixels = (from: HTMLCanvasElement) =>
  context(from).getImageData(0, 0, from.width, from.height);
function blurred(of: ImageData) {
  const sharp = blank(of.width, of.height),
    soft = blank(of.width, of.height);
  context(sharp).putImageData(of, 0, 0);
  const c = context(soft);
  c.filter = `blur(${EVEN}px)`;
  c.drawImage(sharp, 0, 0);
  return pixels(soft).data;
}
/** The same part with its pen and its paint each cut along a smooth line. */
export function evenEdge(part: HTMLImageElement): HTMLCanvasElement {
  const made = blank(part.width, part.height),
    c = context(made);
  c.drawImage(part, 0, 0);
  const whole = pixels(made),
    [pen, paint] = [0, 1].map(
      () => new ImageData(new Uint8ClampedArray(whole.data), whole.width),
    );
  for (let o = 0; o < whole.data.length; o += 4) {
    const painted = ramp(PEN[0], PEN[1], whole.data[o]);
    pen.data[o + 3] *= 1 - painted;
    paint.data[o + 3] *= painted;
  }
  const inks = blurred(pen),
    paints = blurred(paint);
  for (let o = 0; o < whole.data.length; o += 4) {
    const [ink, own] = [inks[o + 3], paints[o + 3]],
      all = ink + own;
    if (!all) {
      whole.data[o + 3] = 0;
      continue;
    }
    const inked = ramp(0.38, 0.62, ink / all),
      // Its own fine stripes stay where it was paint and still is.
      kept = paint.data[o + 3] / 255;
    for (let k = o; k < o + 3; k++) {
      const fill = own
        ? paints[k] + (whole.data[k] - paints[k]) * kept
        : inks[k];
      whole.data[k] = ink ? fill + (inks[k] - fill) * inked : fill;
    }
    whole.data[o + 3] = 255 * ramp(96, 160, all);
  }
  c.putImageData(whole, 0, 0);
  return made;
}
