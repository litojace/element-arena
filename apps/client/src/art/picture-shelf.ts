/**
 * Pictures a painter needs once: fetched and decoded behind a loading
 * screen, drawn into the canvases they are for, then let go, so that a phone
 * never holds them beside the textures they became (story/court/, courts/).
 * Two painters can want the same picture (the battle and the results'
 * stage): it stays until both have let it go.
 */
import { pictureReady } from "./picture-ready";

type Picture = HTMLImageElement | "failed";
type Rect = { x: number; y: number; w: number; h: number };

/**
 * How long a picture may take to come before its painter stops waiting (ms):
 * a court then shows in its plain colours, its cover still there to see.
 */
export const PICTURE_WAIT_MS = 15_000;

/** Rejects once a picture has had its time; `done` stops the clock. */
function timeUp() {
  let done = () => {};
  const late = new Promise<never>((_, reject) => {
    const clock = setTimeout(
      () => reject(new Error(`not here after ${PICTURE_WAIT_MS} ms`)),
      PICTURE_WAIT_MS,
    );
    done = () => clearTimeout(clock);
  });
  return { late, done };
}

export class PictureShelf {
  /** By name: decoded and waiting to be drawn, or failed. */
  private readonly here = new Map<string, Picture>();
  private readonly coming = new Map<string, Promise<void>>();
  /** By name: who still needs it. */
  private readonly wantedBy = new Map<string, Set<string>>();

  /** `urlOf` gives a picture's address, or throws saying what is missing. */
  constructor(private readonly urlOf: (name: string) => string) {}

  /**
   * Whether these pictures are all here (or have failed: their painter then
   * shows its plain colour). Asks for those that aren't; ask again next
   * frame. They stay until `owner` drops them; the log names it too.
   */
  ready(names: readonly string[], owner: string) {
    this.hold(names, owner);
    const missing = names.filter((name) => !this.here.has(name));
    for (const name of missing) void this.load(name, owner);
    return missing.length === 0;
  }

  /** The same, for a painter that can wait. */
  async whenReady(names: readonly string[], owner: string) {
    this.hold(names, owner);
    await Promise.all(
      names.map((name) => !this.here.has(name) && this.load(name, owner)),
    );
  }

  /** `owner` has drawn them (or never will): their memory goes back once nobody needs them. */
  drop(names: readonly string[], owner: string) {
    for (const name of names) {
      const others = this.wantedBy.get(name);
      others?.delete(owner);
      if (others?.size) continue;
      this.wantedBy.delete(name);
      this.here.delete(name);
    }
  }

  /**
   * Draw a picture over `to`, or the part `from` of it (its own px); a flat
   * `plain` where it failed. Says whether the picture was drawn.
   */
  draw(
    c: CanvasRenderingContext2D,
    name: string,
    to: Rect,
    { plain, from }: { plain?: string; from?: Rect } = {},
  ) {
    const picture = this.here.get(name);
    if (picture instanceof HTMLImageElement) {
      c.imageSmoothingQuality = "high";
      if (from)
        c.drawImage(
          picture,
          from.x,
          from.y,
          from.w,
          from.h,
          to.x,
          to.y,
          to.w,
          to.h,
        );
      else c.drawImage(picture, to.x, to.y, to.w, to.h);
      return true;
    }
    if (plain) {
      c.fillStyle = plain;
      c.fillRect(to.x, to.y, to.w, to.h);
    }
    return false;
  }

  private hold(names: readonly string[], owner: string) {
    for (const name of names) {
      const owners = this.wantedBy.get(name) ?? new Set();
      this.wantedBy.set(name, owners.add(owner));
    }
  }

  private load(name: string, owner: string) {
    let job = this.coming.get(name);
    if (!job) {
      job = this.fetch(name, owner).finally(() => this.coming.delete(name));
      this.coming.set(name, job);
    }
    return job;
  }

  private async fetch(name: string, owner: string) {
    const image = new Image();
    image.decoding = "async";
    let got: Picture = image;
    const { late, done } = timeUp();
    try {
      image.src = this.urlOf(name);
      await Promise.race([pictureReady(image), late]);
    } catch (error) {
      got = "failed";
      console.error(
        `${owner}: picture "${name}" didn't load: ${error instanceof Error ? error.message : String(error)}; its plain ground shows instead`,
      );
    } finally {
      done();
    }
    // Dropped before it came: nobody will draw it.
    if (this.wantedBy.has(name)) this.here.set(name, got);
  }
}
