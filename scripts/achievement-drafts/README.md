# Achievements 2.0: the drafts

The pictures of [docs/achievements-2-0.md](../../docs/achievements-2-0.md),
taken in the real client of the visual harness. Nothing here ships.

- `view.ts`, `draft.css`: the tab's two layouts, filled from the catalogue in
  `packages/shared/src/achievements/`; `words.ts` its words, `player.ts` a
  made-up player, `medals.ts` the medals.
- `titles.ts`, `titles.css`: the titles' two directions; `places.ts`,
  `places.css` put them where the game has none yet.
- `table.ts --write`: the document's tables, from the catalogue.

```bash
OUT=/tmp/shots PW_CHROMIUM=<chromium> npx playwright test \
  --config scripts/achievement-drafts/playwright.config.ts --trace off
python3 scripts/achievement-drafts/sheets.py /tmp/shots docs/achievements-2-0
```

After editing a file here, restart the harness's Vite server: it doesn't watch
this folder.
