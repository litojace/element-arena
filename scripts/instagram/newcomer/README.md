# The newcomer posts

Three carousels for after update 2.0, drawn by `make.ts` in the game's own
look. Drafts only: the final pictures are drawn on 2.0's final commit.

| Post                        | Its pictures come from                                     | Maker               |
| --------------------------- | ---------------------------------------------------------- | ------------------- |
| "Find your main"            | the game's drawing code                                    | `find-your-main.ts` |
| "Your first match"          | one real round between bots (`../first-match/`)            | `first-match.ts`    |
| "You can't outrun this one" | the real Plaza (`outrun-scenes.ts`, `outrun-dock.spec.ts`) | `outrun.ts`         |

The round of "Your first match" is kept on `claude/instagram-2-0-pictures`,
`newcomer/first-match-round/`: put it back in `first-match/plan.ts`'s
`OUT/dumps/` before `shoot.spec.ts`, so the same fight is drawn again.

## On the final commit

- Draw all three again, compare them with the approved drafts on
  `claude/instagram-2-0-pictures`, and check every number, name and small mark
  at 3x. If words, order or the match's story would change, ask first.
- "You can't outrun this one": take `noReeds` out once the Plaza's reeds by the
  dock are mended, so slides 4 and 5 show them. In slide 4 the Quillpup stands
  half a step further from Pyranda's tail: flame and quills don't touch.
- From ca98fe553 on `claude/game-2-0`, a script that draws champions uses
  `designInUse`; `REDESIGNS` is gone. These makers call the game's own
  `creatureSvg` and name neither.
- Anything newly drawn here with a body follows the anatomy rule (#1998,
  `CLAUDE.md`). These posts draw no body of their own.
- No boss in any of them until all seven bosses' looks are final.
