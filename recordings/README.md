# Recorded raid fights

What `scripts/boss-skills/film.ts` plays: the server's own snapshots, 30 a
second, of bots placed inside each attack. No players, no accounts.

    gunzip -k recordings/cragmuff.json.gz
    npx tsx scripts/boss-skills/film.ts <recording>.json <out folder> all --shots=none --level=high [--new]

- `<boss>.json` and `ascendant-<n>.json` (1 Cragmuff, 2 Tidelotl, 3 Inkpurr,
  4 Snoozaku, 5 Prismell, 6 Lumiwick, 7 the Storm Twins): **two raiders**, who
  only stand there. None has a single raider.
- `*-crowd.json` and `*-party.json`: **four raiders**, all casting, but for
  `lumi-crowd`, `asc-lumi-crowd`, `twins-crowd`, `asc-twins-crowd` and
  `chain-crowd`, where they only stand inside the attacks.
- `rope-crowd` is Link Beam, `overload-crowd` Mirror Charge and its Overload
  (the warning is at 7.5 s), `ring-crowd` Flame Ring, `relay-crowd` the relay.
- `makers/`: the scripts that made them, for reading. They ran inside
  `scripts/game-sfx/` of `claude/game-sounds` and write to a fixed folder.
