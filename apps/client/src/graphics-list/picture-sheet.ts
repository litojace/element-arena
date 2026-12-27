import type Phaser from "phaser";
import { addCanvasTexture } from "../canvas-texture";
import type { G } from "../fx-kits";
import { canvasGraphics } from "../skins/fx-canvas";
import { COMMAND } from "./commands";
import { roundCut } from "./round-cut";
import { snugOutline } from "./snug-outline";
import { drawInPlace } from "./still-drawings";
import { OWN_COLOURS, keepStill, ownList, type Still } from "./stills";

/** What `draw` fills is taken out of what the picture has so far. */
export type Erase = (draw: () => void) => void;
/** One picture of a sheet. */
export interface Picture {
  /** Draws it round (0, 0), all of it, in filled shapes. */
  draw: (g: G, erase: Erase) => void;
  /** Pixels it is painted in, a world unit: `DENSITY` unless told. "screen":
   * as many as the battle's screen shows, for thin lines that must neither
   * blur nor break up. */
  density?: number | "screen";
  /** Corners of the outline it is laid as: more for a large round one. */
  sides?: number;
}
/** Sharp on a phone's screen, which shows 0.8 (Low) to 1.3 a world unit. */
const DENSITY = 2;
const SIDES = 8;
/** The sheet's width, and the empty pixels between two pictures. */
const WIDTH = 1024,
  GAP = 2;

type Textures = Phaser.Textures.TextureManager;
type Pt = { x: number; y: number };
/** A picture's place: its outline round (0, 0), and where on the sheet it is. */
interface Placed {
  picture: Picture;
  density: number;
  outline: Pt[];
  /** Its box's upper left corner, round (0, 0) and on the sheet. */
  left: number;
  top: number;
  x: number;
  y: number;
}

/**
 * Drawings of many small shapes that never change (a clump of a hedge), all
 * painted on one texture, as its champion comes into a battle
 * (skill-fx/champion-pictures.ts). From then on each is one flat shape with its picture
 * on it, where a still drawing (still-drawings.ts) is every triangle again, and
 * a renderer pays for each one's edges and for all that lies hidden under
 * another. For a drawing of a few large shapes a still drawing is the lighter.
 */
export class PictureSheet<Name extends string> {
  private sheet?: {
    canvas: HTMLCanvasElement;
    placed: Map<Name, Placed>;
    screen: number;
  };
  private readonly laid = new WeakMap<
    Textures,
    { stills: Map<Name, Still>; screen: number }
  >();

  /** `key`: its texture's name, its own. */
  constructor(
    private readonly key: string,
    private readonly pictures: ReadonlyMap<Name, Picture>,
  ) {}

  /** Put picture `name` at (x, y), `wider` and `higher` than it was drawn,
   * and tinted `color`: a picture painted white takes it whole. */
  put(
    g: G,
    name: Name,
    x: number,
    y: number,
    {
      wider = 1,
      higher = 1,
      alpha = 1,
      color = OWN_COLOURS,
    }: {
      wider?: number;
      higher?: number;
      /** A canvas paints its own at full strength: there it goes half way. */
      alpha?: number;
      color?: number;
    } = {},
  ) {
    const picture = this.pictures.get(name),
      list = ownList(g);
    if (!picture)
      throw new Error(`PictureSheet ${this.key}: it has no picture "${name}"`);
    if (alpha <= (list ? 0 : 0.5)) return;
    if (!list) {
      drawInPlace(g, x, y, wider, higher, (g) =>
        picture.draw(g, () => {
          throw new Error(
            `PictureSheet ${this.key}: "${name}" takes paint out, which only a canvas can: ask fits() first`,
          );
        }),
      );
      return;
    }
    const still = this.addTo(g.scene.textures).stills.get(name)!;
    list.push(COMMAND.STILL, still.id, x, y, wider, higher, alpha, color);
  }

  /** Whether this layer can show its pictures, "screen" ones as sharp as its
   * camera is close: one closer than they were painted for would blur them. */
  fits(g: G) {
    if (!ownList(g)) return false;
    const { textures, cameras } = g.scene;
    return this.addTo(textures).screen >= cameras.main.zoom;
  }

