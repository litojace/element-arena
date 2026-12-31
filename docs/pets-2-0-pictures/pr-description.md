**The three pets, redrawn for 2.0: bodies, five views, motion and every skin.** For `claude/game-2-0` only; 1.x keeps its pets.

## What changed

- **Bodies.** Sproutling, Quillpup and Shellkin have new bodies in five views (front, three-quarter, side, three-quarter back, back), to sit beside 2.0's champions and bosses.
- **Skins.** Every skin is designed anew on its theme, none carried over. Names, ids, rarities, prices and powers are as they were.
- **Motion.** Quillpup curls into a ball and Shellkin tucks into its shell, eyes showing in the opening, at a calm pace.
- **Words.** Three descriptions that no longer matched their art, in six languages: Tea Garden, Deep Diver, Rose Waltz.
- **Comics.** Nine pages adjusted to the new heads (`docs/pets-2-0-comics.md`), to be reviewed by the comics' session.
- **Shop stage.** A tall pet springs up within its stage, so its top isn't cut.
- **Tests.** The Lobby's layer check measures on whole pixels as well; the rig-at-rest check skips parts kept for moves.

One switch picks the drawing: `PET_CAST` in `apps/client/src/pet-redesign/in-use.ts`. Setting it back to `classic` brings the old pets back.

## Design check

- No buttons, labels or panels change, no ink boxes dropped, no new UI colors.
- Hats wrap the head in all five views; from behind, what is on the back lies over the head; a face never shows from behind; eyes are clear.
- A higher rarity reads at once beside a lower one, by shape and material.
- Low and Reduce motion keep the pet and its effects.
- Looked at: every skin in five views at size and zoomed; the Lobby, a fight, the Plaza, an entrance and a victory for one skin per species; curl and tuck in a fight and the Plaza; 153 comic pages.

## Cost (elements drawn, heaviest skin of each rarity: before → now)

Common 40,940 → 40,891 · Rare 45,387 → 45,328 · Epic 72,769 → 70,590 · Legendary 62,111 → 61,919 · Mythical 50,697 → 50,498

## Lane

FULL: the visual harness, the battle and more than 25 files.

## README

Retook lobby, plaza, party, languages, pick-room and pets, looked at each, and fixed the words that described 1.x's pets.

## Not checked

- A real phone.
- Comic pages in motion beyond the adjusted ones; all 153 were looked at still, at 844×390.

## Local results

- Unit and integration: 23,818 passed, 2 failed. Both fail on 31 Dec because of the date, not this change, and #2130 fixes them.
- Visual (pets, Lobby, Plaza, comics' feet and bubbles, nothing loads in a fight): 267 passed. After the last look fix (Little Knight's helm), 88 of the Quillpup's and pets' checks again: passed.
- Typecheck and build pass.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01DkYiJtDsaPg3Lbq6MNQW4o
