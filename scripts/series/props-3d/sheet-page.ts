/** In the page: things of the library, each at the same turns, on one sheet;
 *  first, if there is one, today's drawing. For draw-sheet.mts. */
import { put, rasterize } from "../engine/paint";
import type { Rest, Stretch } from "./engine/rest";
import type { View } from "./engine/view";
import type { ThingName } from "./library";
import { thingArt } from "./thing-art";

export interface Row {
  name: ThingName;
  views: { label: string; view: View; rest?: Rest }[];
  /** Its drawing until now, as markup, in units of so many cm. */
  old?: { markup: string; unit: number };
}
/** The camera looks down on a sheet's floor by so many degrees. */
const ABOVE = 12;
/** Its shadow, and the dark of it where it touches, about its middle. */
function drawShadow(c: CanvasRenderingContext2D, { up, over, touches }: Rest) {
  const slope = Math.sin((ABOVE * Math.PI) / 180),
    floor = up * Math.cos((ABOVE * Math.PI) / 180),
    spot = ({ x, z, wide, deep }: Stretch, more: number, much: number) => {
      c.fillStyle = `rgba(60, 25, 15, ${much})`;
      c.beginPath();
      c.ellipse(
        ...([x, floor + z * slope] as const),
        ...([wide / 2 + more, (deep / 2 + more) * slope] as const),
        ...([0, 0, 2 * Math.PI] as const),
      );
      c.fill();
    };
  spot(over, 0.6, 0.16);
  spot(touches, 1.2, 0.4);
}
export async function sheetOf(rows: Row[], cm: number, cell: number) {
  const canvas = document.createElement("canvas"),
    LINE = 26,
    size = cell * cm;
  canvas.width = Math.max(...rows.map(({ views }) => views.length + 1)) * size;
  canvas.height = rows.length * (size + LINE);
  const c = canvas.getContext("2d")!;
  c.fillStyle = "#fbeee2";
  c.fillRect(0, 0, canvas.width, canvas.height);
  const times: string[] = [];
  for (const [j, { name, views, old }] of rows.entries()) {
    const label = (i: number, words: string) => {
      c.fillStyle = "#3a2119";
      c.font = "15px sans-serif";
      c.fillText(words, i * size + 8, j * (size + LINE) + 18);
    };
    const placed = (i: number, scale: number, draw: () => void) => {
      c.save();
      c.translate((i + 0.5) * size, j * (size + LINE) + LINE + size / 2);
      c.scale(scale, scale);
      draw();
      c.restore();
    };
    label(0, old ? `${name}: until now` : name);
    if (old) {
      const room = cell / old.unit,
        art = await rasterize(
          name,
          old.markup,
          { x: -room / 2, y: -room / 2, w: room, h: room },
          cm * old.unit * 2,
        );
      placed(0, cm * old.unit, () => put(c, art));
    }
    views.forEach(({ label: words, view, rest }, i) => {
      const from = performance.now(),
        art = thingArt(name, view, cm);
      times.push(
        `${name}, ${words}: ${Math.round(performance.now() - from)} ms`,
      );
      label(i + 1, words);
      placed(i + 1, cm, () => {
        // (What stands on its foot has its middle there.)
        if (!rest) c.translate(-art.x - art.w / 2, -art.y - art.h / 2);
        else c.translate(0, -art.y - art.h / 2);
        if (rest) drawShadow(c, rest);
        c.drawImage(art.canvas, art.x, art.y, art.w, art.h);
      });
    });
  }
  return { url: canvas.toDataURL("image/png"), times };
}
