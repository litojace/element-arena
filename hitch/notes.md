# Ideas for main, kept apart from this work (25 Dec 2026)
1. Auras redraw what stands still: about 0.25-0.28 ms a frame on main and 2.0 alike (sprinkle 0.08, then lantern, pixel-heart, nebula), ~1,960 single triangles a frame in 440 runs. Low, 3 squads, cloud container. Still parts could be cut once (StillDrawings). LEAD, 14:32Z: write it down, not now. skins/auras/ is account 1's.
2. viewport-size.ts re-reads every 250 ms inside the frame: sent to the Low battle pace session 14:35Z.
3. A layer's list keeps its room (c5aafb8e) on main: command-list-on-main.patch; a PR of its own after #1716 if it helps.

## Cast points: candidates to mend (after the sweep)
- voltkit Static Lance, from behind: glow over the back of the head, though the paw is on the far side.
- duskveil letOut (Lantern Wisp, Ghostfire): point right (the lantern), but the flame's flat base stands a few px off it facing up/down.

## The 5.80 s hitch in the Voltkit squad (25 Dec): the bench's, not the players'
- One frame long in every replay as Tidefin's copy ends: ~21 ms on 2.0 (beside it 11.4), 10-15 on main. It draws no more than its neighbours.
- Cause (`--js-flags=--trace-deopt`): the first container a page destroys sets a TransformMatrix's numbers to null; V8 throws away ~130 compiled functions at once ("dependent field type changed" 55, "prototype chain changed" 84) and draws that frame uncompiled.
- One container destroyed beforehand: six pairs 19.0 22.3 16.6 24.5 16.9 23.9 -> 14.2 18.7 12.4 12.7 12.8 15.5 ms.
- But from the Lobby (real order, real clock, 844x390 and 1440x900): the Lobby's stage closes as the battle is made, and the code is thrown away there, behind the loading screen; nothing of that kind as the copy ends. Left for who comes into a fight without a Lobby stage (a page reloaded in a match): not tested. Patch kept: first-goodbye.patch.
- Seen on the way: "prototype chain changed" bursts of 15-40 functions several times in the first ten seconds of a real fight. Cause not looked for; the one measured cost about 2 ms once.
