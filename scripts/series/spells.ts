/** What a check saw frame by frame, told as spells: from when to when. */
import { FPS } from "./engine/scene";

/** Something wrong in one frame. */
export interface Seen {
  frame: number;
  name: string;
  /** How bad, and that in words. */
  much: number;
  what: string;
}
export interface Spell {
  name: string;
  from: number;
  to: number;
  worst: Seen;
}
/** The same thing in frame after frame is one spell of it. */
export function spellsOf(seen: readonly Seen[]): Spell[] {
  const spells: Spell[] = [],
    open = new Map<string, Spell>();
  for (const it of [...seen].sort((a, b) => a.frame - b.frame)) {
    const last = open.get(it.name);
    if (last && it.frame - last.to <= 1) {
      last.to = it.frame;
      if (it.much > last.worst.much) last.worst = it;
      continue;
    }
    const begun = {
      ...{ name: it.name, from: it.frame, to: it.frame, worst: it },
    };
    open.set(it.name, begun);
    spells.push(begun);
  }
  return spells;
}
/** When it is, in seconds. */
export const whenOf = ({ from, to }: Spell) => ({
  ...{ from: from / FPS, to: to / FPS },
});
const at = (frame: number) => (frame / FPS).toFixed(2);
export const spellTold = (
  { name, from, to, worst }: Spell,
  word: "BROKEN" | "meant" = "BROKEN",
) =>
  `${word} ${at(from)} to ${at(to)} s: ${name}, most at ${at(worst.frame)} s (${worst.what})`;
