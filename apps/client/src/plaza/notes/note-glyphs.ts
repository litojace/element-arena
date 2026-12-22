/**
 * The Keepers' notes themselves (docs/keeper-notes.md, "What you see"): an
 * eighth note with a leaning oval head in its Keeper's color, drawn with the
 * Plaza's thin warm pen. `lit`: ringing. `carved`: its place in the
 * fountain's stone while it doesn't ring. Each is painted once for each
 * language, again when the font arrives, round its head's middle at 0, 0.
 */
import {
  keeperNote,
  type KeeperNoteId,
} from "../../../../../packages/shared/src/keeper-notes";
import { canvasBody } from "../../canvas-fonts";
import { mixHex } from "../../champion-markings";
import { GFX } from "../../hub-art/gfx";
import { fitText } from "../plaza-words";
import { noteStyle, type NoteStyle } from "./note-look";
import { noteName, spokenName } from "./notes-bar";

type G = CanvasRenderingContext2D;

/** The Plaza's warm brown pen (INK_WARM, plaza/paint/brush.ts). */
const WARM = "#342014",
  PAPER = "#fff6e0";

/** One look: the head's oval and lean, its stem, and where its name is. */
interface Shape {
  rx: number;
  ry: number;
  lean: number;
  stem: number;
  name: { y: number; size: number; room: number };
}
const SHAPES: Record<NoteStyle, Shape> = {
  // Enamel: a slender engraver's note, its name under the head.
  chimes: {
    rx: 12.5,
    ry: 9.2,
    lean: -0.38,
    stem: 37,
    name: { y: 19.5, size: 12, room: 34 },
  },
  // Blown glass: the same oval, just large enough for its name.
  glass: {
    rx: 16,
    ry: 11.2,
    lean: -0.34,
    stem: 40,
    name: { y: 0.4, size: 11.5, room: 23 },
  },
};

/** Where the stem leaves the head: its right end, a little up. */
const stemFoot = (s: Shape) => ({
  x: s.rx * Math.cos(s.lean) - 0.9,
  y: s.rx * Math.sin(s.lean) + 1,
});

const head = (g: G, s: Shape, grow = 0) => {
  g.beginPath();
  g.ellipse(0, 0, s.rx + grow, s.ry + grow, s.lean, 0, Math.PI * 2);
};

/** The stem, thicker at its foot, and a flag that swells and curls in. */
function stemAndFlag(g: G, s: Shape) {
  const { x, y } = stemFoot(s),
    top = y - s.stem;
  g.beginPath();
  g.moveTo(x - 1.2, y);
  g.lineTo(x - 0.8, top);
  // The flag's upper edge, out and down to its tip…
  g.bezierCurveTo(x + 1.6, top + 8, x + 13, top + 11.5, x + 9.4, top + 25);
  // …and back along its under edge to the stem.
  g.bezierCurveTo(x + 10, top + 16, x + 4.5, top + 13.6, x + 0.9, top + 12);
  g.lineTo(x + 1.2, y);
  g.closePath();
}

function writeName(
  g: G,
  id: KeeperNoteId,
  s: Shape,
  paint: (text: string, y: number, width: number) => void,
) {
  const name = spokenName(id),
    font = (size: number) => `700 ${size}px ${canvasBody()}`,
    width = fitText(g, name, font, s.name.size, 9, s.name.room);
  g.textAlign = "center";
  g.lineJoin = "round";
  // By the capitals' own height, so a mark over a vowel moves nothing.
  const m = g.measureText("H");
  paint(name, s.name.y + m.actualBoundingBoxAscent / 2, width);
}

const LIT: Record<
  NoteStyle,
  (g: G, id: KeeperNoteId, color: string, s: Shape) => void
