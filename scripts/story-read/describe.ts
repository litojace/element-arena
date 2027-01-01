/**
 * One comic page in plain words: where it is, who is there, what each says
 * and what is lettered, in the language set in i18n. Read from the same data
 * the game draws, so nothing here can disagree with a page a player sees.
 */
import { t } from "../../apps/client/src/i18n";
import {
  speakerTag,
  type ComicSpeaker,
} from "../../apps/client/src/story/comic/cast";
import {
  finalMood,
  finalPose,
} from "../../apps/client/src/story/comic/comic-timing";
import type {
  ComicActor,
  ComicPage,
  ComicPanel,
} from "../../apps/client/src/story/comic/comic-types";

const nameOf = (who: ComicActor["who"]) =>
  who === "you" ? "YOU" : speakerTag(who as ComicSpeaker).name;

/** "Wombolder (sit, gentle, asleep)": who it is and how it stands at the end. */
function actorLine(actor: ComicActor): string {
  const looks = [
    actor.echo && "ECHO",
    actor.copy && "COPY",
    actor.silhouette && "only its shape",
    actor.shell && "in its shell",
    finalPose(actor),
    finalMood(actor),
    actor.facing === "up" && "seen from behind",
    actor.asleep && "asleep",
    actor.stars && "sees stars",
    actor.has && `has ${actor.has.picture}`,
    actor.emptyHands && "hands empty",
    actor.wears && `wears ${actor.wears}`,
    actor.layer && `far off (${actor.layer})`,
    actor.on && `on ${actor.on}`,
    actor.walkIn && "comes in",
    actor.rise && "rises out of the ground",
    actor.fall && "drops in",
    (actor.leaves || actor.blinkOff) && "leaves",
    actor.changes && "changes its look",
  ].filter(Boolean);
  return `${nameOf(actor.who)} (${looks.join(", ")})`;
}

function pictureLine(panel: ComicPanel): string {
  const cast = panel.actors.map(actorLine).join("; ") || "nobody";
  const things = (panel.props ?? []).flatMap((p) =>
    "picture" in p ? [p.picture] : ["a rock"],
  );
  const lamp = panel.lamp
    ? ` | lamp ${panel.lamp.from}→${panel.lamp.to ?? panel.lamp.from}`
    : "";
  const how = [
    panel.memory && "a memory",
    panel.photo && "a photograph",
    panel.rings && "eight rings of light",
    panel.touch &&
      `${nameOf(panel.touch.from)} touches ${nameOf(panel.touch.on)}`,
  ].filter(Boolean);
  return (
    `[${String(panel.backdrop)}${how.length ? `, ${how.join(", ")}` : ""}] ${cast}` +
    (things.length ? ` | things: ${[...new Set(things)].join(", ")}` : "") +
    lamp
  );
}

interface Said {
  at: number;
  text: string;
}

/** Everything read on a panel, in the order it comes in. */
function wordsOn(panel: ComicPanel): string[] {
  const said: Said[] = [
    ...(panel.caption
      ? [
          {
            at: panel.captionAt ?? 0,
            text: `NARRATOR: ${t(panel.caption)}  {${panel.caption}}`,
          },
        ]
      : []),
    ...(panel.captionThen ?? []).map(({ line, at }) => ({
      at,
      text: `NARRATOR: ${t(line)}  {${line}}`,
    })),
    ...(panel.heading
      ? [
          {
            at: panel.heading.at,
            text: `HEADING: ${t(panel.heading.line)}  {${panel.heading.line}}`,
          },
        ]
      : []),
    ...(panel.bubbles ?? []).map((b) => {
      const names = [b.who, ...(b.with ? [b.with] : [])]
        .map(nameOf)
        .join(" + ");
      const how = [
        b.voice,
        b.offstage && `off the ${b.offstage}`,
        b.from !== undefined && `figure ${b.from + 1}`,
      ].filter(Boolean);
      return {
        at: b.at ?? 0,
        text: `**${names}**${how.length ? ` (${how.join(", ")})` : ""}: ${t(b.line)}  {${b.line}}`,
      };
    }),
    ...(panel.sounds ?? []).map((s) => ({
      at: s.at ?? 0,
      text: `lettered: “${typeof s.text === "string" ? s.text : `${t(s.text.line)}”  {${s.text.line}}`}${typeof s.text === "string" ? "”" : ""}`.replace(
        /\n/g,
        " / ",
      ),
    })),
    ...(panel.props ?? []).flatMap((p) =>
      "picture" in p && p.words
        ? [
            {
              at: p.words.at,
              text: `written on ${p.picture}: ${t(p.words.line)}  {${p.words.line}}`,
            },
          ]
        : [],
    ),
  ];
  if (panel.nextChapter)
    said.push({ at: 1e9, text: `CARD: next, chapter ${panel.nextChapter}` });
  return said.sort((a, b) => a.at - b.at).map(({ text }) => text);
}

/** A page's lines, its choice last. */
export function describePage(page: ComicPage): string[] {
  const only = page.after ? `  ⟵ only after choosing “${page.after}”` : "";
  return [
    `##### ${page.id}${only}`,
    ...page.panels.flatMap((panel) => [
      `_${pictureLine(panel)}_`,
      ...wordsOn(panel).map((line) => `- ${line}`),
    ]),
    ...(page.replies ?? []).map(
      (r) => `- ➜ YOU MAY SAY: “${t(r.line)}”  (${r.id}) {${r.line}}`,
    ),
  ];
}
