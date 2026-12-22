import { CHARACTERS, type CharacterId } from "@arena/shared";
import { ease, type Move } from "./champion-moves";
import type { Facing } from "./controller";

/**
 * Each champion sitting on the ground (the rig's `sit`, held while
 * `AnimationPose.sit` is set): its seat rests on the ground line its feet
 * stood on, its legs swing out from the hips, its body settles a little
 * wider and its paws rest. One move for everyone, from a row of numbers
 * each: bodies differ in how high the hips are and how far a leg may turn,
 * not in how sitting works.
 */
export interface Seat {
  /** Rig units the fighter sinks for its seat to touch the ground. */
  drop: number;
  /** Radians the legs turn: out to the sides, or forward in profile. */
  legs: number;
  /** Rig units the feet slide forward, clear of the belly (profile). */
  reach?: number;
  /** Radians the paws turn outward to rest. */
  arms?: number;
  /** Radians the far paw turns forward, onto its thigh (profile). */
  farArm?: number;
}
type View = "front" | "side" | "back";
const VIEW: Record<Facing, View> = {
  down: "front",
  up: "back",
  left: "side",
  right: "side",
};
/** Most champions: short legs under a round body. */
const COMMON: Record<View, Seat> = {
  front: { drop: 0, legs: 1.15, arms: 0.15 },
  side: { drop: 0, legs: 1.3, reach: 6, arms: 0.15 },
  back: { drop: 0, legs: 1.15, arms: 0.15 },
};
const SEATS: Partial<Record<CharacterId, Partial<Record<View, Seat>>>> = {
  // An owl settles onto its toes: they are strokes, not legs, and would
  // come away from the body if they turned.
  mystowl: {
    front: { drop: 1, legs: 0 },
    side: { drop: 1, legs: 0 },
    back: { drop: 1, legs: 0 },
  },
  // A bird's thin toes: turned a little, still under its feathers.
  halcyra: {
    front: { drop: 0, legs: 0.45, arms: 0.1 },
    side: { drop: 1, legs: 0.35, reach: 1.5 },
    back: { drop: 0, legs: 0.3, arms: 0.1 },
  },
  // No legs: its tail's tip touches the ground, no lower.
  glacelle: {
    front: { drop: -5, legs: 0 },
    side: { drop: -5, legs: 0 },
    back: { drop: -5, legs: 0 },
  },
  // A sloth's arms are long: the far one lies along its leg, or its claws
  // come out under the foot.
  mossloth: { side: { ...COMMON.side, farArm: 0.95 } },
  // Tentacles fan out round it; in profile they spread, not fold up.
  shadopus: {
    front: { drop: -2, legs: 0.7 },
    side: { drop: -2, legs: 0.45, reach: 1.5 },
    back: { drop: -2, legs: 0.7 },
  },
};

/** The far paw's turn (Seat.farArm) for most champions. */
const FAR_ARM = 0.35;
/** Seconds from standing to seated. */
const SIT_DOWN = 0.45;
/** How the body settles once seated: wider and lower (the head keeps its shape). */
const SETTLE = { x: 0.05, y: 0.07 };

/** Whether long cloth is under the seat by now, `t` seconds in. */
export const clothTucked = (t: number) => t >= SIT_DOWN * 0.6;

export const seatOf = (id: CharacterId, facing: Facing): Seat =>
  SEATS[id]?.[VIEW[facing]] ?? COMMON[VIEW[facing]];

const sit =
  (id: CharacterId): Move =>
  (s) => {
    const seat = seatOf(id, s.facing);
    const k = s.calm ? 1 : ease(s.t, 0, SIT_DOWN);
    const { legL, legR, armL, armR, tail } = s.p;
    s.move(0, seat.drop * k);
    if (VIEW[s.facing] === "side") {
      // Both legs reach forward, the far one a little less.
      legL.rotation = -seat.legs * k;
      legR.rotation = -seat.legs * 0.8 * k;
      const reach = (seat.reach ?? 0) * s.side * k;
      legL.x += reach;
      legR.x += reach;
      // Both paws too, onto the thighs: turned back, the far one hid
      // behind the body and its claws showed alone under the leg.
      armL.rotation -= (seat.farArm ?? FAR_ARM) * k;
      armR.rotation -= (seat.arms ?? 0) * k;
    } else {
      legL.rotation = seat.legs * k;
      legR.rotation = -seat.legs * k;
      armL.rotation += (seat.arms ?? 0) * k;
      armR.rotation -= (seat.arms ?? 0) * k;
    }
    // The tail lies still; the body breathes slowly.
    tail.rotation *= 1 - 0.6 * k;
    const breath = s.sway(1.6) * 0.008;
    s.squash(1 + (SETTLE.x - breath) * k, 1 - (SETTLE.y - breath) * k);
  };

/** Every champion's sit, by its id. */
export const SITS = Object.fromEntries(
  (Object.keys(CHARACTERS) as CharacterId[]).map((id) => [id, sit(id)]),
) as Record<CharacterId, Move>;