> = {
  chimes(g, id, color, s) {
    stemAndFlag(g, s);
    g.fillStyle = WARM;
    g.fill();
    // Enamel: its own color, turned to the sun overhead, deeper below.
    head(g, s);
    const body = g.createLinearGradient(-3, -s.ry, 3, s.ry);
    body.addColorStop(0, mixHex(color, "#ffffff", 0.42));
    body.addColorStop(0.38, color);
    body.addColorStop(1, mixHex(color, WARM, 0.3));
    g.fillStyle = body;
    g.fill();
    g.lineWidth = 1.5;
    g.strokeStyle = WARM;
    g.stroke();
    // The light along its upper edge.
    g.save();
    g.rotate(s.lean);
    g.beginPath();
    g.ellipse(0, 0, s.rx - 2.6, s.ry - 2.5, 0, Math.PI * 1.12, Math.PI * 1.72);
    g.lineWidth = 1.7;
    g.strokeStyle = "rgba(255,255,255,.85)";
    g.stroke();
    g.restore();
    writeName(g, id, s, (text, y, width) => {
      g.lineWidth = 2.6;
      g.strokeStyle = WARM;
      g.strokeText(text, 0, y, width);
      g.fillStyle = PAPER;
      g.fillText(text, 0, y, width);
    });
  },
  glass(g, id, color, s) {
    const line = mixHex(color, WARM, 0.72);
    stemAndFlag(g, s);
    const { x, y } = stemFoot(s),
      thread = g.createLinearGradient(x, y - s.stem, x + 6, y);
    thread.addColorStop(0, mixHex(color, "#ffffff", 0.35));
    thread.addColorStop(0.5, color);
    thread.addColorStop(1, mixHex(color, WARM, 0.18));
    g.fillStyle = thread;
    g.fill();
    g.lineWidth = 1.1;
    g.strokeStyle = line;
    g.stroke();
    // Glass: light gathers low inside it, its wall deeper round the edge.
    head(g, s);
    const body = g.createRadialGradient(1, 4, 1, 0, 0, s.rx);
    body.addColorStop(0, mixHex(color, "#ffffff", 0.72));
    body.addColorStop(0.55, mixHex(color, "#ffffff", 0.28));
    body.addColorStop(0.86, color);
    body.addColorStop(1, mixHex(color, WARM, 0.22));
    g.fillStyle = body;
    g.fill();
    g.lineWidth = 1.3;
    g.strokeStyle = line;
    g.stroke();
    g.save();
    g.rotate(s.lean);
    // One highlight, up on its shoulder, and the light it lets out below.
    g.fillStyle = "rgba(255,255,255,.92)";
    g.beginPath();
    g.ellipse(-s.rx * 0.42, -s.ry * 0.66, 4.4, 1.7, -0.32, 0, 7);
    g.fill();
    g.beginPath();
    g.ellipse(0, 0, s.rx - 2.4, s.ry - 2.3, 0, 0.25, 1.35);
    g.lineWidth = 1.4;
    g.strokeStyle = "rgba(255,255,255,.7)";
    g.stroke();
    g.restore();
    writeName(g, id, s, (text, y, width) => {
      g.fillStyle = WARM;
      g.fillText(text, 0, y, width);
    });
  },
};

/** Cut into the stone: dark where the sun can't reach, its lower edge lit. */
function carve(g: G, s: Shape, dark: string, light: string) {
  for (const [dy, paint] of [
    [1.1, light],
    [0, dark],
  ] as const) {
    g.save();
    g.translate(0, dy);
    g.fillStyle = paint;
    stemAndFlag(g, s);
    g.fill();
    head(g, s);
    g.fill();
    g.restore();
  }
}

const CARVED: typeof LIT = {
  chimes(g, id, _color, s) {
    carve(g, s, "rgba(94,66,44,.62)", "rgba(255,246,224,.8)");
    writeName(g, id, s, (text, y, width) => {
      g.fillStyle = "rgba(255,246,224,.8)";
      g.fillText(text, 0, y + 1, width);
      g.fillStyle = WARM;
      g.fillText(text, 0, y, width);
    });
  },
  glass(g, id, _color, s) {
    // A dry bowl in the shape of the note, waiting for its water.
    carve(g, s, "rgba(120,90,62,.5)", "rgba(255,246,224,.85)");
    head(g, s, -1.6);
    const bowl = g.createLinearGradient(0, -s.ry, 0, s.ry);
    bowl.addColorStop(0, "rgba(84,58,38,.62)");
    bowl.addColorStop(1, "rgba(255,240,212,.5)");
    g.fillStyle = bowl;
    g.fill();
    writeName(g, id, s, (text, y, width) => {
      g.fillStyle = "rgba(255,246,224,.75)";
      g.fillText(text, 0, y + 1, width);
      g.fillStyle = WARM;
      g.fillText(text, 0, y, width);
    });
  },
};

function painted(id: KeeperNoteId, lit: boolean) {
  const style = noteStyle("notes");
  return GFX.memo(
    `note-glyph:${style}:${id}:${noteName(id)}:${lit}:${document.fonts?.status}`,
    () =>
      GFX.sprite(72, 92, 30, 58, (g: G) =>
        (lit ? LIT : CARVED)[style](g, id, keeperNote(id).color, SHAPES[style]),
      ),
  );
}
export const litNote = (id: KeeperNoteId) => painted(id, true);
export const carvedNote = (id: KeeperNoteId) => painted(id, false);

/** On the stone under a ringing note: its soft shadow, straight below as the
 * Plaza's sun is, and its color shining through. */
export const noteShade = (color: string) =>
  GFX.memo(`note-shade:${color}`, () =>
    GFX.sprite(60, 30, 30, 15, (g: G) => {
      g.scale(1, 0.5);
      for (const [r, tone, a] of [
        [15, WARM, "70"],
        [27, color, "90"],
      ] as const) {
        const gr = g.createRadialGradient(0, 0, 0, 0, 0, r);
        gr.addColorStop(0, tone + a);
        gr.addColorStop(0.5, tone + "50");
        gr.addColorStop(1, tone + "00");
        g.fillStyle = gr;
        g.fillRect(-30, -30, 60, 60);
      }
    }),
  );
