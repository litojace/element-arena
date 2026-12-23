**Not going ahead (22 Dec, 7:12 PM PT): the owner said not to fix the overlap if it is not necessary. A covered button still takes a tap. Kept only for the record.**

# DRAFT, not opened. Branch claude/lobby-menu-over-effects. Title: Lobby: wide effects pass behind the menu, not over its words

On a phone at 667×375, an entrance or victory wider than the stage was drawn over the Lobby's menu. Skyfall, Meteor, Supernova and the Sky-curtain hid most of its words for a moment. 15 of the 17 redrawn effects on main reach over it.

**Now** the menu's black strip, its cream edge and its buttons stand above the stage, and the effects pass behind them. Two stylesheets change: the layer order, and the cream edge moves from the Lobby's backdrop to the menu it belongs to. `.lobby-layer::after`'s old rule in `lobby.css` goes, since Poster always overrode it.

Before and after: `pr/menu/before-after.webp` on `claude/signature-effects-pictures`.

## Design check

- **Rules 2 and 3 (colour):** no colour or button changes.
- **Rule 4 (ink boxes):** none added or dropped; the strip is the menu's own panel.
- **Rule 5 (overlap):** nothing covers the menu's icons and words any more.
- **At rest nothing moves:** compared before and after at 667×375, 844×390, 852×393 with the Dynamic Island, 1024×768, 1280×720 and 1920×1080, alone, in parties of two and four, and with the folded menu opened. One difference: opened over a party, the menu's cream edge now runs unbroken in front of the friend beside it and the party ticket.
- **README:** its Lobby pictures show no wide effect, so nothing to retake.

## Tests

- New `lobby-menu-layer.spec.ts`: every live fighter's canvas is filled with green, and none of it may show on the menu, at three sizes, alone and with a friend. Without the change it finds 20,135 px at 667×375 and fails; with it, none.
- Local runs: TO FILL

## Lane

FAST (`node scripts/merge-lane.mjs`): three files. CI also runs the new spec.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01DkYiJrTx6ipmT1HiR87vtB
