// A boss as the tools' command lines name it: its id, ":1" for the second of
// the twins, "@3" for its third chapter ("@3gilded", "@3ascendant"), and "+2"
// for that many copies of it beside it.
import type { DreamRune } from "../../packages/shared/src/raid-somnara";
import type { RaidBossId } from "../../packages/shared/src/raid-roster";

export interface BossForm {
  boss: RaidBossId;
  phase: 1 | 2 | 3;
  form?: "gilded" | "ascendant";
  twin?: 0 | 1;
  /** Inkpurr's: how many of them are out. */
  copies?: number;
  /** Where it and its copies stand, if not where its picture has them (arena px). */
  places?: { boss: Spot; copies: Spot[] };
  /** Which way it looks, in degrees: 0 the camera, 90 screen right, 180 away (three-quarters on). */
  turn?: number;
  /** Snoozaku's: a dream is on, and each climber calls one of these runes. */
  calls?: DreamRune[];
  /** The run's trait (Moonlit, Hollow). */
  trait?: string;
}
export type Spot = [number, number];
const NAME =
  /^([a-z-]+)(?::([01]))?(?:@([123])(gilded|ascendant)?)?(?:\+([1-5]))?$/;

export function bossForm(name: string): BossForm {
  const [, boss, twin, phase, form, copies] =
    NAME.exec(name) ??
    (() => {
      throw Error(`"${name}" is not a boss like "grumblecrag@3gilded"`);
    })();
  return {
    boss: boss as RaidBossId,
    phase: Number(phase ?? 1) as BossForm["phase"],
    form: form as BossForm["form"],
    twin: twin === undefined ? undefined : (Number(twin) as 0 | 1),
    copies: copies === undefined ? undefined : Number(copies),
  };
}
