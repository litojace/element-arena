/** In the page: heads of the cast with each mouth of speech, side by side, as
 *  the film's own rigs wear them. */
import type { CharacterId } from "@arena/shared";
import type { Facing } from "../../apps/client/src/animation/controller";
import type { AnyMood } from "../../apps/client/src/creature-design";
import { CELL, CELL_SCALE, createFigures } from "./engine/figures";
import { loadFonts, type FontUrls } from "./engine/fonts";
import { FORMS, LIP_SHAPES } from "./engine/lip-shapes";
import { inMood } from "./engine/mood-mouths";

export interface MouthSheet {
  cast: readonly CharacterId[];
  views: readonly Facing[];
  mood: AnyMood;
  /** How large a head is drawn: pixels a rig unit. */
  scale: number;
}
/** What of a cell a head fills, in rig units from the figure's foot. */
const HEAD = { x: -37, y: -72, width: 74, height: 54 } as const;
const LABEL = 22;

export async function drawMouthSheet(
  { cast, views, mood, scale }: MouthSheet,
  fonts: FontUrls,
) {
  await loadFonts(fonts);
  const figures = await createFigures(
    cast,
    Object.fromEntries(cast.map((id) => [id, [{ from: 0, mood }]])),
  );
  const wide = HEAD.width * scale,
    high = HEAD.height * scale + LABEL,
    canvas = document.createElement("canvas"),
    c = canvas.getContext("2d")!;
  // (Its own mouth first, as it rests.)
  const mouths = ["own", ...LIP_SHAPES] as const;
  canvas.width = wide * mouths.length;
  canvas.height = high * cast.length * views.length;
  c.fillStyle = "#b9cfc4";
  c.fillRect(0, 0, canvas.width, canvas.height);
  c.font = "15px Archivo, sans-serif";
  mouths.forEach((shape, column) =>
    views.forEach((facing, v) => {
      figures.draw(column / 30 + v, () => ({
        facing,
        mood,
        mouth:
          shape === "own" ? "own" : inMood({ shape, form: FORMS[shape] }, mood),
        act: () => undefined,
      }));
      cast.forEach((id, i) => {
        const cell = figures.cellOf(id),
          y = (i * views.length + v) * high;
        c.fillStyle = "#2a2018";
        c.fillText(`${id}: ${shape}`, column * wide + 6, y + 16);
        c.drawImage(
          figures.canvas,
          cell.x + CELL.width / 2 + HEAD.x * CELL_SCALE,
          CELL.ground + HEAD.y * CELL_SCALE,
          HEAD.width * CELL_SCALE,
          HEAD.height * CELL_SCALE,
          ...([column * wide, y + LABEL, wide, high - LABEL] as const),
        );
      });
    }),
  );
  return canvas.toDataURL("image/png");
}
