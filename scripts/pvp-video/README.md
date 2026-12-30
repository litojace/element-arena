# PvP promo video

Expert bots in a duel, a 2v2 or a free-for-all of four, filmed in the real
client like a tournament broadcast: for Instagram and the website. The fight is real (the
server's own simulation and the balance-only Expert bot); the work is in
choosing which round to film and where to point the camera.

**Reels are filmed in the phone view only, in every mode** (owner, 8 Dec:
"ko còn quay bằng desktop nữa"): nearly every player is on a phone, so a
Reel shows the match as a phone held sideways shows it, through the game's
own follow camera, without the joystick and skill buttons, cut tighter
round the fight. `reel.py` refuses a wide master. The recording follows
`followSeat` (`timeline.ts`): on the winning side, the fighter with the
most highlights (damage dealt, knockouts, ultimates, combos, healing from
the game's match stats); in a duel or a free-for-all that is the winner;
in a 2v2, when it is knocked out, the game itself follows its living
team-mate. See "Match Reels" below.

The wide view (whole court, a desktop window) and the virtual director
camera (`direct.py`, `camera.py`) stay for the website's clip only:

1. **Casting** (`cast.ts`): many matches played with no drawing, every round
   scored for how good it is to watch (a close last duel, a comeback, the
   lead changing hands, ultimates, several at once, no quiet stretch, 18–50
   seconds). About 5 seconds a match; four shards in parallel:

   ```bash
   for k in 1 2 3 4; do CAST_SEED=$k npx tsx scripts/pvp-video/cast.ts 50 pvp-video/cast-$k.json & done; wait
   ```

   `CAST_PICKS=a,b,c,d` plays one line-up, `CAST_ARENA=<map>` one map.

2. **Dump** (`dump.ts`): plays the chosen round again and saves every tick's
   snapshot. A match is decided by its room code and the bots' seeds
   (`match.ts`), so it plays the same twice; the dump checks that (the same
   knockouts at the same seconds) and stops if not.

   ```bash
   python3 -c "import json,glob; r=[x for f in glob.glob('pvp-video/cast-*.json') for x in json.load(open(f))]; json.dump(r,open('pvp-video/cast-all.json','w'))"
   npx tsx scripts/pvp-video/dump.ts pvp-video/cast-all.json 0 pvp-video/round.json
   ```

3. **Record** (`record.spec.ts`): the client draws the snapshots on
   Playwright's clock, one frame each 1/60 s (as `scripts/ult-video`), so the
   video is smooth however slow this machine draws (about 2 s a frame at
   `SCALE=2`). Frames go straight to ffmpeg.

   ```bash
   PW_CHROMIUM=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome \
     ROUND=pvp-video/round.json VIEW=wide \
     npx playwright test --config scripts/pvp-video/playwright.config.ts --trace off
   ```

   - `VIEW=wide`: the whole court with no HUD, as a spectator (the client
     plays a fifth, unseen player, so no fighter is "YOU"). The website's
     clip and the master for the cut. The recorder keeps the court whole:
     a desktop now follows its player on a court (`desktopFill`) and zooms
     on whoever it watches after a knockout, so it switches both off in
     the served `main.ts` (`__promoWhole`; the game is unchanged).
   - `VIEW=phone`: an iPhone Pro Max held sideways (956 × 440, its safe
     areas, the touch layout and its follow camera) as the winner
     (`PLAYER=<seat>` for another), with the HUD a viewer reads and without
     the controls (below). The master for Reels.
   - `FPS` (60), `SCALE` (2; 3 for sharper close-ups), `FROM`/`TO` (seconds),
     `NAMES` (the four gamer tags), `STILLS=1` (a PNG each second),
     `HOLD` (seconds after the last knockout, 1.5: the server's last
     snapshot is the blow itself, so the moment is held as play to land).
     A high `FPS` over a short `FROM`/`TO` gives a true slow-motion replay.
   - To redo only a part, record it with `FROM` a second or two early and
     join it in ffmpeg (`trim` and `concat`) at a frame where both look alike:
     effects already under way at `FROM` are missing from the new part, and
     camera shake differs between runs.

4. **Cut** (`direct.py`): a virtual camera over the wide master, framing
   where the fight is and easing there, a moment ahead of it (it knows the
   round). It only crops and scales.

   ```bash
   python3 scripts/pvp-video/direct.py pvp-video/round.json pvp-video/wide-60fps.mp4 pvp-video/cut-16x9.mp4
   ```

   `SIZE=1080x1920` for a vertical cut (the website's; not a Reel, which
   is filmed in the phone view), `CLOSE` for the tightest framing,
   `DRY=1` to print how the camera moves (its largest step and change of
   step per frame, in master pixels) without making the video. The camera
   widens before a fight spreads (the widest framing of the next 0.75 s),
   keeps the fighters it follows and their names in frame, and stays on a
   knocked-out fighter for 1.2 s.

## Match Reels (vertical, 30 fps): duel, 2v2, free-for-all

A whole match (or its first rounds) for Instagram Reels, filmed in the
phone view (a duel, a 2v2 or a free-for-all): from the versus card through the rite picks between rounds to
the result and an end card, with the game's own sound. The recording plays
as `followSeat`: on the winning side (for a part of a match, the side with
the most rounds in it), the fighter with the most highlights, so the
game's own cards show: the Reveal, the countdown, "… TAKES THE ROUND" with
the rites, VICTORY. `PLAYER=<seat>` films another.

The phone view hides, in the recording only (a stylesheet the recorder
injects, `FILM` in `record.spec.ts`; the game is unchanged), what a
player's thumbs are on: the joystick, the attack, skill, ultimate, dash,
jump and aim buttons, the settings button and the ping, the Reveal's READY
bar, the spectator's switcher, the result's buttons and coaching, the
chat button and toasts. It keeps what a viewer reads: the fighters' names
and health, the score, the clock and the round, the match's cards and the
result's table. `CONTROLS=1` films the controls too.

1. **Casting** (`cast-match.ts`): whole matches scored for how good they are
   to watch, by side (a fighter in a duel or a free-for-all, a team in a
   2v2): a close score line (3–2, above all a reverse sweep from 0–2), and
   in each round a close finish, a comeback, the lead changing hands,
   ultimates (together, with four), orbs taken, dodges, rounds of 14–30 s,
   no quiet stretch; a 2v2 also for a clutch (a team that wins a fighter
   down, best one against two), a free-for-all for a last duel with both
   low. `CAST_MODE` is `duel` (default), `teams` (2v2: seats 1 and 3 are
   Blue, 2 and 4 Red) or `ffa`. Between rounds the player's seat picks its
   rite 3.5 s after the round ends (`RITE_DELAY`, `match.ts`), as its bot
   would, so the rite cards are on screen long enough to read.

   ```bash
   for k in 21 22 23 24; do CAST_MODE=teams CAST_SEED=$k npx tsx scripts/pvp-video/cast-match.ts 50 pvp-video/teams-$k.json & done; wait
   python3 -c "import json,glob; r=[x for f in glob.glob('pvp-video/teams-2?.json') for x in json.load(open(f))]; r.sort(key=lambda m:-m['score']); json.dump(r,open('pvp-video/teams-all.json','w'))"
   npx tsx scripts/pvp-video/dump.ts pvp-video/teams-all.json 0 pvp-video/teams.json
   ```

   A duel takes about 7 s a match to cast; a 2v2 or a free-for-all longer
   (four fighters, longer matches).
   `ROUNDS=n` on the dump keeps the first n rounds and the break after the
   last (its result and rite cards), for a short Reel. Casts from before
   (`mode: "duel"`, by `cast-duel.ts`) dump the same.

2. **Record** the match in the phone view:

   ```bash
   PW_CHROMIUM=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome \
     ROUND=pvp-video/teams.json OUT=pvp-video/teams VIEW=phone \
     INTRO=2.5 BEAT=1.2 HOLD=4 FPS=30 SCALE=2 STILLS=1 \
     npx playwright test --config scripts/pvp-video/playwright.config.ts record.spec.ts --trace off
   ```

   About 0.55 s a frame at `SCALE=2` (16 s per second of video). `INTRO`
   shows the versus card first, and `BEAT` shows a knockout as play for
   that long before the round's card covers it (in the game the card comes
   up at once, over the blow). `timeline.ts` builds that timeline, shared
   with the sound so the two line up, and plays the snapshots as the
   filmed seat (`asSeat`).

   The harness's Vite server reloads the page when a source file changes,
   which ends the recording ("Execution context was destroyed"). So change
   nothing in the checkout while it records: no edits, no merge, no branch
   switch. A git worktree is not apart from the checkout it came from, as
   its `@arena/*` packages resolve through that checkout's `node_modules`.
   `FROM=<seconds>` records from part way, but its first seconds replay old
   effects at once; to mend a broken master, record from a break before the
   gap and splice where the two agree frame for frame.

3. **Sound** (`audio.spec.ts`): the game's music (its recordings) and its
   effects (courts have no background sound, owner 10 Dec), played by the game's code into an OfflineAudioContext frame for
   frame (a few minutes), heard as the same seat (`PLAYER`, `followSeat` by
   default as the recording). Same `INTRO`, `BEAT`,
   `HOLD`; `TAIL` carries the music (the victory) on under the end
   card. `BG_DB=-3` sets the background music 3 dB under the game's level
   against the effects (owner, 8 Dec: a Reel's music a little lower; the
   victory tune keeps its level), the level the Reels use. A long Reel
   (the 2:47 duel) takes `LIMIT=0.5` on `reel.py`, its AAC peaking over
   −1 dBFS at the default ceiling. Then the timeline for the cut, and the
   rites' icons:

   ```bash
   PW_CHROMIUM=... ROUND=pvp-video/teams.json OUT=pvp-video/teams INTRO=2.5 BEAT=1.2 HOLD=4 TAIL=3.5 BG_DB=-3 \
     npx playwright test --config scripts/pvp-video/playwright.config.ts audio.spec.ts
   npx tsx scripts/pvp-video/frames.ts pvp-video/teams.json pvp-video/teams/frames.json 2.5 1.2 4
   PW_CHROMIUM=... FRAMES=pvp-video/teams/frames.json OUT=pvp-video/teams/rite-icons \
     npx playwright test --config scripts/pvp-video/playwright.config.ts rite-icons.spec.ts
   ```

4. **Reel** (`reel.py`): 1080 × 1920 in the Instagram look
   (`scripts/instagram/make-reel.py`): the badge, the score by side (a duel's
   two names in their fighters' colours, a 2v2's two teams in the game's
   Blue and Red, a free-for-all's four fighters with their wins), under it
   the fighters with the filmed side marked YOU, a line for the moment
   ("DOWN 0–2. IT'S OVER… RIGHT?"; the versus card's on the mode's own
   colour), the window on the game, a mark for each round (five, or nine
   for a free-for-all's first to three), then the end card (its fighter
   and element counts from `frames.ts`, read from the game's code).

   From the phone master the window is a crop of the phone's screen, 1000
   wide, as a player sees the match through the game's own camera, cut
   tighter so the fighters are bigger (owner, 8 Dec): 600 of the screen's 832
   CSS pixels inside its safe areas while play is on (`TIGHT=<px>`), moved
   gently (a damped spring) to keep the fighters the game camera shows near
   the one it follows, the score and clock at the top always inside; the
   safe area's whole width, letterboxed, for the Reveal, the round's result
   with its rites and the result. It reads where each fighter is on the
   screen from the game camera's view, which the recorder writes each frame
   (`phone-30fps-camera.json`; for a master recorded before, `CAMERA_ONLY=1`
   plays it through again without a picture, in a couple of minutes, and
   writes just that). Without it, or with `WHOLE=1`, the window is the
   screen whole. `DRY=1` prints how the crop moves. In each break a "RITES PICKED" banner names the rite
   each fighter took: in a duel, with what it does, over the window's foot;
   with four fighters, a line each with what it changes in a few
   characters, under the window. Under the round marks, "RITES SO FAR"
   shows every rite each fighter holds, all match long, as the game's rite
   cards draw it (the icon of the skill it changes, a badge for the kind of
   change) and what it changes in a few characters (`rite-short.ts`:
   "5s › 6.5s", "+20%", a major one in hot pink). The sound is raised to
   −14 LUFS, peaks held under −1.5 dBTP by an oversampled limiter (measured,
   not loudnorm's one-pass guess).

   ```bash
   python3 scripts/pvp-video/reel.py pvp-video/teams pvp-video/reel/teams-reel.mp4
   ```

   The music is the game's recordings (`apps/client/src/music/`, at their
   levels in `MUSIC_TRACKS`, `music-files.ts`), as the game plays them
   (the synthesized tunes are gone from the game, 9 Dec). The background loops
   from its top; part way (`FROM`) it starts that far into the song.

   A short Reel of the deciding round: record it with `FROM=<seconds>` (the
   master then starts there; `reel.py` still reads the whole match for the
   score, the round marks and the rites), render its sound with the same
   `FROM` (`audio.spec.ts` writes `audio.json` so `reel.py` lines them up),
   and `START=<seconds>` on `reel.py` starts the Reel that much later, so
   it opens on a blow, not a countdown. The first Reel (8 Dec): the final
   round of a 3–2 Terradon v Voltkit duel, `FROM=141.4 START=1.2`, 21.7 s.

   The cover (`<reel>-cover.jpg`) is the moment half a second before the
   last round's deciding blow, so the Reel's score and the game's HUD in it
   agree (2–2, both on match point) and the winner isn't given away (the
   frame after the blow already showed the HUD's 3). `COVER=<seconds>` on
   the master's timeline picks another moment; `COVER_ONLY=1` makes just the
   cover, without the video, in a few minutes.

   `PREVIEW=1,6,20` makes PNGs at those seconds from the stills (and the end
   card) to check the layout, `NAMES=a,b,c,d` the gamer tags by seat,
   `MUX=1` puts the sound on again and keeps the picture (after a new
   `audio.wav`). Instagram's own buttons cover the bottom ~320 px and the
   right edge: keep words between y 200 and 1600.

## Spectator Reels: the whole court, no YOU (Reels 25 to 27)

The Reels since 10 Dec are filmed as nobody (owner, 8 Dec: the camera
followed one fighter, missed the others' fights, and the fighter marked
YOU always won). The client plays a fifth, unseen player, knocked out and
off the court (id `me`, the real `me` swapped to `p1`), so no fighter is
YOU, and the recorder keeps it out of everything a viewer reads: the score
badge (`hudOrder`), the "YOUR TEAM" and partner camera of a 2v2, the rite
offer at a break, and the result's heading ("Kairo & Nova take the 2v2").
Every patch to the served `main.ts` matches its code exactly and fails the
recording when the code moves, never silently.

```bash
PW_CHROMIUM=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome \
  ROUND=pvp-video/ffa.json OUT=pvp-video/ffa VIEW=phone SE=1 VIEWPORT=782x440 \
  SPECTATE=1 WHOLE_COURT=1 INTRO=2.5 BEAT=1.2 HOLD=4 FPS=30 SCALE=2 STILLS=1 \
  npx playwright test --config scripts/pvp-video/playwright.config.ts record.spec.ts --trace off
LAST2=1 python3 scripts/pvp-video/reel.py pvp-video/ffa pvp-video/reel/ffa.mp4
```

- `SPECTATE=1`: the spectator above. `WHOLE_COURT=1` with it: no camera,
  the whole court in view on every frame (the game's touch camera covers
  the screen and cuts the court's foot; the recorder fits it whole
  instead, `__promoContain`).
- `SE=1 VIEWPORT=782x440`: a 16:9 phone held sideways with no insets. An
  iPad cuts the court's sides and a Pro Max its foot; 16:9 shows it all.
- `LAST2=1` on `reel.py` (owner, 10 Dec: "lúc chỉ còn 2 tướng cuối ... nên
  zoom nhẹ vô"): the whole screen, until only two fighters stand in a
  round that began with more (two in all in a 2v2). Then the window eases
  in on them (a spring that settles in about 0.7 s, at most `LAST2_MAX`
  1.6 times the whole screen, looking 0.5 s ahead so a blink or a dash
  stays in), and back out over the last 0.7 s of play, so the round's card
  shows whole. A two-left stretch under `LAST2_MIN` (2.2 s) stays wide.
  `DRY_LAST2=1` prints how close it goes, its largest step and any
  standing fighter outside the window (0 for Reels 26 and 27).
- A duel zooms by itself (owner, 14 Dec): the same window follows its two
  fighters' distance, the whole screen when they are far apart, in as they
  meet, at most `DUEL_MAX` 1.45 times the whole screen (the game's own
  camera shows fighters about 1.62 times as big), eased slower (about
  1.2 s) and back out before each round's card. `DUEL_ZOOM=0` keeps the
  whole screen. The free-for-all and the 2v2 still need `LAST2=1`.
- Bot names: four from `names.json` by the match's seed (owner, 13 Dec PT:
  bots named like real players), written into the master's meta for
  `reel.py`; `NAMES=a,b,c,d` overrides.
- Cast with `cast-match.ts` as above. Reels 26 and 27: 200 matches a mode
  (`CAST_SEED=101..104`), the best of each on a court the other doesn't
  use.
- Check before it goes out: every break and the result frame by frame,
  the score badge through the whole match (two a side, no name cut), the
  loudness (−14 LUFS), and the cover's font fallback.

## Casting by a moment

`cast-moments.ts` plays duels between bots and keeps the rounds that hold one
moment (`moments/`), best first:

```bash
npx tsx scripts/pvp-video/cast-moments.ts <moment> <seed> <matches> <out.json>
```

| Moment           | The round it looks for                                        |
| ---------------- | ------------------------------------------------------------- |
| `swap-onto-seed` | Mossloth, nearly out, trades places: the rival is on its seed |
| `pulled-back`    | Coilemur pulls a runner back twice or more; the runner wins   |
| `rump-wins`      | Wombolder, nearly out, wins with Rump Bump or Burrow Rush     |

`CAST_LEVEL` is who plays both seats (`human`, `expert`, `hard`: `brains.ts`),
`CAST_RIVAL` and `CAST_ARENA` fix those. The ticks it prints are the round's
own. Scores favor fights that fit an upright picture (`moments/portrait.ts`).
A new moment is one file in `moments/` and its line in `MOMENTS`.
