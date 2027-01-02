/**
 * A comic's painted pictures on their way into its panels, each held once.
 * A node stands in one place, so a picture that is put in several panels is
 * copied for all but the last, which has it itself. (Every still and prop
 * was there twice till 2 Jan 2027: 174 MB of the heaviest comic's 650.) And
 * a copy has pixels only on the page being read and those beside it: a crowd
 * that stands through a chapter was copied for every page of it, 135 MB.
 */
import { drawOver, emptyCanvas } from "./scenery/picture-canvas";

/** What is laid on a picture in the panel it is put in, and only there. */
export type Finish = (picture: HTMLCanvasElement) => void;

/** A picture's copy in a panel. */
interface Copy {
  canvas: HTMLCanvasElement;
  of: HTMLCanvasElement;
  page: number;
  width: number;
  height: number;
  finish?: Finish;
  /** Whether it has its pixels. */
  drawn: boolean;
}

/** How many pages from the one being read a copy still has its pixels. */
const BESIDE = 1;

export class PicturesToPlace {
  /** How many times each is still wanted, by its key. */
  private readonly wanted = new Map<string, number>();
  /** Those put in several panels: what their copies are drawn from. */
  private readonly shared = new Set<string>();
  private readonly copies: Copy[] = [];
  /** Those somebody looks at just now, wherever they are (lend). */
  private readonly lent = new Set<Copy>();
  /** The page being read, once somebody reads. */
  private at?: number;

  /** `key`'s picture is wanted once more: to be put in a panel, or only to be
   *  looked at till then (`lookedAt`). */
  want(key: string) {
    this.wanted.set(key, (this.wanted.get(key) ?? 0) + 1);
  }

  /** One who wanted to look at `key`'s picture has. */
  lookedAt(key: string) {
    return this.spend(key);
  }

  /**
   * `picture`, `key`'s, to put in a panel of `page`: itself, if nobody wants
   * it after this, or else a copy, which may be empty while nobody is near.
   * `finish` lays what this panel has on it; one that copies are drawn from
   * never has that on itself.
   */
  take(
    key: string,
    picture: HTMLCanvasElement,
    page: number,
    finish?: Finish,
  ): HTMLCanvasElement {
    if (this.spend(key) && !(finish && this.shared.has(key))) {
      finish?.(picture);
      return picture;
    }
    this.shared.add(key);
    const { width, height } = picture;
    const canvas = emptyCanvas(width, height);
    const copy: Copy = {
      ...{ canvas, of: picture, page, width, height, finish },
      drawn: false,
    };
    this.copies.push(copy);
    if (this.isNear(copy)) fill(copy);
    return canvas;
  }

  /** `page` is read from now on: its copies are there, at once. Those of the
   *  pages beside it come by fillBeside, and the others go. */
  reading(page: number) {
    this.at = page;
    for (const copy of this.copies) if (copy.page === page) fill(copy);
    this.emptyFar();
  }

  /** The copies nobody is near have no pixels. (They keep their size till
   *  they are placed by it.) */
  emptyFar() {
    for (const copy of this.copies)
      if (!this.isNear(copy) && !this.lent.has(copy)) empty(copy);
  }

  /** The copies in `panel` have their pixels until what this returns is
   *  called, however far it is. */
  lend(panel: HTMLElement) {
    const here = this.copies.filter(({ canvas }) => panel.contains(canvas));
    for (const copy of here) {
      fill(copy);
      this.lent.add(copy);
    }
    return () => {
      for (const copy of here) this.lent.delete(copy);
      this.emptyFar();
    };
  }

  /** The copies of the pages beside the one being read, one at a time, each
   *  after a `pause`. */
  async fillBeside(pause: () => Promise<void>) {
    const { at } = this;
    for (const copy of this.copies.filter((c) => this.isNear(c) && !c.drawn)) {
      await pause();
      if (this.at !== at) return;
      fill(copy);
    }
  }

  private isNear = ({ page }: Copy) =>
    this.at === undefined || Math.abs(page - this.at) <= BESIDE;

  /** Whether that was the last one who wanted it. (Once it is gone, whoever
   *  comes unannounced has a copy.) */
  private spend(key: string) {
    const left = (this.wanted.get(key) ?? 0) - 1;
    this.wanted.set(key, left);
    return left === 0;
  }
}

/** Give a copy its pixels, if it has none. */
function fill(copy: Copy) {
  if (copy.drawn) return;
  const { canvas, of, width, height, finish } = copy;
  canvas.width = width;
  canvas.height = height;
  canvas.style.removeProperty("aspect-ratio");
  drawOver(canvas, of, "a copy");
  finish?.(canvas);
  copy.drawn = true;
}
/** Take a copy's pixels; its box keeps its shape, for what is measured by it. */
function empty(copy: Copy) {
  const { canvas, width, height } = copy;
  if (!canvas.width) return;
  canvas.width = canvas.height = 0;
  canvas.style.setProperty("aspect-ratio", `${width} / ${height}`);
  copy.drawn = false;
}
