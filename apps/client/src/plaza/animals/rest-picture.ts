import type { Ctx } from "../../hub-art/animals/kit";
import type { Spot } from "./timetable";

/** How much of the Plaza the picture holds round where the animal stands
 *  (px): the cat's tail up and its "z" are the tallest. */
const ROOM = { side: 64, up: 92, down: 24 };
/** It has held a pose this long before it is kept as a picture (s): until
 *  then it is still moving into it. */
const SETTLED_S = 0.5;

/**
 * An animal at rest, kept as one picture and painted again a few times a
 * second: drawn whole it is a dozen parts and its live legs, some fifty
 * times the work of laying down the picture (docs/plaza-animals.md, "What
 * they cost"). On the move it is drawn straight, every frame.
 */
export class RestPicture {
  private readonly c = document.createElement("canvas");
  private readonly g = this.c.getContext("2d")!;
  private pose = "";
  private since = 0;
  /** When, and at what scale, it was last painted. */
  private painted = { at: -1, sx: 0, sy: 0 };
  /** The animal's spot in the picture (its pixels). */
  private foot: Spot = { x: 0, y: 0 };

  /**
   * `pose` names everything the animal eases between; "" while it moves.
   * `draw` draws it at (x, y) on what it is given. Returns where the picture
   * lies on `g`, in its pixels; null when it was drawn straight.
   */
  show(
    g: Ctx,
    { x, y }: Spot,
    now: number,
    pose: string,
    perSecond: number,
    draw: (g: Ctx) => void,
  ): Spot | null {
    if (pose !== this.pose) {
      this.pose = pose;
      this.since = now;
      this.painted.at = -1;
    }
    const settled = pose && now - this.since >= SETTLED_S;
    if (!settled) {
      draw(g);
      return null;
    }
    const m = g.getTransform(),
      px = m.a * x + m.e,
      py = m.d * y + m.f,
      p = this.painted;
    if (
      p.at < 0 ||
      p.sx !== m.a ||
      p.sy !== m.d ||
      now - p.at >= 1 / perSecond ||
      now < p.at
    ) {
      this.size(m.a, m.d);
      // Between two pixels where the screen has it, so that it lands whole.
      this.foot = {
        x: Math.ceil(ROOM.side * m.a) + px - Math.floor(px),
        y: Math.ceil(ROOM.up * m.d) + py - Math.floor(py),
      };
      const own = this.g;
      own.setTransform(1, 0, 0, 1, 0, 0);
      own.clearRect(0, 0, this.c.width, this.c.height);
      own.imageSmoothingQuality = g.imageSmoothingQuality;
      own.setTransform(
        m.a,
        0,
        0,
        m.d,
        this.foot.x - m.a * x,
        this.foot.y - m.d * y,
      );
      draw(own);
      Object.assign(p, { at: now, sx: m.a, sy: m.d });
    }
    const at = { x: px - this.foot.x, y: py - this.foot.y };
    g.save();
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.drawImage(this.c, at.x, at.y);
    g.restore();
    return at;
  }

  private size(sx: number, sy: number) {
    const w = Math.ceil(ROOM.side * sx) * 2 + 2,
      h = Math.ceil(ROOM.up * sy) + Math.ceil(ROOM.down * sy) + 2;
    if (this.c.width === w && this.c.height === h) return;
    this.c.width = w;
    this.c.height = h;
  }
}
