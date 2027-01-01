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

/** Everyone for themselves, on the podium; a story stage is yours to win. */
const isPodium = (s: Snapshot) => s.mode === "ffa" && !s.raid && !s.story;

/** Everyone who may stand there: your side, or all while nobody's is yours. */
function candidates(s: Snapshot, myId: string) {
  if (s.raid) return s.players.filter((p) => isRaider(p) && !p.out);
  const me = s.players.find((p) => p.id === myId);
  return isPodium(s) || !me
    ? s.players
    : s.players.filter((p) => seatTeam(s, p) === seatTeam(s, me));
}
/**
 * Who celebrates first, alone (stage.ts): you, or a side's first when none of
 * it is you. In a free-for-all whoever wins it does, so it may be anyone.
 */
function mayLead(s: Snapshot, myId: string, here: Snapshot["players"]) {
  if (isPodium(s)) return () => true;
  const sideOf = (p: (typeof here)[number]) => (s.raid ? 0 : seatTeam(s, p));
  return (p: (typeof here)[number]) => {
    const side = here.filter((other) => sideOf(other) === sideOf(p));
    return p === (side.find((other) => other.id === myId) ?? side[0]);
  };
}
/** Its look for a win pose alone: its victory scene played in the fight. */
const withoutScene = (look: RaidLoadout): RaidLoadout => ({
  ...look,
  victory: undefined,
});
export function groundName(s: Snapshot) {
  const climb = s.raid?.spire;
  if (climb) return `spire ${climb.zone ?? ""} ${climb.floor} ${climb.kind}`;
  return s.raid ? `raid ${s.raid.boss}` : `court ${s.arena ?? ""}`;
}

export function stagePlan(s: Snapshot, myId: string, dress: Dress): StagePlan {
  const here = candidates(s, myId),
    leads = mayLead(s, myId, here),
    podium = isPodium(s),
    { raid } = s;
  return {
    actors: here.map((p) => {
      const { skin, look } = dress(p);
      return {
        id: p.id,
        name: p.name,
        champion: p.character,
        skin,
        look: leads(p) ? look : withoutScene(look),
      };
    }),
    kind: podium ? "podium" : "side",
    together: raid || podium ? here.length : s.mode === "teams" ? 2 : 1,
    boss:
      raid && !raid.spire ? { id: raid.boss, gilded: raid.gilded } : undefined,
    ground: groundName(s),
  };
}
