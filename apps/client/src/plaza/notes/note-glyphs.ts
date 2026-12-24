/**
 * The Keepers' notes on the Plaza's canvas (docs/keeper-notes.md, "What you
 * see"): each with its name under it, for not everyone tells two colors apart. The
 * note's lines are note-mark.ts's. `litNote`: ringing. `carvedNote`: its
 * place in the fountain's stone while it doesn't ring. Painted once for each
 * language, again when the font arrives, round the head's middle at 0, 0.
 */
import {
  keeperNote,
  type KeeperNoteId,
} from "../../../../../packages/shared/src/keeper-notes";
import { canvasBody } from "../../canvas-fonts";
import { GFX } from "../../hub-art/gfx";
import { fitText } from "../plaza-words";
import { enamel, NOTE_MARK, NOTE_PEN } from "./note-mark";
import { noteName, spokenName } from "./note-names";

type G = CanvasRenderingContext2D;

const PAPER = "#fff6e0";
/** Its name: how far under the head's middle, and its room (px). */
const NAME = { y: 19.5, size: 12, least: 9, room: 34 };

function writeName(
  g: G,
  id: KeeperNoteId,
  paint: (text: string, y: number, width: number) => void,
) {
  const name = spokenName(id),
    font = (size: number) => `700 ${size}px ${canvasBody()}`,
    width = fitText(g, name, font, NAME.size, NAME.least, NAME.room);
  g.textAlign = "center";
  g.lineJoin = "round";
  // By the capitals' own height, so a mark over a vowel moves nothing.
  const capital = g.measureText("H").actualBoundingBoxAscent;
  paint(name, NAME.y + capital / 2, width);
}

type Paint = (g: G, id: KeeperNoteId) => void;

const paintLit: Paint = (g, id) => {
  const { head, stem, shine, light } = NOTE_MARK;
  g.fillStyle = NOTE_PEN;
  g.fill(new Path2D(stem));
  const body = g.createLinearGradient(light.x, light.y, light.toX, light.toY);
  for (const [at, tone] of enamel(keeperNote(id).color))
    body.addColorStop(at, tone);
  g.fillStyle = body;
  g.fill(new Path2D(head));
  g.lineWidth = NOTE_MARK.edge;
  g.strokeStyle = NOTE_PEN;
  g.stroke(new Path2D(head));
  g.lineWidth = NOTE_MARK.shineWidth;
  g.strokeStyle = "rgba(255,255,255,.85)";
  g.stroke(new Path2D(shine));
};
const paintLitName: Paint = (g, id) =>
  writeName(g, id, (text, y, width) => {
    g.lineWidth = 2.6;
    g.strokeStyle = NOTE_PEN;
    g.strokeText(text, 0, y, width);
    g.fillStyle = PAPER;
    g.fillText(text, 0, y, width);
  });

/** Cut into the stone: dark where the sun can't reach, its lower edge lit. */
const paintCarved: Paint = (g) => {
  const { head, stem } = NOTE_MARK;
  for (const [dy, paint] of [
    [1.1, "rgba(255,246,224,.8)"],
    [0, "rgba(94,66,44,.62)"],
  ] as const) {
    g.save();
    g.translate(0, dy);
    g.fillStyle = paint;
    g.fill(new Path2D(stem));
    g.fill(new Path2D(head));
    g.restore();
  }
};
const paintCarvedName: Paint = (g, id) =>
  writeName(g, id, (text, y, width) => {
    g.fillStyle = "rgba(255,246,224,.8)";
    g.fillText(text, 0, y + 1, width);
    g.fillStyle = NOTE_PEN;
    g.fillText(text, 0, y, width);
  });

const painted = (kind: string, id: KeeperNoteId, paint: Paint) =>
  GFX.memo(`note-${kind}:${id}:${noteName(id)}:${document.fonts?.status}`, () =>
    GFX.sprite(64, 74, 32, 44, (g: G) => paint(g, id)),
  );
/** A note's two pictures, laid over one another: the note and its name,
 * which can step aside alone (rim-names.ts). */
export const litNote = (id: KeeperNoteId) => ({
  note: painted("lit", id, paintLit),
  name: painted("lit-name", id, paintLitName),
});
export const carvedNote = (id: KeeperNoteId) => ({
  note: painted("carved", id, paintCarved),
  name: painted("carved-name", id, paintCarvedName),
});

/** On the stone under a ringing note: its soft shadow, straight below as the
 * Plaza's sun is, and its color shining through. */
export const noteShade = (color: string) =>
  GFX.memo(`note-shade:${color}`, () =>
    GFX.sprite(60, 30, 30, 15, (g: G) => {
      g.scale(1, 0.5);
      for (const [r, tone, a] of [
        [15, NOTE_PEN, "70"],
        [27, color, "90"],
      ] as const) {
        const gr = g.createRadialGradient(0, 0, 0, 0, 0, r);
        gr.addColorStop(0, tone + a);
        gr.addColorStop(0.5, `${tone}50`);
        gr.addColorStop(1, `${tone}00`);
        g.fillStyle = gr;
        g.fillRect(-30, -30, 60, 60);
      }
    }),
  );
