import {
  CHARACTERS,
  COMBOS,
  RULES,
  ULT_SLOT,
  currentObstacles,
  useObstacles,
  type Ability,
  type CharacterId,
} from "@arena/shared";
import { raidPerk } from "./raid-words";
import {
  RAID_BOSSES,
  RAID_BOSS_PERKS,
  type RaidBossId,
} from "../../../packages/shared/src/raid";
import { abilityIcon } from "./ability-icons";
import { esc } from "./ui/components";
import { t } from "./i18n";
import type { ItemPreview, PreviewFact } from "./item-preview";
import { previewShape, type PreviewShape } from "./skill-preview";
import { comboName, comboText, skillName, skillText } from "./skill-words";

/**
 * A fighter's skill, large (owner, 2 Dec 2026: "make tapping to see a
 * champion's skills sensible"). Tapping a skill opens the same window as a
 * reward (item-preview.ts), with the skill's picture and its reach, its
 * key and cooldown, the whole description, and what it does in the
 * fighter's combo and against raid bosses; ‹ › step through the fighter's
 * four skills and basic attack in the order the list shows them.
 *
 * The reach is the area the skill covers, drawn from the same shapes as
 * the aim preview in a battle (skill-preview.ts previewShape: range,
 * radius, arc, spread, landing spot), on an open court: what you see is
 * what can hit. It is cast out from the fighter each time a skill shows,
 * CSS only, once (a still with Settings → Reduce motion).
 */

/** A fighter's skills in the order the Skills tab lists them. */
export const SKILL_ORDER = [0, 1, 2, 3, "basic"] as const;
export type SkillSlot = (typeof SKILL_ORDER)[number];

export interface SkillKeys {
  skills: readonly string[];
  basic: string;
}

const abilityOf = (c: CharacterId, i: SkillSlot): Ability =>
  i === "basic" ? CHARACTERS[c].basic : CHARACTERS[c].skills[i];

/** Its cooldown, in the words the list and the window share. */
export function skillWhen(c: CharacterId, i: SkillSlot) {
  if (i === "basic") return t("fighters.when.basic");
  if (i === ULT_SLOT) return t("fighters.when.ultimate");
  return t("fighters.when.seconds", {
    seconds: CHARACTERS[c].skills[i].cooldown,
  });
}

/** What a skill does against raid bosses (RAID_BOSS_PERKS), by name. */
export function skillTricks(c: CharacterId, name: string) {
  const key = name.toLowerCase();
  return (
    (
      Object.entries(RAID_BOSS_PERKS) as [
        RaidBossId,
        (typeof RAID_BOSS_PERKS)[RaidBossId],
      ][]
    )
      // One trick can name two skills ("Warm Spring and Sunlink"): both show it.
      .filter(([, perks]) =>
        perks?.[c]?.skill.toLowerCase().split(" and ").includes(key),
      )
      .map(([boss, perks]) => ({
        boss: RAID_BOSSES[boss].name,
        text: raidPerk(boss, c)?.text ?? perks![c]!.text,
      }))
  );
}

/* ------------------------------------------------------------ reach */

const FROM = { x: 300, y: RULES.height / 2 };
/** skill-preview.ts's ring round a skill that acts on yourself (SELF_RING). */
const SELF_RING = 46;

/** The skill's shape cast to the right on an open court (no walls). */
export function reachShape(ability: Ability): PreviewShape {
  const reach = Math.max(ability.range, 160);
  const aim = { x: FROM.x + Math.min(reach * 0.8, 1100), y: FROM.y };
  // The court's walls are whichever arena was played last: leave them out,
  // so the picture is the skill's own reach, the same every time.
  const walls = currentObstacles();
  useObstacles([]);
  try {
    return previewShape(ability, FROM, aim);
  } finally {
    useObstacles(walls);
  }
}

const n = (v: number) => Math.round(v * 10) / 10;

/**
 * The reach as a picture: the fighter, the area it hits (the part that
 * plays the cast) and its farthest reach (dashed), on a court with a line
 * every 100 units for scale. Empty when the skill has nothing to aim.
 */
