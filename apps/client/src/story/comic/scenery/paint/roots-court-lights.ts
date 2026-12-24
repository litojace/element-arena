/**
 * The light that wakes in the root court with each note: the court's own
 * painting, as bright as a light on it would show it, fading out to black.
 * The battle adds it over the court in the note's colour, so the light lies
 * on bark, stone and moss, and hardly on the earth between.
 */
import {
  COURT_LIGHTS,
  LIGHT_SHEET,
  WHOLE_HALL,
} from "../roots-court-lights-frame";
import { clamp01, type Ctx } from "./brush";

/** How bright a part must be painted to catch any light, and to catch it all (0–1). */
const CATCHES = {
  part: { from: 0.2, to: 0.62 },
  // The whole hall's: bark, stone and moss, not the earth they fight on.
  hall: { from: 0.38, to: 0.62 },
};
/** The whole hall's light is softer in the middle, where they fight (0–1). */
const MIDDLE = 0.5;

/** `world` paints the court and what is round it in world px. */
export function courtLights(c: Ctx, world: (c: Ctx) => void) {
  const size = { w: LIGHT_SHEET.w, h: LIGHT_SHEET.h };
  const sheet = document.createElement("canvas");
  [sheet.width, sheet.height] = [size.w, size.h];
  const own = sheet.getContext("2d", { willReadFrequently: true })!;
  COURT_LIGHTS.forEach(({ at, on }, i) => {
    const hall = i === WHOLE_HALL;
    const catches = CATCHES[hall ? "hall" : "part"];
    own.save();
    own.beginPath();
    own.rect(on.x, on.y, on.w, on.h);
    own.clip();
    own.translate(on.x, on.y);
    own.scale(on.w / at.w, on.h / at.h);
    own.translate(-at.x, -at.y);
    world(own);
    own.restore();
    const picture = own.getImageData(on.x, on.y, on.w, on.h);
    const { data } = picture;
    for (let p = 0; p < data.length; p += 4) {
      const n = p / 4;
      const u = ((n % on.w) + 0.5) / on.w,
        v = (Math.floor(n / on.w) + 0.5) / on.h;
      const out = Math.hypot(u * 2 - 1, v * 2 - 1);
      const bright =
        (data[p] * 0.3 + data[p + 1] * 0.55 + data[p + 2] * 0.15) / 255;
      const caught = clamp01(
        (bright - catches.from) / (catches.to - catches.from),
      );
      const k =
        (hall
          ? caught * unlit(at.x + u * at.w, at.y + v * at.h)
          : 0.12 + 0.88 * caught) *
        reach(out, hall) *
        255;
      data[p] = data[p + 1] = data[p + 2] = k;
      data[p + 3] = 255;
    }
    own.putImageData(picture, on.x, on.y);
  });
  c.fillStyle = "#000";
  c.fillRect(0, 0, size.w, size.h);
  c.drawImage(sheet, 0, 0);
}

/** What the seven leave dark at a place (world px): the eighth's to light. */
const unlit = (x: number, y: number) =>
  COURT_LIGHTS.slice(0, WHOLE_HALL).reduce(
    (dark, { at }) =>
      dark *
      (1 -
        reach(
          Math.hypot(((x - at.x) / at.w) * 2 - 1, ((y - at.y) / at.h) * 2 - 1),
          false,
        )),
    1,
  );

/** How much of the light is left `out` of the way to its edge: none there. */
function reach(out: number, hall: boolean) {
  const fades = clamp01(1 - out) ** (hall ? 0.6 : 1);
  const soft = fades * fades * (3 - 2 * fades);
  return hall ? soft * (MIDDLE + (1 - MIDDLE) * clamp01(out * 1.9)) : soft;
}
