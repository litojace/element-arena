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
    fail: (why: ComicDropped) => void;
  }[] = [];
  /** Told of each page as it is ready. */
  private heard?: (page: number) => void;

  /**
   * `make` gets a page ready, asking `pace` as it goes; it rejects only once
   * the comic is dropped (a page that fails is ready without what failed).
   */
  constructor(
    private readonly count: number,
    private readonly make: (page: number) => Promise<void>,
    private readonly pace: Pace,
  ) {}

  /** Begin; resolves once the first page is ready, and goes on behind it. */
  async start() {
    await this.makeNext();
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
   *  ComicDropped if the comic is dropped first. */
  async until(page: number) {
    if (this.ready(page)) return;
    this.pace.hurry();
    await new Promise<void>((go, fail) =>
      this.waiting.push({ page, go, fail }),
    );
  }

  /** `tell` of each page that is made from now on. */
  onReady(tell: (page: number) => void) {
    this.heard = tell;
  }

  private async makeNext() {
    const page = this.made;
    await this.make(page);
    this.made++;
    const due = this.waiting.filter((w) => this.ready(w.page));
    for (const w of due) this.waiting.splice(this.waiting.indexOf(w), 1);
    if (due.length && !this.waiting.length) this.pace.relax();
    this.heard?.(page);
    for (const { go } of due) go();
  }

  private async goOn() {
    try {
      while (this.made < this.count) await this.makeNext();
    } catch (error) {
      if (!(error instanceof ComicDropped)) throw error;
      for (const { fail } of this.waiting.splice(0)) fail(error);
    }
  }
}
