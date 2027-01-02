# Drafts of the 2.0 rankings

Drawings only: nothing here ships. They go into the real Ranks panel of the
visual harness ([docs/rankings-2-0.md](../../docs/rankings-2-0.md)).

- `ladders.ts`: the proposed ranks. `words.ts`: their words. `player.ts`: a made-up player.
- `badges.ts`: nine badges in five materials.
- `view-a.ts`, `view-b.ts`: the two directions, from `parts.ts` and `draft.css`.
- `board-cost.ts`: what the heaviest board costs (`npx tsx scripts/ranking-drafts/board-cost.ts`).

```bash
OUT=<folder> PW_CHROMIUM=<chromium> npx playwright test --config scripts/ranking-drafts/playwright.config.ts --trace off
python3 scripts/ranking-drafts/sheets.py <folder> docs/rankings-2-0
```

`ONLY=A1-,B2-` takes some of the pictures; `-g "draft 667$"` one size.
