import type Phaser from "phaser";
import { FloorMarkLines } from "./floor-mark-lines";
import { FloorMarkPictures } from "./floor-mark-pictures";

/** What a skill leaves on the floor: a burn, cracks, a puddle, a glyph or
 * cooling lava. */
export interface FloorMark {
  kind: "scorch" | "crack" | "wet" | "glyph" | "molten";
  x: number;
  y: number;
  r: number;
  color: number;
  /** Seconds. */
  life: number;
}
export interface Mark extends FloorMark {
  age: number;
  fresh: boolean;
  seed: number;
}
/** One way to draw them: `begin`, each mark (`k` of its life gone, at
 * `alpha`), `end`. */
interface MarkArt {
  begin(): void;
  mark(m: Mark, k: number, alpha: number): void;
  end(): void;
  destroy(): void;
}
export const MOST_MARKS = 25;

/** Only the phone trial (perf/trial) sets this. Until it does, nobody pays for
 * the pictures; from then on they are ready before they are asked for. */
let asPictures: boolean | undefined;
export function drawMarksAsPictures(on: boolean) {
  asPictures = on;
}

export class FloorMarks {
  private readonly marks: Mark[] = [];
  private readonly lines: MarkArt;
  private pictures?: MarkArt;

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly depth: number,
  ) {
    this.lines = new FloorMarkLines(scene, depth);
  }

  add(mark: FloorMark) {
    if (this.marks.length >= MOST_MARKS) this.marks.shift();
    this.marks.push({
      ...mark,
      age: 0,
      fresh: true,
      seed: Math.random() * 1000,
    });
  }

  draw(dt: number) {
    if (asPictures !== undefined)
      this.pictures ??= new FloorMarkPictures(this.scene, this.depth);
    const art = asPictures ? this.pictures! : this.lines,
      other = asPictures ? this.lines : this.pictures;
    other?.begin();
    other?.end();
    art.begin();
    for (let i = this.marks.length - 1; i >= 0; i--) {
      const m = this.marks[i]!;
      if (m.fresh) m.fresh = false;
      else m.age += dt;
      if (m.age >= m.life) {
        this.marks.splice(i, 1);
        continue;
      }
      const k = m.age / m.life;
      art.mark(m, k, k < 0.7 ? 1 : 1 - (k - 0.7) / 0.3);
    }
    art.end();
  }

  destroy() {
    this.lines.destroy();
    this.pictures?.destroy();
  }
}
