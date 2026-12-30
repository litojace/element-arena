/**
 * The camera's way between the world map and a land's trail (owner, 29 Dec
 * 2026: "hiệu ứng lúc bấm vô và lúc out ra trở về map lớn"): straight down
 * through banks of cloud, and the same way back up. One camera and one set of
 * clouds, so rising is the dive played backwards. Only numbers here;
 * world-flight.ts moves the page by them.
 *
 * `depth` is how far down the camera is: 0 over the world, HALF inside the
 * clouds, where nothing else shows and the page changes, 1 at the trail.
 */
export const HALF = 0.5;

/** One bank of cloud: where it lies and how deep. */
export interface Bank {
  /** Which of the painted banks (scripts/world-map-paint/flight.py). */
  picture: 0 | 1 | 2;
  /** Off the middle of the screen, in vmax at its own size. */
  x: number;
  y: number;
  /** The depth at which the camera meets it. */
  at: number;
  turn: number;
}

/**
 * Nearest the world first; Low graphics flies through every other pair. They
 * lie round the way down, so the land shows between them for longest, and
 * the last ones close it.
 */
export const BANKS: readonly Bank[] = [
  { picture: 0, x: 48, y: -20, at: 0.58, turn: 0 },
  { picture: 1, x: -46, y: 24, at: 0.6, turn: 180 },
  { picture: 2, x: -40, y: -30, at: 0.64, turn: 20 },
  { picture: 0, x: 38, y: 32, at: 0.66, turn: 170 },
  { picture: 1, x: 4, y: 38, at: 0.7, turn: -12 },
  { picture: 2, x: -6, y: -36, at: 0.72, turn: 190 },
  { picture: 0, x: 52, y: 4, at: 0.76, turn: -24 },
  { picture: 1, x: -52, y: -4, at: 0.78, turn: 24 },
  { picture: 2, x: 24, y: -22, at: 0.83, turn: 200 },
  { picture: 0, x: -24, y: 20, at: 0.85, turn: 12 },
  { picture: 1, x: 12, y: 10, at: 0.9, turn: 0 },
  { picture: 2, x: -14, y: -9, at: 0.92, turn: 168 },
];

const ramp = (from: number, to: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - from) / (to - from)));
  return t * t * (3 - 2 * t);
};
const round = (x: number) => Math.round(x * 1000) / 1000;

/** How near the camera a bank may come before it has faded away. */
const NEAREST = 0.045;
/** The gap at which a bank shows at its own size (see BANKS x, y), and those
 *  between which it comes out of the haze. */
const LIFE_SIZE = 0.24;
const SIGHT = { first: 0.5, clear: 0.3 };

/** A bank as the camera at `depth` sees it: nearer is larger and further out. */
export function bankSeen(bank: Bank, depth: number) {
  const gap = Math.max(NEAREST, bank.at - depth);
  return {
    scale: round(LIFE_SIZE / gap),
    opacity: round(
      (1 - ramp(SIGHT.clear, SIGHT.first, gap)) * ramp(NEAREST, 0.13, gap),
    ),
  };
}

/** The haze between the banks: whole at HALF, so the change never shows. */
export const hazeSeen = (depth: number) =>
  round(ramp(0.2, 0.47, depth) * (1 - ramp(0.53, 0.88, depth)));

/** The depths a leg of the flight passes, evenly: the easing is the leg's. */
const STEPS = 12;
const legDepths = (from: number, to: number) =>
  Array.from({ length: STEPS + 1 }, (_, i) => from + ((to - from) * i) / STEPS);

export const bankFrames = (bank: Bank, from: number, to: number): Keyframe[] =>
  legDepths(from, to).map((depth) => {
    const { scale, opacity } = bankSeen(bank, depth);
    const off = (v: number) => `${round(v * scale)}vmax`;
    return {
      opacity,
      transform: `translate(${off(bank.x)}, ${off(bank.y)}) rotate(${bank.turn}deg) scale(${scale})`,
    };
  });

export const hazeFrames = (from: number, to: number): Keyframe[] =>
  legDepths(from, to).map((depth) => ({ opacity: hazeSeen(depth) }));
