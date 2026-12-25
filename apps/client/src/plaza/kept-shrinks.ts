/**
 * Shrunk pictures kept, instead of made again every frame
 * (docs/network-performance.md, "Heat").
 *
 * With "high" smoothing, Chromium draws a picture well under its own size
 * from smaller copies of it (mipmaps). A canvas or an ImageBitmap brings
 * none, so it made them again for every such draw, each in a render pass of
 * its own: 60 to 75 a frame in the Plaza at Low graphics, 140 in a crowd at
 * High. Here the picture it would have blended is made once and kept, and
 * drawn with plain bilinear smoothing: the same pixels to the eye, no passes.
 *
 * The blend, measured in Chromium (tests/visual/plaza-kept-shrinks.spec.ts):
 * at a scale s the picture is taken between two halvings, log2(1/s) − 0.5
 * of them down. Another engine blends its own way, so it keeps drawing.
 */
import { canvas2d } from "../app/canvas2d";

/** What may be kept: it never changes once drawn. */
export type StillPicture = HTMLCanvasElement | ImageBitmap;

/** Halvings are told apart in steps this fine: a level or two of colour. */
const STEP = 1 / 16;
/** The most pixels kept (4 bytes each); the longest unused go first. */
const MOST_PIXELS = 6_000_000;

/** From this scale up, a picture is drawn from itself alone. */
const WHOLE_SCALE = Math.SQRT1_2;
/** How far down its halvings a picture is taken at a scale, in STEPs. */
export const halvingsAt = (scale: number) =>
  Math.max(0, Math.round((Math.log2(1 / scale) - 0.5) / STEP) * STEP);

/** Half the size, each pixel the mean of the four it covers. */
function halve(from: StillPicture): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = Math.max(1, from.width >> 1);
  c.height = Math.max(1, from.height >> 1);
  const g = canvas2d(c, "a halved picture");
  g.imageSmoothingQuality = "low";
  g.drawImage(from, 0, 0, c.width, c.height);
  return c;
}

/** The picture part way between `from` and its half: `share` of the half. */
function between(from: StillPicture, share: number): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = from.width;
  c.height = from.height;
  const g = canvas2d(c, "a shrunk picture");
  g.imageSmoothingQuality = "low";
  g.globalAlpha = 1 - share;
  g.drawImage(from, 0, 0);
  // Added, not laid over: the two shares sum to the whole, clear parts too.
  g.globalCompositeOperation = "lighter";
  g.globalAlpha = share;
  g.drawImage(halve(from), 0, 0, c.width, c.height);
  return c;
}

/** `picture` as Chromium would blend it `halvings` down. */
function shrunk(picture: StillPicture, halvings: number): StillPicture {
  let from = picture;
  for (let i = 1; i <= halvings; i++) from = halve(from);
  const share = halvings % 1;
  return share ? between(from, share) : from;
}

export class KeptShrinks {
  /** What was made of each picture, by how far down its halvings. */
  private made = new Map<StillPicture, Map<number, HTMLCanvasElement>>();
  private pixels = 0;

  /** The picture to draw, bilinearly, for `picture` at this scale. */
  at(picture: StillPicture, scale: number): StillPicture {
    const halvings = halvingsAt(scale);
    if (!halvings) return picture;
    const mine = this.made.get(picture) ?? new Map();
    // Last used, last to go.
    this.made.delete(picture);
    this.made.set(picture, mine);
    let kept = mine.get(halvings);
    if (!kept) {
      kept = shrunk(picture, halvings) as HTMLCanvasElement;
      mine.set(halvings, kept);
      this.pixels += kept.width * kept.height;
      this.makeRoom(picture);
    }
    return kept;
  }

  /** Let the longest unused go, never the one being drawn. */
  private makeRoom(drawing: StillPicture) {
    for (const [picture] of this.made) {
      if (this.pixels <= MOST_PIXELS || picture === drawing) return;
      this.drop(picture);
    }
  }
  private drop(picture: StillPicture) {
    for (const c of this.made.get(picture)?.values() ?? []) {
      this.pixels -= c.width * c.height;
      c.width = c.height = 0;
    }
    this.made.delete(picture);
  }
  release() {
    for (const picture of [...this.made.keys()]) this.drop(picture);
  }
}

/** Chromium's blend is the one kept here (Chrome on iPhone is Safari's). */
export const blendsLikeChromium = (agent: string) =>
  /\bChrom(e|ium)\//.test(agent);

/**
 * Have `g` draw the pictures `isStill` vouches for from what `kept` holds,
 * wherever "high" smoothing would have made them smaller copies.
 */
export function drawFromKept(
  g: CanvasRenderingContext2D,
  kept: KeptShrinks,
  isStill: (source: CanvasImageSource) => source is StillPicture,
) {
  const draw = g.drawImage.bind(g) as (...a: unknown[]) => void;
  g.drawImage = (source: CanvasImageSource, ...at: number[]) => {
    // (A part of a picture, eight numbers, is drawn as asked.)
    if (at.length > 4 || g.imageSmoothingQuality !== "high" || !isStill(source))
      return draw(source, ...at);
    const [x, y, w = source.width, h = source.height] = at,
      m = g.getTransform(),
      scale = Math.min(
        (Math.hypot(m.a, m.b) * w) / source.width,
        (Math.hypot(m.c, m.d) * h) / source.height,
      );
    if (!(scale > 0) || scale >= WHOLE_SCALE) return draw(source, ...at);
    g.imageSmoothingQuality = "low";
    draw(kept.at(source, scale), x, y, w, h);
    g.imageSmoothingQuality = "high";
  };
}
