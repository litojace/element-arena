/** Grass in a bunch, painted into a place: seven blades from one spot. */
import {
  css,
  mix,
} from "../../../apps/client/src/story/comic/scenery/paint/brush";
import { VALE } from "../../../apps/client/src/story/comic/scenery/paint/palette";

export function paintTuft(
  c: CanvasRenderingContext2D,
  x: number,
  y: number,
  s: number,
  luck: () => number,
) {
  for (let i = 0; i < 7; i++) {
    const lean = (i - 3) * 0.17 + (luck() - 0.5) * 0.2,
      long = s * (0.8 + luck() * 0.8);
    c.beginPath();
    c.moveTo(x + (i - 3) * s * 0.09, y);
    c.quadraticCurveTo(
      x + (i - 3) * s * 0.12,
      y - long * 0.6,
      x + Math.sin(lean) * long,
      y - long,
    );
    c.lineCap = "round";
    c.lineWidth = s * 0.075;
    c.strokeStyle = css(
      mix(VALE.grassGreen, i % 2 ? VALE.grassLit : VALE.grassDeep, 0.5),
    );
    c.stroke();
  }
}
