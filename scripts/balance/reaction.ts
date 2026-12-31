/**
 * A person's reaction to a boss's warnings, for the raid and Spire tools: the
 * bots see every warning as it was `reaction` seconds ago. A new warning is
 * hidden until it is that old, and a shape that moves (follows, locks, flips)
 * is seen moving that much later.
 */
import type { Fighter, Input } from "../../packages/shared/src/index.ts";
import type { RaidWarning } from "../../packages/shared/src/raid.ts";
import type { RaidArena } from "../../apps/server/src/raid.ts";

/** Delay what `a`'s bots see. Call what it returns after every tick. */
export function delayWarnings(a: RaidArena, reaction: number) {
  const seen = new Map<number, { t: number; w: RaidWarning }[]>();
  const perceived = () => {
    const out: RaidWarning[] = [];
    for (const w of a.raid.warnings) {
      const list = seen.get(w.id);
      if (!list) continue;
      let pick: RaidWarning | undefined;
      for (const s of list) if (s.t <= a.time - reaction + 1e-6) pick = s.w;
      if (pick) out.push(pick);
    }
    return out;
  };
  const think = a.botInput.bind(a);
  a.botInput = (bot: Fighter, input: Input) => {
    const all = a.raid.warnings;
    a.raid.warnings = perceived();
    try {
      return think(bot, input);
    } finally {
      a.raid.warnings = all;
    }
  };
  return function remember() {
    for (const w of a.raid.warnings) {
      const list = seen.get(w.id) ?? [];
      list.push({ t: a.time, w: { ...w } });
      if (list.length > 40) list.shift();
      seen.set(w.id, list);
    }
    if (seen.size > 200)
      for (const id of [...seen.keys()])
        if (!a.raid.warnings.some((w) => w.id === id)) seen.delete(id);
  };
}
