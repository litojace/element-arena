import type { CharacterId, Snapshot } from "@arena/shared";
import { RAID_BOSSES, raidPerksOf } from "../../../packages/shared/src/raid";
import {
  SPIRE_ZONES,
  spireZoneStart,
} from "../../../packages/shared/src/spire";
import { t } from "./i18n";
import { serverText } from "./i18n/server-text";
import { RAID_SPLASH } from "./raid-splash-art";
import { BOSS_FRAMES } from "./boss-frames";
import { SOLO_NO_REVIVE, soloRevives } from "./raid-solo";
import { bossSignature, raidPerk, bossName } from "./raid-words";
import { SPIRE_COLOR } from "./spire-art";
import spirePoster from "./art/spire/tower-portrait.webp";
import { spireZoneName } from "./spire-words";
import { challengeOf, challengeRoom } from "./spire/weekly/challenge";
import { elementTag, esc } from "./ui/components";
import type { RaidPick } from "./screens/pick-room-view";

/**
 * What a raid or Spire room's pick room shows in the other side's place
 * (screens/pick-room-view.ts, owner 7 Dec 2026): the boss with how to win
 * and the fighters with a trick against it, or the Spire's zone and floor;
 * and the rules that matter here, the room's old notes (room-view.ts).
 */
export function raidPick(s: Snapshot, raiders: number): RaidPick {
  const r = s.raid!;
  if (r.spire) {
    const zone = r.spire.zone ?? 1;
    const z = SPIRE_ZONES[zone] ?? SPIRE_ZONES[1];
    const challenge = challengeOf(r.spire);
    return {
      kicker:
        zone > 1
          ? t("hub.room.kicker.spireZone", {
              zone,
              floor: spireZoneStart(zone),
            })
          : t("hub.room.kicker.spire"),
      name: t("spire.name"),
      color: SPIRE_COLOR,
      // The Spire's painting, as its card in the Raids hall shows it
      // (owner, 7 Dec 2026: the painted art, not the drawn tower).
      art: `<img src="${spirePoster}" alt="" width="900" height="1350" decoding="async" />`,
      tags: elementTag(z.element),
      line: t("hub.room.spire.line", { zone, name: spireZoneName(z) }),
      ...(challenge ? challengeRoom(challenge) : {}),
      // The Spire's floors are echoes of every kit: no one trick wins.
      tricks: {},
      notes: [
        ...(r.spire.problem ? [serverText(r.spire.problem)] : []),
        raiders === 1
          ? t("hub.room.note.spireSolo")
          : t("hub.room.note.revive"),
        t("hub.room.note.spireSaved"),
      ],
    };
  }
  const b = RAID_BOSSES[r.boss];
  const tricks: RaidPick["tricks"] = {};
  for (const c of Object.keys(raidPerksOf(r.boss)) as CharacterId[]) {
    const perk = raidPerk(r.boss, c);
    if (perk) tricks[c] = perk;
  }
  const stars = `<span class="room-stars" role="img" aria-label="${esc(t("hub.room.stars", { stars: b.stars }))}">${"★".repeat(b.stars)}<i aria-hidden="true">${"★".repeat(3 - b.stars)}</i></span>`;
  return {
    kicker: t("hub.room.mode.raid"),
    name: bossName(b.id),
    color: b.color,
    // The wide painting, framed on the boss's body with its face inside
    // (boss-frames.ts): pick-room.css
    // cuts the ground first (owner, 7 Dec 2026).
    art: `<img class="pr-foe-paint" src="${RAID_SPLASH[r.boss].hero}" alt="" width="1536" height="1024" decoding="async">`,
    frame: `--cx:${BOSS_FRAMES[r.boss].body[0]};--cy:${BOSS_FRAMES[r.boss].body[1]};--fx:${BOSS_FRAMES[r.boss].face[0]};--fy:${BOSS_FRAMES[r.boss].face[1]}`,
    tags: `${elementTag(b.element)}${stars}`,
    line: bossSignature(r.boss),
    tricks,
    notes: [
      raiders === 1
        ? soloRevives(r.boss, r.variant)
          ? t("hub.room.note.raidSolo")
          : SOLO_NO_REVIVE
        : t("hub.room.note.revive"),
      t("hub.room.note.rating"),
    ],
  };
}
