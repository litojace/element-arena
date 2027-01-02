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
/** What may be kept: it never changes once drawn. */
export type StillPicture = HTMLCanvasElement | ImageBitmap;

/** Halvings are told apart in steps this fine: a level or two of colour. */
const STEP = 1 / 16;
/**
 * A picture made this near (in halvings: 15% in size) stands in while the
 * scale moves. A body that breathes and squashes runs through many scales,
 * and each was made: up to 32 of one piece, a millisecond and more apiece on
 * an older phone's page thread.
 */
const NEAR = 0.2;
/** Asked for this many frames in a row, a scale has settled: it gets its own. */
export const SETTLED_FRAMES = 60;
/** The most pixels kept (4 bytes each). */
const MOST_PIXELS = 6_000_000;
/** Unused this long (ms), a picture may go to make room for another. */
const UNUSED = 2000;

/** From this scale up, a picture is drawn from itself alone. */
const WHOLE_SCALE = Math.SQRT1_2;
/** How far down its halvings a picture is taken at a scale, in STEPs. */
export const halvingsAt = (scale: number) =>
  Math.max(0, Math.round((Math.log2(1 / scale) - 0.5) / STEP) * STEP);

interface Size {
  width: number;
  height: number;
}
/** Each picture's size, which never changes: asking a bitmap for it at every
 *  draw cost more than finding what is kept of it. */
const sizes = new WeakMap<StillPicture, Size>();
function sizeOf(picture: StillPicture): Size {
  let size = sizes.get(picture);
  if (!size)
    sizes.set(
      picture,
      (size = { width: picture.width, height: picture.height }),
    );
  return size;
}

/** A canvas nobody sees, `width` by `height`, that draws bilinearly. */
function scratch(width: number, height: number, what: string) {
  const c = new OffscreenCanvas(width, height),
    g = c.getContext("2d");
  if (!g) throw new Error(`No 2D context for ${what} (${width}x${height})`);
  g.imageSmoothingQuality = "low";
  return { c, g };
}

/** Half the size, each pixel the mean of the four it covers. */
function halve(from: CanvasImageSource & Size): OffscreenCanvas {
  const { c, g } = scratch(
    Math.max(1, from.width >> 1),
    Math.max(1, from.height >> 1),
    "a halved picture",
  );
  g.drawImage(from, 0, 0, c.width, c.height);
  return c;
}

/** The picture part way between `from` and its half: `share` of the half. */
function between(from: CanvasImageSource & Size, share: number) {
  const { c, g } = scratch(from.width, from.height, "a shrunk picture");
  g.globalAlpha = 1 - share;
  g.drawImage(from, 0, 0);
  // Added, not laid over: the two shares sum to the whole, clear parts too.
  g.globalCompositeOperation = "lighter";
  g.globalAlpha = share;
  g.drawImage(halve(from), 0, 0, c.width, c.height);
  return c;
}

/** `picture` as Chromium would blend it `halvings` down (more than none).
 *  A bitmap: dearer to make as a canvas, and to draw from in every frame. */
function shrunk(picture: StillPicture, halvings: number): ImageBitmap {
  const share = halvings % 1;
  let from: StillPicture | OffscreenCanvas = picture;
  for (let i = 1; i <= halvings; i++) from = halve(from);
  const made = share ? between(from, share) : (from as OffscreenCanvas);
  return made.transferToImageBitmap();
}

/** What was made of one picture, by how far down its halvings. */
interface Made {
  at: Map<number, ImageBitmap>;
  /** When it was last drawn (the frame's time, ms). */
  used: number;
  /** The scales it was asked for without having them (halvings), each with
   *  the frames in a row up to the last. (Two trees share one picture.) */
  wants: Map<number, { frame: number; inARow: number }>;
}

export class KeptShrinks {
  private made = new Map<StillPicture, Made>();
  private pixels = 0;
  private now = 0;
  private frame = 0;
  /** One picture a frame may be made: a crowd coming into view made dozens
   *  in one, a hitch. The others draw themselves until their turn. */
  private mayMake = true;

  /** A new frame begins, at `now` (ms). */
  nextFrame(now: number) {
    this.now = now;
    this.frame++;
    this.mayMake = true;
  }

  /**
   * The picture to draw, bilinearly, for `picture` at this scale; none when
   * it has to wait its turn, or the room is full of pictures in use. (Letting
   * one of those go would have a crowd too big for the room make every
   * picture again in every frame.)
   */
  at(picture: StillPicture, scale: number): StillPicture | undefined {
    const halvings = halvingsAt(scale);
    if (!halvings) return picture;
    const mine = this.made.get(picture);
    if (!mine) return this.make(picture, halvings);
    mine.used = this.now;
    const exact = mine.at.get(halvings);
    if (exact) return exact;
    const near = nearest(mine.at, halvings);
    if (near && !this.settled(mine, halvings)) return near;
    return this.make(picture, halvings) ?? near;
  }

