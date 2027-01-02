## What changed

The story's rooms under the ground (`roots-*`) are built in Blender now, like the chapters before them, and no longer drawn by code: the hall (and the hall as it was), the tunnel, the ridge, the leaf nest, with their shade pictures and the loose leaf. Nine pictures in all. The chapter card's picture is cut from the new hall.

- `scripts/comic-blender/root_hall`, `root_tunnel`, `root_ridge`, `root_hollow`: one folder a place; what they share is in `roots_deep/` and `roots_hours.py`.
- The painters they replace are gone, with the functions only those used. What is still painted here (`roots-above`, `roots-ice-rail`, `roots-far-light`, `old-moss-*`, the court) was painted again: the same to the byte.
- Two options for shared scripts, both off by default: `ship.py` can fade a picture's edge (`FADED`); the trail's `stone_arch` takes another stone and straight courses (`made`, `loose`). The trail's own arches are the same to the vertex (145 built both ways), so only its note in `world/trail/painted/modeled.json` is renewed.
- No figure, line, bubble or timing changes.

## Lane

Into `claude/game-2-0`, never `main`. More than 25 files, so FULL: checked locally on the joined head (below), `[skip ci]`.

## Design check

- **Colour (rules 2, 3):** no button, label or token changes. The light in each room is at or over the old picture's in each place measured, so faces and captions keep their contrast.
- **Ink boxes (rule 4):** none added or dropped.
- **Scenery:** light from above, straight masonry, every root grows from the earth or goes back into it, no flame, no words in a picture. The tunnel arch's feet lie below the picture's own edge at every size.
- **Looked at, box by box:** 43 moments, one a beat, at 852×393, 667×375 and 1440×900 in Vietnamese and Spanish, and at 852×393 on Low and with Reduce motion; 20 of them again after the join with the new single shadow, enlarged on the moss mat, the root, the nest and the hall's floor.
- **Pictures:** each under 400 KB.

## Checked

On b260db306, which has 2.0 at 886b4d752 joined:

- Lint, the client's typecheck and build: clean.
- Unit and integration tests: 26,813 passed, 1 skipped, in 1,458 files.
- The finale's frame budget: 4 passed.
- The story's places, stills, captions, shadows, sizes, feet, figures and seats, and the finale's evening and openings: 101 passed.
- The finale's comics read whole, in six languages and the suite's screen sizes: 50 passed.

Not run: the whole visual suite.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01DkYiJqaQGcAxNvN8drZ2eC
