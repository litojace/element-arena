/**
 * Writes docs/audio/skill-timing.md: what every skill really does over time
 * (skill-timing.ts runs each on the real simulation), next to what it sounds
 * like with the synthesized cast sounds (battle-sounds.ts), and where the
 * two disagree; under each, how it could sound (sound-ideas.ts).
 *
 *   npx tsx scripts/skill-sfx/skill-timing-table.ts
 *
 * tests/unit/skill-timing.test.ts fails while the file on disk is not what
 * this writes: a skill's timing changed, so look at its sound too.
 */
import { writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { CHARACTERS, type CharacterId } from "../../packages/shared/src/index";
import { eventSound } from "../../apps/client/src/battle-sounds";
import { sfxLength } from "../../apps/client/src/sfx";
import { RECORDING_PAGES, SOUND_IDEAS } from "./sound-ideas";
import {
  CUT_AT,
  TRAP_AFTER,
  runSkill,
  type Cut,
  type Press,
  type SkillRun,
} from "./skill-timing";

export const TIMING_DOC = resolve(
  dirname(fileURLToPath(import.meta.url)),
  "../../docs/audio/skill-timing.md",
);
const PRESSES: Press[] = ["basic", 0, 1, 2, 3];
/** A silence or a miss shorter than this is not worth a word (s). */
const SLACK = 0.25;

const s = (seconds: number) =>
  String(Math.round(seconds * 100) / 100).replace(/^(\d+)$/, "$1");
const list = (times: number[]) => times.map(s).join(", ");
/** Times a tick apart are one moment (five darts reaching their range). */
const moments = (times: number[]) =>
  [...new Set(times)]
    .sort((a, b) => a - b)
    .filter((t, i, all) => i === 0 || t - all[i - 1] > 0.05);

/** Pieces that move the caster or mark a side effect, named in "Lasts". */
const endOf = (run: SkillRun) => Math.max(0, ...run.spans.map((x) => x.to));
const castAt = (run: SkillRun) =>
  run.events.find((e) => e.kind === "cast")?.at ?? 0;

/** When the skill goes off again after its cast, with nobody hit or hit. */
function strikes(alone: SkillRun, hits: SkillRun) {
  const again = (run: SkillRun) => [
    ...run.ticks.filter((t) => t.what === "pulse").map((t) => t.at),
    ...run.events.filter((e) => e.kind === "burst").map((e) => e.at),
  ];
  return {
    /** Sent or shown whoever is there. */
    always: moments(again(alone)),
    /** Only when an enemy is hit (a link's, a breath's or a blade's ticks). */
    onHit: moments([
      ...hits.events.filter((e) => e.kind === "hit").map((e) => e.at),
      ...again(hits),
    ]),
  };
}

interface Heard {
  at: number;
  to: number;
  kind: string;
}
/** What battle-sounds.ts plays for these events, its own gaps applied. */
function heard(run: SkillRun, listener: "me" | "foe"): Heard[] {
  const last = new Map<string, number>();
  const out: Heard[] = [];
  for (const event of run.events) {
    if (event.kind === "hit" || event.kind === "land") continue;
    const call = eventSound(event, { me: listener, x: event.x, y: event.y });
    if (!call) continue;
    if (event.at - (last.get(call.key) ?? -10) < call.gap) continue;
    last.set(call.key, event.at);
    out.push({
      at: event.at,
      to: event.at + sfxLength(call.recipe),
      kind: event.kind,
    });
  }
  return out;
}
const heardWords = (sounds: Heard[]) =>
  sounds
    .map(
      (h) => `${h.kind === "burst" ? "burst" : "cast"} ${s(h.at)}–${s(h.to)}`,
    )
    .join(", ") || "nothing";

/** How long each kind of piece was there, in words. */
function lasts(run: SkillRun) {
  const by = new Map<string, { from: number; to: number; n: number }>();
  for (const span of run.spans) {
    const all = by.get(span.what);
    if (all) {
      all.from = Math.min(all.from, span.from);
      all.to = Math.max(all.to, span.to);
      all.n++;
    } else by.set(span.what, { ...span, n: 1 });
  }
  return (
    [...by]
      .map(
        ([what, x]) =>
          `${x.n > 1 ? `${x.n} × ` : ""}${what} ${s(x.from)}–${s(x.to)}`,
      )
      .join("; ") || "instant"
  );
}

/** What a knockout or a stun of the caster does to a skill still going. */
function cuts(
  id: keyof typeof CHARACTERS,
  press: Press,
  scene: "alone" | "hits",
) {
  const whole = runSkill(id, press, scene);
  if (endOf(whole) < CUT_AT + 0.2) return "–";
  const say = (cut: Cut) => {
    const run = runSkill(id, press, scene, cut);
    const kept = whole.spans
      .filter((x) => x.to > CUT_AT + 0.2)
      .map((x) => x.what)
      .filter((what, i, all) => all.indexOf(what) === i)
      .map((what) => {
        const longest = (r: SkillRun) =>
          Math.max(
            0,
            ...r.spans.filter((x) => x.what === what).map((x) => x.to),
          );
        return longest(run) < longest(whole) - 0.1 ? undefined : what;
      });
    if (kept.every((x) => x === undefined)) return "ends it";
    const stay = kept.filter(Boolean).join(", ");
    return kept.some((x) => x === undefined) ? `only ${stay} stays` : "goes on";
  };
  return `knocked out: ${say("death")}; stunned: ${say("stun")}`;
}

function row(id: keyof typeof CHARACTERS, press: Press) {
  const alone = runSkill(id, press, "alone"),
    hits = runSkill(id, press, "hits");
  // A link or a clamp needs somebody: its course is the one with an enemy.
  const whole = endOf(alone) >= endOf(hits) ? alone : hits;
  const a = alone.ability;
  const { always, onHit } = strikes(alone, hits);
  const shots = alone.events.filter((e) => e.kind === "impact").length;
  const cast = castAt(alone);

  const fires: string[] = [];
  const flights = whole.spans.filter((x) => x.what === "shot").length;
  if (shots && !a.boomerang)
    fires.push(
      `${flights > 1 ? `${flights} shots` : "1 shot"}, there ${s(
        hits.events.find((e) => e.kind === "impact")?.at ?? 0,
      )} (300 px) to ${s(Math.max(...alone.events.filter((e) => e.kind === "impact").map((e) => e.at)))} (full range)`,
    );
  if (a.boomerang)
    fires.push(
      `1 boomerang, turns ${s(alone.events.find((e) => e.kind === "impact")!.at)}, home ${s(endOf(alone))}`,
    );
  if (always.length) fires.push(`${always.length} × at ${list(always)}`);
  const only = onHit.filter(
    (t) => !always.some((u) => Math.abs(u - t) < 0.05) && !shots,
  );
  if (only.length)
    fires.push(`${only.length} × on an enemy in it: ${list(only)}`);
  const grows = alone.ticks.filter((t) => t.what === "grows");
  if (grows.length) fires.push(`grows at ${list(grows.map((g) => g.at))}`);
  if (a.seed) {
    const trap = runSkill(id, press, "trap");
    const sprung = trap.events.find((e) => e.kind === "burst");
    fires.push(
      `springs when stepped on (tested at ${s(TRAP_AFTER)}: burst at ${s(sprung?.at ?? 0)})`,
    );
  }

  // Where today's sound and the skill disagree.
  const mine = heard(whole, "me"),
    theirs = heard(whole, "foe");
  const wrong: string[] = [];
  const castSound = mine.find((h) => h.kind !== "burst");
  if (cast >= 0.1) wrong.push(`wind-up silent 0–${s(cast)}`);
  const end = Math.max(
    ...whole.spans
      .filter((x) => !["shot", "dash", "wind-up"].includes(x.what))
      .map((x) => x.to),
    0,
  );
  if (castSound && end - castSound.to > SLACK)
    wrong.push(`lasts to ${s(end)}, its sound ends at ${s(castSound.to)}`);
  const later = moments([...always, ...only]).filter((t) => t > cast + 0.1);
  const has = (sounds: Heard[], t: number) =>
    sounds.some((h) => h.kind === "burst" && Math.abs(h.at - t) < 0.06);
  const missedMine = later.filter((t) => !has(mine, t)),
    missedTheirs = later.filter((t) => !has(theirs, t));
  if (missedMine.length)
    wrong.push(
      `${missedMine.length} of ${later.length} later strikes have no sound of the skill's own`,
    );
  if (later.length > missedMine.length)
    wrong.push(
      `${later.length - missedMine.length} play the element's generic burst`,
    );
  if (missedTheirs.length > missedMine.length) wrong.push("others' are silent");
  const scene = whole === hits && endOf(hits) > endOf(alone) ? "hits" : "alone";
  return `| ${a.name}<br>\`${a.id}\` | ${a.kind} | ${s(cast)} | ${
    fires.join("; ") ||
    (hits.events.some((e) => e.kind === "hit")
      ? "1 strike, with the cast"
      : "–")
  } | ${lasts(whole)} | ${cuts(id, press, scene)} | ${heardWords(mine)} | ${
    wrong.join("; ") || "fits"
  } |`;
}

/** What a skill's sound could be, for a champion not recorded yet. */
function ideas(c: (typeof CHARACTERS)[CharacterId]) {
  const own = SOUND_IDEAS[c.id];
  if (!own) return `Recorded: \`apps/client/src/skill-audio/kits/${c.id}.ts\`.`;
  return [
    "| Skill | Sound idea | Recordings |",
    "| --- | --- | --- |",
    ...[c.basic, ...c.skills].map(({ id, name }) => {
      const planned = own[id];
      if (!planned)
        throw new Error(`sound-ideas.ts: no idea for ${c.id}'s ${id}`);
      return `| ${name} | ${planned.idea} | ${planned.from.join(", ")} |`;
    }),
  ].join("\n");
}

export function timingDoc() {
  const parts = Object.values(CHARACTERS).map((c) =>
    [
      `## ${c.name}`,
      "",
      "| Skill | Kind | Cast | Fires | Lasts | Cut short | Sounds today (yours) | Where they disagree |",
      "| --- | --- | --- | --- | --- | --- | --- | --- |",
      ...PRESSES.map((press) => row(c.id, press)),
      "",
      ideas(c),
    ].join("\n"),
  );
  return `# What every skill does, and when

Written by \`npx tsx scripts/skill-sfx/skill-timing-table.ts\`: don't edit it by hand. Every number comes from the real simulation, not from \`characters.ts\`: a champion presses the skill once in a 2v2 and every event and piece of state is logged until nothing of it is left (\`scripts/skill-sfx/skill-timing.ts\`). \`tests/unit/skill-timing.test.ts\` fails when a skill no longer does what is written here: run the script again, and look at that skill's sound.

All times are seconds after the tick that acts on the press; the game runs 30 ticks a second, so a time can sit up to 0.03 after the one in \`characters.ts\`.

- **Cast**: when the server casts it (a wind-up runs before that).
- **Fires**: each shot, landing, pulse or burst after the cast. Two runs, one with an enemy where the skill reaches and one with nobody near, tell what happens always and what only on an enemy.
- **Lasts**: each piece of the skill's state, from when to when.
- **Cut short**: what a knockout or a stun of the caster ${s(CUT_AT)} s after the press does to a skill that is still going.
- **Sounds today (yours)**: what \`battle-sounds.ts\` plays for the caster, start to end. Everyone else hears the cast at 42% or less and none of the bursts. The hit sound on whoever is struck is left out: it is the same for every skill of an element.

**The round's end cuts everything**: \`endRound\` leaves the zones and shots in the snapshot, frozen, until the next round clears them, so a sound that follows them has to stop when the phase leaves "playing".

**What sends no event.** A zone's landing or pulse (Chestnut Mortar's, every coal, a thunderbolt) sends an event only when it hits somebody. The client still knows: every snapshot (30 a second) carries each zone's \`nextTick\`, which moves on when the zone strikes, and its \`until\`. So do a wind-up (\`charge\`), a glide (\`jumpUntil\`), a breath (\`channel\`), a link (\`tether\`) and the statuses. Nothing needs adding to the server or \`packages/shared\`.

**Sound ideas**: under each champion not recorded yet, what its parts could be (\`scripts/skill-sfx/sound-ideas.ts\`): a plan for the owner to weigh, nothing made or heard yet. The recordings are the pages at the end; what no page has is synthesized.

${parts.join("\n\n")}

## The recordings the ideas would use

OpenGameArt pages whose only licence is CC0 1.0, read on 22 Dec 2026.

| Name | Page | Author |
| --- | --- | --- |
${Object.entries(RECORDING_PAGES)
  .map(
    ([name, { page, author }]) =>
      `| ${name} | <https://opengameart.org/content/${page}> | ${author} |`,
  )
  .join("\n")}
`;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  writeFileSync(TIMING_DOC, timingDoc());
  console.log(`wrote ${TIMING_DOC}`);
}
