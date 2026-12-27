// One painted piece: with the dark line round it, and melting into what it
// grows from.
import {
  wash,
  type Ctx,
} from "../../../apps/client/src/boss-redesign/kit/brush";
import { LINE } from "./features";

/** One piece with the dark line round it. */
export function outlined(
  ctx: Ctx,
  width: number,
  paint: (own: Ctx) => void,
  /** Where it grows out of the body: no line there. */
  root?: { x: number; y: number; r: number },
  color = LINE,
) {
  const make = () => {
    const c = document.createElement("canvas");
    c.width = ctx.canvas.width;
    c.height = ctx.canvas.height;
    return c.getContext("2d", { willReadFrequently: true })!;
  };
  const own = make(),
    ink = make(),
    m = ctx.getTransform();
  own.setTransform(m);
  paint(own);
  ink.drawImage(own.canvas, 0, 0);
  ink.globalCompositeOperation = "source-in";
  ink.fillStyle = color;
  ink.fillRect(0, 0, ink.canvas.width, ink.canvas.height);
  const edge = make();
  for (let i = 0; i < 28; i++) {
    const a = (i / 28) * Math.PI * 2;
    edge.drawImage(
      ink.canvas,
      Math.cos(a) * width * m.a,
      Math.sin(a) * width * m.a,
    );
  }
  if (root) {
    // No line where it leaves the body: its own color carries it across.
    edge.setTransform(m);
    edge.globalCompositeOperation = "destination-out";
    wash(edge, root.x, root.y, root.r, root.r, "#000", "rgba(0,0,0,0)", 0, 0.6);
  }
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.drawImage(edge.canvas, 0, 0);
  ctx.drawImage(own.canvas, 0, 0);
  ctx.restore();
}
