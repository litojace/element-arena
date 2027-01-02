# The party at the Plaza, filmed from three real clients

Juno and Miko are a party, Taro is a stranger. Three copies of the real client
play on one real server (`server.ts`: `createArenaServer` with accounts in
memory), so who sees and who hears each note is the server's own answer
([docs/plaza-party.md](../../docs/plaza-party.md)).

```bash
export CLIP_OUT=<folder>
npx playwright test --config scripts/plaza-party-clip/playwright.config.ts --trace off
python3 scripts/plaza-party-clip/mix.py $CLIP_OUT clip.mp4
```

About 10 minutes for 50 seconds of film (`CLIP_SECONDS=5` stops early). Ports
4191 and 4192 (`CLIP_PORT`, `CLIP_SERVER_PORT`).

- The pages' clocks and the server's move together, one frame at a time
  (`film-clock.ts`): the film shows 30 frames a second on any machine, and the
  server's caps count the film's time.
- `cast.ts` is who plays, `clip.spec.ts` what they do and when, `scenes.json`
  the words over the film and whose phone is heard.
- The sound isn't recorded: headless pages make none in step with a stepped
  clock. Each page keeps what the game asked its `AudioManager` to play
  (`as-me.ts`), and `mix.py` plays those recordings at those moments, at the
  levels in the code. `sounds.json` is the list: a phone that should hear
  nothing has no note in it.
- The account API is the visual harness's; only the network is real
  (`net.ts`).
