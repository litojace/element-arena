/**
 * One stage as the player meets it, in the language set in i18n: why it is
 * fought, its opening, foes, court, goals, prizes, and its Keeper's lines.
 */
import { CHARACTERS } from "../../packages/shared/src/index";
import type {
  StoryFoe,
  StoryReward,
  StoryStage,
} from "../../packages/shared/src/story/types";
import { t, translated } from "../../apps/client/src/i18n";
import {
  STAGE_OPENINGS,
  TWIN_LINES,
  type OpeningLine,
} from "../../apps/client/src/story/openings/openings";
import { stageLabel } from "../../apps/client/src/story/stage-label";
import { goalText } from "../../apps/client/src/story/story-goal-words";

const nameOf = (id: string) =>
  id === "you"
    ? "you"
    : (CHARACTERS[id as keyof typeof CHARACTERS]?.name ?? id);

const foeName = (f: StoryFoe) =>
  [
    f.wave === undefined ? "" : `wave ${f.wave + 1}: `,
    f.champion ? nameOf(f.champion) : `a ${f.role}`,
    f.echo ? " Echo" : " (the real one)",
    f.borrows ? ` as captain, borrows ${f.borrows}` : "",
    f.captain ? " as captain" : "",
  ].join("");

function prizes(reward: StoryReward): string {
  return [
    reward.coins && `${reward.coins} coins`,
    reward.xp && `${reward.xp} XP`,
    reward.shards && `${reward.shards} shards`,
    ...(reward.titles ?? []).map(({ id }) => `title “${id}”`),
    ...(reward.items ?? []).map(({ id }) => `item ${id}`),
  ]
    .filter(Boolean)
    .join(", ");
}

const spoken = (o: OpeningLine) =>
  `**${nameOf(o.who)}**: ${t(o.line)}  {${o.line}}`;

export function describeStage(stage: StoryStage): string[] {
  const where =
    "court" in stage.place
      ? `court ${stage.place.court}`
      : "raid" in stage.place
        ? `raid of ${stage.place.raid}`
        : `Spire zone ${stage.place.spireZone}`;
  const said = (key: string, label: string) => {
    const line = translated(key, "");
    return line ? [`- ${label}: ${line}  {${key}}`] : [];
  };
  const opening = STAGE_OPENINGS[stage.id];
  const twin = TWIN_LINES[stage.id];
  return [
    `#### ⚔ ${stage.id} · ${stageLabel(stage.id, false)} · ${stage.kind} · ${where}`,
    ...said(`story.name.${stage.id}`, "NAME"),
    ...said(`story.why.${stage.id}`, "WHY WE FIGHT"),
    ...said(`story.win.${stage.id}`, "HOW TO WIN"),
    `- against: ${stage.foes.map(foeName).join("; ") || "—"}`,
    ...(stage.allies
      ? [`- beside you: ${stage.allies.map(nameOf).join(", ")}`]
      : []),
    ...(stage.rules
      ? [`- rules: ${stage.rules.map((r) => JSON.stringify(r)).join(" ")}`]
      : []),
    `- stars: ${stage.goals.map((g) => goalText(g, stage)).join(" / ")}`,
    `- first clear: ${prizes(stage.firstClear)}`,
    ...(opening
      ? [
          `- if ${opening.standsFor} was skipped, said in the room:`,
          ...opening.lines.map((l) => `  - ${spoken(l)}`),
          ...(opening.reply
            ? [`  - ➜ YOU SAY: “${t(opening.reply)}”  {${opening.reply}}`]
            : []),
        ]
      : []),
    ...(twin ? [`- if you ARE ${nameOf(twin.who)}: ${spoken(twin)}`] : []),
  ];
}
