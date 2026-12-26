import type { CharacterId } from "@arena/shared";
import type { RaidBossId } from "../../../packages/shared/src/raid-roster";
import { raidGuideScene } from "./raid-guide-art";
import { t, translated } from "./i18n";
type Scene = Parameters<typeof raidGuideScene>[0];
interface Step {
  title: string;
  action: string;
  cue: string;
  scene: Scene;
}
export interface BossBriefing {
  goal: string;
  steps: [Step, Step, Step];
  avoid: string;
}
/**
 * Each boss's three steps: the guide picture of each, solo's and a team's.
 * Their words are `raid.how.<boss>.*` (i18n/areas/raid/ui-en.ts); a line
 * that differs solo and in a team has a `.solo` and a `.team` key.
 */
const SCENES: Record<RaidBossId, { solo: Scene[]; team: Scene[] }> = {
  grumblecrag: {
    solo: ["charge", "core", "charge"],
    team: ["charge", "core", "revive"],
  },
  tidewyrm: {
    solo: ["strand", "opening", "tide"],
    team: ["strand", "opening", "tide"],
  },
  gloomshade: {
    solo: ["lantern", "shadow", "curse"],
    team: ["lantern", "shadow", "curse"],
  },
  somnara: {
    solo: ["dream", "runes", "opening"],
    team: ["dream", "runes", "opening"],
  },
  prismatail: {
    solo: ["relay", "mirror", "opening"],
    team: ["relay", "mirror", "opening"],
  },
  emberwing: {
    solo: ["braziers", "ground-bird", "opening"],
    team: ["braziers", "ground-bird", "opening"],
  },
  "storm-twins": {
    solo: ["two-hearts", "polarity-pair", "twin-finish"],
    team: ["two-hearts", "polarity-pair", "twin-finish"],
  },
};
/** A line of the guide: its solo or team form where it has one. */
function line(key: string, solo: boolean) {
  const own = `${key}.${solo ? "solo" : "team"}`;
  return translated(own, "") || translated(key, "");
}
/** Explain the encounter in the same order a new player actually performs it. */
export function bossBriefing(boss: RaidBossId, solo: boolean): BossBriefing {
  const base = `raid.how.${boss}`;
  const scenes = SCENES[boss][solo ? "solo" : "team"];
  const step = (n: number): Step => ({
    title: line(`${base}.${n}`, solo),
    action: line(`${base}.${n}.action`, solo),
    cue: line(`${base}.${n}.cue`, solo),
    scene: scenes[n - 1],
  });
  return {
    goal: line(`${base}.goal`, solo),
    steps: [step(1), step(2), step(3)],
    avoid: line(`${base}.avoid`, solo),
  };
}
export function raidBriefingGuide(
  boss: RaidBossId,
  character: CharacterId,
  solo: boolean,
  /** What wins this room, where it isn't the raid's own goal (a story Keeper's). */
  win = "",
) {
  const guide = bossBriefing(boss, solo);
  const goal = t("raid.brief.goal");
  return `<section class="rc-goal" aria-label="${goal}"><span class="ui-kicker">${goal}</span><p>${win || guide.goal}</p></section><ol class="rc-steps" role="list">${guide.steps.map((s, i) => `<li><div class="rc-step-head"><span class="rc-step-n" aria-hidden="true">${i + 1}</span><h3>${s.title}</h3></div>${raidGuideScene(s.scene, character, boss)}<p class="rc-step-action">${s.action}</p><p class="rc-step-cue">${s.cue}</p></li>`).join("")}</ol><aside class="rc-safety"><b>${t("raid.brief.alive")}</b><p>${guide.avoid}</p></aside>`;
}
