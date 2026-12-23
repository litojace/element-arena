# DRAFT, not opened. Title: Twenty entrances and victories, each its own scene

Many entrances and victories shared one recipe in different colours: a ring on the floor, a burst, drifting bits. The owner asked for each to be beautiful, unique and to make sense. These twenty now show one thing you can name, standing on the floor with light, shade and a shadow. This is groups 4 to 6; groups 1 to 3 came with iOS 1.1 (#1597).

**Approved by the owner on 22 December ("Duyệt hết"), from clips of real matches on a light and a dark court.** The coordinating session sent the clips and passed the answer on.

## What changed

| Group | Now shows |
| --- | --- |
| Raid keepers' victories (7) | **Rainbow Fan**, crystals open as a fan out of rocks. **Sweet Dreams**, a dream baku naps on a cloud. **Rockslide Flex**, slabs and crystals raise you on a pile. **Twin Spark**, two jellyfish pass a spark. **Feather Fall**, wings of fire feathers. **Splashdown**, a burst of white water that leaves a pearl. **Crescent Bow**, an inky cat on a crescent moon |
| Epic victories (8) | **Balloons**, a bunch on each side. **Clock Tower**, a tower strikes beside you. **Disco**, a lit dance floor and mirror ball. **Fireworks**, two tubes. **Flower Shower**, a flower bed. **Level Up**, an arcade bar and arrow. **Snow Globe**, you stand inside. **Trophy**, a gold cup |
| Epic entrances (5) | **Portal**, a door in the air. **Firecracker**, strings on bamboo poles. **Flurry**, a whirl that leaves a heap of snow. **Wind-up**, brass cogs and a toy's key. **Rainbow** keeps its arch and loses the floor ring others shared |

- **Endings:** solid things sink whole into the floor or fade. Nothing squashes, shrinks to specks or leaves a sliver (`signature-endings.test.ts`).
- **Lobby:** a scene's canvas has 8 px of air round it; before, Wind-up's small cog touched the edge (`lobby-pad.test.ts` holds every scene to it). At rest nothing moved: scale within 0.004 %, the floor spot within 0.013 px, all twenty at 667×375 and 844×390.
- **Lobby menu:** the menu's black strip, its cream edge and its buttons now stand above the stage, so a wide effect passes behind them. On a 667×375 phone, 14 of these twenty and 15 of the 17 already live reached over the menu, some over its words. (`lobby-menu-layer.spec.ts`; without the change it finds up to 20,000 px of the stage on the menu at 667×375, with it none.) Left as it is: on that phone Level Up's first "L" is behind the menu. LEVEL is 145 px wide there and about 132 px lie between the menu and the fighter (Voltkit's cape), so moving it in would put it on the fighter. At 844×390 the word shows whole.
- **Code:** one file per scene in `apps/client/src/skins/signature/`. The old shared recipes these replaced are removed (`raid-victory-fx.ts`, parts of `collection-fx.ts`).

**Looks only:** no change to damage, timing, prices, tiers, the server or the database. **Sounds are not part of this**: the pieces play what they played before.

## Pictures

Branch `claude/signature-effects-pictures` (never merged): `group4/`, `group5/`, `group6/`, each with a before | after clip, a slow clip, the last 0.6 s at every 0.1 s, phone sizes, the court's edge and two at once. `lobby-air/` and `menu-layer/` show the two Lobby changes.

## Design check

- **Rules 5 and 7 (layout):** nothing in the Lobby moved or changed size; compared at 667×375, 844×390, 852×393 with the Dynamic Island, 1024×768, 1280×720 and 1920×1080, alone, in a party of two and four, and with the folded menu opened.
- **README:** its pictures and words show none of the twenty, so nothing to retake.
- **Rules 2 and 3 (colour):** no button, label or token changes. Colours belong to the things drawn.
- **Rule 4 (ink boxes):** none added or dropped.
- **Rule 6 (clearance):** the name, health bar and face stay clear, yours and the next fighter's.
- **Rules 10 and 11:** looked at in matches at 844×390 on both courts, and at 667×375 and 852×393 with the whole HUD; endings at 0.1 s; enlarged crops of each scene.
- **Effects fade:** nothing blinks; flashes stay under 3 a second.
- **Low** keeps each object and draws fewer extras.

## Checks

TO FILL AFTER THE MERGE WITH MAIN

## Lane

FULL (`node scripts/merge-lane.mjs`): the battle, and more than 25 files.

## Not checked

- A real phone.
- Listening to the clips' sound.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01DkYiJrTx6ipmT1HiR87vtB