  /** Its pictures in a game's textures: added to them the first time, and
   * again for a screen that shows more pixels a world unit (`screen`) than
   * they were painted for. Painted once, however many games there are. */
  addTo(textures: Textures, screen?: number) {
    const before = this.laid.get(textures);
    if (before && !(this.followsScreen && (screen ?? 0) > before.screen))
      return before;
    const { canvas, placed, ...painted } = this.painted(screen ?? DENSITY),
      // The ones before stay: a frame still to be drawn may hold them.
      key = before ? `${this.key}@${painted.screen}` : this.key;
    addCanvasTexture(textures, key, canvas);
    const texture = textures.get(key).source[0].glTexture!,
      laid = {
        screen: painted.screen,
        stills: new Map(
          [...placed].map(([name, place]) => [
            name,
            keepStill({ ...meshOn(canvas, place), texture }),
          ]),
        ),
      };
    this.laid.set(textures, laid);
    return laid;
  }

  /** The sheet, painted for a screen: the last one, if it was for the same. */
  private painted(screen: number) {
    if (!this.sheet || (this.followsScreen && this.sheet.screen !== screen))
      this.sheet = { ...this.paint(screen), screen };
    return this.sheet;
  }

  private get followsScreen() {
    return [...this.pictures.values()].some((p) => p.density === "screen");
  }

  private paint(screen: number) {
    const placed = this.place(screen),
      canvas = document.createElement("canvas"),
      ctx = canvas.getContext("2d");
    if (!ctx)
      throw new Error(`PictureSheet ${this.key}: no canvas to paint on`);
    canvas.width = WIDTH;
    canvas.height = placed.height;
    const g = canvasGraphics(ctx);
    for (const { picture, density: d, left, top, x, y } of placed.at.values()) {
      ctx.setTransform(d, 0, 0, d, x - left * d, y - top * d);
      picture.draw(g, (draw) => {
        ctx.globalCompositeOperation = "destination-out";
        draw();
        ctx.globalCompositeOperation = "source-over";
      });
    }
    return { canvas, placed: placed.at };
  }

  /** Where each goes: in rows, the highest first. */
  private place(screen: number) {
    const all = [...this.pictures].map(([name, picture]) => {
      const { draw, sides = SIDES } = picture,
        density =
          picture.density === "screen" ? screen : (picture.density ?? DENSITY),
        // Round what it takes out too, which stays clear of the next one.
        outline = snugOutline(
          (g) => draw(g, (erase) => erase()),
          sides,
          1 / density,
        ),
        xs = outline.map((p) => p.x),
        ys = outline.map((p) => p.y),
        [left, top] = [Math.min(...xs), Math.min(...ys)];
      return {
        name,
        wide: Math.ceil((Math.max(...xs) - left) * density) + GAP,
        high: Math.ceil((Math.max(...ys) - top) * density) + GAP,
        of: { picture, density, outline, left, top },
      };
    });
    const at = new Map<Name, Placed>();
    let x = GAP,
      y = GAP,
      row = 0;
    for (const { name, wide, high, of } of all.sort(
      (p, q) => q.high - p.high,
    )) {
      if (x + wide > WIDTH) {
        x = GAP;
        y += row;
        row = 0;
      }
      at.set(name, { ...of, x, y });
      x += wide;
      row = Math.max(row, high);
    }
    return { at, height: y + row };
  }
}

/** The mesh a picture is laid as: its outline, cut into triangles. */
function meshOn(
  sheet: HTMLCanvasElement,
  { outline, density, left, top, x, y }: Placed,
) {
  const corners = Array.from(roundCut(outline.length), (i) => outline[i]);
  return {
    vertices: corners.length,
    xy: Float32Array.from(corners.flatMap((p) => [p.x, p.y])),
    uv: Float32Array.from(
      corners.flatMap((p) => [
        (x + (p.x - left) * density) / sheet.width,
        (y + (p.y - top) * density) / sheet.height,
      ]),
    ),
    // White: the picture has its colours.
    tint: new Uint32Array(corners.length).fill(0xffffffff),
  };
}
