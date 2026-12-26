import {
  CHARACTERS,
  turretShot,
  type Ability,
  type CharacterId,
  type Projectile,
  type Zone,
} from "@arena/shared";
import { fxFor } from "../../apps/client/src/fx-engine";
import type { ChampionFx } from "../../apps/client/src/skill-fx/move";
import type { Pt } from "../../apps/client/src/ultimate-fx/solids";
import { fakeScene } from "./ultimate-scene";

/** What the tests of the redrawn moves (skill-fx/) draw them on. */
export const AT: Pt = { x: 640, y: 360 };
export const FEET = 21;
export const move = (id: CharacterId, ability: string): Ability =>
  [CHARACTERS[id].basic, ...CHARACTERS[id].skills].find(
    (a) => a.id === ability,
  )!;
export const colorOf = (id: CharacterId) => CHARACTERS[id].color;
export const LOOKS = {
  "every effect": {},
  "Low graphics": { density: 0.35 },
  "Reduce motion": { reduced: true },
};
export const shotAt =
  (...moments: number[]) =>
  (_ms: number, draw: (k: number) => void) =>
    moments.forEach((k) => draw(k));

/** A stage in one of the LOOKS, and a champion's shot or zone drawn on it. */
export function skillStage(look: object) {
  const stage = () => {
    const made = fakeScene({ held: true });
    Object.assign(fxFor(made.scene), look);
    return made;
  };
  return {
    stage,
    shot(
      kit: ChampionFx,
      id: CharacterId,
      ability: string,
      /** The turret of this zone shoots it. */
      turret = false,
    ) {
      const made = stage(),
        a = turret ? turretShot(move(id, ability)) : move(id, ability);
      kit[a.id].projectile!(
        made.graphics(),
        {
          id: 3,
          owner: "me",
          ...AT,
          vx: a.speed,
          vy: 0,
          remaining: 200,
          ability: a,
          color: colorOf(id),
        } as unknown as Projectile,
        500,
      );
      return { ...made, a };
    },
    zone(kit: ChampionFx, id: CharacterId, ability: string, age: number) {
      const made = stage(),
        a = move(id, ability);
      kit[ability].zone!(
        made.graphics(),
        {
          id: 4,
          owner: "me",
          ...AT,
          radius: a.radius,
          until: 99,
          ability: a,
          color: colorOf(id),
        } as unknown as Zone,
        age / a.duration,
        800,
      );
      return { ...made, a };
    },
  };
}
