/**
 * The Keepers' notes on the Plaza's canvas (docs/keeper-notes.md, "What you
 * see"), painted once from their shapes: `litNote`, ringing; `mistyNote`, its
 * place at the fountain while it doesn't ring; `noteStand`, what either one
 * stands on there. Each note comes with its name, a picture of its own, for
 * not everyone tells two colors apart: once for each language, again when
 * the font arrives.
 */
import type { KeeperNoteId } from "../../../../../packages/shared/src/keeper-notes";
import { canvasBody } from "../../canvas-fonts";
import { canvas2d } from "../../app/canvas2d";
import { GFX, type Sprite } from "../../hub-art/gfx";
import { fitText } from "../plaza-words";
import { litNote as litShapes, mistyNote as mistyShapes } from "./note-mark";
import { noteName, spokenName } from "./note-names";
import { NOTE_STAND } from "./note-stand";
import { NOTE_PEN, PAPER } from "./note-tones";
import { paintParts, type Part } from "./picture-parts";

type G = CanvasRenderingContext2D;

/** Pixels for each of the Plaza's own: the crystal's fine lines stay sharp on
 * a phone, where the camera is close. */
const sharpness = () =>
  (typeof devicePixelRatio === "number" ? devicePixelRatio : 1) > 1.25 ? 4 : 2;

/** A picture `w` by `h` px round (ax, ay). */
function picture(
  w: number,
  h: number,
  ax: number,
  ay: number,
  parts: readonly Part[],
): Sprite {
  const c = document.createElement("canvas"),
    sharp = sharpness();
  c.width = w * sharp;
  c.height = h * sharp;
  const g = canvas2d(c, "a Keeper's note");
  g.setTransform(sharp, 0, 0, sharp, ax * sharp, ay * sharp);
  paintParts(g, parts);
  return { c, w, h, ax, ay };
}
const note = (kind: string, id: KeeperNoteId, shapes: readonly Part[]) =>
  GFX.memo(`note-${kind}:${id}`, () => picture(38, 48, 15, 34, shapes));

/** Its name: its size and the room it may take (px). */
const NAME = { size: 12, least: 9, room: 34 };
type WriteName = (g: G, text: string, y: number, width: number) => void;
const name = (kind: string, id: KeeperNoteId, write: WriteName) =>
  GFX.memo(
    `note-${kind}-name:${id}:${noteName(id)}:${document.fonts?.status}`,
    () =>
      GFX.sprite(44, 24, 22, 12, (g: G) => {
        const text = spokenName(id),
          font = (size: number) => `700 ${size}px ${canvasBody()}`,
          width = fitText(g, text, font, NAME.size, NAME.least, NAME.room);
        g.textAlign = "center";
        g.lineJoin = "round";
        // By the capitals' own height, so a mark over a vowel moves nothing.
        write(g, text, g.measureText("H").actualBoundingBoxAscent / 2, width);
      }),
  );

/** A note's picture, round its head's middle, and its name's, round its own. */
export const litNote = (id: KeeperNoteId) => ({
  note: note("lit", id, litShapes(id)),
  name: name("lit", id, (g, text, y, width) => {
    g.lineWidth = 2.6;
    g.strokeStyle = NOTE_PEN;
    g.strokeText(text, 0, y, width);
    g.fillStyle = PAPER;
    g.fillText(text, 0, y, width);
  }),
});
export const mistyNote = (id: KeeperNoteId) => ({
  note: note("misty", id, mistyShapes(id)),
  name: name("misty", id, (g, text, y, width) => {
    g.fillStyle = `${PAPER}cc`;
    g.fillText(text, 0, y + 1, width);
    g.fillStyle = NOTE_PEN;
    g.fillText(text, 0, y, width);
  }),
});
export const noteStand = () =>
  GFX.memo("note-stand", () => picture(32, 26, 16, 13, NOTE_STAND));
