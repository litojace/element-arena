/**
 * A fight as a Reel hears it (README.md here): the snapshots the picture was
 * filmed from, without what the fighters do on the side (basics, skills and
 * dashes the scene doesn't ask for) and without the court's winds and pools,
 * which go off out of the picture, so its own moves and its boss sound alone, on
 * their frames.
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

/** What a scene asks for, on its cues or in its script, as "seat ability": the
 * skills it casts, and the basic attack of whoever is told to strike. */
const asked = ({ cues, script = [], battle }: Scene) => {
  const kit = (i: number) => CHARACTERS[battle.fighters[i][1] as CharacterId];
  const skill = (i: number, slot: number) =>
    `${SEATS[i]} ${kit(i).skills[slot].id}`;
  return new Set([
    ...cues.map(([, seat, slot]) => skill(SEATS.indexOf(seat), slot)),
    ...script.flatMap((acts, i) =>
      acts.flatMap((act) => {
        if ("cast" in act) return [skill(i, act.cast)];
        return "strike" in act ? [`${SEATS[i]} ${kit(i).basic.id}`] : [];
      }),
    ),
  ]);
};

/** The seats whose dash is part of the story. */
const dashes = ({ script = [] }: Scene) =>
  new Set(
    script.flatMap((acts, i) =>
      acts.some((act) => "dash" in act) ? [SEATS[i]] : [],
    ),
  );

export function quiet<S extends Heard>(snaps: S[], scene: Scene): S[] {
  // A real fight is heard as it is.
  if (scene.live || scene.round) return snaps;
  const own = asked(scene);
  const dash = dashes(scene);
  const heard = (thing: Thing) => {
    const by = thing.owner ?? thing.source;
    if (!by || !SEATS.includes(by as (typeof SEATS)[number])) return true;
    return own.has(`${by} ${thing.abilityId}`);
  };
  return snaps.map((snap) => ({
    ...snap,
    events: snap.events.filter((e) => {
      if (e.kind === "hazard") return false;
      return e.kind === "dash" ? dash.has(e.owner ?? "") : heard(e);
    }),
    zones: snap.zones.filter(heard),
    projectiles: snap.projectiles.filter(heard),
  }));
}
