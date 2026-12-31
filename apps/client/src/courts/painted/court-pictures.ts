/**
 * A painted court's pictures (scripts/court-blender paints them): fetched
 * and decoded behind the loading screen, drawn into the arena's textures by
 * its paint jobs (court-paint/), then let go. Nothing of them is held, or
 * fetched, while people fight.
 */
import { pictureReady } from "../../art/picture-ready";
import type { CourtArt, Ctx, Rect } from "../types";

type Loaded = HTMLImageElement | "failed";

export class CourtPictures<Name extends string> {
  /** Decoded and waiting for its paint job, or failed. */
  private loaded = new Map<Name, Loaded>();
  private loading = new Set<Name>();

  constructor(
    /** Whose they are (for the log). */
    private court: string,
    private urls: Readonly<Record<Name, string>>,
    /** Its plain ground, shown where a picture didn't load. */
    private plain: string,
  ) {}

  /** Are all here, or failed? Asks for those that aren't; ask again next frame. */
  ready() {
    const missing = (Object.keys(this.urls) as Name[]).filter(
      (name) => !this.loaded.has(name),
    );
    for (const name of missing)
      if (!this.loading.has(name)) void this.load(name);
    return missing.length === 0;
  }

  /** The court is painted (or left): give their memory back. */
  drop() {
    this.loaded.clear();
  }

  /** Draw the part `from` of a picture (its own pixels) over `to` (world px). */
  draw(c: Ctx, name: Name, from: Rect, to: Rect) {
    const picture = this.loaded.get(name);
    if (picture instanceof HTMLImageElement) {
      c.imageSmoothingQuality = "high";
      const { x, y, w, h } = to;
      c.drawImage(picture, from.x, from.y, from.w, from.h, x, y, w, h);
      return;
    }
    if (!picture)
      console.error(
        `court "${this.court}": picture "${name}" was drawn before it loaded; its plain ground shows instead`,
      );
    c.fillStyle = this.plain;
    c.fillRect(to.x, to.y, to.w, to.h);
  }

  private async load(name: Name) {
    this.loading.add(name);
    const image = new Image();
    image.decoding = "async";
    let got: Loaded = image;
    try {
      image.src = this.urls[name];
      await pictureReady(image);
    } catch (error) {
      got = "failed";
      console.error(
        `court "${this.court}": picture "${name}" didn't load: ${error instanceof Error ? error.message : String(error)}; its plain ground shows instead`,
      );
    }
    this.loading.delete(name);
    this.loaded.set(name, got);
  }
}

/** How a painted court's pictures lie (scripts/court-blender/ship.py writes
 * it with them). World px, but for `density` and `blocks`. */
export interface PaintedFrame {
  /** The `court` and `blocks` pictures' pixels per world px. */
  density: number;
  width: number;
  height: number;
  /** How tall the strips above and below the floor are, and the far side. */
  stands: number;
  apron: number;
  beyond: number;
  surround: Rect;
  /** The room round a piece of cover's footprint. */
  pad: number;
  /** Each piece of cover's place in `blocks` (its own pixels), by its index
   * in the court's layout. */
  blocks: readonly Rect[];
}

/**
 * A court drawn whole from its painted pictures: `court` (the floor, the
 * stands and the apron in one, so they meet without a seam), `beyond` (at
 * 1), `around` (at half) and `blocks`.
 */
export function paintedCourt(
  pictures: CourtPictures<"court" | "beyond" | "around" | "blocks">,
  frame: PaintedFrame,
): CourtArt {
  const { density, width, height, stands, apron, beyond, pad } = frame;
  /** A strip of the court's picture from world y `y`, `h` tall. */
  const strip = (c: Ctx, y: number, h: number) =>
    pictures.draw(
      c,
      "court",
      {
        x: 0,
        y: (y + stands) * density,
        w: width * density,
        h: h * density,
      },
      { x: 0, y: 0, w: width, h },
    );
  return {
    pictures,
    floor: (c) => strip(c, 0, height),
    stands: (c) => strip(c, -stands, stands),
    apron: (c) => strip(c, height, apron),
    beyond: (c) => {
      const all = { x: 0, y: 0, w: width, h: beyond };
      pictures.draw(c, "beyond", all, all);
    },
    surround: (c) => {
      const { w, h } = frame.surround;
      const from = { x: 0, y: 0, w: w / 2, h: h / 2 };
      pictures.draw(c, "around", from, { x: 0, y: 0, w, h });
    },
    block: (c, foot, index) => {
      const from = frame.blocks[index];
      if (!from)
        throw new Error(`painted court: no picture for block ${index}`);
      pictures.draw(c, "blocks", from, {
        x: foot.x - pad,
        y: foot.y - pad,
        w: foot.w + pad * 2,
        h: foot.h + pad * 2,
      });
    },
  };
}
