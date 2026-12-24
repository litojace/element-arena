import type { ArenaId, MutatorId } from "./index.js";
export const ARCADE_EVENTS = {
  "crown-chase": {
    name: "Crown Chase",
    text: "Chase the moving gold circle. Hold it uncontested for 18 seconds, or knock out the other side.",
    tip: "The gold circle moves every 15 seconds. Get there first and protect your space.",
    color: "#ffd991",
    mutators: ["crown", "quick", "orbs"] as MutatorId[],
  },
  "meteor-mayhem": {
    name: "Meteor Mayhem",
    text: "Fight beneath falling stars. Marked circles warn you before every impact.",
    tip: "Move out of the red circles. Meteors hit everyone, so use them to pressure your rival.",
    color: "#ffa880",
    mutators: ["quick", "orbs"] as MutatorId[],
  },
  "ultimate-overload": {
    name: "Ultimate Overload",
    text: "Ultimates charge four times faster. Energy orbs and quick rounds keep the pressure on.",
    tip: "Expect more ultimates from both sides. Save your dash for the big attacks.",
    color: "#c4a0ff",
    mutators: ["quick", "orbs"] as MutatorId[],
  },
} as const;
export type ArcadeId = keyof typeof ARCADE_EVENTS;
export const ARCADE_IDS = Object.keys(ARCADE_EVENTS) as ArcadeId[];

/**
 * Where an arcade rule plays on each court that hosts it (court data, so a
 * story stage can run a rule off the Conductor Ring: docs/story/04-systems.md,
 * section 3): the box meteors land in, and Crown Chase's hill path (its
 * points in order, a move every 15 seconds). The weekly event plays only
 * the Ring.
 */
export interface ArcadeCourt {
  meteorBox?: { x: number; y: number; w: number; h: number };
  hillPath?: readonly { x: number; y: number }[];
}
const RING_HILL_PATH = [
  { x: 800, y: 260 },
  { x: 1180, y: 450 },
  { x: 800, y: 640 },
  { x: 420, y: 450 },
] as const;
export const ARCADE_COURTS: Partial<Record<ArenaId, ArcadeCourt>> = {
  "conductor-ring": {
    meteorBox: { x: 250, y: 180, w: 1100, h: 540 },
    hillPath: RING_HILL_PATH,
  },
  // Chapter 1's rockfall (c1-t5): the Ring's box on the same 1600 × 900
  // field, over the canyon's middle lanes and both sand bands.
  "sandstorm-canyon": { meteorBox: { x: 250, y: 180, w: 1100, h: 540 } },
  // Chapter 6's ring on the move (c6-t5): the Ring's four points on the same
  // 1600 × 900 field; the terrace has no walls either.
  "sky-terrace": { hillPath: RING_HILL_PATH },
};
/** The court data an arcade rule needs on a court, if the court has it. */
export function arcadeCourtFor(id: ArcadeId, court: ArenaId) {
  const data = ARCADE_COURTS[court];
  if (id === "meteor-mayhem") return data?.meteorBox ? data : undefined;
  if (id === "crown-chase") return data?.hillPath?.length ? data : undefined;
  return data ?? {};
}
/** Monday-to-Sunday rotation, based on the same Pacific day as daily raids. */
export function arcadeWeek(day: string) {
  const n = new Date(`${day}T12:00:00Z`),
    dow = (n.getUTCDay() + 6) % 7;
  n.setUTCDate(n.getUTCDate() - dow);
  const week = n.toISOString().slice(0, 10),
    index = Math.floor(
      (Date.parse(`${week}T12:00:00Z`) - Date.parse("2026-01-05T12:00:00Z")) /
        604800000,
    );
  const id =
    ARCADE_IDS[
      ((index % ARCADE_IDS.length) + ARCADE_IDS.length) % ARCADE_IDS.length
    ];
  const end = new Date(n);
  end.setUTCDate(end.getUTCDate() + 7);
  return { id, week, end: end.toISOString().slice(0, 10) };
}
export interface ArcadeState {
  id: ArcadeId;
  week: string;
  hill?: {
    x: number;
    y: number;
    radius: number;
    target: number;
    movesIn: number;
  };
  meteors?: { id: number; x: number; y: number; radius: number; at: number }[];
}
