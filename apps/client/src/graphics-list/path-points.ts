/** Numbers a point takes: x, y and the width of the line begun there. */
export const STRIDE = 3;

/**
 * The paths a layer's list of commands describes, their points one after
 * another in a single array that is written over every frame: a battle
 * draws tens of thousands of points a frame, and an object for each costs
 * more than the drawing.
 */
export class PathPoints {
  /** x, y, width of every point (STRIDE numbers each). */
  xyw = new Float64Array(STRIDE * 4096);
  private used = 0;
  private starts: number[] = [];
  /** How many paths there are. */
  paths = 0;

  /** Forget every path (the room stays). */
  clear() {
    this.used = 0;
    this.paths = 0;
  }
  /** Begin a path at a point. */
  begin(x: number, y: number, width: number) {
    this.starts[this.paths++] = this.used;
    this.add(x, y, width);
  }
  /** The next point of the path begun last. */
  add(x: number, y: number, width: number) {
    const at = this.used;
    if (at === this.xyw.length) this.grow();
    const xyw = this.xyw;
    xyw[at] = x;
    xyw[at + 1] = y;
    xyw[at + 2] = width;
    this.used = at + STRIDE;
  }
  /** One path through `count` points, whose x and y are in `list` from `at`. */
  through(list: ArrayLike<number>, at: number, count: number, width: number) {
    this.clear();
    this.starts[0] = 0;
    this.paths = 1;
    while (this.xyw.length < count * STRIDE) this.grow();
    const xyw = this.xyw,
      end = count * STRIDE;
    for (let to = 0; to < end; to += STRIDE, at += 2) {
      xyw[to] = list[at];
      xyw[to + 1] = list[at + 1];
      xyw[to + 2] = width;
    }
    this.used = end;
  }
  /** Bring the path begun last back to its first point. */
  close() {
    const from = this.starts[this.paths - 1],
      { xyw } = this;
    this.add(xyw[from], xyw[from + 1], xyw[from + 2]);
  }
  /** Where path `p` starts in `xyw`. */
  from(p: number) {
    return this.starts[p];
  }
  /** How many points path `p` has. */
  length(p: number) {
    const end = p + 1 < this.paths ? this.starts[p + 1] : this.used;
    return (end - this.starts[p]) / STRIDE;
  }
  private grow() {
    const larger = new Float64Array(this.xyw.length * 2);
    larger.set(this.xyw);
    this.xyw = larger;
  }
}
