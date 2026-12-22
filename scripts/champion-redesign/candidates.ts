// Every drawing of a champion under discussion: today's, the first sketch,
// and direction A, which is not registered in the game.
import type { CharacterId } from "@arena/shared";
import { REDESIGNS } from "../../apps/client/src/champion-redesign/index";
import { coilemurPolished } from "../../apps/client/src/champion-redesign/plush/coilemur";
import { pyrandaPolished } from "../../apps/client/src/champion-redesign/plush/pyranda";
import type { Redesign } from "../../apps/client/src/champion-redesign/registry";

/** Direction A, the chosen one, by champion: what each version is called. */
export const POLISHED: Partial<
  Record<CharacterId, Readonly<Record<string, Redesign>>>
> = {
  pyranda: { A: pyrandaPolished },
  coilemur: { A: coilemurPolished },
};

/** A champion's drawings by name; null is today's. */
export const candidates = (id: CharacterId): [string, Redesign | null][] => {
  const sketch = REDESIGNS[id];
  return [
    ["today", null],
    ...(sketch ? [["sketch", sketch] as [string, Redesign]] : []),
    ...Object.entries(POLISHED[id] ?? {}),
  ];
};
