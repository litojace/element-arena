/** Something Phaser draws at a point, at an angle (a container, a layer). */
export interface Turnable {
  setPosition(x: number, y: number): unknown;
  setRotation(radians: number): unknown;
}
export interface Point {
  x: number;
  y: number;
}
/**
 * Turn `thing`, drawn upright at `at`, by `angle` radians clockwise about
 * `pivot`. A layer drawn in world coordinates stands at (0, 0).
 */
export function turnAbout(
  thing: Turnable,
  at: Point,
  pivot: Point,
  angle: number,
) {
  const c = Math.cos(angle),
    s = Math.sin(angle),
    dx = at.x - pivot.x,
    dy = at.y - pivot.y;
  thing.setPosition(pivot.x + c * dx - s * dy, pivot.y + s * dx + c * dy);
  thing.setRotation(angle);
}
