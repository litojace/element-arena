/**
 * A story wave or elite stage as the one floor of a Spire room
 * (docs/story/04-systems.md, section 3: "a Spire room with a story floor
 * list: one floor, no blessings, no checkpoint"). The stage's foes become
 * the floor's Echoes, each at its own bot level; the floor fights at the
 * tuning (Echoes' power, armour and time limit) of its zone's first floor
 * (waves) or of its zone's elite floor (an elite stage).
 */
import { CHARACTERS } from "../index.js";
import {
  SPIRE_FLOORS,
  spireZoneStart,
  type SpireEcho,
  type SpireFloor,
} from "../spire.js";
import type { StoryRoomFoe, StoryRoomPlan } from "./room-plan.js";

const echoOf = (f: StoryRoomFoe): SpireEcho => ({
  character: f.champion,
  role: f.role ?? "front",
  level: f.level,
  ...(f.health !== undefined ? { health: f.health } : {}),
});

/** The Spire floor a story stage plays (its plan's room is "spire"). */
export function storySpireFloor(plan: StoryRoomPlan): {
  floor: number;
  def: SpireFloor;
} {
  const zone = plan.spireZone ?? 1;
  const captain = plan.foes.find((f) => f.borrows);
  if (captain) {
    const floor =
      Object.values(SPIRE_FLOORS).find(
        (f) => f.zone === zone && f.kind === "elite",
      )?.floor ?? spireZoneStart(zone);
    return {
      floor,
      def: {
        floor,
        zone,
        kind: "elite",
        name: SPIRE_FLOORS[floor]?.name ?? "The Spire",
        waves: [],
        elite: {
          captain: echoOf(captain),
          name: `Echo Captain ${CHARACTERS[captain.champion].name}`,
          mechanic: captain.borrows!,
          escorts: plan.foes.filter((f) => f !== captain).map(echoOf),
        },
      },
    };
  }
  const floor = spireZoneStart(zone);
  const count = Math.max(0, ...plan.foes.map((f) => f.wave)) + 1;
  const waves = Array.from({ length: count }, (_, i) =>
    plan.foes.filter((f) => f.wave === i).map(echoOf),
  );
  return {
    floor,
    def: {
      floor,
      zone,
      kind: "wave",
      name: SPIRE_FLOORS[floor]?.name ?? "The Spire",
      waves,
    },
  };
}
