# Boss identity and splash refresh

The raid's storage IDs stay stable. They are used by clears, run receipts,
daily schedules, rewards and equipped cosmetics. Renaming a creature does
not create a second boss or delete the player's progress.

| Storage ID  | Display name / identity                | Arena          | Splash filename |
| ----------- | -------------------------------------- | -------------- | --------------- |
| grumblecrag | Cragmuff, crystal-horned ram           | Raid Coliseum  | grumblecrag     |
| tidewyrm    | Tidelotl, pearl-browed axolotl         | Lagoon         | tidewyrm        |
| gloomshade  | Inkpurr, living ink cat                | Lantern Yard   | gloomshade      |
| somnara     | Snoozaku, sleepy violet tapir          | Cloud Deck     | somnara         |
| prismatail  | Prismell, iridescent-shell snail       | Sun Atrium     | prismatail      |
| emberwing   | Lumiwick, paper sky lantern            | Sky Terrace    | emberwing       |
| storm-twins | Fizz and Crackle, two living umbrellas | Conductor Ring | storm-twins     |

Splash filenames use the stable storage IDs above, including `emberwing`
for Lumiwick, `somnara` for Snoozaku and `prismatail` for Prismell.

Each illustration has a 1536×1024 hero, a 320×213 thumbnail and a 600×900
portrait in `apps/client/src/art/raid-splash/`, all painted by
`scripts/boss-posters/` ([raid-boss-splash.md](raid-boss-splash.md)). Framing
points are in `apps/client/src/boss-frames.ts`.

The former painted combat atlases and unused articulated/directional/whole
source PNGs have been removed, along with their obsolete exporters. Their
history remains in Git, as does the shared spell flipbook's (29 Dec: every
attack is drawn anew, and no fight showed it). Floor artwork, frame metadata
and active procedural renderers are retained because they are still used.

## Combat renderer status

All seven bosses are drawn in battle by their own procedural rigs, and each
rig shows the creature in the table above. Snoozaku's and Prismell's earlier
rigs (a whale and a peacock) were replaced by the tapir
(`boss-snoozaku.ts`) and the snail (`boss-prismell.ts`).

The version 2.0 redesign of the raid bosses is in
`apps/client/src/boss-redesign/`, switched off
([bosses-2-0-notes.md](bosses-2-0-notes.md)). Do not remove an active rig
before its replacement is wired into battle, guide sprites and prewarming.

## Database

Migrations 112–115 already rename the four renamed bosses and their titles.
`20261114095946_boss_identity_refresh.sql` reconciles roster names and old
boss names in title descriptions after those migrations. It updates
existing rows only, is repeatable, and preserves all boss/reward/title IDs
and ownership links. This refresh does not apply migrations to a live DB.
