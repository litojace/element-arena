/**
 * The Treehouse at night: the game's own den (lobby-dens/dens/tree.ts), its
 * daylight taken out and a wet dark wood put behind the window. Positions are
 * the den's own units.
 *
 * What the room says about where to stand:
 * - eye line at y 369, where the floor boards run together;
 * - the wall meets the floor at y 460, open floor (the rug) from 505 to 695;
 * - so a figure's height is a fixed share of how far its feet are below the
 *   eye line (`heightAt`), and two at one depth share one line of feet.
 */
import tree, { TREE_VIEW } from "../../../apps/client/src/lobby-dens/dens/tree";
import { autoPaint } from "../../../apps/client/src/lobby-dens/paint-kit";
import { rng } from "../../../apps/client/src/lobby-dens/kit";
import { boardRoof } from "../../../apps/client/src/lobby-dens/tree-roof/boards";
import { ROOF_RECT } from "../../../apps/client/src/lobby-dens/tree-roof/geometry";
import { newCanvas, rasterize, type Picture } from "./paint";

export const EYE_LINE = 369;
/** A champion's height in den units with its feet at `y`. */
export const heightAt = (y: number) => 0.82 * (y - EYE_LINE);

/** The part of the room a film looks at. */
const ROOM = { x: 240, y: -120, w: 760, h: 1000 } as const;
const ROOM_DENSE = 4;
export const WINDOW = { x: 430, y: 300, r: 98 } as const;

/** Hills and trees on a rainy night, soft, as through wet glass. */
function nightView(): string {
  const dense = 4;
  const { canvas, c } = newCanvas(TREE_VIEW.w * dense, TREE_VIEW.h * dense);
  c.setTransform(
    dense,
    0,
    0,
    dense,
    -TREE_VIEW.x * dense,
    -TREE_VIEW.y * dense,
  );
  const { x, y, w, h } = TREE_VIEW;
  const sky = c.createLinearGradient(0, y, 0, y + h);
  sky.addColorStop(0, "#22315c");
  sky.addColorStop(0.62, "#48649a");
  sky.addColorStop(1, "#33507c");
  c.fillStyle = sky;
  c.fillRect(x, y, w, h);
  const r = rng(21);
  const woods = [
    { foot: 366, tall: 74, step: 17, color: "#33497a", blur: 2.4 },
    { foot: 388, tall: 84, step: 26, color: "#22335c", blur: 1.4 },
    { foot: 420, tall: 74, step: 34, color: "#14203f", blur: 0.6 },
  ];
  for (const wood of woods) {
    c.filter = `blur(${wood.blur * dense}px)`;
    c.fillStyle = wood.color;
    c.fillRect(x - 10, wood.foot - 14, w + 20, h);
    for (
      let tx = x - 12;
      tx < x + w + 12;
      tx += wood.step * (0.7 + r() * 0.6)
    ) {
      const tall = wood.tall * (0.65 + r() * 0.5),
        half = tall * 0.2;
      c.beginPath();
      for (let tier = 0; tier < 3; tier++) {
        const top = wood.foot - tall + tier * tall * 0.24,
          wide = half * (0.55 + tier * 0.26);
        c.moveTo(tx, top);
        c.lineTo(tx + wide, top + tall * 0.42);
        c.lineTo(tx - wide, top + tall * 0.42);
        c.closePath();
      }
      c.fill();
    }
  }
  return canvas.toDataURL("image/png");
}

/** The den's own roof over the part of the room a film sees, at its density. */
function roofSlot(): string {
  const { x, w } = ROOM,
    { y, h } = ROOF_RECT;
  const { canvas, c } = newCanvas(w * ROOM_DENSE, h * ROOM_DENSE);
  c.setTransform(
    ROOM_DENSE,
    0,
    0,
    ROOM_DENSE,
    -x * ROOM_DENSE,
    -y * ROOM_DENSE,
  );
  boardRoof(c);
  return `<image data-paint="roof" href="${canvas.toDataURL("image/png")}" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="none"/>`;
}

/** The den's drawing without its day: no sun, no bird, no lit bulbs. */
function atNight(art: string) {
  const without = (what: string, pattern: RegExp) => {
    const next = art.replace(pattern, "");
    if (next === art) throw new Error(`Treehouse: no ${what} to take out`);
    art = next;
  };
  without(
    "daylight drawing",
    /<g data-fallback="([\w-]+)">[\s\S]*?<\/g><!--\/fallback:\1-->/g,
  );
  without("glint or sun patch", /<\w+ class="den-lit"[^>]*\/>/g);
  without("cloud", /<image[^>]*data-paint="cloud"[^>]*\/>/);
  without("bird", /<image[^>]*data-paint="bird"[^>]*\/>/);
  without("bulb glow", /<circle[^>]*fill="url\(#den-glow\)"[^>]*\/>/g);
  without("firefly", /<circle[^>]*class="den-m den-twinkle"[^>]*\/>/g);
  without("wandering firefly", /<g class="den-m den-mote"[^>]*>[\s\S]*?<\/g>/g);
  const roof = /<image[^>]*data-paint="roof"[^>]*\/>/;
  if (!roof.test(art)) throw new Error("Treehouse: no roof to paint");
  return art
    .replace(roof, roofSlot())
    .replace('data-paint="view"', `data-paint="view" href="${nightView()}"`);
}

/** The room as one picture, painted as the game paints it. */
export async function paintTreehouse(): Promise<Picture> {
  const art = await autoPaint(atNight(tree()), "series-tree");
  const color = (name: string) =>
    art.match(new RegExp(`--den-${name}:([^;"]+)`))?.[1] ?? "#888";
  const style = `<style>${["w", "wd", "wh", "wo", "wo2"].map((k) => `.${k}{fill:${color(k)}}`).join("")}</style>`;
  const inner = art
    .slice(art.indexOf(">") + 1, art.lastIndexOf("</svg>"))
    .replaceAll("var(--den-wo)", color("wo"));
  return rasterize("Treehouse", style + inner, ROOM, ROOM_DENSE);
}
