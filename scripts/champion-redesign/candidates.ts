// Every drawing of a champion under discussion: today's, the first sketch,
// and the "cute first" builds, which are not registered until one is chosen.
import type { CharacterId } from "@arena/shared";
import { REDESIGNS } from "../../apps/client/src/champion-redesign/index";
import {
  coilemurCuter,
  coilemurPolished,
} from "../../apps/client/src/champion-redesign/plush/coilemur";
import {
  pyrandaCuter,
  pyrandaPolished,
} from "../../apps/client/src/champion-redesign/plush/pyranda";
import type { Redesign } from "../../apps/client/src/champion-redesign/registry";

export const PLUSH = {
  pyranda: { A: pyrandaPolished, B: pyrandaCuter },
  coilemur: { A: coilemurPolished, B: coilemurCuter },
} satisfies Partial<Record<CharacterId, Record<"A" | "B", Redesign>>>;

/** A champion's drawings by name; null is today's. */
export const candidates = (id: CharacterId): [string, Redesign | null][] => {
  const sketch = REDESIGNS[id];
  return [
    ["today", null],
    ...(sketch ? [["new", sketch] as [string, Redesign]] : []),
    ...Object.entries(id in PLUSH ? PLUSH[id as keyof typeof PLUSH] : {}),
  ];
};
