/**
 * A comic's pages, got ready one after the other in the order they are read:
 * it opens on its first, and the rest are made while it is read
 * (comic-stage.ts).
 */
import { ComicDropped, type Pace } from "./pace";

export class PagesInTurn {
  private made = 0;
  private readonly waiting: {
    page: number;
    go: () => void;
    fail: (why: unknown) => void;
  }[] = [];
  /** Told of each page as it is ready. */
  private heard?: (page: number) => void;

  /**
   * `make` gets a page ready, asking `pace` as it goes; it throws
   * ComicDropped once the comic is dropped. A page after the first that
   * fails any other way is ready all the same, without what failed, and
   * `failed` is told: the reader never waits for a page that won't come.
   */
  constructor(
    private readonly count: number,
    private readonly make: (page: number) => Promise<void>,
    private readonly pace: Pace,
    private readonly failed: (page: number, why: unknown) => void,
  ) {}

  /** Begin; resolves once the first page is ready, and goes on behind it. */
  async start() {
    await this.make(0);
    this.arrived(0);
    void this.goOn();
  }

  /** Whether `page` can be shown. */
  ready(page: number) {
    return page < this.made;
  }

  /** Whether every page is made. */
  get whole() {
    return this.ready(this.count - 1);
  }

  /** Resolves once `page` can be shown, all speed until then; throws
   *  ComicDropped if the comic is dropped first, and `signal`'s reason if
   *  that calls the wait off. */
  async until(page: number, signal?: AbortSignal) {
    if (this.ready(page)) return;
    this.pace.hurry();
    await new Promise<void>((go, fail) => {
      const mine = { page, go, fail };
      this.waiting.push(mine);
      signal?.addEventListener("abort", () => {
        if (this.letGo([mine]).length) fail(signal.reason);
      });
    });
  }

  /** `tell` of each page that is made from now on. */
  onReady(tell: (page: number) => void) {
    this.heard = tell;
  }

  /** Those of `some` who still wait, no longer waiting: once nobody does,
   *  the work goes on behind the reader. */
  private letGo(some: typeof this.waiting) {
    const gone = some.filter((w) => this.waiting.includes(w));
    for (const w of gone) this.waiting.splice(this.waiting.indexOf(w), 1);
    if (gone.length && !this.waiting.length) this.pace.relax();
    return gone;
  }

  /** `page` is made: it is told of, then whoever waited goes on to it. */
  private arrived(page: number) {
    this.made = page + 1;
    const due = this.letGo(this.waiting.filter((w) => this.ready(w.page)));
    try {
      this.heard?.(page);
    } catch (error) {
      this.failed(page, error);
    }
    for (const { go } of due) go();
  }

  private async goOn() {
    while (this.made < this.count) {
      const page = this.made;
      try {
        await this.make(page);
      } catch (error) {
        if (error instanceof ComicDropped) {
          for (const { fail } of this.waiting.splice(0)) fail(error);
          return;
        }
        this.failed(page, error);
      }
      this.arrived(page);
    }
  }
}
