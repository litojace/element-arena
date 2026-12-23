# Stealth: what each screen shows

A fighter in stealth (Shadopus's Ink Cloud) is not drawn at all on its
enemies' screens (owner, 18 Nov 2026: even a faint outline gave it away).
Its own screen and its side's show it as a ghost.

- **Nothing drawn may tell where it is:** not its shadow, ring, skin, aura,
  pet, nameplate or status marks, nor a link, ray, stream, wire, number, ring
  or dust that hangs from where it stands. A move's drawing that stays with
  its caster stops where that screen last saw them.
- **Sounds are not hidden** (owner, 22 Dec 2026: "Vẫn nghe được"): stealth
  silences nothing that would be heard without it. Which sounds other players
  hear at all is `battle-sounds.ts`, the same for hidden and seen fighters: a
  dash, a jump and a landing sound only for the player who makes them. That is
  the owner's choice (22 Dec 2026: "Giữ im như giờ"): don't add them for
  others.

The rules live in `apps/client/src/battle/stealth.ts`, and whose screen it is
in `battle/this-screen.ts`. Anything new drawn at a fighter asks `hiddenFrom`
first; an effect that follows one takes its place from `fx.follow(id)`
(`fx-engine.ts`), which reads `whereSeen`, a line to one its end from `rayEnd`. Tests: `tests/unit/stealth-on-screen.test.ts`,
`tests/unit/tethers.test.ts`, `tests/unit/tether-stealth.test.ts`,
`tests/unit/hit-stealth.test.ts`, `tests/unit/fx-follow.test.ts` and
`tests/unit/stealth-events.test.ts` (which
also holds that the events of a hidden fighter reach the sounds).
