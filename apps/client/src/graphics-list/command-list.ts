/** Room a list starts with: a small effect's. */
const ROOM = 256;
/** The most numbers Phaser's Graphics or ours pushes at once: a quad's
 * (`fillQuad`). A gradient's are nine. */
const MOST_AT_ONCE = 10;

/**
 * A layer's list of commands that keeps its room. Phaser empties an array
 * (`length = 0`) at every clear; the engine then gives its storage away and
 * makes it again, larger and larger, as the next frame's shapes are pushed,
 * which a fight pays for in garbage collection. This one is written over.
 *
 * It has what Phaser's Graphics and a still drawing ask of a list. What
 * reads commands asks for them with `numbersOf`.
 */
export class CommandList implements Iterable<number> {
  private room = new Float64Array(ROOM);
  private used = 0;
  private seen = this.room.subarray(0, 0);

  /**
   * Named arguments and no loop: with a rest parameter, or a loop over
   * `arguments`, the engine makes an object for each number, more garbage
   * than the array it stands in for.
   */
  push(
    a: number,
    b?: number,
    c?: number,
    d?: number,
    e?: number,
    f?: number,
    g?: number,
    h?: number,
    i?: number,
    j?: number,
  ) {
    const count = arguments.length,
      at = this.used;
    // One left out would be drawn as whatever its place held before.
    if (count > MOST_AT_ONCE)
      throw new Error(
        `CommandList: ${count} numbers pushed at once, it takes ${MOST_AT_ONCE}`,
      );
    if (at + MOST_AT_ONCE > this.room.length) this.grow();
    const { room } = this;
    room[at] = a;
    if (count > 1) room[at + 1] = b!;
    if (count > 2) room[at + 2] = c!;
    if (count > 3) {
      // Past the end of a shorter one, where the next is written.
      room[at + 3] = d!;
      room[at + 4] = e!;
      room[at + 5] = f!;
      room[at + 6] = g!;
    }
    if (count > 7) {
      room[at + 7] = h!;
      room[at + 8] = i!;
      room[at + 9] = j!;
    }
    return (this.used = at + count);
  }

  get length() {
    return this.used;
  }
  /** Shorter only: what it doesn't hold yet is pushed. */
  set length(length: number) {
    if (!(length >= 0 && length <= this.used))
      throw new Error(
        `CommandList: length ${length} asked of a list of ${this.used}`,
      );
    this.used = length;
  }

  /** Take everything from `from` on out of it, as an array's does. */
  splice(from: number) {
    const taken = [...this.numbers.subarray(from)];
    this.length = Math.min(from, this.used);
    return taken;
  }

  /** The list as it is now, good until it is next written to. */
  get numbers() {
    const { seen, room, used } = this;
    if (seen.length === used && seen.buffer === room.buffer) return seen;
    return (this.seen = room.subarray(0, used));
  }
  [Symbol.iterator]() {
    return this.numbers[Symbol.iterator]();
  }

  private grow() {
    const larger = new Float64Array(this.room.length * 2);
    larger.set(this.room);
    this.room = larger;
  }
}

/** Phaser's array, to be pushed no more to at once than ours takes. */
type PhasersList = Omit<number[], "push"> & Pick<CommandList, "push">;
/** A layer's list: Phaser's array, or ours once the layer has been cleared. */
export type LayerList = PhasersList | CommandList;
/** The commands in a layer's list, one after another. */
export const numbersOf = (list: LayerList): ArrayLike<number> =>
  list instanceof CommandList ? list.numbers : list;
