# Instagram pictures on the 2.0 cast (review only, never merged)

Made 23 Dec in a local merge of `claude/champions-2-0` (f93dce34), `claude/bosses-2-0`
(b1452621) and main; nothing pushed to either branch. To make them again:

1. A worktree of `claude/champions-2-0`, merge `claude/bosses-2-0` and `origin/main`
   (the four `skins/goldmend-*` / `svg-points.ts` conflicts: the champions side).
2. `npx tsx scripts/instagram/export-cast-2-0.ts` (the fighters' selection drawings,
   by the game's creatureSvg with the 2.0 cast on).
3. `VISUAL_CAST=polished VISUAL_PORT=4291 CHAMP=<id> npx playwright test --config scripts/instagram/playwright.config.ts scripts/instagram/kit.spec.ts`
   for each spotlight, then `POSTS=3,6,14,15 npx tsx scripts/instagram/make-posts.mjs`.

Not posted, not scheduled. Launch posts wait for the owner's yes.
