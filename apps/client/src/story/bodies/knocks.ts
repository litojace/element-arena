/**
 * The knocks a body still moves from. The room sends only the newest, and
 * the drawing runs a moment behind the room: a body that listened to that one
 * alone stood still until its time came, and lost what was left of the last.
 */
export class Knocks {
  private at: number[] = [];

  /** `lasts`: how long one moves the body (s). */
  constructor(private readonly lasts: number) {}

  /** How long ago each was (s), below 0 for one still to come. `newest`: the
   * room's last knock, none in a new fight; `time`: the one drawn now. */
  since(newest: number | undefined, time: number) {
    const last = this.at.at(-1);
    if (newest === undefined || (last !== undefined && newest < last))
      this.at = [];
    if (newest !== undefined && newest !== this.at.at(-1)) this.at.push(newest);
    this.at = this.at.filter((at, i) => {
      const isNewest = i === this.at.length - 1;
      return isNewest || time - at < this.lasts;
    });
    return this.at.map((at) => time - at);
  }
}
