/** A breath between two scenes: a picture of its own with one small thing
 *  moving, nobody in it (docs/series/story-room/scenery-shots.md). */
export interface Scenery {
  /** Its name, as in plan/shots.ts. */
  key: string;
  seconds: number;
  /** Paints what stands still, then draws the whole picture at `t`. */
  opens(): Promise<Draws>;
}
export type Draws = (c: CanvasRenderingContext2D, t: number) => void;
