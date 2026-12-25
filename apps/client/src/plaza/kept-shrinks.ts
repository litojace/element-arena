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
/** The most pixels kept (4 bytes each). */
const MOST_PIXELS = 6_000_000;
/** Unused this long (ms), a picture may go to make room for another. */
const UNUSED = 2000;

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

/** What was made of one picture, by how far down its halvings. */
interface Made {
  at: Map<number, HTMLCanvasElement>;
  /** When it was last drawn (performance.now). */
  used: number;
}

export class KeptShrinks {
  /** The longest unused first. */
  private made = new Map<StillPicture, Made>();
  private pixels = 0;

  /**
   * The picture to draw, bilinearly, for `picture` at this scale; none when
   * the room is full of pictures in use. (Letting one of those go would have
   * a crowd too big for the room make every picture again in every frame.)
   */
  at(picture: StillPicture, scale: number): StillPicture | undefined {
    const halvings = halvingsAt(scale);
    if (!halvings) return picture;
    const now = performance.now(),
      mine = this.made.get(picture) ?? { at: new Map(), used: now };
    let kept = mine.at.get(halvings);
    if (!kept) {
      if (!this.hasRoom(now)) return undefined;
      kept = shrunk(picture, halvings) as HTMLCanvasElement;
      mine.at.set(halvings, kept);
      this.pixels += kept.width * kept.height;
    }
    mine.used = now;
    this.made.delete(picture);
    this.made.set(picture, mine);
    return kept;
  }

  /** Whether one more may be made, once those long unused have gone. */
  private hasRoom(now: number) {
    for (const [picture, { used }] of this.made) {
      if (this.pixels < MOST_PIXELS || now - used < UNUSED) break;
      this.drop(picture);
    }
    return this.pixels < MOST_PIXELS;
  }
  private drop(picture: StillPicture) {
    const at = this.made.get(picture)?.at;
    for (const c of at?.values() ?? []) {
      this.pixels -= c.width * c.height;
      c.width = c.height = 0;
    }
    // (Emptied too: `at` may be about to add another scale of this picture.)
    at?.clear();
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
  // (Looked up at each draw, not held: a test that counts or records the
  // canvas's draws replaces it on the prototype later.)
  const native = Object.getPrototypeOf(g) as CanvasRenderingContext2D,
    draw = (...a: unknown[]) =>
      void (native.drawImage as (...a: unknown[]) => void).apply(g, a);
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
    const smaller = kept.at(source, scale);
    if (!smaller) return draw(source, ...at);
    g.imageSmoothingQuality = "low";
    draw(smaller, x, y, w, h);
    g.imageSmoothingQuality = "high";
  };
}
