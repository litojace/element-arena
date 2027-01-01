/**
 * A hood over its brow and cheeks. Drawn about x 50 for each view: `edge`, round the face from the
 * near cheek to the far one, and `rest`, back over the head. From the side
 * it is open in front, as a hood is, not a flap before the eye.
 */
export const HOOD: Record<
  "front" | "front3q" | "side",
  { x: number; k: number; lean: number; edge: string; rest: string }
> = {
  front: {
    ...{ x: 50, k: 1, lean: 0 },
    edge: "M70.6 58C70 48.6 62 45.6 50 50.4C38 45.6 30 48.6 29.4 58",
    rest: "C29.4 62 25.6 63 24.4 58C21 42 32 27.6 50 27.6C68 27.6 79 42 75.6 58C74.4 63 70.6 62 70.6 58Z",
  },
  front3q: {
    ...{ x: 47.4, k: 0.98, lean: -5 },
    edge: "M70.6 58C70 47 61 43.6 44 48.4C36 43 28 45.4 27 55",
    rest: "C26.6 59 23.8 59.6 23.4 55C21 41 32 27.6 50 27.6C68 27.6 79 42 75.6 58C74.4 63 70.6 62 70.6 58Z",
  },
  side: {
    ...{ x: 50, k: 0.9, lean: -10 },
    edge: "M70.6 58C70 47.6 61 43.4 46 43.4C38 43.4 32 44 27.4 48",
    rest: "C25.4 49.4 24.4 48 25 46C28 34 37 27.6 50 27.6C68 27.6 79 42 75.6 58C74.4 63 70.6 62 70.6 58Z",
  },
};
