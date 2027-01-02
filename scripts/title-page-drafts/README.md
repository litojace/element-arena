# Titles page drafts (2.0, phase 1)

Two directions of the Profile's Titles tab, put into the real screen of the
visual harness. Nothing here ships. The proposal and the measurements are in
[docs/titles-page-2-0.md](../../docs/titles-page-2-0.md).

```bash
export PW_CHROMIUM=... OUT=<folder>
npx playwright test --config scripts/title-page-drafts/playwright.config.ts draft.spec   # pictures
npx playwright test --config scripts/title-page-drafts/playwright.config.ts checks.spec  # contrast, room, touch
npx playwright test --config scripts/title-page-drafts/playwright.config.ts list-cost    # 220 rows, slow phone
python3 scripts/title-page-drafts/sheets.py <folder> docs/titles-page-2-0
```

- `view-a.ts`, `view-b.ts`: the two directions; `parts.ts`: what they share.
- `titles-data.ts`: today's titles as rows, groups and counts. `player.ts` is
  a made-up player; `words.ts` holds the words (the secrets' hints are made up).
- `badge.ts`: stand-in badges. Only this file changes when the real ones come.
- `list-window.ts`: the list that draws what is in sight first.
- `scenes.spec.ts`, `scenes.py`: the real floors behind the worn title.
