# Plaza frame for the 2.0 launch: plan (nothing made yet)

**What.** One picture in feed and story sizes. Post 12's scene: the Plaza in an Orb Shower, a
crowd with titles over their names (every tier, plus one with no title), pets, and your
own champion with its pet.
- Words read from code: `PLAZA.capacity` (50 today) and `ORB_SHOWER.everyMs` (every 15 min).
- No coin amounts (the chip stays blurred). Names are made up.

**How.**
1. `screens.spec.ts SCREEN=plaza`, run on the 2.0 harness (`VISUAL_CAST=polished VISUAL_PORT=4291`).
2. Merge in the head that gives the Plaza its 2.0 bodies and the refit skins. LEAD names that head.
3. The cast guard fails the run if any body is drawn from today's cast.

**Crowd.**
- Today's crowd uses four champions whose arms change: Tidefin, Voltkit, Cindrake, Lumoth.
- Until those arms are final, a `LAUNCH_2_0` switch swaps them for champions whose arms stay:
  Pyranda, Mystowl, Sunbara, Duskveil, Mossloth.
  - Halcyra, Glacelle and Shadopus stay in the crowd as they are.
  - Each name keeps its own title and colour.
- Skins: none until the refit is final, then only refit skins.

**Checks before it goes to LEAD.**
- Cast guard green.
- Font check passes.
- 3x crops of every name, title, pet, lamp post edge and the HUD corners.
- No one stands behind a lamp post.
- Numbers checked against main on the day it is made.

**Waits for.**
- The Plaza's 2.0 bodies and the skin refit (LEAD names the head).
- The new arms (account 1), unless we use the stand-in crowd above.

**Time once unblocked.** About 30 minutes: one run, crops, sheet.
