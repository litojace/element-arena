import type { Snapshot } from "@arena/shared";
import type { RaidState } from "../../../../packages/shared/src/raid";
import type { BossProp } from "./boss-kit";
import type { RaidCue } from "./raid-tracker";

/**
 * What a boss leaves on the court or on a raider (rings, bubbles, a dream, a
 * beam, a mark), read from two snapshots: it comes, takes a step or goes.
 * Which of them sound is each boss's own list (bosses/).
 */

interface Place {
  x: number;
  y: number;
}
interface Look {
  next: Snapshot;
  /** The time of the snapshot before. */
  was: number;
  last: RaidState;
  raid: RaidState;
  boss: Place;
}
/** A fallen twin gets up: its last seconds are counted. */
const COUNTED = [3, 2, 1];

export function propCues(look: Look): RaidCue[] {
  if (look.raid.result || look.next.phase !== "playing") return [];
  return [
    ...rings(look),
    ...bubbles(look),
    ...dream(look),
    ...marks(look),
    ...twins(look),
    ...beam(look),
  ];
}
const prop = (
  name: BossProp,
  { x, y }: Place,
  more: { nth?: number; who?: string } = {},
): RaidCue => ({ what: "prop", prop: name, x, y, nth: 0, ...more });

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
/** A bubble that goes before its time was popped, or touched. */
function bubbles({ next, last, raid }: Look): RaidCue[] {
  const popped = (
    before: { id: number; until: number; x: number; y: number }[] = [],
    now: { id: number }[] = [],
  ) => {
    const left = new Set(now.map((b) => b.id));
    return before
      .filter((b) => !left.has(b.id) && b.until > next.time)
      .map((b) => prop("pop", b));
  };
  return [
    ...popped(last.dreamBubbles, raid.dreamBubbles),
    ...popped(last.bubbles, raid.bubbles),
  ];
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
/** Each raider's own + or −, and that it is settled. */
function marks({ next, last, raid }: Look): RaidCue[] {
  const at = (id: string) => next.players.find((p) => p.id === id);
  const cues: RaidCue[] = [];
  for (const mark of raid.polarities ?? []) {
    const who = mark.playerId,
      place = at(who);
    if (!place) continue;
    const was = last.polarities?.find((m) => m.playerId === who);
    if (!was) cues.push(prop(mark.sign > 0 ? "plus" : "minus", place, { who }));
    else if (mark.cancelled && !was.cancelled)
      cues.push(prop("settled", place, { who }));
  }
  return cues;
}
/** One twin falls, its last seconds down, and it is up again. */
function twins({ next, was, last, raid, boss }: Look): RaidCue[] {
  const cues: RaidCue[] = [];
  raid.twins?.forEach((twin, i) => {
    const before = last.twins?.[i];
    if (!before) return;
    const place = next.players.find((p) => p.id === twin.id) ?? boss;
    const fell = twin.fallenAt !== undefined;
    // The second to fall is the end of them both, which has its own sound.
    const over = raid.twins!.every((t) => t.fallenAt !== undefined);
    if (fell !== (before.fallenAt !== undefined) && !over)
      cues.push(prop(fell ? "twin-falls" : "twin-up", place, { nth: i }));
    const { reviveAt } = twin;
    if (reviveAt === undefined) return;
    COUNTED.forEach((seconds, nth) => {
      const tick = reviveAt - seconds;
      if (was < tick && tick <= next.time)
        cues.push(prop("twin-clock", place, { nth }));
    });
  });
  return cues;
}
/** The twins' beam burns as long as it is there. */
function beam({ last, raid, boss }: Look): RaidCue[] {
  if (raid.stormBeam && !last.stormBeam)
    return [{ what: "run", attack: "link-beam", x: boss.x, y: boss.y }];
  return !raid.stormBeam && last.stormBeam ? [{ what: "stopped" }] : [];
}
