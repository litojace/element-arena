import type { CharacterId } from "@arena/shared";
import { ease, type MoveStage } from "./champion-moves";
import type { Facing } from "./controller";
import { liftIn, SEAT_LIFTS, type LiftedPart } from "./seat-lifts";

/** Where the ground is that a seat is on, under a standing body's middle (rig
 *  units). */
export const SEAT_GROUND = 22.9;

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
  /** Its feet stay where they stood while its body comes down onto them. */
  onFeet?: true;
  /** How much wider and lower a robe spreads on the ground, its own scale. */
  robe?: { wider: number; lower: number };
  /** Rig units what it has on its back comes up, clear of the ground. */
  lifts?: Partial<Record<"wings" | "backpiece", number>>;
}
/** Who floats in a story, standing, moving or meditating, on its own hanging
 *  legs, and how many rig units over the ground. It comes down only to sit on
 *  it, as everybody does (owner, 31 Dec, on Auralynx). */
const FLOATS: Partial<Record<CharacterId, number>> = { auralynx: 5 };
export const floatOf = (id: CharacterId) => FLOATS[id] ?? 0;
/** The sides a seat is seen from. */
export type SeatView = "front" | "side" | "back";
const VIEW: Record<Facing, SeatView> = {
  down: "front",
  up: "back",
  left: "side",
  right: "side",
};
/** Most champions: short legs under a round body. */
const COMMON: Record<SeatView, Seat> = {
  front: { drop: 0, legs: 1.15, arms: 0.15 },
  side: { drop: 0, legs: 1.3, reach: 6, arms: 0.15 },
  back: { drop: 0, legs: 1.15, arms: 0.15 },
};
const every = (seat: Seat): Record<SeatView, Seat> => ({
  front: seat,
  side: seat,
  back: seat,
});
/** The ring of crystals Auralynx floats in stood in the ground. */
const RING_UP = { wings: 8.4 };
const SEATS: Partial<Record<CharacterId, Partial<Record<SeatView, Seat>>>> = {
  // A bird settles onto its toes: its belly comes down over them.
  mystowl: every({ drop: 3, legs: 0, onFeet: true }),
  halcyra: every({ drop: 3, legs: 0, onFeet: true }),
  // No legs: its tail lies curled on the ground (seated-tail.ts).
  glacelle: every({ drop: 1, legs: 0 }),
  // Nor here: its robe spreads out on the ground.
  duskveil: every({
    drop: 3.4,
    legs: 0,
    robe: { wider: 0.12, lower: 0.15 },
  }),
  // On the legs it floats with, a little nearer the ground.
  auralynx: {
    front: { ...COMMON.front, drop: 1, lifts: RING_UP },
    back: { ...COMMON.back, drop: 1, lifts: RING_UP },
  },
  // A sloth's arms are long: the far one lies along its leg, or its claws
  // come out under the foot.
  mossloth: { side: { ...COMMON.side, farArm: 0.95 } },
  // Its body comes down among its tentacles, which lie as they stood.
  shadopus: every({ drop: 4, legs: 0, onFeet: true }),
};

/** On legs of their own for sitting (seated-legs.ts): the bottom comes down to
 *  the ground the feet stood on, and the standing legs swing out as they go.
 *  From the front the feet are nearer to us than the bottom, so it stays a
 *  little higher in the picture than they are, and a skirt's hem with it. */
const ON_LEGS: Record<SeatView, Seat> = {
  front: { drop: 2.4, legs: 0.9, arms: 0.15 },
  side: { drop: 3.4, legs: 1.3, reach: 2, arms: 0.15, farArm: 0.05 },
  back: { drop: 3.4, legs: 0.6, arms: 0.15 },
};

/** In the air, meditating: from the side its legs hang straight down and its
 *  paws are as it stands; from the front and behind they spread as in a seat. */
const IN_THE_AIR: Record<SeatView, Seat> = {
  ...COMMON,
  side: { drop: 0, legs: 0, farArm: 0 },
};

/** What of it a body of its own shape does its own way. */
const OWN_WAY: Partial<
  Record<CharacterId, Partial<Record<SeatView, Partial<Seat>>>>
> = {
  // Its fur hangs lower than the others' bottoms: it went into the ground, and
  // from the side the belly showed under the thigh.
  sunbara: { front: { drop: 0.6 }, side: { drop: 1.2 }, back: { drop: 1.4 } },
  // The far paw's claws came out past the foot.
  terradon: { side: { farArm: -0.15 } },
  pangrove: { side: { farArm: -0.15 } },
  // So does the pouch on its belt, and the rock on its back.
  wombolder: {
    front: { drop: 1 },
    side: { drop: 2, farArm: -0.15, arms: 0.25 },
    back: { lifts: { wings: 1.6 } },
  },
  auralynx: { side: { lifts: RING_UP } },
  lumoth: { back: { lifts: { wings: 1.2 } } },
  // The point of the blade on its back.
  tidefin: { side: { lifts: { backpiece: 0.9 } } },
  // Arms longer than the way to the ground reach out along it.
  mossloth: {
    front: { arms: 0.55 },
    side: { arms: 0.42 },
    back: { arms: 0.55 },
  },
};

