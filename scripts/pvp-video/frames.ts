/**
 * The recording's timeline, frame by frame, for a cut in Python (reel.py):
 * what timeline.ts plays (one snapshot a frame at 30 fps), boiled down to
 * what a camera and a scoreboard need, and the fighters as the game names
 * and colours them.
 *
 *   npx tsx scripts/pvp-video/frames.ts <dump.json> <out.json> INTRO BEAT HOLD
 */
import { readFileSync, writeFileSync } from "node:fs";
import { CHARACTERS } from "../../packages/shared/src/index.ts";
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
  players: s.players.map((p: any) => ({
    id: p.id,
    x: Math.round(p.x),
    y: Math.round(p.y),
    hp: p.hp,
    out: !!p.out,
  })),
  // Each event once, on the frame it arrives.
  events: (s.events as any[])
    .filter((e) => !seen.has(e.id) && seen.add(e.id))
    .map((e) => ({ kind: e.kind, x: e.x, y: e.y })),
}));
const players = dump.snaps[0].players.map((p: any) => ({
  id: p.id,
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
    players,
    winner: dump.snaps.at(-1).winner,
    frames,
  }),
);
console.log(`${frames.length} frames -> ${out}`);
