// What a boss's effects remember from frame to frame, a set for each boss.
import type { Fx } from "../../fx-engine";
import { Landings } from "./landings";
import { Moments } from "./moments";

export interface Follow {
  landings: Landings;
  moments: Moments;
}
const all = new WeakMap<Fx, Map<string, Follow>>();

export function followOf(fx: Fx, boss: string): Follow {
  let bosses = all.get(fx);
  if (!bosses) all.set(fx, (bosses = new Map()));
  let mine = bosses.get(boss);
  if (!mine)
    bosses.set(
      boss,
      (mine = { landings: new Landings(), moments: new Moments() }),
    );
  return mine;
}
