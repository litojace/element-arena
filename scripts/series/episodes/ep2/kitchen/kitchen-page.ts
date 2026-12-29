/** In the page: the empty kitchen as pictures. For draw-kitchen.mts. */
import { FRAME } from "../../../engine/camera";
import { createLighting } from "../../../engine/light";
import { newCanvas } from "../../../engine/paint";
import { ALL_LIT, drawGlows, roomLight, type Evening } from "./evening";
import { panned, type Lens } from "./lens";
import type { LookName } from "./looks";
import { paintKitchen } from "./room";
import { createSurfaces } from "./surfaces";

export interface Asked {
  name: string;
  lens: Lens;
  /** This many frames side by side make one wide picture. */
  frames?: number;
  ovenOpen: boolean;
  evening?: Partial<Evening>;
}
export async function drawEmptyKitchen(
  look: LookName,
  asked: readonly Asked[],
) {
  const kitchen = await paintKitchen(look);
  const surfaces = createSurfaces(),
    lighting = createLighting();
  return asked.map(({ name, lens, frames = 1, ovenOpen, evening }) => {
    const whole = newCanvas(FRAME.width * frames, FRAME.height);
    const now = { ...ALL_LIT, ...evening };
    for (let i = 0; i < frames; i++) {
      const { canvas, c } = newCanvas(FRAME.width, FRAME.height),
        from = panned(lens, i);
      surfaces.lay(
        c,
        from,
        kitchen.surfaces(from, { ovenOpen, evening: now }),
        roomLight(now),
      );
      drawGlows(c, lighting, from, now);
      whole.c.drawImage(canvas, i * FRAME.width, 0);
    }
    return { name, url: whole.canvas.toDataURL("image/jpeg", 0.93) };
  });
}
