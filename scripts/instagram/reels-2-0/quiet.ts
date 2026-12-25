/**
 * A fight as a Reel hears it (README.md here): the snapshots the picture was
 * filmed from, without what the fighters do on the side (basics, small
 * skills, dashes), so its own move and its boss sound alone, on their frames.
 */
import {
  CHARACTERS,
  type CharacterId,
} from "../../../packages/shared/src/index";
import { SEATS } from "../../app-store/preview/battle-sim";
import type { Scene } from "./scenes";

type Thing = { abilityId?: string; owner?: string; source?: string };
type Heard = {
  events: (Thing & { kind: string })[];
  zones: Thing[];
  projectiles: Thing[];
};

/** The skills a scene casts on its cues, as "seat ability". */
const cued = ({ cues, battle }: Scene) =>
  new Set(
    cues.map(([, seat, slot]) => {
      const [, champion] = battle.fighters[SEATS.indexOf(seat)];
      return `${seat} ${CHARACTERS[champion as CharacterId].skills[slot].id}`;
    }),
  );

export function quiet<S extends Heard>(snaps: S[], scene: Scene): S[] {
  const own = cued(scene);
  const heard = (thing: Thing) => {
    const by = thing.owner ?? thing.source;
    if (!by || !SEATS.includes(by as (typeof SEATS)[number])) return true;
    return own.has(`${by} ${thing.abilityId}`);
  };
  return snaps.map((snap) => ({
    ...snap,
    events: snap.events.filter((e) => e.kind !== "dash" && heard(e)),
    zones: snap.zones.filter(heard),
    projectiles: snap.projectiles.filter(heard),
  }));
}
