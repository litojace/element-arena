import type { RaidCue } from "../raid-tracker";
import { prop, type Look } from "./look";

/** Inkpurr's tiles, lanterns, curse and copies. */
export const inkpurrProps = (look: Look): RaidCue[] => [
  ...tiles(look),
  ...lanterns(look),
  ...haunted(look),
  ...copies(look),
];

/** The dark tiles change places while the hands reach up. */
function tiles({ next, was, raid }: Look): RaidCue[] {
  return raid.warnings
    .filter(
      ({ shiftAt }) =>
        shiftAt !== undefined && was < shiftAt && shiftAt <= next.time,
    )
    .map((w) => prop("flip", w));
}
/** One lit again by a raider (a new chapter lights them all by itself). */
function lanterns({ last, raid }: Look): RaidCue[] {
  if (raid.phase !== last.phase) return [];
  return (raid.lanterns ?? []).flatMap((lantern, i) =>
    lantern.lit && last.lanterns?.[i]?.lit === false
      ? [prop("relit", lantern)]
      : [],
  );
}
/** Only as the curse takes you over: a stack more is not worth a sound. */
function haunted({ next, was, last, raid }: Look): RaidCue[] {
  return next.players.flatMap((p) => {
    const until = raid.curses?.[p.id]?.hauntedUntil ?? 0;
    const before = last.curses?.[p.id]?.hauntedUntil ?? 0;
    return until > next.time && before <= was
      ? [prop("haunted", p, { who: p.id })]
      : [];
  });
}
/**
 * A copy is hit and pops. Not when the real one is found (that has its own
 * sound), when it splits anew or at a new chapter: they all go then.
 */
function copies({ last, raid }: Look): RaidCue[] {
  const known = new Set(last.decoys?.map((d) => d.id));
  const left = new Set(raid.decoys?.map((d) => d.id));
  const anew = raid.decoys?.some((d) => !known.has(d.id));
  const found = raid.exposedUntil > last.exposedUntil;
  if (anew || found || raid.phase !== last.phase) return [];
  return (last.decoys ?? [])
    .filter((d) => !left.has(d.id))
    .map((d) => prop("copy-pops", d));
}
