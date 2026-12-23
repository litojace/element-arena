import { mirrorSign } from "../../../../../packages/shared/src/raid";
import type { RaidCue } from "../raid-tracker";
import { counted, prop, type Look } from "./look";

/** A fallen twin gets up: its last seconds are counted. */
const COUNTED = [3, 2, 1];

/** The Storm Twins' marks and beam, and a twin that falls and gets up. */
export const stormTwinsProps = (look: Look): RaidCue[] => [
  ...marks(look),
  ...mirror(look),
  ...twins(look),
  ...beam(look),
];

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
/** A Mirror Charge gives each raider a sign; alone, yours flips half-way. */
function mirror({ next, was, last, raid, boss }: Look): RaidCue[] {
  const now = raid.stormMirror;
  if (!now)
    return last.stormMirror && !raid.warnings.some((w) => w.overload)
      ? [prop("discharged", boss)]
      : [];
  return now.signs.flatMap(({ playerId: who }) => {
    const sign = mirrorSign(now, who, next.time);
    const before = last.stormMirror && mirrorSign(last.stormMirror, who, was);
    const place = next.players.find((p) => p.id === who);
    return place && before !== sign
      ? [prop(sign! > 0 ? "plus" : "minus", place, { who })]
      : [];
  });
}
/** One twin falls, its last seconds down, and it is up again. */
function twins(look: Look): RaidCue[] {
  const { next, last, raid, boss } = look;
  const cues: RaidCue[] = [];
  raid.twins?.forEach((twin, i) => {
    const before = last.twins?.[i];
    if (!before) return;
    const place = next.players.find((p) => p.id === twin.id) ?? boss;
    const fell = twin.fallenAt !== undefined;
    // The second to fall is the end of them both, which has its own sound.
    const over = raid.twins!.every((t) => t.fallenAt !== undefined);
    // Crackle falls and gets up without a sound of its own.
    const heard = i === 0;
    if (fell !== (before.fallenAt !== undefined) && !over && heard)
      cues.push(prop(fell ? "twin-falls" : "twin-up", place, { nth: i }));
    const { reviveAt } = twin;
    if (reviveAt === undefined) return;
    for (const nth of counted(look, reviveAt, COUNTED))
      cues.push(prop("twin-clock", place, { nth }));
  });
  return cues;
}
/** The twins' beam burns as long as it is there. */
function beam({ last, raid, boss }: Look): RaidCue[] {
  if (raid.stormBeam && !last.stormBeam)
    return [{ what: "run", attack: "link-beam", x: boss.x, y: boss.y }];
  return !raid.stormBeam && last.stormBeam
    ? [{ what: "stopped", attack: "link-beam" }]
    : [];
}
