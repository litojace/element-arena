/**
 * Up out of its puddle (docs/den-keepers.md, "How they get about"): whoever
 * melts to get about goes, between two places, to one on the floor where
 * the stage shows it whole, and is itself there for a while. Pure.
 */
import { TRACK_Y } from "../moves/depth";
import { bodyBox, overlap } from "../rooms/fits";
import type { Slot } from "../rooms/slots";
import { behindFighters, mayRest } from "../sight";
import { inTheAir, type Choices } from "./choices";
import type { Life } from "./life";
import { inTheRow, stoodBefore, TURNS_CLEAR } from "./ways";

/** Between two places looked at, units. */
const STEP = 10;
/** At most this much of it is behind a fighter as it sits. */
export const SEEN_SITTING = 0.12;
/** So much further than the nearest is as good, units. */
const ANY_OF = 160;

/** Where on the walkers' track, behind the others, a whole one is seen. */
export function openTrack({ sight, lives }: Choices, life: Life): Slot[] {
  const floor = life.slots.find((s) => s.surface.kind === "floor")?.surface;
  if (!floor) return [];
  const [x0, , x1] = floor.box,
    free = floor.free ?? [[x0, x1]],
    resting = inTheRow(lives, life),
    air = inTheAir(lives, life);
  return Array.from({ length: Math.floor((x1 - x0) / STEP) + 1 }, (_, i) => {
    const x = x0 + i * STEP;
    return {
      id: `track@${x}`,
      surface: floor,
      x,
      y: TRACK_Y,
      box: bodyBox(life.id, floor, x, TRACK_Y),
      has: [],
    };
  }).filter(
    ({ x, box }) =>
      free.some(([a, b]) => x > a && x < b) &&
      mayRest(sight, box) &&
      behindFighters(sight, box) <= SEEN_SITTING &&
      stoodBefore(box, resting) <= TURNS_CLEAR &&
      !air.some((b) => overlap(b, box)),
  );
}

/** The one it goes to: any that is hardly further than the nearest. */
export function sittingPlace(asked: Choices, life: Life): Slot | undefined {
  const far = (s: Slot) => Math.abs(s.x - life.at.x),
    open = openTrack(asked, life),
    least = Math.min(...open.map(far)),
    near = open.filter((s) => far(s) <= least + ANY_OF);
  return near[Math.floor(asked.random() * near.length)];
}
