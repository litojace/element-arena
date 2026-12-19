# Email links: screenshots for review (data only, never merged)

Taken from the game itself in the visual harness (`tests/visual/email-links.spec.ts`)
on branch `claude/email-links-app` (commit 5110aca), deviceScaleFactor 1.

- `shots/page-<state>-<lang>-<size>.png`: the page an email link opens in a
  browser (`apps/client/src/auth/landing.ts`). States: confirmed, reset (new
  password form), reset-done, changed, change-halfway, expired, failed.
- `shots/popup-<kind>-<lang>-<size>.png`: "Check your email" over the welcome
  screen (`apps/client/src/auth/email-sent.ts`) after sign-up, a log-in before
  confirming, and a reset request.
- `zoom/`: 4x nearest-neighbour crops of the small marks (wordmark,
  Vietnamese accents, gold buttons and their slanted ends, icons, checkbox).
