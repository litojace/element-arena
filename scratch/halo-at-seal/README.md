Look-only test for the owner (15 Dec): the Goldmend III back halo placed where the Void Knight III's rune seal sits. Scratch branch off #1339 (670f89f). Not for merging, no PR.

- The switch: `globalThis.__haloTest = { at: "seal", scale? }` in `apps/client/src/skins/goldmend-fx.ts` (scratch lines marked SCRATCH). The seal's place is `skin-fx.ts` runeSeal: cx = headX - fx*26*sc, cy = headY + 18*sc.
- `tests/visual/zz-halo-seal.spec.ts`: every Goldmend champion measured (measured.json, in rig units: one unit is 2.13 CSS px in the Lobby at 844x390), and sheets of front, side and back with the ground line.
- `tests/visual/zz-halo-lobby.spec.ts`, `zz-halo-scenes.spec.ts`: the real Lobby, the pick room's stage and a battle court at 844x390 (3x).
- Pictures: halo-at-seal-<champion>.webp (rows: today, (a), (b), the Void Knight), halo-at-seal-lobby-voltkit.webp, halo-at-seal-pickroom-voltkit.webp, halo-at-seal-battle-voltkit.webp (side view only: the test fighter did not turn).

Second round (owner: what if it shrank to the Void seal's radius?): rows (c) 0.75 and (d) 0.64 at the seal's place.
- halo-at-seal-smaller-<champion>.webp, halo-at-seal-smaller-pickroom-voltkit.webp, measured-smaller.json (ground clearance of all 18, in rig units).
- halo-at-seal-battle3x-voltkit.png / .webp: the battle court at 844x390 and 3x, native pixels, front, side and back, all six variants. The fighter shown is the other player, dressed and turned through the test snapshot. It replaces the first battle strip, which was enlarged.
- Sizes in the code: the band is 40 units times the scale, the drawn tip 54 (the clamp uses 56). The Void seal's ring is 36, its glow 42. So 0.75 puts the tips at 40.5 and 0.64 at 34.6; 0.78 and 0.67 would put them exactly on 42 and 36.
