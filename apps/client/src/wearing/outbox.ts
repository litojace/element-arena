import type { WearPiece } from "../../../../packages/shared/src/wearing";

/*
 * What you put on, on its way to the server (owner, 30 Dec: changing skins
 * and avatars quickly said "too many requests"; "t muốn game được nhanh và
 * snappy").
 *
 * A tap shows at once and waits here a moment for more. Only the last
 * choice for each place is sent, everything that waits in one request, and
 * never two requests at a time: an older choice can't land after a newer
 * one. A piece the server refuses is dropped, so what shows is again what
 * is truly worn (worn.ts lays these choices over it).
 */

/** The place a piece goes: one choice at a time is worn there. */
export function placeOf(piece: WearPiece): string {
  if (piece.kind === "skin") return `skin:${piece.champion}`;
  if (piece.kind === "look") return `look:${piece.slot}`;
  return piece.kind;
}
export interface Refused {
  piece: WearPiece;
  error: unknown;
}
export interface OutboxOptions {
  /**
   * Saves these pieces; for each one, why it was refused, or undefined.
   * What the server answers is taken in before it resolves. `leaving`: the
   * app is going away, so the request must outlive the page.
   */
  send(
    pieces: readonly WearPiece[],
    how: { leaving: boolean },
  ): Promise<readonly unknown[]>;
  /** What shows changed: a choice was made, or one was refused. */
  changed(): void;
  /** The most pieces in one request. */
  most: number;
  now?: () => number;
}

/** A tap waits this long for the next one… */
export const TAP_QUIET_MS = 350;
/** …but a player who never stops is saved this often. */
export const TAP_LONGEST_MS = 2000;
/** An answer asked for before a choice was saved may still land after it:
 *  for this long, the choice is laid over what comes in (worn.ts). */
export const SAVED_HOLDS_MS = 6000;

interface Choice {
  piece: WearPiece;
  done(refused?: Refused): void;
}

export class Outbox {
  /** By place, the choice not sent yet. */
  private waiting = new Map<string, Choice>();
  /** The pieces of the request under way. */
  private flying: Choice[] = [];
  private justSaved: { piece: WearPiece; until: number }[] = [];
  private run: Promise<void> | null = null;
  private timer: ReturnType<typeof setTimeout> | undefined;
  private since = 0;
  private hurry = false;
  private leaving = false;
  /** Another player: answers for the last one are nobody's. */
  private owner = 0;
  private readonly now: () => number;
  /** Counts every change of what choices() gives. */
  version = 0;
  constructor(private readonly options: OutboxOptions) {
    this.now = options.now ?? (() => performance.now());
  }

  /** Not known to be saved yet, oldest first: what shows over what is worn. */
  choices(): WearPiece[] {
    return [...this.flying, ...this.waiting.values()].map((c) => c.piece);
  }
  /** Saved a moment ago: truer than an answer that was asked for earlier. */
  saved(): WearPiece[] {
    const now = this.now();
    this.justSaved = this.justSaved.filter((s) => s.until > now);
    return this.justSaved.map((s) => s.piece);
  }
  get busy() {
    return !!this.run || this.waiting.size > 0;
  }

  /**
   * Put these on. Resolves once the server has answered for them, with the
   * ones it refused; a piece another choice has replaced since isn't one.
   */
  choose(
    pieces: readonly WearPiece[],
    { now = false } = {},
  ): Promise<Refused[]> {
    const all = pieces.map(
      (piece) =>
        new Promise<Refused | undefined>((done) => {
          const place = placeOf(piece);
          this.waiting.get(place)?.done();
          // Last in the list, too: choices() lays them on in this order.
          this.waiting.delete(place);
          this.waiting.set(place, { piece, done });
        }),
    );
    this.touch();
    if (now) void this.flush();
    else this.soon();
    return Promise.all(all).then((list) => list.filter((r) => !!r));
  }

  /** Send what waits now; resolves once nothing is on its way. */
  flush({ leaving = false } = {}): Promise<void> {
    clearTimeout(this.timer);
    this.timer = undefined;
    this.hurry = true;
    this.leaving ||= leaving;
    return (this.run ??= this.sendAll());
  }

  /**
   * The server has these now. Said before its answer is taken in: laid over
   * that answer, an older choice of the same place would win again.
   */
  landed(pieces: readonly WearPiece[]) {
    const until = this.now() + SAVED_HOLDS_MS;
    const places = new Set(pieces.map(placeOf));
    this.justSaved = [
      ...this.justSaved.filter((s) => !places.has(placeOf(s.piece))),
      ...pieces.map((piece) => ({ piece, until })),
    ];
  }

  /** `place` was set another way (a photo, a den just bought). */
  release(place: string) {
    this.waiting.get(place)?.done();
    this.waiting.delete(place);
    this.justSaved = this.justSaved.filter((s) => placeOf(s.piece) !== place);
    this.touch();
  }

  /** Another player, or none: nothing of the last one's is sent or shown. */
  clear() {
    this.owner++;
    clearTimeout(this.timer);
    this.timer = undefined;
    for (const c of [...this.flying, ...this.waiting.values()]) c.done();
    this.flying = [];
    this.waiting.clear();
    this.justSaved = [];
    this.run = null;
    this.hurry = this.leaving = false;
    this.version++;
  }

  private touch() {
    this.version++;
    this.options.changed();
  }
  private soon() {
    // The request under way takes what waits when it is back.
    if (this.run) return;
    const now = this.now();
    if (!this.timer) this.since = now;
    clearTimeout(this.timer);
    this.timer = setTimeout(
      () => {
        this.timer = undefined;
        this.run ??= this.sendAll();
      },
      Math.max(0, Math.min(TAP_QUIET_MS, this.since + TAP_LONGEST_MS - now)),
    );
  }
  private async sendAll() {
    const owner = this.owner;
    // What is chosen in one go (a set, piece by piece) leaves together.
    await Promise.resolve();
    do {
      await this.sendOnce(owner);
      if (owner !== this.owner) return;
    } while (this.hurry && this.waiting.size);
    this.run = null;
    this.hurry = this.leaving = false;
    if (this.waiting.size) this.soon();
  }
  private async sendOnce(owner: number) {
    const batch = [...this.waiting].slice(0, this.options.most);
    if (!batch.length) return;
    for (const [place] of batch) this.waiting.delete(place);
    this.flying = batch.map(([, choice]) => choice);
    const problems = await this.options
      .send(
        this.flying.map((c) => c.piece),
        { leaving: this.leaving },
      )
      .catch((error: unknown) => batch.map(() => error));
    if (owner !== this.owner) return;
    this.flying = [];
    batch.forEach(([place, { piece, done }], i) => {
      const error = problems[i];
      // Refused, but something else is on its way there: nothing to say.
      const news = error !== undefined && !this.waiting.has(place);
      done(news ? { piece, error } : undefined);
    });
    this.touch();
  }
}
