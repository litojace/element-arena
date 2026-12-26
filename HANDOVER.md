# Signature effects: hand-over (26 Dec 2026, 11:20 AM PT)

For whoever takes this over. The coordinator of account 2 decides what is next;
account 1's merges, from heads named on issue #320. This session never merges.
The rules for drawing are in `docs/signature-effects.md` and
`docs/fashion-collections.md`; tools for sheets, films and tiles are in `tools/`.

## Waiting to merge into 2.0 (`claude/game-2-0`)

Each with a merge commit. 2.0 pull requests skip CI, so the checks are by hand
and written in each PR.

| PR    | Branch, head                          | What                                                          |
| ----- | ------------------------------------- | ------------------------------------------------------------- |
| #1866 | `claude/shop-tile-ranks`, `695524635` | Shop and Wardrobe tiles show the scene, larger by tier        |
| #1871 | `claude/motif-once`, `cf4c12ac1`      | a skin's motif, burst and ring once per ultimate; after #1868 |

Merged before them: #1859, the Legendary skins' entrances and grander victories.

## Waiting for a turn on main, no PR yet

Both are pushed, FULL lane, and merge cleanly with main at `bc72cd212`. Their
tests have not run on that main: merge it in, run them, then open each on its own.

| Branch, head                             | What                                                                                                                             | When 2.0 then takes main                                                                                                                                                                                                                  |
| ---------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `claude/pet-arrivals`, `fc9906e84`       | a lower pet stage on phones, bigger Aurora Bloom and Nebula Shell, a light arrival at Low; pictures approved, in `pet-arrivals/` | conflicts in `screens/fitting-room.ts`: keep `priceStart.watch`, then `petRig.sync()`, then `fidget.sync()` once                                                                                                                          |
| `claude/victory-parameters`, `caf688057` | a victory's drawing takes only what it uses (302 lines out, 34 in), and the rarity rule in the guide                             | conflicts in `cosmetic-fx-preview.ts` (with #1866: keep #1866's loop over the particles, it has no `paint` any more) and in the imports of `tests/unit/signature-effects.test.ts` (keep `LEGEND_ENTRANCES`, drop `drawCollectionVictory`) |

## Left

- **Main has the motif fault too** (one line in `animation/rig.ts`). Nothing is
  opened there; 2.0 brings the mend.
- **Two real rune letters** on the Void Knights' stones, asked for by account 1
  on #320 (8100850584), no hurry: `rune()` in
  `skins/mythic-moments/void-stone.ts`, shapes 1 and 3. Not started.
- **The owner may still object** to the Legendary scenes' film
  (`rarity-ladder/legendary-again.mp4`); a change is a follow-up.
- **Ideas kept** for a later shared victory: the treasure chest and the lantern dragon.
- **Close-ups of a paw that holds something** wait for `claude/hands-2-0`.
- **Not checked on a real phone:** any of it.

## The four Mythical scenes: why each has its size

For the "Skin Mythic" session (`claude/mythic-scenes`). Files:
`apps/client/src/skins/mythic-moments/`. `reach` is in effect units: `w` and `h`
of the room it takes, `feet` how far down it the feet stand. For scale, two
fighters side by side stand about 157 units apart.

| Scene             | Size now                                               | Why                                                                                                                         | Held by                                                                                                          |
| ----------------- | ------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| `void-gate.ts`    | `reach` 140 x 124, drawn at `SIZE` 0.86, `BACK` -9     | shrunk so there is air under the health bar, and a step back so the knight's own ring stays seen                            | `mythic-moments.test.ts`: under the name and the bar; leaves the ring's front clear                              |
| `void-sword.ts`   | 246 x 136, `SIZE` 0.9, `AT` 78 to one side, `TOP` -107 | beside the winner, clear of their ring, its portal just under the bar                                                       | the same two                                                                                                     |
| `moon-jar.ts`     | 168 x 132, 52 to each side, 102 tall                   | tall enough to hold every champion, inside their own ring; its pieces fade within 80 units so none reaches the next fighter | the two above, "pieces fade before they reach the next fighter", "hides the champion only while the jar is shut" |
| `mended-plate.ts` | 252 x 136, plate of radius 54                          | stands on its rim on the floor behind the winner, its top under the bar, whatever the champion's height                     | the first two                                                                                                    |

- **Height is the hard limit**, not width: `CEILING` in `legend-victories/index.ts`, 116 units above the floor
  (nothing over the name or the bar). To look grander, go wide, as the
  Legendary scenes do (the ship, the winged sun), or add depth and movement.
- **Width:** `own-scene.test.ts` holds a scene inside its own `reach`, and
  with 4 px of air on the Lobby's canvas. A bigger scene needs a bigger
  `reach`; the Shop and the Wardrobe zoom out by it.
- **After any change of a drawing:** `npx tsx scripts/effect-spread/write.ts`,
  then Prettier on `effect-spreads.ts` (`effect-spread.test.ts`). The Lobby's
  menu and INVITE make way by that table (`STAGE_ASIDE_ALL=1` with
  `lobby-stage-aside.spec.ts`).
- **Cost:** 20 at once in the Plaza, whole near you only (table above). On
  main before #1694 the Goldmends took 14 ms; with #1712, 14.4. `plain` is the
  lighter drawing for Low and a crowd.
- **The polish branch** (`claude/firebird-chest`) changes `moon-jar.ts` and
  `mythic-moments.test.ts` (gold and glaze stay on the jar, its foot follows
  it): merge it in, or start from it.
