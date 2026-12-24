**Title:** Knockout finishes: the slot, Woolly Boulder and Royal Bubble

A new kind of cosmetic, won in Story mode: knock an opponent out and about a second plays over them in the style of a chapter's Keeper. Everyone in the match sees it. Looks only, no power. The owner approved these two, picture and sound, on 22 Dec (passed on by the coordinating session).

**Story mode stays off, so nobody can see, own or equip one yet.**

**Clips from the game:** [claude/knockout-finishes-pictures](https://github.com/litojace/element-arena/tree/claude/knockout-finishes-pictures)

## What changes

- **Woolly Boulder** (Cragmuff): in chapter 1's 24-star chest, beside Trail's End. **Royal Bubble** (Tidelotl): waits for chapter 2.
- **When it plays:** the full show when the knockout ends the round, a small one on the ground while others still fight. None in raids, the Spire or story stages.
- **Fair:** it delays, hides and changes nothing in the fight, and is over within the 1.1 s before the next screen (#1558).
- **Lighter** on Low graphics and with Reduce motion.
- **The slot:** `knockout`, equipped and previewed in the Wardrobe and on the prize card, sent to everyone in the match.
- **The Notebook's last star chest:** with two prizes in it, that row wrapped off the page on a 667×375 phone. The chests' column now takes room the stamp's didn't need; a new test holds it at 23 of 24 stars on three phones ([picture](https://github.com/litojace/element-arena/blob/claude/knockout-finishes-pictures/notebook/chests-23-stars-667x375.png)).
- **Sounds:** recordings with their licenses in `sounds/CREDITS.md`. A match loads the ones its players wear behind its loading screen, since main stopped loading recordings at launch (#1576); `match-nothing-loads` now checks it.

## While Apple reviews 1.1

**Apps 1.0 and 1.1 (build 584) keep working:** the server only adds one optional field, `knockout`, to a player's look, which both ignore. Nothing here touches the Founder card, its API or purchases.

- With Story mode off: no slot in the Wardrobe, the story routes answer 404, equipping is refused, and the shop rows are inactive at price 0.
- **Tested with the apps' own code, given a finish:** 1.0 (1957671) on 22 Dec and 1.1 (cfb6c90d) today, 5 of 5 tests each: Lobby, Wardrobe and a duel's knockout, with no new slot and no error. (`checks/` on the pictures branch.)

## Migration

`20261224180000_knockout_finishes.sql`, run twice on an empty database without harm. It sorts after main's newest (20261223150000, #1623); the names of those still ahead of it (#1552, #1554, #1670) are checked again just before the merge. #1623 redefines nothing it changes. It adds one nullable column, one allowed slot name and two inactive, free rows, and replaces two functions (`arena_equip_raid_slot`, `arena_raid_progress`) with the new slot in.

## Design check

- **Colours and buttons (rules 2 and 3):** no new button and no new colour in the interface; the Wardrobe's row uses the look of the rows beside it.
- **Ink boxes:** none added.
- **Six languages:** names and lines in all six, looked at in the Wardrobe.
- **Looked at:** each finish frame by frame, over several champions and wide skins, at the court's edge, against a wall, in four-player, on Low and with Reduce motion.
- **The Notebook:** 667×375 (all six languages), 844×390, 852×393 and 1440×900; its four chests zoomed at 4×.
- **README:** no change, since players can't see it yet.

## Checks

- **Unit and integration,** on main 03c08c7c with #1623 merged in (head bd1787f4): 10,369 passed, 1 skipped.
- **Visual, locally, before #1623 came in** (not run again since): 30 spec files, 680 tests passed. On main 7843e678: the finishes, `effect-budget`, `match-nothing-loads`, the map, the Notebook, Shop previews and the Lobby. On main 470464ea, one merge earlier: the Wardrobe, Reveal, stickers, round ends and the other story screens.
- **Volumes:** at least 4 dB under every new knockout sound from #1595; `finish-sounds` holds at least 3 dB.
- **On the new fight shadow (#1616):** filmed again and looked at up close, full show and small version.
- **The story trail** was painted again: the pictures are identical, only the fingerprint moved.

**Lane: FULL** (a migration, the battle, shared rules, the harness, more than 25 files): merges on a green whole run with no main-red issue open. Then watch main and the migration's run.

Refs #320

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01DkYiJt4Q3zsZq9QZSy1Ny5
