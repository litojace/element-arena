# PvP promo video

A free-for-all of four Expert bots, filmed in the real client like a
tournament broadcast: for Instagram and the website. The fight is real (the
server's own simulation and the balance-only Expert bot); the work is in
choosing which round to film and where to point the camera.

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
     clip and the master for the cut.
   - `VIEW=phone`: an iPhone held sideways with the HUD and touch controls,
     as the round's winner (`PLAYER=<seat>` for another).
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

   `SIZE=1080x1920` for a vertical cut, `CLOSE` for the tightest framing,
   `DRY=1` to print how the camera moves (its largest step and change of
   step per frame, in master pixels) without making the video. The camera
   widens before a fight spreads (the widest framing of the next 0.75 s),
   keeps the fighters it follows and their names in frame, and stays on a
   knocked-out fighter for 1.2 s.

## The duel Reel (vertical, 30 fps)

A whole 1v1 duel for Instagram Reels, from the versus card through the rite
picks between rounds to the result and an end card, with the game's own
sound. The player's seat is Mochi (seat `me`), so the game's own cards
show: the reveal, the countdown, "… TAKES THE ROUND" with the rite cards,
VICTORY.

1. **Casting** (`cast-duel.ts`): best-of-five duels scored as a whole: close
   rounds, comebacks, the lead changing, ultimates, a 3–2 and above all a
   reverse sweep (0–2 to 3–2), 45–90 seconds. Between rounds the player's
   seat picks its rite 3.5 s after the round ends (`RITE_DELAY`, `match.ts`),
   as its bot would, so the rite cards are on screen long enough to read.

   ```bash
   for k in 21 22 23 24; do CAST_SEED=$k npx tsx scripts/pvp-video/cast-duel.ts 100 pvp-video/duel-$k.json & done; wait
   python3 -c "import json,glob; r=[x for f in glob.glob('pvp-video/duel-2?.json') for x in json.load(open(f))]; r.sort(key=lambda m:-m['score']); json.dump(r,open('pvp-video/duel-all.json','w'))"
   npx tsx scripts/pvp-video/dump.ts pvp-video/duel-all.json 0 pvp-video/duel.json
   ```

2. **Record** the whole match as the player, the game's cards kept, on the
   whole page (the Reel crops it):

   ```bash
   PW_CHROMIUM=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome \
     ROUND=pvp-video/duel.json OUT=pvp-video/duel VIEW=wide SEAT=0 OVERLAY=1 \
     FULLPAGE=1 INTRO=2.5 BEAT=1.2 HOLD=4 FPS=30 SCALE=2 STILLS=1 \
     npx playwright test --config scripts/pvp-video/playwright.config.ts record.spec.ts --trace off
   ```

   `SEAT` plays as that seat instead of an unseen fifth player, `OVERLAY=1`
   keeps the match's cards, `INTRO` shows the versus card first, and `BEAT`
   shows a knockout as play for that long before the round's card covers it
   (in the game the card comes up at once, over the blow). `timeline.ts`
   builds that timeline, shared with the sound so the two line up. About
   an hour at `SCALE=2`.

   The harness's Vite server reloads the page when a source file changes,
   which ends the recording ("Execution context was destroyed"). So change
   nothing in the checkout while it records: no edits, no merge, no branch
   switch. A git worktree is not apart from the checkout it came from, as
   its `@arena/*` packages resolve through that checkout's `node_modules`.
   `FROM=<seconds>` records from part way, but its first seconds replay old
   effects at once; to mend a broken master, record from a break before the
   gap and splice where the two agree frame for frame.

3. **Sound** (`audio.spec.ts`): the game's own music, court ambience and
   effects, played by the game's code into an OfflineAudioContext frame for
   frame (about four minutes). Same `INTRO`, `BEAT`, `HOLD`; `TAIL` carries
   the music (the victory tune) on under the end card:

   ```bash
   PW_CHROMIUM=... ROUND=pvp-video/duel.json OUT=pvp-video/duel INTRO=2.5 BEAT=1.2 HOLD=4 TAIL=3.5 \
     npx playwright test --config scripts/pvp-video/playwright.config.ts audio.spec.ts
   npx tsx scripts/pvp-video/frames.ts pvp-video/duel.json pvp-video/duel/frames.json 2.5 1.2 4
   ```

4. **Reel** (`reel.py`): 1080 × 1920 in the Instagram look
   (`scripts/instagram/make-reel.py`): the badge, the score with each name
   in its fighter's colour, a line for the moment ("DOWN 0–2. IT'S OVER…
   RIGHT?"), a square window on the game, five round marks, then the end
   card. In each break a "RITES PICKED" banner over the window's foot names
   the rite each fighter took and what it does; under the round marks,
   "RITES SO FAR" shows every rite each fighter holds, all match long, as
   the game's rite cards draw it (the icon of the skill it changes, a badge
   for the kind of change) and what it changes in a few characters
   (`rite-short.ts`: "5s › 6.5s", "+20%", a major one in hot pink), so a
   viewer always knows what each one carries. The icons come from the game
   itself (`rite-icons.spec.ts`), before the Reel:

   ```bash
   PW_CHROMIUM=... FRAMES=pvp-video/duel/frames.json OUT=pvp-video/duel/rite-icons \
     npx playwright test --config scripts/pvp-video/playwright.config.ts rite-icons.spec.ts
   ``` The window follows the fight with the same virtual camera as
   `direct.py` (`camera.py`) at about the master's own pixels (sharp), holds
   still from a knockout to the round's card, and shows the game's cards
   whole. The sound is raised to −14 LUFS, peaks held under −1.5 dBTP by an
   oversampled limiter (measured, not loudnorm's one-pass guess).

   ```bash
   python3 scripts/pvp-video/reel.py pvp-video/duel pvp-video/reel/duel-reel.mp4
   ```

   `DRY=1` prints the camera's motion, `PREVIEW=1,6,20` makes PNGs at those
   seconds from the stills (and the end card) to check the layout,
   `NAMES=a,b` the two gamer tags, `MUX=1` puts the sound on again and
   keeps the picture (after a new `audio.wav`). Instagram's own buttons cover the bottom
   ~320 px and the right edge: keep words between y 200 and 1600.