/** The far paw's turn (Seat.farArm) for most champions. */
const FAR_ARM = 0.35;
/** Seconds from standing to seated, and back up. */
const SIT_DOWN = 0.45;
const GET_UP = 0.3;
/** How far down it is (0–1) when long cloth goes under the seat. */
const CLOTH_UNDER = 0.6;
/** A part's scale as its art is drawn. */
const AS_DRAWN = 0.5;
/** How the body settles once seated: wider and lower (the head keeps its shape). */
const SETTLE = { x: 0.05, y: 0.07 };

/** How far down a champion is (1: seated) `t` seconds after it sat down. */
export const sinking = (t: number) => ease(t, 0, SIT_DOWN);
/** The same `t` seconds after it got up from `depth`. */
export const rising = (depth: number, t: number) =>
  depth * (1 - ease(t, 0, GET_UP));
/** Whether long cloth is under the seat at that depth. */
export const clothTucked = (depth: number) => depth >= CLOTH_UNDER;

export const seatOf = (id: CharacterId, facing: Facing): Seat =>
  SEATS[id]?.[VIEW[facing]] ?? COMMON[VIEW[facing]];

/** Rig units a part of a body on the ground comes up, clear of it: its own
 *  shape's, and its costume's. */
function liftOf(
  id: CharacterId,
  part: LiftedPart,
  view: SeatView,
  skin: string | undefined,
) {
  const own = { ...SEATS[id]?.[view], ...OWN_WAY[id]?.[view] }.lifts;
  return liftIn(own, part, view) + liftIn(SEAT_LIFTS[skin ?? ""], part, view);
}
/** The same of what is worn on its back, which goes with its body. */
export const backpieceUp = (id: CharacterId, dir: Facing, skin?: string) =>
  liftOf(id, "backpiece", VIEW[dir], skin);

/** The seat's pose over whatever the champion does, `k` (0–1) of the way,
 *  on legs drawn for it or on those it stands on (`onLegs`), `float` rig
 *  units over the ground,
 *  and what its costume (`skin`) has near the ground lifted clear of it. */
export function seatPose(
  id: CharacterId,
  s: MoveStage,
  k: number,
  onLegs: boolean,
  float: number,
  skin?: string,
) {
  const view = VIEW[s.facing],
    seat = float
      ? IN_THE_AIR[view]
      : onLegs
        ? { ...ON_LEGS[view], ...OWN_WAY[id]?.[view] }
        : seatOf(id, s.facing);
  const to = (part: { rotation: number }, angle: number) => {
    part.rotation += (angle - part.rotation) * k;
  };
  const { legL, legR, armL, armR, tail, body } = s.p;
  s.move(0, (seat.drop - float) * k);
  // A breath fills the chest: what it sits on stays where it is.
  const filled = body.scaleY / AS_DRAWN - 1;
  body.y -= (SEAT_GROUND - seat.drop - body.y) * filled * k;
  // What was on the ground stays on it while the bottom comes down: the feet
  // it stood on, and a tail that lies there.
  if (onLegs || seat.onFeet)
    for (const part of [legL, legR, tail]) part.y -= seat.drop * k;
  if (seat.robe)
    body.setScale(
      body.scaleX * (1 + seat.robe.wider * k),
      body.scaleY * (1 - seat.robe.lower * k),
    );
  if (VIEW[s.facing] === "side") {
    // Both legs reach forward, the far one a little less.
    to(legL, -seat.legs);
    to(legR, -seat.legs * 0.8);
    const reach = (seat.reach ?? 0) * s.side * k;
    legL.x += reach;
    legR.x += reach;
    // Both paws too, onto the thighs: turned back, the far one hid
    // behind the body and its claws showed alone under the leg.
    armL.rotation -= (seat.farArm ?? FAR_ARM) * k;
    armR.rotation -= (seat.arms ?? 0) * k;
  } else {
    to(legL, seat.legs);
    to(legR, -seat.legs);
    armL.rotation += (seat.arms ?? 0) * k;
    armR.rotation -= (seat.arms ?? 0) * k;
  }
  const near = float ? 0 : k;
  for (const part of ["armL", "armR", "wings", "body", "scarf"] as const)
    s.p[part].y -= liftOf(id, part, view, skin) * near;
  // The tail lies still; the body breathes slowly.
  tail.rotation *= 1 - 0.6 * k;
  const breath = s.sway(1.6) * 0.008;
  s.squash(1 + (SETTLE.x - breath) * k, 1 - (SETTLE.y - breath) * k);
}
