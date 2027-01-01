/**
 * The duel Reel's sound (scripts/pvp-video/README.md): the game's own, as
 * the player hears it, rendered by the game's own code (audio.ts and the
 * modules it plays through) into an OfflineAudioContext, in step with the
 * recording, not captured from a speaker:
 *
 * - the battle music (pvp), then the victory tune when the match is won:
 *   the game's recordings (music-files.ts) at their levels in the game;
 * - every event's sound at the frame it arrives (battle-sounds.ts decides
 *   which, how loud and where, as for the player in seat "me"), with the
 *   same repeat gaps and voice limits as audio.ts;
 * - the countdown's ticks and "go", and "ultimate ready".
 *
 *   ROUND=pvp-video/duel.json OUT=pvp-video/duel INTRO=2.5 BEAT=1.2 HOLD=4 TAIL=3.5 \
 *     npx playwright test --config scripts/pvp-video/playwright.config.ts audio.spec.ts
 *
 * INTRO, BEAT and HOLD as given to record.spec.ts, so the two line up;
 * PLAYER the seat a phone recording plays as (by default, as it does,
 * followSeat's) or SEAT the wide one's, so the effects sit where that player
 * hears them and the end plays its victory or defeat tune. TAIL
 * (seconds, default 0) goes on after the video, for the music to carry on
 * under an end card (the victory runs 7.5 s). Writes
 * OUT/audio.wav (48 kHz stereo, 16-bit) and OUT/audio.json (its FROM).
 */
import { expect, test } from "@playwright/test";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { realSongs, renderGameSound } from "./game-sound";
import { asSeat, promoTimeline, followSeat } from "./timeline";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const ROUND = resolve(process.env.ROUND ?? "pvp-video/duel.json");
const OUT = resolve(process.env.OUT ?? "pvp-video/duel");

test("duel audio", async ({ page }) => {
  test.setTimeout(1_800_000);
  const dump = JSON.parse(readFileSync(ROUND, "utf8"));
  const tick: number = dump.tick;
  const snaps: any[] = dump.snaps;
  const seat = Number(
    process.env.PLAYER ?? process.env.SEAT ?? followSeat(dump),
  );
  // The recording's snapshots, one per frame at 30 fps (timeline.ts).
  const whole = promoTimeline(dump, {
    intro: Number(process.env.INTRO) || 0,
    beat: Number(process.env.BEAT) || 0,
    hold: Number(process.env.HOLD) || 1.5,
  }).map((raw) => {
    const s = asSeat(raw, seat);
    const me = s.players.find((p: any) => p.id === "me");
    return {
      phase: s.phase,
      remaining: s.remaining,
      // Won by the player's side (a 2v2's team-mate counts).
      won: s.winnerTeam !== null && s.winnerTeam === me.team,
      me: { x: me.x, y: me.y, ult: me.ult ?? 0 },
      events: s.events,
    };
  });
  // FROM=<seconds>: the sound of a recording made FROM part way only (the
  // whole match's would take long to render, and the Reel starts there);
  // events already heard before it are not played again. reel.py reads
  // audio.json to line the two up.
  const from = Number(process.env.FROM) || 0;
  const cut = Math.round(from * tick);
  let heard = 0;
  for (const s of whole.slice(0, cut))
    for (const e of s.events as any[]) heard = Math.max(heard, e.id);
  const timeline = whole.slice(cut).map((s: any) => ({
    ...s,
    events: s.events.filter((e: any) => e.id > heard),
  }));
  // BG_DB: the background music's level against the game's, in dB (the
  // owner, 8 Dec: a little under it in a Reel, "nhạc nền hơi to": -3). The
  // victory, defeat and draw tunes and the effects keep theirs.
  const backgroundGain = 10 ** ((Number(process.env.BG_DB) || 0) / 20);
  const tail = Number(process.env.TAIL) || 0;

  await realSongs(page, ROOT);
  await page.goto("/");
  const wav: string = await page.evaluate(renderGameSound, {
    root: ROOT,
    timeline,
    tick,
    tail,
    songFrom: from,
    backgroundGain,
  });
  mkdirSync(OUT, { recursive: true });
  writeFileSync(join(OUT, "audio.wav"), Buffer.from(wav, "base64"));
  writeFileSync(join(OUT, "audio.json"), JSON.stringify({ from }));
  expect(wav.length).toBeGreaterThan(1_000_000);
});
