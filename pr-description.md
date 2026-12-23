The cards before an ordinary match stand level, and no champion's role is cut on a small phone. Refs #320.

**Lane:** run `node scripts/merge-lane.mjs` on current main and state it here.

## Fixed

- **Uneven cards:** one player's name on two lines made that side's cards taller than the other's.
- **A white bracket** at the foot of your own card in a free-for-all: a piece of a ring the card's face otherwise hid. Nobody ever saw the whole ring, so it is gone; the red YOU tag marks your card.
- **Cut roles at 667×375:** two champions' in Spanish, one in Japanese. Cards there are 132 px wide instead of 116; four and the VS still fit.
- **The Team-up note** stood 192 px left of the cards in a 1024×600 window. It stands under their middle.

The story's cards had their own copies of the first three fixes (#1596). The shared rules say it now, and the copies are deleted.

## Design check

- **Colours (rules 2, 3):** none added; each card keeps its element's.
- **Ink boxes:** none added or dropped.
- **Looked at,** main beside this branch at 2×: duel, 2v2 and four-player free-for-all at 667×375, 844×390, 852×393 (island), 1024×600 and 1440×900. [Pictures](https://github.com/litojace/element-arena/tree/claude/reveal-cards-pictures).

## Checked

On `0b945f21`:

- 8,742 unit and integration tests passed, 1 skipped; typecheck, lint and build clean.
- **Visual:** 312 tests passed: every spec that reads these cards (`reveal-cards`, `reveal-flip`, `reveal`, `story-why`).
- `reveal-cards.spec.ts` is new: three modes at five sizes with a two-line name, and every champion's role in six languages. Against main `d2df85ff`, 12 of its 15 card tests fail; the other three are the 1440×900 ones, where nothing was wrong.

Not checked: a real phone; Safari.

No README change: its pictures don't show these cards.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01DkYiJqUgE8YGagQfu5NpdC
