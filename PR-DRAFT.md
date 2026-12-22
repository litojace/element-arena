# App Store screenshots: one gold road that crosses every seam level

**What was wrong.** The gold road over the ten screenshots sloped, faded or hid behind figures and screens where one picture meets the next, and some backdrops changed color there. With the store's gap between pictures it did not join up.

**What changed**
- `road.ts`: one flowing wave through all ten shots (the owner prefers the old curving road to a straight one), with a crest or a trough on each of the nine seams. A wave is level there by itself, so its ends line up whatever gap the store shows. It keeps the old soft tone, lies over the backdrops and under figures, screens and stickers, starts inside shot 1 and ends loose inside shot 10. On the full-bleed iPhone Plaza it stops behind a speech bubble and starts again behind the heart.
- `compose.ts`: a shot's own painting blends into the shared strip at both edges, so backdrop, floor and medallion meet in the same colors. A few small layout nudges. Words, order, champions and output sizes are unchanged.
- `figures.ts`: laying out a shot throws if a prop or a screen covers the road within 5 u of a seam.
- `screenshots.spec.ts`: captures match the store build (Story off) and stop if "Story" shows.
- Docs: "The road" in `docs/app-store-screenshots.md`.

**Checks**
- `scripts/app-store/seams.spec.ts` reads the finished JPEGs (height, slope at the edge, in sight, colors): the new set passes on both devices, the set on the store before this fails on both.
- `tests/unit/app-store-road.test.ts` and `app-store-shot-guards.test.ts`: 70 pass. Typecheck clean.

**Lane:** FAST (`node scripts/merge-lane.mjs`, 8 files: generator, docs, a unit test).

**Design check:** store art only; no game screen, button or color changes. The road uses the existing gold. No ink boxes added. Looked at: strips of all ten with and without a gap, nine seams per device, 20 before/after pairs, and zoomed crops of the moved stickers, hearts, champions and road ends.

**README:** no change; nothing in the game changes.

Pictures: branch `claude/app-store-road-pictures` (data only, never merged).

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01GGURqPp2RbGHwptSYwDqV4
