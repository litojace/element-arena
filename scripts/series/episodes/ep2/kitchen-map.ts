/**
 * Sweet Kitchen's floor, to scale. One unit is a champion's height (85 rig
 * units). `x` runs along the bench from the oven to the door, `y` toward us
 * from the bench's back edge, `up` from the floor. The set, the stage and the
 * plan's map all read these numbers.
 */
export interface Spot {
  x: number;
  y: number;
}
/** What stands on a rectangle of floor or bench: its middle and its size. */
export interface Block extends Spot {
  wide: number;
  deep: number;
  tall: number;
}

/** A champion, from resting.ts, skeleton.ts and the puppet's builds.json. */
export const BODY = {
  head: 0.6,
  torso: 0.31,
  shoulder: 0.29,
  arm: 0.19,
  /** From the middle of a torso to the back of Mossloth's moss. */
  moss: 0.35,
} as const;
/** The box is episode 1's (props/box.ts): one size, always. */
export const BOX = { wide: 0.63, deep: 0.56, tall: 0.41 } as const;

export const BENCH = {
  ...{ left: -3.7, right: 4, back: 0, front: 1.5 },
  tall: 0.24,
  /** Its marble slab; the rest of its height is feet, with a gap between. */
  slab: 0.09,
  /** The box slides here; everything else stands behind it. */
  lane: 1.2,
} as const;
/** Somebody's or something's place: on the floor, or on the bench. */
export const floor = (x: number, y: number) => ({ x, y, up: 0 });
export const onBench = (x: number, y: number = BENCH.lane) => ({
  ...{ x, y, up: BENCH.tall },
});
export const WALL_Y = -1.6;
/** The iron oven stands across the bench's left end: its mouth is level with
 *  the bench's top and looks along it. */
export const OVEN = {
  ...{ left: -5.4, face: BENCH.left, back: -0.6, front: 2.1, tall: 2.3 },
  mouth: { back: 0.72, front: 1.68, tall: 0.8 },
  /** Its door, hinged at the mouth's back edge, standing out along the bench. */
  door: 0.96,
} as const;
export const CAKE: Block = { x: 0, y: 0.45, wide: 0.9, deep: 0.9, tall: 1.9 };
export const SACK: Block = { x: -1, y: 0.48, wide: 0.8, deep: 0.7, tall: 1.1 };
/** White card and string: what Mossloth takes for the other box. */
export const CAKE_BOX: Block = {
  ...{ x: 3.25, y: 0.42, wide: 0.5, deep: 0.5, tall: 0.42 },
};
/** The one that gets the chestnut, from somebody beside it on the bench. */
export const BARE_CAKE: Block = {
  ...{ x: 3.84, y: 0.56, wide: 0.3, deep: 0.3, tall: 0.18 },
};
/** The lamp Cindrake works by: it throws the big shadow. */
export const WORK_LAMP: Spot = { x: -0.55, y: 0.1 };
export const DOOR: Block = { x: 6.2, y: WALL_Y, wide: 1.2, deep: 0, tall: 1.9 };
/** The row of doors along the back wall; the oven is the one after its left end. */
export const CABINETS = {
  ...{ left: -3.1, wide: 0.9, count: 9 },
  ...{ deep: 0.3, tall: 1.3 },
} as const;
/** The cupboards' wooden top: how thick, and how far out over their doors. */
export const SHELF = { tall: 0.07, over: 0.05 } as const;
/** The room itself: how far the walls and the ceiling are. */
export const ROOM = { left: -5.6, right: 10.5, front: 7, tall: 4.6 } as const;
/** The hanging lamps, in the order they stand, and how high their bulbs are. */
export const LAMPS = [-3, -1.5, 0, 1.5, 3, 4.5, 6] as const;
export const LAMP_HANGS = { y: 0.9, up: 2.35 } as const;

/** Camera B's eye: far back, for a long lens, and toward the front, so that
 *  nothing on the bench stands before the oven's mouth. */
