/**
 * One recording decodes at a time, songs (../music-files.ts) and recorded
 * sounds (../sounds/sound-files.ts) in one line: iOS's WebKit has failed and
 * crashed decoding several at once (WebKit bug 227636). Downloads run side
 * by side; only the decodes wait their turn.
 */
export class DecodeLine {
  private last: Promise<unknown> = Promise.resolve();
  /** Run `decode` once every one asked for before it has ended. */
  run<T>(decode: () => Promise<T>): Promise<T> {
    const done = this.last.then(decode);
    this.last = done.catch(() => undefined);
    return done;
  }
}

/** The game's one line. */
export const DECODES = new DecodeLine();
