/**
 * The Plaza's birds on the wing: a pigeon startled off the square, and the
 * flock of sparrows that crosses it now and then. How each is drawn; where
 * they are is plaza-scene.ts's, and what they pass behind notes/'s
 * (birds-behind.ts).
 */
export interface FlyingBird {
  kind: string;
  /** Where its wings are in their beat (s). */
  beat: number;
  /** The ground under it, and how far over it the bird is (px). */
  x: number;
  y: number;
  up: number;
  size: number;
  face: number;
  /** Its shadow there: half as wide, half as deep, how dark. */
  shade: readonly [rx: number, ry: number, alpha: number];
}

/** How long a pigeon's flight across the square takes, and the crouch it
 *  springs from (s). */
export const FLIGHT_S = 2.2,
  CROUCH_S = 0.12;
/** `fly`: how much of its flight is left (s). */
export const flyingPigeon = (b: {
  kind: string;
  x: number;
  y: number;
  z: number;
  face: number;
  fly: number;
}): FlyingBird => ({
  kind: b.kind,
  beat: FLIGHT_S - b.fly,
  x: b.x,
  y: b.y,
  up: b.z,
  size: 1.05,
  face: b.face,
  shade: [10, 3, 0.2],
});

/** How high the flock crosses the square (px). */
const FLOCK_UP = 160;
/** One of the flock: (x, y) in the air, `o` its own place in the beat. */
export const flockSparrow = (
  b: { x: number; y: number; o: number },
  time: number,
): FlyingBird => ({
  kind: "sparrow",
  beat: time + b.o,
  x: b.x,
  y: b.y + FLOCK_UP,
  up: FLOCK_UP,
  size: 0.9,
  face: 1,
  shade: [8, 2.5, 0.15],
});
