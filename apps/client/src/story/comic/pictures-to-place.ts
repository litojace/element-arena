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
  /** Which way it was turned to: 1 for onward, -1 for back. */
  private ahead = 1;
  /** How many pages have been turned to. */
  private turns = 0;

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

  /** `page` is read from now on: its copies are there, at once. The rest is
   *  for a quiet moment (settle): a page is turned to. */
  reading(page: number) {
    this.ahead = page < (this.at ?? 0) ? -1 : 1;
    this.at = page;
    this.turns++;
    for (const copy of this.copies) if (copy.page === page) fill(copy);
  }

  /** The copies nobody is near have no pixels. (They keep their size till
   *  they are placed by it.) */
  emptyFar() {
    for (const copy of this.copies) if (this.isFar(copy)) empty(copy);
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

  /**
   * The copies of the page somebody reads on to come; then, once this one has
   * been read for a moment (`quiet`), those nobody is near go, and those of
   * the page behind come: one at a time, each after a `pause`. The next turn
   * stops it, and has its own. (Letting go while somebody turns page after
   * page held up each turn by 60 ms, with the CPU slowed 4×.)
   */
  async settle(quiet: () => Promise<void>, pause: () => Promise<void>) {
    const { turns } = this;
    const all = async (next: () => (() => void) | undefined) => {
      while (turns === this.turns && next()) {
        await pause();
        if (turns === this.turns) next()?.();
      }
    };
    await all(this.nextToCome);
    await quiet();
    await all(this.nextToTidy);
  }

  private nextToCome = () => {
    const page = (this.at ?? 0) + this.ahead;
    const copy = this.copies.find((c) => !c.drawn && c.page === page);
    return copy && (() => fill(copy));
  };

  private nextToTidy = () => {
    const far = this.copies.find((c) => c.drawn && this.isFar(c));
    if (far) return () => empty(far);
    const behind = this.copies.find((c) => !c.drawn && this.isNear(c));
    return behind && (() => fill(behind));
  };

  /** Nobody reads on: every copy goes. */
  close() {
    this.turns++;
    this.copies.splice(0).forEach(empty);
  }

  private isNear = ({ page }: Copy) =>
    this.at === undefined || Math.abs(page - this.at) <= BESIDE;

  private isFar = (copy: Copy) => !this.isNear(copy) && !this.lent.has(copy);

  /** Whether that was the last one who wanted it. (Once it is gone, whoever
   *  comes unannounced has a copy.) */
  private spend(key: string) {
    const left = (this.wanted.get(key) ?? 0) - 1;
    this.wanted.set(key, left);
    return left === 0;
  }
}

/** The pictures on page `i` or before it, and on no later one: by what each of
 *  `pages` has. None, before the first page is done with (`i` under 0). */
export function onlyUpTo(i: number, pages: readonly (readonly string[])[]) {
  const gone = Math.max(0, i + 1);
  const later = new Set(pages.slice(gone).flat());
  return new Set(
    pages
      .slice(0, gone)
      .flat()
      .filter((key) => !later.has(key)),
  );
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