export const END_EYE = { x: 15, y: 1.95, up: 2.2 } as const;

/** Where Mossloth is each time we see it. Each is one step to the right. */
export const MOSSLOTH_STEP = 0.3;
const FIRST = 2.62;
export const MOSSLOTH = [0, 1, 2, 3, 4].map((step) => ({
  x: Math.round((FIRST + step * MOSSLOTH_STEP) * 100) / 100,
  y: 1.72,
}));
/** Where the box rests: beside Mossloth's first place, and its last. */
export const BOX_FIRST: Spot = { x: 2, y: BENCH.lane };
/** (Turned as it is there, every corner of its foot is on the marble; and it is
 *  so far from Mossloth that the ear never touches it as it breathes, in 64.) */
export const BOX_LAST: Spot = { x: 3.69, y: 1.139 };
/** Its number is to the door there, turned a little: from the bench's end its
 *  left side shows too, where Mossloth is. */
export const BOX_LAST_STANDS = -95.5;
export const BOX_SLIDES: Spot = { x: -0.45, y: BENCH.lane };
export const BAG: Spot = { x: 3.45, y: 0.8 };
/** Two steps behind Mossloth's heel, and before it. */
export const LONE_NUT: Spot = { x: 2.08, y: 2.72 };
export const VOLTKIT_FROZE = { x: 3.5, y: 1.95, up: 0 } as const;
/** Where its spark leaves it; and where the wave of flour then took it. */
export const VOLTKIT_SHOOTS: Spot = { x: 0.92, y: 1.95 };
/** And so far back as the sack goes up: the wave finds it there. */
export const VOLTKIT_RECOILS = 0.12;
export const VOLTKIT_FLOURED: Spot = { x: 1.55, y: 1.85 };
/** (Straight under where it stuck, on the door's side of a beam.) */
export const SPOON_LANDS: Spot = { x: LAMPS[5] + 0.12, y: 1.13 };
export const FLOUR_DRIFT: Spot = { x: 4.6, y: 0.3 };
/** Where the burst threw Cindrake: on the floor before the bench. */
export const CINDRAKE_DRIFTED: Spot = { x: 0.72, y: 2.1 };
/** The drift it is in stands before it. */
export const DRIFT: Spot = { x: CINDRAKE_DRIFTED.x, y: 2.55 };
export const PYRANDA_ALONE: Spot = { x: 4.6, y: 2.4 };

/** The ink: along the wall in units, how low each comes, up from the floor, and
 *  its half width at the top, in cm. The first two come long before the others:
 *  from along the bench they are seen on the bare tiles between the two tall
 *  cakes on the cupboards, slantwise, so they are twice as wide. */
export const INK_DOWN_THE_WALL = [
  [0.35, 1.42, 13],
  [0.85, 1.55, 11],
  [3.42, 2.25, 6.4],
  [3.98, 1.72, 6.4],
  [4.78, 2.1, 6.4],
  [5.12, 1.5, 6.4],
  [5.36, 2.6, 6.4],
] as const;
/** The one that reaches the box: down here, and over the bench's back edge. */
export const INK_TO_THE_BOX = { x: 3.72, ends: 1.05 } as const;

/** Cindrake at work behind the cake, and where it comes out beside it. */
export const CINDRAKE_WORKS: Spot = { x: -0.2, y: -0.3 };
/** Beside the big cake, on the bench, from the moment it has marched out: its
 *  tail's end is past the cake. (Behind the lane: seen from low down, marble
 *  shows before its soles, and its shadow has room on it.) */
export const CINDRAKE_STANDS = onBench(1, 1.08);
export const CINDRAKE_OUT: Spot = { x: 0.9, y: -1.2 };
/** How many times its own size its shadow on the back wall is, and where. */
export function shadowOnWall({ x, y }: Spot) {
  const times = (WORK_LAMP.y - WALL_Y) / (WORK_LAMP.y - y);
  return { times, x: WORK_LAMP.x + (x - WORK_LAMP.x) * times };
}
