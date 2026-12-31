<!-- The pull request's words, kept here until it opens; this file goes with look/round-*. -->

# Title and sign-in: the airship modeled and lit in Blender

The front door's airship is now chapter 4's: modeled, lit and painted over with the story comic's kit. The composition is the one the owner chose on 29 and 30 Dec: every champion has the same place, job, face, clothes and pose, and the same things move. The owner chose the new ship's look on 31 Dec ("Ưng kiểu tàu mới").

## What changed for players

- The whole ship: balloon in purple and cream, rails, planks, nest, hammock, galley, chart table, bell, chest, lantern and pennant.
- A sturdy wheel on its own post under Tidefin's paws, and a brass compass by Voltkit.
- One low sun, on the right and behind the ship. Everybody on deck has a shade at the feet and a long one toward us and to the left.
- A sea of soft cloud below, between the rail and the horizon at every size, drifting slower than the small clouds near us. Both are the comic's fog.
- No moon: no screen has a place where it would stay whole.

## What moved in the code

- `scripts/welcome-blender/` makes the pictures (`make.mts`, one command, about 10 minutes on 4 cores). It replaces `welcome-deck/paint/` and `scripts/welcome-paint/`.
- `scripts/comic-blender/` and `scripts/trail-blender/kit.py`: the story kit files the ship needs, taken unchanged.
- `scripts/python-inputs.ts`: finding the scripts a picture is made from was the trails' own; the deck now shares it. The trails' hashes were written again for the new file list; their pictures did not change.
- `tests/unit/webp-size.ts`: shared by the deck's and the bosses' tests.

## Size and speed

|              | Before   | After    |
| ------------ | -------- | -------- |
| All pictures | 508 KB   | 349 KB   |
| Decoded      | 29.14 MB | 27.96 MB |

## Design check

- **Colour (rules 2 and 3):** no button, word or colour token changed. MENU, "Tap to start", the form and its gold and red are as they were.
- **Ink boxes (rule 4):** none added, none dropped.
- **Small marks (rule 11):** 3x crops of each champion's feet and hands, the wheel, compass, bell, chest, galley, nest and pennant.
- **Screens looked at:** title and sign-in at 667×375, 844×390, 852×393 with the island's inset, 390×844, 820×1180, 1180×820 and 1440×900. No empty edge.
- **Perspective and physics:** every picture is a window of one camera's view of one model.
- **Motion:** unchanged; Reduce motion and Low show the whole scene still.
- **README:** no picture shows this screen.

## Checks

- Visual, 87 of 87: welcome-deck, welcome-languages (six languages), poster-contrast, startup-curtain, server-startup, welcome.
- Unit: 22,341 pass, 1 skipped. Typecheck and build pass.
- A slow line (1.6 Mbit/s, 150 ms): the pictures take 2.1 s, 2.9 s before; the curtain's patience is 4 s.
- New test: the sea shows over the rail at six sizes and its strip never runs out. It found the horizon hidden on a 32:9 monitor, fixed here.
- Lane: the lead merges it into the 2.0 branch after its full run.
- As before this change: on a 32:9 monitor the balloon covers Lumoth's face.
