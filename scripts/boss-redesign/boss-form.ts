// A boss as the tools' command lines name it: its id, ":1" for the second of
// the twins, and "@3" for its third chapter ("@3gilded", "@3ascendant").
import type { RaidBossId } from "../../packages/shared/src/raid-roster";

export interface BossForm {
  boss: RaidBossId;
  phase: 1 | 2 | 3;
  form?: "gilded" | "ascendant";
  twin?: 0 | 1;
}
const NAME = /^([a-z-]+)(?::([01]))?(?:@([123])(gilded|ascendant)?)?$/;

export function bossForm(name: string): BossForm {
  const [, boss, twin, phase, form] =
    NAME.exec(name) ??
    (() => {
      throw Error(`"${name}" is not a boss like "grumblecrag@3gilded"`);
    })();
  return {
    boss: boss as RaidBossId,
    phase: Number(phase ?? 1) as BossForm["phase"],
    form: form as BossForm["form"],
    twin: twin === undefined ? undefined : (Number(twin) as 0 | 1),
  };
}
