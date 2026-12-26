/**
 * A fight as a Reel hears it (README.md here): the snapshots the picture was
 * filmed from, without what the fighters do on the side (basics, skills and
 * dashes the scene doesn't ask for), so its own move and its boss sound alone, on their frames.
 */
import {
  CHARACTERS,
  type CharacterId,
} from "../../../packages/shared/src/index";
import { SEATS } from "../../app-store/preview/battle-sim";
import type { Scene } from "./scene";

type Thing = { abilityId?: string; owner?: string; source?: string };
type Heard = {
  events: (Thing & { kind: string })[];
  zones: Thing[];
  projectiles: Thing[];
};

/** The skills a scene casts, on its cues or in its script, as "seat ability". */
const cast = ({ cues, script = [], battle }: Scene) =>
  new Set(
    [
      ...cues.map(([, seat, slot]) => [SEATS.indexOf(seat), slot]),
      ...script.flatMap((acts, i) =>
        acts.flatMap((act) => ("cast" in act ? [[i, act.cast]] : [])),
      ),
    ].map(([i, slot]) => {
      const [, champion] = battle.fighters[i];
      return `${SEATS[i]} ${CHARACTERS[champion as CharacterId].skills[slot].id}`;
    }),
  );

/** The seats whose dash is part of the story. */
const dashes = ({ script = [] }: Scene) =>
  new Set(
    script.flatMap((acts, i) =>
      acts.some((act) => "dash" in act) ? [SEATS[i]] : [],
    ),
  );

export function quiet<S extends Heard>(snaps: S[], scene: Scene): S[] {
  // A real fight is heard as it is.
  if (scene.live) return snaps;
  const own = cast(scene);
  const dash = dashes(scene);
  const heard = (thing: Thing) => {
    const by = thing.owner ?? thing.source;
    if (!by || !SEATS.includes(by as (typeof SEATS)[number])) return true;
    return own.has(`${by} ${thing.abilityId}`);
  };
  return snaps.map((snap) => ({
    ...snap,
    events: snap.events.filter((e) =>
      e.kind === "dash" ? dash.has(e.owner ?? "") : heard(e),
    ),
    zones: snap.zones.filter(heard),
    projectiles: snap.projectiles.filter(heard),
  }));
}
