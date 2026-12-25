/**
 * What the results' stage has to hold before a match ends: everyone who may
 * stand on it, however it ends, and which court is behind them.
 */
import type { CharacterId, Snapshot } from "@arena/shared";
import {
  isRaider,
  type RaidBossId,
  type RaidLoadout,
} from "../../../../../packages/shared/src/raid";
import type { SkinLook } from "../../creature-design";
import { seatTeam } from "../../room/pick-room-data";
import type { Cast } from "../end/view";

/** One fighter as the stage dresses it. */
export interface Actor {
  id: string;
  name: string;
  champion: CharacterId;
  skin: SkinLook | null;
  look: RaidLoadout;
}
export interface StagePlan {
  actors: Actor[];
  kind: Cast["kind"];
  /** How many stand together (a side's; everyone in a free-for-all). */
  together: number;
  boss?: { id: RaidBossId; gilded: boolean };
  /** The ground they stand on, by name. */
  ground: string;
}
/** How a fighter is dressed: the match's own answer (app/identity.ts). */
export type Dress = (
  p: Snapshot["players"][number],
) => Pick<Actor, "skin" | "look">;

/** Everyone who may stand there: your side, or all while nobody's is yours. */
function candidates(s: Snapshot, myId: string) {
  if (s.raid) return s.players.filter((p) => isRaider(p) && !p.out);
  const me = s.players.find((p) => p.id === myId);
  return s.mode === "ffa" || !me
    ? s.players
    : s.players.filter((p) => seatTeam(s, p) === seatTeam(s, me));
}
function groundName(s: Snapshot) {
  const climb = s.raid?.spire;
  if (climb) return `spire ${climb.zone ?? ""} ${climb.floor} ${climb.kind}`;
  return s.raid ? `raid ${s.raid.boss}` : `court ${s.arena ?? ""}`;
}

export function stagePlan(s: Snapshot, myId: string, dress: Dress): StagePlan {
  const here = candidates(s, myId),
    { raid } = s;
  return {
    actors: here.map((p) => ({
      id: p.id,
      name: p.name,
      champion: p.character,
      ...dress(p),
    })),
    kind: s.mode === "ffa" && !raid ? "podium" : "side",
    together:
      raid || s.mode === "ffa" ? here.length : s.mode === "teams" ? 2 : 1,
    boss:
      raid && !raid.spire ? { id: raid.boss, gilded: raid.gilded } : undefined,
    ground: groundName(s),
  };
}
