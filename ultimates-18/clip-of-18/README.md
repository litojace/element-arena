# All 90 moves in a fight, with their sounds

`claude/moves-2-0` at `096965e59`, 24 Dec. High, 844x390 at 2x, 60 frames a
second, Bamboo Dojo, the game's own bodies, camera and HUD (no touch buttons).

- `moves-1-voltkit-to-coilemur.mp4` (2:23) and `moves-2-pyranda-to-mossloth.mp4`
  (2:17): nine champions each, in roster order; basic, skills 1 to 3, ultimate.
- `strips/`: the same two files, a picture every 0.2 s, a sheet a champion.

Sound: the game's own audio code over the same match
(`scripts/skill-sfx/play-match.spec.ts`, the new sounds), no music. The other
fighter heals after every hit, so the health bars stay full. Sunbara plays a
2v2, so that Sunlink has an ally to link.
