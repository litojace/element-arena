# Instagram and TikTok: every picture that shows a champion or boss (2.0 list)

Checked against `scripts/instagram/plan.json` on main (0e9d3620a, 23 Dec) and
`docs/tiktok/`. "From code" means a script draws the picture from the game itself,
so it redraws on the 2.0 bodies when run on the 2.0 branches. "Painted" means a
picture holds old bodies and needs new art. Nothing here is posted, scheduled or
merged.

| Item | What it shows | Made by | 2.0 |
|---|---|---|---|
| 03 roster | all 18 | make-posts.mjs (selection.svg) | from code: redrawn (set 4) |
| 06 Pyranda, 14 Terradon, 15 Sunbara | spotlight figure + skill buttons | make-posts.mjs, kit.spec.ts | from code: redrawn (set 4) |
| 31 raid bosses (new) | 7 bosses | boss-cutouts-2-0.ts + make-posts.mjs | from code: redrawn (set 4) |
| 02 duels, 05 teams, 07 free-for-all | battle frames | battles.spec.ts | from code; film again on the final moves-2-0 |
| 16 how to play | battle frames, HUD | guide.spec.ts | from code; after moves-2-0 |
| 24 showcase, 25 duel Reel, 26 FFA Reel, 27 teams Reel | fights | battles/showcase/music specs | from code. 26 and 27 go out as planned; others film again after moves-2-0 |
| 08 skins Reel, 29 Goldmend Reel | fitting room, skins | skins.spec.ts + make-reel.py | from code once skins are refit to the 2.0 bodies. 29 goes out as planned |
| 20 heritage | heritage skins | heritage.spec.ts | from code once the skin refit is in |
| 19 pets | Plaza and Lobby with a champion | update.spec.ts | from code; after the Plaza repaint |
| 12 Plaza, 13 Friends | Plaza crowd, Friends sheet | screens.spec.ts | from code; after the Plaza repaint (plaza-frame-plan.md) |
| 17 what's new | Lobby, dens | update.spec.ts | retire (old news) |
| 18 iPhone beta | battle frame | battles.spec.ts | retire (the app is out) |
| 09 Spire | Spire screen and fight | screens.spec.ts | from code; after moves-2-0 |
| 10 report bugs | report sheet over a fight | report.spec.ts | from code; after moves-2-0 |
| 28 iPad Reel, 30 App Store Reel | game footage | footage scripts | film again after moves-2-0 |
| 01 welcome | loading-art painting | painted (apps/client/src/art/loading-art) | painted: waits for account 1's repaint (claude/pictures-2-0) |
| 04 raid Lumiwick | raid splash painting | painted (art/raid-splash) | painted: waits for claude/pictures-2-0 |
| TikTok cover 3 (Storm Revenant) | skin on its stage | tiktok/make-covers via tiktok-covers-2-0.ts | held (held/): runes and lines wait for account 1's skin refit; floor shadow now sits at the feet (make-covers-floor-shadow.patch) |
| TikTok covers 1, 2 | battle / ultimate frames | tiktok/make-covers | from code; after moves-2-0 |
| Profile picture | app icon | apps/client/public/icons | follows the app icon |
| Reel A "Glow-up" (new) | today vs 2.0, live rigs | glowup.spec.ts + glowup-reel-2-0.mjs | storyboard v2 approved; film when LEAD says the moves are joined; music pvp-alt |

Leftover files `21/22/23-*-reel` in apps/site/social: a search first, then a small
PR after 2.0 is out (not now).

## Set 4 (23 Dec, champions-2-0 46c3afd92 + bosses-2-0 d05bbf05e)

- 03-roster, 06-pyranda, 14-terradon, 15-sunbara, 31-raid-bosses (feed, story, square),
  tiktok-3-mythical-skin.
- Checked at 3x: roster-tiles-3x.png (all 18 whole, air above every head, tails and props
  inside), boss-tiles-3x.png. The spotlight figure moved down 26 px so Pyranda's ear
  clears the SPOTLIGHT tag (now about 35 px of air).
- No word over a face. Font check passed on every picture.
- Facts read from code: skill names (also the same on moves-2-0), 7 bosses, up to
  3 friends (MODE_SIZE.raid − 1), Storm Revenant.

## Set 4 fixes (LEAD, 23 Dec)

- Cindrake's flame tip, Astrabun's ear tips, and Shadopus's and Glacelle's floor
  shadows are cut by the champion's own viewBox, not by our tile. Posted for account 1
  on #320 (issuecomment-8002451524) with 4x crops (frame-cuts/). Not patched here. The
  roster waits for their head.
- The roster's last line keeps "glow-up" on one line (nowrap), and reads the count
  from CHARACTERS.
- TikTok cover 3 is held. Its spotlight's floor shadow is now placed at the figure's
  measured feet (make-covers.ts, feetY), so it no longer hangs below a shorter body.
- The check from now on: the top tip of every flame, ear, sprout and hat at 4x with
  nearest neighbour, and the outline must close. Also every champion picture drawn
  again with a widened viewBox, counting what falls outside the frame.
