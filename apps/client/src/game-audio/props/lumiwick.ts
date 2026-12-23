import type { RaidCue } from "../raid-tracker";
import { prop, type Look } from "./look";

/** Lumiwick's flight, and the braziers that bring it down. */
export function lumiwickProps({
  next,
  was,
  last,
  raid,
  boss,
}: Look): RaidCue[] {
  const cues: RaidCue[] = [];
  if (raid.airborne && !last.airborne) cues.push(prop("takeoff", boss));
  const burning = (raid.braziers ?? []).filter((b) => b.litUntil > next.time);
  raid.braziers?.forEach((brazier, i) => {
    const before = last.braziers?.[i];
    if (!before) return;
    const lit = brazier.litUntil > next.time,
      wasLit = before.litUntil > was;
    if (lit && !wasLit)
      cues.push(prop("lit", brazier, { nth: burning.length - 1 }));
    // On the ground they no longer matter: they burn out unheard.
    else if (!lit && wasLit && raid.airborne && last.airborne)
      cues.push(prop("burnt-out", brazier));
  });
  return cues;
}
