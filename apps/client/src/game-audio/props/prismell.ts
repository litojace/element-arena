import type { RaidCue } from "../raid-tracker";
import { prop, type Look } from "./look";

/** Prismell's light, mirrors and shield. */
export const prismellProps = (look: Look): RaidCue[] => [
  ...light(look),
  ...mirrors(look),
  ...cleansed(look),
];

/** The light reaches one more, then its heart: the shield breaks. */
function light({ last, raid, boss }: Look): RaidCue[] {
  if ((raid.shieldBreaks ?? 0) > (last.shieldBreaks ?? 0))
    return [prop("shield", boss)];
  const links = raid.lightLinks ?? [];
  const end = links.at(-1);
  if (!end || links.length <= (last.lightLinks?.length ?? 0)) return [];
  return [prop("link", { x: end.tx, y: end.ty }, { nth: links.length - 1 })];
}
/** A dark prism gone before its time: its raider was handed the light. */
function cleansed({ next, last, raid }: Look): RaidCue[] {
  const still = new Set(raid.warnings.map((w) => w.id));
  return last.warnings.flatMap((w) => {
    if (w.kind !== "umbral-prism" || still.has(w.id) || w.at <= next.time)
      return [];
    const who = next.players.find((p) => p.id === w.targetId);
    return who && who.hp > 0 ? [prop("cleansed", who)] : [];
  });
}
/** A raider turns one; or they turn back by themselves. */
function mirrors({ last, raid }: Look): RaidCue[] {
  return (raid.mirrors ?? []).flatMap((mirror, i) => {
    const was = last.mirrors?.[i];
    if (!was || was.angle === mirror.angle) return [];
    const itself = was.scrambleAt !== undefined && !mirror.scrambleAt;
    return [prop(itself ? "scramble" : "turn", mirror)];
  });
}