export function reachDiagram(ability: Ability) {
  const shape = reachShape(ability);
  // Only a glow round yourself (a buff, a clone, the whole court's storm):
  // nothing to aim, so the skill's own picture says it better.
  const self =
    !shape.polygons.length &&
    !shape.rings.length &&
    shape.discs.every(
      (d) => d.x === FROM.x && d.y === FROM.y && d.r <= SELF_RING,
    );
  if (self) return "";
  let x0 = FROM.x - RULES.radius * 2,
    x1 = FROM.x + RULES.radius * 2,
    y0 = FROM.y - RULES.radius * 2,
    y1 = FROM.y + RULES.radius * 2;
  const take = (x: number, y: number, r = 0) => {
    x0 = Math.min(x0, x - r);
    x1 = Math.max(x1, x + r);
    y0 = Math.min(y0, y - r);
    y1 = Math.max(y1, y + r);
  };
  shape.polygons.forEach((p) => p.forEach((q) => take(q.x, q.y)));
  [...shape.discs, ...shape.rings].forEach((d) => take(d.x, d.y, d.r));
  // A square view (the window's picture is square), with a margin.
  const side = Math.max(x1 - x0, y1 - y0) * 1.12;
  const cx = (x0 + x1) / 2,
    cy = (y0 + y1) / 2;
  const vx = cx - side / 2,
    vy = cy - side / 2;
  // The fighter stays readable however long the reach.
  const body = Math.max(RULES.radius, side * 0.045);
  const origin = `${n(((FROM.x - vx) / side) * 100)}% ${n(((FROM.y - vy) / side) * 100)}%`;
  const poly = shape.polygons
    .map(
      (p) =>
        `<polygon points="${p.map((q) => `${n(q.x)},${n(q.y)}`).join(" ")}"/>`,
    )
    .join("");
  const discs = shape.discs
    .map((d) => `<circle cx="${n(d.x)}" cy="${n(d.y)}" r="${n(d.r)}"/>`)
    .join("");
  const rings = shape.rings
    .map((d) => `<circle cx="${n(d.x)}" cy="${n(d.y)}" r="${n(d.r)}"/>`)
    .join("");
  return `<svg class="ip-reach" viewBox="${n(vx)} ${n(vy)} ${n(side)} ${n(side)}" aria-hidden="true"><defs><pattern id="ip-reach-grid" width="100" height="100" patternUnits="userSpaceOnUse" x="${FROM.x}" y="${FROM.y}"><path d="M100 0H0V100" fill="none" class="ip-reach-line"/></pattern></defs><rect x="${n(vx)}" y="${n(vy)}" width="${n(side)}" height="${n(side)}" fill="url(#ip-reach-grid)"/>${rings ? `<g class="ip-reach-limit">${rings}</g>` : ""}<g class="ip-reach-hit" style="transform-origin:${origin}">${poly}${discs}</g><circle class="ip-reach-you" cx="${FROM.x}" cy="${FROM.y}" r="${n(body)}"/></svg>`;
}

/* ----------------------------------------------------------- window */

/** The skill's window (item-preview.ts), stepping through the fighter's. */
export function skillPreview(
  c: CharacterId,
  i: SkillSlot,
  keys: SkillKeys,
): ItemPreview {
  const f = CHARACTERS[c];
  const s = abilityOf(c, i);
  const key = i === "basic" ? keys.basic : keys.skills[i];
  const slot =
    i === "basic"
      ? t("fighters.basic")
      : i === ULT_SLOT
        ? t("fighters.when.ultimate")
        : t("fighters.skill.slot", { n: i + 1 });
  const kind =
    i === "basic"
      ? t("fighters.skill.noCooldown", {
          ms: Math.round((f.basic.interval ?? 0.3) * 1000),
        })
      : i === ULT_SLOT
        ? t("fighters.skill.fills")
        : t("fighters.skill.cooldown", { seconds: s.cooldown });
  const facts: PreviewFact[] = [
    { label: t("fighters.skill.does"), text: skillText(s) },
  ];
  if (i === "basic")
    facts.push({
      label: t("fighters.skill.damage"),
      text: t("fighters.skill.perHit", { damage: f.basic.damage }),
    });
  const combo = COMBOS[c];
  if (combo.setup === s.id || combo.payoff === s.id)
    facts.push({
      label: t("fighters.skill.combo", { name: comboName(c) }),
      text: comboText(c),
    });
  const tricks = skillTricks(c, s.name);
  if (tricks.length)
    facts.push({
      label:
        tricks.length > 1
          ? t("fighters.raidTricks")
          : t("fighters.skill.raid", { boss: tricks[0]!.boss }),
      text: tricks[0]!.text,
      html:
        tricks.length > 1
          ? tricks
              .map(
                (trick) =>
                  `<span class="ip-trick"><b>${esc(trick.boss)}</b> ${esc(trick.text)}</span>`,
              )
              .join("")
          : undefined,
    });
  const diagram = reachDiagram(s);
  const index = SKILL_ORDER.indexOf(i);
  return {
    variant: "skill",
    art: {
      html: `<span class="ip-skill-art${diagram ? "" : " is-icon-only"}">${diagram}<span class="ip-skill-icon">${abilityIcon(s.name)}</span>${diagram ? `<small class="ip-reach-note">${esc(t("fighters.skill.reach"))}</small>` : ""}</span>`,
    },
    kicker: `${f.name} · ${slot} · ${key}`,
    name: skillName(s),
    kind,
    facts,
    accent: `var(--el-${f.element.toLowerCase()})`,
    nav: {
      index,
      count: SKILL_ORDER.length,
      noun: "skill",
      step: (by) =>
        skillPreview(
          c,
          SKILL_ORDER[(index + by + SKILL_ORDER.length) % SKILL_ORDER.length]!,
          keys,
        ),
    },
  };
}
