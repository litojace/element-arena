import type { RaidCue } from "../raid-tracker";
import { popped, prop, type Look } from "./look";

/** Snoozaku's rings, bubbles and dreams. */
export const snoozakuProps = (look: Look): RaidCue[] => [
  ...rings(look),
  ...popped(look, look.last.dreamBubbles, look.raid.dreamBubbles),
  ...dream(look),
];

/** A lullaby's rings leave one by one, each at its own time. */
function rings({ next, was, last, raid }: Look): RaidCue[] {
  const known = new Set(last.dreamRings?.map((r) => r.id));
  return (raid.dreamRings ?? [])
    .filter(
      (r) =>
        r.startedAt <= next.time && (r.startedAt > was || !known.has(r.id)),
    )
    .map((r) => prop("ring", r));
}
/** Never which rune: only how far the dream has come, as everyone sees it. */
function dream({ last, raid, boss }: Look): RaidCue[] {
  const was = last.dream,
    now = raid.dream;
  const more = (count: "dreamsSolved" | "dreamMistakes") =>
    (raid[count] ?? 0) > (last[count] ?? 0);
  const step = (n: number) => prop("dream-step", boss, { nth: n - 1 });
  // (A lost dream starts the next one in the same moment.)
  if (more("dreamMistakes")) return [prop("nightmare", boss)];
  if (was && more("dreamsSolved")) return [step(was.length)];
  if (now && now.id !== was?.id) return [prop("dream", boss)];
  return now && was && now.step > was.step ? [step(now.step)] : [];
}
