/**
 * The hall a hundred years ago (docs/story/finale.md, panel 11): the same
 * place on the day the seed was planted, no nest yet, the watering can new,
 * in the sepia and moss green of an old picture.
 */
import { FRAME } from "../vale-frame";
import { clamp01, mix, type Ctx, type RGB } from "./brush";
import { hall, hallShade } from "./roots-cavern";
import { DEN_SCALE, type ScenerySet } from "./scene-picture";

/** An old picture's colours, dark to light. */
const FADED: readonly (readonly [upTo: number, RGB])[] = [
  [0, [30, 34, 24]],
  [0.3, [74, 78, 48]],
  [0.6, [158, 132, 84]],
  [1, [244, 224, 176]],
];
/** Its darks are lifted: a picture left in the light. */
const LIFT = 1.35;

function fadedColour(light: number): RGB {
  const to = Math.max(
    1,
    FADED.findIndex(([upTo]) => light <= upTo),
  );
  const [low, dark] = FADED[to - 1],
    [high, bright] = FADED[to];
  return mix(dark, bright, (light - low) / (high - low));
}

/** The shadows, from a sheet of their own: they are cut round what throws them. */
function shadeOver(c: Ctx) {
  const sheet = document.createElement("canvas");
  sheet.width = c.canvas.width;
  sheet.height = c.canvas.height;
  const s = sheet.getContext("2d");
  if (!s)
    throw new Error(
      `roots-then: no 2D context for ${sheet.width} by ${sheet.height} px`,
    );
  s.setTransform(c.getTransform());
  hallShade(s, "then");
  c.save();
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.drawImage(sheet, 0, 0);
  c.restore();
}

/** All that is painted so far, in an old picture's colours. */
function fade(c: Ctx) {
  const { width, height } = c.canvas;
  const picture = c.getImageData(0, 0, width, height);
  const { data } = picture;
  const ramp = Array.from({ length: 256 }, (_, i) =>
    fadedColour(clamp01((i / 255) * LIFT)),
  );
  for (let i = 0; i < data.length; i += 4) {
    const light = 0.3 * data[i] + 0.59 * data[i + 1] + 0.11 * data[i + 2];
    [data[i], data[i + 1], data[i + 2]] = ramp[Math.round(light)];
  }
  c.putImageData(picture, 0, 0);
}

export const ROOTS_THEN_SET = {
  id: "roots-then",
  pictures: {
    "roots-hall-then": {
      ...FRAME,
      opaque: true,
      scale: DEN_SCALE,
      paint(c) {
        hall(c, "then");
        shadeOver(c);
        fade(c);
      },
    },
  },
} satisfies ScenerySet;
