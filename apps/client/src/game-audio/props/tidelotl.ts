import type { RaidCue } from "../raid-tracker";
import { counted, popped, prop, type Look } from "./look";

/** The court's middle, where the tide comes from. */
const MIDDLE = { x: 800, y: 450 };
/** A sealed raider's last seconds before its mouth. */
const HURRY = [2, 1.3, 0.6];

/** Tidelotl's bubbles, prisons and islands, its tide and its whirlpool. */
export const tidelotlProps = (look: Look): RaidCue[] => [
  ...popped(look, look.last.bubbles, look.raid.bubbles),
  ...prisons(look),
  ...islands(look),
  ...tide(look),
  ...whirlpool(look),
];

/** Someone sealed in: time runs out, or they are popped out of it. */
function prisons(look: Look): RaidCue[] {
  const { next, last, raid } = look;
  const cues = (raid.prisons ?? []).flatMap((p) =>
    counted(look, p.until, HURRY).map((nth) => prop("hurry", p, { nth })),
  );
  for (const was of last.prisons ?? []) {
    const left = raid.prisons?.some((p) => p.playerId === was.playerId);
    const alive = next.players.some((p) => p.id === was.playerId && p.hp > 0);
    if (!left && alive && was.until > next.time) cues.push(prop("freed", was));
  }
  return cues;
}
function islands({ last, raid }: Look): RaidCue[] {
  return (raid.islands ?? []).flatMap((island, i) => {
    const was = last.islands?.[i];
    return was && island.sunk && !was.sunk ? [prop("sinks", island)] : [];
  });
}
/** The water drains away again (its coming is the attack's own blow). */
function tide({ next, was, last, raid }: Look): RaidCue[] {
  const over =
    (last.floodUntil ?? 0) > was && (raid.floodUntil ?? 0) <= next.time;
  return over ? [prop("ebb", MIDDLE)] : [];
}
/** It pulls as long as it is there. */
function whirlpool({ last, raid }: Look): RaidCue[] {
  if (raid.undertow && !last.undertow)
    return [
      {
        what: "run",
        attack: "undertow",
        x: raid.undertow.x,
        y: raid.undertow.y,
      },
    ];
  return !raid.undertow && last.undertow
    ? [{ what: "stopped", attack: "undertow" }]
    : [];
}