  /** Whether `halvings` was asked for in enough frames in a row. */
  private settled(mine: Made, halvings: number) {
    const was = mine.wants.get(halvings);
    if (!was || was.frame < this.frame - 1) {
      mine.wants.set(halvings, { frame: this.frame, inARow: 1 });
      return false;
    }
    if (was.frame !== this.frame) {
      was.frame = this.frame;
      was.inARow++;
    }
    return was.inARow >= SETTLED_FRAMES;
  }

  private make(picture: StillPicture, halvings: number) {
    if (!this.mayMake || !this.hasRoom()) return undefined;
    this.mayMake = false;
    const kept = shrunk(picture, halvings);
    let mine = this.made.get(picture);
    if (!mine)
      this.made.set(
        picture,
        (mine = { at: new Map(), used: this.now, wants: new Map() }),
      );
    mine.at.set(halvings, kept);
    mine.wants.delete(halvings);
    this.pixels += kept.width * kept.height;
    return kept;
  }

  /** Whether one more may be made, once those long unused have gone. */
  private hasRoom() {
    if (this.pixels < MOST_PIXELS) return true;
    const unused = [...this.made]
      .filter(([, { used }]) => this.now - used >= UNUSED)
      .sort(([, a], [, b]) => a.used - b.used);
    for (const [picture] of unused) {
      this.drop(picture);
      if (this.pixels < MOST_PIXELS) return true;
    }
    return false;
  }
  private drop(picture: StillPicture) {
    for (const kept of this.made.get(picture)?.at.values() ?? []) {
      this.pixels -= kept.width * kept.height;
      kept.close();
    }
    this.made.delete(picture);
  }
  release() {
    for (const picture of [...this.made.keys()]) this.drop(picture);
  }
}

/** The one made nearest to `halvings` down, if any is NEAR. */
function nearest(made: ReadonlyMap<number, ImageBitmap>, halvings: number) {
  let best: ImageBitmap | undefined,
    off = NEAR;
  for (const [at, kept] of made) {
    const by = Math.abs(at - halvings);
    if (by <= off) [best, off] = [kept, by];
  }
  return best;
}

/** Chromium's blend is the one kept here (Chrome on iPhone is Safari's). */
export const blendsLikeChromium = (agent: string) =>
  /\bChrom(e|ium)\//.test(agent);

/** Finds what to draw, bilinearly, for a picture shown w × h; none when it
 *  draws itself. */
type Smaller = (
  source: CanvasImageSource,
  w: number,
  h: number,
) => StillPicture | undefined;
/** Each canvas that draws from kept pictures (drawFromKept), and its way. */
const smallers = new WeakMap<CanvasRenderingContext2D, Smaller>();
/** What `g` would draw for `source` w × h, for whoever draws it their own way
 *  (plaza-tail.ts): a picture to draw bilinearly; none, to draw `source`. */
export const keptFor = (
  g: CanvasRenderingContext2D,
  ...shown: Parameters<Smaller>
) => smallers.get(g)?.(...shown);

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
  const smallerOf = (source: StillPicture, w: number, h: number) => {
    // (A root: Math.hypot is dearer.)
    const { width, height } = sizeOf(source),
      m = g.getTransform(),
      scale = Math.min(
        (Math.sqrt(m.a * m.a + m.b * m.b) * w) / width,
        (Math.sqrt(m.c * m.c + m.d * m.d) * h) / height,
      );
    if (!(scale > 0) || scale >= WHOLE_SCALE) return undefined;
    return kept.at(source, scale);
  };
  const mayKeep = (source: CanvasImageSource): source is StillPicture =>
    g.imageSmoothingQuality === "high" && isStill(source);
  smallers.set(g, (source, w, h) =>
    mayKeep(source) ? smallerOf(source, w, h) : undefined,
  );
  g.drawImage = (source: CanvasImageSource, ...at: number[]) => {
    // (A part of a picture, eight numbers, is drawn as asked.)
    if (at.length > 4 || !mayKeep(source)) return draw(source, ...at);
    const { width, height } = sizeOf(source),
      [x, y, w = width, h = height] = at,
      smaller = smallerOf(source, w, h);
    if (!smaller) return draw(source, ...at);
    g.imageSmoothingQuality = "low";
    draw(smaller, x, y, w, h);
    g.imageSmoothingQuality = "high";
  };
}
