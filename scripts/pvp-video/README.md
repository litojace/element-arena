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
     `NAMES` (the four gamer tags), `STILLS=1` (a PNG each second).
     A high `FPS` over a short `FROM`/`TO` gives a true slow-motion replay.

4. **Cut** (`direct.py`): a virtual camera over the wide master, framing
   where the fight is and easing there, a moment ahead of it (it knows the
   round). It only crops and scales.

   ```bash
   python3 scripts/pvp-video/direct.py pvp-video/round.json pvp-video/wide-60fps.mp4 pvp-video/cut.mp4
   ```

   `SIZE=1080x1920` for a vertical cut, `CLOSE` for the tightest framing.
