/**
 * The recording's timeline, frame by frame, for a cut in Python (reel.py):
 * what timeline.ts plays (one snapshot a frame at 30 fps), boiled down to
 * what a camera and a scoreboard need, the fighters as the game names and
 * colours them, and the rites they take (with their cards' words).
 *
 *   npx tsx scripts/pvp-video/frames.ts <dump.json> <out.json> INTRO BEAT HOLD
 */
import { readFileSync, writeFileSync } from "node:fs";
import {
  CHARACTERS,
  FIGHTER_IDS,
  RITES,
} from "../../packages/shared/src/index.ts";
import { riteShort } from "./rite-short.ts";
import { promoTimeline } from "./timeline.ts";

const [file, out, intro, beat, hold] = process.argv.slice(2);
const dump = JSON.parse(readFileSync(file, "utf8"));
const timeline = promoTimeline(dump, {
  intro: +intro,
  beat: +beat,
  hold: +hold,
});
const seen = new Set<number>();
const frames = timeline.map((s) => ({
  phase: s.phase as string,
  beat: !!s.beat,
  round: s.round as number,
  scores: s.scores as Record<string, number>,
  // Round wins by side (team in a duel or 2v2, seat in a free-for-all).
  sides: (s.teamScores ?? []) as number[],
  players: s.players.map((p: any) => ({
    id: p.id,
    x: Math.round(p.x),
    y: Math.round(p.y),
    hp: p.hp,
    out: !!p.out,
    rites: (p.rites ?? []) as string[],
  })),
  // Each event once, on the frame it arrives.
  events: (s.events as any[])
    .filter((e) => !seen.has(e.id) && seen.add(e.id))
    .map((e) => ({ kind: e.kind, x: e.x, y: e.y })),
}));
const players = dump.snaps[0].players.map((p: any, i: number) => ({
  id: p.id,
  side: p.team ?? i,
  character: p.character,
  fighter: CHARACTERS[p.character as keyof typeof CHARACTERS].name,
  color: `#${CHARACTERS[p.character as keyof typeof CHARACTERS].color
    .toString(16)
    .padStart(6, "0")}`,
}));
writeFileSync(
  out,
  JSON.stringify({
    tick: dump.tick,
    mode: dump.snaps[0].mode ?? "ffa",
    // A part of a match (dump.ts ROUNDS): it ends on a break, not a winner.
    partial: !!dump.partial,
    players,
    winner: dump.snaps.at(-1).winner,
    winnerSide: dump.snaps.at(-1).winnerTeam ?? null,
    // The end card's numbers, from the game as it is now.
    roster: {
      fighters: FIGHTER_IDS.length,
      elements: new Set(FIGHTER_IDS.map((id) => CHARACTERS[id].element)).size,
    },
    // Each rite taken in the match, as its card says it.
    rites: Object.fromEntries(
      RITES.filter((r) =>
        frames.some((f) => f.players.some((p) => p.rites.includes(r.id))),
      ).map((r) => [
        r.id,
        { name: r.name, text: r.text, tier: r.tier, short: riteShort(r) },
      ]),
    ),
    frames,
  }),
);
console.log(`${frames.length} frames -> ${out}`);
