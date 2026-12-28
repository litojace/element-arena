# Left over from the redone sounds (#1595)

Kept so nothing is lost. **Never merge this branch**: the sounds are on main.

- **The 11 "Take out: …" commits** each put one sound back to what it was
  (some to silence), one sound per commit. If the owner wants one gone, apply
  that commit's change to today's main; main has moved, so check it by hand.
- **`audit-tools.patch`**: changes to `scripts/skill-sfx/` that log which
  recordings start in a played match, and film the rarely heard ones. Written
  on #1595's branch, for use there only.
- **`fetch.py`**: downloads the CC0 packs from OpenGameArt
  (`python3 -I fetch.py <empty folder> <pack name>…`); it skips a pack that
  isn't CC0 alone. The packs are named in the CREDITS.md files beside the
  sounds (`apps/client/src/sounds/`).
