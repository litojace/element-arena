/** Standing pieces and the glows in the air between them, in their order. */
import type { createLighting } from "../../../engine/light";
import type { Lens } from "../../ep2/kitchen/lens";
import type { RoomLight, Surfaces } from "../../ep2/kitchen/surfaces";
import { drawGlow, type Glow } from "./night";
import { nearOf, type Piece } from "./pieces";

export interface LaidOn {
  c: CanvasRenderingContext2D;
  surfaces: Surfaces;
  lighting: ReturnType<typeof createLighting>;
  lens: Lens;
  lit: RoomLight;
}
/** From the furthest to the nearest, each glow behind what is nearer. */
export function layWithGlows(
  { c, surfaces, lighting, lens, lit }: LaidOn,
  things: readonly Piece[],
  glows: readonly Glow[],
) {
  const near = ({ at }: Glow) => nearOf(lens, at.x, at.y);
  let from = 0;
  for (const glow of [...glows].sort((a, b) => near(a) - near(b))) {
    const next = things.findIndex((it) => it.near > near(glow)),
      to = next < 0 ? things.length : next;
    if (to > from) surfaces.lay(c, lens, things.slice(from, to), lit);
    from = Math.max(from, to);
    drawGlow(c, lighting, lens, glow);
  }
  if (from < things.length) surfaces.lay(c, lens, things.slice(from), lit);
}
