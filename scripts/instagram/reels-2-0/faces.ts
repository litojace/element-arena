/**
 * How long a raid boss holds each face in a filmed fight (README.md here),
 * from its snapshots: every blow pulls its hurt face for a moment, and blows
 * close together make it twitch. cast.ts refuses a play that does.
 */
import {
  unpackSnapshot,
  type WireSnapshot,
} from "../../../packages/shared/src/index";
import { FPS } from "./plan";

/**
 * Seconds one blow's hurt face shows: its hurt fades in 0.24 s
 * (raid-boss-motion.ts) and the face goes back at 0.3 of it (boss-*.ts).
 */
const HURT = 0.24 * (1 - 0.3);
/** Shorter than this (s) a face only twitches; one or two are blows felt. */
export const FACES = { held: 0.2, twitches: 2 };

/** Seconds each face was held between two changes, given when blows landed. */
export function heldFaces(blows: number[]): number[] {
  const pulls: [from: number, to: number][] = [];
  for (const at of blows) {
    const last = pulls[pulls.length - 1];
    if (last && at <= last[1]) last[1] = at + HURT;
    else pulls.push([at, at + HURT]);
  }
  return pulls.flatMap(([from, to], i) => {
    const next = pulls[i + 1];
    return next ? [to - from, next[0] - to] : [to - from];
  });
}

/** The faces each boss held for less than FACES.held, in the filmed part. */
export function twitches(snaps: WireSnapshot[], warm: number): number {
  const hp = new Map<string, number>();
  const blows = new Map<string, number[]>();
  snaps.forEach((wire, i) => {
    for (const p of unpackSnapshot(wire).players) {
      if (!p.raidBoss) continue;
      const before = hp.get(p.id) ?? p.hp;
      hp.set(p.id, p.hp);
      if (p.hp < before && i >= warm)
        blows.set(p.id, [...(blows.get(p.id) ?? []), (i - warm) / FPS]);
    }
  });
  return Math.max(
    0,
    ...[...blows.values()].map(
      (b) => heldFaces(b).filter((s) => s < FACES.held).length,
    ),
  );
}
