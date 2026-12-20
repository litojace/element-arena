Screenshots for the story Keeper phase PR (branch claude/story-keeper-phase), taken from the game itself: the real raid scene running the server's c1-t8 Keeper room in the visual harness (tests/visual/story-keeper-phase.spec.ts). Data only: never merged.

- story-keeper-1-<lang>-<size>: after one landing without you (no arrow yet).
- story-keeper-2-<lang>-<size>: after two (the green arrow points at the circle).
- story-keeper-hold-dust-*: Cragmuff braced, first circle (one pip lit: its own), dust falling.
- story-keeper-landing-*: just after a landing, 0.6 s later, 2 s later (motion / Reduce motion).
- zoom-*: 3–8x nearest-neighbour crops of the pips, arrow, title and callout.

shots-lines/ (item 3, PR for the story's lines and names): story-allies-<lang>-<size> shows the allies' title ("Aliado", "Đồng minh") over their names and Wombolder's line in the callout row; zoom-* crops of the Vietnamese title and line.

shots-no-ult/ (item 4, T2 without ultimates): story-no-ult-<lang>-<size> the whole screen; story-no-ult-button-* the ultimate button cut out; zoom-buttons-4x four of them at 4x.

round2/ (after LEAD's review, 19 Dec): Cragmuff now braces against the centre pillar (800, 560).
- round2/keeper: story-keeper-{1,2}-{es,vi}-{667x375,844x390,852x393,desktop}; story-keeper-hold-dust-*, story-keeper-landing-*; story-keeper-end-{es,vi}-<size> (the results read "Cragmuff sits down."); zoom-* (allies' plates, the callout, the pips beside it, the end title) at 3–4x.
- round2/lines: story-allies-{es,vi}-<size> with the three a step apart (no plate on another or on a control); zoom-* of the plates and the callout at 4x.

followups/scoot (PR #1487): story-keeper-scoot-<lang>-<size>, Wombolder sits in the circle and the callout says "Scoot over." (translated); zoom-* 4x of the callout.

followups/bot-titles (bots' titles PR): bot-titles-<lang>-<size>, a four-way fight with a bot at each level, the titles translated; zoom-* 4-8x.

followups/snapshot (stage in snapshot PR): story-no-ult-* again, the mark now read from the snapshot's story block.
